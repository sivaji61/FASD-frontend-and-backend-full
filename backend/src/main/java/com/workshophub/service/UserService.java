package com.workshophub.service;

import com.workshophub.dto.response.DashboardStatsResponse;
import com.workshophub.dto.response.UserResponse;
import com.workshophub.entity.Role;
import com.workshophub.entity.WorkshopStatus;
import com.workshophub.exception.ResourceNotFoundException;
import com.workshophub.repository.UserRepository;
import com.workshophub.repository.WorkshopRepository;
import com.workshophub.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final WorkshopRepository workshopRepository;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return mapToResponse(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        userRepository.delete(user);
    }

    public DashboardStatsResponse getDashboardStats() {
        return DashboardStatsResponse.builder()
                .totalWorkshops(workshopRepository.count())
                .upcomingWorkshops(workshopRepository.countByStatus(WorkshopStatus.UPCOMING))
                .liveWorkshops(workshopRepository.countByStatus(WorkshopStatus.LIVE))
                .completedWorkshops(workshopRepository.countByStatus(WorkshopStatus.COMPLETED))
                .totalUsers(userRepository.countByRole(Role.ROLE_USER))
                .totalRegistrations(workshopRepository.countTotalRegistrations())
                .build();
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .enrolledWorkshopsCount(user.getEnrolledWorkshops().size())
                .build();
    }
}
