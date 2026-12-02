<script lang="ts">
  import { store } from '../../store.svelte';
  import type { ApprovalRequest } from '../../types';
  import {
    Sparkles,
    CheckCircle2,
    XCircle,
    Clock,
    AlertTriangle,
    FileText,
    Eye,
    ShieldCheck,
    Calendar,
    Users,
    Filter
  } from 'lucide-svelte';
  import RequestReviewModal from './RequestReviewModal.svelte';
  import AttendanceMarker from './AttendanceMarker.svelte';
  import DepartmentTrends from './DepartmentTrends.svelte';
  import confetti from 'canvas-confetti';

  let currentRole = $derived(store.currentUser.role); // 'incharge' or 'hod'
  let isHOD = $derived(currentRole === 'hod');

  let activeTab = $state<'pending' | 'all' | 'approved'>('pending');
  let sectionScope = $state<'mine' | 'all'>('all');

  let enrolledStudentCount = $derived.by(() => {
    const students = store.users.filter(u => u.role === 'student');
    if (isHOD || sectionScope === 'all' || !store.currentUser.section || store.currentUser.section === 'All') {
      return students.length;
    }
    return students.filter(s => s.section === store.currentUser.section).length;
  });

  // Filter requests based on role
  let pendingRequests = $derived.by(() => {
    if (isHOD) {
      return store.requests.filter(r => r.status === 'pending_hod');
    } else {
      const userSec = store.currentUser.section;
      return store.requests.filter(r =>
        r.status === 'pending_incharge' &&
        (sectionScope === 'all' || !userSec || userSec === 'All' || r.section === userSec)
      );
    }
  });

  let displayRequests = $derived.by(() => {
    if (activeTab === 'pending') return pendingRequests;
    if (activeTab === 'approved') return store.requests.filter(r => r.status === 'approved');
    return store.requests;
  });

  function quickApprove(req: ApprovalRequest) {
    const defaultRemark = isHOD
      ? 'HOD Sanction granted. Auto-credited to attendance register.'
      : 'Class Incharge verified. Forwarded to HOD.';
    store.reviewRequest(req.id, 'approved', defaultRemark);
    if (isHOD) {
      confetti({ particleCount: 70, spread: 60 });
    }
  }

  function quickReject(req: ApprovalRequest) {
    store.selectedRequestForReview = req;
  }
</script>

<div class="space-y-6">

  <!-- Staff Header Banner -->
  <div class="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
    <div class="absolute top-0 inset-x-0 h-1.5 bg-[#1F4D36]"></div>

    <div class="flex items-start gap-4">
      <div class="w-14 h-14 rounded-2xl bg-[#EFF3EA] border border-[#4A7A32]/30 text-[#1F4D36] flex items-center justify-center font-bold text-xl shadow-inner shrink-0">
        {store.currentUser.name.replace(/^(Dr\.|Prof\.|Mr\.|Ms\.)\s*/i, '').charAt(0).toUpperCase() || 'F'}
      </div>
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-xl font-bold text-gray-900">{store.currentUser.name}</h1>
          <span class="text-xs font-bold px-2 py-0.5 rounded bg-[#1F4D36] text-white">
            {isHOD ? `Head of Department (${store.currentUser.department || 'MCA'})` : (store.currentUser.designation || `Class Incharge (${store.currentUser.section || 'MCA-A'})`)}
          </span>
          <span class="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
            {store.currentUser.identifier}
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-1">
          {store.currentUser.department} • Sona College of Technology
        </p>
        <p class="text-xs text-gray-600 mt-0.5">
          {isHOD ? 'Authority: Final Approver for all OD/Leave Applications' : `Role: Class Incharge (${store.currentUser.section || 'MCA-A'}) • Attendance & Proof Verification`}
        </p>
      </div>
    </div>

    <!-- Dedicated Portal Badge (No cross-role switcher) -->
    <div class="flex items-center gap-2 bg-[#EFF3EA] px-3.5 py-2 rounded-xl border border-[#4A7A32]/20 text-xs font-bold text-[#1F4D36] shrink-0">
      <ShieldCheck class="w-4 h-4 text-[#4A7A32]" />
      <span>{isHOD ? 'HOD Portal • Final Sanction Authority' : `Class Incharge Portal • Section ${store.currentUser.section || 'MCA-A'}`}</span>
    </div>
  </div>

  <!-- Stats Grid -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <!-- Pending Approvals -->
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs relative">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Awaiting My Action</span>
        <div class="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
          {pendingRequests.length}
        </div>
      </div>
      <p class="text-3xl font-extrabold text-amber-600">{pendingRequests.length}</p>
      <p class="text-xs text-gray-500 mt-1">
        {isHOD ? 'Stage 2 (Final HOD Sanctions)' : 'Stage 1 (Section Incharge)'}
      </p>
    </div>

    <!-- Approved Applications -->
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Approved This Month</span>
        <div class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
          <CheckCircle2 class="w-4 h-4" />
        </div>
      </div>
      <p class="text-3xl font-extrabold text-[#1F4D36]">
        {store.requests.filter(r => r.status === 'approved').length}
      </p>
      <p class="text-xs text-[#4A7A32] mt-1 font-medium">Auto-credited in Attendance</p>
    </div>

    <!-- AI Flagged Anomalies -->
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">AI Flags / Anomalies</span>
        <div class="w-7 h-7 rounded-lg bg-rose-100 text-rose-800 flex items-center justify-center">
          <AlertTriangle class="w-4 h-4" />
        </div>
      </div>
      <p class="text-3xl font-extrabold text-rose-600">
        {store.requests.filter(r => r.aiAnalysis && r.aiAnalysis.anomalies.length > 0).length}
      </p>
      <p class="text-xs text-rose-700 mt-1">Pattern & Shortage warnings</p>
    </div>

    <!-- Total Enrolled Students -->
    <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">{isHOD ? 'Department Students' : 'Section Students'}</span>
        <div class="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
          <Users class="w-4 h-4" />
        </div>
      </div>
      <p class="text-3xl font-extrabold text-gray-900">{enrolledStudentCount}</p>
      <p class="text-xs text-gray-500 mt-1">{isHOD ? `${store.currentUser.department}` : (sectionScope === 'all' ? 'All Sections' : `${store.currentUser.section || 'MCA-A'}`)}</p>
    </div>
  </div>

  <!-- Approvals Queue Table -->
  <div class="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden">
    
    <!-- Table Header & Subtabs -->
    <div class="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/50">
      <div>
        <h2 class="text-base font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck class="w-5 h-5 text-[#4A7A32]" />
          OD & Leave Approval Queue
        </h2>
        <p class="text-xs text-gray-500">
          Review documents, AI anomaly checks, verify attendance impact, and sign off
        </p>
      </div>

      <div class="inline-flex rounded-xl bg-gray-200/70 p-1 text-xs font-semibold text-gray-600">
        <button
          onclick={() => activeTab = 'pending'}
          class="px-3 py-1 rounded-lg transition {activeTab === 'pending' ? 'bg-white text-gray-900 shadow-xs' : 'hover:text-gray-900'}"
        >
          Awaiting Action ({pendingRequests.length})
        </button>
        <button
          onclick={() => activeTab = 'approved'}
          class="px-3 py-1 rounded-lg transition {activeTab === 'approved' ? 'bg-white text-emerald-800 shadow-xs' : 'hover:text-gray-900'}"
        >
          Approved History
        </button>
        <button
          onclick={() => activeTab = 'all'}
          class="px-3 py-1 rounded-lg transition {activeTab === 'all' ? 'bg-white text-gray-900 shadow-xs' : 'hover:text-gray-900'}"
        >
          All Applications ({store.requests.length})
        </button>
      </div>
    </div>

    <!-- Table Body -->
    {#if displayRequests.length === 0}
      <div class="p-12 text-center text-gray-400">
        <CheckCircle2 class="w-12 h-12 mx-auto text-emerald-500 mb-2 stroke-1" />
        <p class="text-sm font-semibold text-gray-700">No pending requests right now!</p>
        <p class="text-xs text-gray-400 mt-1">All student OD and Leave applications have been cleared.</p>
      </div>
    {:else}
      <div class="divide-y divide-gray-100">
        {#each displayRequests as req}
          <div class="p-5 hover:bg-[#EFF3EA]/20 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            <!-- Left Info -->
            <div class="space-y-1.5 flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <!-- Type badge -->
                <span class="text-xs font-bold px-2 py-0.5 rounded {req.type === 'OD' ? 'bg-[#1F4D36] text-white' : 'bg-blue-700 text-white'}">
                  {req.type}
                </span>

                <span class="text-xs font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-800">
                  {req.category}
                </span>

                <span class="text-xs font-mono text-gray-400">
                  {req.referenceNumber}
                </span>

                <!-- AI Anomaly Tag -->
                {#if req.aiAnalysis && req.aiAnalysis.anomalies.length > 0}
                  <span class="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 flex items-center gap-1 border border-amber-300">
                    <AlertTriangle class="w-3.5 h-3.5 text-amber-600" />
                    AI Flag: {req.aiAnalysis.anomalies[0].substring(0, 32)}...
                  </span>
                {/if}

                <!-- Status Badge -->
                {#if req.status === 'approved'}
                  <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Approved
                  </span>
                {:else if req.status === 'pending_incharge'}
                  <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Pending Incharge
                  </span>
                {:else if req.status === 'pending_hod'}
                  <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                    Pending HOD Final
                  </span>
                {:else}
                  <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                    Rejected
                  </span>
                {/if}
              </div>

              <!-- Student name & Organization -->
              <div class="flex flex-wrap items-baseline gap-2">
                <span class="text-sm font-bold text-gray-900">{req.studentName}</span>
                <span class="text-xs font-mono text-gray-500">({req.registerNumber} • Sec {req.section})</span>
                <span class="text-xs text-gray-400">•</span>
                <span class="text-xs font-semibold text-[#1F4D36]">{req.organization || req.category}</span>
              </div>

              <p class="text-xs text-gray-600 line-clamp-1 italic">
                "{req.reason}"
              </p>

              <div class="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-0.5">
                <span class="flex items-center gap-1 font-medium text-gray-700">
                  <Calendar class="w-3.5 h-3.5 text-gray-400" />
                  {req.startDate} to {req.endDate} ({req.totalDays} Day{req.totalDays > 1 ? 's' : ''})
                </span>
                <span>• Applied: {req.appliedAt}</span>
                {#if req.letterFileName}
                  <span class="text-blue-700 font-medium flex items-center gap-1">
                    <FileText class="w-3 h-3" />
                    {req.letterFileName}
                  </span>
                {/if}
              </div>
            </div>

            <!-- Right Action Buttons -->
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <!-- Full Review modal button -->
              <button
                onclick={() => store.selectedRequestForReview = req}
                class="px-3.5 py-1.5 rounded-lg bg-[#EFF3EA] hover:bg-[#e1ebd6] text-[#1F4D36] text-xs font-bold border border-[#4A7A32]/30 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Eye class="w-3.5 h-3.5" />
                Review & Sign
              </button>

              {#if req.status === 'approved' && req.type === 'OD'}
                <button
                  onclick={() => store.selectedRequestForPass = req}
                  class="px-3 py-1.5 rounded-lg bg-[#E0B94F] hover:bg-amber-400 text-[#1F4D36] text-xs font-bold shadow-xs flex items-center gap-1 transition cursor-pointer"
                >
                  <ShieldCheck class="w-3.5 h-3.5" />
                  QR Pass
                </button>
              {/if}

              {#if req.status.startsWith('pending')}
                <!-- Quick Approve -->
                <button
                  onclick={() => quickApprove(req)}
                  class="px-3 py-1.5 rounded-lg bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold shadow-xs flex items-center gap-1 transition"
                  title="Quick Approve"
                >
                  <CheckCircle2 class="w-3.5 h-3.5" />
                  Approve
                </button>

                <!-- Quick Reject -->
                <button
                  onclick={() => quickReject(req)}
                  class="p-1.5 rounded-lg bg-gray-100 hover:bg-rose-100 text-gray-600 hover:text-rose-700 transition"
                  title="Reject"
                >
                  <XCircle class="w-4 h-4" />
                </button>
              {/if}
            </div>

          </div>
        {/each}
      </div>
    {/if}

  </div>

</div>

<!-- Review Modal -->
<RequestReviewModal />
