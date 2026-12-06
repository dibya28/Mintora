
package mintora_backend.controller;

import mintora_backend.dto.SmartBudgetPlannerResponse;
import mintora_backend.dto.SmartBudgetApplyRequest;
import mintora_backend.dto.SmartBudgetApplyResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.SmartBudgetPlannerService;
import mintora_backend.service.BudgetService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;

@RestController
@RequestMapping("/api/smart-budget-planner")
@RequiredArgsConstructor
public class SmartBudgetPlannerController {

    private final SmartBudgetPlannerService smartBudgetPlannerService;
    private final UserRepository userRepository;
    private final BudgetService budgetService;

    // Generate Smart Budget Plan
    @GetMapping
    public ResponseEntity<SmartBudgetPlannerResponse> getBudgetPlan(
            @RequestParam(required = false) String month) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        LocalDate planningMonth;

        if (month != null && !month.isBlank()) {
            planningMonth = YearMonth.parse(month)
                    .atDay(1);
        } else {
            planningMonth = LocalDate.now()
                    .withDayOfMonth(1);
        }

        SmartBudgetPlannerResponse response =
                smartBudgetPlannerService.generatePlan(
                        user.getId(),
                        user.getEmail(),
                        planningMonth
                );

        return ResponseEntity.ok(response);
    }

    // Apply selected Smart Budget Recommendations
    @PostMapping("/apply")
    public ResponseEntity<SmartBudgetApplyResponse> applyRecommendations(
            @RequestBody SmartBudgetApplyRequest request) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        SmartBudgetApplyResponse response =
                budgetService.applySmartRecommendations(
                        email,
                        request
                );

        return ResponseEntity.ok(response);
    }
}
