package com.workshophub.config;

import com.workshophub.entity.Role;
import com.workshophub.entity.User;
import com.workshophub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DemoDataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        createDemoUser("admin@workshophub.com", "Admin User", "admin123", Role.ROLE_ADMIN);
        createDemoUser("user@workshophub.com", "Demo User", "user123", Role.ROLE_USER);
    }

    private void createDemoUser(String email, String fullName, String password, Role role) {
        if (userRepository.existsByEmail(email)) {
            return;
        }

        User user = User.builder()
                .email(email)
                .fullName(fullName)
                .password(passwordEncoder.encode(password))
                .role(role)
                .build();

        userRepository.save(user);
    }
}
