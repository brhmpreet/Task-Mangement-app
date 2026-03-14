package com.taskapp.service;

import com.taskapp.dto.LoginRequest;
import com.taskapp.dto.LoginResponse;
import com.taskapp.dto.RegisterRequest;
import com.taskapp.dto.RegisterResponse;
import com.taskapp.entity.User;
import com.taskapp.repository.UserRepository;
import com.taskapp.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public RegisterResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new UsernameAlreadyUsedException("Username already used");
        }
        User user = new User();
        user.setUsername(request.getUsername().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user = userRepository.save(user);
        return new RegisterResponse(user.getUsername());
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid username or password");
        }
        Instant expiresAt = jwtUtil.expirationFromNow();
        String token = jwtUtil.generateToken(user.getId(), expiresAt);
        return new LoginResponse(token, expiresAt);
    }

    public static class UsernameAlreadyUsedException extends RuntimeException {
        public UsernameAlreadyUsedException(String message) {
            super(message);
        }
    }

    public static class BadCredentialsException extends RuntimeException {
        public BadCredentialsException(String message) {
            super(message);
        }
    }
}
