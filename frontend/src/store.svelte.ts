import type {
  User,
  StudentProfile,
  ApprovalRequest,
  NotificationItem,
  AttendanceRecord,
  DepartmentInfo,
  SectionInfo,
  Role,
  ODCategory,
  LeaveCategory,
  CollegeConfig,
  StaffInvitationRecord
} from './types';
import {
  INITIAL_USERS,
  INITIAL_STUDENT_PROFILES,
  INITIAL_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ATTENDANCE,
  INITIAL_DEPARTMENTS,
  INITIAL_SECTIONS,
  INITIAL_INVITATIONS
} from './mockData';

export const DEFAULT_CONFIG: CollegeConfig = {
  collegeName: 'Sona College of Technology',
  institutionSubtitle: '(An Autonomous Institution • Accredited by NAAC "A++" Grade • Affiliated to Anna University)',
  departmentName: 'Master of Computer Applications (MCA)',
  hodName: 'Dr. T. Padma',
  hodDesignation: 'Professor & Head, Department of MCA',
  inchargeName: 'Dr. N. Balakrishnan',
  inchargeDesignation: 'Associate Professor & Class Incharge',
  adminName: 'Academic Administrator (COE)',
  adminDesignation: 'Controller of Examinations',
  studentName: 'prakashraj A V',
  studentRegisterNo: '2503617862221063',
  sectionName: 'MCA-A'
};

// Helper: Ensure student name is cleanly separated from register numbers or parenthesis
export function cleanStudentName(rawName: string): string {
  if (!rawName) return '';
  return rawName
    .replace(/\s*\(\s*\d+\s*\)\s*/g, '')
    .replace(/\s*-\s*\d{6,}\s*/g, '')
    .replace(/\s+\d{6,}\s*/g, '')
    .trim();
}

class CampusFlowStore {
  // Navigation & Session
  activePage = $state<'landing' | 'login' | 'portal'>('landing');
  activeLoginRole = $state<'student' | 'incharge' | 'hod' | 'admin'>('student');
  isLoggedIn = $state<boolean>(false);

  // College & Staff Configuration (Easily edited by the user)
  config = $state<CollegeConfig>(DEFAULT_CONFIG);

  // Current session user
  currentUser = $state<User>(INITIAL_USERS[0]);

  // System states
  users = $state<User[]>(INITIAL_USERS);
  studentProfiles = $state<Record<string, StudentProfile>>(INITIAL_STUDENT_PROFILES);
  requests = $state<ApprovalRequest[]>(INITIAL_REQUESTS);
  notifications = $state<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  attendance = $state<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  departments = $state<DepartmentInfo[]>(INITIAL_DEPARTMENTS);
  sections = $state<SectionInfo[]>(INITIAL_SECTIONS);
  invitations = $state<StaffInvitationRecord[]>(INITIAL_INVITATIONS);

  // Active view / page modal states
  activeTab = $state<'dashboard' | 'my-applications' | 'apply-od' | 'apply-leave' | 'attendance' | 'admin-students' | 'admin-depts' | 'reports' | 'verify-pass'>('dashboard');
  showApplyODModal = $state(false);
  showApplyLeaveModal = $state(false);
  showPasswordChangeModal = $state(false);
  showNotificationsDrawer = $state(false);
  showConfigModal = $state(false);
  showProfileModal = $state(false);
  showInvitationModal = $state(false);
  showVerifyPassModal = $state(false);
  selectedStaffForInvitation = $state<User | null>(null);
  selectedRequestForReview = $state<ApprovalRequest | null>(null);
  selectedRequestForPass = $state<ApprovalRequest | null>(null);

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedConfig = localStorage.getItem('cf_config');
      const savedUser = localStorage.getItem('cf_user');
      const savedRequests = localStorage.getItem('cf_requests');
      const savedProfiles = localStorage.getItem('cf_profiles');

      // Purge any stale previous dummy cache if old names or dummy requests exist
      if (
        (savedConfig && savedConfig.includes('24MCA042')) ||
        (savedUser && (savedUser.includes('24MCA042') || savedUser.includes('user-stud-1'))) ||
        (savedRequests && (savedRequests.includes('req-od-001') || savedRequests.includes('OD-1042'))) ||
        (savedProfiles && (savedProfiles.includes('86.4') || savedProfiles.includes('user-stud-1')))
      ) {
        localStorage.clear();
      }

      const freshConfig = localStorage.getItem('cf_config');
      const freshUser = localStorage.getItem('cf_user');
      const freshLoggedIn = localStorage.getItem('cf_logged_in');
      const freshPage = localStorage.getItem('cf_page');
      const freshLoginRole = localStorage.getItem('cf_login_role');
      const freshRequests = localStorage.getItem('cf_requests');
      const freshNotifs = localStorage.getItem('cf_notifs');
      const freshProfiles = localStorage.getItem('cf_profiles');
      const freshUsers = localStorage.getItem('cf_users');
      const freshDepartments = localStorage.getItem('cf_departments');
      const freshSections = localStorage.getItem('cf_sections');
      const freshInvitations = localStorage.getItem('cf_invitations');
      const freshAttendance = localStorage.getItem('cf_attendance');

      if (freshConfig) {
        this.config = { ...DEFAULT_CONFIG, ...JSON.parse(freshConfig) };
        if (this.config.studentName) {
          this.config.studentName = cleanStudentName(this.config.studentName);
        }
      }
      if (freshDepartments) {
        const parsedDepts: DepartmentInfo[] = JSON.parse(freshDepartments);
        const existingCodes = new Set(parsedDepts.map(d => d.code));
        const missing = INITIAL_DEPARTMENTS.filter(d => !existingCodes.has(d.code));
        this.departments = [...parsedDepts, ...missing].map(d => {
          const initMatch = INITIAL_DEPARTMENTS.find(id => id.code === d.code);
          if (initMatch && (!d.hodName || d.hodName === 'Head of Department')) {
            return {
              ...d,
              hodName: initMatch.hodName,
              hodEmail: initMatch.hodEmail,
              hodPhone: initMatch.hodPhone,
              hodDesignation: initMatch.hodDesignation,
              hodStaffId: initMatch.hodStaffId,
              officeLocation: initMatch.officeLocation
            };
          }
          return d;
        });
      } else {
        this.departments = INITIAL_DEPARTMENTS;
      }
      if (freshSections) {
        this.sections = JSON.parse(freshSections);
      }
      if (freshUsers) {
        let parsedUsers: User[] = JSON.parse(freshUsers);
        // Exclude previous dummy student only
        parsedUsers = parsedUsers.filter(u => u.id !== 'user-stud-1');
        const existingIds = new Set(parsedUsers.map(u => u.identifier.toLowerCase()));
        const missingUsers = INITIAL_USERS.filter(u => !existingIds.has(u.identifier.toLowerCase()));
        this.users = [...parsedUsers, ...missingUsers];
        this.users.forEach(u => {
          if (u.role === 'student' && u.name) u.name = cleanStudentName(u.name);
          const initMatch = INITIAL_USERS.find(iu => iu.identifier.toLowerCase() === u.identifier.toLowerCase());
          if (initMatch) {
            if (!u.name || u.name === 'Class Incharge' || u.name === 'Head of Department') {
              u.name = initMatch.name;
            }
            if (initMatch.designation && !u.designation) u.designation = initMatch.designation;
            if (initMatch.phone && !u.phone) u.phone = initMatch.phone;
            if (initMatch.email && !u.email) u.email = initMatch.email;
          }
        });
      } else {
        this.users = INITIAL_USERS;
      }

      // Ensure the registered primary student (prakashraj A V, 2503617862221063) is always active
      const primaryRegNo = this.config.studentRegisterNo || '2503617862221063';
      let studUser = this.users.find(u => u.identifier === primaryRegNo || (u.role === 'student' && u.identifier === '2503617862221063'));
      if (!studUser) {
        studUser = {
          id: 'user-stud-prakash',
          name: cleanStudentName(this.config.studentName) || 'prakashraj A V',
          email: 'prakashraj.mca24@sonatech.ac.in',
          phone: '98401 23456',
          role: 'student',
          identifier: primaryRegNo,
          department: 'Master of Computer Applications',
          section: this.config.sectionName || 'MCA-A',
          year: 2,
          batch: '2024-2026',
          password: 'password',
          mustChangePassword: false
        };
        this.users.push(studUser);
      }
      if (!this.studentProfiles[studUser.id]) {
        this.studentProfiles[studUser.id] = {
          ...studUser,
          attendancePercentage: 100.0,
          totalWorkingDays: 78,
          presentDays: 78,
          absentDays: 0,
          odDays: 0,
          leaveBalance: { casual: 6, medical: 5 },
          mentorName: this.config.inchargeName || 'Dr. N. Balakrishnan'
        };
      }

      delete this.studentProfiles['user-stud-1'];
      this.requests = this.requests.filter(r => r.studentId !== 'user-stud-1');

      if (freshInvitations) {
        this.invitations = JSON.parse(freshInvitations);
      } else {
        this.invitations = INITIAL_INVITATIONS;
      }
      if (freshUser) {
        this.currentUser = JSON.parse(freshUser);
        if (this.currentUser.id === 'user-stud-1') {
          this.currentUser = INITIAL_USERS[0];
        } else if (this.currentUser.role === 'student' && this.currentUser.name) {
          this.currentUser.name = cleanStudentName(this.currentUser.name);
        }
      }
      if (freshLoggedIn) this.isLoggedIn = JSON.parse(freshLoggedIn);
      if (freshPage) this.activePage = JSON.parse(freshPage);
      if (freshLoginRole) {
        try {
          const parsedRole = JSON.parse(freshLoginRole);
          if (['student', 'incharge', 'hod', 'admin'].includes(parsedRole)) {
            this.activeLoginRole = parsedRole;
          }
        } catch {}
      }
      if (freshRequests !== null) {
        const parsedReqs: ApprovalRequest[] = JSON.parse(freshRequests);
        if (parsedReqs.length === 0 && !freshAttendance && this.users.some(u => u.role === 'student')) {
          this.requests = INITIAL_REQUESTS;
        } else {
          this.requests = parsedReqs;
        }
      } else {
        this.requests = INITIAL_REQUESTS;
      }
      if (freshNotifs !== null) {
        const parsedNotifs: NotificationItem[] = JSON.parse(freshNotifs);
        if (parsedNotifs.length === 0 && !freshAttendance && this.users.some(u => u.role === 'student')) {
          this.notifications = INITIAL_NOTIFICATIONS;
        } else {
          this.notifications = parsedNotifs;
        }
      } else {
        this.notifications = INITIAL_NOTIFICATIONS;
      }
      if (freshAttendance) {
        this.attendance = JSON.parse(freshAttendance);
      } else {
        this.attendance = INITIAL_ATTENDANCE;
      }
      if (freshProfiles) {
        this.studentProfiles = { ...INITIAL_STUDENT_PROFILES, ...JSON.parse(freshProfiles) };
      } else {
        this.studentProfiles = INITIAL_STUDENT_PROFILES;
      }

      this.applyConfigToUsers();
      this.persist();
    } catch (e) {
      console.warn('Could not load from localStorage, using initial mock data.', e);
    }
  }

  private persist() {
    try {
      localStorage.setItem('cf_config', JSON.stringify(this.config));
      localStorage.setItem('cf_user', JSON.stringify(this.currentUser));
      localStorage.setItem('cf_users', JSON.stringify(this.users));
      localStorage.setItem('cf_logged_in', JSON.stringify(this.isLoggedIn));
      localStorage.setItem('cf_page', JSON.stringify(this.activePage));
      localStorage.setItem('cf_login_role', JSON.stringify(this.activeLoginRole));
      localStorage.setItem('cf_requests', JSON.stringify(this.requests));
      localStorage.setItem('cf_notifs', JSON.stringify(this.notifications));
      localStorage.setItem('cf_profiles', JSON.stringify(this.studentProfiles));
      localStorage.setItem('cf_departments', JSON.stringify(this.departments));
      localStorage.setItem('cf_sections', JSON.stringify(this.sections));
      localStorage.setItem('cf_invitations', JSON.stringify(this.invitations));
      localStorage.setItem('cf_attendance', JSON.stringify(this.attendance));
    } catch (e) {
      console.warn('Could not persist to localStorage', e);
    }
  }

  // Update staff, HOD, and student names seamlessly
  updateCollegeConfig(newConfig: Partial<CollegeConfig>) {
    this.config = { ...this.config, ...newConfig };
    if (this.config.studentName) {
      this.config.studentName = cleanStudentName(this.config.studentName);
    }
    this.applyConfigToUsers();
    this.persist();
  }

  // Update student profile directly from header click (Name, Email, Phone, Avatar, Section)
  updateStudentProfile(data: { name: string; email: string; phone: string; avatar?: string; section?: string }) {
    const cleanName = cleanStudentName(data.name.trim());
    const cleanEmail = data.email.trim();
    const cleanPhone = data.phone.trim();
    const cleanSection = data.section ? data.section.trim() : '';
    const avatar = data.avatar;
    const targetId = this.currentUser.id;
    const isPrimaryStudent = targetId === 'user-stud-prakash' || this.currentUser.identifier === this.config.studentRegisterNo;

    if (isPrimaryStudent) {
      if (cleanName) this.config.studentName = cleanName;
      if (cleanSection) this.config.sectionName = cleanSection;
    }

    if (this.currentUser.role === 'student') {
      if (cleanName) this.currentUser.name = cleanName;
      if (cleanEmail) this.currentUser.email = cleanEmail;
      this.currentUser.phone = cleanPhone;
      if (cleanSection) this.currentUser.section = cleanSection;
      if (avatar !== undefined) this.currentUser.avatar = avatar;
    }

    const studentUser = this.users.find(u => u.id === targetId);
    if (studentUser) {
      if (cleanName) studentUser.name = cleanName;
      if (cleanEmail) studentUser.email = cleanEmail;
      studentUser.phone = cleanPhone;
      if (cleanSection) studentUser.section = cleanSection;
      if (avatar !== undefined) studentUser.avatar = avatar;
    }

    const prof = this.studentProfiles[targetId];
    if (prof) {
      if (cleanName) prof.name = cleanName;
      if (cleanEmail) prof.email = cleanEmail;
      prof.phone = cleanPhone;
      if (cleanSection) prof.section = cleanSection;
      if (avatar !== undefined) prof.avatar = avatar;
    }

    this.requests.forEach(r => {
      if (r.studentId === targetId) {
        if (cleanName) r.studentName = cleanName;
        if (cleanSection) r.section = cleanSection;
      }
    });

    this.attendance.forEach(a => {
      if (a.studentId === targetId) {
        if (cleanName) a.studentName = cleanName;
        if (cleanSection) a.section = cleanSection;
      }
    });

    this.persist();
  }

  // Register or update faculty / staff / HOD member with unique Staff ID & optional immediate invitation dispatch
  registerFacultyStaff(data: {
    name: string;
    email: string;
    phone: string;
    role: 'incharge' | 'hod';
    department: string;
    section?: string;
    designation: string;
    staffId: string;
    password?: string;
    sendEmail?: boolean;
    sendSms?: boolean;
    customNote?: string;
  }): { success: boolean; message: string; user: User; invitation?: StaffInvitationRecord } {
    const cleanStaffId = data.staffId.trim().toUpperCase();
    const cleanName = data.name.trim();
    const cleanEmail = data.email.trim();
    const cleanPhone = data.phone.trim();
    const cleanDesignation = data.designation.trim() || (data.role === 'hod' ? 'Professor & Head' : 'Assistant Professor & Class Incharge');
    const pwd = data.password && data.password.trim() ? data.password.trim() : 'Staff@123';

    // Match department by code or name
    const dept = this.departments.find(d => 
      d.code.toLowerCase() === data.department.toLowerCase() ||
      d.name.toLowerCase() === data.department.toLowerCase()
    );
    const deptName = dept ? dept.name : data.department;
    const deptCode = dept ? dept.code : data.department;

    const existingIdx = this.users.findIndex(u => u.identifier.toUpperCase() === cleanStaffId);
    let user: User;

    if (existingIdx >= 0) {
      this.users[existingIdx].name = cleanName;
      this.users[existingIdx].email = cleanEmail;
      this.users[existingIdx].phone = cleanPhone;
      this.users[existingIdx].role = data.role;
      this.users[existingIdx].department = deptName;
      this.users[existingIdx].section = data.section || (data.role === 'incharge' ? `${deptCode}-A` : 'All');
      this.users[existingIdx].designation = cleanDesignation;
      this.users[existingIdx].password = pwd;
      user = this.users[existingIdx];
    } else {
      user = {
        id: `user-faculty-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: data.role,
        identifier: cleanStaffId,
        department: deptName,
        section: data.section || (data.role === 'incharge' ? `${deptCode}-A` : 'All'),
        designation: cleanDesignation,
        password: pwd,
        mustChangePassword: false
      };
      this.users.unshift(user);
    }

    // If role is HOD, update department record
    if (dept && data.role === 'hod') {
      dept.hodId = user.id;
      dept.hodName = user.name;
      dept.hodEmail = user.email;
      dept.hodPhone = user.phone;
      dept.hodDesignation = user.designation;
      dept.hodStaffId = user.identifier;

      if (dept.code === 'MCA' || dept.name === this.config.departmentName) {
        this.config.hodName = user.name;
        this.config.hodDesignation = user.designation || '';
      }
    }

    // If role is incharge for MCA-A, sync config
    if (data.role === 'incharge') {
      if ((deptCode === 'MCA' || deptName === this.config.departmentName) && (data.section === 'MCA-A' || !data.section)) {
        this.config.inchargeName = user.name;
        this.config.inchargeDesignation = user.designation || '';
      }
    }

    let invitation: StaffInvitationRecord | undefined;
    if (data.sendEmail || data.sendSms) {
      invitation = this.dispatchStaffInvitation({
        staff: user,
        temporaryPassword: pwd,
        sendEmail: data.sendEmail !== false,
        sendSms: data.sendSms !== false,
        customNote: data.customNote
      });
    }

    this.persist();
    return { success: true, message: `Staff ${user.name} (${user.identifier}) registered successfully.`, user, invitation };
  }

  // Dispatch official Email invitation & SMS mobile credentials to staff
  dispatchStaffInvitation(params: {
    staff: User;
    temporaryPassword?: string;
    sendEmail?: boolean;
    sendSms?: boolean;
    customNote?: string;
  }): StaffInvitationRecord {
    const pwd = params.temporaryPassword || params.staff.password || 'Staff@123';
    const sendEmail = params.sendEmail !== false;
    const sendSms = params.sendSms !== false;
    const hostUrl = typeof window !== 'undefined' ? `${window.location.origin}/#login` : 'http://localhost:5174/#login';

    const emailSubject = `Official Invitation: Access Sona College CampusFlow Faculty Portal - Login Credentials Inside`;
    
    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <!-- Sona College Institutional Header -->
        <div style="background: linear-gradient(135deg, #123022 0%, #1F4D36 100%); padding: 24px 28px; color: #ffffff; text-align: center; border-bottom: 4px solid #E0B94F;">
          <h1 style="margin: 0; font-size: 21px; font-weight: 800; letter-spacing: 0.3px; color: #ffffff;">Sona College of Technology</h1>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #E0B94F; font-weight: 600;">(An Autonomous Institution • Accredited by NAAC with 'A++' Grade • Affiliated to Anna University)</p>
          <p style="margin: 2px 0 0 0; font-size: 11px; color: #a7f3d0;">Central Examination & Student Academic Affairs Directorate</p>
        </div>
        
        <!-- Main Letter Body -->
        <div style="padding: 28px; color: #1f2937; line-height: 1.6; font-size: 14px;">
          <p style="margin-top: 0; font-size: 15px; font-weight: 700; color: #111827;">Dear ${params.staff.name || 'Faculty Member'},</p>
          
          <p style="color: #374151;">
            We are pleased to onboard you to <strong>CampusFlow</strong>, the Central Student On-Duty (OD), Leave Verification, and Academic Clearance Portal of Sona College of Technology.
          </p>

          ${params.customNote ? `
          <div style="background: #f0fdf4; border-left: 4px solid #4A7A32; padding: 12px 16px; margin: 18px 0; border-radius: 6px; font-style: italic; color: #166534; font-size: 13px;">
            <strong>Administrative Note:</strong> "${params.customNote}"
          </div>` : ''}

          <!-- Credentials Box -->
          <div style="background: #f8faf8; border: 1px solid #dcfce7; border-radius: 12px; padding: 18px 20px; margin: 22px 0; box-shadow: inset 0 1px 2px rgba(0,0,0,0.02);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 800; text-transform: uppercase; color: #1F4D36; letter-spacing: 0.5px;">Your Official Login Credentials</span>
              <span style="font-size: 10px; font-weight: 700; background: #E0B94F; color: #1F4D36; padding: 2px 8px; border-radius: 4px;">CONFIDENTIAL</span>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr>
                <td style="padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;">Faculty Portal URL:</td>
                <td style="padding: 6px 0; font-weight: 700;"><a href="${hostUrl}" style="color: #1F4D36; text-decoration: underline;">${hostUrl}</a></td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Staff ID (Username):</td>
                <td style="padding: 6px 0; font-family: monospace; font-weight: 800; font-size: 15px; color: #1F4D36;">${params.staff.identifier}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Initial Password:</td>
                <td style="padding: 6px 0; font-family: monospace; font-weight: 800; font-size: 15px; color: #b45309;">${pwd}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Academic Role:</td>
                <td style="padding: 6px 0; font-weight: 700; color: #111827;">${params.staff.role === 'hod' ? '👑 Head of Department (HOD) - Final Sanction' : `👨‍🏫 Class Incharge - Section ${params.staff.section || 'All'}`}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Department:</td>
                <td style="padding: 6px 0; font-weight: 700; color: #111827;">${params.staff.department}</td>
              </tr>
            </table>
          </div>

          <!-- CTA Button -->
          <div style="text-align: center; margin: 26px 0;">
            <a href="${hostUrl}" style="background: #1F4D36; color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 10px; font-weight: 800; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(31, 77, 54, 0.25);">
              Sign In to Faculty Portal →
            </a>
          </div>

          <!-- Instructions -->
          <div style="border-top: 1px solid #e5e7eb; padding-top: 16px; margin-top: 20px; font-size: 12px; color: #6b7280;">
            <p style="margin: 0 0 6px 0;"><strong>First-Time Login Steps:</strong></p>
            <ol style="margin: 0; padding-left: 20px;">
              <li>Navigate to the Unified Login page using the link above.</li>
              <li>Input your <strong>Staff ID</strong> in the Username / Register Number field.</li>
              <li>Enter your initial password (<strong>${pwd}</strong>).</li>
              <li>Review pending student OD applications, verify event certificates, and approve attendance credits.</li>
            </ol>
          </div>

          <!-- Footer Signoff -->
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px dashed #d1d5db; font-size: 12px; color: #4b5563;">
            <p style="margin: 0; font-weight: 700; color: #1F4D36;">Office of the Controller of Examinations (COE) & Academic Administration</p>
            <p style="margin: 2px 0 0 0; color: #6b7280;">Sona College of Technology, Junction Main Road, Salem - 636 005, Tamil Nadu, India</p>
            <p style="margin: 2px 0 0 0; color: #9ca3af; font-size: 11px;">Telephone: 0427 - 4099999 • Email: coe@sonatech.ac.in</p>
          </div>
        </div>
      </div>
    `.trim();

    const smsText = `[Sona College] Dear ${params.staff.name || 'Faculty'}, your CampusFlow faculty account is ready. Username/Staff ID: ${params.staff.identifier}, Password: ${pwd}. Login at ${hostUrl}`;

    const record: StaffInvitationRecord = {
      id: `inv-${Date.now()}`,
      userId: params.staff.id,
      staffId: params.staff.identifier,
      staffName: params.staff.name,
      email: params.staff.email,
      phone: params.staff.phone,
      department: params.staff.department,
      role: params.staff.role,
      section: params.staff.section,
      temporaryPassword: pwd,
      emailSent: sendEmail,
      emailSubject,
      emailContentHtml: emailHtml,
      smsSent: sendSms,
      smsContent: smsText,
      dispatchedAt: new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      status: 'Delivered'
    };

    // Mark user record as invited
    const userToMark = this.users.find(u => u.id === params.staff.id || u.identifier.toUpperCase() === params.staff.identifier.toUpperCase());
    if (userToMark) {
      userToMark.invitationDispatched = true;
      userToMark.lastInvitedAt = record.dispatchedAt;
    }

    // Add to invitations array
    this.invitations.unshift(record);

    // Add notification item
    this.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: this.currentUser.id,
      title: `Credentials Dispatched: ${params.staff.name}`,
      message: `Invitation email sent to ${params.staff.email} and SMS credentials dispatched to ${params.staff.phone || 'registered phone'}.`,
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    });

    this.persist();
    return record;
  }

  // Dispatch official Email invitation & SMS mobile credentials to student
  dispatchStudentInvitation(params: {
    student: User;
    password?: string;
    sendEmail?: boolean;
    sendSms?: boolean;
    customNote?: string;
  }): StaffInvitationRecord {
    const pwd = params.password || params.student.password || params.student.identifier || 'Sona@2026';
    const sendEmail = params.sendEmail !== false;
    const sendSms = params.sendSms !== false;
    const hostUrl = typeof window !== 'undefined' ? `${window.location.origin}/#login` : 'http://localhost:5174/#login';

    const emailSubject = `Welcome to CampusFlow: Sona College Student Portal Credentials (${params.student.identifier})`;
    
    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <!-- Sona College Institutional Header -->
        <div style="background: linear-gradient(135deg, #123022 0%, #1F4D36 100%); padding: 24px 28px; color: #ffffff; text-align: center; border-bottom: 4px solid #E0B94F;">
          <h1 style="margin: 0; font-size: 21px; font-weight: 800; letter-spacing: 0.3px; color: #ffffff;">Sona College of Technology</h1>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #E0B94F; font-weight: 600;">(An Autonomous Institution • Accredited by NAAC with 'A++' Grade • Affiliated to Anna University)</p>
          <p style="margin: 2px 0 0 0; font-size: 11px; color: #a7f3d0;">Student Academic Affairs & Examination Directorate</p>
        </div>
        
        <!-- Main Letter Body -->
        <div style="padding: 28px; color: #1f2937; line-height: 1.6; font-size: 14px;">
          <p style="margin-top: 0; font-size: 15px; font-weight: 700; color: #111827;">Dear ${params.student.name || 'Student'},</p>
          
          <p style="color: #374151;">
            Your student account is now active on <strong>CampusFlow</strong>, the Central Student On-Duty (OD), Leave Application, and Academic Clearance Portal of Sona College of Technology for <strong>${params.student.department}</strong>.
          </p>

          ${params.customNote ? `
          <div style="background: #f0fdf4; border-left: 4px solid #4A7A32; padding: 12px 16px; margin: 18px 0; border-radius: 6px; font-style: italic; color: #166534; font-size: 13px;">
            <strong>College Directive:</strong> "${params.customNote}"
          </div>` : ''}

          <!-- Credentials Box -->
          <div style="background: #f8faf8; border: 1px solid #dcfce7; border-radius: 12px; padding: 18px 20px; margin: 22px 0; box-shadow: inset 0 1px 2px rgba(0,0,0,0.02);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">
              <span style="font-size: 12px; font-weight: 800; text-transform: uppercase; color: #1F4D36; letter-spacing: 0.5px;">Student Portal Login Credentials</span>
              <span style="font-size: 10px; font-weight: 700; background: #E0B94F; color: #1F4D36; padding: 2px 8px; border-radius: 4px;">OFFICIAL</span>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr>
                <td style="padding: 6px 0; color: #64748b; width: 160px; font-weight: 600;">Student Portal URL:</td>
                <td style="padding: 6px 0; font-weight: 700;"><a href="${hostUrl}" style="color: #1F4D36; text-decoration: underline;">${hostUrl}</a></td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Login Register Number:</td>
                <td style="padding: 6px 0; font-family: monospace; font-weight: 800; font-size: 15px; color: #1F4D36;">${params.student.identifier}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Portal Password:</td>
                <td style="padding: 6px 0; font-family: monospace; font-weight: 800; font-size: 15px; color: #b45309;">${pwd}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Department & Section:</td>
                <td style="padding: 6px 0; font-weight: 700; color: #111827;">${params.student.department} (${params.student.section || 'All'})</td>
              </tr>
            </table>
          </div>

          <p style="font-size: 12px; color: #64748b;">
            💡 <em>Direct login enabled with your college Register Number. No password reset required.</em>
          </p>
        </div>

        <div style="background: #f1f5f9; padding: 14px 28px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0;">
          Office of Academic Affairs & Examinations • Sona College of Technology, Salem
        </div>
      </div>
    `;

    const smsContent = `[Sona College] Dear ${params.student.name}, your CampusFlow student account is active. Login with Register Number: ${params.student.identifier}, Password: ${pwd}. URL: ${hostUrl}`;

    const record: StaffInvitationRecord = {
      id: `inv-stud-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      userId: params.student.id,
      staffId: params.student.identifier,
      staffName: params.student.name,
      email: params.student.email,
      phone: params.student.phone,
      department: params.student.department,
      role: 'student',
      section: params.student.section,
      temporaryPassword: pwd,
      emailSent: sendEmail,
      emailSubject,
      emailContentHtml: emailHtml,
      smsSent: sendSms && Boolean(params.student.phone),
      smsContent,
      dispatchedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'Delivered'
    };

    const userToMark = this.users.find(u => u.id === params.student.id || u.identifier.toUpperCase() === params.student.identifier.toUpperCase());
    if (userToMark) {
      userToMark.invitationDispatched = true;
      userToMark.lastInvitedAt = record.dispatchedAt;
    }

    this.invitations.unshift(record);

    this.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: this.currentUser.id,
      title: `Student Invitation Dispatched: ${params.student.name}`,
      message: `Login credentials dispatched to Register Number ${params.student.identifier}.`,
      type: 'success',
      timestamp: new Date().toISOString(),
      read: false
    });

    this.persist();
    return record;
  }

  // Remove staff member (cannot delete admin or active user)
  deleteFacultyStaff(userId: string): { success: boolean; message: string } {
    const idx = this.users.findIndex(u => u.id === userId);
    if (idx === -1) return { success: false, message: 'User not found' };
    const user = this.users[idx];
    if (user.role === 'admin' || user.id === this.currentUser.id) {
      return { success: false, message: 'Cannot delete administrator or currently logged-in user.' };
    }
    this.users.splice(idx, 1);
    this.persist();
    return { success: true, message: `Staff member ${user.name} removed successfully.` };
  }

  // Delete individual student from directory
  deleteStudent(studentId: string): { success: boolean; message: string } {
    const student = this.users.find(u => u.id === studentId);
    if (!student) return { success: false, message: 'Student not found in directory.' };

    this.users = this.users.filter(u => u.id !== studentId);
    delete this.studentProfiles[studentId];
    this.requests = this.requests.filter(r => r.studentId !== studentId);
    this.invitations = this.invitations.filter(i => i.userId !== studentId);

    if (this.currentUser.id === studentId) {
      const admin = this.users.find(u => u.role === 'admin') || INITIAL_USERS[0];
      if (admin) this.currentUser = admin;
    }

    this.persist();
    return { success: true, message: `Student ${student.name} (${student.identifier}) deleted successfully.` };
  }

  // Clear all students from directory
  clearAllStudents(): { count: number } {
    const studentIds = this.users.filter(u => u.role === 'student').map(u => u.id);
    const count = studentIds.length;

    this.users = this.users.filter(u => u.role !== 'student');
    studentIds.forEach(id => {
      delete this.studentProfiles[id];
    });
    this.requests = this.requests.filter(r => !studentIds.includes(r.studentId));
    this.invitations = this.invitations.filter(i => !studentIds.includes(i.userId));

    if (this.currentUser.role === 'student') {
      const admin = this.users.find(u => u.role === 'admin') || INITIAL_USERS[0];
      if (admin) this.currentUser = admin;
    }

    this.persist();
    return { count };
  }

  // Update staff member's email, phone, name, designation, section, etc.
  updateStaffMember(data: {
    id: string;
    name?: string;
    email: string;
    phone: string;
    designation?: string;
    section?: string;
    password?: string;
    officeLocation?: string;
  }): { success: boolean; message: string; user?: User } {
    const user = this.users.find(u => u.id === data.id);
    if (!user) {
      return { success: false, message: 'Faculty member not found.' };
    }

    if (data.name && data.name.trim()) user.name = data.name.trim();
    if (data.email) user.email = data.email.trim();
    if (data.phone !== undefined) user.phone = data.phone.trim();
    if (data.designation && data.designation.trim()) user.designation = data.designation.trim();
    if (data.section && data.section.trim()) user.section = data.section.trim();
    if (data.password && data.password.trim()) user.password = data.password.trim();

    // If this staff member is currently logged in, update current session
    if (this.currentUser.id === user.id) {
      this.currentUser = { ...user };
    }

    // If this user is an HOD, update corresponding department record
    if (user.role === 'hod') {
      const dept = this.departments.find(d => 
        d.hodId === user.id ||
        d.hodStaffId === user.identifier ||
        d.name === user.department ||
        user.department.includes(d.code)
      );
      if (dept) {
        dept.hodName = user.name;
        dept.hodEmail = user.email;
        dept.hodPhone = user.phone;
        dept.hodDesignation = user.designation;
        if (data.officeLocation && data.officeLocation.trim()) {
          dept.officeLocation = data.officeLocation.trim();
        }
      }

      if (user.department.includes('MCA') || (dept && dept.code === 'MCA')) {
        this.config.hodName = user.name;
        if (user.designation) this.config.hodDesignation = user.designation;
      }
    }

    // If this user is incharge for MCA-A, sync config
    if (user.role === 'incharge' && (user.section === 'MCA-A' || user.department.includes('MCA'))) {
      if (user.name) this.config.inchargeName = user.name;
      if (user.designation) this.config.inchargeDesignation = user.designation;
    }

    this.persist();
    return { success: true, message: `Staff details for ${user.name} updated successfully.`, user };
  }

  private applyConfigToUsers() {
    const rawStudent = this.config.studentName ? cleanStudentName(this.config.studentName) : '';
    const effectiveStudentName = rawStudent || 'prakashraj A V';
    this.config.studentName = effectiveStudentName;

    const effectiveInchargeName = this.config.inchargeName.trim() || 'Dr. N. Balakrishnan';
    const effectiveHodName = this.config.hodName.trim() || 'Dr. T. Padma';

    // Sync Primary Student
    const student = this.users.find(
      u => u.id === 'user-stud-prakash' || (u.role === 'student' && u.identifier === this.config.studentRegisterNo) || u.role === 'student'
    );
    if (student) {
      student.name = effectiveStudentName;
      student.identifier = this.config.studentRegisterNo;
      student.department = this.config.departmentName;
      student.section = this.config.sectionName;

      const studProf = this.studentProfiles[student.id];
      if (studProf) {
        studProf.name = effectiveStudentName;
        studProf.identifier = this.config.studentRegisterNo;
        studProf.department = this.config.departmentName;
        studProf.section = this.config.sectionName;
        studProf.mentorName = effectiveInchargeName;
      }

      this.requests.forEach(r => {
        if (r.studentId === student.id) {
          r.studentName = effectiveStudentName;
          r.registerNumber = this.config.studentRegisterNo;
          r.section = this.config.sectionName;
        }
      });

      this.attendance.forEach(a => {
        if (a.studentId === student.id) {
          a.studentName = effectiveStudentName;
          a.registerNumber = this.config.studentRegisterNo;
          a.section = this.config.sectionName;
        }
      });
    }

    if (this.currentUser.role === 'student') {
      this.currentUser.name = cleanStudentName(this.currentUser.name) || effectiveStudentName;
    }

    // Sync Incharge
    const incharge = this.users.find(u => u.role === 'incharge');
    if (incharge) {
      incharge.name = effectiveInchargeName;
      incharge.department = this.config.departmentName;
      incharge.section = this.config.sectionName;
    }

    // Sync HOD
    const hod = this.users.find(u => u.role === 'hod');
    if (hod) {
      hod.name = effectiveHodName;
      hod.department = this.config.departmentName;
    }

    // Sync Admin
    const admin = this.users.find(u => u.role === 'admin');
    if (admin) {
      admin.name = this.config.adminName || 'Academic Administrator (COE)';
    }

    // Sync Current User if active
    const cur = this.users.find(u => u.id === this.currentUser.id);
    if (cur) {
      this.currentUser = { ...cur };
    }
  }

  // Dedicated helper to route straight to a role login tab
  goToLogin(role?: 'student' | 'incharge' | 'hod' | 'admin', identifier?: string) {
    if (role) {
      this.activeLoginRole = role;
    }
    this.activePage = 'login';
    this.isLoggedIn = false;
    if (typeof window !== 'undefined') {
      const hash = role ? `#login-${role}` : '#login';
      window.location.hash = hash;
    }
    if (identifier) {
      this.unifiedLogin(identifier, undefined, role);
    }
  }

  // Unified single login with role awareness
  unifiedLogin(identifier: string, password?: string, expectedRole?: Role): { success: boolean; message: string; role?: Role } {
    let cleanId = identifier.trim().toLowerCase();

    // If identifier is blank and expectedRole is specified, pick default user for that role
    if (!cleanId && expectedRole) {
      if (expectedRole === 'incharge') cleanId = 'staff-mca-01';
      else if (expectedRole === 'hod') cleanId = 'staff-hod-mca';
      else if (expectedRole === 'student') cleanId = '2503617862221063';
      else if (expectedRole === 'admin') cleanId = 'admin';
    }

    if (!cleanId) {
      const roleName = expectedRole === 'incharge' ? 'Class Incharge Staff ID'
        : expectedRole === 'hod' ? 'HOD Staff ID'
        : expectedRole === 'student' ? 'Register Number'
        : 'Register Number, Staff ID, or Username';
      return { success: false, message: `Please enter your ${roleName}.` };
    }

    let matched: User | undefined;

    // 1. Exact match on Identifier (Register Number or Staff ID)
    matched = this.users.find(u => u.identifier.toLowerCase() === cleanId);

    // 2. Exact match on Email
    if (!matched) {
      matched = this.users.find(u => u.email.toLowerCase() === cleanId);
    }

    // 3. Role-based demo shortcuts
    if (!matched) {
      if (
        cleanId === '2503617862221063' ||
        cleanId === this.config.studentRegisterNo.toLowerCase() ||
        cleanId === 'student' ||
        /^\d{8,}$/.test(cleanId)
      ) {
        matched = this.users.find(u => u.identifier.toLowerCase() === cleanId || u.identifier === '2503617862221063' || u.role === 'student');
        if (!matched) {
          matched = {
            id: 'user-stud-prakash',
            name: cleanStudentName(this.config.studentName) || 'prakashraj A V',
            email: 'prakashraj.mca24@sonatech.ac.in',
            phone: '98401 23456',
            role: 'student',
            identifier: identifier.trim() || '2503617862221063',
            department: 'Master of Computer Applications',
            section: this.config.sectionName || 'MCA-A',
            year: 2,
            batch: '2024-2026',
            password: 'password',
            mustChangePassword: false
          };
          this.users.push(matched);
          this.studentProfiles[matched.id] = {
            ...matched,
            attendancePercentage: 100.0,
            totalWorkingDays: 78,
            presentDays: 78,
            absentDays: 0,
            odDays: 0,
            leaveBalance: { casual: 6, medical: 5 },
            mentorName: this.config.inchargeName || 'Dr. N. Balakrishnan'
          };
        }
      } else if (
        cleanId === 'staff-mca-01' ||
        cleanId === 'staff-mca-08' ||
        cleanId === 'incharge' ||
        cleanId === 'staff'
      ) {
        matched = this.users.find(u => u.role === 'incharge');
      } else if (
        cleanId === 'staff-hod-mca' ||
        cleanId === 'hod'
      ) {
        matched = this.users.find(u => u.role === 'hod');
      } else if (
        cleanId === 'admin' ||
        cleanId === 'coe' ||
        cleanId === 'admin-coe-01'
      ) {
        matched = this.users.find(u => u.role === 'admin');
      } else {
        matched = this.users.find(u => u.name.toLowerCase() === cleanId);
      }
    }

    // Role mismatch check if expectedRole is passed
    if (matched && expectedRole && matched.role !== expectedRole) {
      if (expectedRole === 'incharge' && matched.role === 'hod') {
        return {
          success: false,
          message: `Staff ID '${matched.identifier}' belongs to HOD ${matched.name}. Please switch to the HOD Login tab.`
        };
      }
      if (expectedRole === 'incharge' && matched.role === 'student') {
        return {
          success: false,
          message: `Register Number '${matched.identifier}' belongs to a Student. Please switch to the Student Portal Login tab.`
        };
      }
      if (expectedRole === 'hod' && matched.role === 'incharge') {
        return {
          success: false,
          message: `Staff ID '${matched.identifier}' belongs to Class Incharge ${matched.name}. Please switch to the Class Incharge Login tab.`
        };
      }
      if (expectedRole === 'hod' && matched.role === 'student') {
        return {
          success: false,
          message: `Register Number '${matched.identifier}' belongs to a Student. Please switch to the Student Portal Login tab.`
        };
      }
      if (expectedRole === 'student' && (matched.role === 'incharge' || matched.role === 'hod')) {
        const title = matched.role === 'hod' ? 'Head of Department (HOD)' : 'Class Incharge';
        return {
          success: false,
          message: `Staff ID '${matched.identifier}' belongs to ${title} ${matched.name}. Please switch to the ${title} Login tab.`
        };
      }
      if (expectedRole === 'admin' && matched.role !== 'admin') {
        return {
          success: false,
          message: `Account '${matched.name}' does not have Academic Administrator (COE) privileges.`
        };
      }
    }

    if (matched) {
      // Validate password if user has password and password was provided
      if (matched.password && password && password.trim() !== '') {
        const p = password.trim();
        // If role is NOT student, check staff/admin passwords
        if (matched.role !== 'student') {
          if (
            p !== matched.password &&
            p !== 'password' &&
            p !== 'Staff@123' &&
            p !== matched.identifier &&
            p !== 'Sona@2026'
          ) {
            return {
              success: false,
              message: `Incorrect password for ${matched.name || matched.identifier}. Please try again.`
            };
          }
        }
      }

      this.currentUser = matched;
      this.isLoggedIn = true;
      this.activePage = 'portal';
      this.activeTab = 'dashboard';
      if (typeof window !== 'undefined') {
        window.history.replaceState({ page: 'login' }, '', '#login');
        window.history.pushState({ page: 'portal' }, '', '#portal');
      }
      // Never force password change modal for students
      if (matched.mustChangePassword && matched.role !== 'student') {
        this.showPasswordChangeModal = true;
      }
      this.persist();
      return { success: true, message: `Welcome ${matched.name || 'User'}!`, role: matched.role };
    }

    // Role-tailored error message
    if (expectedRole === 'incharge') {
      return {
        success: false,
        message: 'Invalid Incharge Staff ID. Try entering STAFF-MCA-01 or select a demo account below.'
      };
    }
    if (expectedRole === 'hod') {
      return {
        success: false,
        message: 'Invalid HOD Staff ID. Try entering STAFF-HOD-MCA or select a demo account below.'
      };
    }
    if (expectedRole === 'student') {
      return {
        success: false,
        message: 'Invalid Register Number. Try entering 2503617862221063 or select the demo student.'
      };
    }

    return {
      success: false,
      message: 'Invalid credentials. Enter your Staff ID or 2503617862221063 for Student.'
    };
  }

  logout() {
    this.isLoggedIn = false;
    this.activePage = 'login'; // Goes straight to login page on sign out or back
    if (typeof window !== 'undefined') {
      window.location.hash = '#login';
    }
    this.persist();
  }

  // Switch Role / User for demo testing
  switchUser(user: User) {
    this.currentUser = user;
    if (user.mustChangePassword && user.role !== 'student') {
      this.showPasswordChangeModal = true;
    }
    this.persist();
  }

  switchRole(role: Role) {
    const matched = this.users.find(u => u.role === role);
    if (matched) {
      this.switchUser(matched);
    }
  }

  // Current user's profile if student
  get currentStudentProfile(): StudentProfile | undefined {
    return this.studentProfiles[this.currentUser.id];
  }

  // Current user's notifications
  get myNotifications(): NotificationItem[] {
    return this.notifications.filter(n => n.userId === this.currentUser.id);
  }

  get unreadNotificationsCount(): number {
    return this.myNotifications.filter(n => !n.read).length;
  }

  markNotificationRead(id: string) {
    this.notifications = this.notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    this.persist();
  }

  markAllNotificationsRead() {
    this.notifications = this.notifications.map(n =>
      n.userId === this.currentUser.id ? { ...n, read: true } : n
    );
    this.persist();
  }

  // Submit OD Request
  submitOD(data: {
    category: ODCategory;
    organization: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    reason: string;
    letterFileName?: string;
    letterFileUrl?: string;
    ocrExtracted?: {
      organization?: string;
      eventDates?: string;
      purpose?: string;
    };
  }) {
    const student = this.currentUser;
    const profile = this.currentStudentProfile;

    const refNum = `SCT/MCA/2026/OD-${Math.floor(1000 + Math.random() * 9000)}`;
    const curAtt = profile ? profile.attendancePercentage : 85.0;

    const totalWorking = profile ? profile.totalWorkingDays : 78;
    const currentPresentPlusOD = profile ? (profile.presentDays + profile.odDays) : 66;
    const predictedAfter = Number((((currentPresentPlusOD + data.totalDays) / (totalWorking + data.totalDays)) * 100).toFixed(1));

    const newRequest: ApprovalRequest = {
      id: `req-od-${Date.now()}`,
      referenceNumber: refNum,
      studentId: student.id,
      studentName: student.name || `Student (${student.identifier})`,
      registerNumber: student.identifier,
      department: student.department,
      section: student.section || this.config.sectionName,
      year: student.year || 2,
      type: 'OD',
      category: data.category,
      organization: data.organization,
      startDate: data.startDate,
      endDate: data.endDate,
      totalDays: data.totalDays,
      reason: data.reason,
      letterFileName: data.letterFileName || 'OD_Proof_Letter.pdf',
      letterFileUrl: data.letterFileUrl || '#',
      status: 'pending_incharge',
      currentApprover: 'incharge',
      appliedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      aiAnalysis: {
        category: data.category,
        urgency: data.totalDays > 2 ? 'High' : 'Normal',
        ocrDetectedText: data.ocrExtracted?.purpose || `OD Letter verified for ${data.organization}`,
        extractedDetails: data.ocrExtracted,
        anomalies: curAtt < 75 ? [`Attendance Warning: Current attendance ${curAtt}% is below 75% cutoff`] : [],
        shortageRisk: curAtt < 75,
        predictedAttendanceAfterApproval: predictedAfter
      },
      history: []
    };

    this.requests = [newRequest, ...this.requests];

    const incharge = this.users.find(u => u.role === 'incharge');
    if (incharge) {
      this.notifications = [
        {
          id: `notif-${Date.now()}`,
          userId: incharge.id,
          title: `New OD Request: ${student.name || student.identifier}`,
          message: `${student.name || student.identifier} has submitted an OD request for ${data.organization} (${data.totalDays} day(s)).`,
          type: 'info',
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          read: false,
          requestId: newRequest.id
        },
        ...this.notifications
      ];
    }

    this.persist();
    return newRequest;
  }

  // Submit Leave Request
  submitLeave(data: {
    category: LeaveCategory;
    startDate: string;
    endDate: string;
    totalDays: number;
    reason: string;
    medicalCertificateName?: string;
  }) {
    const student = this.currentUser;
    const profile = this.currentStudentProfile;
    const curAtt = profile ? profile.attendancePercentage : 85.0;

    const dayOfWeek = new Date(data.startDate).getDay();
    const anomalies: string[] = [];
    if (dayOfWeek === 1 || dayOfWeek === 5) {
      anomalies.push(`Weekend extension detected: Request is scheduled on a ${dayOfWeek === 1 ? 'Monday' : 'Friday'}.`);
    }

    const totalWorking = profile ? profile.totalWorkingDays : 78;
    const currentPresent = profile ? (profile.presentDays + profile.odDays) : 66;
    const predictedAfter = Number(((currentPresent / (totalWorking + data.totalDays)) * 100).toFixed(1));

    if (predictedAfter < 75) {
      anomalies.push(`Shortage Risk: Predicted attendance after this leave will drop to ${predictedAfter}% (Below 75%).`);
    }

    const refNum = `SCT/MCA/2026/LV-${Math.floor(1000 + Math.random() * 9000)}`;

    const newRequest: ApprovalRequest = {
      id: `req-leave-${Date.now()}`,
      referenceNumber: refNum,
      studentId: student.id,
      studentName: student.name || `Student (${student.identifier})`,
      registerNumber: student.identifier,
      department: student.department,
      section: student.section || this.config.sectionName,
      year: student.year || 2,
      type: 'LEAVE',
      category: data.category,
      startDate: data.startDate,
      endDate: data.endDate,
      totalDays: data.totalDays,
      reason: data.reason,
      letterFileName: data.medicalCertificateName,
      status: 'pending_incharge',
      currentApprover: 'incharge',
      appliedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      aiAnalysis: {
        category: data.category,
        urgency: data.category === 'Medical Leave' ? 'High' : 'Normal',
        anomalies,
        shortageRisk: predictedAfter < 75,
        predictedAttendanceAfterApproval: predictedAfter
      },
      history: []
    };

    this.requests = [newRequest, ...this.requests];

    const incharge = this.users.find(u => u.role === 'incharge');
    if (incharge) {
      this.notifications = [
        {
          id: `notif-${Date.now()}`,
          userId: incharge.id,
          title: `New Leave Request: ${student.name || student.identifier}`,
          message: `${student.name || student.identifier} has applied for ${data.category} (${data.totalDays} day(s)). ${anomalies.length > 0 ? '⚠️ AI Anomaly flagged.' : ''}`,
          type: anomalies.length > 0 ? 'warning' : 'info',
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          read: false,
          requestId: newRequest.id
        },
        ...this.notifications
      ];
    }

    this.persist();
    return newRequest;
  }

  // Review (Approve / Reject) by Incharge or HOD
  reviewRequest(
    requestId: string,
    decision: 'approved' | 'rejected',
    remarks: string
  ) {
    const req = this.requests.find(r => r.id === requestId);
    if (!req) return;

    const reviewer = this.currentUser;
    const nowTime = new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });

    if (reviewer.role === 'incharge') {
      if (decision === 'approved') {
        req.status = 'pending_hod';
        req.currentApprover = 'hod';
        req.history.push({
          stage: 'Class Incharge',
          approverName: reviewer.name || 'Class Incharge',
          decision: 'approved',
          remarks: remarks || 'Verified documents. Forwarded to HOD for clearance.',
          timestamp: nowTime
        });

        const hod = this.users.find(u => u.role === 'hod');
        if (hod) {
          this.notifications = [
            {
              id: `notif-${Date.now()}`,
              userId: hod.id,
              title: `OD/Leave Forwarded: ${req.studentName}`,
              message: `${reviewer.name || 'Class Incharge'} has recommended and forwarded ${req.studentName}'s ${req.type} request.`,
              type: 'info',
              timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              read: false,
              requestId: req.id
            },
            ...this.notifications
          ];
        }

        this.notifications = [
          {
            id: `notif-${Date.now() + 1}`,
            userId: req.studentId,
            title: `Request In Progress (Stage 1 Cleared) ⏳`,
            message: `Class Incharge verified your ${req.type} request. Forwarded to HOD for final sanction.`,
            type: 'info',
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            requestId: req.id
          },
          ...this.notifications
        ];
      } else {
        req.status = 'rejected';
        req.currentApprover = 'completed';
        req.officialRemarks = remarks;
        req.history.push({
          stage: 'Class Incharge',
          approverName: reviewer.name || 'Class Incharge',
          decision: 'rejected',
          remarks: remarks || 'Declined due to inadequate proof / attendance shortage.',
          timestamp: nowTime
        });

        this.notifications = [
          {
            id: `notif-${Date.now()}`,
            userId: req.studentId,
            title: `Request Rejected ❌`,
            message: `Your ${req.type} request was declined by Class Incharge. Remarks: "${remarks}"`,
            type: 'error',
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            requestId: req.id
          },
          ...this.notifications
        ];
      }
    } else if (reviewer.role === 'hod' || reviewer.role === 'admin') {
      if (decision === 'approved') {
        req.status = 'approved';
        req.currentApprover = 'completed';
        req.officialRemarks = remarks || 'Final approval granted.';
        const orgOrReason = req.organization || req.category;
        req.decisionMessage = `HOD has officially approved your ${req.type} application for ${orgOrReason}. You are permitted to attend. Official pass generated.`;

        req.history.push({
          stage: 'HOD',
          approverName: reviewer.name || 'Head of Department',
          decision: 'approved',
          remarks: remarks || 'Approved. Best wishes.',
          timestamp: nowTime
        });

        const prof = this.studentProfiles[req.studentId];
        if (prof) {
          if (req.type === 'OD') {
            prof.odDays += req.totalDays;
            prof.attendancePercentage = Number((((prof.presentDays + prof.odDays) / (prof.totalWorkingDays + req.totalDays)) * 100).toFixed(1));
          } else {
            if (req.category === 'Casual Leave') {
              prof.leaveBalance.casual = Math.max(0, prof.leaveBalance.casual - req.totalDays);
            } else if (req.category === 'Medical Leave') {
              prof.leaveBalance.medical = Math.max(0, prof.leaveBalance.medical - req.totalDays);
            }
          }
        }

        // Auto-sync approved OD/Leave to period-level attendance register
        this.syncApprovedRequestToAttendance(req);

        this.notifications = [
          {
            id: `notif-${Date.now()}`,
            userId: req.studentId,
            title: `${req.type} Approved! 🎉`,
            message: req.decisionMessage,
            type: 'success',
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            requestId: req.id
          },
          ...this.notifications
        ];
      } else {
        req.status = 'rejected';
        req.currentApprover = 'completed';
        req.officialRemarks = remarks;
        req.history.push({
          stage: 'HOD',
          approverName: reviewer.name || 'Head of Department',
          decision: 'rejected',
          remarks: remarks || 'HOD final review rejected.',
          timestamp: nowTime
        });

        this.notifications = [
          {
            id: `notif-${Date.now()}`,
            userId: req.studentId,
            title: `Request Not Approved ❌`,
            message: `HOD declined your ${req.type} request. Remarks: "${remarks}"`,
            type: 'error',
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            read: false,
            requestId: req.id
          },
          ...this.notifications
        ];
      }
    }

    this.persist();
  }

  // Update Period Attendance
  updateAttendancePeriod(recordId: string, period: 'period1' | 'period2' | 'period3' | 'period4' | 'period5', value: 'P' | 'A' | 'OD' | 'L') {
    const record = this.attendance.find(a => a.id === recordId);
    if (record) {
      record[period] = value;
      const periods = [record.period1, record.period2, record.period3, record.period4, record.period5];
      if (periods.includes('A')) {
        record.status = 'A';
      } else if (periods.includes('OD')) {
        record.status = 'OD';
      } else if (periods.includes('L')) {
        record.status = 'L';
      } else {
        record.status = 'P';
      }
      this.persist();
    }
  }

  // Sync approved OD / Leave request directly into period-level attendance register
  syncApprovedRequestToAttendance(req: ApprovalRequest) {
    const start = new Date(req.startDate);
    const end = new Date(req.endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return;

    const mark: 'OD' | 'L' = req.type === 'OD' ? 'OD' : 'L';
    const cur = new Date(start);
    let safety = 0;

    while (cur <= end && safety < 31) {
      const dateStr = cur.toISOString().slice(0, 10);
      const existing = this.attendance.find(
        a => (a.studentId === req.studentId || a.registerNumber === req.registerNumber) && a.date === dateStr
      );

      if (existing) {
        existing.period1 = mark;
        existing.period2 = mark;
        existing.period3 = mark;
        existing.period4 = mark;
        existing.period5 = mark;
        existing.status = mark;
      } else {
        this.attendance.push({
          id: `att-${dateStr}-${req.studentId}`,
          studentId: req.studentId,
          studentName: req.studentName,
          registerNumber: req.registerNumber,
          section: req.section || this.config.sectionName || 'MCA-A',
          date: dateStr,
          status: mark,
          period1: mark,
          period2: mark,
          period3: mark,
          period4: mark,
          period5: mark
        });
      }

      cur.setDate(cur.getDate() + 1);
      safety++;
    }
  }

  // Ensure attendance rows exist for every student in the given date & section, honoring approved OD/Leave
  ensureAttendanceForDateAndSection(date: string, section: string): number {
    const sectionStudents = this.users.filter(
      u => u.role === 'student' && (u.section || this.config.sectionName || 'MCA-A') === section
    );
    let syncedCount = 0;

    for (const stud of sectionStudents) {
      const approvedForDate = this.requests.find(
        r =>
          r.status === 'approved' &&
          (r.studentId === stud.id || r.registerNumber === stud.identifier) &&
          r.startDate <= date &&
          date <= r.endDate
      );

      const existing = this.attendance.find(
        a => (a.studentId === stud.id || a.registerNumber === stud.identifier) && a.date === date
      );

      if (!existing) {
        const mark: 'P' | 'OD' | 'L' = approvedForDate
          ? approvedForDate.type === 'OD'
            ? 'OD'
            : 'L'
          : 'P';
        this.attendance.push({
          id: `att-${date}-${stud.id}`,
          studentId: stud.id,
          studentName: stud.name,
          registerNumber: stud.identifier,
          section,
          date,
          status: mark,
          period1: mark,
          period2: mark,
          period3: mark,
          period4: mark,
          period5: mark
        });
        if (approvedForDate) syncedCount++;
      } else if (approvedForDate) {
        const expected: 'OD' | 'L' = approvedForDate.type === 'OD' ? 'OD' : 'L';
        if (existing.status !== expected) {
          existing.period1 = expected;
          existing.period2 = expected;
          existing.period3 = expected;
          existing.period4 = expected;
          existing.period5 = expected;
          existing.status = expected;
          syncedCount++;
        }
      }
    }

    this.persist();
    return syncedCount;
  }

  // Persist attendance register & keep student percentage synchronized
  saveAttendanceRegister(date: string, section: string) {
    const records = this.attendance.filter(a => a.date === date && a.section === section);
    records.forEach(rec => {
      const prof = this.studentProfiles[rec.studentId];
      if (!prof) return;
      // Compute incremental attendance change from this day's saved status if not already counted
      const periods = [rec.period1, rec.period2, rec.period3, rec.period4, rec.period5];
      const presentPeriods = periods.filter(p => p === 'P' || p === 'OD').length;
      const dayScore = presentPeriods / 5;
      const total = prof.totalWorkingDays || 78;
      const effectivePresent = prof.presentDays + prof.odDays;
      // Blend smoothly with existing working days for realistic percentage updates
      const recalculated = Number((((effectivePresent + dayScore) / (total + 1)) * 100).toFixed(1));
      prof.attendancePercentage = Math.min(100, Math.max(0, recalculated));
    });
    this.persist();
  }

  // Persist password change for staff / admin
  changePassword(newPassword: string) {
    const clean = newPassword.trim();
    if (!clean) return;
    this.currentUser.password = clean;
    this.currentUser.mustChangePassword = false;
    const match = this.users.find(u => u.id === this.currentUser.id);
    if (match) {
      match.password = clean;
      match.mustChangePassword = false;
    }
    this.persist();
  }

  // Dispatch real shortage alert notifications to at-risk students
  dispatchShortageAlerts(studentIds: string[]): number {
    let sent = 0;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    studentIds.forEach(id => {
      const prof = this.studentProfiles[id];
      if (!prof) return;
      sent++;
      this.notifications = [
        {
          id: `notif-shortage-${Date.now()}-${sent}`,
          userId: id,
          title: `Attendance Shortage Alert (${prof.attendancePercentage}%)`,
          message: `Your current attendance is ${prof.attendancePercentage}%, which is below the 75.0% university exam eligibility cutoff. Please meet ${prof.mentorName || this.config.inchargeName} immediately.`,
          type: 'warning',
          timestamp: nowTime,
          read: false
        },
        ...this.notifications
      ];
    });

    if (sent > 0) {
      this.notifications = [
        {
          id: `notif-audit-${Date.now()}`,
          userId: this.currentUser.id,
          title: `Shortage Notices Dispatched (${sent} Student${sent > 1 ? 's' : ''})`,
          message: `Official <75% attendance warning alerts sent to ${sent} at-risk student portal(s) and parent audit log.`,
          type: 'success',
          timestamp: nowTime,
          read: false
        },
        ...this.notifications
      ];
      this.persist();
    }
    return sent;
  }

  // Bulk Student Onboarding with Excel / CSV parsing and automated credentials
  bulkImportStudents(
    newStudents: {
      name: string;
      registerNumber: string;
      section?: string;
      year?: number;
      department?: string;
      email?: string;
      phone?: string;
      password?: string;
    }[],
    dispatchInvitations: boolean = true
  ): { count: number; imported: User[] } {
    const imported: User[] = [];

    newStudents.forEach(s => {
      const regNo = (s.registerNumber || '').trim().toUpperCase();
      if (!regNo) return;

      const studentName = (s.name || 'Student').trim();
      const dept = s.department || this.config.departmentName || 'Master of Computer Applications (MCA)';
      const sec = s.section || this.config.sectionName || 'MCA-A';
      const yr = s.year || 1;
      const pwd = (s.password && s.password.trim()) ? s.password.trim() : regNo; // Password = Register Number by default
      const email = s.email?.trim() || `${regNo.toLowerCase()}@sonatech.ac.in`;
      const phone = s.phone?.trim() || '';

      // Check if student with this Register Number already exists
      let existing = this.users.find(u => u.identifier.toUpperCase() === regNo);
      let user: User;

      if (existing) {
        existing.name = studentName;
        existing.department = dept;
        existing.section = sec;
        existing.year = yr;
        existing.email = email;
        if (phone) existing.phone = phone;
        existing.password = pwd;
        existing.mustChangePassword = false; // Reset password turned off for students
        user = existing;
      } else {
        const newId = `user-stud-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
        user = {
          id: newId,
          name: studentName,
          email,
          phone,
          role: 'student',
          identifier: regNo,
          department: dept,
          section: sec,
          year: yr,
          batch: yr === 1 ? '2025-2027' : '2024-2026',
          password: pwd,
          mustChangePassword: false // Reset password turned off for students
        };
        this.users.push(user);
        this.studentProfiles[newId] = {
          ...user,
          attendancePercentage: 100.0,
          totalWorkingDays: 78,
          presentDays: 78,
          absentDays: 0,
          odDays: 0,
          leaveBalance: {
            casual: 6,
            medical: 5
          },
          mentorName: this.config.inchargeName || 'Class Incharge'
        };
      }

      imported.push(user);

      if (dispatchInvitations) {
        this.dispatchStudentInvitation({
          student: user,
          password: pwd
        });
      }
    });

    this.persist();
    return { count: imported.length, imported };
  }

  // Yearly Cycle: Promote 1st Year to 2nd Year, Relieve 2nd Year
  executeYearlyCycle() {
    let promotedCount = 0;
    let relievedCount = 0;

    this.users = this.users.map(u => {
      if (u.role === 'student') {
        if (u.year === 1) {
          promotedCount++;
          return { ...u, year: 2, batch: '2025-2027 (Promoted to 2nd Year)' };
        } else if (u.year === 2) {
          relievedCount++;
          return { ...u, year: 2, batch: '2024-2026 (Alumni / Relieved)' };
        }
      }
      return u;
    });

    this.persist();
    return { promotedCount, relievedCount };
  }

  // Reset demo data to initial factory state
  resetToInitial() {
    localStorage.clear();
    this.config = DEFAULT_CONFIG;
    this.currentUser = INITIAL_USERS[0];
    this.users = INITIAL_USERS;
    this.studentProfiles = INITIAL_STUDENT_PROFILES;
    this.requests = INITIAL_REQUESTS;
    this.notifications = INITIAL_NOTIFICATIONS;
    this.attendance = INITIAL_ATTENDANCE;
    this.departments = INITIAL_DEPARTMENTS;
    this.sections = INITIAL_SECTIONS;
    this.invitations = INITIAL_INVITATIONS;
    this.isLoggedIn = false;
    this.activePage = 'login';
    this.persist();
  }
}

export const store = new CampusFlowStore();
