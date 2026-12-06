package in.edu.kzsscollege.portal.controller;

import in.edu.kzsscollege.portal.entity.AdmissionApplicationEntity;
import in.edu.kzsscollege.portal.repository.AdmissionApplicationRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AdmissionController {

    private final AdmissionApplicationRepository repository;

    public AdmissionController(AdmissionApplicationRepository repository) {
        this.repository = repository;
    }

    public record CreateApplicationRequest(
        @NotBlank @Size(min = 2, max = 100) String applicantName,
        @NotBlank @Pattern(regexp = "^\\+?[0-9\\s-]{10,20}$") String phone,
        @NotNull @DecimalMin("35.0") @DecimalMax("100.0") BigDecimal hscPercentage,
        @NotBlank @Size(min = 3, max = 140) String program,
        @NotBlank String category
    ) {}

    public record ReviewApplicationRequest(
        @NotBlank @Pattern(regexp = "^(Pending|Verified|Shortlisted|Admitted|Rejected)$") String status,
        @Size(max = 400) String remarks
    ) {}

    @GetMapping("/admissions/my")
    public List<AdmissionApplicationEntity> getMyApplications(Principal principal) {
        return repository.findByOwnerEmailOrderByCreatedAtDesc(principal.getName());
    }

    @PostMapping("/admissions")
    @ResponseStatus(HttpStatus.CREATED)
    public AdmissionApplicationEntity submitApplication(
        @Valid @RequestBody CreateApplicationRequest req,
        Principal principal
    ) {
        AdmissionApplicationEntity entity = new AdmissionApplicationEntity();
        int seq = ThreadLocalRandom.current().nextInt(10000, 99999);
        entity.setRefNumber("KZSS/2026/APP-" + seq);
        entity.setOwnerEmail(principal.getName());
        entity.setApplicantName(req.applicantName().trim());
        entity.setPhone(req.phone().trim());
        entity.setHscPercentage(req.hscPercentage());
        entity.setProgram(req.program().trim());
        entity.setCategory(req.category().trim());
        entity.setStatus("Pending");
        entity.setRemarks("");
        return repository.save(entity);
    }

    @GetMapping("/admin/admissions")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AdmissionApplicationEntity> listAllApplications() {
        return repository.findAll();
    }

    @PatchMapping("/admin/admissions/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AdmissionApplicationEntity reviewApplication(
        @PathVariable Long id,
        @Valid @RequestBody ReviewApplicationRequest req
    ) {
        AdmissionApplicationEntity entity = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        entity.setStatus(req.status());
        entity.setRemarks(req.remarks() == null ? "" : req.remarks().trim());
        return repository.save(entity);
    }

    @DeleteMapping("/admin/admissions/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteApplication(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found");
        }
        repository.deleteById(id);
    }
}
