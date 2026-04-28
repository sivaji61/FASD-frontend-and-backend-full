package com.workshophub.service;

import com.workshophub.dto.request.MaterialRequest;
import com.workshophub.dto.request.WorkshopRequest;
import com.workshophub.dto.response.MaterialResponse;
import com.workshophub.dto.response.WorkshopResponse;
import com.workshophub.dto.response.WorkshopStatsResponse;
import com.workshophub.entity.*;
import com.workshophub.exception.BadRequestException;
import com.workshophub.exception.ResourceNotFoundException;
import com.workshophub.repository.TrainingMaterialRepository;
import com.workshophub.repository.UserRepository;
import com.workshophub.repository.WorkshopRepository;
import com.workshophub.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkshopService {

    private final WorkshopRepository workshopRepository;
    private final UserRepository userRepository;
    private final TrainingMaterialRepository materialRepository;

    public List<WorkshopResponse> getAllWorkshops() {
        Long currentUserId = getCurrentUserId();
        return workshopRepository.findAll().stream()
                .map(w -> mapToResponse(w, currentUserId))
                .collect(Collectors.toList());
    }

    public List<WorkshopResponse> searchWorkshops(String keyword) {
        Long currentUserId = getCurrentUserId();
        return workshopRepository.searchWorkshops(keyword).stream()
                .map(w -> mapToResponse(w, currentUserId))
                .collect(Collectors.toList());
    }

    public List<WorkshopResponse> getWorkshopsByStatus(WorkshopStatus status) {
        Long currentUserId = getCurrentUserId();
        return workshopRepository.findByStatus(status).stream()
                .map(w -> mapToResponse(w, currentUserId))
                .collect(Collectors.toList());
    }

    public WorkshopResponse getWorkshopById(Long id) {
        Long currentUserId = getCurrentUserId();
        Workshop workshop = findWorkshopById(id);
        return mapToResponse(workshop, currentUserId);
    }

    @Transactional
    public WorkshopResponse createWorkshop(WorkshopRequest request) {
        Workshop workshop = Workshop.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .instructor(request.getInstructor())
                .date(request.getDate())
                .time(request.getTime())
                .duration(request.getDuration())
                .capacity(request.getCapacity())
                .thumbnailUrl(request.getThumbnailUrl())
                .meetingLink(request.getMeetingLink())
                .status(request.getStatus() != null ? request.getStatus() : WorkshopStatus.UPCOMING)
                .build();
        return mapToResponse(workshopRepository.save(workshop), null);
    }

    @Transactional
    public WorkshopResponse updateWorkshop(Long id, WorkshopRequest request) {
        Workshop workshop = findWorkshopById(id);
        workshop.setTitle(request.getTitle());
        workshop.setDescription(request.getDescription());
        workshop.setInstructor(request.getInstructor());
        workshop.setDate(request.getDate());
        workshop.setTime(request.getTime());
        workshop.setDuration(request.getDuration());
        workshop.setCapacity(request.getCapacity());
        workshop.setThumbnailUrl(request.getThumbnailUrl());
        workshop.setMeetingLink(request.getMeetingLink());
        if (request.getStatus() != null) workshop.setStatus(request.getStatus());
        return mapToResponse(workshopRepository.save(workshop), null);
    }

    @Transactional
    public void deleteWorkshop(Long id) {
        Workshop workshop = findWorkshopById(id);
        workshopRepository.delete(workshop);
    }

    @Transactional
    public WorkshopResponse registerUser(Long workshopId) {
        Long userId = getRequiredCurrentUserId();
        Workshop workshop = findWorkshopById(workshopId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (workshop.getRegisteredUsers().contains(user)) {
            throw new BadRequestException("You are already registered for this workshop");
        }
        if (workshop.getRegisteredCount() >= workshop.getCapacity()) {
            throw new BadRequestException("Workshop is at full capacity");
        }
        if (workshop.getStatus() == WorkshopStatus.CANCELLED ||
            workshop.getStatus() == WorkshopStatus.COMPLETED) {
            throw new BadRequestException("Cannot register for a " + workshop.getStatus().name().toLowerCase() + " workshop");
        }

        workshop.getRegisteredUsers().add(user);
        return mapToResponse(workshopRepository.save(workshop), userId);
    }

    @Transactional
    public WorkshopResponse unregisterUser(Long workshopId) {
        Long userId = getRequiredCurrentUserId();
        Workshop workshop = findWorkshopById(workshopId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!workshop.getRegisteredUsers().contains(user)) {
            throw new BadRequestException("You are not registered for this workshop");
        }

        workshop.getRegisteredUsers().remove(user);
        return mapToResponse(workshopRepository.save(workshop), userId);
    }

    public List<WorkshopResponse> getUserEnrolledWorkshops() {
        Long userId = getRequiredCurrentUserId();
        return workshopRepository.findByRegisteredUsersId(userId).stream()
                .map(w -> mapToResponse(w, userId))
                .collect(Collectors.toList());
    }

    // Admin methods
    public List<WorkshopResponse> getAllWorkshopsForAdmin() {
        return workshopRepository.findAll().stream()
                .map(this::mapToResponseForAdmin)
                .collect(Collectors.toList());
    }

    public List<WorkshopResponse> searchWorkshopsForAdmin(String keyword) {
        return workshopRepository.searchWorkshops(keyword).stream()
                .map(this::mapToResponseForAdmin)
                .collect(Collectors.toList());
    }

    public List<WorkshopResponse> getWorkshopsByStatusForAdmin(WorkshopStatus status) {
        return workshopRepository.findByStatus(status).stream()
                .map(this::mapToResponseForAdmin)
                .collect(Collectors.toList());
    }

    @Transactional
    public void bulkDeleteWorkshops(List<Long> workshopIds) {
        List<Workshop> workshops = workshopRepository.findAllById(workshopIds);
        workshopRepository.deleteAll(workshops);
    }

    public WorkshopStatsResponse getWorkshopStats() {
        List<Workshop> allWorkshops = workshopRepository.findAll();

        long totalWorkshops = allWorkshops.size();
        long upcomingWorkshops = allWorkshops.stream().mapToLong(w -> w.getStatus() == WorkshopStatus.UPCOMING ? 1 : 0).sum();
        long liveWorkshops = allWorkshops.stream().mapToLong(w -> w.getStatus() == WorkshopStatus.LIVE ? 1 : 0).sum();
        long completedWorkshops = allWorkshops.stream().mapToLong(w -> w.getStatus() == WorkshopStatus.COMPLETED ? 1 : 0).sum();
        long cancelledWorkshops = allWorkshops.stream().mapToLong(w -> w.getStatus() == WorkshopStatus.CANCELLED ? 1 : 0).sum();
        long totalCapacity = allWorkshops.stream().mapToLong(Workshop::getCapacity).sum();
        long totalRegistrations = allWorkshops.stream().mapToLong(Workshop::getRegisteredCount).sum();
        double averageRegistrationRate = totalCapacity > 0 ? (double) totalRegistrations / totalCapacity * 100 : 0;

        return WorkshopStatsResponse.builder()
                .totalWorkshops(totalWorkshops)
                .upcomingWorkshops(upcomingWorkshops)
                .liveWorkshops(liveWorkshops)
                .completedWorkshops(completedWorkshops)
                .cancelledWorkshops(cancelledWorkshops)
                .totalCapacity(totalCapacity)
                .totalRegistrations(totalRegistrations)
                .averageRegistrationRate(Math.round(averageRegistrationRate * 100.0) / 100.0)
                .build();
    }

    private WorkshopResponse mapToResponseForAdmin(Workshop workshop) {
        List<MaterialResponse> materials = workshop.getMaterials().stream()
                .map(this::mapMaterialToResponse)
                .collect(Collectors.toList());

        return WorkshopResponse.builder()
                .id(workshop.getId())
                .title(workshop.getTitle())
                .description(workshop.getDescription())
                .instructor(workshop.getInstructor())
                .date(workshop.getDate())
                .time(workshop.getTime())
                .duration(workshop.getDuration())
                .capacity(workshop.getCapacity())
                .registeredCount(workshop.getRegisteredCount())
                .status(workshop.getStatus())
                .thumbnailUrl(workshop.getThumbnailUrl())
                .meetingLink(workshop.getMeetingLink())
                .createdAt(workshop.getCreatedAt())
                .updatedAt(workshop.getUpdatedAt())
                .materials(materials)
                .isUserRegistered(false) // Not relevant for admin view
                .build();
    }
    public MaterialResponse addMaterial(Long workshopId, MaterialRequest request) {
        Workshop workshop = findWorkshopById(workshopId);
        TrainingMaterial material = TrainingMaterial.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .url(request.getUrl())
                .type(request.getType())
                .workshop(workshop)
                .build();
        return mapMaterialToResponse(materialRepository.save(material));
    }

    @Transactional
    public void deleteMaterial(Long materialId) {
        TrainingMaterial material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material", "id", materialId));
        materialRepository.delete(material);
    }

    private Workshop findWorkshopById(Long id) {
        return workshopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Workshop", "id", id));
    }

    private Long getCurrentUserId() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof UserPrincipal) {
                return ((UserPrincipal) principal).getId();
            }
        } catch (Exception ignored) {}
        return null;
    }

    private Long getRequiredCurrentUserId() {
        Long id = getCurrentUserId();
        if (id == null) throw new BadRequestException("User not authenticated");
        return id;
    }

    private WorkshopResponse mapToResponse(Workshop workshop, Long currentUserId) {
        boolean isRegistered = currentUserId != null &&
                workshop.getRegisteredUsers().stream()
                        .anyMatch(u -> u.getId().equals(currentUserId));

        List<MaterialResponse> materials = workshop.getMaterials().stream()
                .map(this::mapMaterialToResponse)
                .collect(Collectors.toList());

        return WorkshopResponse.builder()
                .id(workshop.getId())
                .title(workshop.getTitle())
                .description(workshop.getDescription())
                .instructor(workshop.getInstructor())
                .date(workshop.getDate())
                .time(workshop.getTime())
                .duration(workshop.getDuration())
                .capacity(workshop.getCapacity())
                .registeredCount(workshop.getRegisteredCount())
                .status(workshop.getStatus())
                .thumbnailUrl(workshop.getThumbnailUrl())
                .meetingLink(workshop.getMeetingLink())
                .createdAt(workshop.getCreatedAt())
                .updatedAt(workshop.getUpdatedAt())
                .materials(materials)
                .isUserRegistered(isRegistered)
                .build();
    }

    private MaterialResponse mapMaterialToResponse(TrainingMaterial material) {
        return MaterialResponse.builder()
                .id(material.getId())
                .title(material.getTitle())
                .description(material.getDescription())
                .url(material.getUrl())
                .type(material.getType())
                .createdAt(material.getCreatedAt())
                .build();
    }
}
