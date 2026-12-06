
package mintora_backend.service;

import mintora_backend.dto.BudgetRequest;
import mintora_backend.dto.SmartBudgetApplyRequest;
import mintora_backend.dto.SmartBudgetApplyResponse;
import mintora_backend.entity.Budget;
import mintora_backend.repository.BudgetRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;

    public BudgetService(BudgetRepository budgetRepository) {
        this.budgetRepository = budgetRepository;
    }

    // Create a new budget
    @Transactional
    public Budget createBudget(String userEmail, BudgetRequest request) {

        validateRequest(request);

        LocalDate budgetMonth = request.getBudgetMonth()
                .withDayOfMonth(1);

        String category = request.getCategory().trim();

        if (budgetRepository.findByUserEmailAndCategoryAndBudgetMonth(
                userEmail, category, budgetMonth).isPresent()) {

            throw new IllegalArgumentException(
                    "A budget already exists for this category and month."
            );
        }

        Budget budget = Budget.builder()
                .userEmail(userEmail)
                .category(category)
                .limitAmount(request.getLimitAmount())
                .budgetMonth(budgetMonth)
                .year(budgetMonth.getYear())
                .build();

        return budgetRepository.save(budget);
    }

    // Get all budgets for a particular year
    public List<Budget> getBudgetsByYear(String userEmail, Integer year) {

        return budgetRepository
                .findByUserEmailAndYearOrderByCategoryAsc(userEmail, year);
    }

    // Get budgets for a particular month
    public List<Budget> getBudgetsByMonth(
            String userEmail,
            Integer year,
            Integer month
    ) {

        if (month < 1 || month > 12) {
            throw new IllegalArgumentException("Invalid month.");
        }

        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);

        return budgetRepository
                .findByUserEmailAndBudgetMonthBetweenOrderByCategoryAsc(
                        userEmail,
                        startDate,
                        endDate
                );
    }

    // Update an existing budget
    @Transactional
    public Budget updateBudget(
            Long id,
            String userEmail,
            BudgetRequest request
    ) {

        validateRequest(request);

        Budget budget = budgetRepository
                .findByIdAndUserEmail(id, userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Budget not found."
                ));

        LocalDate budgetMonth = request.getBudgetMonth()
                .withDayOfMonth(1);

        String category = request.getCategory().trim();

        budgetRepository
                .findByUserEmailAndCategoryAndBudgetMonth(
                        userEmail,
                        category,
                        budgetMonth
                )
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new IllegalArgumentException(
                                "A budget already exists for this category and month."
                        );
                    }
                });

        budget.setCategory(category);
        budget.setLimitAmount(request.getLimitAmount());
        budget.setBudgetMonth(budgetMonth);
        budget.setYear(budgetMonth.getYear());

        return budgetRepository.save(budget);
    }

    // Delete a budget belonging to the authenticated user
    @Transactional
    public void deleteBudget(Long id, String userEmail) {

        Budget budget = budgetRepository
                .findByIdAndUserEmail(id, userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Budget not found."
                ));

        budgetRepository.delete(budget);
    }

    // Apply selected Smart Budget Planner recommendations
    @Transactional
    public SmartBudgetApplyResponse applySmartRecommendations(
            String userEmail,
            SmartBudgetApplyRequest request
    ) {

        if (request == null
                || request.getMonth() == null
                || request.getRecommendations() == null
                || request.getRecommendations().isEmpty()) {

            throw new IllegalArgumentException(
                    "Month and selected recommendations are required."
            );
        }

        LocalDate budgetMonth = request.getMonth().withDayOfMonth(1);

        Set<String> processedCategories = new HashSet<>();
        List<String> appliedCategories = new ArrayList<>();

        double totalRecommendedBudget = 0;

        for (SmartBudgetApplyRequest.RecommendationItem item
                : request.getRecommendations()) {

            if (item == null
                    || item.getCategory() == null
                    || item.getCategory().trim().isEmpty()
                    || item.getRecommendedBudget() == null
                    || item.getRecommendedBudget() <= 0) {

                throw new IllegalArgumentException(
                        "Each recommendation must have a valid category and budget amount."
                );
            }

            String category = item.getCategory().trim();

            if (!processedCategories.add(category.toLowerCase())) {
                throw new IllegalArgumentException(
                        "Duplicate category in recommendations: " + category
                );
            }

            // Update an existing budget or create a new one
            Budget budget = budgetRepository
                    .findByUserEmailAndCategoryAndBudgetMonth(
                            userEmail,
                            category,
                            budgetMonth
                    )
                    .orElseGet(() -> Budget.builder()
                            .userEmail(userEmail)
                            .category(category)
                            .budgetMonth(budgetMonth)
                            .year(budgetMonth.getYear())
                            .build());

            budget.setLimitAmount(item.getRecommendedBudget());
            budget.setUserEmail(userEmail);
            budget.setCategory(category);
            budget.setBudgetMonth(budgetMonth);
            budget.setYear(budgetMonth.getYear());

            budgetRepository.save(budget);

            appliedCategories.add(category);
            totalRecommendedBudget += item.getRecommendedBudget();
        }

        return SmartBudgetApplyResponse.builder()
                .message("Selected smart budget recommendations applied successfully.")
                .appliedCount(appliedCategories.size())
                .totalRecommendedBudget(totalRecommendedBudget)
                .appliedCategories(appliedCategories)
                .build();
    }

    // Validate budget request
    private void validateRequest(BudgetRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Budget request cannot be empty."
            );
        }

        if (request.getCategory() == null
                || request.getCategory().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Category is required."
            );
        }

        if (request.getLimitAmount() == null
                || request.getLimitAmount() <= 0) {

            throw new IllegalArgumentException(
                    "Budget amount must be greater than zero."
            );
        }

        if (request.getBudgetMonth() == null) {

            throw new IllegalArgumentException(
                    "Budget month is required."
            );
        }
    }
}
