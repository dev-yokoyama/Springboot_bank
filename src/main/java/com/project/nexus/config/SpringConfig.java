package com.project.nexus.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SpringConfig {
    @Bean
    // Injeção de dependencia
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }
}
