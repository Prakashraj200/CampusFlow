<script lang="ts">
  import { store } from '../../store.svelte';
  import type { LeaveCategory } from '../../types';
  import {
    X,
    Calendar,
    AlertTriangle,
    FileText,
    CheckCircle2,
    UploadCloud,
    Clock
  } from 'lucide-svelte';

  let category = $state<LeaveCategory>('Casual Leave');
  let startDate = $state('2026-12-05');
  let endDate = $state('2026-12-05');
  let reason = $state('');
  let medicalCertificateName = $state('');
  let formError = $state('');
  let medInputRef: HTMLInputElement | null = $state(null);

  let profile = $derived(store.currentStudentProfile);

  $effect(() => {
    if (store.showApplyLeaveModal) {
      formError = '';
    }
  });

  let totalDays = $derived.by(() => {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return 0;
    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  });

  // Check Monday/Friday pattern
  let isWeekendExtension = $derived.by(() => {
    if (!startDate) return false;
    const d = new Date(startDate).getDay();
    return d === 1 || d === 5;
  });

  // Shortage prediction check
  let predictedAtt = $derived.by(() => {
    if (!profile) return 85.0;
    const currentPresent = profile.presentDays + profile.odDays;
    const projected = (currentPresent / (profile.totalWorkingDays + totalDays)) * 100;
    return Number(projected.toFixed(1));
  });

  let willTriggerShortage = $derived(predictedAtt < 75.0);

  function handleMedicalUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    formError = '';
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    if (file.size > 10 * 1024 * 1024) {
      formError = 'Medical certificate file must be smaller than 10MB.';
      return;
    }
    medicalCertificateName = file.name;
  }

  function handleSubmit() {
    formError = '';
    if (!reason.trim()) {
      formError = 'Please enter a reason for your leave.';
      return;
    }
    if (totalDays <= 0) {
      formError = 'End Date cannot be earlier than Start Date.';
      return;
    }

    if (category === 'Casual Leave' && profile && profile.leaveBalance.casual < totalDays) {
      if (!confirm(`You have only ${profile.leaveBalance.casual} casual leave(s) remaining. Do you still wish to submit?`)) {
        return;
      }
    }

    store.submitLeave({
      category,
      startDate,
      endDate,
      totalDays,
      reason,
      medicalCertificateName: category === 'Medical Leave' ? (medicalCertificateName || 'Medical_Certificate_Prescription.pdf') : undefined
    });

    reason = '';
    medicalCertificateName = '';
    store.showApplyLeaveModal = false;
  }
</script>

{#if store.showApplyLeaveModal}
  <button
    type="button"
    class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={() => store.showApplyLeaveModal = false}
    aria-label="Close modal"
  ></button>

  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100">
      
      <!-- Header -->
      <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-[#E0B94F] text-[#1F4D36] flex items-center justify-center">
            <Clock class="w-4 h-4" />
          </div>
          <div>
            <h2 class="font-bold text-lg">Apply for Leave</h2>
            <p class="text-xs text-emerald-100">MCA Department • Sona College of Technology</p>
          </div>
        </div>
        <button
          onclick={() => store.showApplyLeaveModal = false}
          class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42]"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Content -->
      <div class="p-6 overflow-y-auto space-y-4 text-gray-800">
        
        <!-- Leave Balance Indicator -->
        {#if profile}
          <div class="grid grid-cols-2 gap-3 p-3 bg-[#EFF3EA] rounded-xl border border-[#4A7A32]/20">
            <div class="text-center p-2 bg-white rounded-lg border border-gray-200 shadow-xs">
              <span class="text-[11px] text-gray-500 font-medium">Casual Leave Balance</span>
              <p class="text-lg font-bold text-[#1F4D36]">{profile.leaveBalance.casual} <span class="text-xs font-normal text-gray-500">Days Left</span></p>
            </div>
            <div class="text-center p-2 bg-white rounded-lg border border-gray-200 shadow-xs">
              <span class="text-[11px] text-gray-500 font-medium">Medical Leave Balance</span>
              <p class="text-lg font-bold text-[#1F4D36]">{profile.leaveBalance.medical} <span class="text-xs font-normal text-gray-500">Days Left</span></p>
            </div>
          </div>
        {/if}

        <!-- Leave Type -->
        <div>
          <label for="leave-type-select" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Leave Type *
          </label>
          <select
            id="leave-type-select"
            bind:value={category}
            class="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
          >
            <option value="Casual Leave">Casual Leave (CL)</option>
            <option value="Medical Leave">Medical Leave (ML)</option>
            <option value="Personal Emergency">Personal Emergency</option>
            <option value="On-Duty Compensation">Academic Compensation</option>
          </select>
        </div>

        <!-- Date Range -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="leave-start-date" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Start Date *
            </label>
            <div class="relative">
              <input
                id="leave-start-date"
                type="date"
                bind:value={startDate}
                class="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
              />
              <Calendar class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label for="leave-end-date" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              End Date *
            </label>
            <div class="relative">
              <input
                id="leave-end-date"
                type="date"
                bind:value={endDate}
                class="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
              />
              <Calendar class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs">
          <span class="text-gray-600 font-medium">Leave Days Requested:</span>
          <span class="font-bold text-[#1F4D36] bg-emerald-100 px-2 py-0.5 rounded">
            {totalDays} Day{totalDays > 1 ? 's' : ''}
          </span>
        </div>

        <!-- Reason -->
        <div>
          <label for="leave-reason-text" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Reason for Leave *
          </label>
          <textarea
            id="leave-reason-text"
            rows="3"
            bind:value={reason}
            placeholder="Specify reason (e.g. fever, family ceremony, emergency)..."
            class="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
          ></textarea>
        </div>

        <!-- Medical Certificate Upload if Medical Leave -->
        {#if category === 'Medical Leave'}
          <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <FileText class="w-4 h-4 text-blue-600" />
                Medical Certificate Upload (PDF / Image)
              </span>
              <div class="flex items-center gap-2">
                <input
                  bind:this={medInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onchange={handleMedicalUpload}
                  class="hidden"
                />
                <button
                  type="button"
                  onclick={() => medInputRef?.click()}
                  class="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  <UploadCloud class="w-3.5 h-3.5" />
                  Upload File
                </button>
                <button
                  type="button"
                  onclick={() => medicalCertificateName = 'Dr_Sivakumar_Medical_Certificate_Prescription.pdf'}
                  class="text-[11px] text-blue-700 underline font-medium cursor-pointer"
                >
                  Demo Note
                </button>
              </div>
            </div>
            {#if medicalCertificateName}
              <div class="text-xs text-blue-800 font-semibold bg-white p-2 rounded border border-blue-200 flex items-center gap-2">
                <CheckCircle2 class="w-4 h-4 text-emerald-600" />
                {medicalCertificateName}
              </div>
            {:else}
              <p class="text-[11px] text-blue-600">Please attach a registered medical practitioner certificate for absence exceeding 1 day.</p>
            {/if}
          </div>
        {/if}

        {#if formError}
          <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-center gap-2">
            <AlertTriangle class="w-4 h-4 text-rose-600 shrink-0" />
            <span>{formError}</span>
          </div>
        {/if}

        <!-- AI Warnings & Anomaly Alerts -->
        {#if willTriggerShortage || isWeekendExtension}
          <div class="p-3.5 bg-amber-50 border border-amber-300 rounded-xl space-y-1.5">
            <div class="flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <AlertTriangle class="w-4 h-4 text-amber-600" />
              AI Pattern & Attendance Warnings
            </div>
            {#if willTriggerShortage}
              <p class="text-xs text-amber-900 leading-relaxed">
                ⚠️ <strong>Shortage Warning:</strong> Taking this leave will drop your attendance to <strong>{predictedAtt}%</strong> (below the Anna University / Sona Autonomous mandatory 75% exam cutoff).
              </p>
            {/if}
            {#if isWeekendExtension}
              <p class="text-xs text-amber-800 leading-relaxed">
                ℹ️ <strong>Pattern Notice:</strong> Leave requested on a Friday/Monday will be highlighted for Class Incharge review.
              </p>
            {/if}
          </div>
        {/if}

      </div>

      <!-- Footer Buttons -->
      <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-3">
        <button
          type="button"
          onclick={() => store.showApplyLeaveModal = false}
          class="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
        >
          Cancel
        </button>
        <button
          type="button"
          onclick={handleSubmit}
          class="px-5 py-2 text-xs font-semibold rounded-lg bg-[#4A7A32] hover:bg-[#3d6628] text-white shadow-md transition"
        >
          Submit Leave Request
        </button>
      </div>

    </div>
  </div>
{/if}
