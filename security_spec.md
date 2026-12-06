# Security Specification — K.Z.S. Science College Portal & Dashboard

## 1. Data Invariants
1. **Identity Integrity (`users/{userId}`)**: A profile document's `uid` must equal `{userId}` and `request.auth.uid`. Non-admin users may only register with `role == "student"` and cannot elevate `role` on update.
2. **Admin Authority (`admins/{adminId}`)**: Only verified admins (`hnsonare12@gmail.com` or existing `/admins/{uid}` with `email_verified == true`) can publish notices, manage events, approve/reject admission applications, reply to inquiries, or update student academic records.
3. **Admissions Ownership & State Locking (`applications/{applicationId}`)**: Applicants must be verified (`email_verified == true`), set `ownerUid == request.auth.uid`, start with `status == "Pending"`, and `remarks == ""`. Once `status` reaches terminal states `"Admitted"` or `"Rejected"`, only admins can modify it.
4. **Master Gate Event RSVPs (`events/{eventId}/rsvps/{rsvpUid}`)**: An RSVP cannot exist without an existing parent event at `/events/{eventId}`, and `{rsvpUid}` must equal `request.auth.uid`.
5. **PII Isolation (`users`, `applications`, `inquiries`, `studentRecords`)**: Collections containing email, phone, marks, fee receipts, or inquiry text strictly forbid blanket reads (`allow read: if isSignedIn()` is never permitted). Reads are restricted to `ownerUid == request.auth.uid` (or `ownerEmail == request.auth.token.email` for student records) or `isAdmin()`.
6. **Temporal & ID Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`; `createdAt`, `ownerUid`, and `refNumber` remain immutable after creation. All document IDs match `^[a-zA-Z0-9_-]+$` and max length `128`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Role Escalation on Registration (`users/{uid}`)**: Non-admin user tries `role: "admin"` during create -> `PERMISSION_DENIED`.
2. **Self-Promotion on Profile Update (`users/{uid}`)**: Existing student tries `update({ role: "faculty" })` -> `PERMISSION_DENIED`.
3. **Shadow Ghost Field (`applications/{id}`)**: Applicant sends `{ ..., isApprovedByPrincipal: true }` -> `PERMISSION_DENIED` (`hasOnly` check).
4. **Unverified Email Spoofing (`notices/{id}`)**: User with `email: "hnsonare12@gmail.com"` and `email_verified: false` tries to create a notice -> `PERMISSION_DENIED`.
5. **Identity Spoofing (`inquiries/{id}`)**: Attacker sets `ownerUid: "victim_uid"` while authenticated as `"attacker_uid"` -> `PERMISSION_DENIED`.
6. **Status Shortcutting (`applications/{id}`)**: Applicant creates an application with `status: "Admitted"` -> `PERMISSION_DENIED`.
7. **PII Cross-Tenant Read (`applications/{id}`)**: Student A attempts `get` or unfiltered `list` on Student B's application -> `PERMISSION_DENIED`.
8. **Orphaned Event RSVP (`events/fake-event-999/rsvps/{uid}`)**: Student attempts RSVP on non-existent event ID -> `PERMISSION_DENIED` (Master Gate `exists()`).
9. **Resource Poisoning / Oversized ID (`applications/{200-char-invalid-id}`)**: Attacker uses invalid characters or >128 char doc ID -> `PERMISSION_DENIED` (`isValidId`).
10. **Value Type Poisoning (`applications/{id}`)**: Attacker sets `hscPercentage: "100"` (string instead of number) or `hscPercentage: 150` -> `PERMISSION_DENIED`.
11. **Terminal State Tampering (`inquiries/{id}`)**: Student attempts to edit inquiry `message` after admin set `status: "Resolved"` -> `PERMISSION_DENIED`.
12. **Client Timestamp Forgery (`notices/{id}`)**: Client passes a backdated `createdAt` timestamp instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
