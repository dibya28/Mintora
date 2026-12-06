package mintora_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SmartBudgetPlannerResponse {

    private LocalDate planningMonth;

    private int monthsAnalyzed;

    private BigDecimal totalHistoricalMonthlyExpense;

    private BigDecimal totalCurrentBudget;

    private BigDecimal totalRecommendedBudget;

    private BigDecimal estimatedMonthlySavings;

    private List<BudgetRecommendationDTO> recommendations;

    private String overallSummary;
}