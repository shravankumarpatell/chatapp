package com.substring.chat.services;

import com.substring.chat.entities.User;

import java.util.Optional;

public interface UserService {
    User saveUser(User user);

    Optional<User> getUserByEmail(String email);
}
