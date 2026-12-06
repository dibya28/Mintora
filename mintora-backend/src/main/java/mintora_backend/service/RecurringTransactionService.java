
package mintora_backend.service;

import mintora_backend.dto.RecurringTransactionRequest;
import mintora_backend.dto.RecurringTransactionResponse;
import mintora_backend.entity.RecurringExecution;
import mintora_backend.entity.RecurringTransaction;
import mintora_backend.entity.Transaction;
import mintora_backend.entity.User;
import mintora_backend.repository.RecurringExecutionRepository;
import mintora_backend.repository.RecurringTransactionRepository;
import mintora_backend.repository.TransactionRepository;
import mintora_backend.repository.UserRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class RecurringTransactionService {

    private final RecurringTransactionRepository recurringRepository;
    private final RecurringExecutionRepository executionRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public RecurringTransactionService(
            RecurringTransactionRepository recurringRepository,
            RecurringExecutionRepository executionRepository,
            TransactionRepository transactionRepository,
            UserRepository userRepository,
            NotificationService notificationService
    ) {
        this.recurringRepository = recurringRepository;
        this.executionRepository = executionRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // CREATE
    @Transactional
    public RecurringTransactionResponse create(
            RecurringTransactionRequest request,
            Long userId
    ) {
        validateRequest(request);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        RecurringTransaction recurring = new RecurringTransaction();

        recurring.setTitle(request.getTitle().trim());
        recurring.setAmount(request.getAmount());
        recurring.setType(request.getType());
        recurring.setCategory(request.getCategory().trim());
        recurring.setDescription(request.getDescription());
        recurring.setFrequency(request.getFrequency());
        recurring.setStartDate(request.getStartDate());
        recurring.setNextRunDate(request.getStartDate());
        recurring.setEndDate(request.getEndDate());
        recurring.setActive(true);
        recurring.setUser(user);

        RecurringTransaction saved = recurringRepository.save(recurring);

        return convertToResponse(saved);
    }

    // GET ALL FOR USER
    @Transactional(readOnly = true)
    public List<RecurringTransactionResponse> getAll(Long userId) {

        return recurringRepository
                .findByUserIdOrderByNextRunDateAsc(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // UPDATE
    @Transactional
    public RecurringTransactionResponse update(
            Long id,
            RecurringTransactionRequest request,
            Long userId
    ) {
        validateRequest(request);

        RecurringTransaction recurring = recurringRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new RuntimeException("Recurring transaction not found"));

        recurring.setTitle(request.getTitle().trim());
        recurring.setAmount(request.getAmount());
        recurring.setType(request.getType());
        recurring.setCategory(request.getCategory().trim());
        recurring.setDescription(request.getDescription());
        recurring.setFrequency(request.getFrequency());
        recurring.setStartDate(request.getStartDate());
        recurring.setNextRunDate(request.getStartDate());
        recurring.setEndDate(request.getEndDate());
        recurring.setActive(true);

        return convertToResponse(recurringRepository.save(recurring));
    }

    // DELETE
    @Transactional
    public void delete(Long id, Long userId) {

        RecurringTransaction recurring = recurringRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new RuntimeException("Recurring transaction not found"));

        recurringRepository.delete(recurring);
    }

    // PAUSE / RESUME
    @Transactional
    public RecurringTransactionResponse toggleActive(
            Long id,
            Long userId
    ) {
        RecurringTransaction recurring = recurringRepository
                .findByIdAndUserId(id, userId)
                .orElseThrow(() ->
                        new RuntimeException("Recurring transaction not found"));

        recurring.setActive(!recurring.isActive());

        return convertToResponse(recurringRepository.save(recurring));
    }

    // SCHEDULED PROCESSING
    @Scheduled(cron = "0 0 1 * * *")
    @Transactional
    public void processDueTransactions() {

        LocalDate today = LocalDate.now();

        List<RecurringTransaction> dueTransactions =
                recurringRepository
                        .findByActiveTrueAndNextRunDateLessThanEqual(today);

        for (RecurringTransaction recurring : dueTransactions) {
            processRecurringItem(recurring, today);
        }
    }

    // PROCESS ONE RECURRING ITEM
    private void processRecurringItem(
            RecurringTransaction recurring,
            LocalDate today
    ) {

        LocalDate runDate = recurring.getNextRunDate();

        while (!runDate.isAfter(today)) {

            // Stop if the recurrence has passed its end date
            if (recurring.getEndDate() != null
                    && runDate.isAfter(recurring.getEndDate())) {

                recurring.setActive(false);
                break;
            }

            // DUPLICATE PREVENTION CHECK
            boolean alreadyExecuted =
                    executionRepository
                            .existsByRecurringTransactionIdAndExecutionDate(
                                    recurring.getId(),
                                    runDate
                            );

            if (!alreadyExecuted) {

                // Generate transaction
                Transaction transaction = new Transaction();

                transaction.setTitle(recurring.getTitle());
                transaction.setAmount(recurring.getAmount());
                transaction.setType(recurring.getType());
                transaction.setCategory(recurring.getCategory());
                transaction.setDescription(recurring.getDescription());
                transaction.setDate(runDate);
                transaction.setUser(recurring.getUser());
                transaction.setRecurring(true);

                Transaction savedTransaction =
                        transactionRepository.save(transaction);

                // Record successful execution
                RecurringExecution execution = RecurringExecution.builder()
                        .recurringTransactionId(recurring.getId())
                        .executionDate(runDate)
                        .generatedTransactionId(savedTransaction.getId())
                        .successful(true)
                        .build();

                executionRepository.save(execution);

                // AUTOMATIC NOTIFICATION
                String transactionType =
                        recurring.getType() == Transaction.TransactionType.EXPENSE
                                ? "expense"
                                : "income";

                notificationService.createNotification(
                        recurring.getUser().getId(),
                        "Recurring Transaction Processed",
                        "Your "
                                + recurring.getTitle()
                                + " recurring "
                                + transactionType
                                + " of "
                                + recurring.getAmount()
                                + " has been processed successfully.",
                        "SUCCESS"
                );
            }

            // Calculate next occurrence
            runDate = calculateNextDate(
                    runDate,
                    recurring.getFrequency(),
                    recurring.getStartDate()
            );

            // Stop if the next occurrence exceeds the end date
            if (recurring.getEndDate() != null
                    && runDate.isAfter(recurring.getEndDate())) {

                recurring.setActive(false);
                break;
            }
        }

        recurring.setNextRunDate(runDate);

        recurringRepository.save(recurring);
    }

    // CALCULATE NEXT DATE
    private LocalDate calculateNextDate(
            LocalDate date,
            RecurringTransaction.Frequency frequency,
            LocalDate originalStartDate
    ) {

        return switch (frequency) {

            case DAILY -> date.plusDays(1);

            case WEEKLY -> date.plusWeeks(1);

            case MONTHLY -> {

                int preferredDay = originalStartDate.getDayOfMonth();

                YearMonth nextMonth = YearMonth.from(date).plusMonths(1);

                int targetDay = Math.min(
                        preferredDay,
                        nextMonth.lengthOfMonth()
                );

                yield nextMonth.atDay(targetDay);
            }

            case YEARLY -> {

                int preferredMonth = originalStartDate.getMonthValue();
                int preferredDay = originalStartDate.getDayOfMonth();

                int nextYear = date.getYear() + 1;

                YearMonth targetMonth = YearMonth.of(
                        nextYear,
                        preferredMonth
                );

                int targetDay = Math.min(
                        preferredDay,
                        targetMonth.lengthOfMonth()
                );

                yield targetMonth.atDay(targetDay);
            }
        };
    }

    // VALIDATION
    private void validateRequest(
            RecurringTransactionRequest request
    ) {

        if (request.getStartDate() == null) {
            throw new RuntimeException("Start date is required");
        }

        if (request.getEndDate() != null
                && request.getEndDate().isBefore(request.getStartDate())) {
            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }

        if (request.getAmount() == null
                || request.getAmount().signum() <= 0) {
            throw new RuntimeException(
                    "Amount must be greater than zero"
            );
        }

        if (request.getFrequency() == null) {
            throw new RuntimeException("Frequency is required");
        }

        if (request.getType() == null) {
            throw new RuntimeException("Transaction type is required");
        }

        if (request.getCategory() == null
                || request.getCategory().isBlank()) {
            throw new RuntimeException("Category is required");
        }

        if (request.getTitle() == null
                || request.getTitle().isBlank()) {
            throw new RuntimeException("Title is required");
        }
    }

    // DTO CONVERSION
    private RecurringTransactionResponse convertToResponse(
            RecurringTransaction recurring
    ) {

        return new RecurringTransactionResponse(
                recurring.getId(),
                recurring.getTitle(),
                recurring.getAmount(),
                recurring.getType(),
                recurring.getCategory(),
                recurring.getDescription(),
                recurring.getFrequency(),
                recurring.getStartDate(),
                recurring.getNextRunDate(),
                recurring.getEndDate(),
                recurring.isActive(),
                recurring.getCreatedAt()
        );
    }
}
