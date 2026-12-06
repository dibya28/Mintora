
package mintora_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialHealthScoreResponse {

    private Integer totalScore;
    private String healthStatus;

    private ScoreBreakdown breakdown;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ScoreBreakdown {

        private Integer savingsPerformanceScore;
        private Integer savingsPerformanceMax;

        private Integer budgetDisciplineScore;
        private Integer budgetDisciplineMax;

        private Integer expenseManagementScore;
        private Integer expenseManagementMax;

        private Integer savingsGoalProgressScore;
        private Integer savingsGoalProgressMax;
    }

    private BigDecimal savingsRate;
    private BigDecimal expenseToIncomeRatio;
    private BigDecimal budgetUtilization;
    private BigDecimal savingsGoalProgress;
}
