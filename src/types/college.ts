export type PageRoute = 'home' | 'about' | 'admissions' | 'notices' | 'campus' | 'dashboard';

export type ProgramLevel = 'ug' | 'pg' | 'cert';

export type AdmissionStream = 'science' | 'commerce' | 'arts';

export type NoticeCategory = 'All' | 'Admissions' | 'Examinations' | 'Scholarships' | 'Placements';

export type UserRole = 'student' | 'faculty' | 'admin';

export type ApplicationStatus = 'Pending' | 'Verified' | 'Shortlisted' | 'Admitted' | 'Rejected';

export type InquiryDepartment =
  | 'Admissions'
  | 'Scholarships'
  | 'Examinations'
  | 'Computer Science'
  | 'General';

export type InquiryStatus = 'Open' | 'In Review' | 'Resolved';

export type FeeStatus = 'Paid' | 'Pending' | 'Scholarship Waiver';

export type LibraryStatus = 'Active' | 'Renewal Due' | 'Inactive';

export interface HomeProgramItem {
  id: string;
  level: ProgramLevel;
  meta: string;
  seats?: string;
  title: string;
  description: string;
  ctaLabel: string;
  streamForApply: AdmissionStream;
  targetProgramName: string;
}

export interface AdmissionProgramItem {
  id: string;
  stream: AdmissionStream;
  meta: string;
  seats: string;
  title: string;
  eligibility: string;
  annualFee: string;
  cutoff2025: string;
  highlights: string[];
}

export interface NoticeItem {
  id: string;
  dateBadge: string;
  fullDate: string;
  category: Exclude<NoticeCategory, 'All'>;
  refCode: string;
  fileSize: string;
  title: string;
  issuedBy: string;
  summary: string;
  actionItems: string[];
  authorUid?: string;
  isLive?: boolean;
  createdAtMs?: number;
}

export interface CampusEventItem {
  id: string;
  dateBadge: string;
  dateTime: string;
  title: string;
  venue: string;
  details: string;
  capacity?: number;
  authorUid?: string;
  isLive?: boolean;
  createdAtMs?: number;
}

export interface DepartmentItem {
  id: string;
  icon: 'science' | 'biotech' | 'genetics' | 'computer' | 'menu_book' | 'volunteer_activism';
  title: string;
  shortDescription: string;
  hod: string;
  established: string;
  facilities: string[];
  programsSupported: string;
}

export interface QualityReportItem {
  id: 'iqac' | 'audit';
  kicker: string;
  title: string;
  description: string;
  coordinator: string;
  cycle: string;
  metrics: { label: string; value: string }[];
  highlights: string[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  prn?: string;
  program?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface AdmissionApplication {
  id: string;
  ownerUid: string;
  refNumber: string;
  applicantName: string;
  email: string;
  phone: string;
  hscPercentage: number;
  program: string;
  category: 'Open / General' | 'OBC / SBC' | 'SC / ST' | 'EWS';
  status: ApplicationStatus;
  remarks: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface StudentInquiry {
  id: string;
  ownerUid: string;
  senderName: string;
  senderEmail: string;
  department: InquiryDepartment;
  subject: string;
  message: string;
  status: InquiryStatus;
  adminReply: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface StudentRecord {
  prn: string;
  ownerUid: string;
  ownerEmail: string;
  studentName: string;
  program: string;
  semester: string;
  attendancePercent: number;
  nepCreditsEarned: number;
  nepCreditsTotal: number;
  feeStatus: FeeStatus;
  receiptNumber: string;
  libraryStatus: LibraryStatus;
  updatedByUid: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface EventRsvp {
  uid: string;
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  status: 'Registered' | 'Cancelled';
  createdAtMs?: number;
  updatedAtMs?: number;
}
