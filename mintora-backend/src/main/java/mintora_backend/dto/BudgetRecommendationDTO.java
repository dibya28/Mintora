package mintora_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetRecommendationDTO {

    private String category;

    private BigDecimal averageMonthlyExpense;

    private BigDecimal previousMonthExpense;

    private BigDecimal currentBudget;

    private BigDecimal recommendedBudget;

    private BigDecimal potentialSavings;

    private String spendingTrend;

    private String recommendationType;

    private String recommendationReason;

    private boolean existingBudget;
}