package in.edu.kzsscollege.portal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "admission_applications")
public class AdmissionApplicationEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 32)
    @Column(name = "ref_number", nullable = false, unique = true, length = 32)
    private String refNumber;

    @NotBlank
    @Email
    @Size(max = 160)
    @Column(name = "owner_email", nullable = false, length = 160)
    private String ownerEmail;

    @NotBlank
    @Size(min = 2, max = 100)
    @Column(name = "applicant_name", nullable = false, length = 100)
    private String applicantName;

    @NotBlank
    @Pattern(regexp = "^\\+?[0-9\\s-]{10,20}$")
    @Column(nullable = false, length = 20)
    private String phone;

    @NotNull
    @DecimalMin("35.0")
    @DecimalMax("100.0")
    @Column(name = "hsc_percentage", nullable = false, precision = 5, scale = 2)
    private BigDecimal hscPercentage;

    @NotBlank
    @Size(min = 3, max = 140)
    @Column(nullable = false, length = 140)
    private String program;

    @NotBlank
    @Column(nullable = false, length = 32)
    private String category;

    @NotBlank
    @Column(nullable = false, length = 24)
    private String status = "Pending";

    @Size(max = 400)
    @Column(nullable = false, length = 400)
    private String remarks = "";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getRefNumber() { return refNumber; }
    public void setRefNumber(String refNumber) { this.refNumber = refNumber; }
    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }
    public String getApplicantName() { return applicantName; }
    public void setApplicantName(String applicantName) { this.applicantName = applicantName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public BigDecimal getHscPercentage() { return hscPercentage; }
    public void setHscPercentage(BigDecimal hscPercentage) { this.hscPercentage = hscPercentage; }
    public String getProgram() { return program; }
    public void setProgram(String program) { this.program = program; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
