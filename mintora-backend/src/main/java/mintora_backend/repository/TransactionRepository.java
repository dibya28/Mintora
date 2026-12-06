
package mintora_backend.repository;

import mintora_backend.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByUserIdOrderByDateDesc(Long userId);

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    List<Transaction> findByUserIdAndTypeOrderByDateDesc(
            Long userId,
            Transaction.TransactionType type
    );

    // Get transactions by user, category, type and date range
    List<Transaction> findByUserIdAndCategoryAndTypeAndDateBetween(
            Long userId,
            String category,
            Transaction.TransactionType type,
            LocalDate startDate,
            LocalDate endDate
    );

    // Get all transactions for a user within a date range
    List<Transaction> findByUserIdAndDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );
}
