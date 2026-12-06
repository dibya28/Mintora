
package mintora_backend.repository;

import mintora_backend.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    // Get all budgets for a user in a particular year
    List<Budget> findByUserEmailAndYearOrderByCategoryAsc(
            String userEmail,
            Integer year
    );

    // Get budgets for a user within a particular month
    List<Budget> findByUserEmailAndBudgetMonthBetweenOrderByCategoryAsc(
            String userEmail,
            LocalDate startDate,
            LocalDate endDate
    );

    // Find a specific budget by user, category and month
    Optional<Budget> findByUserEmailAndCategoryAndBudgetMonth(
            String userEmail,
            String category,
            LocalDate budgetMonth
    );

    // Find a budget belonging to a specific user
    Optional<Budget> findByIdAndUserEmail(
            Long id,
            String userEmail
    );

    // Delete a budget belonging to a specific user
    void deleteByIdAndUserEmail(
            Long id,
            String userEmail
    );
}
