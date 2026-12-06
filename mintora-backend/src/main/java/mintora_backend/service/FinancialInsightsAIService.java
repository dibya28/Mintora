
package mintora_backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import mintora_backend.dto.FinancialInsightsResponse;
import mintora_backend.dto.FinancialMetricsResponse;
import mintora_backend.entity.Transaction;
import mintora_backend.repository.TransactionRepository;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class FinancialInsightsAIService {

    private final FinancialMetricsService financialMetricsService;
    private final TransactionRepository transactionRepository;

    private final ObjectMapper objectMapper =
            new ObjectMapper().registerModule(new JavaTimeModule());

    private final HttpClient httpClient =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(15))
                    .build();

    private static final int MAX_RETRIES = 3;

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.model}")
    private String model;

    public FinancialInsightsAIService(
            FinancialMetricsService financialMetricsService,
            TransactionRepository transactionRepository) {

        this.financialMetricsService = financialMetricsService;
        this.transactionRepository = transactionRepository;
    }

    public FinancialInsightsResponse generateInsights(
            Long userId,
            String userEmail,
            LocalDate selectedMonth) throws Exception {

        LocalDate monthStart = selectedMonth.withDayOfMonth(1);

        LocalDate monthEnd = selectedMonth.withDayOfMonth(
                selectedMonth.lengthOfMonth());

        LocalDate previousMonthStart =
                monthStart.minusMonths(1);

        LocalDate previousMonthEnd =
                monthStart.minusDays(1);

        FinancialMetricsResponse metrics =
                financialMetricsService.calculateMonthlyMetrics(
                        userId,
                        userEmail,
                        monthStart
                );

        List<Transaction> currentTransactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId,
                        monthStart,
                        monthEnd
                );

        List<Transaction> previousTransactions =
                transactionRepository.findByUserIdAndDateBetween(
                        userId,
                        previousMonthStart,
                        previousMonthEnd
                );

        String financialData = objectMapper.writeValueAsString(
                new FinancialDataPayload(
                        metrics,
                        currentTransactions,
                        previousTransactions
                )
        );

        String prompt = buildPrompt(financialData, monthStart);

        ObjectNode requestBody =
                objectMapper.createObjectNode();

        ObjectNode content =
                requestBody.putObject("contents")
                        .putArray("parts")
                        .addObject();

        content.put("text", prompt);

        ObjectNode generationConfig =
                requestBody.putObject("generationConfig");

        generationConfig.put("temperature", 0.4);
        generationConfig.put("responseMimeType", "application/json");

        String requestJson =
                objectMapper.writeValueAsString(requestBody);

        String url =
                "https://generativelanguage.googleapis.com/v1beta/models/"
                        + model
                        + ":generateContent?key="
                        + apiKey;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                .build();

        HttpResponse<String> response = sendWithRetry(request);

        if (response.statusCode() != 200) {

            System.err.println(
                    "Gemini Financial Insights API Error: "
                            + response.statusCode());

            System.err.println(response.body());

            throw new RuntimeException(
                    "Gemini Financial Insights API failed with status: "
                            + response.statusCode());
        }

        JsonNode root =
                objectMapper.readTree(response.body());

        JsonNode candidates =
                root.path("candidates");

        if (!candidates.isArray()
                || candidates.isEmpty()) {

            throw new RuntimeException(
                    "Gemini returned no insight candidates.");
        }

        JsonNode parts =
                candidates.get(0)
                        .path("content")
                        .path("parts");

        if (!parts.isArray() || parts.isEmpty()) {

            throw new RuntimeException(
                    "Gemini returned an empty insight response.");
        }

        String aiResponse = parts.get(0)
                .path("text")
                .asText();

        if (aiResponse == null
                || aiResponse.isBlank()) {

            throw new RuntimeException(
                    "Gemini returned empty insight text.");
        }

        FinancialInsightsResponse result =
                objectMapper.readValue(
                        aiResponse,
                        FinancialInsightsResponse.class
                );

        result.setMonth(
                YearMonth.from(monthStart).toString());

        return result;
    }

    /**
     * Automatically retries temporary Gemini API errors.
     * Uses exponential backoff.
     */
    private HttpResponse<String> sendWithRetry(
            HttpRequest request) throws Exception {

        int attempt = 0;

        while (true) {

            attempt++;

            try {

                HttpResponse<String> response =
                        httpClient.send(
                                request,
                                HttpResponse.BodyHandlers.ofString()
                        );

                if (!isRetryableStatus(response.statusCode())
                        || attempt > MAX_RETRIES) {

                    return response;
                }

                System.err.println(
                        "Gemini temporary error: "
                                + response.statusCode()
                                + ". Retry attempt "
                                + attempt
                                + " of "
                                + MAX_RETRIES);

                waitBeforeRetry(attempt);

            } catch (InterruptedException e) {

                Thread.currentThread().interrupt();

                throw e;
            }
        }
    }

    /**
     * Retry only temporary server or rate-limit errors.
     */
    private boolean isRetryableStatus(int statusCode) {

        return statusCode == 429
                || statusCode == 500
                || statusCode == 502
                || statusCode == 503
                || statusCode == 504;
    }

    /**
     * Exponential backoff:
     * 1 second, 2 seconds, 4 seconds.
     */
    private void waitBeforeRetry(int attempt)
            throws InterruptedException {

        long delaySeconds = (long) Math.pow(2, attempt - 1);

        Thread.sleep(delaySeconds * 1000);
    }

    private String buildPrompt(
            String financialData,
            LocalDate month) {

        return """
                You are Mintora's intelligent personal finance analyst.

                Analyze the following financial data for %s.

                FINANCIAL DATA:
                %s

                TASK:

                Analyze the user's real financial behavior and generate
                useful, personalized financial insights.

                Look for:

                1. Spending trends compared with the previous month.
                2. Categories where spending is unusually high.
                3. Budget utilization, near-limit budgets and exceeded budgets.
                4. Spending patterns that could potentially be improved.
                5. Opportunities to improve savings.
                6. Relevant savings goal progress.
                7. Unusual transactions or patterns, but only when the
                   available data genuinely supports the observation.

                RULES:

                - Use only the financial data provided.
                - Never invent transaction amounts, percentages or statistics.
                - All monetary values must be expressed in Indian Rupees (INR).
                - Always use the ₹ symbol when mentioning monetary amounts.
                - Never use $, USD, dollars, or any other foreign currency.
                - Use Indian number formatting where appropriate
                  (e.g., ₹1,50,000).
                - Do not claim a transaction is fraudulent.
                - Do not label spending as unusual without sufficient
                  evidence from the supplied data.
                - If there is insufficient data for a particular insight,
                  do not generate that insight.
                - Avoid generic advice.
                - Recommendations must be specific and actionable.
                - Avoid repetitive insights.
                - Keep descriptions concise and understandable.
                - potentialImpact must be grounded in the available data.
                - If a financial impact cannot be reasonably estimated,
                  explain the potential benefit qualitatively instead.
                - Generate between 3 and 8 insights when sufficient
                  data is available.
                - Do not force 3 insights when the data is insufficient.

                TYPES:
                TREND
                WARNING
                OPPORTUNITY
                ANOMALY
                SAVINGS

                PRIORITIES:
                HIGH
                MEDIUM
                LOW

                Return ONLY valid JSON with this structure:

                {
                  "overallSummary": "Short financial summary",
                  "insights": [
                    {
                      "title": "Insight title",
                      "type": "TREND",
                      "priority": "MEDIUM",
                      "category": "Food",
                      "description": "What the data indicates",
                      "recommendation": "Specific actionable advice",
                      "potentialImpact": "Potential benefit"
                    }
                  ]
                }

                Return valid JSON only.
                No Markdown.
                No code fences.
                """.formatted(
                YearMonth.from(month),
                financialData
        );
    }

    private record FinancialDataPayload(
            FinancialMetricsResponse metrics,
            List<Transaction> currentTransactions,
            List<Transaction> previousTransactions
    ) {
    }
}
