<script lang="ts">
  import { store } from '../../store.svelte';
  import type { ApprovalRequest } from '../../types';
  import {
    X,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    FileText,
    Building2,
    Calendar,
    User,
    Sparkles,
    ShieldAlert,
    ExternalLink
  } from 'lucide-svelte';
  import confetti from 'canvas-confetti';

  let remarks = $state('');
  let reviewError = $state('');

  let req = $derived(store.selectedRequestForReview);
  let isHOD = $derived(store.currentUser.role === 'hod');

  // Pre-fill default remarks based on role
  $effect(() => {
    if (req) {
      reviewError = '';
      remarks = isHOD
        ? 'Verified departmental recommendation. OD approved for career growth.'
        : 'Credentials and invitation letter verified. Recommended for HOD sanction.';
    }
  });

  function handleDecision(decision: 'approved' | 'rejected') {
    if (!req) return;
    reviewError = '';

    if (decision === 'rejected' && !remarks.trim()) {
      reviewError = 'Please provide a reason or remarks for rejection.';
      return;
    }

    store.reviewRequest(req.id, decision, remarks);

    if (decision === 'approved' && isHOD) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 }
      });
    }

    store.selectedRequestForReview = null;
  }
</script>

{#if req}
  <!-- Backdrop -->
  <button
    type="button"
    class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={() => store.selectedRequestForReview = null}
    aria-label="Close modal"
  ></button>

  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[95vh] flex flex-col overflow-hidden border border-gray-100">
      
      <!-- Header -->
      <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-[#E0B94F] text-[#1F4D36] flex items-center justify-center font-bold">
            <Sparkles class="w-4 h-4" />
          </div>
          <div>
            <h2 class="font-bold text-base">
              Review {req.type} Application • {isHOD ? 'HOD Final Sanction' : 'Class Incharge Review'}
            </h2>
            <p class="text-xs text-emerald-100 font-mono">{req.referenceNumber}</p>
          </div>
        </div>
        <button
          onclick={() => store.selectedRequestForReview = null}
          class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42]"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 overflow-y-auto space-y-5 text-gray-800">
        
        <!-- Student Info Header Strip -->
        <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-[#1F4D36] text-white font-bold flex items-center justify-center text-sm">
              {req.studentName.charAt(0)}
            </div>
            <div>
              <h3 class="font-bold text-sm text-gray-900">{req.studentName}</h3>
              <p class="text-xs text-gray-500 font-mono">{req.registerNumber} • Section {req.section} (Year {req.year})</p>
            </div>
          </div>
          <span class="text-xs font-bold px-2 py-0.5 rounded {req.type === 'OD' ? 'bg-[#1F4D36] text-white' : 'bg-blue-700 text-white'}">
            {req.type} - {req.category}
          </span>
        </div>

        <!-- AI Anomaly Detection & Intelligence Card -->
        {#if req.aiAnalysis}
          <div class="p-4 rounded-xl border {req.aiAnalysis.anomalies.length > 0 ? 'bg-amber-50/70 border-amber-300' : 'bg-[#EFF3EA] border-[#4A7A32]/30'} space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold flex items-center gap-1.5 {req.aiAnalysis.anomalies.length > 0 ? 'text-amber-900' : 'text-[#1F4D36]'}">
                {#if req.aiAnalysis.anomalies.length > 0}
                  <AlertTriangle class="w-4 h-4 text-amber-600" />
                  AI Pattern & Anomaly Flagged
                {:else}
                  <Sparkles class="w-4 h-4 text-[#4A7A32]" />
                  AI Document & Risk Analysis: Clear
                {/if}
              </span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded {req.aiAnalysis.urgency === 'High' ? 'bg-rose-100 text-rose-800' : 'bg-gray-100 text-gray-700'}">
                Urgency: {req.aiAnalysis.urgency}
              </span>
            </div>

            <!-- Anomalies List -->
            {#if req.aiAnalysis.anomalies.length > 0}
              <ul class="text-xs text-amber-900 space-y-1 list-disc list-inside">
                {#each req.aiAnalysis.anomalies as anomaly}
                  <li>{anomaly}</li>
                {/each}
              </ul>
            {/if}

            <!-- OCR Extraction summary -->
            {#if req.aiAnalysis.ocrDetectedText}
              <div class="text-[11px] text-gray-600 bg-white/70 p-2 rounded border border-gray-200">
                <span class="font-semibold text-gray-800">OCR Extracted Text:</span> {req.aiAnalysis.ocrDetectedText}
              </div>
            {/if}

            <!-- Shortage risk prediction -->
            {#if req.aiAnalysis.predictedAttendanceAfterApproval}
              <p class="text-xs text-gray-600">
                Projected semester attendance after this approval: 
                <strong class="{req.aiAnalysis.predictedAttendanceAfterApproval < 75 ? 'text-rose-600' : 'text-[#4A7A32]'}">
                  {req.aiAnalysis.predictedAttendanceAfterApproval}%
                </strong>
                {#if req.aiAnalysis.predictedAttendanceAfterApproval < 75}
                  <span class="text-rose-600 font-bold ml-1">(Below 75% Cutoff!)</span>
                {/if}
              </p>
            {/if}
          </div>
        {/if}

        <!-- Details Grid -->
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div class="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <span class="text-gray-500 font-medium">Host Organization / Purpose:</span>
            <p class="font-bold text-gray-900 text-sm mt-0.5">{req.organization || req.category}</p>
          </div>
          <div class="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <span class="text-gray-500 font-medium">Dates & Duration:</span>
            <p class="font-bold text-emerald-800 text-sm mt-0.5">
              {req.startDate} to {req.endDate} ({req.totalDays} Day{req.totalDays > 1 ? 's' : ''})
            </p>
          </div>
        </div>

        <!-- Student Justification -->
        <div>
          <span class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
            Student Reason / Justification
          </span>
          <div class="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-800 leading-relaxed italic">
            "{req.reason}"
          </div>
        </div>

        <!-- Attached Document Preview Card -->
        {#if req.letterFileName}
          <div class="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
            <div class="flex items-center gap-2 text-blue-900">
              <FileText class="w-4 h-4 text-blue-600" />
              <div>
                <span class="font-semibold">{req.letterFileName}</span>
                <span class="text-[10px] text-blue-600 block">Verified PDF Letter / Invitation Attachment</span>
              </div>
            </div>
            <span class="text-xs font-semibold text-blue-700 bg-white px-2 py-1 rounded border border-blue-200">
              Verified Authenticity
            </span>
          </div>
        {/if}

        <!-- Prior Workflow Stages History -->
        {#if req.history.length > 0}
          <div>
            <span class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Previous Stage History
            </span>
            <div class="space-y-2">
              {#each req.history as h}
                <div class="p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs">
                  <div class="flex items-center justify-between font-semibold text-gray-800">
                    <span>{h.stage}: {h.approverName}</span>
                    <span class="text-emerald-700 font-bold uppercase">{h.decision}</span>
                  </div>
                  <p class="text-gray-600 italic mt-0.5">"{h.remarks}"</p>
                  <span class="text-[10px] text-gray-400 block mt-1">{h.timestamp}</span>
                </div>
              {/each}
            </div>
          </div>
        {/if}

        <!-- Remarks Input -->
        <div>
          <label for="review-remarks-input" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            Approver Remarks & Instructions *
          </label>
          <textarea
            id="review-remarks-input"
            rows="2"
            bind:value={remarks}
            placeholder="Enter verification comments or approval conditions..."
            class="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
          ></textarea>
          {#if reviewError}
            <p class="text-xs font-semibold text-rose-600 mt-1">{reviewError}</p>
          {/if}
        </div>

      </div>

      <!-- Action Footer -->
      <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3">
        <button
          onclick={() => store.selectedRequestForReview = null}
          class="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
        >
          Cancel
        </button>

        <div class="flex items-center gap-2">
          <!-- Reject Button -->
          <button
            onclick={() => handleDecision('rejected')}
            class="px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 flex items-center gap-1.5 transition"
          >
            <XCircle class="w-4 h-4 text-rose-600" />
            Reject Request
          </button>

          <!-- Approve Button -->
          <button
            onclick={() => handleDecision('approved')}
            class="px-5 py-2 text-xs font-bold text-white bg-[#4A7A32] hover:bg-[#3d6628] rounded-lg shadow-md flex items-center gap-1.5 transition"
          >
            <CheckCircle2 class="w-4 h-4 text-[#E0B94F]" />
            {isHOD ? 'Sanction & Issue Pass' : 'Approve & Forward to HOD'}
          </button>
        </div>
      </div>

    </div>
  </div>
{/if}
