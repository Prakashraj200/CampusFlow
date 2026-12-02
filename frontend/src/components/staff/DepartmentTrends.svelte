<script lang="ts">
  import { store } from '../../store.svelte';
  import {
    BarChart3,
    TrendingUp,
    AlertTriangle,
    ShieldCheck,
    Calendar,
    Users,
    Download
  } from 'lucide-svelte';

  let requests = $derived(store.requests);
  let profiles = $derived(Object.values(store.studentProfiles));

  // Category statistics
  let totalODs = $derived(requests.filter(r => r.type === 'OD').length);
  let totalLeaves = $derived(requests.filter(r => r.type === 'LEAVE').length);
  let interviewODs = $derived(requests.filter(r => r.type === 'OD' && (r.category === 'Interview' || r.category === 'Internship')).length);
  let hackathonODs = $derived(requests.filter(r => r.type === 'OD' && (r.category === 'Hackathon' || r.category === 'Workshop')).length);
  let symposiumODs = $derived(requests.filter(r => r.type === 'OD' && (r.category === 'Paper Presentation' || r.category === 'Symposium')).length);
  let otherODs = $derived(Math.max(0, totalODs - interviewODs - hackathonODs - symposiumODs));

  let interviewPct = $derived(totalODs > 0 ? Math.round((interviewODs / totalODs) * 100) : 0);
  let symposiumPct = $derived(totalODs > 0 ? Math.round((symposiumODs / totalODs) * 100) : 0);
  let hackathonPct = $derived(totalODs > 0 ? Math.round((hackathonODs / totalODs) * 100) : 0);
  let otherPct = $derived(totalODs > 0 ? Math.max(0, 100 - interviewPct - symposiumPct - hackathonPct) : 0);

  // Students below 75% cutoff
  let atRiskStudents = $derived(profiles.filter(p => p.attendancePercentage < 75.0));

  let noticeStatus = $state('');

  function handleDispatchShortageNotices() {
    if (atRiskStudents.length === 0) return;
    const count = store.dispatchShortageAlerts(atRiskStudents.map(s => s.id));
    noticeStatus = `Dispatched ${count} shortage alert notice(s) to student portals & audit log.`;
    setTimeout(() => noticeStatus = '', 4000);
  }
</script>

<div class="space-y-6">

  <!-- Header -->
  <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
        <TrendingUp class="w-5 h-5 text-[#4A7A32]" />
        Department Leave & OD Analytics Trends
      </h2>
      <p class="text-xs text-gray-500">
        AI-Powered Student Absence & Activity Insights • MCA Department
      </p>
    </div>
    <div class="text-xs text-gray-500 font-medium bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
      Academic Year 2026-2027 (Odd Semester)
    </div>
  </div>

  <!-- Key Trends Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Total OD Applications</span>
      <p class="text-3xl font-extrabold text-[#1F4D36] mt-1">{totalODs}</p>
      <p class="text-xs text-[#4A7A32] mt-1 font-semibold">↑ High placement participation</p>
    </div>

    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Leave Applications</span>
      <p class="text-3xl font-extrabold text-blue-700 mt-1">{totalLeaves}</p>
      <p class="text-xs text-gray-500 mt-1">Average 1.4 days per student</p>
    </div>

    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Placement Drives (OD)</span>
      <p class="text-3xl font-extrabold text-[#E0B94F] mt-1">{interviewODs}</p>
      <p class="text-xs text-gray-500 mt-1">Infosys, Zoho, TCS drives</p>
    </div>

    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">At-Risk Students (&lt;75%)</span>
      <p class="text-3xl font-extrabold text-rose-600 mt-1">{atRiskStudents.length}</p>
      <p class="text-xs text-rose-700 mt-1 font-semibold">Immediate counselling needed</p>
    </div>
  </div>

  <!-- Two Column Layout: Categories & At-Risk Alert Table -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    
    <!-- Category Distribution -->
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
      <h3 class="text-sm font-bold text-gray-900 flex items-center gap-2">
        <BarChart3 class="w-4 h-4 text-[#4A7A32]" />
        OD Activity Categories Breakdown
      </h3>

      <div class="space-y-3 text-xs">
        <div>
          <div class="flex justify-between font-semibold mb-1">
            <span>Interview & Placement / Internships</span>
            <span class="text-[#1F4D36] font-bold">{interviewPct}% ({interviewODs})</span>
          </div>
          <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div class="h-full bg-[#1F4D36] rounded-full transition-all duration-500" style="width: {interviewPct}%"></div>
          </div>
        </div>

        <div>
          <div class="flex justify-between font-semibold mb-1">
            <span>Symposium & Paper Presentations</span>
            <span class="text-[#4A7A32] font-bold">{symposiumPct}% ({symposiumODs})</span>
          </div>
          <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div class="h-full bg-[#4A7A32] rounded-full transition-all duration-500" style="width: {symposiumPct}%"></div>
          </div>
        </div>

        <div>
          <div class="flex justify-between font-semibold mb-1">
            <span>Hackathons & Technical Workshops</span>
            <span class="text-[#E0B94F] font-bold">{hackathonPct}% ({hackathonODs})</span>
          </div>
          <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div class="h-full bg-[#E0B94F] rounded-full transition-all duration-500" style="width: {hackathonPct}%"></div>
          </div>
        </div>

        {#if otherODs > 0}
          <div>
            <div class="flex justify-between font-semibold mb-1">
              <span>Sports & Cultural ODs</span>
              <span class="text-blue-700 font-bold">{otherPct}% ({otherODs})</span>
            </div>
            <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-full bg-blue-600 rounded-full transition-all duration-500" style="width: {otherPct}%"></div>
            </div>
          </div>
        {/if}
      </div>

      <div class="p-3 bg-[#EFF3EA] rounded-xl text-xs text-[#1F4D36]">
        <strong>Staff Insight:</strong> High volume of On-Duty requests during October-November due to IT recruitment season. Automated processing saves ~4 hours/week of staff signature delays.
      </div>
    </div>

    <!-- At-Risk Attendance Alert Box -->
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-bold text-rose-800 flex items-center gap-2">
          <AlertTriangle class="w-4 h-4 text-rose-600" />
          Attendance Shortage Watchlist
        </h3>
        <span class="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold uppercase">
          Below 75% Cutoff
        </span>
      </div>

      <p class="text-xs text-gray-500">
        The following students are in the danger zone for semester examination withholding:
      </p>

      <div class="space-y-2">
        {#each atRiskStudents as stud}
          <div class="p-3 bg-rose-50/70 border border-rose-200 rounded-xl flex items-center justify-between text-xs">
            <div>
              <p class="font-bold text-gray-900">{stud.name}</p>
              <p class="text-gray-500 font-mono text-[11px]">{stud.identifier} • Section {stud.section}</p>
            </div>
            <div class="text-right">
              <span class="text-base font-extrabold text-rose-600">{stud.attendancePercentage}%</span>
              <p class="text-[10px] text-rose-700 font-medium">Shortage: -{(75 - stud.attendancePercentage).toFixed(1)}%</p>
            </div>
          </div>
        {/each}
        {#if atRiskStudents.length === 0}
          <p class="text-xs text-emerald-700 font-semibold py-4 text-center">
            All students are currently maintaining 75%+ attendance!
          </p>
        {/if}
      </div>

      <div class="pt-2 space-y-2">
        {#if noticeStatus}
          <div class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] font-semibold text-emerald-800">
            ✓ {noticeStatus}
          </div>
        {/if}
        <button
          onclick={handleDispatchShortageNotices}
          disabled={atRiskStudents.length === 0}
          class="w-full py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
        >
          Dispatch Shortage Alert Notices ({atRiskStudents.length})
        </button>
      </div>
    </div>

  </div>

</div>
