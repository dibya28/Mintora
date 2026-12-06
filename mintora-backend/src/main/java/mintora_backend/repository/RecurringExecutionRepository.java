package mintora_backend.repository;

import mintora_backend.entity.RecurringExecution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface RecurringExecutionRepository
        extends JpaRepository<RecurringExecution, Long> {

    boolean existsByRecurringTransactionIdAndExecutionDate(
            Long recurringTransactionId,
            LocalDate executionDate
    );
}