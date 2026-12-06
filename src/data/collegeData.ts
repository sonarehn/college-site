import type {
  AdmissionProgramItem,
  CampusEventItem,
  DepartmentItem,
  HomeProgramItem,
  NoticeItem,
  QualityReportItem,
} from '../types/college';

export const COLLEGE_IMAGES = {
  crest: '/src/assets/images/kzss_official_logo.jpg',
  hero: '/src/assets/images/kzss_campus_building_1796568098371.jpg',
  stadium: '/src/assets/images/kzss_indoor_stadium_1796568098361.jpg',
} as const;

export const INSTITUTION_INFO = {
  name: 'K.Z.S. Science College',
  shortName: 'KZSS College',
  society: "Dr. Bhabha Vidnyan Lokshikshan Sanstha's",
  subtitle: 'Bramhani – Kalmeshwar · Est. 1992',
  affiliation: 'R.T.M. Nagpur University',
  accreditation: "NAAC Accredited 'A+'",
  helpline: '07118-271167 / 9823745562',
  admissionsHelpline: '+91 22 2840 1920',
  email: 'info@kzsscollege.edu.in',
  address: 'Bramhani – Kalmeshwar, Dist. Nagpur, Maharashtra 441501',
  domain: 'kzsscollege.edu.in',
};

export const HOME_PROGRAMS: HomeProgramItem[] = [
  {
    id: 'ug-sci',
    level: 'ug',
    meta: 'B.Sc. · 3 / 4 Years NEP',
    seats: '240 Seats',
    title: 'Faculty of Science & Biotechnology',
    description:
      'Specializations in Physics, Chemistry, Microbiology, and Biotechnology with dedicated research lab hours.',
    ctaLabel: 'View Eligibility & Syllabus →',
    streamForApply: 'science',
    targetProgramName: 'Bachelor of Science in Biotechnology',
  },
  {
    id: 'ug-cs',
    level: 'ug',
    meta: 'BCA · B.Sc. CS · 3 Years',
    seats: '180 Seats',
    title: 'School of Computer Applications',
    description:
      'Full-stack software engineering, cloud fundamentals, data structures, and final-year industry capstone internships.',
    ctaLabel: 'View Eligibility & Syllabus →',
    streamForApply: 'science',
    targetProgramName: 'Bachelor of Science in Computer Science',
  },
  {
    id: 'ug-comm',
    level: 'ug',
    meta: 'B.Com. · BAF · 3 / 4 Years',
    seats: '360 Seats',
    title: 'Faculty of Commerce & Finance',
    description:
      'Financial accounting, corporate taxation, banking, and CA/CS foundation alignment with practitioner seminars.',
    ctaLabel: 'View Eligibility & Syllabus →',
    streamForApply: 'commerce',
    targetProgramName: 'Bachelor of Commerce (Accountancy)',
  },
  {
    id: 'ug-arts',
    level: 'ug',
    meta: 'B.A. Honours · 3 / 4 Years',
    seats: '240 Seats',
    title: 'Faculty of Arts & Humanities',
    description:
      'Economics, Psychology, English Literature, and Political Science with seminar-based critical writing.',
    ctaLabel: 'View Eligibility & Syllabus →',
    streamForApply: 'arts',
    targetProgramName: 'B.A. in Economics, Psychology & English',
  },
  {
    id: 'pg-msc',
    level: 'pg',
    meta: 'M.Sc. · 2 Years',
    seats: '60 Seats',
    title: 'M.Sc. Computer Science & Organic Chemistry',
    description:
      'Advanced research dissertation, machine learning electives, and analytical instrumentation labs.',
    ctaLabel: 'View PG Entrance Dates →',
    streamForApply: 'science',
    targetProgramName: 'M.Sc. Computer Science & Organic Chemistry',
  },
  {
    id: 'pg-mcom',
    level: 'pg',
    meta: 'M.Com. · M.A. · 2 Years',
    seats: '80 Seats',
    title: 'M.Com. Accountancy & M.A. Economics',
    description:
      'Quantitative econometrics, corporate finance, and policy research fellowships.',
    ctaLabel: 'View PG Entrance Dates →',
    streamForApply: 'commerce',
    targetProgramName: 'M.Com. Accountancy & M.A. Economics',
  },
  {
    id: 'cert-tally',
    level: 'cert',
    meta: '6 Months · Evening Batch',
    seats: '40 Seats',
    title: 'Certificate in TallyPrime, GST & Financial Modeling',
    description:
      'Practical compliance workflows and spreadsheet modeling open to all degree students.',
    ctaLabel: 'Enroll for July Cohort →',
    streamForApply: 'commerce',
    targetProgramName: 'Certificate in TallyPrime, GST & Financial Modeling',
  },
  {
    id: 'cert-data',
    level: 'cert',
    meta: '1 Year · UGC NSQF',
    seats: '40 Seats',
    title: 'Diploma in Applied Data Analytics',
    description:
      'Python, SQL, and visualization projects mentored by industry alumni.',
    ctaLabel: 'Enroll for July Cohort →',
    streamForApply: 'science',
    targetProgramName: 'Diploma in Applied Data Analytics',
  },
];

export const ADMISSION_PROGRAMS: AdmissionProgramItem[] = [
  {
    id: 'adm-bsc-cs',
    stream: 'science',
    meta: 'B.Sc. Computer Science · 3/4 Yrs',
    seats: '120 Seats',
    title: 'Bachelor of Science in Computer Science',
    eligibility: '10+2 Science with Mathematics (min. 45% aggregate). Annual Fee: ₹34,500.',
    annualFee: '₹34,500',
    cutoff2025: '78.4%',
    highlights: [
      'NEP 2020 Honours & Research track with 160 credits over 4 years',
      'Core tracks in Data Structures, DBMS, Python, Cloud & Operating Systems',
      'Compulsory 6-week industry internship in Semester VI',
    ],
  },
  {
    id: 'adm-bsc-bio',
    stream: 'science',
    meta: 'B.Sc. Biotechnology · 3/4 Yrs',
    seats: '60 Seats',
    title: 'Bachelor of Science in Biotechnology',
    eligibility: '10+2 Science with Biology & Chemistry. Annual Fee: ₹32,000.',
    annualFee: '₹32,000',
    cutoff2025: '74.0%',
    highlights: [
      'Molecular biology, microbiology, and genetic engineering practical modules',
      'Dedicated laminar air-flow, PCR, and UV-Vis spectrophotometry labs',
      'Collaborative summer research projects with regional bio-institutes',
    ],
  },
  {
    id: 'adm-bcom-acc',
    stream: 'commerce',
    meta: 'B.Com. Aided · 3/4 Yrs',
    seats: '240 Seats',
    title: 'Bachelor of Commerce (Accountancy)',
    eligibility: '10+2 Commerce or equivalent (min. 45%). Annual Fee: ₹8,400.',
    annualFee: '₹8,400',
    cutoff2025: '72.5%',
    highlights: [
      'Government-aided core degree aligned with R.T.M. Nagpur University NEP syllabus',
      'Financial Accounting, Auditing, Costing & Business Law foundations',
      'Integrated TallyPrime and GST compliance laboratory sessions',
    ],
  },
  {
    id: 'adm-baf',
    stream: 'commerce',
    meta: 'BAF · 3/4 Yrs',
    seats: '120 Seats',
    title: 'B.Com. in Accounting & Finance',
    eligibility: '10+2 in any stream (min. 50% aggregate). Annual Fee: ₹24,800.',
    annualFee: '₹24,800',
    cutoff2025: '81.2%',
    highlights: [
      'Specialized curriculum for CA, CS, CMA, and CFA aspirants',
      'Direct & Indirect Taxation, Equity Markets, and Corporate Valuation',
      'Weekly practitioner workshops and financial modeling bootcamps',
    ],
  },
  {
    id: 'adm-ba',
    stream: 'arts',
    meta: 'B.A. Honours · 3/4 Yrs',
    seats: '240 Seats',
    title: 'B.A. in Economics, Psychology & English',
    eligibility: '10+2 in any stream. Annual Fee: ₹7,600 (Aided).',
    annualFee: '₹7,600',
    cutoff2025: '68.0%',
    highlights: [
      'Major/Minor subject combinations under NEP 2020 multidisciplinary framework',
      'Experimental Psychology lab and quantitative Economics research seminars',
      'Competitive examination cell guidance for UPSC, MPSC, and banking',
    ],
  },
];

export const ADMISSION_TIMELINE = [
  {
    step: 'Step 1 · 10–17 Jun',
    title: 'Online Pre-Registration',
    description: 'Complete university enrollment and K.Z.S. Science College preference form.',
  },
  {
    step: 'Step 2 · 18 Jun 2026',
    title: 'Merit List Publication',
    description: 'First merit cut-offs published at 5:00 PM on the college portal.',
  },
  {
    step: 'Step 3 · 19–24 Jun',
    title: 'Document Verification',
    description: 'In-person verification of HSC marksheets and category certificates.',
  },
  {
    step: 'Step 4 · By 30 Jun',
    title: 'Fee Payment & Seat Lock',
    description: 'Pay annual tuition online via UPI/NetBanking to confirm admission.',
  },
];

export const COUNSELING_DOCUMENTS = [
  'Original Class XII (HSC) Marksheet',
  'School Leaving / Transfer Certificate',
  'University Pre-Registration Form',
  'Caste / EWS / Income Certificate',
  'Aadhaar Card & 2 Passport Photos',
  'Migration Certificate (Other Boards)',
];

export const NOTICES: NoticeItem[] = [
  {
    id: 'notice-adm-14',
    dateBadge: '18 JUN',
    fullDate: '18 June 2026',
    category: 'Admissions',
    refCode: 'REF: ADM/2026/14',
    fileSize: '420 KB PDF',
    title: 'First Year UG Merit List I & Document Verification Schedule',
    issuedBy: 'Admissions Committee · Office of the Principal',
    summary:
      'Provisional First Merit List for FY B.Sc. (Computer Science, Biotechnology, Plain Science), FY B.Com., BAF, and FY B.A. for Academic Year 2026–27 has been released. Selected candidates must report for physical document verification between 19 June and 24 June 2026 (10:30 AM – 3:30 PM) at Hall No. 104.',
    actionItems: [
      'Carry original HSC marksheet, Transfer Certificate, and 2 self-attested photocopies.',
      'Reserved category and EWS applicants must present valid Caste Validity / Non-Creamy Layer certificates.',
      'Fee payment link activates immediately after counter verification and closes on 30 June 2026 at 5:00 PM.',
    ],
  },
  {
    id: 'notice-exm-08',
    dateBadge: '15 JUN',
    fullDate: '15 June 2026',
    category: 'Examinations',
    refCode: 'REF: EXM/2026/08',
    fileSize: '310 KB PDF',
    title: 'Revised Semester IV & VI ATKT Practical Timetable (Summer 2026)',
    issuedBy: 'Controller of Examinations · Examination Cell',
    summary:
      'In accordance with R.T.M. Nagpur University Summer 2026 guidelines, the practical examination schedule for Semester IV and Semester VI ATKT candidates in Physics, Chemistry, Zoology, and Computer Science has been revised.',
    actionItems: [
      'Report to the respective departmental laboratory 30 minutes prior to the batch slot.',
      'Bring certified laboratory journals and signed University Hall Ticket.',
      'Batch allotment lists are displayed on departmental noticeboards and Student Portal.',
    ],
  },
  {
    id: 'notice-sch-03',
    dateBadge: '11 JUN',
    fullDate: '11 June 2026',
    category: 'Scholarships',
    refCode: 'REF: SCH/2026/03',
    fileSize: '185 KB PDF',
    title: 'State Post-Matric & EBC Fee Concession Portal Renewal Notice',
    issuedBy: 'Scholarship & Student Aid Desk',
    summary:
      'All continuing Second Year and Third Year students eligible for MahaDBT Post-Matric Scholarships (SC/ST/OBC/VJNT/SBC) and Rajarshi Chhatrapati Shahu Maharaj EBC Fee Concession must submit their renewal forms before 15 July 2026.',
    actionItems: [
      'Update previous semester marksheet and bank Aadhaar-seeding status on MahaDBT.',
      'Submit printed application copy with fee receipt at Counter 3 (Administrative Block).',
      'Students facing biometric verification issues may contact the Scholarship Desk on Tuesdays and Thursdays.',
    ],
  },
  {
    id: 'notice-plc-19',
    dateBadge: '06 JUN',
    fullDate: '06 June 2026',
    category: 'Placements',
    refCode: 'REF: PLC/2026/19',
    fileSize: '260 KB PDF',
    title: 'Campus Recruitment Drive: Junior Analysts & Software Trainees',
    issuedBy: 'Training & Placement Cell',
    summary:
      'Final-year B.Sc. (CS/IT), BCA, M.Sc. (CS), and BAF graduating students (2026 batch) with minimum 60% aggregate are invited to register for the pooled campus recruitment drive scheduled in July 2026.',
    actionItems: [
      'Roles offered: Junior Data Analyst, Software Trainee, and Audit Associate.',
      'Pre-placement aptitude workshop will be conducted on 26 June 2026 at the Seminar Hall.',
      'Carry 2 copies of updated CV and college ID card on the interview day.',
    ],
  },
];

export const CAMPUS_EVENTS: CampusEventItem[] = [
  {
    id: 'evt-orientation',
    dateBadge: '02 JUL',
    dateTime: '02 JUL 2026 · 10:00 AM',
    title: 'First Year Orientation Day',
    venue: 'Main Auditorium · Mandatory for newly admitted UG students.',
    details: 'Principal address, NEP 2020 credit structure briefing, library card issuance, and departmental walkthrough.',
  },
  {
    id: 'evt-symposium',
    dateBadge: '19 JUL',
    dateTime: '19 JUL 2026 · 09:30 AM',
    title: 'Inter-Collegiate Science Symposium',
    venue: 'Science Block · Poster & prototype submissions open.',
    details: 'Annual R.T.M. Nagpur University regional science exhibition featuring working physics models and biotech posters.',
  },
  {
    id: 'evt-nss-camp',
    dateBadge: '08 AUG',
    dateTime: '08 AUG 2026 · 11:00 AM',
    title: 'NSS Annual Blood Donation Camp',
    venue: 'Gymkhana Hall · Organized with District Civil Hospital.',
    details: 'Organized by the National Service Scheme (NSS) unit with medical screening and donor certificates.',
  },
];

export const DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'dept-physics',
    icon: 'science',
    title: 'Department of Physics',
    shortDescription: 'Optics, electronics, and solid-state physics laboratories with university research projects.',
    hod: 'Dr. S. R. Deshmukh',
    established: '1992',
    programsSupported: 'B.Sc. Physics · NEP Major/Minor',
    facilities: [
      'Dedicated Dark Room for Optics & Laser Interferometry',
      'Digital Electronics & Microprocessor 8085/8086 Lab',
      'Thin-Film & Material Characterization Research Corner',
    ],
  },
  {
    id: 'dept-chemistry',
    icon: 'biotech',
    title: 'Department of Chemistry',
    shortDescription: 'Organic, inorganic, and analytical chemistry labs supporting UG and research scholars.',
    hod: 'Dr. V. M. Patwardhan',
    established: '1992',
    programsSupported: 'B.Sc. & M.Sc. Organic Chemistry',
    facilities: [
      'UV-Visible Spectrophotometer & Flame Photometry Suite',
      'Fume-hood equipped Organic Synthesis Laboratory',
      'Soil & Water Quality Testing Extension Unit for Kalmeshwar farmers',
    ],
  },
  {
    id: 'dept-zoology',
    icon: 'genetics',
    title: 'Department of Zoology',
    shortDescription: 'Biodiversity studies, specimen museum, and field ecology surveys across Kalmeshwar.',
    hod: 'Prof. N. K. Bhoyar',
    established: '1994',
    programsSupported: 'B.Sc. Life Sciences & Biotechnology',
    facilities: [
      'Preserved Zoological Specimen Museum (350+ cataloged specimens)',
      'Binocular Compound Microscopy & Cytogenetics Bench',
      'Annual Avian & Wetland Biodiversity Documentation',
    ],
  },
  {
    id: 'dept-cs',
    icon: 'computer',
    title: 'Computer Science & Maths',
    shortDescription: 'Programming, data structures, and applied mathematics computing labs.',
    hod: 'Prof. R. A. Joshi',
    established: '2001',
    programsSupported: 'B.Sc. CS · BCA · M.Sc. CS',
    facilities: [
      '90-workstation High-Speed Linux & Windows Computing Lab',
      'Dedicated Campus Fiber Backbone & IEEE Digital Access',
      'Applied Mathematics & Statistical Modeling Tutorial Room',
    ],
  },
  {
    id: 'dept-library',
    icon: 'menu_book',
    title: 'Central Library',
    shortDescription: 'Reference textbooks, scientific journals, e-resources, and quiet reading room.',
    hod: 'Shri P. G. Wankhede (Librarian)',
    established: '1992',
    programsSupported: 'All UG, PG & Research Faculties',
    facilities: [
      '28,400+ Printed Volumes & 42 Peer-Reviewed Science Journals',
      'INFLIBNET N-LIST E-Journal & E-Book Portal Access',
      '120-seat Silent Reading Hall with Book Bank Scheme',
    ],
  },
  {
    id: 'dept-nss',
    icon: 'volunteer_activism',
    title: 'NSS & Student Corner',
    shortDescription: 'Community service camps, Swayamprakatikaran, alumni network, and scholarship desk.',
    hod: 'Prof. M. D. Kale (NSS Program Officer)',
    established: '1995',
    programsSupported: '200 Active NSS Volunteers',
    facilities: [
      'Adopted Village Rural Science Literacy & Cleanliness Camps',
      'Swayamprakatikaran Cultural & Literary Forum',
      'Dedicated Alumni Network & MahaDBT Scholarship Helpdesk',
    ],
  },
];

export const QUALITY_REPORTS: Record<'iqac' | 'audit', QualityReportItem> = {
  iqac: {
    id: 'iqac',
    kicker: 'AQAR & SSR',
    title: 'Internal Quality Assurance Cell (IQAC)',
    description: 'Annual Quality Assurance Reports, academic calendars, and student satisfaction surveys.',
    coordinator: 'Dr. S. R. Deshmukh · IQAC Coordinator',
    cycle: 'NAAC Accreditation Cycle III · Grade A+',
    metrics: [
      { label: 'AQAR Submissions', value: '2019–2025 Verified' },
      { label: 'Student Satisfaction Index', value: '89.4%' },
      { label: 'Faculty Ph.D. Ratio', value: '68%' },
      { label: 'NEP 2020 Credit Adoption', value: '100% UG Streams' },
    ],
    highlights: [
      'Quarterly IQAC review meetings with external academic & industry peers.',
      'Annual Academic & Administrative Audit (AAA) published prior to June admissions.',
      'Mentor-Mentee ratio maintained at 1:22 across Science, Commerce, and Arts faculties.',
    ],
  },
  audit: {
    id: 'audit',
    kicker: 'Sustainability',
    title: 'Green & Energy Audit',
    description: 'Solar energy adoption, rainwater harvesting, and biodiversity conservation reports.',
    coordinator: 'Campus Sustainability & Green Audit Committee',
    cycle: 'Annual Environmental Audit 2025–26',
    metrics: [
      { label: 'Rooftop Solar Capacity', value: '45 kWp Grid-Tied' },
      { label: 'Daytime Energy Offset', value: '62%' },
      { label: 'Rainwater Percolation Pits', value: '6 Active Units' },
      { label: 'Cataloged Campus Flora', value: '410 Native Trees' },
    ],
    highlights: [
      '100% LED luminaire conversion across classrooms, Central Library, and Indoor Stadium.',
      'Organic leaf-litter vermicomposting pit supporting the Department of Botany garden.',
      'Zero single-use plastic campus policy monitored jointly with NSS volunteers.',
    ],
  },
};
