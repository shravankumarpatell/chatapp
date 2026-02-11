package com.substring.chat.controllers;

import com.substring.chat.config.AppConstants;
import com.substring.chat.entities.User;
import com.substring.chat.payload.JwtRequest;
import com.substring.chat.payload.JwtResponse;
import com.substring.chat.payload.UserDto;
import com.substring.chat.security.JwtHelper;
import com.substring.chat.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtHelper jwtHelper;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody JwtRequest request) {
        // Validate email format
        if (request.getEmail() == null || !EMAIL_PATTERN.matcher(request.getEmail()).matches()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid email format"));
        }

        this.doAuthenticate(request.getEmail(), request.getPassword());
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String token = this.jwtHelper.generateToken(userDetails.getUsername());

        User user = userService.getUserByEmail(request.getEmail()).orElseThrow();
        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .about(user.getAbout())
                .profileFullUrl(user.getProfileFullUrl())
                .build();

        JwtResponse response = JwtResponse.builder()
                .token(token)
                .user(userDto)
                .build();
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        // Validate email format
        if (user.getEmail() == null || !EMAIL_PATTERN.matcher(user.getEmail()).matches()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid email format. Please provide a valid email address."));
        }

        // Validate password
        if (user.getPassword() == null || user.getPassword().trim().length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 4 characters long."));
        }

        // Check if user already exists
        if (userService.getUserByEmail(user.getEmail()).isPresent()) {
            return new ResponseEntity<>(Map.of("message", "Email already registered"), HttpStatus.CONFLICT);
        }

        // Save user (password encoded in service)
        String rawPassword = user.getPassword();
        User savedUser = userService.saveUser(user);

        // Auto-login logic
        this.doAuthenticate(savedUser.getEmail(), rawPassword);
        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
        String token = this.jwtHelper.generateToken(userDetails.getUsername());

        UserDto userDto = UserDto.builder()
                .id(savedUser.getId())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .about(savedUser.getAbout())
                .profileFullUrl(savedUser.getProfileFullUrl())
                .build();

        JwtResponse response = JwtResponse.builder()
                .token(token)
                .user(userDto)
                .build();
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            @org.springframework.web.bind.annotation.RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Missing or invalid token"));
        }
        String token = authHeader.substring(7);
        String email = jwtHelper.getUsernameFromToken(token);
        User user = userService.getUserByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }
        UserDto userDto = UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .about(user.getAbout())
                .profileFullUrl(user.getProfileFullUrl())
                .build();
        return ResponseEntity.ok(userDto);
    }

    private void doAuthenticate(String email, String password) {
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(email, password);
        try {
            authenticationManager.authenticate(authentication);
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException(" Invalid Username or Password  !!");
        }
    }
}
