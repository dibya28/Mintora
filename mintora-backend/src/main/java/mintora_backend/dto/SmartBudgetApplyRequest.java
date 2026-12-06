package mintora_backend.dto;

import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SmartBudgetApplyRequest {

    private LocalDate month;

    private List<RecommendationItem> recommendations;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendationItem {

        private String category;

        private Double recommendedBudget;
    }
}