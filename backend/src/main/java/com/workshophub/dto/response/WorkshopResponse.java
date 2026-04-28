package com.workshophub.dto.response;

import com.workshophub.entity.WorkshopStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkshopResponse {
    private Long id;
    private String title;
    private String description;
    private String instructor;
    private LocalDate date;
    private LocalTime time;
    private Integer duration;
    private Integer capacity;
    private Integer registeredCount;
    private WorkshopStatus status;
    private String thumbnailUrl;
    private String meetingLink;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<MaterialResponse> materials;
    private boolean isUserRegistered;
}
