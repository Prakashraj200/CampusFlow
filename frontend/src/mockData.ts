import type {
  User,
  StudentProfile,
  ApprovalRequest,
  NotificationItem,
  AttendanceRecord,
  DepartmentInfo,
  SectionInfo,
  StaffInvitationRecord
} from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Academic Administrator (COE)',
    email: 'coe.admin@sonatech.ac.in',
    phone: '0427-4099999',
    role: 'admin',
    identifier: 'ADMIN-COE-01',
    department: 'Office of COE & Administration',
    designation: 'Controller of Examinations',
    password: 'password',
    mustChangePassword: false
  },

  // 1. MCA Faculty & HOD
  {
    id: 'user-staff-hod-mca',
    name: 'Dr. T. Padma',
    email: 'mca@sonatech.ac.in',
    phone: '0427-4099825',
    role: 'hod',
    identifier: 'STAFF-HOD-MCA',
    department: 'Master of Computer Applications',
    section: 'All',
    designation: 'Professor & Head, Department of MCA',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-1',
    name: 'Dr. N. Balakrishnan',
    email: 'balakrishnan.mca@sonatech.ac.in',
    phone: '98421 22334',
    role: 'incharge',
    identifier: 'STAFF-MCA-01',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-2',
    name: 'Dr. S. Aruna',
    email: 'aruna.mca@sonatech.ac.in',
    phone: '98422 33445',
    role: 'incharge',
    identifier: 'STAFF-MCA-02',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-3',
    name: 'Dr. S. Uma',
    email: 'uma.mca@sonatech.ac.in',
    phone: '98423 44556',
    role: 'incharge',
    identifier: 'STAFF-MCA-03',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    designation: 'Assistant Professor & Faculty Mentor',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-4',
    name: 'Prof. A. Suhana Nafais',
    email: 'suhana.mca@sonatech.ac.in',
    phone: '98424 55667',
    role: 'incharge',
    identifier: 'STAFF-MCA-04',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    designation: 'Assistant Professor & Faculty Mentor',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-5',
    name: 'Dr. J. Sujipriya',
    email: 'sujipriya.mca@sonatech.ac.in',
    phone: '98425 11223',
    role: 'incharge',
    identifier: 'STAFF-MCA-05',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    designation: 'Assistant Professor, MCA',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-6',
    name: 'Prof. Dipali Sinha',
    email: 'dipalisinha.mca@sonatech.ac.in',
    phone: '98426 22334',
    role: 'incharge',
    identifier: 'STAFF-MCA-06',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    designation: 'Assistant Professor, MCA',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-7',
    name: 'Prof. P. Mohanapriya',
    email: 'mohanapriya.mca@sonatech.ac.in',
    phone: '98427 33445',
    role: 'incharge',
    identifier: 'STAFF-MCA-07',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    designation: 'Assistant Professor, MCA',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-8',
    name: 'Dr. K. Sasirekha',
    email: 'sasirekha.mca@sonatech.ac.in',
    phone: '98428 44556',
    role: 'incharge',
    identifier: 'STAFF-MCA-08',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    designation: 'Assistant Professor, MCA',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-9',
    name: 'Mr. L. Prasath',
    email: 'prasath.mca@sonatech.ac.in',
    phone: '0427-4099826',
    role: 'incharge',
    identifier: 'STAFF-MCA-09',
    department: 'Master of Computer Applications',
    section: 'MCA Labs',
    designation: 'Laboratory Technical Administrator (CCNA)',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mca-10',
    name: 'Ms. Sri Pallavi Vinjamuri',
    email: 'sripallavi.mca@sonatech.ac.in',
    phone: '0427-4099827',
    role: 'incharge',
    identifier: 'STAFF-MCA-10',
    department: 'Master of Computer Applications',
    section: 'MCA Office',
    designation: 'Department Secretarial Coordinator',
    password: 'password',
    mustChangePassword: false
  },

  // 2. CSE Faculty & HOD
  {
    id: 'user-staff-cse-hod',
    name: 'Dr. B. Sathiyabhama',
    email: 'sathiyabhama@sonatech.ac.in',
    phone: '0427-4099744',
    role: 'hod',
    identifier: 'STAFF-HOD-CSE',
    department: 'Computer Science & Engineering',
    section: 'All',
    designation: 'Professor & Head, CSE',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-cse-1',
    name: 'Dr. A.C. Kaladevi',
    email: 'kaladevi.cse@sonatech.ac.in',
    phone: '98425 66778',
    role: 'incharge',
    identifier: 'STAFF-CSE-01',
    department: 'Computer Science & Engineering',
    section: 'CSE-A',
    designation: 'Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-cse-2',
    name: 'Dr. S. Sakthivel',
    email: 'sakthivel.cse@sonatech.ac.in',
    phone: '98426 77889',
    role: 'incharge',
    identifier: 'STAFF-CSE-02',
    department: 'Computer Science & Engineering',
    section: 'CSE-B',
    designation: 'Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-cse-3',
    name: 'Dr. J. Dhayanithi',
    email: 'dhayanithi.cse@sonatech.ac.in',
    phone: '98427 88990',
    role: 'incharge',
    identifier: 'STAFF-CSE-03',
    department: 'Computer Science & Engineering',
    section: 'CSE-C',
    designation: 'Associate Professor',
    password: 'password',
    mustChangePassword: false
  },

  // 3. IT Faculty & HOD
  {
    id: 'user-staff-it-hod',
    name: 'Dr. J. Akilandeswari',
    email: 'akilandeswari@sonatech.ac.in',
    phone: '0427-4099755',
    role: 'hod',
    identifier: 'STAFF-HOD-IT',
    department: 'Information Technology',
    section: 'All',
    designation: 'Professor & Head, IT & Dean Computing',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-it-1',
    name: 'Dr. G. Senthilkumar',
    email: 'senthilkumar.it@sonatech.ac.in',
    phone: '98428 99001',
    role: 'incharge',
    identifier: 'STAFF-IT-01',
    department: 'Information Technology',
    section: 'IT-A',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-it-2',
    name: 'Dr. M. Jayanthi',
    email: 'jayanthi.it@sonatech.ac.in',
    phone: '98429 11223',
    role: 'incharge',
    identifier: 'STAFF-IT-02',
    department: 'Information Technology',
    section: 'IT-B',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 4. ECE Faculty & HOD
  {
    id: 'user-staff-ece-hod',
    name: 'Dr. R. S. Sabeenian',
    email: 'sabeenian@sonatech.ac.in',
    phone: '0427-4099877',
    role: 'hod',
    identifier: 'STAFF-HOD-ECE',
    department: 'Electronics & Communication Engineering',
    section: 'All',
    designation: 'Professor & Head, ECE',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-ece-1',
    name: 'Dr. K.R. Kavitha',
    email: 'kavitha.ece@sonatech.ac.in',
    phone: '98430 22334',
    role: 'incharge',
    identifier: 'STAFF-ECE-01',
    department: 'Electronics & Communication Engineering',
    section: 'ECE-A',
    designation: 'Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-ece-2',
    name: 'Dr. C.M. Kalaiselvi',
    email: 'kalaiselvi.ece@sonatech.ac.in',
    phone: '98431 33445',
    role: 'incharge',
    identifier: 'STAFF-ECE-02',
    department: 'Electronics & Communication Engineering',
    section: 'ECE-B',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 5. AI & DS Faculty & HOD
  {
    id: 'user-staff-aids-hod',
    name: 'Dr. S. Sakthivel',
    email: 'hod.aids@sonatech.ac.in',
    phone: '0427-4099750',
    role: 'hod',
    identifier: 'STAFF-HOD-AIDS',
    department: 'Artificial Intelligence & Data Science',
    section: 'All',
    designation: 'Professor & Head, AI & DS',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-aids-1',
    name: 'Dr. P. Iyyanar',
    email: 'iyyanar.aids@sonatech.ac.in',
    phone: '98435 77889',
    role: 'incharge',
    identifier: 'STAFF-AIDS-01',
    department: 'Artificial Intelligence & Data Science',
    section: 'AIDS-A',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 6. EEE Faculty & HOD
  {
    id: 'user-staff-eee-hod',
    name: 'Dr. S. Padma',
    email: 'padma.eee@sonatech.ac.in',
    phone: '0427-4099833',
    role: 'hod',
    identifier: 'STAFF-HOD-EEE',
    department: 'Electrical & Electronics Engineering',
    section: 'All',
    designation: 'Professor & Head, EEE',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-eee-1',
    name: 'Dr. R. Arulmozhiyal',
    email: 'arulmozhiyal.eee@sonatech.ac.in',
    phone: '98432 44556',
    role: 'incharge',
    identifier: 'STAFF-EEE-01',
    department: 'Electrical & Electronics Engineering',
    section: 'EEE-A',
    designation: 'Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 7. Mechanical Faculty & HOD
  {
    id: 'user-staff-mech-hod',
    name: 'Dr. D. Senthil Kumar',
    email: 'senthilkumar.mech@sonatech.ac.in',
    phone: '0427-4099811',
    role: 'hod',
    identifier: 'STAFF-HOD-MECH',
    department: 'Mechanical Engineering',
    section: 'All',
    designation: 'Professor & Head, Mechanical',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mech-1',
    name: 'Dr. C. Shanjeevi',
    email: 'shanjeevi.mech@sonatech.ac.in',
    phone: '98433 55667',
    role: 'incharge',
    identifier: 'STAFF-MECH-01',
    department: 'Mechanical Engineering',
    section: 'MECH-A',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 8. Civil Faculty & HOD
  {
    id: 'user-staff-civil-hod',
    name: 'Dr. R. Malathy',
    email: 'malathy.civil@sonatech.ac.in',
    phone: '0427-4099801',
    role: 'hod',
    identifier: 'STAFF-HOD-CIVIL',
    department: 'Civil Engineering',
    section: 'All',
    designation: 'Professor, HOD & Dean - Research',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-civil-1',
    name: 'Dr. K. Jagadeesan',
    email: 'jagadeesan.civil@sonatech.ac.in',
    phone: '98434 66778',
    role: 'incharge',
    identifier: 'STAFF-CIVIL-01',
    department: 'Civil Engineering',
    section: 'CIVIL-A',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 9. Mechatronics Faculty & HOD
  {
    id: 'user-staff-mct-hod',
    name: 'Dr. P. Suresh',
    email: 'suresh.mct@sonatech.ac.in',
    phone: '0427-4099866',
    role: 'hod',
    identifier: 'STAFF-HOD-MCT',
    department: 'Mechatronics Engineering',
    section: 'All',
    designation: 'Professor & Head, Mechatronics',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mct-1',
    name: 'Dr. B. Mohan Kumar',
    email: 'mohankumar.mct@sonatech.ac.in',
    phone: '98436 88990',
    role: 'incharge',
    identifier: 'STAFF-MCT-01',
    department: 'Mechatronics Engineering',
    section: 'MCT-A',
    designation: 'Associate Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 10. MBA Faculty & HOD
  {
    id: 'user-staff-mba-hod',
    name: 'Dr. M. Selvaraj',
    email: 'director.mba@sonatech.ac.in',
    phone: '0427-4099888',
    role: 'hod',
    identifier: 'STAFF-HOD-MBA',
    department: 'Master of Business Administration',
    section: 'All',
    designation: 'Director & Head, MBA',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-staff-mba-1',
    name: 'Dr. P.K. Anjani',
    email: 'anjani.mba@sonatech.ac.in',
    phone: '98437 99001',
    role: 'incharge',
    identifier: 'STAFF-MBA-01',
    department: 'Master of Business Administration',
    section: 'MBA-A',
    designation: 'Professor & Class Incharge',
    password: 'password',
    mustChangePassword: false
  },

  // 11. Student Users (MCA Department)
  {
    id: 'user-stud-prakash',
    name: 'prakashraj A V',
    email: 'prakashraj.mca24@sonatech.ac.in',
    phone: '98401 23456',
    role: 'student',
    identifier: '2503617862221063',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-stud-abishek',
    name: 'Abishek R',
    email: 'abishek.25mca@sonatech.ac.in',
    phone: '98421 11001',
    role: 'student',
    identifier: '25MCA001',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-stud-divya',
    name: 'Divya Bharathi M',
    email: 'divya.25mca@sonatech.ac.in',
    phone: '98421 33003',
    role: 'student',
    identifier: '25MCA002',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-stud-gowtham',
    name: 'Gowtham Raj S',
    email: 'gowtham.25mca@sonatech.ac.in',
    phone: '98421 44004',
    role: 'student',
    identifier: '25MCA003',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false
  },
  {
    id: 'user-stud-harini',
    name: 'Harini Venkatesh',
    email: 'harini.25mca@sonatech.ac.in',
    phone: '98421 55005',
    role: 'student',
    identifier: '25MCA004',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false
  }
];

export const INITIAL_STUDENT_PROFILES: Record<string, StudentProfile> = {
  'user-stud-prakash': {
    id: 'user-stud-prakash',
    name: 'prakashraj A V',
    email: 'prakashraj.mca24@sonatech.ac.in',
    phone: '98401 23456',
    role: 'student',
    identifier: '2503617862221063',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false,
    attendancePercentage: 92.3,
    totalWorkingDays: 78,
    presentDays: 70,
    absentDays: 6,
    odDays: 2,
    leaveBalance: {
      casual: 5,
      medical: 5
    },
    mentorName: 'Dr. N. Balakrishnan'
  },
  'user-stud-abishek': {
    id: 'user-stud-abishek',
    name: 'Abishek R',
    email: 'abishek.25mca@sonatech.ac.in',
    phone: '98421 11001',
    role: 'student',
    identifier: '25MCA001',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false,
    attendancePercentage: 94.9,
    totalWorkingDays: 78,
    presentDays: 73,
    absentDays: 4,
    odDays: 1,
    leaveBalance: {
      casual: 6,
      medical: 5
    },
    mentorName: 'Dr. N. Balakrishnan'
  },
  'user-stud-divya': {
    id: 'user-stud-divya',
    name: 'Divya Bharathi M',
    email: 'divya.25mca@sonatech.ac.in',
    phone: '98421 33003',
    role: 'student',
    identifier: '25MCA002',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false,
    attendancePercentage: 73.1,
    totalWorkingDays: 78,
    presentDays: 57,
    absentDays: 21,
    odDays: 0,
    leaveBalance: {
      casual: 2,
      medical: 4
    },
    mentorName: 'Dr. N. Balakrishnan'
  },
  'user-stud-gowtham': {
    id: 'user-stud-gowtham',
    name: 'Gowtham Raj S',
    email: 'gowtham.25mca@sonatech.ac.in',
    phone: '98421 44004',
    role: 'student',
    identifier: '25MCA003',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false,
    attendancePercentage: 85.9,
    totalWorkingDays: 78,
    presentDays: 67,
    absentDays: 11,
    odDays: 0,
    leaveBalance: {
      casual: 4,
      medical: 5
    },
    mentorName: 'Dr. S. Aruna'
  },
  'user-stud-harini': {
    id: 'user-stud-harini',
    name: 'Harini Venkatesh',
    email: 'harini.25mca@sonatech.ac.in',
    phone: '98421 55005',
    role: 'student',
    identifier: '25MCA004',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    year: 2,
    batch: '2024-2026',
    password: 'password',
    mustChangePassword: false,
    attendancePercentage: 71.8,
    totalWorkingDays: 78,
    presentDays: 56,
    absentDays: 22,
    odDays: 0,
    leaveBalance: {
      casual: 1,
      medical: 3
    },
    mentorName: 'Dr. S. Aruna'
  }
};

export const INITIAL_REQUESTS: ApprovalRequest[] = [
  {
    id: 'req-seed-od-2041',
    referenceNumber: 'SCT/MCA/2026/OD-2041',
    studentId: 'user-stud-prakash',
    studentName: 'prakashraj A V',
    registerNumber: '2503617862221063',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    type: 'OD',
    category: 'Interview',
    organization: 'Infosys Limited, Bangalore Development Centre',
    startDate: '2026-12-02',
    endDate: '2026-12-03',
    totalDays: 2,
    reason: 'Shortlisted for Systems Engineer Specialist technical & HR interview drive.',
    letterFileName: 'Infosys_Campus_SE_Round2_CallLetter.pdf',
    letterFileUrl: '#',
    status: 'approved',
    currentApprover: 'completed',
    appliedAt: '01 Dec 2026, 09:30 am',
    officialRemarks: 'Placement drive verified. Sanctioned with full attendance credit.',
    decisionMessage: 'HOD has officially approved your OD application for Infosys Limited, Bangalore Development Centre. You are permitted to attend. Official pass generated.',
    aiAnalysis: {
      category: 'Interview',
      urgency: 'Normal',
      ocrDetectedText: 'Technical Interview & Hands-on Coding at Infosys Electronic City',
      extractedDetails: {
        organization: 'Infosys Limited',
        eventDates: '2026-12-02 to 2026-12-03',
        purpose: 'Placement Drive Technical Interview'
      },
      anomalies: [],
      shortageRisk: false,
      predictedAttendanceAfterApproval: 92.5
    },
    history: [
      {
        stage: 'Class Incharge',
        approverName: 'Dr. N. Balakrishnan',
        decision: 'approved',
        remarks: 'Verified Infosys call letter and attendance eligibility (92.3%). Recommended to HOD.',
        timestamp: '01/12/26, 11:15 am'
      },
      {
        stage: 'HOD',
        approverName: 'Dr. T. Padma',
        decision: 'approved',
        remarks: 'Placement drive verified. Sanctioned with full attendance credit.',
        timestamp: '01/12/26, 03:40 pm'
      }
    ]
  },
  {
    id: 'req-seed-od-2042',
    referenceNumber: 'SCT/MCA/2026/OD-2042',
    studentId: 'user-stud-abishek',
    studentName: 'Abishek R',
    registerNumber: '25MCA001',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    type: 'OD',
    category: 'Paper Presentation',
    organization: 'Anna University, CEG Campus, Chennai',
    startDate: '2026-12-04',
    endDate: '2026-12-05',
    totalDays: 2,
    reason: 'Oral paper presentation on "Federated Learning in Edge AI" at ICET-2026.',
    letterFileName: 'AnnaUniv_ICET_PaperAcceptance.pdf',
    letterFileUrl: '#',
    status: 'pending_hod',
    currentApprover: 'hod',
    appliedAt: '01 Dec 2026, 02:10 pm',
    aiAnalysis: {
      category: 'Paper Presentation',
      urgency: 'Normal',
      ocrDetectedText: 'Accepted research paper for oral presentation at CEG Campus, Chennai.',
      extractedDetails: {
        organization: 'Anna University, Chennai',
        eventDates: '2026-12-04 to 2026-12-05',
        purpose: 'International Conference Paper Presentation'
      },
      anomalies: [],
      shortageRisk: false,
      predictedAttendanceAfterApproval: 95.0
    },
    history: [
      {
        stage: 'Class Incharge',
        approverName: 'Dr. N. Balakrishnan',
        decision: 'approved',
        remarks: 'Paper acceptance PDF verified. Forwarded to HOD for final sanction.',
        timestamp: '02/12/26, 10:05 am'
      }
    ]
  },
  {
    id: 'req-seed-od-2043',
    referenceNumber: 'SCT/MCA/2026/OD-2043',
    studentId: 'user-stud-divya',
    studentName: 'Divya Bharathi M',
    registerNumber: '25MCA002',
    department: 'Master of Computer Applications',
    section: 'MCA-A',
    year: 2,
    type: 'OD',
    category: 'Hackathon',
    organization: 'PSG College of Technology, Coimbatore',
    startDate: '2026-12-07',
    endDate: '2026-12-08',
    totalDays: 2,
    reason: 'Selected as finalist for 24-Hour National Smart Innovation Hackathon.',
    letterFileName: 'PSGTech_Hackathon_Invitation.pdf',
    letterFileUrl: '#',
    status: 'pending_incharge',
    currentApprover: 'incharge',
    appliedAt: '02 Dec 2026, 11:20 am',
    aiAnalysis: {
      category: 'Hackathon',
      urgency: 'High',
      ocrDetectedText: 'Finalist invitation for National Level 24-Hour Hackathon at PSG Tech.',
      extractedDetails: {
        organization: 'PSG College of Technology',
        eventDates: '2026-12-07 to 2026-12-08',
        purpose: 'National Level Hackathon'
      },
      anomalies: ['Attendance Warning: Current attendance 73.1% is below 75% cutoff'],
      shortageRisk: true,
      predictedAttendanceAfterApproval: 73.8
    },
    history: []
  },
  {
    id: 'req-seed-lv-2044',
    referenceNumber: 'SCT/MCA/2026/LV-2044',
    studentId: 'user-stud-gowtham',
    studentName: 'Gowtham Raj S',
    registerNumber: '25MCA003',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    year: 2,
    type: 'LEAVE',
    category: 'Medical Leave',
    startDate: '2026-12-02',
    endDate: '2026-12-02',
    totalDays: 1,
    reason: 'Viral fever and medical consultation advised rest for one day.',
    letterFileName: 'Medical_Certificate_Prescription.pdf',
    status: 'pending_incharge',
    currentApprover: 'incharge',
    appliedAt: '02 Dec 2026, 08:45 am',
    aiAnalysis: {
      category: 'Medical Leave',
      urgency: 'High',
      anomalies: [],
      shortageRisk: false,
      predictedAttendanceAfterApproval: 84.8
    },
    history: []
  },
  {
    id: 'req-seed-lv-2045',
    referenceNumber: 'SCT/MCA/2026/LV-2045',
    studentId: 'user-stud-harini',
    studentName: 'Harini Venkatesh',
    registerNumber: '25MCA004',
    department: 'Master of Computer Applications',
    section: 'MCA-B',
    year: 2,
    type: 'LEAVE',
    category: 'Casual Leave',
    startDate: '2026-11-27',
    endDate: '2026-11-28',
    totalDays: 2,
    reason: 'Outstation family function.',
    status: 'rejected',
    currentApprover: 'completed',
    appliedAt: '25 Nov 2026, 04:00 pm',
    officialRemarks: 'Attendance is 71.8% (below 75% exam cutoff). Cannot grant casual leave.',
    aiAnalysis: {
      category: 'Casual Leave',
      urgency: 'Normal',
      anomalies: [
        'Weekend extension detected: Request is scheduled on a Friday.',
        'Shortage Risk: Predicted attendance after this leave will drop to 70.0% (Below 75%).'
      ],
      shortageRisk: true,
      predictedAttendanceAfterApproval: 70.0
    },
    history: [
      {
        stage: 'Class Incharge',
        approverName: 'Dr. S. Aruna',
        decision: 'rejected',
        remarks: 'Attendance is 71.8% (below 75% exam cutoff). Cannot grant casual leave.',
        timestamp: '26/11/26, 09:50 am'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-seed-1',
    userId: 'user-stud-prakash',
    title: 'OD Approved! 🎉',
    message: 'HOD has officially approved your OD application for Infosys Limited, Bangalore Development Centre. Official QR pass generated.',
    type: 'success',
    timestamp: '03:40 pm',
    read: false,
    requestId: 'req-seed-od-2041'
  },
  {
    id: 'notif-seed-2',
    userId: 'user-staff-mca-1',
    title: 'New OD Request: Divya Bharathi M',
    message: 'Divya Bharathi M (25MCA002) submitted an OD request for PSG Tech Hackathon (2 days). ⚠️ Attendance below 75% flagged.',
    type: 'warning',
    timestamp: '11:20 am',
    read: false,
    requestId: 'req-seed-od-2043'
  },
  {
    id: 'notif-seed-3',
    userId: 'user-staff-hod-mca',
    title: 'OD Forwarded: Abishek R',
    message: 'Dr. N. Balakrishnan recommended and forwarded Abishek R\'s Paper Presentation OD at Anna University.',
    type: 'info',
    timestamp: '10:05 am',
    read: false,
    requestId: 'req-seed-od-2042'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-2026-12-02-user-stud-prakash',
    studentId: 'user-stud-prakash',
    studentName: 'prakashraj A V',
    registerNumber: '2503617862221063',
    section: 'MCA-A',
    date: '2026-12-02',
    status: 'OD',
    period1: 'OD',
    period2: 'OD',
    period3: 'OD',
    period4: 'OD',
    period5: 'OD'
  },
  {
    id: 'att-2026-12-02-user-stud-abishek',
    studentId: 'user-stud-abishek',
    studentName: 'Abishek R',
    registerNumber: '25MCA001',
    section: 'MCA-A',
    date: '2026-12-02',
    status: 'P',
    period1: 'P',
    period2: 'P',
    period3: 'P',
    period4: 'P',
    period5: 'P'
  },
  {
    id: 'att-2026-12-02-user-stud-divya',
    studentId: 'user-stud-divya',
    studentName: 'Divya Bharathi M',
    registerNumber: '25MCA002',
    section: 'MCA-A',
    date: '2026-12-02',
    status: 'A',
    period1: 'P',
    period2: 'P',
    period3: 'A',
    period4: 'A',
    period5: 'A'
  },
  {
    id: 'att-2026-12-02-user-stud-gowtham',
    studentId: 'user-stud-gowtham',
    studentName: 'Gowtham Raj S',
    registerNumber: '25MCA003',
    section: 'MCA-B',
    date: '2026-12-02',
    status: 'L',
    period1: 'L',
    period2: 'L',
    period3: 'L',
    period4: 'L',
    period5: 'L'
  },
  {
    id: 'att-2026-12-02-user-stud-harini',
    studentId: 'user-stud-harini',
    studentName: 'Harini Venkatesh',
    registerNumber: '25MCA004',
    section: 'MCA-B',
    date: '2026-12-02',
    status: 'P',
    period1: 'P',
    period2: 'P',
    period3: 'P',
    period4: 'P',
    period5: 'P'
  }
];

export const INITIAL_DEPARTMENTS: DepartmentInfo[] = [
  {
    id: 'dept-mca',
    code: 'MCA',
    name: 'Master of Computer Applications',
    hodId: 'user-staff-hod-mca',
    hodName: 'Dr. T. Padma',
    hodEmail: 'mca@sonatech.ac.in',
    hodPhone: '0427-4099825',
    hodDesignation: 'Professor & Head, Department of MCA',
    hodStaffId: 'STAFF-HOD-MCA',
    officeLocation: 'MCA Block - Room 204',
    totalStudents: 120,
    totalSections: 2
  },
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    hodId: 'user-staff-cse-hod',
    hodName: 'Dr. B. Sathiyabhama',
    hodEmail: 'sathiyabhama@sonatech.ac.in',
    hodPhone: '0427-4099744',
    hodDesignation: 'Professor & Head, CSE',
    hodStaffId: 'STAFF-HOD-CSE',
    officeLocation: 'CSE Department Block - Ground Floor',
    totalStudents: 240,
    totalSections: 4
  },
  {
    id: 'dept-it',
    code: 'IT',
    name: 'Information Technology',
    hodId: 'user-staff-it-hod',
    hodName: 'Dr. J. Akilandeswari',
    hodEmail: 'akilandeswari@sonatech.ac.in',
    hodPhone: '0427-4099755',
    hodDesignation: 'Professor & Head, IT & Dean Computing',
    hodStaffId: 'STAFF-HOD-IT',
    officeLocation: 'IT Block - 2nd Floor',
    totalStudents: 180,
    totalSections: 3
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    hodId: 'user-staff-ece-hod',
    hodName: 'Dr. R. S. Sabeenian',
    hodEmail: 'sabeenian@sonatech.ac.in',
    hodPhone: '0427-4099877',
    hodDesignation: 'Professor & Head, ECE',
    hodStaffId: 'STAFF-HOD-ECE',
    officeLocation: 'ECE Block - Room 102',
    totalStudents: 240,
    totalSections: 4
  },
  {
    id: 'dept-aids',
    code: 'AI & DS',
    name: 'Artificial Intelligence & Data Science',
    hodId: 'user-staff-aids-hod',
    hodName: 'Dr. S. Sakthivel',
    hodEmail: 'hod.aids@sonatech.ac.in',
    hodPhone: '0427-4099750',
    hodDesignation: 'Professor & Head, AI & DS',
    hodStaffId: 'STAFF-HOD-AIDS',
    officeLocation: 'Advanced Computing Center - Room 301',
    totalStudents: 120,
    totalSections: 2
  },
  {
    id: 'dept-eee',
    code: 'EEE',
    name: 'Electrical & Electronics Engineering',
    hodId: 'user-staff-eee-hod',
    hodName: 'Dr. S. Padma',
    hodEmail: 'padma.eee@sonatech.ac.in',
    hodPhone: '0427-4099833',
    hodDesignation: 'Professor & Head, EEE',
    hodStaffId: 'STAFF-HOD-EEE',
    officeLocation: 'Power Systems Block - Room 105',
    totalStudents: 120,
    totalSections: 2
  },
  {
    id: 'dept-mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    hodId: 'user-staff-mech-hod',
    hodName: 'Dr. D. Senthil Kumar',
    hodEmail: 'senthilkumar.mech@sonatech.ac.in',
    hodPhone: '0427-4099811',
    hodDesignation: 'Professor & Head, Mechanical',
    hodStaffId: 'STAFF-HOD-MECH',
    officeLocation: 'Mechanical Workshop Block',
    totalStudents: 180,
    totalSections: 3
  },
  {
    id: 'dept-civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    hodId: 'user-staff-civil-hod',
    hodName: 'Dr. R. Malathy',
    hodEmail: 'malathy.civil@sonatech.ac.in',
    hodPhone: '0427-4099801',
    hodDesignation: 'Professor, HOD & Dean - Research',
    hodStaffId: 'STAFF-HOD-CIVIL',
    officeLocation: 'Civil Engineering Block - Room 101',
    totalStudents: 120,
    totalSections: 2
  },
  {
    id: 'dept-mct',
    code: 'MCT',
    name: 'Mechatronics Engineering',
    hodId: 'user-staff-mct-hod',
    hodName: 'Dr. P. Suresh',
    hodEmail: 'suresh.mct@sonatech.ac.in',
    hodPhone: '0427-4099866',
    hodDesignation: 'Professor & Head, Mechatronics',
    hodStaffId: 'STAFF-HOD-MCT',
    officeLocation: 'Robotics & Automation Block',
    totalStudents: 120,
    totalSections: 2
  },
  {
    id: 'dept-mba',
    code: 'MBA',
    name: 'Master of Business Administration',
    hodId: 'user-staff-mba-hod',
    hodName: 'Dr. M. Selvaraj',
    hodEmail: 'director.mba@sonatech.ac.in',
    hodPhone: '0427-4099888',
    hodDesignation: 'Director & Head, MBA',
    hodStaffId: 'STAFF-HOD-MBA',
    officeLocation: 'Management Studies Block - Cabin 101',
    totalStudents: 120,
    totalSections: 2
  }
];

export const INITIAL_SECTIONS: SectionInfo[] = [
  {
    id: 'sec-mca-a',
    name: 'MCA-A',
    year: 2,
    departmentId: 'dept-mca',
    inchargeId: 'user-staff-mca-1',
    inchargeName: 'Dr. N. Balakrishnan',
    studentCount: 60
  },
  {
    id: 'sec-mca-b',
    name: 'MCA-B',
    year: 2,
    departmentId: 'dept-mca',
    inchargeId: 'user-staff-mca-2',
    inchargeName: 'Dr. S. Aruna',
    studentCount: 60
  }
];

export const INITIAL_INVITATIONS: StaffInvitationRecord[] = [
  {
    id: 'inv-001',
    userId: 'user-staff-mca-1',
    staffId: 'STAFF-MCA-01',
    staffName: 'Dr. N. Balakrishnan',
    email: 'balakrishnan.mca@sonatech.ac.in',
    phone: '98421 22334',
    department: 'Master of Computer Applications',
    role: 'incharge',
    section: 'MCA-A',
    temporaryPassword: 'password',
    emailSent: true,
    emailSubject: 'Official Invitation: Access Sona College CampusFlow Faculty Portal - Login Credentials',
    emailContentHtml: `Dear Dr. N. Balakrishnan,\n\nYou have been onboarded as Class Incharge for Section MCA-A in CampusFlow.\nYour Portal Login Credentials:\nUsername / Staff ID: STAFF-MCA-01\nPassword: password\nPortal: http://localhost:5174/#login`,
    smsSent: true,
    smsContent: `[Sona College] Dear Dr. N. Balakrishnan, welcome to CampusFlow. Your faculty login: ID: STAFF-MCA-01, Pwd: password. Login at http://localhost:5174/#login`,
    dispatchedAt: '2026-10-21 10:30 AM',
    status: 'Delivered'
  }
];
