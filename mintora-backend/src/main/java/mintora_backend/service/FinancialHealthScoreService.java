
package mintora_backend.service;

import mintora_backend.dto.FinancialHealthScoreResponse;
import mintora_backend.dto.FinancialMetricsResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class FinancialHealthScoreService {

    private static final int SAVINGS_MAX = 35;
    private static final int BUDGET_MAX = 25;
    private static final int EXPENSE_MAX = 20;
    private static final int GOALS_MAX = 20;

    public FinancialHealthScoreResponse calculateScore(
            FinancialMetricsResponse metrics
    ) {

        BigDecimal savingsRate = safe(metrics.getOverview().getSavingsRate());

        BigDecimal expenseRatio = safe(
                metrics.getOverview().getExpenseToIncomeRatio()
        );

        BigDecimal budgetUtilization = safe(
                metrics.getBudgets().getUtilizationPercentage()
        );

        BigDecimal goalProgress = safe(
                metrics.getSavingsGoals().getOverallProgressPercentage()
        );

        // ================= SAVINGS PERFORMANCE =================

        int savingsScore = scoreSavingsPerformance(savingsRate);

        // ================= BUDGET DISCIPLINE =================

        int budgetScore = scoreBudgetDiscipline(
                budgetUtilization,
                metrics.getBudgets().getBudgetCount()
        );

        // ================= EXPENSE MANAGEMENT =================

        int expenseScore = scoreExpenseManagement(expenseRatio);

        // ================= SAVINGS GOAL PROGRESS =================

        int goalScore = scoreSavingsGoals(
                goalProgress,
                metrics.getSavingsGoals().getTotalGoals()
        );

        int totalScore = savingsScore
                + budgetScore
                + expenseScore
                + goalScore;

        String healthStatus = determineHealthStatus(totalScore);

        FinancialHealthScoreResponse.ScoreBreakdown breakdown =
                FinancialHealthScoreResponse.ScoreBreakdown.builder()
                        .savingsPerformanceScore(savingsScore)
                        .savingsPerformanceMax(SAVINGS_MAX)
                        .budgetDisciplineScore(budgetScore)
                        .budgetDisciplineMax(BUDGET_MAX)
                        .expenseManagementScore(expenseScore)
                        .expenseManagementMax(EXPENSE_MAX)
                        .savingsGoalProgressScore(goalScore)
                        .savingsGoalProgressMax(GOALS_MAX)
                        .build();

        return FinancialHealthScoreResponse.builder()
                .totalScore(totalScore)
                .healthStatus(healthStatus)
                .breakdown(breakdown)
                .savingsRate(savingsRate)
                .expenseToIncomeRatio(expenseRatio)
                .budgetUtilization(budgetUtilization)
                .savingsGoalProgress(goalProgress)
                .build();
    }


    // ================= SAVINGS PERFORMANCE =================

    private int scoreSavingsPerformance(BigDecimal savingsRate) {

        if (savingsRate.compareTo(BigDecimal.ZERO) <= 0) {
            return 0;
        }

        if (savingsRate.compareTo(BigDecimal.valueOf(20)) >= 0) {
            return SAVINGS_MAX;
        }

        return scaleScore(savingsRate, 20, SAVINGS_MAX);
    }


    // ================= BUDGET DISCIPLINE =================

    private int scoreBudgetDiscipline(
            BigDecimal utilization,
            int budgetCount
    ) {

        // No budget created: neutral score rather than a penalty.
        if (budgetCount <= 0) {
            return 15;
        }

        if (utilization.compareTo(BigDecimal.valueOf(80)) <= 0) {
            return BUDGET_MAX;
        }

        if (utilization.compareTo(BigDecimal.valueOf(100)) >= 0) {
            return 0;
        }

        // Gradually reduce score between 80% and 100%.
        BigDecimal remainingPerformance = BigDecimal.valueOf(100)
                .subtract(utilization)
                .divide(BigDecimal.valueOf(20), 4, RoundingMode.HALF_UP);

        return remainingPerformance
                .multiply(BigDecimal.valueOf(BUDGET_MAX))
                .setScale(0, RoundingMode.HALF_UP)
                .intValue();
    }


    // ================= EXPENSE MANAGEMENT =================

    private int scoreExpenseManagement(BigDecimal expenseRatio) {

        if (expenseRatio.compareTo(BigDecimal.ZERO) < 0) {
            return EXPENSE_MAX;
        }

        if (expenseRatio.compareTo(BigDecimal.valueOf(50)) <= 0) {
            return EXPENSE_MAX;
        }

        if (expenseRatio.compareTo(BigDecimal.valueOf(100)) >= 0) {
            return 0;
        }

        // Score decreases as expense-to-income ratio increases.
        BigDecimal remainingPerformance = BigDecimal.valueOf(100)
                .subtract(expenseRatio)
                .divide(BigDecimal.valueOf(50), 4, RoundingMode.HALF_UP);

        return remainingPerformance
                .multiply(BigDecimal.valueOf(EXPENSE_MAX))
                .setScale(0, RoundingMode.HALF_UP)
                .intValue();
    }


    // ================= SAVINGS GOALS =================

    private int scoreSavingsGoals(
            BigDecimal progress,
            int totalGoals
    ) {

        // No goals created: neutral score rather than a penalty.
        if (totalGoals <= 0) {
            return 10;
        }

        if (progress.compareTo(BigDecimal.ZERO) <= 0) {
            return 0;
        }

        if (progress.compareTo(BigDecimal.valueOf(100)) >= 0) {
            return GOALS_MAX;
        }

        return scaleScore(progress, 100, GOALS_MAX);
    }


    // ================= SCALE SCORE =================

    private int scaleScore(
            BigDecimal value,
            int maximumValue,
            int maximumScore
    ) {

        return value
                .multiply(BigDecimal.valueOf(maximumScore))
                .divide(
                        BigDecimal.valueOf(maximumValue),
                        2,
                        RoundingMode.HALF_UP
                )
                .setScale(0, RoundingMode.HALF_UP)
                .intValue();
    }


    // ================= HEALTH STATUS =================

    private String determineHealthStatus(int score) {

        if (score >= 90) {
            return "Excellent";
        }

        if (score >= 75) {
            return "Very Good";
        }

        if (score >= 60) {
            return "Good";
        }

        if (score >= 40) {
            return "Fair";
        }

        return "Poor";
    }


    // ================= SAFE VALUE =================

    private BigDecimal safe(BigDecimal value) {

        return value == null ? BigDecimal.ZERO : value;
    }
}
