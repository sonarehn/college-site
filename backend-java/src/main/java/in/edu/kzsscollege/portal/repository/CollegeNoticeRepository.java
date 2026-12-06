package in.edu.kzsscollege.portal.repository;

import in.edu.kzsscollege.portal.entity.CollegeNoticeEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CollegeNoticeRepository extends JpaRepository<CollegeNoticeEntity, Long> {
    List<CollegeNoticeEntity> findAllByOrderByCreatedAtDesc();
    List<CollegeNoticeEntity> findByCategoryOrderByCreatedAtDesc(String category);
}
