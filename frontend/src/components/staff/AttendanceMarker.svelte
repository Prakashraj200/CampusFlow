<script lang="ts">
  import { store } from '../../store.svelte';
  import {
    Calendar,
    CheckCircle2,
    Save,
    Users,
    CheckCheck,
    AlertCircle,
    ShieldCheck,
    RefreshCw
  } from 'lucide-svelte';

  let selectedDate = $state('2026-12-02');
  let selectedSection = $state(store.config.sectionName || 'MCA-A');
  let savedMessage = $state('');

  let availableSections = $derived.by(() => {
    const secs = new Set<string>(['MCA-A', 'MCA-B']);
    store.users.forEach(u => {
      if (u.role === 'student' && u.section) secs.add(u.section);
    });
    return Array.from(secs);
  });

  // Automatically ensure attendance rows exist for the selected date & section
  $effect(() => {
    store.ensureAttendanceForDateAndSection(selectedDate, selectedSection);
  });

  let attendanceList = $derived(
    store.attendance.filter(a => a.section === selectedSection && a.date === selectedDate)
  );

  function hasApprovedOdOnDate(studentId: string, registerNumber: string, date: string): boolean {
    return store.requests.some(
      r =>
        r.type === 'OD' &&
        r.status === 'approved' &&
        (r.studentId === studentId || r.registerNumber === registerNumber) &&
        r.startDate <= date &&
        date <= r.endDate
    );
  }

  function getStudentAttendancePct(studentId: string): number {
    return store.studentProfiles[studentId]?.attendancePercentage ?? 100;
  }

  function togglePeriod(recordId: string, periodKey: 'period1' | 'period2' | 'period3' | 'period4' | 'period5', currentVal: 'P' | 'A' | 'OD' | 'L') {
    const cycle: Record<'P' | 'A' | 'OD' | 'L', 'P' | 'A' | 'OD' | 'L'> = {
      'P': 'A',
      'A': 'OD',
      'OD': 'L',
      'L': 'P'
    };
    store.updateAttendancePeriod(recordId, periodKey, cycle[currentVal]);
  }

  function markAllPresent() {
    attendanceList.forEach(rec => {
      ['period1', 'period2', 'period3', 'period4', 'period5'].forEach(p => {
        store.updateAttendancePeriod(rec.id, p as any, 'P');
      });
    });
    savedMessage = `Marked all ${attendanceList.length} students Present for ${selectedDate}!`;
    setTimeout(() => savedMessage = '', 3000);
  }

  function handleSyncApprovedOds() {
    const synced = store.ensureAttendanceForDateAndSection(selectedDate, selectedSection);
    savedMessage = synced > 0
      ? `Synced ${synced} approved OD/Leave record(s) into ${selectedSection} register!`
      : `All approved OD/Leave passes for ${selectedDate} are already reflected.`;
    setTimeout(() => savedMessage = '', 3500);
  }

  function handleSave() {
    store.saveAttendanceRegister(selectedDate, selectedSection);
    savedMessage = `Attendance for ${selectedSection} (${selectedDate}) saved & student percentages updated!`;
    setTimeout(() => savedMessage = '', 3500);
  }
</script>

<div class="space-y-6">
  
  <!-- Header Bar -->
  <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
        <Users class="w-5 h-5 text-[#4A7A32]" />
        Period-wise Attendance Register
      </h2>
      <p class="text-xs text-gray-500">
        Class Incharge: {store.config.inchargeName || 'Class Incharge'} • {store.config.departmentName}
      </p>
    </div>

    <!-- Date & Section Selectors -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200 text-xs">
        <Calendar class="w-4 h-4 text-gray-500" />
        <input
          type="date"
          bind:value={selectedDate}
          class="bg-transparent font-medium text-gray-700 focus:outline-none"
        />
      </div>

      <select
        bind:value={selectedSection}
        class="text-xs font-semibold px-3 py-2 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-[#4A7A32]"
      >
        {#each availableSections as sec}
          <option value={sec}>Section {sec}</option>
        {/each}
      </select>

      <button
        onclick={handleSyncApprovedOds}
        class="px-3 py-2 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl border border-amber-300 flex items-center gap-1.5 transition cursor-pointer"
        title="Sync Approved OD/Leave passes for selected date"
      >
        <RefreshCw class="w-3.5 h-3.5 text-amber-700" />
        Sync ODs
      </button>

      <button
        onclick={markAllPresent}
        class="px-3 py-2 text-xs font-semibold bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] rounded-xl border border-[#4A7A32]/30 flex items-center gap-1.5 transition cursor-pointer"
      >
        <CheckCheck class="w-3.5 h-3.5" />
        Mark All P
      </button>

      <button
        onclick={handleSave}
        class="px-4 py-2 text-xs font-bold bg-[#4A7A32] hover:bg-[#3d6628] text-white rounded-xl shadow flex items-center gap-1.5 transition cursor-pointer"
      >
        <Save class="w-3.5 h-3.5" />
        Save Register
      </button>
    </div>
  </div>

  {#if savedMessage}
    <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-fade-in">
      <CheckCircle2 class="w-4 h-4 text-emerald-600" />
      {savedMessage}
    </div>
  {/if}

  <!-- Notice Banner for Auto-reflected OD -->
  <div class="p-3 bg-[#EFF3EA] rounded-xl border border-[#4A7A32]/30 flex items-start gap-2.5 text-xs text-[#1F4D36]">
    <ShieldCheck class="w-4 h-4 text-[#4A7A32] shrink-0 mt-0.5" />
    <div>
      <span class="font-bold">CampusFlow Smart Attendance Sync:</span>
      Students with approved On-Duty (OD) passes automatically get marked as OD and count as academic attendance. Click any period to toggle (P ➔ A ➔ OD ➔ L).
    </div>
  </div>

  <!-- Attendance Table -->
  <div class="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider font-bold">
          <tr>
            <th class="py-3 px-4">Register No</th>
            <th class="py-3 px-4">Student Name</th>
            <th class="py-3 px-2 text-center">Period 1<br><span class="font-normal text-[10px] text-gray-400">09:00 - 10:00</span></th>
            <th class="py-3 px-2 text-center">Period 2<br><span class="font-normal text-[10px] text-gray-400">10:00 - 11:00</span></th>
            <th class="py-3 px-2 text-center">Period 3<br><span class="font-normal text-[10px] text-gray-400">11:15 - 12:15</span></th>
            <th class="py-3 px-2 text-center">Period 4<br><span class="font-normal text-[10px] text-gray-400">01:15 - 02:15</span></th>
            <th class="py-3 px-2 text-center">Period 5<br><span class="font-normal text-[10px] text-gray-400">02:15 - 03:15</span></th>
            <th class="py-3 px-4 text-center">Day Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          {#each attendanceList as rec}
            <tr class="hover:bg-gray-50/70 transition">
              <td class="py-3 px-4 font-mono font-bold text-gray-800">
                {rec.registerNumber}
              </td>
              <td class="py-3 px-4 font-semibold text-gray-900">
                {rec.studentName}
                {#if hasApprovedOdOnDate(rec.studentId, rec.registerNumber, selectedDate) || rec.status === 'OD'}
                  <span class="ml-2 text-[10px] bg-emerald-100 text-[#1F4D36] font-bold px-1.5 py-0.5 rounded">
                    OD Approved
                  </span>
                {/if}
                {#if getStudentAttendancePct(rec.studentId) < 75}
                  <span class="ml-2 text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.5 rounded">
                    Shortage Risk ({getStudentAttendancePct(rec.studentId)}%)
                  </span>
                {/if}
              </td>

              <!-- Period 1 to 5 buttons -->
              {#each ['period1', 'period2', 'period3', 'period4', 'period5'] as pKey}
                {@const val = rec[pKey as 'period1' | 'period2' | 'period3' | 'period4' | 'period5']}
                <td class="py-3 px-2 text-center">
                  <button
                    onclick={() => togglePeriod(rec.id, pKey as any, val)}
                    class="w-8 h-8 rounded-lg font-bold text-xs transition shadow-xs cursor-pointer {
                      val === 'P' ? 'bg-emerald-600 text-white hover:bg-emerald-700' :
                      val === 'OD' ? 'bg-[#1F4D36] text-[#E0B94F] ring-1 ring-[#E0B94F] hover:bg-[#285c42]' :
                      val === 'L' ? 'bg-blue-600 text-white hover:bg-blue-700' :
                      'bg-rose-600 text-white hover:bg-rose-700'
                    }"
                    title="Click to toggle status"
                  >
                    {val}
                  </button>
                </td>
              {/each}

              <!-- Overall Status Badge -->
              <td class="py-3 px-4 text-center">
                <span class="px-2.5 py-1 rounded-full font-bold text-[11px] {
                  rec.status === 'P' ? 'bg-emerald-100 text-emerald-800' :
                  rec.status === 'OD' ? 'bg-[#EFF3EA] text-[#1F4D36] border border-[#4A7A32]' :
                  rec.status === 'L' ? 'bg-blue-100 text-blue-800' :
                  'bg-rose-100 text-rose-800'
                }">
                  {rec.status === 'P' ? 'PRESENT' : rec.status === 'OD' ? 'ON-DUTY' : rec.status === 'L' ? 'LEAVE' : 'ABSENT'}
                </span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Legend Footer -->
    <div class="p-3 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-500">
      <div class="flex items-center gap-4">
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-emerald-600"></span> P = Present</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-[#1F4D36]"></span> OD = On-Duty</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-blue-600"></span> L = Leave</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-rose-600"></span> A = Absent</span>
      </div>
      <span>Total Enrolled: {attendanceList.length} Students</span>
    </div>
  </div>

</div>
