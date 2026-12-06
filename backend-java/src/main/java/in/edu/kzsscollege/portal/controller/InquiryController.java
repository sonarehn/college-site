package in.edu.kzsscollege.portal.controller;

import in.edu.kzsscollege.portal.entity.StudentInquiryEntity;
import in.edu.kzsscollege.portal.repository.StudentInquiryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class InquiryController {

    private final StudentInquiryRepository repository;

    public InquiryController(StudentInquiryRepository repository) {
        this.repository = repository;
    }

    public record CreateInquiryRequest(
        @NotBlank @Size(min = 2, max = 100) String senderName,
        @NotBlank @Pattern(regexp = "^(Admissions|Scholarships|Examinations|Computer Science|General)$") String department,
        @NotBlank @Size(min = 4, max = 140) String subject,
        @NotBlank @Size(min = 10, max = 1000) String message
    ) {}

    public record ReplyInquiryRequest(
        @NotBlank @Pattern(regexp = "^(Open|In Review|Resolved)$") String status,
        @Size(max = 600) String adminReply
    ) {}

    @GetMapping("/inquiries/my")
    public List<StudentInquiryEntity> myInquiries(Principal principal) {
        return repository.findBySenderEmailOrderByCreatedAtDesc(principal.getName());
    }

    @PostMapping("/inquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public StudentInquiryEntity createInquiry(
        @Valid @RequestBody CreateInquiryRequest req,
        Principal principal
    ) {
        StudentInquiryEntity entity = new StudentInquiryEntity();
        entity.setSenderName(req.senderName().trim());
        entity.setSenderEmail(principal.getName());
        entity.setDepartment(req.department());
        entity.setSubject(req.subject().trim());
        entity.setMessage(req.message().trim());
        entity.setStatus("Open");
        entity.setAdminReply("");
        return repository.save(entity);
    }

    @GetMapping("/admin/inquiries")
    @PreAuthorize("hasRole('ADMIN')")
    public List<StudentInquiryEntity> allInquiries() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/admin/inquiries/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public StudentInquiryEntity replyInquiry(
        @PathVariable Long id,
        @Valid @RequestBody ReplyInquiryRequest req
    ) {
        StudentInquiryEntity entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inquiry not found"));
        entity.setStatus(req.status());
        entity.setAdminReply(req.adminReply() == null ? "" : req.adminReply().trim());
        return repository.save(entity);
    }
}
