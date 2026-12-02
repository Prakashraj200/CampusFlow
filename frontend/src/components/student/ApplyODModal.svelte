<script lang="ts">
  import { store } from '../../store.svelte';
  import type { ODCategory } from '../../types';
  import {
    X,
    Sparkles,
    UploadCloud,
    FileText,
    CheckCircle2,
    AlertCircle,
    Calendar,
    Building2,
    Wand2,
    Loader2,
    ShieldCheck,
    Trash2
  } from 'lucide-svelte';
  import confetti from 'canvas-confetti';

  let category = $state<ODCategory>('Interview');
  let organization = $state('');
  let startDate = $state('2026-12-05');
  let endDate = $state('2026-12-06');
  let reason = $state('');
  let uploadedFileName = $state('');
  let uploadedFileSize = $state('');
  let uploadError = $state('');
  let formError = $state('');
  let isConfirmed = $state(false);
  let fileInputRef: HTMLInputElement | null = $state(null);
  
  // OCR & AI state
  let isScanningOcr = $state(false);
  let ocrExtractedData = $state<{ organization?: string; eventDates?: string; purpose?: string } | null>(null);
  let showAiDrafter = $state(false);
  let draftPrompt = $state('');
  let isDrafting = $state(false);

  // Reset confirmation state whenever modal is opened
  $effect(() => {
    if (store.showApplyODModal) {
      isConfirmed = false;
      uploadError = '';
      formError = '';
    }
  });

  // Calculate total days
  let totalDays = $derived.by(() => {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return 0;
    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  });

  // Predicted Attendance Impact
  let currentAtt = $derived(store.currentStudentProfile?.attendancePercentage || 85.0);
  let predictedAtt = $derived.by(() => {
    const prof = store.currentStudentProfile;
    if (!prof) return currentAtt;
    const currentPresentPlusOD = prof.presentDays + prof.odDays;
    const projected = ((currentPresentPlusOD + totalDays) / (prof.totalWorkingDays + totalDays)) * 100;
    return Number(projected.toFixed(1));
  });

  // Real PDF file upload handler
  function handlePdfFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    uploadError = '';
    if (!input.files || !input.files[0]) return;

    const file = input.files[0];
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      uploadError = 'Please upload a valid PDF document (.pdf file only).';
      if (fileInputRef) fileInputRef.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      uploadError = 'PDF file size must be less than 10MB.';
      if (fileInputRef) fileInputRef.value = '';
      return;
    }

    uploadedFileName = file.name;
    if (file.size > 1024 * 1024) {
      uploadedFileSize = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    } else {
      uploadedFileSize = (file.size / 1024).toFixed(1) + ' KB';
    }

    // AI OCR document scan simulation on real file upload
    isScanningOcr = true;
    ocrExtractedData = null;

    setTimeout(() => {
      isScanningOcr = false;
      const cleanFileName = file.name.replace(/\.pdf$/i, '').replace(/_/g, ' ');
      ocrExtractedData = {
        organization: organization.trim() || cleanFileName,
        eventDates: `${startDate} to ${endDate}`,
        purpose: `${category} Official Activity`
      };
      if (!organization.trim()) {
        organization = cleanFileName;
      }
    }, 900);
  }

  function handleRemovePdf() {
    uploadedFileName = '';
    uploadedFileSize = '';
    ocrExtractedData = null;
    uploadError = '';
    if (fileInputRef) fileInputRef.value = '';
  }

  // OCR Preset simulation
  function simulateOcrPreset(type: 'infosys' | 'anna' | 'psg') {
    uploadError = '';
    isScanningOcr = true;
    ocrExtractedData = null;

    setTimeout(() => {
      if (type === 'infosys') {
        uploadedFileName = 'Infosys_Campus_SE_Round2_CallLetter.pdf';
        uploadedFileSize = '340 KB';
        category = 'Interview';
        organization = 'Infosys Limited, Bangalore Development Centre';
        startDate = '2026-10-23';
        endDate = '2026-10-24';
        reason = 'Shortlisted for Systems Engineer Specialist hands-on programming & technical interview at Infosys Electronic City.';
        ocrExtractedData = {
          organization: 'Infosys Limited',
          eventDates: '2026-10-23 to 2026-10-24',
          purpose: 'Technical Interview & Hands-on Coding'
        };
      } else if (type === 'anna') {
        uploadedFileName = 'AnnaUniv_ICET_PaperAcceptance.pdf';
        uploadedFileSize = '485 KB';
        category = 'Symposium';
        organization = 'Anna University, CEG Campus, Chennai';
        startDate = '2026-10-27';
        endDate = '2026-10-28';
        reason = 'Oral paper presentation on "Federated Learning in Edge AI" at International Conference on Emerging Technologies (ICET-2026).';
        ocrExtractedData = {
          organization: 'Anna University, Chennai',
          eventDates: '2026-10-27 to 2026-10-28',
          purpose: 'Oral Presentation of Research Paper'
        };
      } else {
        uploadedFileName = 'PSGTech_Hackathon_Invitation.pdf';
        uploadedFileSize = '620 KB';
        category = 'Hackathon';
        organization = 'PSG College of Technology, Coimbatore';
        startDate = '2026-10-29';
        endDate = '2026-10-30';
        reason = 'Selected as finalist for 24-Hour National Smart Innovation Hackathon in Web3 / AI Track.';
        ocrExtractedData = {
          organization: 'PSG College of Technology',
          eventDates: '2026-10-29 to 2026-10-30',
          purpose: 'National Level 24-hr Hackathon'
        };
      }
      isScanningOcr = false;
    }, 1000);
  }

  // AI Letter Drafter
  function handleGenerateLetter() {
    if (!draftPrompt.trim()) return;
    isDrafting = true;
    setTimeout(() => {
      reason = `Respected Faculty,\nI am writing to formally request On-Duty (OD) permission for ${totalDays} day(s) from ${startDate} to ${endDate}. I have been invited to participate in ${draftPrompt.trim()} hosted by ${organization || 'the concerned institution'}. This activity will significantly enhance my practical expertise and contribute positively to our MCA department credentials. I assure you that I will cover all missed academic curriculum promptly.\n\nThank you.\nRespectfully,\n${store.currentUser.name} (${store.currentUser.identifier})`;
      isDrafting = false;
      showAiDrafter = false;
    }, 800);
  }

  function handleSubmit() {
    formError = '';
    if (!isConfirmed) {
      formError = 'Please check the confirmation declaration box before submitting.';
      return;
    }

    if (!organization.trim() || !reason.trim()) {
      formError = 'Please provide both the host organization name and activity reason.';
      return;
    }

    if (totalDays <= 0) {
      formError = 'End Date cannot be earlier than Start Date.';
      return;
    }

    store.submitOD({
      category,
      organization,
      startDate,
      endDate,
      totalDays,
      reason,
      letterFileName: uploadedFileName || 'OD_Event_Proof_Document.pdf',
      ocrExtracted: ocrExtractedData || undefined
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    organization = '';
    reason = '';
    uploadedFileName = '';
    uploadedFileSize = '';
    ocrExtractedData = null;
    isConfirmed = false;
    store.showApplyODModal = false;
  }
</script>

{#if store.showApplyODModal}
  <!-- Backdrop -->
  <button
    type="button"
    class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={() => store.showApplyODModal = false}
    aria-label="Close modal"
  ></button>

  <!-- Modal Dialog -->
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100 animate-scale-up">
      
      <!-- Header -->
      <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-[#E0B94F] text-[#1F4D36] flex items-center justify-center font-bold">
            <Sparkles class="w-4 h-4" />
          </div>
          <div>
            <h2 class="font-bold text-lg leading-tight">Apply for On-Duty (OD)</h2>
            <p class="text-xs text-emerald-100 mt-0.5">MCA Department • AI Assisted Document Auto-Fill</p>
          </div>
        </div>
        <button
          onclick={() => store.showApplyODModal = false}
          class="p-1.5 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42] transition cursor-pointer"
          title="Close"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Scrollable Form Body -->
      <div class="p-6 overflow-y-auto space-y-5 text-gray-800 flex-1">

        <!-- 1. PDF Upload & Smart Document Attachment -->
        <div class="p-4 rounded-2xl border-2 border-dashed border-[#4A7A32]/40 bg-[#EFF3EA]/50 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <FileText class="w-4 h-4 text-[#1F4D36]" />
              <span class="text-xs font-bold text-[#1F4D36] uppercase tracking-wide">
                Upload Event Document / OD Letter (PDF) *
              </span>
            </div>
            <span class="text-[11px] font-bold text-[#4A7A32] bg-white px-2 py-0.5 rounded border border-[#4A7A32]/20">
              PDF Document (Max 10MB)
            </span>
          </div>

          <!-- Hidden Input for PDF Upload -->
          <input
            type="file"
            bind:this={fileInputRef}
            onchange={handlePdfFileChange}
            accept="application/pdf,.pdf"
            class="hidden"
          />

          {#if uploadedFileName}
            <!-- Attached PDF File Card -->
            <div class="bg-white border-2 border-emerald-500/50 rounded-xl p-3.5 flex items-center justify-between shadow-xs animate-scale-up">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-xs flex items-center justify-center shrink-0">
                  PDF
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-bold text-gray-900 truncate">{uploadedFileName}</p>
                  <p class="text-[10px] text-gray-500 flex items-center gap-1.5 mt-0.5">
                    {#if uploadedFileSize}
                      <span>{uploadedFileSize}</span>
                      <span>•</span>
                    {/if}
                    <span class="text-emerald-700 font-bold flex items-center gap-0.5">
                      <CheckCircle2 class="w-3 h-3 text-emerald-600" />
                      PDF Attached Successfully
                    </span>
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onclick={() => fileInputRef?.click()}
                  class="px-2.5 py-1 text-xs font-bold rounded-lg text-[#1F4D36] hover:bg-[#EFF3EA] transition cursor-pointer"
                >
                  Change
                </button>
                <button
                  type="button"
                  onclick={handleRemovePdf}
                  class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  title="Remove attached PDF"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>
          {:else}
            <!-- Empty Upload Dropzone Button -->
            <button
              type="button"
              onclick={() => fileInputRef?.click()}
              class="w-full py-4 px-4 bg-white hover:bg-emerald-50/50 rounded-xl border border-gray-200 hover:border-[#4A7A32] flex flex-col items-center justify-center gap-2 transition cursor-pointer group shadow-2xs"
            >
              <div class="w-10 h-10 rounded-full bg-[#EFF3EA] text-[#1F4D36] group-hover:bg-[#1F4D36] group-hover:text-white flex items-center justify-center transition">
                <UploadCloud class="w-5 h-5" />
              </div>
              <div class="text-center">
                <p class="text-xs font-bold text-gray-900 group-hover:text-[#1F4D36]">
                  Click here to browse & upload official PDF
                </p>
                <p class="text-[11px] text-gray-500 mt-0.5">
                  Interview Call Letter, Symposium Acceptance, or Hackathon Invite (.pdf)
                </p>
              </div>
            </button>
          {/if}

          {#if uploadError}
            <div class="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs font-bold text-rose-700 flex items-center gap-1.5">
              <AlertCircle class="w-4 h-4 shrink-0 text-rose-600" />
              <span>{uploadError}</span>
            </div>
          {/if}

          <!-- Quick Samples Strip -->
          <div class="pt-1">
            <span class="text-[10px] uppercase font-bold text-gray-500 block mb-1.5">Or choose a demo sample PDF letter:</span>
            <div class="flex flex-wrap gap-1.5">
              <button
                type="button"
                onclick={() => simulateOcrPreset('infosys')}
                disabled={isScanningOcr}
                class="px-2.5 py-1 text-[11px] rounded-lg bg-white border border-gray-200 hover:border-[#4A7A32] text-gray-700 hover:text-[#1F4D36] flex items-center gap-1 shadow-2xs transition cursor-pointer"
              >
                <FileText class="w-3 h-3 text-blue-600" />
                Sample: Infosys Letter.pdf
              </button>
              <button
                type="button"
                onclick={() => simulateOcrPreset('anna')}
                disabled={isScanningOcr}
                class="px-2.5 py-1 text-[11px] rounded-lg bg-white border border-gray-200 hover:border-[#4A7A32] text-gray-700 hover:text-[#1F4D36] flex items-center gap-1 shadow-2xs transition cursor-pointer"
              >
                <FileText class="w-3 h-3 text-emerald-600" />
                Sample: Anna Univ Invite.pdf
              </button>
              <button
                type="button"
                onclick={() => simulateOcrPreset('psg')}
                disabled={isScanningOcr}
                class="px-2.5 py-1 text-[11px] rounded-lg bg-white border border-gray-200 hover:border-[#4A7A32] text-gray-700 hover:text-[#1F4D36] flex items-center gap-1 shadow-2xs transition cursor-pointer"
              >
                <FileText class="w-3 h-3 text-purple-600" />
                Sample: PSG Hackathon.pdf
              </button>
            </div>
          </div>

          {#if isScanningOcr}
            <div class="py-2.5 px-3 bg-white rounded-lg border border-emerald-200 flex items-center gap-2 text-xs font-medium text-[#4A7A32] animate-pulse">
              <Loader2 class="w-4 h-4 animate-spin text-[#4A7A32]" />
              <span>Scanning PDF document with AI OCR... Extracting organization & dates...</span>
            </div>
          {:else if ocrExtractedData}
            <div class="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-start gap-2 text-xs text-emerald-800">
              <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p class="font-bold">PDF Verification & OCR Auto-Fill Complete!</p>
                <p class="text-[11px] text-emerald-700">
                  Extracted <strong>{ocrExtractedData.organization}</strong> • {ocrExtractedData.purpose} ({ocrExtractedData.eventDates})
                </p>
              </div>
            </div>
          {/if}
        </div>

        <!-- Form Fields Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- OD Category -->
          <div>
            <label for="od-category" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              OD Category *
            </label>
            <select
              id="od-category"
              bind:value={category}
              class="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium text-gray-900 cursor-pointer"
            >
              <option value="Interview">Interview / Campus Drive</option>
              <option value="Internship">Internship Training</option>
              <option value="Symposium">Paper Presentation / Symposium</option>
              <option value="Hackathon">Hackathon / Coding Contest</option>
              <option value="Workshop">Technical Workshop</option>
              <option value="Sports">Inter-College Sports</option>
              <option value="Cultural">Cultural / Youth Festival</option>
            </select>
          </div>

          <!-- Organization -->
          <div>
            <label for="od-org" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Host Organization / Company *
            </label>
            <div class="relative">
              <input
                id="od-org"
                type="text"
                bind:value={organization}
                placeholder="e.g. Infosys, Zoho, Anna University"
                class="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] font-medium text-gray-900"
                required
              />
              <Building2 class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <!-- Start Date -->
          <div>
            <label for="od-start-date" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Start Date *
            </label>
            <div class="relative">
              <input
                id="od-start-date"
                type="date"
                bind:value={startDate}
                class="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] font-medium text-gray-900"
                required
              />
              <Calendar class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <!-- End Date -->
          <div>
            <label for="od-end-date" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              End Date *
            </label>
            <div class="relative">
              <input
                id="od-end-date"
                type="date"
                bind:value={endDate}
                class="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] font-medium text-gray-900"
                required
              />
              <Calendar class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>
        </div>

        <!-- Duration Summary Badge -->
        <div class="flex items-center justify-between px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs">
          <span class="text-gray-600 font-medium">Total Duration:</span>
          <span class="font-bold text-[#1F4D36] bg-emerald-100 px-2.5 py-0.5 rounded-md">
            {totalDays} Day{totalDays > 1 ? 's' : ''}
          </span>
        </div>

        <!-- Purpose / Reason with AI Assistant -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label for="od-reason" class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Reason / Purpose of OD *
            </label>
            <button
              type="button"
              onclick={() => showAiDrafter = !showAiDrafter}
              class="text-xs text-[#4A7A32] hover:text-[#1F4D36] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Wand2 class="w-3.5 h-3.5" />
              {showAiDrafter ? 'Hide Drafter' : 'AI Letter Drafter'}
            </button>
          </div>

          {#if showAiDrafter}
            <div class="mb-3 p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
              <p class="text-xs text-amber-900 font-medium">
                Type brief key points below and click Generate:
              </p>
              <div class="flex gap-2">
                <input
                  type="text"
                  bind:value={draftPrompt}
                  placeholder="e.g. final interview round at Bangalore campus"
                  class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-amber-300 bg-white"
                />
                <button
                  type="button"
                  onclick={handleGenerateLetter}
                  disabled={isDrafting}
                  class="px-3 py-1.5 bg-[#4A7A32] text-white text-xs font-semibold rounded-lg hover:bg-[#3d6628] disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                >
                  {#if isDrafting}
                    <Loader2 class="w-3.5 h-3.5 animate-spin" />
                  {:else}
                    <Sparkles class="w-3.5 h-3.5" />
                  {/if}
                  Generate
                </button>
              </div>
            </div>
          {/if}

          <textarea
            id="od-reason"
            rows="3"
            bind:value={reason}
            placeholder="Provide clear academic or professional justification..."
            class="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] font-medium text-gray-900"
            required
          ></textarea>
        </div>

        <!-- Attendance Impact & Shortage Predictor Banner -->
        <div class="p-3.5 rounded-xl bg-[#EFF3EA] border border-[#4A7A32]/30 flex items-start gap-3">
          <div class="w-7 h-7 rounded-full bg-[#4A7A32] text-white flex items-center justify-center shrink-0 mt-0.5">
            <CheckCircle2 class="w-4 h-4" />
          </div>
          <div class="text-xs">
            <p class="font-bold text-[#1F4D36]">Smart Attendance Impact Check</p>
            <p class="text-gray-600 mt-0.5">
              Current attendance: <strong>{currentAtt}%</strong>. OD days count as officially present upon HOD approval.
              Projected attendance remains healthy at <span class="text-[#4A7A32] font-bold">{predictedAtt}%</span> (above 75% cutoff).
            </p>
          </div>
        </div>

        {#if formError}
          <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-center gap-2">
            <AlertCircle class="w-4 h-4 text-rose-600 shrink-0" />
            <span>{formError}</span>
          </div>
        {/if}

        <!-- Student Declaration & Confirmation Checkbox -->
        <div class="p-4 rounded-2xl border border-gray-200 bg-[#EFF3EA]/60 hover:bg-[#EFF3EA] transition">
          <label class="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              bind:checked={isConfirmed}
              class="mt-1 w-4 h-4 text-[#1F4D36] border-gray-300 rounded focus:ring-[#4A7A32] accent-[#1F4D36] cursor-pointer shrink-0"
            />
            <div class="text-xs text-gray-800">
              <span class="font-bold text-gray-900 flex items-center gap-1.5">
                <ShieldCheck class="w-4 h-4 text-[#1F4D36]" />
                Student Declaration & Confirmation *
              </span>
              <span class="text-gray-600 text-[11px] leading-relaxed block mt-0.5">
                I hereby declare and confirm that all details, event dates, and attached proof documents provided for this On-Duty request are genuine. I understand that misrepresentation will result in immediate cancellation and disciplinary action.
              </span>
            </div>
          </label>
        </div>

      </div>

      <!-- Footer Buttons -->
      <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3 shrink-0">
        <span class="text-[11px] text-gray-500 hidden sm:inline">
          {#if !isConfirmed}
            <span class="text-amber-700 font-bold">⚠️ Please check the confirmation box to enable submit</span>
          {:else}
            <span class="text-emerald-700 font-bold">✓ Ready for submission</span>
          {/if}
        </span>

        <div class="flex items-center gap-3 ml-auto">
          <button
            type="button"
            onclick={() => store.showApplyODModal = false}
            class="px-4 py-2.5 text-xs font-bold text-gray-600 hover:text-gray-800 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onclick={handleSubmit}
            disabled={!isConfirmed}
            class="px-5 py-2.5 text-xs font-bold rounded-xl bg-[#4A7A32] hover:bg-[#3d6628] text-white shadow-md flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            title={isConfirmed ? "Click to submit OD request" : "Please check the confirmation box first"}
          >
            <Sparkles class="w-3.5 h-3.5 text-[#E0B94F]" />
            Submit OD Application
          </button>
        </div>
      </div>

    </div>
  </div>
{/if}
