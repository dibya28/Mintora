
package mintora_backend.service;

import mintora_backend.dto.report.*;
import mintora_backend.entity.Transaction;
import mintora_backend.entity.Budget;
import mintora_backend.entity.SavingsGoal;
import mintora_backend.repository.TransactionRepository;
import mintora_backend.repository.BudgetRepository;
import mintora_backend.repository.SavingsGoalRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MonthlyFinancialReportService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;

    public MonthlyFinancialReportService(
            TransactionRepository transactionRepository,
            BudgetRepository budgetRepository,
            SavingsGoalRepository savingsGoalRepository
    ) {
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.savingsGoalRepository = savingsGoalRepository;
    }

    public MonthlyFinancialReportDTO generateReport(
            Long userId,
            String userEmail,
            YearMonth month
    ) {

        LocalDate startDate = month.atDay(1);
        LocalDate endDate = month.atEndOfMonth();

        YearMonth previousMonth = month.minusMonths(1);
        LocalDate previousStartDate = previousMonth.atDay(1);
        LocalDate previousEndDate = previousMonth.atEndOfMonth();

        List<Transaction> currentTransactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId, startDate, endDate
                );

        List<Transaction> previousTransactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId, previousStartDate, previousEndDate
                );

        MonthlyFinancialReportDTO report = new MonthlyFinancialReportDTO();

        report.setReportMonth(month.toString());

        // 1. Monthly Overview
        MonthlyOverviewDTO overview = calculateOverview(currentTransactions);
        report.setOverview(overview);

        // 2. Month-to-month comparison
        MonthlyComparisonDTO comparison =
                calculateComparison(previousTransactions, overview, previousMonth);

        report.setComparison(comparison);

        // 3. Category-wise expenses
        List<CategoryExpenseDTO> categoryExpenses =
                calculateCategoryExpenses(currentTransactions);

        report.setCategoryExpenses(categoryExpenses);

        // 4. Budget performance
        List<Budget> budgets = budgetRepository
                .findByUserEmailAndBudgetMonthBetweenOrderByCategoryAsc(
                        userEmail, startDate, endDate
                );

        List<BudgetPerformanceDTO> budgetPerformance =
                calculateBudgetPerformance(budgets, currentTransactions);

        report.setBudgetPerformance(budgetPerformance);

        // 5. Savings performance
        List<SavingsGoal> goals =
                savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId);

        SavingsPerformanceDTO savingsPerformance =
                calculateSavingsPerformance(overview, goals);

        report.setSavingsPerformance(savingsPerformance);

        // 6. Financial recommendations
        List<FinancialRecommendationDTO> recommendations =
                generateRecommendations(
                        overview,
                        comparison,
                        categoryExpenses,
                        budgetPerformance,
                        savingsPerformance
                );

        report.setRecommendations(recommendations);

        return report;
    }

    // ---------------------------------------------------------
    // MONTHLY OVERVIEW
    // ---------------------------------------------------------

    private MonthlyOverviewDTO calculateOverview(List<Transaction> transactions) {

        BigDecimal income = BigDecimal.ZERO;
        BigDecimal expenses = BigDecimal.ZERO;

        for (Transaction transaction : transactions) {

            BigDecimal amount = safeAmount(transaction.getAmount());

            if (transaction.getType() == Transaction.TransactionType.INCOME) {
                income = income.add(amount);
            } else if (transaction.getType() == Transaction.TransactionType.EXPENSE) {
                expenses = expenses.add(amount);
            }
        }

        BigDecimal netSavings = income.subtract(expenses);

        double savingsRate = income.compareTo(BigDecimal.ZERO) > 0
                ? netSavings.divide(income, 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0;

        MonthlyOverviewDTO overview = new MonthlyOverviewDTO();

        overview.setTotalIncome(income);
        overview.setTotalExpenses(expenses);
        overview.setNetSavings(netSavings);
        overview.setSavingsRate(roundPercentage(savingsRate));
        overview.setTotalTransactions(BigDecimal.valueOf(transactions.size()));

        return overview;
    }

    // ---------------------------------------------------------
    // MONTH-TO-MONTH COMPARISON
    // ---------------------------------------------------------

    private MonthlyComparisonDTO calculateComparison(
            List<Transaction> previousTransactions,
            MonthlyOverviewDTO currentOverview,
            YearMonth previousMonth
    ) {

        MonthlyOverviewDTO previousOverview =
                calculateOverview(previousTransactions);

        MonthlyComparisonDTO comparison = new MonthlyComparisonDTO();

        comparison.setPreviousMonth(previousMonth.toString());

        comparison.setPreviousMonthIncome(previousOverview.getTotalIncome());
        comparison.setPreviousMonthExpenses(previousOverview.getTotalExpenses());
        comparison.setPreviousMonthSavings(previousOverview.getNetSavings());

        BigDecimal incomeChange =
                currentOverview.getTotalIncome().subtract(
                        previousOverview.getTotalIncome()
                );

        BigDecimal expenseChange =
                currentOverview.getTotalExpenses().subtract(
                        previousOverview.getTotalExpenses()
                );

        BigDecimal savingsChange =
                currentOverview.getNetSavings().subtract(
                        previousOverview.getNetSavings()
                );

        comparison.setIncomeChange(incomeChange);
        comparison.setExpenseChange(expenseChange);
        comparison.setSavingsChange(savingsChange);

        comparison.setIncomeChangePercentage(
                calculatePercentageChange(
                        previousOverview.getTotalIncome(),
                        currentOverview.getTotalIncome()
                )
        );

        comparison.setExpenseChangePercentage(
                calculatePercentageChange(
                        previousOverview.getTotalExpenses(),
                        currentOverview.getTotalExpenses()
                )
        );

        comparison.setSavingsChangePercentage(
                calculatePercentageChange(
                        previousOverview.getNetSavings(),
                        currentOverview.getNetSavings()
                )
        );

        return comparison;
    }

    // ---------------------------------------------------------
    // CATEGORY EXPENSE BREAKDOWN
    // ---------------------------------------------------------

    private List<CategoryExpenseDTO> calculateCategoryExpenses(
            List<Transaction> transactions
    ) {

        Map<String, List<Transaction>> categoryMap = transactions.stream()
                .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(
                        t -> t.getCategory() == null
                                ? "Uncategorized"
                                : t.getCategory()
                ));

        BigDecimal totalExpenses = transactions.stream()
                .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                .map(t -> safeAmount(t.getAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<CategoryExpenseDTO> result = new ArrayList<>();

        for (Map.Entry<String, List<Transaction>> entry : categoryMap.entrySet()) {

            BigDecimal categoryTotal = entry.getValue().stream()
                    .map(t -> safeAmount(t.getAmount()))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            double percentage = totalExpenses.compareTo(BigDecimal.ZERO) > 0
                    ? categoryTotal.divide(
                    totalExpenses, 4, RoundingMode.HALF_UP
            ).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0;

            CategoryExpenseDTO dto = new CategoryExpenseDTO();

            dto.setCategory(entry.getKey());
            dto.setAmount(categoryTotal);
            dto.setPercentage(roundPercentage(percentage));
            dto.setTransactionCount(entry.getValue().size());

            result.add(dto);
        }

        result.sort(
                Comparator.comparing(CategoryExpenseDTO::getAmount).reversed()
        );

        return result;
    }

    // ---------------------------------------------------------
    // BUDGET PERFORMANCE
    // ---------------------------------------------------------

    private List<BudgetPerformanceDTO> calculateBudgetPerformance(
            List<Budget> budgets,
            List<Transaction> transactions
    ) {

        List<BudgetPerformanceDTO> result = new ArrayList<>();

        for (Budget budget : budgets) {

            BigDecimal budgetLimit = BigDecimal.valueOf(
                    budget.getLimitAmount() == null
                            ? 0.0
                            : budget.getLimitAmount()
            );

            BigDecimal actualSpent = transactions.stream()
                    .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                    .filter(t -> Objects.equals(
                            t.getCategory(), budget.getCategory()
                    ))
                    .map(t -> safeAmount(t.getAmount()))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal remaining = budgetLimit.subtract(actualSpent);

            double utilization = budgetLimit.compareTo(BigDecimal.ZERO) > 0
                    ? actualSpent.divide(
                    budgetLimit, 4, RoundingMode.HALF_UP
            ).multiply(BigDecimal.valueOf(100)).doubleValue()
                    : 0;

            boolean exceeded = actualSpent.compareTo(budgetLimit) > 0;

            BigDecimal exceededAmount = exceeded
                    ? actualSpent.subtract(budgetLimit)
                    : BigDecimal.ZERO;

            BudgetPerformanceDTO dto = new BudgetPerformanceDTO();

            dto.setCategory(budget.getCategory());
            dto.setBudgetLimit(budgetLimit);
            dto.setActualSpent(actualSpent);
            dto.setRemaining(remaining);
            dto.setUtilizationPercentage(roundPercentage(utilization));
            dto.setExceeded(exceeded);
            dto.setExceededAmount(exceededAmount);

            result.add(dto);
        }

        result.sort(
                Comparator.comparing(BudgetPerformanceDTO::getUtilizationPercentage)
                        .reversed()
        );

        return result;
    }

    // ---------------------------------------------------------
    // SAVINGS PERFORMANCE
    // ---------------------------------------------------------

    private SavingsPerformanceDTO calculateSavingsPerformance(
            MonthlyOverviewDTO overview,
            List<SavingsGoal> goals
    ) {

        int activeGoals = 0;
        int completedGoals = 0;

        BigDecimal totalTarget = BigDecimal.ZERO;
        BigDecimal totalSaved = BigDecimal.ZERO;

        for (SavingsGoal goal : goals) {

            if ("ACTIVE".equalsIgnoreCase(goal.getStatus())) {
                activeGoals++;
            } else if ("COMPLETED".equalsIgnoreCase(goal.getStatus())) {
                completedGoals++;
            }

            totalTarget = totalTarget.add(
                    safeAmount(goal.getTargetAmount())
            );

            totalSaved = totalSaved.add(
                    safeAmount(goal.getSavedAmount())
            );
        }

        double progress = totalTarget.compareTo(BigDecimal.ZERO) > 0
                ? totalSaved.divide(
                totalTarget, 4, RoundingMode.HALF_UP
        ).multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0;

        SavingsPerformanceDTO dto = new SavingsPerformanceDTO();

        dto.setMonthlySavings(overview.getNetSavings());
        dto.setSavingsRate(overview.getSavingsRate());
        dto.setActiveGoals(activeGoals);
        dto.setCompletedGoals(completedGoals);
        dto.setTotalGoalTarget(totalTarget);
        dto.setTotalGoalSaved(totalSaved);
        dto.setOverallGoalProgress(roundPercentage(progress));

        return dto;
    }

    // ---------------------------------------------------------
    // RULE-BASED FINANCIAL RECOMMENDATIONS
    // ---------------------------------------------------------

    private List<FinancialRecommendationDTO> generateRecommendations(
            MonthlyOverviewDTO overview,
            MonthlyComparisonDTO comparison,
            List<CategoryExpenseDTO> categoryExpenses,
            List<BudgetPerformanceDTO> budgetPerformance,
            SavingsPerformanceDTO savingsPerformance
    ) {

        List<FinancialRecommendationDTO> recommendations =
                new ArrayList<>();

        // Savings rate
        if (overview.getTotalIncome().compareTo(BigDecimal.ZERO) > 0) {

            if (overview.getSavingsRate() >= 30) {

                recommendations.add(new FinancialRecommendationDTO(
                        "Excellent savings performance",
                        "You saved " + overview.getSavingsRate()
                                + "% of your income this month. Keep maintaining this habit.",
                        "SAVINGS",
                        "LOW"
                ));

            } else if (overview.getSavingsRate() >= 15) {

                recommendations.add(new FinancialRecommendationDTO(
                        "Improve your savings rate",
                        "Your savings rate is "
                                + overview.getSavingsRate()
                                + "%. Consider gradually increasing it toward 30%.",
                        "SAVINGS",
                        "MEDIUM"
                ));

            } else if (overview.getSavingsRate() >= 0) {

                recommendations.add(new FinancialRecommendationDTO(
                        "Build stronger savings",
                        "Your savings rate is "
                                + overview.getSavingsRate()
                                + "%. Review discretionary spending to create more room for savings.",
                        "SAVINGS",
                        "HIGH"
                ));

            } else {

                recommendations.add(new FinancialRecommendationDTO(
                        "Expenses exceed income",
                        "Your expenses exceeded your income this month. Review your spending and prioritize essential expenses.",
                        "CASH_FLOW",
                        "HIGH"
                ));
            }
        }

        // Expense trend
        if (comparison.getExpenseChangePercentage() > 10) {

            recommendations.add(new FinancialRecommendationDTO(
                    "Expenses increased",
                    "Your expenses increased by "
                            + comparison.getExpenseChangePercentage()
                            + "% compared with the previous month.",
                    "SPENDING",
                    "HIGH"
            ));

        } else if (comparison.getExpenseChangePercentage() < -10) {

            recommendations.add(new FinancialRecommendationDTO(
                    "Spending reduced",
                    "You reduced your expenses by "
                            + Math.abs(comparison.getExpenseChangePercentage())
                            + "% compared with the previous month.",
                    "SPENDING",
                    "LOW"
            ));
        }

        // Category spending
        if (!categoryExpenses.isEmpty()) {

            CategoryExpenseDTO highestCategory =
                    categoryExpenses.get(0);

            recommendations.add(new FinancialRecommendationDTO(
                    "Largest spending category",
                    highestCategory.getCategory()
                            + " accounted for "
                            + highestCategory.getPercentage()
                            + "% of your total expenses.",
                    "CATEGORY",
                    "MEDIUM"
            ));
        }

        // Budget alerts
        for (BudgetPerformanceDTO budget : budgetPerformance) {

            if (budget.isExceeded()) {

                recommendations.add(new FinancialRecommendationDTO(
                        "Budget exceeded: " + budget.getCategory(),
                        "You exceeded your "
                                + budget.getCategory()
                                + " budget by ₹"
                                + budget.getExceededAmount().toPlainString()
                                + ".",
                        "BUDGET",
                        "HIGH"
                ));

            } else if (budget.getUtilizationPercentage() >= 90) {

                recommendations.add(new FinancialRecommendationDTO(
                        "Budget almost exhausted: " + budget.getCategory(),
                        "You have used "
                                + budget.getUtilizationPercentage()
                                + "% of your "
                                + budget.getCategory()
                                + " budget.",
                        "BUDGET",
                        "MEDIUM"
                ));
            }
        }

        // Savings goals
        if (savingsPerformance.getActiveGoals() > 0
                && savingsPerformance.getOverallGoalProgress() < 50) {

            recommendations.add(new FinancialRecommendationDTO(
                    "Focus on savings goals",
                    "Your overall savings goal progress is "
                            + savingsPerformance.getOverallGoalProgress()
                            + "%. Consider making regular contributions.",
                    "GOALS",
                    "MEDIUM"
            ));
        }

        if (recommendations.isEmpty()) {

            recommendations.add(new FinancialRecommendationDTO(
                    "Keep tracking your finances",
                    "Continue recording your income and expenses to build a more detailed financial picture.",
                    "GENERAL",
                    "LOW"
            ));
        }

        return recommendations;
    }

    // ---------------------------------------------------------
    // UTILITIES
    // ---------------------------------------------------------

    private BigDecimal safeAmount(BigDecimal amount) {
        return amount == null ? BigDecimal.ZERO : amount;
    }

    private double calculatePercentageChange(
            BigDecimal previous,
            BigDecimal current
    ) {

        if (previous == null || current == null) {
            return 0;
        }

        if (previous.compareTo(BigDecimal.ZERO) == 0) {

            return current.compareTo(BigDecimal.ZERO) == 0
                    ? 0
                    : 100;
        }

        return current.subtract(previous)
                .divide(previous.abs(), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .doubleValue();
    }

    private double roundPercentage(double value) {

        return BigDecimal.valueOf(value)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }
}
