
package mintora_backend.controller;

import mintora_backend.dto.NotificationResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.NotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository
    ) {
        this.notificationService = notificationService;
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

    @GetMapping
    public List<NotificationResponse> getAllNotifications() {
        Long userId = getAuthenticatedUserId();

        return notificationService.getAllNotifications(userId);
    }

    @GetMapping("/unread")
    public List<NotificationResponse> getUnreadNotifications() {
        Long userId = getAuthenticatedUserId();

        return notificationService.getUnreadNotifications(userId);
    }

    @GetMapping("/unread-count")
    public long getUnreadCount() {
        Long userId = getAuthenticatedUserId();

        return notificationService.getUnreadCount(userId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NotificationResponse createNotification(
            @RequestParam String title,
            @RequestParam String message,
            @RequestParam String type
    ) {
        Long userId = getAuthenticatedUserId();

        return notificationService.createNotification(
                userId,
                title,
                message,
                type
        );
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markAsRead(
            @PathVariable Long id
    ) {
        Long userId = getAuthenticatedUserId();

        return notificationService.markAsRead(id, userId);
    }

    @PatchMapping("/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllAsRead() {
        Long userId = getAuthenticatedUserId();

        notificationService.markAllAsRead(userId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNotification(
            @PathVariable Long id
    ) {
        Long userId = getAuthenticatedUserId();

        notificationService.deleteNotification(id, userId);
    }
}
