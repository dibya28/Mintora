
package mintora_backend.controller;

import mintora_backend.dto.TransactionRequest;
import mintora_backend.dto.TransactionResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.TransactionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserRepository userRepository;

    public TransactionController(
            TransactionService transactionService,
            UserRepository userRepository
    ) {
        this.transactionService = transactionService;
        this.userRepository = userRepository;
    }

    private Long getAuthenticatedUserId() {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal()
                .toString();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return user.getId();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse createTransaction(
            @Valid @RequestBody TransactionRequest request
    ) {
        Long userId = getAuthenticatedUserId();

        return transactionService.createTransaction(request, userId);
    }

    @GetMapping
    public List<TransactionResponse> getAllTransactions() {

        Long userId = getAuthenticatedUserId();

        return transactionService.getAllTransactions(userId);
    }

    @GetMapping("/{id}")
    public TransactionResponse getTransactionById(
            @PathVariable Long id
    ) {
        Long userId = getAuthenticatedUserId();

        return transactionService.getTransactionById(id, userId);
    }

    @PutMapping("/{id}")
    public TransactionResponse updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request
    ) {
        Long userId = getAuthenticatedUserId();

        return transactionService.updateTransaction(
                id,
                request,
                userId
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTransaction(
            @PathVariable Long id
    ) {
        Long userId = getAuthenticatedUserId();

        transactionService.deleteTransaction(id, userId);
    }
}
