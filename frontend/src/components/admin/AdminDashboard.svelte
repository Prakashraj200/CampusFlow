<script lang="ts">
  import { store } from '../../store.svelte';
  import type { User, ApprovalRequest } from '../../types';
  import {
    Building2,
    Users,
    RefreshCw,
    Download,
    Plus,
    CheckCircle2,
    ShieldCheck,
    FileSpreadsheet,
    GraduationCap,
    Search,
    FileText,
    Calendar,
    Eye,
    Sparkles,
    Filter,
    AlertTriangle,
    Layers,
    UserPlus,
    Briefcase,
    Mail,
    Phone,
    KeyRound,
    Copy,
    Check,
    Trash2,
    ExternalLink,
    Send,
    Smartphone,
    Pencil
  } from 'lucide-svelte';
  import BulkUploadModal from './BulkUploadModal.svelte';
  import YearlyCycleModal from './YearlyCycleModal.svelte';
  import AdminStudentDetailModal from './AdminStudentDetailModal.svelte';
  import AdminStudentInvitationModal from './AdminStudentInvitationModal.svelte';
  import AdminStaffRegisterModal from './AdminStaffRegisterModal.svelte';
  import AdminStaffInvitationModal from './AdminStaffInvitationModal.svelte';
  import AdminStaffEditModal from './AdminStaffEditModal.svelte';

  let showBulkModal = $state(false);
  let showCycleModal = $state(false);
  let showStaffRegisterModal = $state(false);
  let selectedStaffForInvite = $state<User | null>(null);
  let selectedStaffForEdit = $state<User | null>(null);
  let selectedStudentForDetail = $state<User | null>(null);
  let selectedStudentForInvite = $state<User | null>(null);

  let activeDeptCode = $state('MCA');
  let copiedStaffId = $state<string | null>(null);

  let searchQuery = $state('');
  let selectedMonth = $state('2026-12'); // YYYY-MM or 'ALL'
  let selectedSectionFilter = $state('ALL'); // 'ALL' | section

  let availableMonthOptions = $derived.by(() => {
    const months = new Set<string>(['2026-12', '2026-11', '2026-10', '2026-09', '2026-08']);
    store.requests.forEach(r => {
      if (r.startDate && r.startDate.length >= 7) {
        months.add(r.startDate.slice(0, 7));
      }
    });
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  });

  function formatMonthValue(val: string): string {
    if (val === 'ALL') return 'All Months (Semester Total)';
    const [yr, mo] = val.split('-');
    const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const idx = parseInt(mo, 10) - 1;
    return `${names[idx] || mo} ${yr}${val === '2026-12' ? ' (Current)' : ''}`;
  }

  let availableSections = $derived.by(() => {
    const secs = new Set<string>(['MCA-A', 'MCA-B']);
    store.users.forEach(u => {
      if (u.role === 'student' && u.section) secs.add(u.section);
    });
    return Array.from(secs).sort();
  });

  let activeSubTab = $derived(store.activeTab); // 'dashboard' | 'admin-students' | 'admin-depts' | 'reports'

  let selectedDept = $derived(
    store.departments.find(d => d.code === activeDeptCode) || store.departments[0] || {
      id: 'dept-mca',
      code: 'MCA',
      name: 'Master of Computer Applications',
      hodId: 'user-staff-hod',
      hodName: 'Head of Department',
      totalStudents: 120,
      totalSections: 2
    }
  );

  let deptStaffList = $derived.by(() => {
    const code = selectedDept.code.toUpperCase();
    const name = selectedDept.name.toLowerCase();
    return store.users.filter(u => 
      (u.role === 'incharge' || u.role === 'hod') &&
      (
        u.department.toLowerCase().includes(name) ||
        u.department.toUpperCase().includes(code) ||
        (u.identifier && u.identifier.toUpperCase().includes(code))
      )
    );
  });

  function copyText(val: string, id: string) {
    navigator.clipboard.writeText(val);
    copiedStaffId = id;
    setTimeout(() => copiedStaffId = null, 2000);
  }

  function handleStaffDirectLogin(user: User) {
    store.unifiedLogin(user.identifier, user.password || 'Staff@123');
  }

  function handleDeleteStaff(userId: string) {
    if (confirm('Are you sure you want to remove this faculty staff member?')) {
      store.deleteFacultyStaff(userId);
    }
  }

  let monthLabel = $derived(formatMonthValue(selectedMonth));

  let allStudents = $derived(
    store.users.filter(u => u.role === 'student')
  );

  let filteredStudents = $derived.by(() => {
    let list = allStudents;

    if (selectedSectionFilter !== 'ALL') {
      list = list.filter(s => (s.section || store.config.sectionName || 'MCA-A') === selectedSectionFilter);
    }

    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.identifier.toLowerCase().includes(q) ||
      (s.section && s.section.toLowerCase().includes(q))
    );
  });

  // Calculate monthly stats per student
  let monthlyStudentRoster = $derived.by(() => {
    return filteredStudents.map(student => {
      const prof = store.studentProfiles[student.id];
      const studentReqs = store.requests.filter(r => 
        (r.studentId === student.id || r.registerNumber === student.identifier)
      );

      const periodReqs = selectedMonth === 'ALL'
        ? studentReqs
        : studentReqs.filter(r => r.startDate.startsWith(selectedMonth));

      const approvedOds = periodReqs.filter(r => r.type === 'OD' && r.status === 'approved');
      const odDays = approvedOds.reduce((sum, r) => sum + r.totalDays, 0);

      const approvedLeaves = periodReqs.filter(r => r.type === 'LEAVE' && r.status === 'approved');
      const leaveDays = approvedLeaves.reduce((sum, r) => sum + r.totalDays, 0);

      const pendingCount = periodReqs.filter(r => r.status.startsWith('pending')).length;
      const att = prof?.attendancePercentage ?? 100.0;

      return {
        id: student.id,
        user: student,
        name: student.name,
        registerNumber: student.identifier,
        section: student.section || store.config.sectionName || 'MCA-A',
        year: student.year || 2,
        odCount: approvedOds.length,
        odDays,
        leaveCount: approvedLeaves.length,
        leaveDays,
        pendingCount,
        attendancePercentage: att,
        status: att >= 75 ? 'Active' : 'Shortage Risk'
      };
    });
  });

  // KPI Metrics for selected month
  let totalMonthlyOdDays = $derived(
    monthlyStudentRoster.reduce((sum, s) => sum + s.odDays, 0)
  );

  let totalMonthlyLeaveDays = $derived(
    monthlyStudentRoster.reduce((sum, s) => sum + s.leaveDays, 0)
  );

  let totalActiveStudentsWithActivity = $derived(
    monthlyStudentRoster.filter(s => s.odDays > 0 || s.leaveDays > 0 || s.pendingCount > 0).length
  );

  let averageAttendance = $derived.by(() => {
    if (monthlyStudentRoster.length === 0) return '100.0';
    const sum = monthlyStudentRoster.reduce((acc, s) => acc + s.attendancePercentage, 0);
    return (sum / monthlyStudentRoster.length).toFixed(1);
  });

  function handleDeleteStudent(studentUser: User) {
    if (confirm(`Are you sure you want to delete ${studentUser.name} (${studentUser.identifier}) from the student directory?`)) {
      store.deleteStudent(studentUser.id);
    }
  }

  function handleClearAllStudents() {
    if (confirm(`Are you sure you want to delete all ${allStudents.length} student records from the directory? You can upload a fresh Excel sheet anytime.`)) {
      store.clearAllStudents();
    }
  }

  function exportCollegeReportsCsv() {
    let csv = "ReferenceNumber,StudentName,RegisterNumber,Type,Category,Organization,StartDate,EndDate,TotalDays,Status\n";
    store.requests.forEach(r => {
      csv += `"${r.referenceNumber}","${r.studentName}","${r.registerNumber}","${r.type}","${r.category}","${r.organization || ''}","${r.startDate}","${r.endDate}",${r.totalDays},"${r.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `CampusFlow_Monthly_OD_Leave_${monthLabel.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
</script>

<div class="space-y-6">

  <!-- Admin Hero Banner -->
  <div class="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
    <div class="absolute top-0 inset-x-0 h-1.5 bg-[#1F4D36]"></div>

    <div class="flex items-start gap-4">
      <div class="w-14 h-14 rounded-2xl bg-[#EFF3EA] border border-[#4A7A32]/30 text-[#1F4D36] flex items-center justify-center font-bold text-2xl shadow-inner shrink-0">
        <Building2 class="w-7 h-7" />
      </div>
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-xl font-bold text-gray-900">{store.currentUser.name}</h1>
          <span class="text-xs font-bold px-2 py-0.5 rounded bg-[#1F4D36] text-white">
            COE & Academic Administration
          </span>
          <span class="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
            {store.currentUser.identifier}
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-1">
          {store.config.collegeName} (Autonomous) • Central Examination & Student OD/Leave Audit
        </p>
        <p class="text-xs text-gray-600 mt-0.5">
          Master Controls: Student Onboarding, Monthly OD & Leave Tracking, Attendance Compliance
        </p>
      </div>
    </div>

    <!-- Quick Action Admin Buttons -->
    <div class="flex flex-wrap items-center gap-2.5">
      <button
        onclick={exportCollegeReportsCsv}
        class="px-4 py-2.5 bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer"
        title="Export Institutional OD & Leave Report as CSV"
      >
        <FileSpreadsheet class="w-4 h-4 text-[#E0B94F]" />
        <span>Export CSV Report</span>
      </button>

      <button
        onclick={() => showBulkModal = true}
        class="px-3.5 py-2.5 bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition cursor-pointer"
      >
        <Users class="w-4 h-4 text-white" />
        <span>Bulk CSV Import</span>
      </button>

      <button
        onclick={() => showCycleModal = true}
        class="px-3.5 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition cursor-pointer"
      >
        <RefreshCw class="w-3.5 h-3.5 text-[#1F4D36]" />
        <span>Yearly Rollover</span>
      </button>
    </div>
  </div>

  <!-- Key Metrics Row (Dynamic for Selected Month) -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Enrolled Students</span>
      <p class="text-3xl font-extrabold text-[#1F4D36] mt-1">{allStudents.length}</p>
      <p class="text-xs text-emerald-700 mt-1 font-semibold">{totalActiveStudentsWithActivity} with active applications</p>
    </div>

    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Approved OD Days</span>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">{monthLabel}</span>
      </div>
      <p class="text-3xl font-extrabold text-[#4A7A32] mt-1">{totalMonthlyOdDays} Days</p>
      <p class="text-xs text-gray-500 mt-1">Credited as official present in ERP</p>
    </div>

    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Leaves Taken</span>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">{monthLabel}</span>
      </div>
      <p class="text-3xl font-extrabold text-amber-800 mt-1">{totalMonthlyLeaveDays} Days</p>
      <p class="text-xs text-gray-500 mt-1">Casual & Medical leaves recorded</p>
    </div>

    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Avg Attendance</span>
      <p class="text-3xl font-extrabold text-[#1F4D36] mt-1">{averageAttendance}%</p>
      <p class="text-xs text-emerald-700 mt-1 font-semibold">Semester Exam Cutoff: 75%</p>
    </div>
  </div>

  <!-- Navigation Tabs for Admin Sections -->
  <div class="border-b border-gray-200">
    <nav class="flex space-x-4 text-xs font-bold">
      <button
        onclick={() => store.activeTab = 'admin-students'}
        class="py-2.5 px-3 border-b-2 transition cursor-pointer {activeSubTab === 'admin-students' ? 'border-[#1F4D36] text-[#1F4D36]' : 'border-transparent text-gray-500 hover:text-gray-700'}"
      >
        Student Module & Monthly Tracking
      </button>
      <button
        onclick={() => store.activeTab = 'reports'}
        class="py-2.5 px-3 border-b-2 transition cursor-pointer {activeSubTab === 'reports' ? 'border-[#1F4D36] text-[#1F4D36]' : 'border-transparent text-gray-500 hover:text-gray-700'}"
      >
        Monthly OD & Leave Reports
      </button>
      <button
        onclick={() => store.activeTab = 'dashboard'}
        class="py-2.5 px-3 border-b-2 transition cursor-pointer {activeSubTab === 'dashboard' ? 'border-[#1F4D36] text-[#1F4D36]' : 'border-transparent text-gray-500 hover:text-gray-700'}"
      >
        Recent Approvals & Audit Trail
      </button>
      <button
        onclick={() => store.activeTab = 'admin-depts'}
        class="py-2.5 px-3 border-b-2 transition cursor-pointer {activeSubTab === 'admin-depts' ? 'border-[#1F4D36] text-[#1F4D36]' : 'border-transparent text-gray-500 hover:text-gray-700'}"
      >
        Departments & Staff Hierarchy
      </button>
    </nav>
  </div>

  <!-- TAB 1: Student Module & Monthly Activity Tracking -->
  {#if activeSubTab === 'admin-students'}
    <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-5">
      
      <!-- Filter Bar -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#EFF3EA]/50 p-4 rounded-xl border border-gray-200/80">
        <div>
          <h2 class="text-sm font-black text-gray-900">Student Directory & Monthly Activity</h2>
          <p class="text-xs text-gray-500 mt-0.5">Track monthly On-Duty and Leave counts for each student with instant activity inspection</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          
          <!-- Month Filter -->
          <div class="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-2xs">
            <Calendar class="w-3.5 h-3.5 text-[#1F4D36]" />
            <select
              bind:value={selectedMonth}
              class="text-xs font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
            >
              {#each availableMonthOptions as m}
                <option value={m}>{formatMonthValue(m)}</option>
              {/each}
              <option value="ALL">All Months (Semester Total)</option>
            </select>
          </div>

          <!-- Section Filter -->
          <div class="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-2xs">
            <Filter class="w-3.5 h-3.5 text-gray-500" />
            <select
              bind:value={selectedSectionFilter}
              class="text-xs font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Sections</option>
              {#each availableSections as sec}
                <option value={sec}>Section {sec}</option>
              {/each}
            </select>
          </div>

          <!-- Search Input -->
          <div class="relative w-48 sm:w-56">
            <input
              type="text"
              bind:value={searchQuery}
              placeholder="Search name or reg no..."
              class="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium"
            />
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          </div>

          <!-- Upload Student Excel / CSV Button -->
          <button
            onclick={() => showBulkModal = true}
            class="px-3.5 py-1.5 bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            title="Upload Excel or CSV roster with Register Numbers"
          >
            <Users class="w-3.5 h-3.5 text-white" />
            <span>Upload Student Excel / CSV</span>
          </button>

          <!-- Export CSV Button -->
          <button
            onclick={exportCollegeReportsCsv}
            class="px-3.5 py-1.5 bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            title="Export CSV report"
          >
            <Download class="w-3.5 h-3.5 text-[#E0B94F]" />
            <span>Export CSV</span>
          </button>

          <!-- Clear All Students Button -->
          {#if allStudents.length > 0}
            <button
              onclick={handleClearAllStudents}
              class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold rounded-xl shadow-2xs flex items-center gap-1.5 transition cursor-pointer"
              title="Delete all records from the student directory"
            >
              <Trash2 class="w-3.5 h-3.5 text-rose-600" />
              <span>Clear Directory</span>
            </button>
          {/if}
        </div>
      </div>

      <!-- Students Table or Empty State -->
      {#if monthlyStudentRoster.length === 0}
        <div class="p-10 text-center bg-gray-50/70 rounded-2xl border-2 border-dashed border-gray-200 space-y-3">
          <div class="w-14 h-14 rounded-2xl bg-emerald-100/80 text-[#1F4D36] flex items-center justify-center mx-auto text-2xl shadow-inner">
            🎓
          </div>
          <div>
            <h3 class="text-sm font-black text-gray-900">Student Directory is Clean & Empty</h3>
            <p class="text-xs text-gray-500 mt-1 max-w-md mx-auto">
              All dummy student records have been deleted. Click below to upload your official Sona College Excel/CSV sheet with real student Register Numbers.
            </p>
          </div>
          <div class="pt-2">
            <button
              onclick={() => showBulkModal = true}
              class="px-5 py-2.5 bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-black rounded-xl shadow-md inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Users class="w-4 h-4 text-[#E0B94F]" />
              <span>+ Upload Student Excel / CSV Sheet</span>
            </button>
          </div>
        </div>
      {:else}
        <div class="border border-gray-200 rounded-xl overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-gray-50 text-gray-600 font-bold border-b border-gray-200 uppercase text-[11px] tracking-wider">
              <tr>
                <th class="py-3 px-4">Register Number</th>
                <th class="py-3 px-4">Student Name</th>
                <th class="py-3 px-4">Section & Year</th>
                <th class="py-3 px-4">ODs Taken ({monthLabel})</th>
                <th class="py-3 px-4">Leaves Taken ({monthLabel})</th>
                <th class="py-3 px-4">Attendance %</th>
                <th class="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 font-medium">
              {#each monthlyStudentRoster as s}
                <tr class="hover:bg-emerald-50/40 transition">
                  <td class="py-3 px-4 font-mono font-bold text-[#1F4D36]">{s.registerNumber}</td>
                  <td class="py-3 px-4 text-gray-900 font-bold">{s.name}</td>
                  <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[11px] font-semibold">
                      {s.section} (Yr {s.year})
                    </span>
                  </td>

                  <!-- Monthly OD Count & Days -->
                  <td class="py-3 px-4">
                    {#if s.odDays > 0}
                      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200">
                        <Sparkles class="w-3.5 h-3.5 text-[#E0B94F]" />
                        {s.odCount} OD ({s.odDays} Day{s.odDays > 1 ? 's' : ''})
                      </span>
                    {:else}
                      <span class="text-gray-400 text-xs">0 OD Days</span>
                    {/if}
                  </td>

                  <!-- Monthly Leave Count & Days -->
                  <td class="py-3 px-4">
                    {#if s.leaveDays > 0}
                      <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold text-xs border border-amber-200">
                        <Calendar class="w-3.5 h-3.5 text-amber-600" />
                        {s.leaveCount} Leave ({s.leaveDays} Day{s.leaveDays > 1 ? 's' : ''})
                      </span>
                    {:else}
                      <span class="text-gray-400 text-xs">0 Leave Days</span>
                    {/if}
                  </td>

                  <!-- Attendance % -->
                  <td class="py-3 px-4">
                    <span class="font-extrabold {s.attendancePercentage < 75 ? 'text-rose-600' : 'text-[#1F4D36]'}">
                      {s.attendancePercentage.toFixed(1)}%
                    </span>
                    <span class="text-[10px] block {s.attendancePercentage < 75 ? 'text-rose-500 font-bold' : 'text-emerald-700'}">
                      {s.attendancePercentage < 75 ? '⚠️ Shortage Risk' : 'Exam Eligible'}
                    </span>
                  </td>

                  <!-- Actions: Invite, View Activity, Delete -->
                  <td class="py-3 px-4 text-center">
                    <div class="flex items-center justify-center gap-1.5">
                      <button
                        onclick={() => selectedStudentForInvite = s.user}
                        class="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                        title="Dispatch Student Portal Invitation & Credentials"
                      >
                        <Mail class="w-3 h-3 text-amber-700" />
                        <span>Invite</span>
                      </button>

                      <button
                        onclick={() => selectedStudentForDetail = s.user}
                        class="px-2.5 py-1 bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] rounded-lg font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                        title="View all OD and Leave applications for this student"
                      >
                        <Eye class="w-3 h-3" />
                        <span>View Activity</span>
                      </button>

                      <button
                        onclick={() => handleDeleteStudent(s.user)}
                        class="p-1 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete this student record"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}

    </div>

  <!-- TAB 2: Institutional Monthly OD & Leave Reports -->
  {:else if activeSubTab === 'reports'}
    <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-6">
      
      <!-- Report Header Banner with CSV Export Button -->
      <div class="bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] p-6 rounded-2xl text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold text-[#E0B94F] uppercase tracking-wider mb-1">
            <FileText class="w-4 h-4" />
            Official COE Audit Documentation
          </div>
          <h2 class="text-xl sm:text-2xl font-black text-white tracking-tight">
            Monthly OD & Leave Institutional Report
          </h2>
          <p class="text-xs text-emerald-100/90 mt-0.5">
            Audit-ready institutional summary with student attendance impact and CSV spreadsheet export
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <!-- Month Selector -->
          <div class="bg-white/10 backdrop-blur-md px-3 py-2 rounded-xl border border-white/20">
            <select
              bind:value={selectedMonth}
              class="text-xs font-bold text-white bg-transparent focus:outline-none cursor-pointer"
            >
              {#each availableMonthOptions as m}
                <option value={m} class="text-gray-900">{formatMonthValue(m)}</option>
              {/each}
              <option value="ALL" class="text-gray-900">All Months (Semester Total)</option>
            </select>
          </div>

          <!-- Large Export CSV Button -->
          <button
            onclick={exportCollegeReportsCsv}
            class="px-5 py-3 rounded-xl bg-[#E0B94F] hover:bg-[#d4ad40] text-[#1F4D36] font-black text-xs shadow-lg flex items-center gap-2 transition cursor-pointer"
          >
            <FileSpreadsheet class="w-4 h-4 text-[#1F4D36]" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      <!-- Institutional Analytics Summary -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
          <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Report Period</span>
          <p class="text-lg font-black text-gray-900">{monthLabel}</p>
          <p class="text-xs text-gray-500">Department: {store.config.departmentName}</p>
        </div>

        <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
          <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Total OD Days Sanctioned</span>
          <p class="text-lg font-black text-[#1F4D36]">{totalMonthlyOdDays} Days</p>
          <p class="text-xs text-gray-500">Attendance marked as OD in college registers</p>
        </div>

        <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
          <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Leave Absences</span>
          <p class="text-lg font-black text-amber-800">{totalMonthlyLeaveDays} Days</p>
          <p class="text-xs text-gray-500">Casual and Medical leaves verified</p>
        </div>
      </div>

      <!-- Live Roster Table Preview -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider">
            Student Summary for {monthLabel}
          </h3>
          <span class="text-xs text-gray-500">
            {monthlyStudentRoster.length} Student Records Included in Report
          </span>
        </div>

        <div class="border border-gray-200 rounded-xl overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-gray-50 text-gray-600 font-bold border-b border-gray-200">
              <tr>
                <th class="py-3 px-4">Register Number</th>
                <th class="py-3 px-4">Student Name</th>
                <th class="py-3 px-4">Section</th>
                <th class="py-3 px-4">OD Requests</th>
                <th class="py-3 px-4">OD Days</th>
                <th class="py-3 px-4">Leave Days</th>
                <th class="py-3 px-4">Attendance %</th>
                <th class="py-3 px-4 text-center">Audit Dossier</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 font-medium">
              {#each monthlyStudentRoster as s}
                <tr class="hover:bg-gray-50/60">
                  <td class="py-3 px-4 font-mono font-bold text-[#1F4D36]">{s.registerNumber}</td>
                  <td class="py-3 px-4 text-gray-900 font-bold">{s.name}</td>
                  <td class="py-3 px-4">{s.section}</td>
                  <td class="py-3 px-4 font-bold text-[#1F4D36]">{s.odCount} Requests</td>
                  <td class="py-3 px-4 font-bold text-[#1F4D36]">{s.odDays} Days</td>
                  <td class="py-3 px-4 font-bold text-amber-800">{s.leaveDays} Days</td>
                  <td class="py-3 px-4 font-bold {s.attendancePercentage < 75 ? 'text-rose-600' : 'text-[#1F4D36]'}">
                    {s.attendancePercentage.toFixed(1)}%
                  </td>
                  <td class="py-3 px-4 text-center">
                    <button
                      onclick={() => selectedStudentForDetail = s.user}
                      class="px-2.5 py-1 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 mx-auto transition cursor-pointer"
                    >
                      <Eye class="w-3 h-3 text-[#4A7A32]" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

    </div>

  <!-- TAB 3: Departments & Staff Hierarchy -->
  {:else if activeSubTab === 'admin-depts'}
    <div class="space-y-6">
      
      <!-- Header Row with Register Staff CTA -->
      <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-base font-black text-gray-900">Departments & Faculty Staff Management</h2>
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EFF3EA] text-[#1F4D36] border border-[#4A7A32]/30">
              {store.departments.length} Departments
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-0.5">
            Manage Heads of Department (HOD), Class Incharges, and assign portal login credentials (Staff ID & Password)
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            onclick={() => showStaffRegisterModal = true}
            class="px-4 py-2.5 bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-black rounded-xl shadow-md flex items-center gap-2 transition cursor-pointer"
          >
            <UserPlus class="w-4 h-4 text-[#E0B94F]" />
            <span>+ Register Faculty / Staff</span>
          </button>
        </div>
      </div>

      <!-- Department Ribbon Pills (Clickable to switch department) -->
      <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-4">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
          Select Department to View Leadership & Register Staff:
        </span>
        <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {#each store.departments as dept}
            <button
              type="button"
              onclick={() => activeDeptCode = dept.code}
              class="px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2.5 shrink-0 cursor-pointer border {activeDeptCode === dept.code ? 'bg-[#1F4D36] text-white border-[#1F4D36] shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-emerald-50 hover:border-emerald-200'}"
            >
              <span class="px-1.5 py-0.5 rounded text-[10px] font-black {activeDeptCode === dept.code ? 'bg-[#E0B94F] text-[#1F4D36]' : 'bg-gray-200 text-gray-800'}">
                {dept.code}
              </span>
              <span>{dept.name}</span>
            </button>
          {/each}
        </div>
      </div>

      <!-- Selected Department Overview Banner -->
      <div class="bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-xs font-black px-2 py-0.5 rounded-full bg-[#E0B94F] text-[#1F4D36]">
              {selectedDept.code}
            </span>
            <span class="text-xs text-emerald-200 font-semibold">{selectedDept.officeLocation || 'Main Academic Block'}</span>
          </div>
          <h3 class="text-xl font-black text-white">{selectedDept.name}</h3>
          <p class="text-xs text-emerald-100/80 mt-1">
            Total Sections: <strong>{selectedDept.totalSections}</strong> • Enrolled Students: <strong>{selectedDept.totalStudents}</strong> • Faculty Count: <strong>{deptStaffList.length}</strong>
          </p>
        </div>

        <button
          type="button"
          onclick={() => showStaffRegisterModal = true}
          class="px-4 py-2.5 bg-[#E0B94F] hover:bg-[#d4ad40] text-[#1F4D36] text-xs font-black rounded-xl shadow-lg flex items-center gap-2 transition cursor-pointer self-start md:self-auto shrink-0"
        >
          <UserPlus class="w-4 h-4 text-[#1F4D36]" />
          <span>+ Register New Staff for {selectedDept.code}</span>
        </button>
      </div>

      <!-- HOD Primary Details Card -->
      <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-4">
        <div class="flex items-center justify-between border-b border-gray-100 pb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-sm">
              👑
            </div>
            <div>
              <h4 class="text-sm font-black text-gray-900">Head of Department (HOD) - Primary Details</h4>
              <p class="text-xs text-gray-500">Stage 3 Authority: Final OD/Leave Approver & Digital Pass Issuer</p>
            </div>
          </div>
          <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            HOD Level Approver
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
            <span class="text-gray-500 font-semibold uppercase tracking-wider text-[10px] block">HOD Full Name</span>
            <p class="text-sm font-black text-gray-900">
              {selectedDept.code === 'MCA' ? (store.config.hodName || selectedDept.hodName) : selectedDept.hodName}
            </p>
            <span class="text-[11px] text-gray-500 block">
              {selectedDept.code === 'MCA' ? (store.config.hodDesignation || selectedDept.hodDesignation || 'Professor & Head') : (selectedDept.hodDesignation || 'Professor & Head')}
            </span>
          </div>

          <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
            <span class="text-gray-500 font-semibold uppercase tracking-wider text-[10px] block">HOD Staff ID (Username)</span>
            <div class="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-gray-200">
              <span class="font-mono font-bold text-[#1F4D36] text-xs">
                {selectedDept.hodStaffId || `STAFF-HOD-${selectedDept.code}`}
              </span>
              <button
                type="button"
                onclick={() => copyText(selectedDept.hodStaffId || `STAFF-HOD-${selectedDept.code}`, 'hod-id')}
                class="text-gray-400 hover:text-[#1F4D36] cursor-pointer"
                title="Copy Staff ID"
              >
                {#if copiedStaffId === 'hod-id'}
                  <Check class="w-3.5 h-3.5 text-emerald-600" />
                {:else}
                  <Copy class="w-3.5 h-3.5" />
                {/if}
              </button>
            </div>
            <span class="text-[10px] text-gray-400 block">Password: Staff@123 / password</span>
          </div>

          <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
            <span class="text-gray-500 font-semibold uppercase tracking-wider text-[10px] block">Official Email</span>
            <p class="font-medium text-gray-800 break-all">
              {selectedDept.hodEmail || `hod.${selectedDept.code.toLowerCase()}@sonatech.ac.in`}
            </p>
            <span class="text-[11px] text-gray-500 flex items-center gap-1">
              <Phone class="w-3 h-3 text-gray-400" />
              {selectedDept.hodPhone || '+91 94432 55667'}
            </span>
          </div>

          <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 flex flex-col justify-between">
            <div>
              <span class="text-gray-500 font-semibold uppercase tracking-wider text-[10px] block">Office / Cabin</span>
              <p class="font-bold text-gray-800">{selectedDept.officeLocation || `${selectedDept.code} Block`}</p>
            </div>

            <!-- 1-Click Test Login, Invite, and Edit for HOD -->
            <div class="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onclick={() => {
                  const hodUser = store.users.find(u => u.role === 'hod' && (u.department.includes(selectedDept.code) || u.department === selectedDept.name));
                  if (hodUser) {
                    store.unifiedLogin(hodUser.identifier, hodUser.password || 'Staff@123');
                  } else {
                    store.switchRole('hod');
                  }
                }}
                class="flex-1 py-1.5 px-2 bg-[#1F4D36] hover:bg-[#163827] text-white rounded-lg font-bold text-[11px] flex items-center justify-center gap-1 transition cursor-pointer shadow-2xs"
                title="Test Login as HOD"
              >
                <ExternalLink class="w-3.5 h-3.5 text-[#E0B94F]" />
                <span>Login</span>
              </button>

              <button
                type="button"
                onclick={() => {
                  const hodUser = store.users.find(u => u.role === 'hod' && (u.department.includes(selectedDept.code) || u.department === selectedDept.name));
                  if (hodUser) selectedStaffForInvite = hodUser;
                }}
                class="flex-1 py-1.5 px-2 bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] border border-[#4A7A32]/30 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1 transition cursor-pointer"
                title="Dispatch official Invitation Email & SMS to HOD"
              >
                <Send class="w-3 h-3 text-[#4A7A32]" />
                <span>Invite</span>
              </button>

              <button
                type="button"
                onclick={() => {
                  const hodUser = store.users.find(u => u.role === 'hod' && (u.department.includes(selectedDept.code) || u.department === selectedDept.name));
                  if (hodUser) selectedStaffForEdit = hodUser;
                }}
                class="py-1.5 px-2.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1 transition cursor-pointer"
                title="Edit HOD Phone Number, Email, and Profile"
              >
                <Pencil class="w-3 h-3 text-[#1F4D36]" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Department Faculty & Class Incharges Table -->
      <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div>
            <h4 class="text-sm font-black text-gray-900">
              Department Faculty & Class Incharges ({deptStaffList.length})
            </h4>
            <p class="text-xs text-gray-500">
              Faculty assigned to {selectedDept.name} with active Staff ID login access
            </p>
          </div>

          <button
            type="button"
            onclick={() => showStaffRegisterModal = true}
            class="px-3.5 py-1.5 bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] border border-[#4A7A32]/30 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
          >
            <UserPlus class="w-3.5 h-3.5 text-[#4A7A32]" />
            <span>+ Add Faculty Member</span>
          </button>
        </div>

        {#if deptStaffList.length === 0}
          <div class="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <Users class="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p class="text-xs font-bold text-gray-600">No faculty members currently listed for {selectedDept.name}.</p>
            <p class="text-[11px] text-gray-400 mt-0.5">Click "+ Add Faculty Member" above to register a staff or incharge with their Staff ID.</p>
          </div>
        {:else}
          <div class="border border-gray-200 rounded-xl overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead class="bg-gray-50 text-gray-600 font-bold border-b border-gray-200 uppercase text-[11px] tracking-wider">
                <tr>
                  <th class="py-3 px-4">Staff ID (Username)</th>
                  <th class="py-3 px-4">Faculty Name</th>
                  <th class="py-3 px-4">Role & Designation</th>
                  <th class="py-3 px-4">Section</th>
                  <th class="py-3 px-4">Official Contact</th>
                  <th class="py-3 px-4">Login Password</th>
                  <th class="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 font-medium">
                {#each deptStaffList as staff}
                  <tr class="hover:bg-emerald-50/30 transition">
                    <!-- Staff ID -->
                    <td class="py-3 px-4">
                      <div class="flex items-center gap-1.5 font-mono font-bold text-[#1F4D36]">
                        <span>{staff.identifier}</span>
                        <button
                          type="button"
                          onclick={() => copyText(staff.identifier, staff.id)}
                          class="text-gray-400 hover:text-[#1F4D36] cursor-pointer"
                          title="Copy Staff ID"
                        >
                          {#if copiedStaffId === staff.id}
                            <Check class="w-3.5 h-3.5 text-emerald-600" />
                          {:else}
                            <Copy class="w-3.5 h-3.5" />
                          {/if}
                        </button>
                      </div>
                    </td>

                    <!-- Faculty Name -->
                    <td class="py-3 px-4">
                      <span class="font-bold text-gray-900 block">
                        {staff.name || (staff.role === 'hod' ? (store.config.hodName || 'Head of Department') : (store.config.inchargeName || 'Class Incharge'))}
                      </span>
                    </td>

                    <!-- Role & Designation -->
                    <td class="py-3 px-4">
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold {staff.role === 'hod' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">
                        {staff.role === 'hod' ? '👑 HOD' : '👨‍🏫 Incharge'}
                      </span>
                      <span class="text-[11px] text-gray-500 block mt-0.5">
                        {staff.designation || (staff.role === 'hod' ? 'Professor & Head' : 'Assistant Professor')}
                      </span>
                    </td>

                    <!-- Section -->
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[11px] font-semibold">
                        {staff.section || (staff.role === 'hod' ? 'All' : `${selectedDept.code}-A`)}
                      </span>
                    </td>

                    <!-- Contact -->
                    <td class="py-3 px-4">
                      <span class="text-gray-800 text-[11px] block">{staff.email}</span>
                      {#if staff.phone}
                        <span class="text-gray-500 text-[10px] block">{staff.phone}</span>
                      {/if}
                    </td>

                    <!-- Password -->
                    <td class="py-3 px-4">
                      <span class="font-mono text-gray-600 bg-gray-100 px-2 py-0.5 rounded text-[11px]">
                        {staff.password || 'Staff@123'}
                      </span>
                    </td>

                    <!-- Actions -->
                    <td class="py-3 px-4 text-center">
                      <div class="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onclick={() => selectedStaffForEdit = staff}
                          class="px-2 py-1 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                          title="Edit Phone Number & Email"
                        >
                          <Pencil class="w-3 h-3 text-gray-600" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onclick={() => selectedStaffForInvite = staff}
                          class="px-2.5 py-1 bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] border border-[#4A7A32]/30 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                          title="Dispatch Email Invitation & SMS Credentials"
                        >
                          <Send class="w-3 h-3 text-[#4A7A32]" />
                          <span>Invite</span>
                        </button>

                        <button
                          type="button"
                          onclick={() => handleStaffDirectLogin(staff)}
                          class="px-2.5 py-1 bg-[#1F4D36] hover:bg-[#163827] text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                          title="Instantly sign in as this staff member"
                        >
                          <ExternalLink class="w-3 h-3 text-[#E0B94F]" />
                          <span>Login</span>
                        </button>

                        {#if staff.role !== 'admin' && staff.id !== store.currentUser.id && staff.id.startsWith('user-faculty-')}
                          <button
                            type="button"
                            onclick={() => handleDeleteStaff(staff.id)}
                            class="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Remove staff member"
                          >
                            <Trash2 class="w-3.5 h-3.5" />
                          </button>
                        {/if}
                      </div>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </div>

      <!-- Recent Invitation Dispatch Log -->
      {#if store.invitations.length > 0}
        <div class="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h4 class="text-sm font-black text-gray-900 flex items-center gap-2">
                <Send class="w-4 h-4 text-[#1F4D36]" />
                Recent Invitation Dispatch History (Faculty & Students)
              </h4>
              <p class="text-xs text-gray-500">Live audit log of onboarding credentials transmitted via institutional Email & SMS</p>
            </div>
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {store.invitations.length} Dispatched
            </span>
          </div>

          <div class="border border-gray-200 rounded-xl overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead class="bg-gray-50 text-gray-600 font-bold border-b border-gray-200 uppercase text-[11px] tracking-wider">
                <tr>
                  <th class="py-2.5 px-4">Recipient Name</th>
                  <th class="py-2.5 px-4">Username (ID / Reg No)</th>
                  <th class="py-2.5 px-4">Department & Role</th>
                  <th class="py-2.5 px-4">Email Delivery</th>
                  <th class="py-2.5 px-4">SMS Delivery</th>
                  <th class="py-2.5 px-4">Dispatched At</th>
                  <th class="py-2.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 font-medium">
                {#each store.invitations.slice(0, 8) as inv}
                  <tr class="hover:bg-gray-50/50">
                    <td class="py-2.5 px-4">
                      <span class="font-bold text-gray-900 block">{inv.staffName}</span>
                    </td>
                    <td class="py-2.5 px-4 font-mono font-bold text-[#1F4D36]">{inv.staffId}</td>
                    <td class="py-2.5 px-4">
                      <span class="text-gray-700">{inv.department}</span>
                      <span class="text-[10px] text-gray-400 block font-semibold">
                        ({inv.role === 'student' ? 'STUDENT' : inv.role.toUpperCase()})
                      </span>
                    </td>
                    <td class="py-2.5 px-4">
                      <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <Check class="w-3.5 h-3.5 text-emerald-600" />
                        {inv.email}
                      </span>
                    </td>
                    <td class="py-2.5 px-4">
                      {#if inv.smsSent && inv.phone}
                        <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <Check class="w-3.5 h-3.5 text-emerald-600" />
                          {inv.phone}
                        </span>
                      {:else}
                        <span class="text-gray-400 text-[11px]">N/A</span>
                      {/if}
                    </td>
                    <td class="py-2.5 px-4 text-gray-500 font-mono text-[11px]">{inv.dispatchedAt}</td>
                    <td class="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onclick={() => {
                          const targetUser = store.users.find(u => u.identifier === inv.staffId || u.id === inv.userId);
                          if (targetUser) {
                            if (targetUser.role === 'student') {
                              selectedStudentForInvite = targetUser;
                            } else {
                              selectedStaffForInvite = targetUser;
                            }
                          }
                        }}
                        class="px-2 py-1 bg-white hover:bg-gray-100 text-[#1F4D36] border border-gray-200 rounded-lg text-[11px] font-bold transition cursor-pointer"
                      >
                        Resend
                      </button>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>
      {/if}

    </div>

  <!-- TAB 4 (Default): Recent Approvals & Audit Trail -->
  {:else}
    <div class="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden">
      <div class="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-sm font-bold text-gray-900">Institutional Approval Records</h2>
          <p class="text-xs text-gray-500">Real-time log of all student On-Duty and Leave applications</p>
        </div>
        
        <div class="flex items-center gap-2">
          <button
            onclick={exportCollegeReportsCsv}
            class="px-3.5 py-1.5 text-xs font-bold bg-[#1F4D36] text-white rounded-lg hover:bg-[#163827] flex items-center gap-1.5 transition cursor-pointer"
          >
            <FileSpreadsheet class="w-3.5 h-3.5 text-[#E0B94F]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
            <tr>
              <th class="py-3 px-4">Ref No</th>
              <th class="py-3 px-4">Student</th>
              <th class="py-3 px-4">Type & Category</th>
              <th class="py-3 px-4">Organization / Reason</th>
              <th class="py-3 px-4">Duration</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4 text-center">Pass / Audit</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 font-medium">
            {#if store.requests.length === 0}
              <tr>
                <td colspan="7" class="py-8 text-center text-gray-400">
                  No approval requests recorded yet.
                </td>
              </tr>
            {:else}
              {#each store.requests as r}
                <tr class="hover:bg-gray-50/70 transition">
                  <td class="py-3 px-4 font-mono font-bold text-[#1F4D36]">{r.referenceNumber}</td>
                  <td class="py-3 px-4">
                    <span class="font-semibold text-gray-900 block">{r.studentName}</span>
                    <span class="text-[10px] text-gray-400 font-mono">{r.registerNumber} • Sec {r.section}</span>
                  </td>
                  <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold {r.type === 'OD' ? 'bg-[#1F4D36] text-white' : 'bg-blue-600 text-white'}">
                      {r.type}
                    </span>
                    <span class="ml-1 text-gray-700">{r.category}</span>
                  </td>
                  <td class="py-3 px-4 text-gray-800">{r.organization || r.reason.substring(0, 30)}...</td>
                  <td class="py-3 px-4 text-emerald-800 font-semibold">{r.totalDays} Day{r.totalDays > 1 ? 's' : ''}</td>
                  <td class="py-3 px-4">
                    <span class="px-2.5 py-0.5 rounded-full font-bold text-[10px] {
                      r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                      r.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }">
                      {r.status.toUpperCase()}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-center">
                    {#if r.status === 'approved' && r.type === 'OD'}
                      <button
                        type="button"
                        onclick={() => store.selectedRequestForPass = r}
                        class="px-2.5 py-1 bg-[#E0B94F] hover:bg-amber-400 text-[#1F4D36] rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <ShieldCheck class="w-3 h-3" />
                        <span>QR Pass</span>
                      </button>
                    {:else}
                      <span class="text-[11px] text-gray-400">—</span>
                    {/if}
                  </td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </div>
  {/if}

</div>

<!-- Modals -->
{#if selectedStudentForDetail}
  <AdminStudentDetailModal
    student={selectedStudentForDetail}
    selectedMonth={selectedMonth}
    onclose={() => selectedStudentForDetail = null}
  />
{/if}

{#if showBulkModal}
  <BulkUploadModal onclose={() => showBulkModal = false} />
{/if}

{#if showCycleModal}
  <YearlyCycleModal onclose={() => showCycleModal = false} />
{/if}

{#if showStaffRegisterModal}
  <AdminStaffRegisterModal
    initialDepartmentCode={activeDeptCode}
    onclose={() => showStaffRegisterModal = false}
  />
{/if}

{#if selectedStaffForInvite}
  <AdminStaffInvitationModal
    staff={selectedStaffForInvite}
    onclose={() => selectedStaffForInvite = null}
  />
{/if}

{#if selectedStaffForEdit}
  <AdminStaffEditModal
    staff={selectedStaffForEdit}
    onclose={() => selectedStaffForEdit = null}
  />
{/if}

{#if selectedStudentForInvite}
  <AdminStudentInvitationModal
    student={selectedStudentForInvite}
    onclose={() => selectedStudentForInvite = null}
  />
{/if}
