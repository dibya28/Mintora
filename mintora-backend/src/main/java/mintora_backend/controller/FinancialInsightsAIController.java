
package mintora_backend.controller;

import mintora_backend.dto.FinancialInsightsResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.FinancialInsightsAIService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;

import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/api/financial-insights")
public class FinancialInsightsAIController {

    private final FinancialInsightsAIService financialInsightsAIService;
    private final UserRepository userRepository;

    public FinancialInsightsAIController(
            FinancialInsightsAIService financialInsightsAIService,
            UserRepository userRepository) {

        this.financialInsightsAIService = financialInsightsAIService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public FinancialInsightsResponse getFinancialInsights(
            @RequestParam(required = false) String month)
            throws Exception {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        LocalDate selectedMonth;

        if (month != null && !month.isBlank()) {

            selectedMonth = YearMonth.parse(month)
                    .atDay(1);

        } else {

            selectedMonth = LocalDate.now()
                    .withDayOfMonth(1);
        }

        return financialInsightsAIService.generateInsights(
                user.getId(),
                user.getEmail(),
                selectedMonth
        );
    }
}
