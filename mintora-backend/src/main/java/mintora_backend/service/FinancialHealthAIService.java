
package mintora_backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import mintora_backend.dto.FinancialHealthAIResponse;
import mintora_backend.dto.FinancialHealthScoreResponse;
import mintora_backend.dto.FinancialMetricsResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class FinancialHealthAIService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-2.5-flash}")
    private String model;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    private final ObjectMapper objectMapper =
            new ObjectMapper().registerModule(new JavaTimeModule());

    public FinancialHealthAIResponse generateHealthExplanation(
            FinancialMetricsResponse metrics,
            FinancialHealthScoreResponse score) {

        try {
            String prompt = buildPrompt(metrics, score);

            String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model + ":generateContent?key=" + apiKey;

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(
                            Map.of(
                                    "parts", List.of(
                                            Map.of("text", prompt)
                                    )
                            )
                    ),
                    "generationConfig", Map.of(
                            "temperature", 0.4,
                            "responseMimeType", "application/json"
                    )
            );

            String jsonBody = objectMapper.writeValueAsString(requestBody);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(60))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            System.out.println("Mintora AI: Sending request to Gemini...");

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            System.out.println("Mintora AI: Gemini HTTP Status = "
                    + response.statusCode());

            if (response.statusCode() < 200
                    || response.statusCode() >= 300) {

                System.err.println("Gemini API Error Response: "
                        + response.body());

                throw new RuntimeException(
                        "Gemini API returned HTTP "
                                + response.statusCode() + ": "
                                + response.body()
                );
            }

            JsonNode root = objectMapper.readTree(response.body());

            JsonNode candidates = root.path("candidates");

            if (!candidates.isArray() || candidates.isEmpty()) {

                System.err.println("Gemini response: "
                        + root.toPrettyString());

                throw new RuntimeException(
                        "Gemini returned no response candidates."
                );
            }

            JsonNode parts = candidates.get(0)
                    .path("content")
                    .path("parts");

            if (!parts.isArray() || parts.isEmpty()) {

                System.err.println("Gemini response: "
                        + root.toPrettyString());

                throw new RuntimeException(
                        "Gemini response did not contain valid text content."
                );
            }

            JsonNode textNode = parts.get(0).path("text");

            if (textNode.isMissingNode() || textNode.isNull()) {
                throw new RuntimeException(
                        "Gemini response text was missing."
                );
            }

            String aiText = textNode.asText();

            System.out.println("Mintora AI: Response received successfully.");

            return objectMapper.readValue(
                    aiText,
                    FinancialHealthAIResponse.class
            );

        } catch (Exception e) {

            System.err.println("Mintora AI Generation Failed: "
                    + e.getMessage());

            e.printStackTrace();

            throw new RuntimeException(
                    "Failed to generate AI financial health explanation: "
                            + e.getMessage(),
                    e
            );
        }
    }

    private String buildPrompt(
            FinancialMetricsResponse metrics,
            FinancialHealthScoreResponse score) {

        return """
                You are Mintora's personal financial wellness AI assistant.

                Analyze the user's financial health using ONLY the financial
                information provided below.

                Your task is to provide a helpful, practical, supportive and
                personalized financial health assessment.

                FINANCIAL HEALTH SCORE:
                Score: %s/100
                Status: %s

                SCORE BREAKDOWN:
                %s

                FINANCIAL METRICS:
                %s

                RULES:
                1. Explain the financial health score in simple language.
                2. Identify genuine financial strengths.
                3. Identify areas that need improvement.
                4. Give actionable and realistic recommendations.
                5. Avoid generic advice whenever the provided data allows
                   personalized recommendations.
                6. Never invent transactions, income, expenses, goals or budgets.
                7. Do not claim that the score is an official credit score.
                8. Do not recommend investments or financial products.
                9. Be encouraging, practical and concise.
                10. Return ONLY valid JSON.

                Return this exact JSON structure:

                {
                  "overallAssessment": "A concise overall assessment",
                  "strengths": ["Strength 1", "Strength 2"],
                  "areasForImprovement": ["Area 1", "Area 2"],
                  "recommendations": ["Recommendation 1", "Recommendation 2"],
                  "scoreExplanation": "Explain how the score relates to the user's financial metrics",
                  "disclaimer": "A brief disclaimer that this is educational financial guidance"
                }
                """.formatted(
                score.getTotalScore(),
                score.getHealthStatus(),
                objectMapper.valueToTree(score.getBreakdown()).toString(),
                objectMapper.valueToTree(metrics).toString()
        );
    }
}
