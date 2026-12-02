export type Role = 'student' | 'incharge' | 'hod' | 'admin';

export type RequestType = 'OD' | 'LEAVE';

export type ODCategory = 'Interview' | 'Internship' | 'Workshop' | 'Symposium' | 'Hackathon' | 'Paper Presentation' | 'Sports' | 'Cultural';

export type LeaveCategory = 'Casual Leave' | 'Medical Leave' | 'Personal Emergency' | 'On-Duty Compensation';

export type RequestStatus = 'pending_incharge' | 'pending_hod' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  identifier: string; // Register No or Staff ID
  department: string;
  section?: string;
  year?: number;
  batch?: string;
  mustChangePassword?: boolean;
  avatar?: string;
  designation?: string;
  password?: string;
  invitationDispatched?: boolean;
  lastInvitedAt?: string;
}

export interface StudentProfile extends User {
  attendancePercentage: number;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  odDays: number;
  leaveBalance: {
    casual: number; // e.g. 6 allotted, 2 used
    medical: number; // e.g. 5 allotted, 0 used
  };
  mentorName?: string;
}

export interface AIAnalysis {
  category: ODCategory | LeaveCategory;
  urgency: 'Normal' | 'High' | 'Critical';
  ocrDetectedText?: string;
  extractedDetails?: {
    organization?: string;
    eventDates?: string;
    purpose?: string;
  };
  anomalies: string[]; // e.g., "Repeated Monday/Friday pattern detected", "Attendance currently at 74% (Shortage risk)"
  shortageRisk: boolean;
  predictedAttendanceAfterApproval?: number;
}

export interface ApprovalHistory {
  stage: 'Class Incharge' | 'HOD' | 'Admin';
  approverName: string;
  decision: 'approved' | 'rejected' | 'forwarded';
  remarks: string;
  timestamp: string;
}

export interface ApprovalRequest {
  id: string;
  referenceNumber: string; // e.g., SCT/MCA/2026/OD-1042
  studentId: string;
  studentName: string;
  registerNumber: string;
  department: string;
  section: string;
  year: number;
  type: RequestType;
  category: string;
  organization?: string; // For OD
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  letterFileName?: string;
  letterFileUrl?: string;
  status: RequestStatus;
  currentApprover: 'incharge' | 'hod' | 'completed';
  appliedAt: string;
  aiAnalysis: AIAnalysis;
  history: ApprovalHistory[];
  officialRemarks?: string;
  decisionMessage?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  requestId?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  registerNumber: string;
  section: string;
  date: string;
  status: 'P' | 'A' | 'OD' | 'L'; // Present, Absent, OD, Leave
  period1: 'P' | 'A' | 'OD' | 'L';
  period2: 'P' | 'A' | 'OD' | 'L';
  period3: 'P' | 'A' | 'OD' | 'L';
  period4: 'P' | 'A' | 'OD' | 'L';
  period5: 'P' | 'A' | 'OD' | 'L';
}

export interface DepartmentInfo {
  id: string;
  code: string;
  name: string;
  hodId: string;
  hodName: string;
  totalStudents: number;
  totalSections: number;
  hodEmail?: string;
  hodPhone?: string;
  hodDesignation?: string;
  hodStaffId?: string;
  officeLocation?: string;
}

export interface SectionInfo {
  id: string;
  name: string; // e.g., MCA-A
  year: number;
  departmentId: string;
  inchargeId: string;
  inchargeName: string;
  studentCount: number;
}

export interface CollegeConfig {
  collegeName: string;
  institutionSubtitle: string;
  departmentName: string;
  hodName: string;
  hodDesignation: string;
  inchargeName: string;
  inchargeDesignation: string;
  adminName: string;
  adminDesignation: string;
  studentName: string;
  studentRegisterNo: string;
  sectionName: string;
}

export interface StaffInvitationRecord {
  id: string;
  userId: string;
  staffId: string; // Identifier e.g. STAFF-MCA-01
  staffName: string;
  email: string;
  phone?: string;
  department: string;
  role: Role;
  section?: string;
  temporaryPassword: string;
  emailSent: boolean;
  emailSubject: string;
  emailContentHtml: string;
  smsSent: boolean;
  smsContent: string;
  dispatchedAt: string;
  status: 'Delivered' | 'Pending';
}

