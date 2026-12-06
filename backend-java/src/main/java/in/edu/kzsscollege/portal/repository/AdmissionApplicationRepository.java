package in.edu.kzsscollege.portal.repository;

import in.edu.kzsscollege.portal.entity.AdmissionApplicationEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdmissionApplicationRepository extends JpaRepository<AdmissionApplicationEntity, Long> {
    List<AdmissionApplicationEntity> findByOwnerEmailOrderByCreatedAtDesc(String ownerEmail);
    List<AdmissionApplicationEntity> findByStatusOrderByCreatedAtDesc(String status);
}
