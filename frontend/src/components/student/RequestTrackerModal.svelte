<script lang="ts">
  import { store } from '../../store.svelte';
  import type { ApprovalRequest } from '../../types';
  import { X, CheckCircle2, Clock, AlertCircle, FileText, ShieldCheck } from 'lucide-svelte';

  let { request, onclose }: { request: ApprovalRequest | null; onclose: () => void } = $props();
</script>

{#if request}
  <button
    type="button"
    class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={onclose}
    aria-label="Close modal"
  ></button>

  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100">
      
      <!-- Header -->
      <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between">
        <div class="flex items-center gap-2">
          <FileText class="w-5 h-5 text-[#E0B94F]" />
          <div>
            <h2 class="font-bold text-base">Request Approval Workflow Timeline</h2>
            <p class="text-xs text-emerald-100 font-mono">{request.referenceNumber}</p>
          </div>
        </div>
        <button
          onclick={onclose}
          class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42]"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Timeline Body -->
      <div class="p-6 overflow-y-auto space-y-6 text-gray-800">
        
        <!-- Summary Card -->
        <div class="p-4 bg-[#EFF3EA] rounded-xl border border-[#4A7A32]/30 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-[#1F4D36] uppercase">{request.type} • {request.category}</span>
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full {
              request.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
              request.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
              'bg-amber-100 text-amber-800'
            }">
              {request.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          <p class="text-sm font-semibold text-gray-900">{request.organization || request.category}</p>
          <p class="text-xs text-gray-600 leading-relaxed italic">{request.reason}</p>
          <div class="pt-2 flex items-center justify-between text-xs text-gray-500 border-t border-gray-200">
            <span>Duration: <strong>{request.startDate} to {request.endDate}</strong> ({request.totalDays} day{request.totalDays > 1 ? 's' : ''})</span>
            <span>Applied: {request.appliedAt}</span>
          </div>
        </div>

        <!-- Stepper -->
        <div class="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
          
          <!-- Step 1: Submission -->
          <div class="relative flex items-start gap-3">
            <div class="absolute -left-6 mt-0.5 w-5 h-5 rounded-full bg-[#4A7A32] text-white flex items-center justify-center text-xs">
              <CheckCircle2 class="w-3.5 h-3.5" />
            </div>
            <div class="text-xs">
              <p class="font-bold text-gray-900">Request Submitted by Student</p>
              <p class="text-gray-500">{request.studentName} ({request.registerNumber}) • {request.appliedAt}</p>
              {#if request.letterFileName}
                <p class="text-[11px] text-[#4A7A32] mt-0.5 font-medium">Attached: {request.letterFileName}</p>
              {/if}
            </div>
          </div>

          <!-- Step 2: Class Incharge -->
          <div class="relative flex items-start gap-3">
            <div class="absolute -left-6 mt-0.5 w-5 h-5 rounded-full {
              request.status !== 'pending_incharge' ? 'bg-[#4A7A32] text-white' : 'bg-amber-400 text-white animate-pulse'
            } flex items-center justify-center text-xs">
              {#if request.status === 'pending_incharge'}
                <Clock class="w-3.5 h-3.5" />
              {:else if request.history.find(h => h.stage === 'Class Incharge' && h.decision === 'rejected')}
                <AlertCircle class="w-3.5 h-3.5 bg-rose-600 rounded-full" />
              {:else}
                <CheckCircle2 class="w-3.5 h-3.5" />
              {/if}
            </div>
            <div class="text-xs">
              <p class="font-bold text-gray-900">Class Incharge Verification</p>
              <p class="text-gray-500">{store.config.inchargeName || 'Class Incharge'} ({store.config.sectionName} Incharge)</p>
              {#if request.status === 'pending_incharge'}
                <p class="text-amber-600 mt-1 font-semibold">Under review by Class Incharge</p>
              {:else}
                {@const inch = request.history.find(h => h.stage === 'Class Incharge')}
                {#if inch}
                  <div class="mt-1 p-2 bg-gray-50 rounded border border-gray-200 text-gray-700">
                    <span class="font-semibold text-[#1F4D36]">Decision: {inch.decision.toUpperCase()}</span>
                    <p class="mt-0.5 italic">"{inch.remarks}"</p>
                    <span class="text-[10px] text-gray-400 block mt-1">{inch.timestamp}</span>
                  </div>
                {/if}
              {/if}
            </div>
          </div>

          <!-- Step 3: HOD Sanction -->
          <div class="relative flex items-start gap-3">
            <div class="absolute -left-6 mt-0.5 w-5 h-5 rounded-full {
              request.status === 'approved' ? 'bg-[#4A7A32] text-white' :
              request.status === 'rejected' && request.currentApprover === 'completed' && request.history.some(h => h.stage === 'HOD') ? 'bg-rose-600 text-white' :
              request.status === 'pending_hod' ? 'bg-amber-400 text-white animate-pulse' :
              'bg-gray-300 text-gray-600'
            } flex items-center justify-center text-xs">
              {#if request.status === 'approved'}
                <CheckCircle2 class="w-3.5 h-3.5" />
              {:else if request.status === 'pending_hod'}
                <Clock class="w-3.5 h-3.5" />
              {:else}
                <span class="text-[10px]">3</span>
              {/if}
            </div>
            <div class="text-xs">
              <p class="font-bold text-gray-900">HOD Final Sanction</p>
              <p class="text-gray-500">{store.config.hodName || 'Head of Department'}</p>
              {#if request.status === 'pending_hod'}
                <p class="text-amber-600 mt-1 font-semibold">Awaiting HOD final signature</p>
              {:else if request.status === 'approved'}
                {@const hodHist = request.history.find(h => h.stage === 'HOD')}
                <div class="mt-1 p-2 bg-emerald-50 rounded border border-emerald-200 text-emerald-900">
                  <span class="font-bold text-[#1F4D36]">APPROVED</span>
                  <p class="mt-0.5 italic">"{hodHist?.remarks || request.officialRemarks || 'Approved'}"</p>
                  {#if request.decisionMessage}
                    <p class="mt-1 text-[11px] font-semibold text-emerald-800">
                      💬 Message: "{request.decisionMessage}"
                    </p>
                  {/if}
                  <span class="text-[10px] text-emerald-700 block mt-1">{hodHist?.timestamp}</span>
                </div>
              {:else if request.status === 'rejected' && request.history.some(h => h.stage === 'HOD')}
                {@const hodHist = request.history.find(h => h.stage === 'HOD')}
                <div class="mt-1 p-2 bg-rose-50 rounded border border-rose-200 text-rose-900">
                  <span class="font-bold text-rose-700">REJECTED</span>
                  <p class="mt-0.5 italic">"{hodHist?.remarks || 'Application declined.'}"</p>
                </div>
              {:else}
                <p class="text-gray-400 mt-0.5">Pending stage 1 clearance</p>
              {/if}
            </div>
          </div>

          <!-- Step 4: Official Pass & ERP Auto-Reflection -->
          {#if request.status === 'approved'}
            <div class="relative flex items-start gap-3">
              <div class="absolute -left-6 mt-0.5 w-5 h-5 rounded-full bg-[#E0B94F] text-[#1F4D36] flex items-center justify-center text-xs">
                <ShieldCheck class="w-3.5 h-3.5" />
              </div>
              <div class="text-xs">
                <p class="font-bold text-[#1F4D36]">Attendance Auto-Marked & Official Pass Active</p>
                <p class="text-gray-600">
                  Attendance marked as <strong>OD</strong> in college register. Your verifiable digital QR pass is active anytime.
                </p>
                {#if request.type === 'OD'}
                  <button
                    onclick={() => { const r = request; onclose(); store.selectedRequestForPass = r; }}
                    class="mt-2 px-3 py-1.5 bg-[#4A7A32] text-white rounded text-xs font-semibold hover:bg-[#3d6628] flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck class="w-3.5 h-3.5" />
                    View Official QR Pass
                  </button>
                {/if}
              </div>
            </div>
          {/if}

        </div>

      </div>

      <!-- Footer -->
      <div class="px-6 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
        <button
          onclick={onclose}
          class="px-4 py-1.5 bg-gray-200 text-gray-700 hover:bg-gray-300 text-xs font-semibold rounded-lg"
        >
          Close
        </button>
      </div>

    </div>
  </div>
{/if}
