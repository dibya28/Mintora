
package mintora_backend.service;

import mintora_backend.dto.FinancialMetricsResponse;
import mintora_backend.entity.Budget;
import mintora_backend.entity.SavingsGoal;
import mintora_backend.entity.Transaction;
import mintora_backend.repository.BudgetRepository;
import mintora_backend.repository.SavingsGoalRepository;
import mintora_backend.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FinancialMetricsService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;

    public FinancialMetricsService(
            TransactionRepository transactionRepository,
            BudgetRepository budgetRepository,
            SavingsGoalRepository savingsGoalRepository
    ) {
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.savingsGoalRepository = savingsGoalRepository;
    }

    public FinancialMetricsResponse calculateMonthlyMetrics(
            Long userId,
            String userEmail,
            LocalDate month
    ) {

        LocalDate normalizedMonth = month.withDayOfMonth(1);

        LocalDate startDate = normalizedMonth;
        LocalDate endDate = normalizedMonth.withDayOfMonth(
                normalizedMonth.lengthOfMonth()
        );

        // ================= CURRENT MONTH TRANSACTIONS =================

        List<Transaction> transactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId,
                        startDate,
                        endDate
                );

        List<Transaction> incomeTransactions = transactions.stream()
                .filter(t -> t.getType() == Transaction.TransactionType.INCOME)
                .toList();

        List<Transaction> expenseTransactions = transactions.stream()
                .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                .toList();

        BigDecimal totalIncome = sumAmounts(incomeTransactions);
        BigDecimal totalExpenses = sumAmounts(expenseTransactions);

        BigDecimal netSavings = totalIncome.subtract(totalExpenses);

        BigDecimal savingsRate = calculatePercentage(
                netSavings,
                totalIncome
        );

        BigDecimal expenseToIncomeRatio = calculatePercentage(
                totalExpenses,
                totalIncome
        );

        // ================= CATEGORY METRICS =================

        List<FinancialMetricsResponse.CategoryMetric> categories =
                calculateCategoryMetrics(expenseTransactions, totalExpenses);

        // ================= TRANSACTION STATISTICS =================

        BigDecimal averageExpense = calculateAverage(
                totalExpenses,
                expenseTransactions.size()
        );

        BigDecimal averageIncome = calculateAverage(
                totalIncome,
                incomeTransactions.size()
        );

        long recurringCount = transactions.stream()
                .filter(Transaction::isRecurring)
                .count();

        // ================= BUDGET METRICS =================

        List<Budget> monthlyBudgets =
                budgetRepository.findByUserEmailAndBudgetMonthBetweenOrderByCategoryAsc(
                        userEmail,
                        startDate,
                        endDate
                );

        FinancialMetricsResponse.BudgetMetrics budgetMetrics =
                calculateBudgetMetrics(
                        monthlyBudgets,
                        expenseTransactions
                );

        // ================= SAVINGS GOAL METRICS =================

        List<SavingsGoal> savingsGoals =
                savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId);

        FinancialMetricsResponse.SavingsGoalMetrics savingsGoalMetrics =
                calculateSavingsGoalMetrics(savingsGoals);

        // ================= MONTHLY COMPARISON =================

        FinancialMetricsResponse.MonthlyComparison monthlyComparison =
                calculateMonthlyComparison(userId, normalizedMonth);

        // ================= OVERVIEW =================

        FinancialMetricsResponse.FinancialOverview overview =
                FinancialMetricsResponse.FinancialOverview.builder()
                        .totalIncome(totalIncome)
                        .totalExpenses(totalExpenses)
                        .netSavings(netSavings)
                        .savingsRate(savingsRate)
                        .expenseToIncomeRatio(expenseToIncomeRatio)
                        .build();

        // ================= STATISTICS =================

        FinancialMetricsResponse.TransactionStatistics statistics =
                FinancialMetricsResponse.TransactionStatistics.builder()
                        .totalTransactions(transactions.size())
                        .incomeTransactions(incomeTransactions.size())
                        .expenseTransactions(expenseTransactions.size())
                        .recurringTransactions((int) recurringCount)
                        .averageExpense(averageExpense)
                        .averageIncome(averageIncome)
                        .build();

        // ================= RESPONSE =================

        return FinancialMetricsResponse.builder()
                .month(normalizedMonth)
                .overview(overview)
                .categories(categories)
                .budgets(budgetMetrics)
                .savingsGoals(savingsGoalMetrics)
                .transactionStatistics(statistics)
                .monthlyComparison(monthlyComparison)
                .build();
    }


    // ================= TOTAL AMOUNT =================

    private BigDecimal sumAmounts(List<Transaction> transactions) {

        return transactions.stream()
                .map(Transaction::getAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }


    // ================= PERCENTAGE =================

    private BigDecimal calculatePercentage(
            BigDecimal numerator,
            BigDecimal denominator
    ) {

        if (denominator == null ||
                denominator.compareTo(BigDecimal.ZERO) == 0) {

            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return numerator
                .multiply(BigDecimal.valueOf(100))
                .divide(denominator, 2, RoundingMode.HALF_UP);
    }


    // ================= PERCENTAGE CHANGE =================

    private BigDecimal calculateChangePercentage(
            BigDecimal currentValue,
            BigDecimal previousValue
    ) {

        if (previousValue == null ||
                previousValue.compareTo(BigDecimal.ZERO) == 0) {

            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal baseline = previousValue.abs();

        return currentValue.subtract(previousValue)
                .multiply(BigDecimal.valueOf(100))
                .divide(baseline, 2, RoundingMode.HALF_UP);
    }


    // ================= AVERAGE =================

    private BigDecimal calculateAverage(
            BigDecimal total,
            int count
    ) {

        if (count == 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return total.divide(
                BigDecimal.valueOf(count),
                2,
                RoundingMode.HALF_UP
        );
    }


    // ================= CATEGORY ANALYTICS =================

    private List<FinancialMetricsResponse.CategoryMetric>
    calculateCategoryMetrics(
            List<Transaction> expenseTransactions,
            BigDecimal totalExpenses
    ) {

        Map<String, List<Transaction>> groupedTransactions =
                expenseTransactions.stream()
                        .collect(Collectors.groupingBy(
                                Transaction::getCategory
                        ));

        return groupedTransactions.entrySet().stream()
                .map(entry -> {

                    String category = entry.getKey();
                    List<Transaction> categoryTransactions = entry.getValue();

                    BigDecimal categoryTotal = sumAmounts(
                            categoryTransactions
                    );

                    BigDecimal percentage = calculatePercentage(
                            categoryTotal,
                            totalExpenses
                    );

                    return FinancialMetricsResponse.CategoryMetric.builder()
                            .category(category)
                            .totalSpent(categoryTotal)
                            .percentageOfExpenses(percentage)
                            .transactionCount(categoryTransactions.size())
                            .build();
                })
                .sorted(
                        Comparator.comparing(
                                FinancialMetricsResponse.CategoryMetric::getTotalSpent
                        ).reversed()
                )
                .collect(Collectors.toList());
    }


    // ================= BUDGET ANALYTICS =================

    private FinancialMetricsResponse.BudgetMetrics calculateBudgetMetrics(
            List<Budget> budgets,
            List<Transaction> expenseTransactions
    ) {

        Map<String, BigDecimal> spendingByCategory =
                expenseTransactions.stream()
                        .collect(Collectors.groupingBy(
                                Transaction::getCategory,
                                Collectors.reducing(
                                        BigDecimal.ZERO,
                                        Transaction::getAmount,
                                        BigDecimal::add
                                )
                        ));

        BigDecimal totalBudget = BigDecimal.ZERO;
        BigDecimal totalSpentAgainstBudgets = BigDecimal.ZERO;

        int overBudgetCategories = 0;
        int nearLimitCategories = 0;

        for (Budget budget : budgets) {

            BigDecimal budgetLimit = budget.getLimitAmount() == null
                    ? BigDecimal.ZERO
                    : BigDecimal.valueOf(budget.getLimitAmount());

            BigDecimal categorySpent = spendingByCategory.getOrDefault(
                    budget.getCategory(),
                    BigDecimal.ZERO
            );

            totalBudget = totalBudget.add(budgetLimit);

            totalSpentAgainstBudgets =
                    totalSpentAgainstBudgets.add(categorySpent);

            if (budgetLimit.compareTo(BigDecimal.ZERO) > 0) {

                BigDecimal categoryUtilization = calculatePercentage(
                        categorySpent,
                        budgetLimit
                );

                if (categoryUtilization.compareTo(
                        BigDecimal.valueOf(100)
                ) >= 0) {

                    overBudgetCategories++;

                } else if (categoryUtilization.compareTo(
                        BigDecimal.valueOf(80)
                ) >= 0) {

                    nearLimitCategories++;
                }
            }
        }

        BigDecimal remainingBudget = totalBudget.subtract(
                totalSpentAgainstBudgets
        );

        BigDecimal utilizationPercentage = calculatePercentage(
                totalSpentAgainstBudgets,
                totalBudget
        );

        return FinancialMetricsResponse.BudgetMetrics.builder()
                .totalBudget(totalBudget)
                .totalSpentAgainstBudgets(totalSpentAgainstBudgets)
                .remainingBudget(remainingBudget)
                .utilizationPercentage(utilizationPercentage)
                .budgetCount(budgets.size())
                .overBudgetCategories(overBudgetCategories)
                .nearLimitCategories(nearLimitCategories)
                .build();
    }


    // ================= SAVINGS GOAL ANALYTICS =================

    private FinancialMetricsResponse.SavingsGoalMetrics
    calculateSavingsGoalMetrics(List<SavingsGoal> goals) {

        BigDecimal totalTargetAmount = BigDecimal.ZERO;
        BigDecimal totalSavedAmount = BigDecimal.ZERO;
        BigDecimal totalRemainingAmount = BigDecimal.ZERO;

        int activeGoals = 0;
        int completedGoals = 0;

        for (SavingsGoal goal : goals) {

            BigDecimal targetAmount = goal.getTargetAmount() == null
                    ? BigDecimal.ZERO
                    : goal.getTargetAmount();

            BigDecimal savedAmount = goal.getSavedAmount() == null
                    ? BigDecimal.ZERO
                    : goal.getSavedAmount();

            totalTargetAmount = totalTargetAmount.add(targetAmount);
            totalSavedAmount = totalSavedAmount.add(savedAmount);

            BigDecimal remainingForGoal = targetAmount.subtract(savedAmount);

            if (remainingForGoal.compareTo(BigDecimal.ZERO) < 0) {
                remainingForGoal = BigDecimal.ZERO;
            }

            totalRemainingAmount = totalRemainingAmount.add(
                    remainingForGoal
            );

            String status = goal.getStatus();

            if ("COMPLETED".equalsIgnoreCase(status)) {
                completedGoals++;
            } else if ("ACTIVE".equalsIgnoreCase(status)) {
                activeGoals++;
            }
        }

        BigDecimal overallProgressPercentage = calculatePercentage(
                totalSavedAmount,
                totalTargetAmount
        );

        return FinancialMetricsResponse.SavingsGoalMetrics.builder()
                .totalTargetAmount(totalTargetAmount)
                .totalSavedAmount(totalSavedAmount)
                .totalRemainingAmount(totalRemainingAmount)
                .overallProgressPercentage(overallProgressPercentage)
                .activeGoals(activeGoals)
                .completedGoals(completedGoals)
                .totalGoals(goals.size())
                .build();
    }


    // ================= MONTHLY COMPARISON =================

    private FinancialMetricsResponse.MonthlyComparison
    calculateMonthlyComparison(
            Long userId,
            LocalDate currentMonth
    ) {

        LocalDate previousMonth = currentMonth.minusMonths(1);

        LocalDate previousStart = previousMonth.withDayOfMonth(1);
        LocalDate previousEnd = previousMonth.withDayOfMonth(
                previousMonth.lengthOfMonth()
        );

        List<Transaction> previousTransactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId,
                        previousStart,
                        previousEnd
                );

        List<Transaction> previousIncomeTransactions =
                previousTransactions.stream()
                        .filter(t -> t.getType() == Transaction.TransactionType.INCOME)
                        .toList();

        List<Transaction> previousExpenseTransactions =
                previousTransactions.stream()
                        .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                        .toList();

        BigDecimal previousMonthIncome =
                sumAmounts(previousIncomeTransactions);

        BigDecimal previousMonthExpenses =
                sumAmounts(previousExpenseTransactions);

        BigDecimal previousMonthNetSavings =
                previousMonthIncome.subtract(previousMonthExpenses);

        // Current month transactions
        LocalDate currentStart = currentMonth.withDayOfMonth(1);
        LocalDate currentEnd = currentMonth.withDayOfMonth(
                currentMonth.lengthOfMonth()
        );

        List<Transaction> currentTransactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId,
                        currentStart,
                        currentEnd
                );

        BigDecimal currentMonthIncome = sumAmounts(
                currentTransactions.stream()
                        .filter(t -> t.getType() == Transaction.TransactionType.INCOME)
                        .toList()
        );

        BigDecimal currentMonthExpenses = sumAmounts(
                currentTransactions.stream()
                        .filter(t -> t.getType() == Transaction.TransactionType.EXPENSE)
                        .toList()
        );

        BigDecimal currentMonthNetSavings =
                currentMonthIncome.subtract(currentMonthExpenses);

        BigDecimal incomeChangePercentage = calculateChangePercentage(
                currentMonthIncome,
                previousMonthIncome
        );

        BigDecimal expenseChangePercentage = calculateChangePercentage(
                currentMonthExpenses,
                previousMonthExpenses
        );

        BigDecimal savingsChangePercentage = calculateChangePercentage(
                currentMonthNetSavings,
                previousMonthNetSavings
        );

        return FinancialMetricsResponse.MonthlyComparison.builder()
                .previousMonthIncome(previousMonthIncome)
                .previousMonthExpenses(previousMonthExpenses)
                .previousMonthNetSavings(previousMonthNetSavings)
                .incomeChangePercentage(incomeChangePercentage)
                .expenseChangePercentage(expenseChangePercentage)
                .savingsChangePercentage(savingsChangePercentage)
                .build();
    }
}
