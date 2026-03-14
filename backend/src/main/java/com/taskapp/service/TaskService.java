package com.taskapp.service;

import com.taskapp.dto.CreateTaskRequest;
import com.taskapp.dto.TaskResponse;
import com.taskapp.dto.UpdateTaskRequest;

import java.util.List;

public interface TaskService {

    List<TaskResponse> findByUserId(Long userId);

    TaskResponse findById(Long id, Long userId);

    TaskResponse create(Long userId, CreateTaskRequest request);

    TaskResponse update(Long id, Long userId, UpdateTaskRequest request);

    void delete(Long id, Long userId);
}
