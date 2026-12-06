# K.Z.S. Science College — Java Spring Boot 3 + MySQL 8 Backend

Standalone Java 21 / Spring Boot 3.4 + Spring Data JPA + Spring Security + MySQL 8 backend API matching the interactive Student & Admin Dashboard data model.

> **Runtime Note**: The live AI Studio preview environment executes Node.js and uses Firebase Firestore + Google Auth for live database persistence (due to Cloud SQL quota limits and container runtime constraints). Deploy this `backend-java/` module on any JVM + MySQL 8 host when running the Java/MySQL stack.

## Prerequisites
- Java 21 (JDK 21+)
- Maven 3.9+
- MySQL 8.0+

## Database Setup
1. Initialize schema in MySQL:
   ```bash
   mysql -u root -p < src/main/resources/schema.sql
   ```
2. Export environment variables (never hardcode credentials):
   ```bash
   export MYSQL_HOST=localhost
   export MYSQL_PORT=3306
   export MYSQL_DATABASE=kzss_college
   export MYSQL_USER=kzss_app
   export MYSQL_PASSWORD="YOUR_SECURE_PASSWORD"
   export ALLOWED_ORIGINS="http://localhost:3000"
   ```
3. Run the Spring Boot API server:
   ```bash
   mvn spring-boot:run
   ```

## Implemented Endpoints
- `GET /api/notices` — Public official college circulars (category filterable)
- `POST /api/admin/notices`, `DELETE /api/admin/notices/{id}` — Admin circular management
- `GET /api/admissions/my`, `POST /api/admissions` — Applicant pre-registration & tracking
- `GET /api/admin/admissions`, `PATCH /api/admin/admissions/{id}`, `DELETE /api/admin/admissions/{id}` — Admissions screening
- `GET /api/inquiries/my`, `POST /api/inquiries`, `GET /api/admin/inquiries`, `PATCH /api/admin/inquiries/{id}` — Student helpdesk tickets
- `GET /api/student-records/my`, `GET /api/student-records/{prn}`, `GET /api/admin/student-records`, `PUT /api/admin/student-records` — PRN academic & fee records
