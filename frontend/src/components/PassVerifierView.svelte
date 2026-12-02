<script lang="ts">
  import { store } from '../store.svelte';
  import type { ApprovalRequest } from '../types';
  import { computePassSignature, generatePassQrDataUrl } from '../utils/qrCode';
  import {
    ShieldCheck,
    ShieldAlert,
    QrCode,
    Search,
    CheckCircle2,
    XCircle,
    Clock,
    X,
    ScanLine,
    Building2,
    Calendar,
    User
  } from 'lucide-svelte';

  let { isModal = false, onclose }: { isModal?: boolean; onclose?: () => void } = $props();

  let query = $state('');
  let verificationResult = $state<{
    found: boolean;
    valid: boolean;
    tampered: boolean;
    reason: string;
    request?: ApprovalRequest;
    expectedSig?: string;
    qrUrl?: string;
  } | null>(null);

  let approvedPasses = $derived(
    store.requests.filter(r => r.type === 'OD' && r.status === 'approved')
  );

  async function verifyInput(rawInput?: string) {
    const input = (rawInput ?? query).trim();
    if (!input) {
      verificationResult = null;
      return;
    }

    let refToFind = input;
    let scannedSig: string | undefined;

    // Support pasting full QR JSON payload directly
    if (input.startsWith('{')) {
      try {
        const parsed = JSON.parse(input);
        if (parsed.ref) refToFind = String(parsed.ref);
        if (parsed.sig) scannedSig = String(parsed.sig);
      } catch {
        // fall through to string matching
      }
    }

    const upper = refToFind.toUpperCase();
    const matched = store.requests.find(r => {
      const sig = computePassSignature(r);
      return (
        r.referenceNumber.toUpperCase() === upper ||
        r.id.toUpperCase() === upper ||
        sig.toUpperCase() === upper
      );
    });

    if (!matched) {
      verificationResult = {
        found: false,
        valid: false,
        tampered: false,
        reason: `No record found matching "${refToFind}". Please verify the Reference Number or Cryptographic Token.`
      };
      return;
    }

    const expectedSig = computePassSignature(matched);
    if (scannedSig && scannedSig.toUpperCase() !== expectedSig.toUpperCase()) {
      verificationResult = {
        found: true,
        valid: false,
        tampered: true,
        reason: 'Cryptographic signature mismatch! This QR payload may have been altered or forged.',
        request: matched,
        expectedSig
      };
      return;
    }

    let qrUrl = '';
    try {
      qrUrl = await generatePassQrDataUrl(matched, 140);
    } catch {
      qrUrl = '';
    }

    if (matched.status === 'approved') {
      verificationResult = {
        found: true,
        valid: true,
        tampered: false,
        reason: 'Authentic, HOD-sanctioned pass verified in real time.',
        request: matched,
        expectedSig,
        qrUrl
      };
    } else if (matched.status.startsWith('pending')) {
      verificationResult = {
        found: true,
        valid: false,
        tampered: false,
        reason: `Pass is currently ${matched.status === 'pending_hod' ? 'awaiting HOD final sanction' : 'pending Class Incharge review'}. Gate exit is NOT yet authorized.`,
        request: matched,
        expectedSig,
        qrUrl
      };
    } else {
      verificationResult = {
        found: true,
        valid: false,
        tampered: false,
        reason: 'This application was REJECTED and is invalid for campus clearance.',
        request: matched,
        expectedSig,
        qrUrl
      };
    }
  }

  function quickSelect(req: ApprovalRequest) {
    query = req.referenceNumber;
    verifyInput(req.referenceNumber);
  }
</script>

<div class="{isModal ? 'bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200' : 'space-y-6'}">
  
  <!-- Header -->
  <div class="{isModal ? 'px-6 py-4 bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] text-white flex items-center justify-between shrink-0' : 'bg-white p-6 rounded-2xl shadow-xs border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4'}">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-xl {isModal ? 'bg-[#E0B94F] text-[#1F4D36]' : 'bg-[#EFF3EA] text-[#1F4D36]'} flex items-center justify-center shrink-0">
        <ScanLine class="w-5 h-5" />
      </div>
      <div>
        <h2 class="text-base sm:text-lg font-black {isModal ? 'text-white' : 'text-gray-900'}">
          QR Gate Pass & Authenticity Verifier
        </h2>
        <p class="text-xs {isModal ? 'text-emerald-100' : 'text-gray-500'}">
          Instant &lt;1s verification for Security Desk, Invigilators, and Faculty
        </p>
      </div>
    </div>

    {#if isModal && onclose}
      <button
        type="button"
        onclick={onclose}
        class="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
        aria-label="Close verifier"
      >
        <X class="w-5 h-5" />
      </button>
    {/if}
  </div>

  <!-- Body -->
  <div class="{isModal ? 'p-6 overflow-y-auto space-y-5 flex-1' : 'space-y-5'}">
    
    <!-- Search / Scan Input Card -->
    <div class="bg-white {isModal ? '' : 'p-6 rounded-2xl shadow-xs border border-gray-100'} space-y-4">
      <form
        onsubmit={(e) => { e.preventDefault(); verifyInput(); }}
        class="flex flex-col sm:flex-row gap-2.5"
      >
        <div class="relative flex-1">
          <input
            type="text"
            bind:value={query}
            placeholder="Enter Ref No (e.g. SCT/MCA/2026/OD-2041), Token (SCT-OD-...), or paste QR JSON"
            class="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] font-mono"
          />
          <QrCode class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
        </div>

        <button
          type="submit"
          class="px-5 py-2.5 bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
        >
          <Search class="w-4 h-4 text-[#E0B94F]" />
          <span>Verify Pass</span>
        </button>
      </form>

      <!-- Quick Test Chips -->
      {#if store.requests.length > 0}
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Quick Verify:</span>
          {#each store.requests.slice(0, 4) as req}
            <button
              type="button"
              onclick={() => quickSelect(req)}
              class="px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold transition cursor-pointer {
                req.status === 'approved'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : req.status === 'rejected'
                    ? 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                    : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }"
            >
              {req.referenceNumber} ({req.status === 'approved' ? 'Valid' : req.status === 'rejected' ? 'Rejected' : 'Pending'})
            </button>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Verification Result Panel -->
    {#if verificationResult}
      {#if verificationResult.valid && verificationResult.request}
        {@const req = verificationResult.request}
        <div class="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 space-y-4 shadow-sm">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-200 pb-3">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 class="w-6 h-6" />
              </div>
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded">
                  VERIFIED • GATE CLEARANCE GRANTED
                </span>
                <h3 class="text-base font-black text-emerald-950 mt-1">
                  {req.studentName} ({req.registerNumber})
                </h3>
              </div>
            </div>
            {#if verificationResult.qrUrl}
              <img src={verificationResult.qrUrl} alt="Verified Pass QR" class="w-20 h-20 rounded-xl border-2 border-white shadow bg-white p-1 shrink-0" />
            {/if}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="bg-white p-3 rounded-xl border border-emerald-200">
              <span class="text-gray-500 font-semibold block">Pass Reference & Type</span>
              <p class="font-mono font-bold text-[#1F4D36] mt-0.5">{req.referenceNumber} • {req.type} ({req.category})</p>
            </div>
            <div class="bg-white p-3 rounded-xl border border-emerald-200">
              <span class="text-gray-500 font-semibold block">Authorized Dates</span>
              <p class="font-bold text-gray-900 mt-0.5">{req.startDate} to {req.endDate} ({req.totalDays} Day{req.totalDays > 1 ? 's' : ''})</p>
            </div>
            <div class="bg-white p-3 rounded-xl border border-emerald-200">
              <span class="text-gray-500 font-semibold block">Host Organization</span>
              <p class="font-bold text-gray-900 mt-0.5">{req.organization || req.category}</p>
            </div>
            <div class="bg-white p-3 rounded-xl border border-emerald-200">
              <span class="text-gray-500 font-semibold block">Cryptographic Token</span>
              <p class="font-mono font-bold text-emerald-800 mt-0.5">{verificationResult.expectedSig}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-900 pt-1">
            <span>Class Incharge: <strong>{req.history.find(h => h.stage === 'Class Incharge')?.approverName || store.config.inchargeName}</strong></span>
            <span>Sanctioned By: <strong>{req.history.find(h => h.stage === 'HOD')?.approverName || store.config.hodName}</strong></span>
          </div>
        </div>
      {:else}
        <div class="border-2 rounded-2xl p-5 flex items-start gap-3.5 {verificationResult.tampered || !verificationResult.found ? 'bg-rose-50 border-rose-400' : 'bg-amber-50 border-amber-400'}">
          <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0 {verificationResult.tampered || !verificationResult.found ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'}">
            {#if verificationResult.tampered || !verificationResult.found}
              <XCircle class="w-6 h-6" />
            {:else}
              <Clock class="w-6 h-6" />
            {/if}
          </div>
          <div class="space-y-1 text-xs">
            <h3 class="text-sm font-black {verificationResult.tampered || !verificationResult.found ? 'text-rose-950' : 'text-amber-950'}">
              {verificationResult.tampered
                ? 'SECURITY ALERT: PASS SIGNATURE INVALID'
                : !verificationResult.found
                  ? 'PASS NOT FOUND'
                  : 'CLEARANCE NOT ACTIVE'}
            </h3>
            <p class="{verificationResult.tampered || !verificationResult.found ? 'text-rose-800' : 'text-amber-900'}">
              {verificationResult.reason}
            </p>
            {#if verificationResult.request}
              <p class="font-mono text-[11px] text-gray-700 pt-1">
                Student: {verificationResult.request.studentName} ({verificationResult.request.registerNumber}) • Status: {verificationResult.request.status.toUpperCase()}
              </p>
            {/if}
          </div>
        </div>
      {/if}
    {:else}
      <div class="bg-[#EFF3EA]/60 border border-[#4A7A32]/20 rounded-2xl p-6 text-center space-y-2">
        <ShieldCheck class="w-10 h-10 text-[#1F4D36] mx-auto" />
        <h3 class="text-sm font-bold text-[#1F4D36]">Ready to Verify Gate Passes</h3>
        <p class="text-xs text-gray-600 max-w-md mx-auto">
          Currently <strong>{approvedPasses.length}</strong> sanctioned OD pass(es) active in the institutional ledger. Select a quick-verify pass above or enter any Reference Number.
        </p>
      </div>
    {/if}

  </div>

</div>
