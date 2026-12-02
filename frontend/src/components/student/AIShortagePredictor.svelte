<script lang="ts">
  import { store } from '../../store.svelte';
  import { X, Sparkles, AlertTriangle, CheckCircle2, TrendingUp, HelpCircle } from 'lucide-svelte';

  let { onclose }: { onclose: () => void } = $props();

  let profile = $derived(store.currentStudentProfile);

  let extraLeaveDays = $state(2);
  let extraOdDays = $state(1);

  let totalWorking = $derived(profile ? profile.totalWorkingDays : 78);
  let currentPresent = $derived(profile ? profile.presentDays : 78);
  let currentOd = $derived(profile ? profile.odDays : 0);
  let currentAbsent = $derived(profile ? profile.absentDays : 0);
  let currentPercentage = $derived(profile ? profile.attendancePercentage : 100.0);

  // Projected calculation
  let projectedTotalDays = $derived(totalWorking + extraLeaveDays + extraOdDays);
  let projectedPresentPlusOD = $derived(currentPresent + currentOd + extraOdDays);
  let projectedPercentage = $derived.by(() => {
    if (projectedTotalDays === 0) return 100;
    const p = (projectedPresentPlusOD / projectedTotalDays) * 100;
    return Number(p.toFixed(1));
  });

  let isShortage = $derived(projectedPercentage < 75.0);
</script>

<button
  type="button"
  class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
  onclick={onclose}
  aria-label="Close modal"
></button>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
  <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100">
    
    <!-- Header -->
    <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Sparkles class="w-5 h-5 text-[#E0B94F]" />
        <div>
          <h2 class="font-bold text-base">AI Attendance Shortage Predictor</h2>
          <p class="text-xs text-emerald-100">Semester Exam Cutoff Analytics (75% Minimum)</p>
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
    <div class="p-6 space-y-5 text-gray-800">
      
      <!-- Current Metric Card -->
      <div class="grid grid-cols-3 gap-2 text-center p-3.5 bg-[#EFF3EA] rounded-xl border border-[#4A7A32]/20">
        <div>
          <span class="text-[10px] text-gray-500 font-bold uppercase">Current Attendance</span>
          <p class="text-xl font-extrabold {currentPercentage >= 75 ? 'text-[#4A7A32]' : 'text-rose-600'}">
            {currentPercentage}%
          </p>
        </div>
        <div>
          <span class="text-[10px] text-gray-500 font-bold uppercase">Present + OD</span>
          <p class="text-xl font-extrabold text-[#1F4D36]">{currentPresent + currentOd} <span class="text-xs text-gray-500">Days</span></p>
        </div>
        <div>
          <span class="text-[10px] text-gray-500 font-bold uppercase">Absent Days</span>
          <p class="text-xl font-extrabold text-amber-700">{currentAbsent} <span class="text-xs text-gray-500">Days</span></p>
        </div>
      </div>

      <!-- Simulator Inputs -->
      <div class="space-y-4">
        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="extra-leave-range" class="text-xs font-bold text-gray-700">
              Additional Planned Casual/Medical Leaves: <span class="text-[#1F4D36]">{extraLeaveDays} Day(s)</span>
            </label>
          </div>
          <input
            id="extra-leave-range"
            type="range"
            min="0"
            max="10"
            bind:value={extraLeaveDays}
            class="w-full accent-[#4A7A32] cursor-pointer"
          />
          <div class="flex justify-between text-[10px] text-gray-400">
            <span>0 days</span>
            <span>5 days</span>
            <span>10 days</span>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="extra-od-range" class="text-xs font-bold text-gray-700">
              Additional Planned Approved ODs: <span class="text-[#4A7A32]">{extraOdDays} Day(s)</span>
            </label>
          </div>
          <input
            id="extra-od-range"
            type="range"
            min="0"
            max="10"
            bind:value={extraOdDays}
            class="w-full accent-[#E0B94F] cursor-pointer"
          />
          <div class="flex justify-between text-[10px] text-gray-400">
            <span>0 days</span>
            <span>5 days</span>
            <span>10 days</span>
          </div>
        </div>
      </div>

      <!-- Projected Result Banner -->
      <div class="p-4 rounded-xl border {isShortage ? 'bg-rose-50 border-rose-300' : 'bg-emerald-50 border-emerald-300'}">
        <div class="flex items-start gap-3">
          {#if isShortage}
            <AlertTriangle class="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p class="text-sm font-bold text-rose-900">
                Attendance Shortage Risk Detected! ({projectedPercentage}%)
              </p>
              <p class="text-xs text-rose-800 mt-1 leading-relaxed">
                Your projected attendance will drop below the <strong>75.0%</strong> statutory university cutoff. You will be subject to condonation penalty or exam withholding.
              </p>
            </div>
          {:else}
            <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p class="text-sm font-bold text-emerald-900">
                Attendance Safe ({projectedPercentage}%)
              </p>
              <p class="text-xs text-emerald-800 mt-1 leading-relaxed">
                Your projected attendance remains comfortably above the <strong>75.0%</strong> threshold. Eligible for End-Semester Examinations without condonation.
              </p>
            </div>
          {/if}
        </div>
      </div>

      <!-- AI Recommendation -->
      <div class="text-xs bg-gray-50 p-3 rounded-lg border border-gray-200 text-gray-600">
        <span class="font-bold text-[#1F4D36]">💡 AI Recommendation:</span>
        <p class="mt-0.5">
          {#if isShortage}
            Try converting planned absences into verified academic ODs (internship/hackathon/symposium) where possible, which count towards attendance credit.
          {:else}
            Maintain your regular class attendance. OD permissions will ensure you do not lose academic credits during interviews and campus competitions.
          {/if}
        </p>
      </div>

    </div>

    <!-- Footer -->
    <div class="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-2">
      <button
        onclick={() => { onclose(); store.showApplyODModal = true; }}
        class="px-4 py-1.5 bg-[#EFF3EA] text-[#1F4D36] hover:bg-emerald-100 border border-[#4A7A32]/30 text-xs font-bold rounded-lg cursor-pointer"
      >
        Apply On-Duty (OD)
      </button>
      <button
        onclick={onclose}
        class="px-4 py-1.5 bg-[#1F4D36] text-white hover:bg-[#285c42] text-xs font-semibold rounded-lg cursor-pointer"
      >
        Close Simulator
      </button>
    </div>

  </div>
</div>
