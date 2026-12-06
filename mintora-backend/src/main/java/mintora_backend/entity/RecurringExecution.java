package mintora_backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(
        name = "recurring_executions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_recurring_execution_date",
                        columnNames = {"recurring_transaction_id", "execution_date"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecurringExecution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "recurring_transaction_id", nullable = false)
    private Long recurringTransactionId;

    @Column(name = "execution_date", nullable = false)
    private LocalDate executionDate;

    @Column(name = "generated_transaction_id")
    private Long generatedTransactionId;

    @Column(nullable = false)
    private boolean successful;
}