package in.edu.kzsscollege.portal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.Instant;

@Entity
@Table(name = "college_notices")
public class CollegeNoticeEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(min = 5, max = 40)
    @Column(name = "ref_code", nullable = false, unique = true, length = 40)
    private String refCode;

    @NotBlank
    @Size(min = 3, max = 16)
    @Column(name = "date_badge", nullable = false, length = 16)
    private String dateBadge;

    @NotBlank
    @Size(min = 4, max = 40)
    @Column(name = "full_date", nullable = false, length = 40)
    private String fullDate;

    @NotBlank
    @Column(nullable = false, length = 32)
    private String category;

    @NotBlank
    @Size(min = 5, max = 180)
    @Column(nullable = false, length = 180)
    private String title;

    @NotBlank
    @Size(min = 3, max = 120)
    @Column(name = "issued_by", nullable = false, length = 120)
    private String issuedBy;

    @NotBlank
    @Size(min = 10, max = 1200)
    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    @NotBlank
    @Column(name = "action_items_text", nullable = false, columnDefinition = "TEXT")
    private String actionItemsText;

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
    public String getRefCode() { return refCode; }
    public void setRefCode(String refCode) { this.refCode = refCode; }
    public String getDateBadge() { return dateBadge; }
    public void setDateBadge(String dateBadge) { this.dateBadge = dateBadge; }
    public String getFullDate() { return fullDate; }
    public void setFullDate(String fullDate) { this.fullDate = fullDate; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getIssuedBy() { return issuedBy; }
    public void setIssuedBy(String issuedBy) { this.issuedBy = issuedBy; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getActionItemsText() { return actionItemsText; }
    public void setActionItemsText(String actionItemsText) { this.actionItemsText = actionItemsText; }
}
