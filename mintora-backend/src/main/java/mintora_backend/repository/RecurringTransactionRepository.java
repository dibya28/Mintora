
package mintora_backend.repository;

import mintora_backend.entity.RecurringTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecurringTransactionRepository
        extends JpaRepository<RecurringTransaction, Long> {

    List<RecurringTransaction> findByUserIdOrderByNextRunDateAsc(Long userId);

    Optional<RecurringTransaction> findByIdAndUserId(
            Long id,
            Long userId
    );

    List<RecurringTransaction> findByActiveTrueAndNextRunDateLessThanEqualAndEndDateIsNullOrEndDateGreaterThanEqual(
            LocalDate date,
            LocalDate endDate
    );

    List<RecurringTransaction> findByActiveTrueAndNextRunDateLessThanEqual(
            LocalDate date
    );
}
