package com.example.demo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.demo.dto.auth.LoginRequest;
import com.example.demo.dto.auth.LoginResponse;
import com.example.demo.dto.auth.RegisterRequest;
import com.example.demo.dto.auth.RegisterResponse;
import com.example.demo.exception.ConflictException;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, passwordEncoder);
    }

    @Test
    void loginReturnsUserAndUpdatesLastLoginWhenPasswordMatches() {
        User user = user("expert@example.com", passwordEncoder.encode("secret123"), "Expert");
        when(userRepository.findByEmail("expert@example.com")).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);

        LoginResponse response = authService.login(new LoginRequest("expert@example.com", "secret123"));

        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getUserId()).isEqualTo(1);
        assertThat(response.getRole()).isEqualTo("Expert");
        assertThat(user.getLastLogin()).isNotNull();
        verify(userRepository).save(user);
    }

    @Test
    void loginReturnsInvalidCredentialsWhenPasswordDoesNotMatch() {
        User user = user("expert@example.com", passwordEncoder.encode("secret123"), "Expert");
        when(userRepository.findByEmail("expert@example.com")).thenReturn(Optional.of(user));

        LoginResponse response = authService.login(new LoginRequest("expert@example.com", "wrong-pass"));

        assertThat(response.isSuccess()).isFalse();
        assertThat(response.getMessage()).isEqualTo("Invalid credentials");
        assertThat(user.getLastLogin()).isNull();
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerHashesPasswordAndSavesUser() {
        RegisterRequest request = new RegisterRequest("expert", "expert@example.com", "secret123", "Expert");
        when(userRepository.existsByEmail("expert@example.com")).thenReturn(false);
        when(userRepository.existsByUsername("expert")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(10);
            return saved;
        });

        RegisterResponse response = authService.register(request);

        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getUserId()).isEqualTo(10);

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertThat(savedUser.getPasswordHash()).isNotEqualTo("secret123");
        assertThat(passwordEncoder.matches("secret123", savedUser.getPasswordHash())).isTrue();
        assertThat(savedUser.getCreatedAt()).isNotNull();
        assertThat(savedUser.getLastLogin()).isNull();
    }

    @Test
    void registerRejectsDuplicateEmail() {
        RegisterRequest request = new RegisterRequest("expert", "expert@example.com", "secret123", "Expert");
        when(userRepository.existsByEmail("expert@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(ConflictException.class)
                .hasMessage("Email already exists");

        verify(userRepository, never()).save(any(User.class));
    }

    private User user(String email, String passwordHash, String role) {
        User user = new User();
        user.setId(1);
        user.setUsername("expert");
        user.setEmail(email);
        user.setPasswordHash(passwordHash);
        user.setRole(role);
        user.setCreatedAt(LocalDateTime.now());
        return user;
    }
}
