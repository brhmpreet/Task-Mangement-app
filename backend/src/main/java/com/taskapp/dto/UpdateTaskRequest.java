package com.taskapp.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateTaskRequest {

    @Size(max = 255)
    private String title;

    @Size(max = 1024)
    private String description;

    private Boolean completed;
}
