package com.workshophub.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalWorkshops;
    private long upcomingWorkshops;
    private long liveWorkshops;
    private long completedWorkshops;
    private long totalUsers;
    private long totalRegistrations;
}
