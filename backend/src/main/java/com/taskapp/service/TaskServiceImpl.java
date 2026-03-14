package com.taskapp.service;

import com.taskapp.dto.CreateTaskRequest;
import com.taskapp.dto.TaskResponse;
import com.taskapp.dto.UpdateTaskRequest;
import com.taskapp.entity.Task;
import com.taskapp.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;
import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;

    public TaskServiceImpl(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public List<TaskResponse> findByUserId(Long userId) {
        return taskRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(X->toResponse(X))
                .collect(Collectors.toList());
    }

    @Override
    public TaskResponse findById(Long id, Long userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new TaskNotFoundException("Task not found");
        }
        return toResponse(task);
    }

    @Override
    public TaskResponse create(Long userId, CreateTaskRequest request) {
        Task task = new Task();
        task.setUserId(userId);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        task.setCompleted(false);
        task = taskRepository.save(task);
        return toResponse(task);
    }

    @Override
    public TaskResponse update(Long id, Long userId, UpdateTaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new TaskNotFoundException("Task not found");
        }
        if (request.getTitle() != null) {
            task.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription().trim());
        }
        if (request.getCompleted() != null) {
            task.setCompleted(request.getCompleted());
        }
        task = taskRepository.save(task);
        return toResponse(task);
    }

    @Override
    public void delete(Long id, Long userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new TaskNotFoundException("Task not found");
        }
        taskRepository.delete(task);
    }

    private static TaskResponse toResponse(Task task) {
        TaskResponse r = new TaskResponse();
        r.setId(task.getId());
        r.setTitle(task.getTitle());
        r.setDescription(task.getDescription());
        r.setCompleted(task.getCompleted());
        r.setCreatedAt(task.getCreatedAt());
        r.setUpdatedAt(task.getUpdatedAt());
        return r;
    }

    public static class TaskNotFoundException extends RuntimeException {
        public TaskNotFoundException(String message) {
            super(message);
        }
    }
}
