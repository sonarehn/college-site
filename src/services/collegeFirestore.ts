import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AdmissionApplication,
  ApplicationStatus,
  CampusEventItem,
  EventRsvp,
  FeeStatus,
  InquiryDepartment,
  InquiryStatus,
  LibraryStatus,
  NoticeItem,
  StudentInquiry,
  StudentRecord,
} from '../types/college';

const VALID_CATEGORIES = ['Open / General', 'OBC / SBC', 'SC / ST', 'EWS'] as const;
const VALID_NOTICE_CATEGORIES = ['Admissions', 'Examinations', 'Scholarships', 'Placements'] as const;
const VALID_INQUIRY_DEPTS: InquiryDepartment[] = [
  'Admissions',
  'Scholarships',
  'Examinations',
  'Computer Science',
  'General',
];

function sanitizeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function clampString(val: string, min: number, max: number, label: string): string {
  const trimmed = val.trim();
  if (trimmed.length < min) {
    throw new Error(`${label} must be at least ${min} characters.`);
  }
  return trimmed.slice(0, max);
}

// ============================================================================
// Public Notices & Campus Events
// ============================================================================

export function subscribePublicNotices(
  onData: (notices: NoticeItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'notices';
  const q = query(collection(db, path), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: NoticeItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorUid: String(data.authorUid ?? ''),
          dateBadge: String(data.dateBadge ?? ''),
          fullDate: String(data.fullDate ?? ''),
          category: (data.category as NoticeItem['category']) ?? 'Admissions',
          refCode: String(data.refCode ?? ''),
          fileSize: String(data.fileSize ?? '240 KB PDF'),
          title: String(data.title ?? ''),
          issuedBy: String(data.issuedBy ?? ''),
          summary: String(data.summary ?? ''),
          actionItems: Array.isArray(data.actionItems)
            ? data.actionItems.map((x) => String(x)).slice(0, 8)
            : [],
          isLive: true,
          createdAtMs: toMillis(data.createdAt),
        };
      });
      items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createCollegeNotice(
  authorUid: string,
  input: {
    dateBadge: string;
    fullDate: string;
    category: NoticeItem['category'];
    refCode: string;
    fileSize: string;
    title: string;
    issuedBy: string;
    summary: string;
    actionItems: string[];
  }
): Promise<string> {
  const noticeId = sanitizeDocId('ntc');
  const path = `notices/${noticeId}`;
  if (!VALID_NOTICE_CATEGORIES.includes(input.category)) {
    throw new Error('Invalid notice category.');
  }
  const cleanActions = input.actionItems
    .map((s) => s.trim().slice(0, 300))
    .filter((s) => s.length > 0)
    .slice(0, 8);
  if (cleanActions.length === 0) {
    throw new Error('Include at least 1 action point for students.');
  }
  try {
    await setDoc(doc(db, 'notices', noticeId), {
      authorUid,
      dateBadge: clampString(input.dateBadge.toUpperCase(), 3, 16, 'Date badge'),
      fullDate: clampString(input.fullDate, 4, 40, 'Full date'),
      category: input.category,
      refCode: clampString(input.refCode.toUpperCase(), 5, 40, 'Reference code'),
      fileSize: clampString(input.fileSize || '240 KB PDF', 3, 24, 'File size'),
      title: clampString(input.title, 5, 180, 'Notice title'),
      issuedBy: clampString(input.issuedBy, 3, 120, 'Issued by'),
      summary: clampString(input.summary, 10, 1200, 'Notice summary'),
      actionItems: cleanActions,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return noticeId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCollegeNotice(noticeId: string): Promise<void> {
  const path = `notices/${noticeId}`;
  try {
    await deleteDoc(doc(db, 'notices', noticeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchPublicNoticesOnce(): Promise<NoticeItem[]> {
  const path = 'notices';
  try {
    const snapshot = await getDocs(query(collection(db, path), limit(30)));
    const items: NoticeItem[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: String(data.authorUid ?? ''),
        dateBadge: String(data.dateBadge ?? ''),
        fullDate: String(data.fullDate ?? ''),
        category: (data.category as NoticeItem['category']) ?? 'Admissions',
        refCode: String(data.refCode ?? ''),
        fileSize: String(data.fileSize ?? '240 KB PDF'),
        title: String(data.title ?? ''),
        issuedBy: String(data.issuedBy ?? ''),
        summary: String(data.summary ?? ''),
        actionItems: Array.isArray(data.actionItems)
          ? data.actionItems.map((x) => String(x)).slice(0, 8)
          : [],
        isLive: true,
        createdAtMs: toMillis(data.createdAt),
      };
    });
    items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublicEventsOnce(): Promise<CampusEventItem[]> {
  const path = 'events';
  try {
    const snapshot = await getDocs(query(collection(db, path), limit(25)));
    const items: CampusEventItem[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: String(data.authorUid ?? ''),
        dateBadge: String(data.dateBadge ?? ''),
        dateTime: String(data.dateTime ?? ''),
        title: String(data.title ?? ''),
        venue: String(data.venue ?? ''),
        details: String(data.details ?? ''),
        capacity: typeof data.capacity === 'number' ? data.capacity : 200,
        isLive: true,
        createdAtMs: toMillis(data.createdAt),
      };
    });
    items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export function subscribePublicEvents(
  onData: (events: CampusEventItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'events';
  const q = query(collection(db, path), limit(25));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CampusEventItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorUid: String(data.authorUid ?? ''),
          dateBadge: String(data.dateBadge ?? ''),
          dateTime: String(data.dateTime ?? ''),
          title: String(data.title ?? ''),
          venue: String(data.venue ?? ''),
          details: String(data.details ?? ''),
          capacity: typeof data.capacity === 'number' ? data.capacity : 200,
          isLive: true,
          createdAtMs: toMillis(data.createdAt),
        };
      });
      items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createCampusEvent(
  authorUid: string,
  input: {
    dateBadge: string;
    dateTime: string;
    title: string;
    venue: string;
    details: string;
    capacity: number;
  }
): Promise<string> {
  const eventId = sanitizeDocId('evt');
  const path = `events/${eventId}`;
  const capacity = Math.min(5000, Math.max(10, Math.round(Number(input.capacity) || 150)));
  try {
    await setDoc(doc(db, 'events', eventId), {
      authorUid,
      dateBadge: clampString(input.dateBadge.toUpperCase(), 3, 16, 'Date badge'),
      dateTime: clampString(input.dateTime, 5, 60, 'Date & time'),
      title: clampString(input.title, 3, 140, 'Event title'),
      venue: clampString(input.venue, 3, 180, 'Venue'),
      details: clampString(input.details, 5, 600, 'Details'),
      capacity,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return eventId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCampusEvent(eventId: string): Promise<void> {
  const path = `events/${eventId}`;
  try {
    await deleteDoc(doc(db, 'events', eventId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function upsertEventRsvp(
  eventId: string,
  uid: string,
  attendeeName: string,
  attendeeEmail: string,
  status: 'Registered' | 'Cancelled'
): Promise<void> {
  const path = `events/${eventId}/rsvps/${uid}`;
  const ref = doc(db, 'events', eventId, 'rsvps', uid);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        eventId,
        attendeeName: clampString(attendeeName, 2, 100, 'Name'),
        attendeeEmail: clampString(attendeeEmail, 3, 160, 'Email'),
        status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchUserEventRsvpStatus(
  eventId: string,
  uid: string
): Promise<EventRsvp | null> {
  const path = `events/${eventId}/rsvps/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'events', eventId, 'rsvps', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid),
      eventId: String(d.eventId),
      attendeeName: String(d.attendeeName),
      attendeeEmail: String(d.attendeeEmail),
      status: d.status === 'Cancelled' ? 'Cancelled' : 'Registered',
      createdAtMs: toMillis(d.createdAt),
      updatedAtMs: toMillis(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

// ============================================================================
// Admission Applications
// ============================================================================

export async function submitAdmissionApplication(
  ownerUid: string,
  input: {
    applicantName: string;
    email: string;
    phone: string;
    hscPercentage: number;
    program: string;
    category: AdmissionApplication['category'];
  }
): Promise<AdmissionApplication> {
  const appId = sanitizeDocId('app');
  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  const refNumber = `KZSS/2026/APP-${randomDigits}`;
  const path = `applications/${appId}`;

  const cleanPhone = clampString(input.phone, 10, 20, 'Mobile number');
  if (!/^\+?[0-9\s-]{10,20}$/.test(cleanPhone)) {
    throw new Error('Mobile number must contain 10 to 15 digits.');
  }
  const pct = Number(input.hscPercentage);
  if (Number.isNaN(pct) || pct < 35 || pct > 100) {
    throw new Error('Qualifying aggregate must be between 35% and 100%.');
  }
  if (!VALID_CATEGORIES.includes(input.category)) {
    throw new Error('Invalid admission category.');
  }

  const applicantName = clampString(input.applicantName, 2, 100, 'Applicant Name');
  const email = clampString(input.email, 3, 160, 'Email');
  const program = clampString(input.program, 3, 140, 'Program');

  try {
    await setDoc(doc(db, 'applications', appId), {
      ownerUid,
      refNumber,
      applicantName,
      email,
      phone: cleanPhone,
      hscPercentage: Number(pct.toFixed(2)),
      program,
      category: input.category,
      status: 'Pending',
      remarks: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: appId,
      ownerUid,
      refNumber,
      applicantName,
      email,
      phone: cleanPhone,
      hscPercentage: Number(pct.toFixed(2)),
      program,
      category: input.category,
      status: 'Pending',
      remarks: '',
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

function mapApplicationDoc(id: string, data: Record<string, unknown>): AdmissionApplication {
  return {
    id,
    ownerUid: String(data.ownerUid ?? ''),
    refNumber: String(data.refNumber ?? ''),
    applicantName: String(data.applicantName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    hscPercentage: Number(data.hscPercentage ?? 0),
    program: String(data.program ?? ''),
    category: (data.category as AdmissionApplication['category']) ?? 'Open / General',
    status: (data.status as ApplicationStatus) ?? 'Pending',
    remarks: String(data.remarks ?? ''),
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function subscribeApplications(
  ownerUid: string,
  isAdmin: boolean,
  onData: (apps: AdmissionApplication[]) => void
): Unsubscribe {
  const path = 'applications';
  const q = isAdmin
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('ownerUid', '==', ownerUid), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => mapApplicationDoc(d.id, d.data()));
      list.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus,
  remarks: string
): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await updateDoc(doc(db, 'applications', applicationId), {
      status,
      remarks: remarks.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteApplication(applicationId: string): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await deleteDoc(doc(db, 'applications', applicationId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ============================================================================
// Student & Applicant Helpdesk Inquiries
// ============================================================================

export async function submitStudentInquiry(
  ownerUid: string,
  input: {
    senderName: string;
    senderEmail: string;
    department: InquiryDepartment;
    subject: string;
    message: string;
  }
): Promise<string> {
  const inquiryId = sanitizeDocId('inq');
  const path = `inquiries/${inquiryId}`;
  if (!VALID_INQUIRY_DEPTS.includes(input.department)) {
    throw new Error('Invalid inquiry department.');
  }
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      ownerUid,
      senderName: clampString(input.senderName, 2, 100, 'Sender Name'),
      senderEmail: clampString(input.senderEmail, 3, 160, 'Email'),
      department: input.department,
      subject: clampString(input.subject, 4, 140, 'Subject'),
      message: clampString(input.message, 10, 1000, 'Message'),
      status: 'Open',
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeInquiries(
  ownerUid: string,
  isAdmin: boolean,
  onData: (items: StudentInquiry[]) => void
): Unsubscribe {
  const path = 'inquiries';
  const q = isAdmin
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('ownerUid', '==', ownerUid), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: StudentInquiry[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerUid: String(data.ownerUid ?? ''),
          senderName: String(data.senderName ?? ''),
          senderEmail: String(data.senderEmail ?? ''),
          department: (data.department as InquiryDepartment) ?? 'General',
          subject: String(data.subject ?? ''),
          message: String(data.message ?? ''),
          status: (data.status as InquiryStatus) ?? 'Open',
          adminReply: String(data.adminReply ?? ''),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      list.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function replyToInquiry(
  inquiryId: string,
  status: InquiryStatus,
  adminReply: string
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      adminReply: adminReply.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ============================================================================
// Student Academic Records (PRN, Fees, Attendance, Credits)
// ============================================================================

export async function upsertStudentRecord(
  adminUid: string,
  input: {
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
  }
): Promise<void> {
  const cleanPrn = clampString(input.prn.toUpperCase(), 5, 32, 'PRN').replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `studentRecords/${cleanPrn}`;
  const ref = doc(db, 'studentRecords', cleanPrn);

  const updatePayload = {
    ownerUid: clampString(input.ownerUid || adminUid, 1, 128, 'Owner UID'),
    ownerEmail: clampString(input.ownerEmail, 3, 160, 'Student Email'),
    studentName: clampString(input.studentName, 2, 100, 'Student Name'),
    program: clampString(input.program, 3, 140, 'Program'),
    semester: clampString(input.semester, 2, 40, 'Semester'),
    attendancePercent: Math.min(100, Math.max(0, Number(input.attendancePercent) || 0)),
    nepCreditsEarned: Math.min(200, Math.max(0, Number(input.nepCreditsEarned) || 0)),
    nepCreditsTotal: Math.min(200, Math.max(1, Number(input.nepCreditsTotal) || 22)),
    feeStatus: input.feeStatus,
    receiptNumber: input.receiptNumber.trim().slice(0, 40),
    libraryStatus: input.libraryStatus,
    updatedByUid: adminUid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, {
        prn: cleanPrn,
        ...updatePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeStudentRecords(
  uid: string,
  email: string,
  isAdmin: boolean,
  onData: (records: StudentRecord[]) => void
): Unsubscribe {
  const path = 'studentRecords';
  const q = isAdmin
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('ownerEmail', '==', email), limit(10));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: StudentRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          prn: String(data.prn ?? d.id),
          ownerUid: String(data.ownerUid ?? uid),
          ownerEmail: String(data.ownerEmail ?? email),
          studentName: String(data.studentName ?? ''),
          program: String(data.program ?? ''),
          semester: String(data.semester ?? ''),
          attendancePercent: Number(data.attendancePercent ?? 0),
          nepCreditsEarned: Number(data.nepCreditsEarned ?? 0),
          nepCreditsTotal: Number(data.nepCreditsTotal ?? 22),
          feeStatus: (data.feeStatus as FeeStatus) ?? 'Paid',
          receiptNumber: String(data.receiptNumber ?? ''),
          libraryStatus: (data.libraryStatus as LibraryStatus) ?? 'Active',
          updatedByUid: String(data.updatedByUid ?? ''),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function lookupStudentRecordByPrn(
  prn: string,
  _viewerUid: string
): Promise<StudentRecord | null> {
  const cleanPrn = prn.trim().toUpperCase().replace(/[^a-zA-Z0-9_-]/g, '');
  if (cleanPrn.length < 5) return null;
  const path = `studentRecords/${cleanPrn}`;
  try {
    const snap = await getDoc(doc(db, 'studentRecords', cleanPrn));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      prn: String(data.prn ?? snap.id),
      ownerUid: String(data.ownerUid ?? ''),
      ownerEmail: String(data.ownerEmail ?? ''),
      studentName: String(data.studentName ?? ''),
      program: String(data.program ?? ''),
      semester: String(data.semester ?? ''),
      attendancePercent: Number(data.attendancePercent ?? 0),
      nepCreditsEarned: Number(data.nepCreditsEarned ?? 0),
      nepCreditsTotal: Number(data.nepCreditsTotal ?? 22),
      feeStatus: (data.feeStatus as FeeStatus) ?? 'Paid',
      receiptNumber: String(data.receiptNumber ?? ''),
      libraryStatus: (data.libraryStatus as LibraryStatus) ?? 'Active',
      updatedByUid: String(data.updatedByUid ?? ''),
      createdAtMs: toMillis(data.createdAt),
      updatedAtMs: toMillis(data.updatedAt),
    };
  } catch {
    // Permission-denied or missing PRN when another user queries someone else's PRN
    return null;
  }
}

// ============================================================================
// Guarded One-Click Demo Seeder (<= 8 docs, explicit Admin action only)
// ============================================================================

export async function seedSampleCollegeRecords(
  adminUid: string,
  adminEmail: string,
  adminName: string
): Promise<number> {
  let created = 0;

  // Check if sample records already exist so repeated clicks are safe no-ops
  const existingApps = await getDocs(query(collection(db, 'applications'), limit(1)));
  if (existingApps.empty) {
    const sampleApps: {
      id: string;
      refNumber: string;
      applicantName: string;
      email: string;
      phone: string;
      hscPercentage: number;
      program: string;
      category: AdmissionApplication['category'];
    }[] = [
      {
        id: 'sample-app-1',
        refNumber: 'KZSS/2026/APP-10421',
        applicantName: 'Aarav Pravin Deshpande',
        email: 'aarav.deshpande@example.com',
        phone: '+91 98230 11204',
        hscPercentage: 86.4,
        program: 'Bachelor of Science in Computer Science',
        category: 'Open / General',
      },
      {
        id: 'sample-app-2',
        refNumber: 'KZSS/2026/APP-10422',
        applicantName: 'Sakshi Rajeshwar Patil',
        email: 'sakshi.patil@example.com',
        phone: '+91 97651 44019',
        hscPercentage: 81.8,
        program: 'Bachelor of Science in Biotechnology',
        category: 'OBC / SBC',
      },
      {
        id: 'sample-app-3',
        refNumber: 'KZSS/2026/APP-10423',
        applicantName: 'Rohan Gajanan Meshram',
        email: 'rohan.meshram@example.com',
        phone: '+91 94221 77810',
        hscPercentage: 77.2,
        program: 'B.Com. in Accounting & Finance',
        category: 'SC / ST',
      },
    ];

    for (const app of sampleApps) {
      await setDoc(doc(db, 'applications', app.id), {
        ownerUid: adminUid,
        refNumber: app.refNumber,
        applicantName: app.applicantName,
        email: app.email,
        phone: app.phone,
        hscPercentage: app.hscPercentage,
        program: app.program,
        category: app.category,
        status: 'Pending',
        remarks: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  }

  const existingInq = await getDocs(query(collection(db, 'inquiries'), limit(1)));
  if (existingInq.empty) {
    await setDoc(doc(db, 'inquiries', 'sample-inq-1'), {
      ownerUid: adminUid,
      senderName: adminName || 'Student Applicant',
      senderEmail: adminEmail,
      department: 'Admissions',
      subject: 'NEP 2020 Honours Minor Subject Selection',
      message: 'Requesting guidance on pairing Computer Science Major with Applied Mathematics Minor in Semester I.',
      status: 'Open',
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    created += 1;
  }

  const existingRec = await getDocs(query(collection(db, 'studentRecords'), limit(1)));
  if (existingRec.empty) {
    await setDoc(doc(db, 'studentRecords', 'RTMNU-2026-1042'), {
      prn: 'RTMNU-2026-1042',
      ownerUid: adminUid,
      ownerEmail: adminEmail,
      studentName: adminName || 'K.Z.S. Scholar',
      program: 'B.Sc. Computer Science',
      semester: 'Semester III',
      attendancePercent: 89.5,
      nepCreditsEarned: 44,
      nepCreditsTotal: 44,
      feeStatus: 'Paid',
      receiptNumber: 'KZSS-REC-2026-418',
      libraryStatus: 'Active',
      updatedByUid: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    created += 1;
  }

  return created;
}
