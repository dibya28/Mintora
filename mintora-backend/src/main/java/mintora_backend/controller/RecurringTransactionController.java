
package mintora_backend.controller;

import mintora_backend.dto.RecurringTransactionRequest;
import mintora_backend.dto.RecurringTransactionResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.RecurringTransactionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recurring-transactions")
public class RecurringTransactionController {

    private final RecurringTransactionService recurringService;
    private final UserRepository userRepository;

    public RecurringTransactionController(
            RecurringTransactionService recurringService,
            UserRepository userRepository
    ) {
        this.recurringService = recurringService;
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

    // CREATE
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecurringTransactionResponse create(
            @Valid @RequestBody RecurringTransactionRequest request
    ) {
        Long userId = getAuthenticatedUserId();

        return recurringService.create(request, userId);
    }

    // GET ALL
    @GetMapping
    public List<RecurringTransactionResponse> getAll() {

        Long userId = getAuthenticatedUserId();

        return recurringService.getAll(userId);
    }

    // UPDATE
    @PutMapping("/{id}")
    public RecurringTransactionResponse update(
            @PathVariable Long id,
            @Valid @RequestBody RecurringTransactionRequest request
    ) {
        Long userId = getAuthenticatedUserId();

        return recurringService.update(id, request, userId);
    }

    // DELETE
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {

        Long userId = getAuthenticatedUserId();

        recurringService.delete(id, userId);
    }

    // PAUSE / RESUME
    @PatchMapping("/{id}/toggle")
    public RecurringTransactionResponse toggleActive(
            @PathVariable Long id
    ) {
        Long userId = getAuthenticatedUserId();

        return recurringService.toggleActive(id, userId);
    }
}
