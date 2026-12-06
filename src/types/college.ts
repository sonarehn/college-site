export type PageRoute = 'home' | 'about' | 'admissions' | 'notices' | 'campus';

export type ProgramLevel = 'ug' | 'pg' | 'cert';

export type AdmissionStream = 'science' | 'commerce' | 'arts';

export type NoticeCategory = 'All' | 'Admissions' | 'Examinations' | 'Scholarships' | 'Placements';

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
}

export interface CampusEventItem {
  id: string;
  dateBadge: string;
  dateTime: string;
  title: string;
  venue: string;
  details: string;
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
