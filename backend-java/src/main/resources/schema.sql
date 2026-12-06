-- MySQL 8.0 Schema for K.Z.S. Science College Portal & Dashboard

CREATE DATABASE IF NOT EXISTS kzss_college
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kzss_college;

CREATE TABLE IF NOT EXISTS admission_applications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ref_number VARCHAR(32) NOT NULL UNIQUE,
  owner_email VARCHAR(160) NOT NULL,
  applicant_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  hsc_percentage DECIMAL(5,2) NOT NULL,
  program VARCHAR(140) NOT NULL,
  category ENUM('Open / General', 'OBC / SBC', 'SC / ST', 'EWS') NOT NULL,
  status ENUM('Pending', 'Verified', 'Shortlisted', 'Admitted', 'Rejected') NOT NULL DEFAULT 'Pending',
  remarks VARCHAR(400) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_app_owner (owner_email),
  INDEX idx_app_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS college_notices (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  ref_code VARCHAR(40) NOT NULL UNIQUE,
  date_badge VARCHAR(16) NOT NULL,
  full_date VARCHAR(40) NOT NULL,
  category ENUM('Admissions', 'Examinations', 'Scholarships', 'Placements') NOT NULL,
  file_size VARCHAR(24) NOT NULL DEFAULT '240 KB PDF',
  title VARCHAR(180) NOT NULL,
  issued_by VARCHAR(120) NOT NULL,
  summary TEXT NOT NULL,
  action_items_text TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_notice_category (category)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS campus_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  date_badge VARCHAR(16) NOT NULL,
  date_time VARCHAR(60) NOT NULL,
  title VARCHAR(140) NOT NULL,
  venue VARCHAR(180) NOT NULL,
  details VARCHAR(600) NOT NULL,
  capacity INT NOT NULL DEFAULT 200,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_rsvps (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT NOT NULL,
  attendee_email VARCHAR(160) NOT NULL,
  attendee_name VARCHAR(100) NOT NULL,
  status ENUM('Registered', 'Cancelled') NOT NULL DEFAULT 'Registered',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_event_attendee (event_id, attendee_email),
  CONSTRAINT fk_rsvp_event FOREIGN KEY (event_id) REFERENCES campus_events(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS student_inquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  sender_name VARCHAR(100) NOT NULL,
  sender_email VARCHAR(160) NOT NULL,
  department ENUM('Admissions', 'Scholarships', 'Examinations', 'Computer Science', 'General') NOT NULL,
  subject VARCHAR(140) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  status ENUM('Open', 'In Review', 'Resolved') NOT NULL DEFAULT 'Open',
  admin_reply VARCHAR(600) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_inq_sender (sender_email),
  INDEX idx_inq_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS student_records (
  prn VARCHAR(32) PRIMARY KEY,
  owner_email VARCHAR(160) NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  program VARCHAR(140) NOT NULL,
  semester VARCHAR(40) NOT NULL,
  attendance_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  nep_credits_earned INT NOT NULL DEFAULT 0,
  nep_credits_total INT NOT NULL DEFAULT 22,
  fee_status ENUM('Paid', 'Pending', 'Scholarship Waiver') NOT NULL DEFAULT 'Paid',
  receipt_number VARCHAR(40) NOT NULL DEFAULT '',
  library_status ENUM('Active', 'Renewal Due', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_rec_email (owner_email)
) ENGINE=InnoDB;
