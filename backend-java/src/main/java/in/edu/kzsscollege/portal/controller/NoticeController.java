package in.edu.kzsscollege.portal.controller;

import in.edu.kzsscollege.portal.entity.CollegeNoticeEntity;
import in.edu.kzsscollege.portal.repository.CollegeNoticeRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class NoticeController {

    private final CollegeNoticeRepository repository;

    public NoticeController(CollegeNoticeRepository repository) {
        this.repository = repository;
    }

    public record CreateNoticeRequest(
        @NotBlank @Size(min = 5, max = 40) String refCode,
        @NotBlank @Size(min = 3, max = 16) String dateBadge,
        @NotBlank @Size(min = 4, max = 40) String fullDate,
        @NotBlank @Pattern(regexp = "^(Admissions|Examinations|Scholarships|Placements)$") String category,
        @NotBlank @Size(min = 5, max = 180) String title,
        @NotBlank @Size(min = 3, max = 120) String issuedBy,
        @NotBlank @Size(min = 10, max = 1200) String summary,
        @NotBlank String actionItemsText
    ) {}

    @GetMapping("/notices")
    public List<CollegeNoticeEntity> listNotices(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) {
            return repository.findByCategoryOrderByCreatedAtDesc(category);
        }
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/admin/notices")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public CollegeNoticeEntity createNotice(@Valid @RequestBody CreateNoticeRequest req) {
        CollegeNoticeEntity entity = new CollegeNoticeEntity();
        entity.setRefCode(req.refCode().trim().toUpperCase());
        entity.setDateBadge(req.dateBadge().trim().toUpperCase());
        entity.setFullDate(req.fullDate().trim());
        entity.setCategory(req.category());
        entity.setTitle(req.title().trim());
        entity.setIssuedBy(req.issuedBy().trim());
        entity.setSummary(req.summary().trim());
        entity.setActionItemsText(req.actionItemsText().trim());
        return repository.save(entity);
    }

    @DeleteMapping("/admin/notices/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNotice(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notice not found");
        }
        repository.deleteById(id);
    }
}
