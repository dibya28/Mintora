
package mintora_backend.controller;

import mintora_backend.dto.SavingsGoalRequest;
import mintora_backend.dto.SavingsGoalResponse;
import mintora_backend.service.SavingsGoalService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/savings-goals")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    public SavingsGoalController(SavingsGoalService savingsGoalService) {
        this.savingsGoalService = savingsGoalService;
    }

    // Create a savings goal
    @PostMapping
    public ResponseEntity<SavingsGoalResponse> createGoal(
            @Valid @RequestBody SavingsGoalRequest request,
            Authentication authentication) {

        SavingsGoalResponse response = savingsGoalService.createGoal(
                request, authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all savings goals
    @GetMapping
    public ResponseEntity<List<SavingsGoalResponse>> getAllGoals(
            Authentication authentication) {

        return ResponseEntity.ok(
                savingsGoalService.getAllGoals(authentication.getName()));
    }

    // Get a savings goal by ID
    @GetMapping("/{id}")
    public ResponseEntity<SavingsGoalResponse> getGoal(
            @PathVariable Long id,
            Authentication authentication) {

        return ResponseEntity.ok(
                savingsGoalService.getGoal(id, authentication.getName()));
    }

    // Update a savings goal
    @PutMapping("/{id}")
    public ResponseEntity<SavingsGoalResponse> updateGoal(
            @PathVariable Long id,
            @Valid @RequestBody SavingsGoalRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                savingsGoalService.updateGoal(
                        id, request, authentication.getName()));
    }

    // Add savings
    @PatchMapping("/{id}/deposit")
    public ResponseEntity<SavingsGoalResponse> addSavings(
            @PathVariable Long id,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        return ResponseEntity.ok(
                savingsGoalService.addSavings(
                        id, amount, authentication.getName()));
    }

    // Withdraw savings
    @PatchMapping("/{id}/withdraw")
    public ResponseEntity<SavingsGoalResponse> withdrawSavings(
            @PathVariable Long id,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        return ResponseEntity.ok(
                savingsGoalService.withdrawSavings(
                        id, amount, authentication.getName()));
    }

    // Delete a savings goal
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(
            @PathVariable Long id,
            Authentication authentication) {

        savingsGoalService.deleteGoal(id, authentication.getName());

        return ResponseEntity.noContent().build();
    }
}
