package mintora_backend.controller;

import mintora_backend.dto.AuthResponse;
import mintora_backend.dto.LoginRequest;
import mintora_backend.dto.RegisterRequest;
import mintora_backend.dto.UpdateProfileRequest;
import mintora_backend.dto.UserProfileResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    public AuthController(
            AuthService authService,
            UserRepository userRepository) {

        this.authService = authService;
        this.userRepository = userRepository;
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    // GOOGLE LOGIN
    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleLogin(
            @RequestBody Map<String, String> request) {

        String firebaseIdToken = request.get("idToken");

        if (firebaseIdToken == null || firebaseIdToken.isBlank()) {
            throw new IllegalArgumentException(
                    "Firebase ID token is required");
        }

        AuthResponse response =
                authService.googleLogin(firebaseIdToken);

        return ResponseEntity.ok(response);
    }

    // GET CURRENT USER
    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        UserProfileResponse response = new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail()
        );

        return ResponseEntity.ok(response);
    }

    // UPDATE PROFILE
    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        UserProfileResponse response =
                authService.updateProfile(email, request);

        return ResponseEntity.ok(response);
    }
}