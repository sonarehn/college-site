package in.edu.kzsscollege.portal.repository;

import in.edu.kzsscollege.portal.entity.StudentRecordEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRecordRepository extends JpaRepository<StudentRecordEntity, String> {
    List<StudentRecordEntity> findByOwnerEmail(String ownerEmail);
}
