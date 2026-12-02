<script lang="ts">
  import { store } from '../../store.svelte';
  import type { User, ApprovalRequest } from '../../types';
  import {
    X,
    User as UserIcon,
    Calendar,
    Clock,
    FileText,
    CheckCircle2,
    XCircle,
    Download,
    ShieldCheck,
    Building2,
    Sparkles,
    AlertCircle,
    Eye
  } from 'lucide-svelte';

  let {
    student,
    selectedMonth,
    onclose
  }: {
    student: User;
    selectedMonth: string;
    onclose: () => void;
  } = $props();

  let profile = $derived(store.studentProfiles[student.id]);
  
  // All requests for this student
  let allStudentRequests = $derived(
    store.requests.filter(r => r.studentId === student.id || r.registerNumber === student.identifier)
  );

  // Filtered by month if selected
  let displayedRequests = $derived.by(() => {
    if (!selectedMonth || selectedMonth === 'ALL') return allStudentRequests;
    return allStudentRequests.filter(r => r.startDate.startsWith(selectedMonth));
  });

  let odRequests = $derived(displayedRequests.filter(r => r.type === 'OD'));
  let leaveRequests = $derived(displayedRequests.filter(r => r.type === 'LEAVE'));

  let approvedOdDays = $derived(
    odRequests.filter(r => r.status === 'approved').reduce((acc, r) => acc + r.totalDays, 0)
  );

  let approvedLeaveDays = $derived(
    leaveRequests.filter(r => r.status === 'approved').reduce((acc, r) => acc + r.totalDays, 0)
  );

  let pendingCount = $derived(
    displayedRequests.filter(r => r.status.startsWith('pending')).length
  );

  let activeTypeFilter = $state<'ALL' | 'OD' | 'LEAVE'>('ALL');

  let filteredList = $derived.by(() => {
    if (activeTypeFilter === 'ALL') return displayedRequests;
    return displayedRequests.filter(r => r.type === activeTypeFilter);
  });
</script>

<!-- Backdrop -->
<div
  class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
  role="dialog"
  aria-modal="true"
>
  <!-- Card -->
  <div class="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col transform transition-all animate-scale-up">
    
    <!-- Header Banner -->
    <div class="bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] p-6 text-white relative shrink-0">
      <button
        onclick={onclose}
        class="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
        title="Close"
      >
        <X class="w-4 h-4" />
      </button>

      <div class="flex items-center gap-2 text-xs font-bold text-[#E0B94F] uppercase tracking-wider mb-1">
        <ShieldCheck class="w-4 h-4" />
        Admin Student Activity Monitor
      </div>
      <h2 class="text-xl sm:text-2xl font-black text-white tracking-tight">
        {student.name}
      </h2>
      <p class="text-xs text-emerald-100/90 mt-0.5 font-mono">
        Register No: {student.identifier} • Section {student.section || 'MCA-A'} • Batch {student.batch || '2024-2026'}
      </p>
    </div>

    <!-- Quick Metrics Strip -->
    <div class="bg-[#EFF3EA]/70 p-4 border-b border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
      <div class="bg-white p-3 rounded-xl border border-gray-200/80 shadow-2xs">
        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Attendance</span>
        <p class="text-lg font-black {profile && profile.attendancePercentage < 75 ? 'text-rose-600' : 'text-[#1F4D36]'} mt-0.5">
          {profile?.attendancePercentage ?? 100.0}%
        </p>
        <span class="text-[10px] font-bold text-emerald-700">Exam Eligible</span>
      </div>

      <div class="bg-white p-3 rounded-xl border border-gray-200/80 shadow-2xs">
        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">OD Days ({selectedMonth})</span>
        <p class="text-lg font-black text-[#1F4D36] mt-0.5">
          {approvedOdDays} Days
        </p>
        <span class="text-[10px] text-gray-500">{odRequests.length} Applications</span>
      </div>

      <div class="bg-white p-3 rounded-xl border border-gray-200/80 shadow-2xs">
        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Leaves Taken ({selectedMonth})</span>
        <p class="text-lg font-black text-amber-800 mt-0.5">
          {approvedLeaveDays} Days
        </p>
        <span class="text-[10px] text-gray-500">{leaveRequests.length} Applications</span>
      </div>

      <div class="bg-white p-3 rounded-xl border border-gray-200/80 shadow-2xs">
        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Pending Actions</span>
        <p class="text-lg font-black text-blue-700 mt-0.5">
          {pendingCount} Pending
        </p>
        <span class="text-[10px] text-gray-500">In Verification</span>
      </div>
    </div>

    <!-- Scrollable Content Body -->
    <div class="p-6 overflow-y-auto space-y-4 flex-1">
      
      <!-- Filter controls -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-100">
        <div>
          <h3 class="text-xs font-bold text-gray-900 uppercase tracking-wider">
            Detailed Application Log
          </h3>
          <p class="text-[11px] text-gray-500">
            Showing records for period: <span class="font-bold text-[#1F4D36]">{selectedMonth === 'ALL' ? 'All Months' : selectedMonth}</span>
          </p>
        </div>

        <div class="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
          <button
            onclick={() => activeTypeFilter = 'ALL'}
            class="px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer {activeTypeFilter === 'ALL' ? 'bg-white text-[#1F4D36] shadow-xs' : 'text-gray-600 hover:text-gray-900'}"
          >
            All ({displayedRequests.length})
          </button>
          <button
            onclick={() => activeTypeFilter = 'OD'}
            class="px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer {activeTypeFilter === 'OD' ? 'bg-[#1F4D36] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'}"
          >
            On-Duty ({odRequests.length})
          </button>
          <button
            onclick={() => activeTypeFilter = 'LEAVE'}
            class="px-2.5 py-1 text-xs font-bold rounded-lg transition cursor-pointer {activeTypeFilter === 'LEAVE' ? 'bg-[#1F4D36] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'}"
          >
            Leaves ({leaveRequests.length})
          </button>
        </div>
      </div>

      {#if filteredList.length === 0}
        <div class="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <Calendar class="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p class="text-xs font-bold text-gray-700">No applications recorded for this period</p>
          <p class="text-[11px] text-gray-400 mt-0.5">The student has not applied for any {activeTypeFilter === 'ALL' ? 'OD or Leave' : activeTypeFilter} in {selectedMonth}.</p>
        </div>
      {:else}
        <div class="space-y-3">
          {#each filteredList as r}
            <div class="p-4 rounded-xl border border-gray-200 bg-white hover:border-[#4A7A32] shadow-2xs transition">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase {r.type === 'OD' ? 'bg-[#1F4D36] text-white' : 'bg-amber-800 text-white'}">
                    {r.type}
                  </span>
                  <span class="text-xs font-bold text-gray-900">{r.category}</span>
                  <span class="text-[10px] font-mono text-gray-400">Ref: {r.referenceNumber}</span>
                </div>

                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold w-fit {
                  r.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                  r.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                  'bg-amber-100 text-amber-800'
                }">
                  {r.status === 'approved' ? '✓ APPROVED & CREDITED' : r.status.toUpperCase()}
                </span>
              </div>

              <div class="text-xs text-gray-700 space-y-1 mb-2">
                {#if r.organization}
                  <p class="flex items-center gap-1.5 font-medium">
                    <Building2 class="w-3.5 h-3.5 text-gray-400" />
                    <span>Host / Organization: <strong class="text-gray-900">{r.organization}</strong></span>
                  </p>
                {/if}
                <p class="flex items-center gap-1.5 font-medium">
                  <Calendar class="w-3.5 h-3.5 text-gray-400" />
                  <span>Duration: <strong class="text-gray-900">{r.startDate} to {r.endDate}</strong> ({r.totalDays} Day{r.totalDays > 1 ? 's' : ''})</span>
                </p>
                <p class="text-gray-600 bg-gray-50 p-2 rounded-lg text-[11px] leading-relaxed">
                  Reason: "{r.reason}"
                </p>
              </div>

              {#if r.letterFileName}
                <div class="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                  <span class="text-gray-500 flex items-center gap-1">
                    <FileText class="w-3.5 h-3.5 text-[#4A7A32]" />
                    Proof Document: <strong class="text-gray-700">{r.letterFileName}</strong>
                  </span>
                  <span class="text-[10px] text-emerald-700 font-bold">Verified by Faculty</span>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}

    </div>

    <!-- Footer Actions -->
    <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end shrink-0">
      <button
        type="button"
        onclick={onclose}
        class="px-5 py-2.5 text-xs font-bold rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition cursor-pointer"
      >
        Close
      </button>
    </div>

  </div>
</div>
