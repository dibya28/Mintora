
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
public class FinancialHealthAIResponse {

    private String overallAssessment;

    private List<String> strengths;

    private List<String> areasForImprovement;

    private List<String> recommendations;

    private String scoreExplanation;

    private String disclaimer;
}
