<script lang="ts">
  import { store } from '../../store.svelte';
  import type { ApprovalRequest } from '../../types';
  import {
    Sparkles,
    Calendar,
    FileText,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Download,
    Eye,
    Plus,
    Activity,
    ShieldCheck,
    ChevronRight,
    User
  } from 'lucide-svelte';
  import RequestTrackerModal from './RequestTrackerModal.svelte';
  import AIShortagePredictor from './AIShortagePredictor.svelte';

  let filterStatus = $state<'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'>('ALL');
  let selectedRequestForTimeline = $state<ApprovalRequest | null>(null);
  let showPredictorModal = $state(false);

  let profile = $derived(store.currentStudentProfile);

  // Student requests
  let myRequests = $derived(
    store.requests.filter(r => r.studentId === store.currentUser.id)
  );

  let filteredRequests = $derived.by(() => {
    if (filterStatus === 'ALL') return myRequests;
    if (filterStatus === 'APPROVED') return myRequests.filter(r => r.status === 'approved');
    if (filterStatus === 'PENDING') return myRequests.filter(r => r.status.startsWith('pending'));
    if (filterStatus === 'REJECTED') return myRequests.filter(r => r.status === 'rejected');
    return myRequests;
  });

  // Calculate attendance status
  let att = $derived(profile?.attendancePercentage ?? 100.0);
  let isBelowCutoff = $derived(att < 75.0);
</script>

<div class="space-y-6">

  {#if store.activeTab === 'my-applications'}
    <!-- Dedicated Applications Header Banner -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
      <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#1F4D36] via-[#4A7A32] to-[#E0B94F]"></div>
      <div>
        <div class="flex items-center gap-2 text-xs text-gray-500 mb-1">
          <button onclick={() => store.activeTab = 'dashboard'} class="hover:text-[#1F4D36] font-semibold cursor-pointer">
            Student Portal
          </button>
          <span>/</span>
          <span class="text-[#1F4D36] font-bold">My Applications</span>
        </div>
        <h1 class="text-xl font-bold text-gray-900">Submitted OD & Leave Applications</h1>
        <p class="text-xs text-gray-500 mt-0.5">Track real-time approval stages, AI risk checks, and download official passes</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          onclick={() => store.showApplyODModal = true}
          class="px-4 py-2 rounded-xl bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold shadow flex items-center gap-2 transition cursor-pointer"
        >
          <Sparkles class="w-4 h-4 text-[#E0B94F]" />
          Apply OD
        </button>

        <button
          onclick={() => store.showApplyLeaveModal = true}
          class="px-4 py-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
        >
          <Calendar class="w-4 h-4 text-[#4A7A32]" />
          Apply Leave
        </button>

        <button
          onclick={() => store.activeTab = 'dashboard'}
          class="px-3.5 py-2 rounded-xl bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] text-xs font-bold transition cursor-pointer"
        >
          ← Overview
        </button>
      </div>
    </div>
  {:else}
    <!-- Student Welcome & Quick Stats Hero -->
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
    <!-- Forest accent strip -->
    <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#1F4D36] via-[#4A7A32] to-[#E0B94F]"></div>

    <!-- Student details -->
    <div class="flex items-start gap-4">
      <button
        type="button"
        onclick={() => store.showProfileModal = true}
        class="w-14 h-14 rounded-2xl bg-[#EFF3EA] border border-[#4A7A32]/20 text-[#1F4D36] flex items-center justify-center font-bold text-2xl shadow-inner shrink-0 hover:bg-[#1F4D36] hover:text-[#E0B94F] transition cursor-pointer overflow-hidden"
        title="Click to view & edit student profile"
      >
        {#if store.currentUser.avatar}
          <img src={store.currentUser.avatar} alt={store.currentUser.name} class="w-full h-full object-cover rounded-2xl" />
        {:else}
          {(store.currentUser.name || 'S').charAt(0)}
        {/if}
      </button>
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold text-gray-900">{store.currentUser.name}</h1>
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
            {store.currentUser.section} • Year {store.currentUser.year}
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-1">
          {store.currentUser.department} • Batch: {store.currentUser.batch || '2024-2026'}
        </p>
        <div class="flex items-center gap-3 mt-0.5 text-xs">
          <p class="text-gray-600">
            Mentor / Class Incharge: <span class="font-medium text-[#1F4D36]">{store.config.inchargeName || 'Class Incharge'}</span>
          </p>
          <span>•</span>
          <button
            type="button"
            onclick={() => store.showProfileModal = true}
            class="text-xs font-semibold text-[#4A7A32] hover:text-[#1F4D36] hover:underline cursor-pointer flex items-center gap-1"
          >
            <User class="w-3.5 h-3.5" />
            <span>Update Profile</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Top Action Buttons -->
    <div class="flex flex-wrap items-center gap-2.5">
      <button
        onclick={() => store.showApplyODModal = true}
        class="px-4 py-2.5 rounded-xl bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold shadow flex items-center gap-2 transition"
      >
        <Sparkles class="w-4 h-4 text-[#E0B94F]" />
        Apply On-Duty (OD)
      </button>

      <button
        onclick={() => store.showApplyLeaveModal = true}
        class="px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold shadow-xs flex items-center gap-1.5 transition"
      >
        <Calendar class="w-4 h-4 text-[#4A7A32]" />
        Apply Leave
      </button>

      <button
        onclick={() => showPredictorModal = true}
        class="px-3.5 py-2.5 rounded-xl bg-[#EFF3EA] hover:bg-[#e4ebd9] text-[#1F4D36] text-xs font-semibold border border-[#4A7A32]/30 flex items-center gap-1.5 transition"
        title="Check Semester Shortage Risk"
      >
        <Activity class="w-4 h-4 text-[#4A7A32]" />
        <span class="hidden sm:inline">AI Predictor</span>
      </button>
    </div>
  </div>

  <!-- Key Academic Metrics Grid -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    
    <!-- Attendance Gauge Card -->
    <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 relative">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Attendance Percentage</span>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded {isBelowCutoff ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}">
          {isBelowCutoff ? 'Shortage Alert' : 'Eligible for Exams'}
        </span>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-extrabold {isBelowCutoff ? 'text-rose-600' : 'text-[#1F4D36]'}">
          {att}%
        </span>
        <span class="text-xs text-gray-500">Min 75% required</span>
      </div>

      <!-- Progress bar with 75% cutoff marker -->
      <div class="mt-3 relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-500 {isBelowCutoff ? 'bg-rose-500' : 'bg-[#4A7A32]'}"
          style="width: {Math.min(att, 100)}%"
        ></div>
        <!-- 75% marker -->
        <div class="absolute top-0 bottom-0 left-[75%] w-0.5 bg-[#E0B94F] z-10" title="75% Cutoff Marker"></div>
      </div>
      <p class="text-[10px] text-gray-400 mt-1.5 flex justify-between">
        <span>Present: {profile?.presentDays ?? 0}d + OD: {profile?.odDays ?? 0}d</span>
        <span>Absent: {profile?.absentDays ?? 0}d</span>
      </p>
    </div>

    <!-- Approved OD Days Card -->
    <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Approved OD Days</span>
        <div class="w-7 h-7 rounded-lg bg-[#EFF3EA] text-[#4A7A32] flex items-center justify-center">
          <ShieldCheck class="w-4 h-4" />
        </div>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-extrabold text-[#1F4D36]">
          {profile?.odDays ?? 0}
        </span>
        <span class="text-xs text-gray-500">Days credited</span>
      </div>
      <p class="text-xs text-emerald-700 mt-2 flex items-center gap-1 font-medium">
        <CheckCircle2 class="w-3.5 h-3.5" />
        Auto-reflected in Attendance
      </p>
    </div>

    <!-- Casual Leave Balance -->
    <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Casual Leave (CL)</span>
        <div class="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
          <Calendar class="w-4 h-4" />
        </div>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-extrabold text-gray-900">
          {profile?.leaveBalance?.casual ?? 6}
        </span>
        <span class="text-xs text-gray-500">of 6 Days remaining</span>
      </div>
      <p class="text-xs text-gray-500 mt-2">
        Used: {6 - (profile?.leaveBalance?.casual ?? 6)} days this semester
      </p>
    </div>

    <!-- Medical Leave Balance -->
    <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-100">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Medical Leave (ML)</span>
        <div class="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
          <Activity class="w-4 h-4" />
        </div>
      </div>
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-extrabold text-gray-900">
          {profile?.leaveBalance?.medical ?? 5}
        </span>
        <span class="text-xs text-gray-500">of 5 Days remaining</span>
      </div>
      <p class="text-xs text-gray-500 mt-2">
        Used: {5 - (profile?.leaveBalance?.medical ?? 5)} days this semester
      </p>
    </div>

  </div>
{/if}

  <!-- Requests Section -->
  <div class="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden">
    
    <!-- Requests Header & Filters -->
    <div class="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50/50">
      <div>
        <h2 class="text-base font-bold text-gray-900">My OD & Leave Applications</h2>
        <p class="text-xs text-gray-500">Track approval stages, remarks, and download digital passes</p>
      </div>

      <!-- Filter Tabs -->
      <div class="inline-flex rounded-xl bg-gray-200/70 p-1 text-xs font-semibold text-gray-600">
        <button
          onclick={() => filterStatus = 'ALL'}
          class="px-3 py-1 rounded-lg transition {filterStatus === 'ALL' ? 'bg-white text-gray-900 shadow-xs' : 'hover:text-gray-900'}"
        >
          All ({myRequests.length})
        </button>
        <button
          onclick={() => filterStatus = 'APPROVED'}
          class="px-3 py-1 rounded-lg transition {filterStatus === 'APPROVED' ? 'bg-white text-emerald-800 shadow-xs' : 'hover:text-gray-900'}"
        >
          Approved ({myRequests.filter(r => r.status === 'approved').length})
        </button>
        <button
          onclick={() => filterStatus = 'PENDING'}
          class="px-3 py-1 rounded-lg transition {filterStatus === 'PENDING' ? 'bg-white text-amber-800 shadow-xs' : 'hover:text-gray-900'}"
        >
          In Review ({myRequests.filter(r => r.status.startsWith('pending')).length})
        </button>
        <button
          onclick={() => filterStatus = 'REJECTED'}
          class="px-3 py-1 rounded-lg transition {filterStatus === 'REJECTED' ? 'bg-white text-rose-800 shadow-xs' : 'hover:text-gray-900'}"
        >
          Rejected ({myRequests.filter(r => r.status === 'rejected').length})
        </button>
      </div>
    </div>

    <!-- Requests List -->
    {#if filteredRequests.length === 0}
      <div class="p-12 text-center text-gray-400">
        <FileText class="w-12 h-12 mx-auto text-gray-300 mb-2 stroke-1" />
        <p class="text-sm font-medium">No applications found in this category.</p>
        <p class="text-xs text-gray-400 mt-1">Submit an On-Duty or Leave request to get started.</p>
      </div>
    {:else}
      <div class="divide-y divide-gray-100">
        {#each filteredRequests as req}
          <div class="p-5 hover:bg-[#EFF3EA]/20 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <!-- Left Info -->
            <div class="space-y-1.5 flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <!-- Type badge -->
                <span class="text-xs font-bold px-2 py-0.5 rounded-md {req.type === 'OD' ? 'bg-[#1F4D36] text-white' : 'bg-blue-600 text-white'}">
                  {req.type}
                </span>
                
                <!-- Category badge -->
                <span class="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                  {req.category}
                </span>

                <!-- Reference number -->
                <span class="text-xs font-mono text-gray-400">
                  {req.referenceNumber}
                </span>

                <!-- Status Badge -->
                {#if req.status === 'approved'}
                  <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 class="w-3.5 h-3.5" />
                    Approved
                  </span>
                {:else if req.status === 'pending_incharge'}
                  <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                    <Clock class="w-3.5 h-3.5" />
                    In Review (Class Incharge)
                  </span>
                {:else if req.status === 'pending_hod'}
                  <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 flex items-center gap-1">
                    <Clock class="w-3.5 h-3.5" />
                    Awaiting HOD Sanction
                  </span>
                {:else}
                  <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 flex items-center gap-1">
                    <XCircle class="w-3.5 h-3.5" />
                    Rejected
                  </span>
                {/if}
              </div>

              <!-- Main Title / Organization -->
              <h3 class="text-sm sm:text-base font-bold text-gray-900 leading-tight">
                {req.organization || req.category}
              </h3>

              <p class="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                {req.reason}
              </p>

              <!-- Dates and Duration -->
              <div class="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-1">
                <span class="flex items-center gap-1 text-gray-700 font-medium">
                  <Calendar class="w-3.5 h-3.5 text-gray-400" />
                  {req.startDate} to {req.endDate} ({req.totalDays} Day{req.totalDays > 1 ? 's' : ''})
                </span>
                <span>• Applied: {req.appliedAt}</span>
                {#if req.decisionMessage}
                  <span class="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded">
                    💬 "{req.decisionMessage}"
                  </span>
                {/if}
              </div>
            </div>

            <!-- Right Action Buttons -->
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <!-- Timeline details button -->
              <button
                onclick={() => selectedRequestForTimeline = req}
                class="px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-semibold flex items-center gap-1 transition"
              >
                <Eye class="w-3.5 h-3.5" />
                Track Stages
              </button>

              <!-- Approved OD QR Pass -->
              {#if req.status === 'approved' && req.type === 'OD'}
                <button
                  onclick={() => store.selectedRequestForPass = req}
                  class="px-3.5 py-1.5 rounded-lg bg-[#E0B94F] hover:bg-amber-400 text-[#1F4D36] text-xs font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ShieldCheck class="w-3.5 h-3.5" />
                  View QR Pass
                </button>
              {/if}
            </div>

          </div>
        {/each}
      </div>
    {/if}

  </div>

</div>

<!-- Modals -->
{#if selectedRequestForTimeline}
  <RequestTrackerModal
    request={selectedRequestForTimeline}
    onclose={() => selectedRequestForTimeline = null}
  />
{/if}

{#if showPredictorModal}
  <AIShortagePredictor
    onclose={() => showPredictorModal = false}
  />
{/if}
