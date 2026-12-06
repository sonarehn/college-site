package in.edu.kzsscollege.portal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "student_records")
public class StudentRecordEntity {
    @Id
    @NotBlank
    @Size(min = 5, max = 32)
    @Column(length = 32)
    private String prn;

    @NotBlank
    @Email
    @Size(max = 160)
    @Column(name = "owner_email", nullable = false, length = 160)
    private String ownerEmail;

    @NotBlank
    @Size(min = 2, max = 100)
    @Column(name = "student_name", nullable = false, length = 100)
    private String studentName;

    @NotBlank
    @Size(min = 3, max = 140)
    @Column(nullable = false, length = 140)
    private String program;

    @NotBlank
    @Size(min = 2, max = 40)
    @Column(nullable = false, length = 40)
    private String semester;

    @NotNull
    @DecimalMin("0.0")
    @DecimalMax("100.0")
    @Column(name = "attendance_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal attendancePercent;

    @Min(0)
    @Max(200)
    @Column(name = "nep_credits_earned", nullable = false)
    private int nepCreditsEarned;

    @Min(1)
    @Max(200)
    @Column(name = "nep_credits_total", nullable = false)
    private int nepCreditsTotal;

    @NotBlank
    @Column(name = "fee_status", nullable = false, length = 32)
    private String feeStatus = "Paid";

    @Size(max = 40)
    @Column(name = "receipt_number", nullable = false, length = 40)
    private String receiptNumber = "";

    @NotBlank
    @Column(name = "library_status", nullable = false, length = 24)
    private String libraryStatus = "Active";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = Instant.now();
    }

    public String getPrn() { return prn; }
    public void setPrn(String prn) { this.prn = prn; }
    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getProgram() { return program; }
    public void setProgram(String program) { this.program = program; }
    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
    public BigDecimal getAttendancePercent() { return attendancePercent; }
    public void setAttendancePercent(BigDecimal attendancePercent) { this.attendancePercent = attendancePercent; }
    public int getNepCreditsEarned() { return nepCreditsEarned; }
    public void setNepCreditsEarned(int nepCreditsEarned) { this.nepCreditsEarned = nepCreditsEarned; }
    public int getNepCreditsTotal() { return nepCreditsTotal; }
    public void setNepCreditsTotal(int nepCreditsTotal) { this.nepCreditsTotal = nepCreditsTotal; }
    public String getFeeStatus() { return feeStatus; }
    public void setFeeStatus(String feeStatus) { this.feeStatus = feeStatus; }
    public String getReceiptNumber() { return receiptNumber; }
    public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
    public String getLibraryStatus() { return libraryStatus; }
    public void setLibraryStatus(String libraryStatus) { this.libraryStatus = libraryStatus; }
}
