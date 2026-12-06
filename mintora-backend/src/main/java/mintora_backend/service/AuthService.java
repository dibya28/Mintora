
package mintora_backend.service;

import mintora_backend.dto.AuthResponse;
import mintora_backend.dto.LoginRequest;
import mintora_backend.dto.RegisterRequest;
import mintora_backend.dto.UpdateProfileRequest;
import mintora_backend.dto.UserProfileResponse;
import mintora_backend.entity.User;
import mintora_backend.repository.UserRepository;
import mintora_backend.security.JwtUtil;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final FirebaseAuth firebaseAuth;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil,
            FirebaseAuth firebaseAuth) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.firebaseAuth = firebaseAuth;
    }

    // =========================
    // REGISTER WITH EMAIL
    // =========================
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }

        User user = new User(
                request.getName(),
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                User.AuthProvider.LOCAL
        );

        User savedUser = userRepository.save(user);

        String token = jwtUtil.generateToken(savedUser.getEmail());

        return new AuthResponse(
                token,
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail()
        );
    }

    // =========================
    // LOGIN WITH EMAIL
    // =========================
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid email or password"));

        if (user.getProvider() != User.AuthProvider.LOCAL) {
            throw new IllegalArgumentException(
                    "Please sign in using Google");
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getEmail());

        return new AuthResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }

    // =========================
    // GOOGLE LOGIN
    // =========================
    public AuthResponse googleLogin(String firebaseIdToken) {

        try {

            // Verify Firebase ID token
            FirebaseToken decodedToken =
                    firebaseAuth.verifyIdToken(firebaseIdToken);

            String email = decodedToken.getEmail();
            String name = decodedToken.getName();

            // Verify email is verified
            Boolean emailVerified = (Boolean)
                    decodedToken.getClaims().get("email_verified");

            if (email == null || !Boolean.TRUE.equals(emailVerified)) {
                throw new IllegalArgumentException(
                        "Google email is not verified");
            }

            // Extract Firebase sign-in provider from token claims
            String signInProvider = null;

            Object firebaseClaim =
                    decodedToken.getClaims().get("firebase");

            if (firebaseClaim instanceof Map<?, ?> firebaseClaims) {
                Object provider =
                        firebaseClaims.get("sign_in_provider");

                if (provider instanceof String) {
                    signInProvider = (String) provider;
                }
            }

            // Ensure Google authentication
            if (!"google.com".equals(signInProvider)) {
                throw new IllegalArgumentException(
                        "Please authenticate using Google");
            }

            // Find existing user or create new user
            User user = userRepository.findByEmail(email)
                    .orElseGet(() -> {

                        User newUser = new User(
                                name != null ? name : email,
                                email,
                                null,
                                User.AuthProvider.GOOGLE
                        );

                        return userRepository.save(newUser);
                    });

            // Update name if missing
            if ((user.getName() == null || user.getName().isBlank())
                    && name != null) {

                user.setName(name);
                user = userRepository.save(user);
            }

            // Generate Mintora JWT
            String token = jwtUtil.generateToken(user.getEmail());

            return new AuthResponse(
                    token,
                    user.getId(),
                    user.getName(),
                    user.getEmail()
            );

        } catch (FirebaseAuthException e) {

            throw new IllegalArgumentException(
                    "Invalid Google authentication token");
        }
    }

    // =========================
    // UPDATE PROFILE
    // =========================
    public UserProfileResponse updateProfile(
            String email,
            UpdateProfileRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        user.setName(request.getName());

        User updatedUser = userRepository.save(user);

        return new UserProfileResponse(
                updatedUser.getId(),
                updatedUser.getName(),
                updatedUser.getEmail()
        );
    }
}
