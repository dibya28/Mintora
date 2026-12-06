
package mintora_backend.controller;

import mintora_backend.dto.FinancialHealthAIResponse;
import mintora_backend.dto.FinancialHealthScoreResponse;
import mintora_backend.dto.FinancialMetricsResponse;
import mintora_backend.service.FinancialHealthAIService;
import mintora_backend.service.FinancialHealthScoreService;
import mintora_backend.service.FinancialMetricsService;
import mintora_backend.repository.UserRepository;
import mintora_backend.entity.User;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/financial-health")
public class FinancialHealthAIController {

    private final FinancialHealthAIService financialHealthAIService;
    private final FinancialMetricsService financialMetricsService;
    private final FinancialHealthScoreService financialHealthScoreService;
    private final UserRepository userRepository;

    public FinancialHealthAIController(
            FinancialHealthAIService financialHealthAIService,
            FinancialMetricsService financialMetricsService,
            FinancialHealthScoreService financialHealthScoreService,
            UserRepository userRepository) {

        this.financialHealthAIService = financialHealthAIService;
        this.financialMetricsService = financialMetricsService;
        this.financialHealthScoreService = financialHealthScoreService;
        this.userRepository = userRepository;
    }

    @GetMapping("/ai-explanation")
    public ResponseEntity<FinancialHealthAIResponse> getAIExplanation(
            @RequestParam(required = false) String month) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDate selectedMonth = month != null
                ? LocalDate.parse(month + "-01")
                : LocalDate.now().withDayOfMonth(1);

        FinancialMetricsResponse metrics =
                financialMetricsService.calculateMonthlyMetrics(
                        user.getId(),
                        user.getEmail(),
                        selectedMonth
                );

        FinancialHealthScoreResponse score =
                financialHealthScoreService.calculateScore(metrics);

        FinancialHealthAIResponse aiResponse =
                financialHealthAIService.generateHealthExplanation(
                        metrics,
                        score
                );

        return ResponseEntity.ok(aiResponse);
    }
}
