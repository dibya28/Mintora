
package mintora_backend.dto;

import mintora_backend.entity.Transaction;
import mintora_backend.entity.RecurringTransaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class RecurringTransactionResponse {

    private Long id;
    private String title;
    private BigDecimal amount;
    private Transaction.TransactionType type;
    private String category;
    private String description;
    private RecurringTransaction.Frequency frequency;
    private LocalDate startDate;
    private LocalDate nextRunDate;
    private LocalDate endDate;
    private boolean active;
    private LocalDateTime createdAt;

    public RecurringTransactionResponse(
            Long id,
            String title,
            BigDecimal amount,
            Transaction.TransactionType type,
            String category,
            String description,
            RecurringTransaction.Frequency frequency,
            LocalDate startDate,
            LocalDate nextRunDate,
            LocalDate endDate,
            boolean active,
            LocalDateTime createdAt
    ) {
        this.id = id;
        this.title = title;
        this.amount = amount;
        this.type = type;
        this.category = category;
        this.description = description;
        this.frequency = frequency;
        this.startDate = startDate;
        this.nextRunDate = nextRunDate;
        this.endDate = endDate;
        this.active = active;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public Transaction.TransactionType getType() {
        return type;
    }

    public String getCategory() {
        return category;
    }

    public String getDescription() {
        return description;
    }

    public RecurringTransaction.Frequency getFrequency() {
        return frequency;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getNextRunDate() {
        return nextRunDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public boolean isActive() {
        return active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
