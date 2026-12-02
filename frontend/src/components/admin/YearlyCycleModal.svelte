<script lang="ts">
  import { store } from '../../store.svelte';
  import { X, RefreshCw, GraduationCap, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-svelte';
  import confetti from 'canvas-confetti';

  let { onclose }: { onclose: () => void } = $props();

  let isProcessing = $state(false);
  let cycleCompleted = $state(false);
  let cycleStats = $state<{ promotedCount: number; relievedCount: number } | null>(null);

  function handleExecuteCycle() {
    isProcessing = true;
    setTimeout(() => {
      const stats = store.executeYearlyCycle();
      cycleStats = stats;
      isProcessing = false;
      cycleCompleted = true;
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    }, 1000);
  }
</script>

<button
  type="button"
  class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
  onclick={onclose}
  aria-label="Close modal"
></button>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
  <div class="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-gray-100">
    
    <!-- Header -->
    <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between">
      <div class="flex items-center gap-2">
        <RefreshCw class="w-5 h-5 text-[#E0B94F]" />
        <div>
          <h2 class="font-bold text-base">Academic Year Promotion & Relieving Cycle</h2>
          <p class="text-xs text-emerald-100">Automated Student Lifecycle Management</p>
        </div>
      </div>
      <button
        onclick={onclose}
        class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42]"
      >
        <X class="w-5 h-5" />
      </button>
    </div>

    <!-- Body -->
    <div class="p-6 space-y-4 text-gray-800">
      
      {#if !cycleCompleted}
        <p class="text-xs text-gray-600 leading-relaxed">
          Executing the academic yearly rollover updates the student lifecycle across the institution:
        </p>

        <!-- Promotion Stage 1 -->
        <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
          <div>
            <p class="font-bold text-emerald-900">1st Year Students (Batch 2025-2027)</p>
            <p class="text-emerald-700 text-[11px] mt-0.5">Automatically promoted to 2nd Year MCA with updated semester register.</p>
          </div>
          <span class="text-xs font-bold text-emerald-800 bg-white px-2 py-1 rounded shadow-xs">
            Promote ➔
          </span>
        </div>

        <!-- Relieving Stage 2 -->
        <div class="p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
          <div>
            <p class="font-bold text-blue-900">2nd Year Final Years (Batch 2024-2026)</p>
            <p class="text-blue-700 text-[11px] mt-0.5">Graduated and safely converted to Relieved / Alumni read-only archive status.</p>
          </div>
          <span class="text-xs font-bold text-blue-800 bg-white px-2 py-1 rounded shadow-xs">
            Relieve 🎓
          </span>
        </div>

        <div class="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2 text-xs text-amber-900">
          <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Audit Note:</strong> All past approved OD passes and attendance records will remain permanently archived in the institutional compliance ledger.
          </span>
        </div>
      {:else}
        <!-- Success State -->
        <div class="py-6 text-center space-y-3">
          <div class="w-14 h-14 rounded-full bg-emerald-100 text-[#1F4D36] mx-auto flex items-center justify-center">
            <CheckCircle2 class="w-8 h-8 text-[#4A7A32]" />
          </div>
          <h3 class="text-base font-bold text-gray-900">
            Academic Yearly Rollover Successfully Executed!
          </h3>
          <p class="text-xs text-gray-600 max-w-sm mx-auto">
            Promoted <strong>{cycleStats?.promotedCount || 1}</strong> 1st Year student(s) to 2nd Year, and relieved <strong>{cycleStats?.relievedCount || 4}</strong> graduating final-year student(s) to alumni archive.
          </p>
        </div>
      {/if}

    </div>

    <!-- Footer -->
    <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
      {#if !cycleCompleted}
        <button
          onclick={onclose}
          class="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
        >
          Cancel
        </button>
        <button
          onclick={handleExecuteCycle}
          disabled={isProcessing}
          class="px-5 py-2 bg-[#1F4D36] hover:bg-[#285c42] text-white text-xs font-bold rounded-lg shadow-md flex items-center gap-2 transition disabled:opacity-50"
        >
          <RefreshCw class="w-3.5 h-3.5 {isProcessing ? 'animate-spin' : ''}" />
          {isProcessing ? 'Processing Rollover...' : 'Execute Yearly Rollover Now'}
        </button>
      {:else}
        <button
          onclick={onclose}
          class="px-5 py-2 bg-[#4A7A32] text-white text-xs font-bold rounded-lg shadow transition"
        >
          Done
        </button>
      {/if}
    </div>

  </div>
</div>
