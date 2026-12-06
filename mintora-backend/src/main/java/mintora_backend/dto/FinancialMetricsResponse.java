
package mintora_backend.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialMetricsResponse {

    private LocalDate month;

    private FinancialOverview overview;

    private List<CategoryMetric> categories;

    private BudgetMetrics budgets;

    private SavingsGoalMetrics savingsGoals;

    private TransactionStatistics transactionStatistics;

    private MonthlyComparison monthlyComparison;


    // ================= FINANCIAL OVERVIEW =================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FinancialOverview {

        private BigDecimal totalIncome;

        private BigDecimal totalExpenses;

        private BigDecimal netSavings;

        private BigDecimal savingsRate;

        private BigDecimal expenseToIncomeRatio;
    }


    // ================= CATEGORY METRICS =================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategoryMetric {

        private String category;

        private BigDecimal totalSpent;

        private BigDecimal percentageOfExpenses;

        private Integer transactionCount;
    }


    // ================= BUDGET METRICS =================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BudgetMetrics {

        private BigDecimal totalBudget;

        private BigDecimal totalSpentAgainstBudgets;

        private BigDecimal remainingBudget;

        private BigDecimal utilizationPercentage;

        private Integer budgetCount;

        private Integer overBudgetCategories;

        private Integer nearLimitCategories;
    }


    // ================= SAVINGS GOAL METRICS =================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SavingsGoalMetrics {

        private BigDecimal totalTargetAmount;

        private BigDecimal totalSavedAmount;

        private BigDecimal totalRemainingAmount;

        private BigDecimal overallProgressPercentage;

        private Integer activeGoals;

        private Integer completedGoals;

        private Integer totalGoals;
    }


    // ================= TRANSACTION STATISTICS =================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TransactionStatistics {

        private Integer totalTransactions;

        private Integer incomeTransactions;

        private Integer expenseTransactions;

        private Integer recurringTransactions;

        private BigDecimal averageExpense;

        private BigDecimal averageIncome;
    }


    // ================= MONTHLY COMPARISON =================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MonthlyComparison {

        private BigDecimal previousMonthIncome;

        private BigDecimal previousMonthExpenses;

        private BigDecimal previousMonthNetSavings;

        private BigDecimal incomeChangePercentage;

        private BigDecimal expenseChangePercentage;

        private BigDecimal savingsChangePercentage;
    }
}
