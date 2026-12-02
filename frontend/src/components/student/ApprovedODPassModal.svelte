<script lang="ts">
  import { store } from '../../store.svelte';
  import { computePassSignature, generatePassQrDataUrl } from '../../utils/qrCode';
  import {
    X,
    CheckCircle2,
    ShieldCheck,
    GraduationCap,
    Calendar,
    Building2,
    QrCode,
    ScanLine
  } from 'lucide-svelte';

  let req = $derived(store.selectedRequestForPass);
  let studentUser = $derived(
    req ? store.users.find(u => u.id === req.studentId || u.identifier === req.registerNumber) : undefined
  );
  let qrDataUrl = $state('');
  let passToken = $derived(req ? computePassSignature(req) : '');

  $effect(() => {
    const current = req;
    if (!current) {
      qrDataUrl = '';
      return;
    }
    generatePassQrDataUrl(current, 180)
      .then(url => { qrDataUrl = url; })
      .catch(() => { qrDataUrl = ''; });
  });
</script>

{#if req}
  <!-- Backdrop -->
  <button
    type="button"
    class="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={() => store.selectedRequestForPass = null}
    aria-label="Close modal"
  ></button>

  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[95vh] flex flex-col overflow-hidden border border-gray-200">
      
      <!-- Modal Top bar -->
      <div class="px-5 py-3 bg-[#1F4D36] text-white flex items-center justify-between">
        <div class="flex items-center gap-2">
          <ShieldCheck class="w-5 h-5 text-[#E0B94F]" />
          <h2 class="font-bold text-sm sm:text-base">Official Approved On-Duty Pass</h2>
        </div>
        <div class="flex items-center gap-2">
          <button
            onclick={() => { store.selectedRequestForPass = null; store.showVerifyPassModal = true; }}
            class="px-3 py-1.5 bg-[#E0B94F] hover:bg-amber-400 text-[#1F4D36] font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
          >
            <ScanLine class="w-3.5 h-3.5" />
            Verify at Gate
          </button>
          <button
            onclick={() => store.selectedRequestForPass = null}
            class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42] cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Pass Paper Content Preview -->
      <div class="p-6 overflow-y-auto bg-gray-50 flex-1">
        <div class="bg-white rounded-xl shadow-md border-2 border-[#1F4D36]/20 p-6 relative overflow-hidden">
          
          <!-- Decorative Top Bar -->
          <div class="absolute top-0 inset-x-0 h-2 bg-[#1F4D36]"></div>
          <div class="absolute top-2 inset-x-0 h-1 bg-[#E0B94F]"></div>

          <!-- Sona Header -->
          <div class="text-center pt-2 pb-4 border-b border-gray-200">
            <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#EFF3EA] text-[#1F4D36] mb-2 font-bold">
              <GraduationCap class="w-7 h-7" />
            </div>
            <h1 class="text-base sm:text-lg font-extrabold text-[#1F4D36] tracking-tight">
              SONA COLLEGE OF TECHNOLOGY
            </h1>
            <p class="text-[11px] text-gray-500">
              (Autonomous Institution • Accredited by NAAC with "A++" Grade • Affiliated to Anna University)
            </p>
            <p class="text-[10px] text-gray-500">Salem - 636 005, Tamil Nadu</p>
            <div class="mt-2 text-xs font-bold text-[#4A7A32] uppercase tracking-wider">
              Department of Master of Computer Applications (MCA)
            </div>
          </div>

          <!-- Pass Title & Reference Badge -->
          <div class="my-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#EFF3EA] p-3.5 rounded-xl border border-[#4A7A32]/20">
            <div class="flex items-center gap-3">
              {#if studentUser?.avatar}
                <img
                  src={studentUser.avatar}
                  alt={req.studentName}
                  class="w-12 h-14 object-cover rounded-lg border-2 border-white shadow-xs shrink-0"
                />
              {/if}
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Official Sanction Order</span>
                <p class="text-sm font-extrabold text-[#1F4D36]">ON-DUTY (OD) ATTENDANCE PASS</p>
                <p class="text-[11px] font-mono font-bold text-[#4A7A32] mt-0.5">{req.referenceNumber}</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              {#if qrDataUrl}
                <div class="bg-white p-1.5 rounded-xl border border-[#1F4D36]/20 shadow-xs text-center shrink-0">
                  <img src={qrDataUrl} alt="Scannable OD Gate QR Pass" class="w-20 h-20" />
                  <span class="text-[9px] font-mono font-bold text-[#1F4D36] block mt-0.5">SCAN TO VERIFY</span>
                </div>
              {:else}
                <div class="w-20 h-20 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#1F4D36]">
                  <QrCode class="w-10 h-10" />
                </div>
              {/if}
            </div>
          </div>

          <!-- Student & OD Details Table -->
          <div class="space-y-2.5 text-xs text-gray-700 mb-6">
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">Student Name:</span>
              <span class="col-span-2 font-bold text-gray-900">{req.studentName}</span>
            </div>
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">Register Number:</span>
              <span class="col-span-2 font-mono font-bold text-gray-900">{req.registerNumber}</span>
            </div>
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">Class & Section:</span>
              <span class="col-span-2 font-medium">{req.department} • Year {req.year} ({req.section})</span>
            </div>
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">OD Category:</span>
              <span class="col-span-2 font-semibold text-[#1F4D36]">{req.category}</span>
            </div>
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">Host Organization:</span>
              <span class="col-span-2 font-bold text-gray-900">{req.organization || 'Academic Institution'}</span>
            </div>
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">Dates & Total Duration:</span>
              <span class="col-span-2 font-semibold text-emerald-800">
                {req.startDate} to {req.endDate} ({req.totalDays} Day{req.totalDays > 1 ? 's' : ''})
              </span>
            </div>
            <div class="grid grid-cols-3 py-1.5 border-b border-gray-100">
              <span class="font-semibold text-gray-500">Purpose / Activity:</span>
              <span class="col-span-2 italic text-gray-800">{req.reason}</span>
            </div>
            <div class="grid grid-cols-3 py-1.5">
              <span class="font-semibold text-gray-500">Official Decision:</span>
              <span class="col-span-2 font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 class="w-4 h-4" />
                APPROVED • Attendance Officially Credited
              </span>
            </div>
          </div>

          <!-- Digital Stamps Section -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t-2 border-dashed border-gray-200">
            <!-- Class Incharge Seal -->
            <div class="p-3 bg-[#EFF3EA]/60 rounded-xl border border-[#4A7A32]/30 text-xs">
              <div class="flex items-center gap-1.5 text-[#4A7A32] font-bold mb-1">
                <CheckCircle2 class="w-3.5 h-3.5" />
                <span>DIGITALLY VERIFIED</span>
              </div>
              <p class="font-bold text-gray-900">{store.config.inchargeName || 'Class Incharge'}</p>
              <p class="text-[11px] text-gray-500">{store.config.inchargeDesignation}</p>
              <p class="text-[10px] text-gray-400 mt-1">Verified & Forwarded</p>
            </div>

            <!-- HOD Seal -->
            <div class="p-3 bg-[#EFF3EA]/60 rounded-xl border border-[#1F4D36]/40 text-xs">
              <div class="flex items-center gap-1.5 text-[#1F4D36] font-bold mb-1">
                <ShieldCheck class="w-3.5 h-3.5 text-[#E0B94F]" />
                <span>SANCTIONED BY HOD</span>
              </div>
              <p class="font-bold text-gray-900">{store.config.hodName || 'Head of Department'}</p>
              <p class="text-[11px] text-gray-500">{store.config.hodDesignation}</p>
              <p class="text-[10px] text-gray-400 mt-1">Final Approval Sanctioned</p>
            </div>
          </div>

          <!-- Verification Hash footer -->
          <div class="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-500">
            <span class="font-mono">Cryptographic Token: <strong class="text-[#1F4D36]">{passToken}</strong></span>
            <button
              type="button"
              onclick={() => { store.selectedRequestForPass = null; store.showVerifyPassModal = true; }}
              class="inline-flex items-center gap-1 text-[#1F4D36] font-bold hover:underline cursor-pointer"
            >
              <ScanLine class="w-3 h-3" />
              Verify at Gate Desk
            </button>
          </div>

        </div>
      </div>

      <!-- Action Footer -->
      <div class="p-4 bg-white border-t border-gray-200 flex items-center justify-between">
        <p class="text-xs text-gray-500">
          Present this digital QR pass at the security gate or department attendance desk.
        </p>
        <button
          onclick={() => store.selectedRequestForPass = null}
          class="px-5 py-2 bg-[#4A7A32] hover:bg-[#3d6628] text-white font-bold text-xs rounded-lg shadow transition cursor-pointer"
        >
          Done
        </button>
      </div>

    </div>
  </div>
{/if}
