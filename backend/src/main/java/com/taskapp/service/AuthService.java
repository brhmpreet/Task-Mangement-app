package com.taskapp.service;

import com.taskapp.dto.LoginRequest;
import com.taskapp.dto.LoginResponse;
import com.taskapp.dto.RegisterRequest;
import com.taskapp.dto.RegisterResponse;

public interface AuthService {

    RegisterResponse register(RegisterRequest request);

    LoginResponse login(LoginRequest request);
}
