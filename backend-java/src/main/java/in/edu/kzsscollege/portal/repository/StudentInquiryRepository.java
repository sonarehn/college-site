package in.edu.kzsscollege.portal.repository;

import in.edu.kzsscollege.portal.entity.StudentInquiryEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentInquiryRepository extends JpaRepository<StudentInquiryEntity, Long> {
    List<StudentInquiryEntity> findBySenderEmailOrderByCreatedAtDesc(String senderEmail);
    List<StudentInquiryEntity> findAllByOrderByCreatedAtDesc();
}
