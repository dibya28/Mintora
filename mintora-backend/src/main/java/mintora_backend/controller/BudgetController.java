
package mintora_backend.controller;

import mintora_backend.dto.BudgetRequest;
import mintora_backend.entity.Budget;
import mintora_backend.service.BudgetService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    // Get authenticated user's email
    private String getCurrentUserEmail() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("User is not authenticated.");
        }

        return authentication.getName();
    }

    // Create a budget
    @PostMapping
    public ResponseEntity<Budget> createBudget(
            @RequestBody BudgetRequest request) {

        Budget budget = budgetService.createBudget(
                getCurrentUserEmail(),
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(budget);
    }

    // Get budgets for a specific year
    @GetMapping
    public ResponseEntity<List<Budget>> getBudgetsByYear(
            @RequestParam Integer year) {

        List<Budget> budgets = budgetService.getBudgetsByYear(
                getCurrentUserEmail(),
                year
        );

        return ResponseEntity.ok(budgets);
    }

    // Get budgets for a specific month
    @GetMapping("/month")
    public ResponseEntity<List<Budget>> getBudgetsByMonth(
            @RequestParam Integer year,
            @RequestParam Integer month) {

        List<Budget> budgets = budgetService.getBudgetsByMonth(
                getCurrentUserEmail(),
                year,
                month
        );

        return ResponseEntity.ok(budgets);
    }

    // Update a budget
    @PutMapping("/{id}")
    public ResponseEntity<Budget> updateBudget(
            @PathVariable Long id,
            @RequestBody BudgetRequest request) {

        Budget budget = budgetService.updateBudget(
                id,
                getCurrentUserEmail(),
                request
        );

        return ResponseEntity.ok(budget);
    }

    // Delete a budget
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            @PathVariable Long id) {

        budgetService.deleteBudget(
                id,
                getCurrentUserEmail()
        );

        return ResponseEntity.noContent().build();
    }
}
