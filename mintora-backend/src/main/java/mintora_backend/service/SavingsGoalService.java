package mintora_backend.service;

import mintora_backend.dto.SavingsGoalRequest;
import mintora_backend.dto.SavingsGoalResponse;
import mintora_backend.entity.SavingsGoal;
import mintora_backend.entity.Transaction;
import mintora_backend.entity.User;
import mintora_backend.repository.SavingsGoalRepository;
import mintora_backend.repository.TransactionRepository;
import mintora_backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationService notificationService;

    public SavingsGoalService(
            SavingsGoalRepository savingsGoalRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository,
            NotificationService notificationService) {
        this.savingsGoalRepository = savingsGoalRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.notificationService = notificationService;
    }

    // Create a new savings goal
    public SavingsGoalResponse createGoal(SavingsGoalRequest request, String email) {
        User user = getUserByEmail(email);

        SavingsGoal goal = new SavingsGoal();
        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setSavedAmount(BigDecimal.ZERO);
        goal.setTargetDate(request.getTargetDate());
        goal.setStatus("ACTIVE");
        goal.setUser(user);

        return convertToResponse(savingsGoalRepository.save(goal));
    }

    // Get all savings goals belonging to the user
    public List<SavingsGoalResponse> getAllGoals(String email) {
        User user = getUserByEmail(email);

        return savingsGoalRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get a specific savings goal
    public SavingsGoalResponse getGoal(Long id, String email) {
        User user = getUserByEmail(email);

        SavingsGoal goal = savingsGoalRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        return convertToResponse(goal);
    }

    // Update goal details
    public SavingsGoalResponse updateGoal(Long id, SavingsGoalRequest request, String email) {
        User user = getUserByEmail(email);

        SavingsGoal goal = savingsGoalRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        String previousStatus = goal.getStatus();
        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setTargetDate(request.getTargetDate());

        updateStatus(goal);
        SavingsGoal savedGoal = savingsGoalRepository.save(goal);
        notifyIfGoalCompleted(user, savedGoal, previousStatus);

        return convertToResponse(savedGoal);
    }

    // Add money to a savings goal and record the transfer as an expense
    public SavingsGoalResponse addSavings(Long id, BigDecimal amount, String email) {
        validateAmount(amount);
        User user = getUserByEmail(email);

        SavingsGoal goal = savingsGoalRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        String previousStatus = goal.getStatus();
        goal.setSavedAmount(goal.getSavedAmount().add(amount));
        updateStatus(goal);

        SavingsGoal savedGoal = savingsGoalRepository.save(goal);
        createSavingsTransaction(
                user,
                amount,
                Transaction.TransactionType.EXPENSE,
                "Savings Contribution",
                "Contribution toward savings goal: " + goal.getTitle()
        );

        notificationService.createNotification(
                user.getId(),
                "Savings Contribution Recorded",
                "₹" + amount + " has been added to your savings goal: " + goal.getTitle() + ".",
                "SUCCESS"
        );

        notifyIfGoalCompleted(user, savedGoal, previousStatus);
        return convertToResponse(savedGoal);
    }

    // Withdraw money from a savings goal and record the transfer as income
    public SavingsGoalResponse withdrawSavings(Long id, BigDecimal amount, String email) {
        validateAmount(amount);
        User user = getUserByEmail(email);

        SavingsGoal goal = savingsGoalRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        if (goal.getSavedAmount().compareTo(amount) < 0) {
            throw new RuntimeException("Withdrawal amount exceeds available savings");
        }

        String previousStatus = goal.getStatus();
        goal.setSavedAmount(goal.getSavedAmount().subtract(amount));
        updateStatus(goal);

        SavingsGoal savedGoal = savingsGoalRepository.save(goal);
        createSavingsTransaction(
                user,
                amount,
                Transaction.TransactionType.INCOME,
                "Savings Withdrawal",
                "Withdrawal from savings goal: " + goal.getTitle()
        );

        notificationService.createNotification(
                user.getId(),
                "Savings Withdrawal Recorded",
                "₹" + amount + " has been withdrawn from your savings goal: " + goal.getTitle() + ".",
                "INFO"
        );

        // If a withdrawal moves a previously completed goal back below its target,
        // its status becomes ACTIVE again. No completion notification is sent here.
        if ("COMPLETED".equals(previousStatus) && "ACTIVE".equals(savedGoal.getStatus())) {
            notificationService.createNotification(
                    user.getId(),
                    "Savings Goal Reopened",
                    "Your goal '" + savedGoal.getTitle() + "' is active again after a withdrawal.",
                    "INFO"
            );
        }

        return convertToResponse(savedGoal);
    }

    // Create the corresponding transaction record
    private void createSavingsTransaction(
            User user,
            BigDecimal amount,
            Transaction.TransactionType type,
            String title,
            String description) {

        Transaction transaction = new Transaction();
        transaction.setTitle(title);
        transaction.setAmount(amount);
        transaction.setType(type);
        transaction.setCategory("Savings");
        transaction.setDescription(description);
        transaction.setDate(LocalDate.now());
        transaction.setRecurring(false);
        transaction.setUser(user);

        transactionRepository.save(transaction);
    }

    // Delete a savings goal
    public void deleteGoal(Long id, String email) {
        User user = getUserByEmail(email);

        SavingsGoal goal = savingsGoalRepository
                .findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        savingsGoalRepository.delete(goal);
    }

    // Update goal completion status
    private void updateStatus(SavingsGoal goal) {
        if (goal.getSavedAmount().compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus("COMPLETED");
        } else {
            goal.setStatus("ACTIVE");
        }
    }

    // Notify only when a goal transitions from a non-completed status to COMPLETED
    private void notifyIfGoalCompleted(User user, SavingsGoal goal, String previousStatus) {
        if (!"COMPLETED".equals(previousStatus) && "COMPLETED".equals(goal.getStatus())) {
            notificationService.createNotification(
                    user.getId(),
                    "Savings Goal Completed! 🎉",
                    "Congratulations! You've reached your target for '" + goal.getTitle() + "' (₹" + goal.getTargetAmount() + ").",
                    "SUCCESS"
            );
        }
    }

    // Validate amount
    private void validateAmount(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }
    }

    // Find user using email
    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Convert entity into response DTO
    private SavingsGoalResponse convertToResponse(SavingsGoal goal) {
        SavingsGoalResponse response = new SavingsGoalResponse();

        response.setId(goal.getId());
        response.setTitle(goal.getTitle());
        response.setDescription(goal.getDescription());
        response.setTargetAmount(goal.getTargetAmount());
        response.setSavedAmount(goal.getSavedAmount());

        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getSavedAmount());
        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            remaining = BigDecimal.ZERO;
        }
        response.setRemainingAmount(remaining);

        BigDecimal percentage = goal.getSavedAmount()
                .multiply(BigDecimal.valueOf(100))
                .divide(goal.getTargetAmount(), 2, RoundingMode.HALF_UP);
        if (percentage.compareTo(BigDecimal.valueOf(100)) > 0) {
            percentage = BigDecimal.valueOf(100);
        }
        response.setProgressPercentage(percentage);

        response.setTargetDate(goal.getTargetDate());
        response.setStatus(goal.getStatus());
        response.setCreatedAt(goal.getCreatedAt());
        response.setUpdatedAt(goal.getUpdatedAt());

        return response;
    }
}
