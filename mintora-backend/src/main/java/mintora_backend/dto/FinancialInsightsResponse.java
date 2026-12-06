
package mintora_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialInsightsResponse {

    private String month;

    private String overallSummary;

    private List<FinancialInsight> insights;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FinancialInsight {

        private String title;

        private String type;

        private String priority;

        private String category;

        private String description;

        private String recommendation;

        private String potentialImpact;
    }
}
