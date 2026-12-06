
package mintora_backend.service;

import mintora_backend.dto.TransactionRequest;
import mintora_backend.dto.TransactionResponse;
import mintora_backend.entity.Budget;
import mintora_backend.entity.Transaction;
import mintora_backend.entity.User;
import mintora_backend.repository.BudgetRepository;
import mintora_backend.repository.TransactionRepository;
import mintora_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final BudgetRepository budgetRepository;
    private final NotificationService notificationService;

    public TransactionService(
            TransactionRepository transactionRepository,
            UserRepository userRepository,
            BudgetRepository budgetRepository,
            NotificationService notificationService
    ) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.budgetRepository = budgetRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public TransactionResponse createTransaction(
            TransactionRequest request,
            Long userId
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Transaction transaction = new Transaction();

        transaction.setTitle(request.getTitle());
        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory());
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());
        transaction.setUser(user);

        Transaction savedTransaction =
                transactionRepository.save(transaction);

        // Check budget thresholds after the transaction is saved
        checkBudgetThresholds(savedTransaction, BigDecimal.ZERO);

        return convertToResponse(savedTransaction);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getAllTransactions(Long userId) {

        return transactionRepository
                .findByUserIdOrderByDateDesc(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(
            Long transactionId,
            Long userId
    ) {
        Transaction transaction = transactionRepository
                .findByIdAndUserId(transactionId, userId)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));

        return convertToResponse(transaction);
    }

    @Transactional
    public TransactionResponse updateTransaction(
            Long transactionId,
            TransactionRequest request,
            Long userId
    ) {
        Transaction transaction = transactionRepository
                .findByIdAndUserId(transactionId, userId)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));

        // Keep the original transaction details for threshold calculation
        BigDecimal oldAmount = transaction.getAmount();
        String oldCategory = transaction.getCategory();
        LocalDate oldDate = transaction.getDate();
        Transaction.TransactionType oldType = transaction.getType();

        transaction.setTitle(request.getTitle());
        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory());
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());

        Transaction updatedTransaction =
                transactionRepository.save(transaction);

        // Calculate the contribution of the original transaction
        // to the newly updated category and month
        BigDecimal previousContribution = BigDecimal.ZERO;

        if (oldType == Transaction.TransactionType.EXPENSE
                && oldCategory.equals(updatedTransaction.getCategory())
                && oldDate != null
                && updatedTransaction.getDate() != null
                && oldDate.getYear() == updatedTransaction.getDate().getYear()
                && oldDate.getMonth() == updatedTransaction.getDate().getMonth()) {

            previousContribution = oldAmount;
        }

        checkBudgetThresholds(
                updatedTransaction,
                previousContribution
        );

        return convertToResponse(updatedTransaction);
    }

    @Transactional
    public void deleteTransaction(
            Long transactionId,
            Long userId
    ) {
        Transaction transaction = transactionRepository
                .findByIdAndUserId(transactionId, userId)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));

        transactionRepository.delete(transaction);
    }

    /**
     * Checks whether the updated spending crosses the 80% or 100%
     * threshold of the user's budget for the relevant month/category.
     */
    private void checkBudgetThresholds(
            Transaction transaction,
            BigDecimal previousContribution
    ) {
        if (transaction.getType() != Transaction.TransactionType.EXPENSE) {
            return;
        }

        if (transaction.getDate() == null
                || transaction.getCategory() == null
                || transaction.getAmount() == null) {
            return;
        }

        User user = transaction.getUser();

        LocalDate budgetMonth =
                transaction.getDate().withDayOfMonth(1);

        LocalDate startDate = budgetMonth;
        LocalDate endDate = budgetMonth.plusMonths(1).minusDays(1);

        Budget budget = budgetRepository
                .findByUserEmailAndCategoryAndBudgetMonth(
                        user.getEmail(),
                        transaction.getCategory(),
                        budgetMonth
                )
                .orElse(null);

        if (budget == null) {
            return;
        }

        List<Transaction> monthlyTransactions =
                transactionRepository
                        .findByUserIdAndCategoryAndTypeAndDateBetween(
                                user.getId(),
                                transaction.getCategory(),
                                Transaction.TransactionType.EXPENSE,
                                startDate,
                                endDate
                        );

        BigDecimal totalSpent = monthlyTransactions.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Reconstruct spending before the current transaction change
        BigDecimal spendingBefore =
                totalSpent.subtract(transaction.getAmount())
                        .add(previousContribution);

        BigDecimal spendingAfter = totalSpent;

        BigDecimal budgetLimit =
                BigDecimal.valueOf(budget.getLimitAmount());

        BigDecimal warningThreshold =
                budgetLimit.multiply(BigDecimal.valueOf(0.80));

        // 80% warning: notify only when crossing the threshold
        if (spendingBefore.compareTo(warningThreshold) < 0
                && spendingAfter.compareTo(warningThreshold) >= 0
                && spendingAfter.compareTo(budgetLimit) < 0) {

            notificationService.createNotification(
                    user.getId(),
                    "Budget Warning",
                    "You've used "
                            + spendingAfter.multiply(BigDecimal.valueOf(100))
                            .divide(budgetLimit, 0, java.math.RoundingMode.HALF_UP)
                            .intValue()
                            + "% of your "
                            + transaction.getCategory()
                            + " budget this month.",
                    "WARNING"
            );
        }

        // 100% alert: notify only when crossing the budget limit
        if (spendingBefore.compareTo(budgetLimit) < 0
                && spendingAfter.compareTo(budgetLimit) >= 0) {

            notificationService.createNotification(
                    user.getId(),
                    "Budget Exceeded",
                    "You've exceeded your "
                            + transaction.getCategory()
                            + " budget. Total spending: "
                            + spendingAfter
                            + " / "
                            + budgetLimit,
                    "ALERT"
            );
        }
    }

    private TransactionResponse convertToResponse(
            Transaction transaction
    ) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getTitle(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getCategory(),
                transaction.getDescription(),
                transaction.getDate(),
                transaction.getCreatedAt(),
                transaction.isRecurring()
        );
    }
}
