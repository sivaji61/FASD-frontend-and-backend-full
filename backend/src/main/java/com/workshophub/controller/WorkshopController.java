package com.workshophub.controller;

import com.workshophub.dto.request.MaterialRequest;
import com.workshophub.dto.request.WorkshopRequest;
import com.workshophub.dto.response.ApiResponse;
import com.workshophub.dto.response.MaterialResponse;
import com.workshophub.dto.response.WorkshopResponse;
import com.workshophub.dto.response.WorkshopStatsResponse;
import com.workshophub.entity.WorkshopStatus;
import com.workshophub.service.WorkshopService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/workshops")
@RequiredArgsConstructor
public class WorkshopController {

    private final WorkshopService workshopService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<WorkshopResponse>>> getAllWorkshops(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) WorkshopStatus status) {
        List<WorkshopResponse> workshops;
        if (search != null && !search.isBlank()) {
            workshops = workshopService.searchWorkshops(search);
        } else if (status != null) {
            workshops = workshopService.getWorkshopsByStatus(status);
        } else {
            workshops = workshopService.getAllWorkshops();
        }
        return ResponseEntity.ok(ApiResponse.success(workshops));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<WorkshopResponse>> getWorkshopById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(workshopService.getWorkshopById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WorkshopResponse>> createWorkshop(
            @Valid @RequestBody WorkshopRequest request) {
        WorkshopResponse response = workshopService.createWorkshop(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Workshop created successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WorkshopResponse>> updateWorkshop(
            @PathVariable Long id,
            @Valid @RequestBody WorkshopRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Workshop updated successfully",
                workshopService.updateWorkshop(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteWorkshop(@PathVariable Long id) {
        workshopService.deleteWorkshop(id);
        return ResponseEntity.ok(ApiResponse.success("Workshop deleted successfully", null));
    }

    @PostMapping("/{id}/register")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<WorkshopResponse>> registerForWorkshop(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Registered successfully",
                workshopService.registerUser(id)));
    }

    @DeleteMapping("/{id}/register")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<WorkshopResponse>> unregisterFromWorkshop(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Unregistered successfully",
                workshopService.unregisterUser(id)));
    }

    @GetMapping("/my-workshops")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<WorkshopResponse>>> getMyWorkshops() {
        return ResponseEntity.ok(ApiResponse.success(workshopService.getUserEnrolledWorkshops()));
    }

    @PostMapping("/{id}/materials")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MaterialResponse>> addMaterial(
            @PathVariable Long id,
            @Valid @RequestBody MaterialRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Material added successfully",
                        workshopService.addMaterial(id, request)));
    }

    @DeleteMapping("/materials/{materialId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteMaterial(@PathVariable Long materialId) {
        workshopService.deleteMaterial(materialId);
        return ResponseEntity.ok(ApiResponse.success("Material deleted successfully", null));
    }

    // Admin endpoints
    @GetMapping("/admin/workshops")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<WorkshopResponse>>> getAllWorkshopsForAdmin(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) WorkshopStatus status) {
        List<WorkshopResponse> workshops;
        if (search != null && !search.isBlank()) {
            workshops = workshopService.searchWorkshopsForAdmin(search);
        } else if (status != null) {
            workshops = workshopService.getWorkshopsByStatusForAdmin(status);
        } else {
            workshops = workshopService.getAllWorkshopsForAdmin();
        }
        return ResponseEntity.ok(ApiResponse.success(workshops));
    }

    @DeleteMapping("/admin/workshops")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> bulkDeleteWorkshops(@RequestBody List<Long> workshopIds) {
        workshopService.bulkDeleteWorkshops(workshopIds);
        return ResponseEntity.ok(ApiResponse.success("Workshops deleted successfully", null));
    }

    @GetMapping("/admin/workshops/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WorkshopStatsResponse>> getWorkshopStats() {
        return ResponseEntity.ok(ApiResponse.success(workshopService.getWorkshopStats()));
    }
}
