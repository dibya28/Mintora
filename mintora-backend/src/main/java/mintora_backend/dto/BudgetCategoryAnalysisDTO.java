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
public class BudgetCategoryAnalysisDTO {

    private String category;

    private BigDecimal totalExpense;

    private BigDecimal averageMonthlyExpense3Months;

    private BigDecimal averageMonthlyExpense6Months;

    private BigDecimal previousMonthExpense;

    private BigDecimal highestMonthlyExpense;

    private BigDecimal lowestMonthlyExpense;

    private BigDecimal previous3MonthsAverage;

    private BigDecimal preceding3MonthsAverage;

    private BigDecimal trendPercentage;

    private String spendingTrend;

    private Long transactionCount;
}