package com.workshophub.repository;

import com.workshophub.entity.Workshop;
import com.workshophub.entity.WorkshopStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkshopRepository extends JpaRepository<Workshop, Long> {
    List<Workshop> findByStatus(WorkshopStatus status);

    @Query("SELECT w FROM Workshop w WHERE LOWER(w.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(w.description) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(w.instructor) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Workshop> searchWorkshops(@Param("keyword") String keyword);

    @Query("SELECT w FROM Workshop w JOIN w.registeredUsers u WHERE u.id = :userId")
    List<Workshop> findByRegisteredUsersId(@Param("userId") Long userId);

    long countByStatus(WorkshopStatus status);

    @Query("SELECT COUNT(u) FROM Workshop w JOIN w.registeredUsers u")
    long countTotalRegistrations();
}
