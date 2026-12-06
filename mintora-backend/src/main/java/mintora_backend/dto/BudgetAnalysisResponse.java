package mintora_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetAnalysisResponse {

    private LocalDate analysisStartDate;

    private LocalDate analysisEndDate;

    private int monthsAnalyzed;

    private List<BudgetCategoryAnalysisDTO> categories;

}