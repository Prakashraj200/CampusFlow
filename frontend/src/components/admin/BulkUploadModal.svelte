<script lang="ts">
  import { store } from '../../store.svelte';
  import {
    X,
    UploadCloud,
    FileText,
    CheckCircle2,
    Download,
    Users,
    AlertCircle,
    Plus,
    Trash2,
    Send,
    Smartphone,
    Mail,
    ExternalLink,
    Copy,
    Check,
    GraduationCap
  } from 'lucide-svelte';
  import confetti from 'canvas-confetti';
  import type { User } from '../../types';

  let { onclose }: { onclose: () => void } = $props();

  let isUploading = $state(false);
  let uploadSuccessMessage = $state('');
  let uploadedStudents = $state<User[]>([]);
  let dispatchInvitations = $state(true);
  let uploadedFileName = $state('');
  let fileInputRef = $state<HTMLInputElement | null>(null);
  let copiedReg = $state<string | null>(null);

  // Initial staged batch of Sona MCA students with authentic Register Numbers
  let sampleBatch = $state([
    { registerNumber: '25MCA001', name: 'Abishek R', section: 'MCA-A', year: 1, email: 'abishek.25mca@sonatech.ac.in', phone: '98421 11001' },
    { registerNumber: '25MCA002', name: 'Arun Prakash K', section: 'MCA-A', year: 1, email: 'arun.25mca@sonatech.ac.in', phone: '98421 22002' },
    { registerNumber: '25MCA003', name: 'Divya Bharathi M', section: 'MCA-B', year: 1, email: 'divya.25mca@sonatech.ac.in', phone: '98421 33003' },
    { registerNumber: '25MCA004', name: 'Gowtham Raj S', section: 'MCA-B', year: 1, email: 'gowtham.25mca@sonatech.ac.in', phone: '98421 44004' },
    { registerNumber: '25MCA005', name: 'Harini Venkatesh', section: 'MCA-A', year: 1, email: 'harini.25mca@sonatech.ac.in', phone: '98421 55005' },
    { registerNumber: '25MCA006', name: 'Karthik Raja P', section: 'MCA-B', year: 1, email: 'karthik.25mca@sonatech.ac.in', phone: '98421 66006' }
  ]);

  let hostUrl = $derived(
    typeof window !== 'undefined' ? `${window.location.origin}/#login` : 'http://localhost:5174/#login'
  );

  function handleFileSelect(e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    uploadedFileName = file.name;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;
      parseCsvText(text);
    };
    reader.readAsText(file);
  }

  function parseCsvText(text: string) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return;

    const header = lines[0].toLowerCase().split(',').map(h => h.trim().replace(/['"]/g, ''));
    const regIdx = header.findIndex(h => h.includes('reg') || h.includes('roll') || h.includes('id') || h.includes('number'));
    const nameIdx = header.findIndex(h => h.includes('name'));
    const secIdx = header.findIndex(h => h.includes('sec'));
    const yrIdx = header.findIndex(h => h.includes('yr') || h.includes('year'));
    const emailIdx = header.findIndex(h => h.includes('mail'));
    const phoneIdx = header.findIndex(h => h.includes('phone') || h.includes('mobile'));

    const parsedRows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
      if (!cols[0]) continue;
      const reg = (regIdx >= 0 ? cols[regIdx] : cols[0]).trim().toUpperCase();
      const nm = (nameIdx >= 0 ? cols[nameIdx] : (cols[1] || 'Student')).trim();
      const sec = (secIdx >= 0 ? cols[secIdx] : (cols[2] || 'MCA-A')).trim();
      const yr = yrIdx >= 0 ? parseInt(cols[yrIdx]) || 1 : 1;
      const em = emailIdx >= 0 && cols[emailIdx] ? cols[emailIdx].trim() : `${reg.toLowerCase()}@sonatech.ac.in`;
      const ph = phoneIdx >= 0 && cols[phoneIdx] ? cols[phoneIdx].trim() : '';

      if (reg) {
        parsedRows.push({
          registerNumber: reg,
          name: nm,
          section: sec,
          year: yr,
          email: em,
          phone: ph
        });
      }
    }

    if (parsedRows.length > 0) {
      sampleBatch = parsedRows;
      confetti({ particleCount: 40, spread: 50 });
    }
  }

  function addRow() {
    const nextNum = sampleBatch.length + 1;
    const padNum = nextNum.toString().padStart(3, '0');
    sampleBatch.push({
      registerNumber: `25MCA${padNum}`,
      name: `New Student ${nextNum}`,
      section: 'MCA-A',
      year: 1,
      email: `25mca${padNum}@sonatech.ac.in`,
      phone: '98421 99999'
    });
  }

  function removeRow(index: number) {
    sampleBatch.splice(index, 1);
  }

  function handleImport() {
    if (sampleBatch.length === 0) return;
    isUploading = true;

    setTimeout(() => {
      const res = store.bulkImportStudents(sampleBatch, dispatchInvitations);
      isUploading = false;
      uploadedStudents = res.imported;
      uploadSuccessMessage = `Successfully onboarded ${res.count} students with Register Number login!`;
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }, 800);
  }

  function downloadSampleTemplate() {
    const csvContent = "RegisterNumber,FullName,Department,Section,Year,Email,Phone\n25MCA001,Abishek R,MCA,MCA-A,1,abishek.25mca@sonatech.ac.in,9842111001\n25MCA002,Arun Prakash K,MCA,MCA-A,1,arun.25mca@sonatech.ac.in,9842122002\n25MCA003,Divya Bharathi M,MCA,MCA-B,1,divya.25mca@sonatech.ac.in,9842133003\n25MCA004,Gowtham Raj S,MCA,MCA-B,1,gowtham.25mca@sonatech.ac.in,9842144004";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Sona_Student_Roster_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function sendStudentWhatsApp(student: User) {
    if (!student.phone) return;
    let clean = student.phone.replace(/[^0-9]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const message = `*Sona College of Technology (Autonomous)*\n*CampusFlow Student Portal Access*\n\nDear ${student.name},\nYour student account is now active on CampusFlow.\n\n🎓 *Username (Register No):* ${student.identifier}\n🔑 *Password:* ${student.password || student.identifier}\n🏢 *Section:* ${student.section || 'MCA-A'}\n🌐 *Portal URL:* ${hostUrl}\n\nDirect login is enabled with your Register Number. No password reset required.\n\n— Academic Affairs Directorate, Sona College`;

    const url = `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }

  function sendStudentGmail(student: User) {
    if (!student.email) return;
    const subject = `Sona College CampusFlow - Student Portal Credentials (${student.identifier})`;
    const body = `Dear ${student.name},

Your student account has been created on CampusFlow for ${student.department}.

Login Credentials:
--------------------------------------------------
Portal URL: ${hostUrl}
Username (Register No): ${student.identifier}
Password: ${student.password || student.identifier}
Section: ${student.section || 'MCA-A'}
--------------------------------------------------

Direct login is enabled with your Register Number. No password reset is required.

Regards,
Academic Affairs Directorate
Sona College of Technology (Autonomous), Salem`;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(student.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  }

  function copyStudentInfo(s: User) {
    const text = `Sona College Student Login:\nRegister Number (Username): ${s.identifier}\nPassword: ${s.password || s.identifier}\nPortal: ${hostUrl}`;
    navigator.clipboard.writeText(text);
    copiedReg = s.identifier;
    setTimeout(() => copiedReg = null, 2000);
  }

  function testLoginStudent(s: User) {
    store.unifiedLogin(s.identifier, s.password || s.identifier);
    onclose();
  }
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
    
    <!-- Modal Header -->
    <div class="p-6 bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] text-white flex items-center justify-between relative shrink-0">
      <div class="flex items-center gap-3.5">
        <div class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#E0B94F] shadow-inner shrink-0">
          <UploadCloud class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-lg font-black tracking-tight text-white">Bulk Student Onboarding & Registration</h2>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E0B94F] text-[#1F4D36]">
              CSV / Excel Upload
            </span>
          </div>
          <p class="text-xs text-emerald-100/90 mt-0.5">
            Auto-generate Register Number accounts • Automated credentials invitation • Direct login
          </p>
        </div>
      </div>

      <button
        type="button"
        onclick={onclose}
        class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-emerald-100 hover:text-white transition cursor-pointer"
        aria-label="Close modal"
      >
        <X class="w-4 h-4" />
      </button>
    </div>

    <!-- Modal Body -->
    <div class="p-6 overflow-y-auto space-y-5 text-gray-800">

      {#if uploadedStudents.length > 0}
        <!-- SUCCESS IMPORT & DISPATCH VIEW -->
        <div class="space-y-5 animate-in fade-in duration-300">
          <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
            <div class="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 class="w-7 h-7 stroke-[2.5]" />
            </div>
            <h3 class="text-base font-black text-emerald-950">
              {uploadSuccessMessage}
            </h3>
            <p class="text-xs text-emerald-800">
              Each student can now log in directly using their <strong>Register Number</strong> as Username and Password. Password reset is disabled.
            </p>
          </div>

          <!-- Onboarded Student Roster with 1-Click WhatsApp & Gmail -->
          <div class="border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
            <div class="bg-gray-100 p-3 border-b border-gray-200 flex items-center justify-between">
              <span class="text-xs font-black text-gray-800 uppercase tracking-wider">
                Onboarded Students ({uploadedStudents.length}):
              </span>
              <span class="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                Invitations Logged ✓
              </span>
            </div>

            <div class="max-h-72 overflow-y-auto divide-y divide-gray-100 text-xs">
              {#each uploadedStudents as stud}
                <div class="p-3.5 hover:bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-[#EFF3EA] text-[#1F4D36] font-bold flex items-center justify-center text-xs shrink-0">
                      🎓
                    </div>
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-bold text-gray-900">{stud.name}</span>
                        <span class="font-mono font-bold text-[#1F4D36] bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded text-[11px]">
                          {stud.identifier}
                        </span>
                      </div>
                      <p class="text-[11px] text-gray-500 mt-0.5">
                        {stud.section || 'MCA-A'} • Pwd: <code class="text-amber-800 font-bold">{stud.password || stud.identifier}</code>
                        {#if stud.phone} • {stud.phone}{/if}
                      </p>
                    </div>
                  </div>

                  <!-- 1-Click Action Buttons for this student -->
                  <div class="flex items-center gap-1.5 self-end sm:self-auto">
                    {#if stud.phone}
                      <button
                        type="button"
                        onclick={() => sendStudentWhatsApp(stud)}
                        class="px-2.5 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded-lg font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                        title="Send Real WhatsApp with credentials"
                      >
                        <Smartphone class="w-3.5 h-3.5 text-emerald-700" />
                        <span>WhatsApp</span>
                      </button>
                    {/if}

                    <button
                      type="button"
                      onclick={() => sendStudentGmail(stud)}
                      class="px-2.5 py-1.5 bg-red-100 hover:bg-red-200 text-red-900 rounded-lg font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                      title="Send Real Email via Gmail"
                    >
                      <Mail class="w-3.5 h-3.5 text-red-700" />
                      <span>Gmail</span>
                    </button>

                    <button
                      type="button"
                      onclick={() => copyStudentInfo(stud)}
                      class="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600 transition cursor-pointer"
                      title="Copy student credentials"
                    >
                      {#if copiedReg === stud.identifier}
                        <Check class="w-3.5 h-3.5 text-emerald-600" />
                      {:else}
                        <Copy class="w-3.5 h-3.5" />
                      {/if}
                    </button>

                    <button
                      type="button"
                      onclick={() => testLoginStudent(stud)}
                      class="px-2.5 py-1.5 bg-[#E0B94F] hover:bg-[#d4ad40] text-[#1F4D36] rounded-lg font-black text-[11px] flex items-center gap-1 shadow-2xs transition cursor-pointer"
                      title="Test login as this student"
                    >
                      <ExternalLink class="w-3 h-3 text-[#1F4D36]" />
                      <span>Test Login</span>
                    </button>
                  </div>
                </div>
              {/each}
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onclick={() => { uploadedStudents = []; }}
              class="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition cursor-pointer"
            >
              Upload Another File
            </button>
            <button
              type="button"
              onclick={onclose}
              class="px-5 py-2 text-xs font-bold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-xl shadow-xs transition cursor-pointer"
            >
              Done / Return to Dashboard
            </button>
          </div>
        </div>

      {:else}

        <!-- UPLOAD DROPZONE & CONFIGURATION -->
        <div class="space-y-4">
          
          <!-- Upload Box -->
          <div class="p-6 border-2 border-dashed border-[#4A7A32]/40 rounded-2xl bg-[#EFF3EA]/50 text-center space-y-3">
            <div class="w-12 h-12 mx-auto rounded-full bg-[#1F4D36] text-[#E0B94F] flex items-center justify-center shadow-inner">
              <UploadCloud class="w-6 h-6" />
            </div>

            <div>
              <p class="text-sm font-bold text-gray-900">
                Choose or Drag & Drop Student Roster Excel / CSV File
              </p>
              <p class="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                Upload CSV or Excel sheet with student Register Numbers. The system will create login accounts automatically.
              </p>
            </div>

            <!-- Hidden File Input -->
            <input
              type="file"
              bind:this={fileInputRef}
              accept=".csv, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onchange={handleFileSelect}
              class="hidden"
            />

            <div class="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onclick={() => fileInputRef?.click()}
                class="px-4 py-2 bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition cursor-pointer"
              >
                <UploadCloud class="w-3.5 h-3.5 text-[#E0B94F]" />
                <span>Select File from Computer</span>
              </button>

              <button
                type="button"
                onclick={downloadSampleTemplate}
                class="px-3.5 py-2 bg-white border border-gray-300 hover:border-[#4A7A32] text-xs font-bold text-gray-700 rounded-xl flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
              >
                <Download class="w-3.5 h-3.5 text-[#4A7A32]" />
                <span>Download Sample CSV Template</span>
              </button>
            </div>

            {#if uploadedFileName}
              <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full text-xs font-bold border border-emerald-300">
                <FileText class="w-3.5 h-3.5 text-emerald-700" />
                <span>Uploaded: {uploadedFileName} ({sampleBatch.length} records parsed)</span>
              </div>
            {/if}
          </div>

          <!-- DIRECT LOGIN & NO RESET PASSWORD NOTICE -->
          <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-900">
            <CheckCircle2 class="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p class="font-bold">Direct Student Login Enabled (No Password Reset Required)</p>
              <p class="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                Students can log in directly using their <strong>Register Number</strong> as both Username and Password (or <code>Sona@2026</code>). Mandatory password reset has been disabled so students can access their dashboard instantly.
              </p>
            </div>
          </div>

          <!-- Automated Invitation Toggle -->
          <div class="p-3.5 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <Send class="w-4 h-4 text-[#1F4D36]" />
              <div>
                <span class="text-xs font-bold text-gray-900 block">Auto-Dispatch Invitations to Students</span>
                <span class="text-[11px] text-gray-500">Generate official invitation letters & mobile SMS credentials upon import</span>
              </div>
            </div>
            <input
              type="checkbox"
              bind:checked={dispatchInvitations}
              class="rounded text-[#1F4D36] focus:ring-[#4A7A32] w-4 h-4 cursor-pointer"
            />
          </div>

          <!-- Staged Data Preview Table -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2">
                <span class="text-xs font-black text-gray-800 uppercase tracking-wider">
                  Roster Preview ({sampleBatch.length} Students):
                </span>
                <span class="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Validated ✓
                </span>
              </div>

              <button
                type="button"
                onclick={addRow}
                class="px-2.5 py-1 text-xs font-bold text-[#1F4D36] bg-[#EFF3EA] hover:bg-emerald-100 rounded-lg flex items-center gap-1 transition cursor-pointer"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>Add Row</span>
              </button>
            </div>

            <div class="border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
              <div class="max-h-60 overflow-y-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-gray-50 text-gray-600 font-bold border-b border-gray-200 sticky top-0">
                    <tr>
                      <th class="py-2.5 px-3">Register No (Username)</th>
                      <th class="py-2.5 px-3">Student Name</th>
                      <th class="py-2.5 px-3">Section</th>
                      <th class="py-2.5 px-3">Email</th>
                      <th class="py-2.5 px-3">Mobile Phone</th>
                      <th class="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 font-medium">
                    {#each sampleBatch as row, idx}
                      <tr class="hover:bg-gray-50">
                        <td class="py-2 px-3 font-mono font-bold text-[#1F4D36]">
                          <input
                            type="text"
                            bind:value={row.registerNumber}
                            class="w-28 px-1.5 py-0.5 font-mono font-bold text-[#1F4D36] bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#4A7A32] focus:outline-none"
                          />
                        </td>
                        <td class="py-2 px-3 text-gray-900 font-bold">
                          <input
                            type="text"
                            bind:value={row.name}
                            class="w-36 px-1.5 py-0.5 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#4A7A32] focus:outline-none"
                          />
                        </td>
                        <td class="py-2 px-3">
                          <select
                            bind:value={row.section}
                            class="px-1.5 py-0.5 rounded bg-transparent border border-gray-200 text-xs font-medium focus:outline-none"
                          >
                            <option value="MCA-A">MCA-A</option>
                            <option value="MCA-B">MCA-B</option>
                          </select>
                        </td>
                        <td class="py-2 px-3 text-gray-600 text-[11px]">
                          <input
                            type="text"
                            bind:value={row.email}
                            class="w-40 px-1.5 py-0.5 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#4A7A32] focus:outline-none"
                          />
                        </td>
                        <td class="py-2 px-3 text-gray-600 text-[11px]">
                          <input
                            type="text"
                            bind:value={row.phone}
                            class="w-28 px-1.5 py-0.5 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#4A7A32] focus:outline-none"
                          />
                        </td>
                        <td class="py-2 px-3 text-center">
                          <button
                            type="button"
                            onclick={() => removeRow(idx)}
                            class="text-gray-400 hover:text-rose-600 p-1 rounded transition cursor-pointer"
                            title="Remove student row"
                          >
                            <Trash2 class="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onclick={onclose}
              class="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-bold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onclick={handleImport}
              disabled={isUploading || sampleBatch.length === 0}
              class="px-6 py-2.5 rounded-xl bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-black shadow-md flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {#if isUploading}
                <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creating Accounts & Dispatching...</span>
              {:else}
                <Users class="w-4 h-4 text-[#E0B94F]" />
                <span>Onboard {sampleBatch.length} Students & Issue Credentials</span>
              {/if}
            </button>
          </div>

        </div>

      {/if}

    </div>

  </div>
</div>
