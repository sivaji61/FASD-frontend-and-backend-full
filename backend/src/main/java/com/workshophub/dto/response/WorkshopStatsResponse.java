package com.workshophub.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkshopStatsResponse {
    private long totalWorkshops;
    private long upcomingWorkshops;
    private long liveWorkshops;
    private long completedWorkshops;
    private long cancelledWorkshops;
    private long totalCapacity;
    private long totalRegistrations;
    private double averageRegistrationRate;
}