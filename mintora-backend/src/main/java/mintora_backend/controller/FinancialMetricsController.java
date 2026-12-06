
package mintora_backend.controller;

import mintora_backend.dto.FinancialMetricsResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.FinancialMetricsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/financial-metrics")
public class FinancialMetricsController {

    private final FinancialMetricsService financialMetricsService;
    private final UserRepository userRepository;

    public FinancialMetricsController(
            FinancialMetricsService financialMetricsService,
            UserRepository userRepository
    ) {
        this.financialMetricsService = financialMetricsService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<FinancialMetricsResponse> getFinancialMetrics(
            @RequestParam(required = false) String month
    ) {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal()
                .toString();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        LocalDate selectedMonth;

        if (month == null || month.isBlank()) {
            selectedMonth = LocalDate.now();
        } else {
            selectedMonth = LocalDate.parse(month + "-01");
        }

        FinancialMetricsResponse metrics =
                financialMetricsService.calculateMonthlyMetrics(
                        user.getId(),
                        user.getEmail(),
                        selectedMonth
                );

        return ResponseEntity.ok(metrics);
    }
}
