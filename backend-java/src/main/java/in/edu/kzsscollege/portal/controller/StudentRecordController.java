package in.edu.kzsscollege.portal.controller;

import in.edu.kzsscollege.portal.entity.StudentRecordEntity;
import in.edu.kzsscollege.portal.repository.StudentRecordRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class StudentRecordController {

    private final StudentRecordRepository repository;

    public StudentRecordController(StudentRecordRepository repository) {
        this.repository = repository;
    }

    public record UpsertStudentRecordRequest(
        @NotBlank @Size(min = 5, max = 32) String prn,
        @NotBlank @Email @Size(max = 160) String ownerEmail,
        @NotBlank @Size(min = 2, max = 100) String studentName,
        @NotBlank @Size(min = 3, max = 140) String program,
        @NotBlank @Size(min = 2, max = 40) String semester,
        @NotNull @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal attendancePercent,
        @Min(0) @Max(200) int nepCreditsEarned,
        @Min(1) @Max(200) int nepCreditsTotal,
        @NotBlank @Pattern(regexp = "^(Paid|Pending|Scholarship Waiver)$") String feeStatus,
        @Size(max = 40) String receiptNumber,
        @NotBlank @Pattern(regexp = "^(Active|Renewal Due|Inactive)$") String libraryStatus
    ) {}

    @GetMapping("/student-records/my")
    public List<StudentRecordEntity> myRecords(Principal principal) {
        return repository.findByOwnerEmail(principal.getName());
    }

    @GetMapping("/student-records/{prn}")
    public StudentRecordEntity getByPrn(@PathVariable String prn, Principal principal) {
        StudentRecordEntity entity = repository.findById(prn.trim().toUpperCase())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student record not found"));
        if (!entity.getOwnerEmail().equalsIgnoreCase(principal.getName())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return entity;
    }

    @GetMapping("/admin/student-records")
    @PreAuthorize("hasRole('ADMIN')")
    public List<StudentRecordEntity> listAllRecords() {
        return repository.findAll();
    }

    @PutMapping("/admin/student-records")
    @PreAuthorize("hasRole('ADMIN')")
    public StudentRecordEntity upsertRecord(@Valid @RequestBody UpsertStudentRecordRequest req) {
        String cleanPrn = req.prn().trim().toUpperCase();
        StudentRecordEntity entity = repository.findById(cleanPrn).orElseGet(StudentRecordEntity::new);
        entity.setPrn(cleanPrn);
        entity.setOwnerEmail(req.ownerEmail().trim());
        entity.setStudentName(req.studentName().trim());
        entity.setProgram(req.program().trim());
        entity.setSemester(req.semester().trim());
        entity.setAttendancePercent(req.attendancePercent());
        entity.setNepCreditsEarned(req.nepCreditsEarned());
        entity.setNepCreditsTotal(req.nepCreditsTotal());
        entity.setFeeStatus(req.feeStatus());
        entity.setReceiptNumber(req.receiptNumber() == null ? "" : req.receiptNumber().trim());
        entity.setLibraryStatus(req.libraryStatus());
        return repository.save(entity);
    }
}
