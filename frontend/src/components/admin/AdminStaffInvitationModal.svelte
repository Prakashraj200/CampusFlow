<script lang="ts">
  import { store } from '../../store.svelte';
  import type { User, StaffInvitationRecord } from '../../types';
  import {
    X,
    Mail,
    Phone,
    Send,
    Check,
    Copy,
    ExternalLink,
    Smartphone,
    Building2,
    ShieldCheck,
    Sparkles,
    Eye,
    EyeOff,
    CheckCircle2,
    Clock
  } from 'lucide-svelte';
  import confetti from 'canvas-confetti';

  let { staff, onclose }: { staff: User; onclose: () => void } = $props();

  let temporaryPassword = $state('Staff@123');
  let showPassword = $state(false);
  let sendEmail = $state(true);
  let sendSms = $state(true);
  let customNote = $state('');

  $effect(() => {
    if (staff) {
      temporaryPassword = staff.password || 'Staff@123';
      sendSms = Boolean(staff.phone);
    }
  });

  let activePreviewTab = $state<'email' | 'sms'>('email');
  let isSending = $state(false);
  let dispatchRecord = $state<StaffInvitationRecord | null>(null);
  let copied = $state(false);

  // Check if staff has already received an invitation previously
  let previousInvitation = $derived(
    store.invitations.find(inv => inv.userId === staff.id || inv.staffId === staff.identifier)
  );

  let hostUrl = $derived(
    typeof window !== 'undefined' ? `${window.location.origin}/#login` : 'http://localhost:5174/#login'
  );

  function handleDispatch() {
    isSending = true;

    setTimeout(() => {
      const record = store.dispatchStaffInvitation({
        staff,
        temporaryPassword,
        sendEmail,
        sendSms,
        customNote: customNote.trim() || undefined
      });

      dispatchRecord = record;
      isSending = false;
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    }, 600);
  }

  function copyCredentials() {
    const text = `Sona College CampusFlow Credentials:\nStaff ID / Username: ${staff.identifier}\nPassword: ${temporaryPassword}\nDepartment: ${staff.department}\nRole: ${staff.role.toUpperCase()}\nLogin: ${hostUrl}`;
    navigator.clipboard.writeText(text);
    copied = true;
    setTimeout(() => copied = false, 2500);
  }

  function sendRealWhatsApp() {
    if (!staff.phone) {
      alert('No phone number recorded for this faculty member. Please edit profile and add phone number first.');
      return;
    }
    let clean = staff.phone.replace(/[^0-9]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const message = `*Sona College of Technology (Autonomous)*\n*CampusFlow Faculty Portal Onboarding*\n\nDear ${staff.name},\nYour faculty account is ready on CampusFlow (${staff.department}).\n\n👤 *Staff ID / Username:* ${staff.identifier}\n🔑 *Password:* ${temporaryPassword}\n🏢 *Department:* ${staff.department}\n🌐 *Portal URL:* ${hostUrl}\n\nPlease sign in to verify student On-Duty and Leave requests.\n\n— Central Academic Administration, Sona College`;

    const url = `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }

  function sendRealGmail() {
    if (!staff.email) {
      alert('No email recorded for this faculty member. Please edit profile and add email first.');
      return;
    }
    const subject = `Sona College CampusFlow - Faculty Portal Onboarding & Credentials (${staff.identifier})`;
    const body = `Dear ${staff.name},

You have been formally onboarded to the Sona College CampusFlow portal for ${staff.department}.

Faculty Portal Login Credentials:
--------------------------------------------------
Portal URL: ${hostUrl}
Staff ID / Username: ${staff.identifier}
Password: ${temporaryPassword}
Department: ${staff.department}
Role: ${staff.role === 'hod' ? 'Head of Department' : `Class Incharge (${staff.section || 'All'})`}
--------------------------------------------------

${customNote.trim() ? `Administrative Note:\n"${customNote.trim()}"\n\n` : ''}Please sign in to access your faculty dashboard and review student On-Duty applications.

Regards,
Office of the Controller of Examinations (COE)
Sona College of Technology (Autonomous), Salem`;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(staff.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  }

  function testLoginNow() {
    store.unifiedLogin(staff.identifier, temporaryPassword);
    onclose();
  }
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
    
    <!-- Modal Header -->
    <div class="p-6 bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] text-white flex items-center justify-between relative shrink-0">
      <div class="flex items-center gap-3.5">
        <div class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#E0B94F] shadow-inner shrink-0">
          <Mail class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-lg font-black tracking-tight text-white">Dispatch Portal Invitation & Credentials</h2>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E0B94F] text-[#1F4D36]">
              {staff.identifier}
            </span>
          </div>
          <p class="text-xs text-emerald-100/90 mt-0.5">
            Deliver official login invitation to faculty's college email & mobile number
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
    <div class="p-6 overflow-y-auto space-y-6">

      {#if dispatchRecord}
        <!-- SUCCESS DISPATCH VIEW -->
        <div class="space-y-5 animate-in fade-in duration-300">
          <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
            <div class="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
              <Check class="w-6 h-6 stroke-[3]" />
            </div>
            <h3 class="text-base font-black text-emerald-950">
              Invitation & Credentials Successfully Dispatched!
            </h3>
            <p class="text-xs text-emerald-800">
              The official onboarding invitation email and SMS credentials have been transmitted to <strong>{staff.name}</strong>.
            </p>
          </div>

          <!-- Dispatch Audit Details -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <div class="flex items-center justify-between text-gray-500 font-bold text-[11px]">
                <span class="flex items-center gap-1.5">
                  <Mail class="w-3.5 h-3.5 text-blue-600" />
                  Email Delivery Status
                </span>
                <span class="text-emerald-700 font-bold">Sent ✓</span>
              </div>
              <p class="font-bold text-gray-900 truncate">{staff.email}</p>
              <span class="text-[10px] text-gray-400">Institutional Email Gateway</span>
            </div>

            <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <div class="flex items-center justify-between text-gray-500 font-bold text-[11px]">
                <span class="flex items-center gap-1.5">
                  <Smartphone class="w-3.5 h-3.5 text-emerald-600" />
                  SMS Credentials Status
                </span>
                <span class="text-emerald-700 font-bold">{staff.phone ? 'Delivered ✓' : 'N/A'}</span>
              </div>
              <p class="font-bold text-gray-900">{staff.phone || 'No phone recorded'}</p>
              <span class="text-[10px] text-gray-400">Telecom SMS Push Gateway</span>
            </div>
          </div>

          <!-- Active Credentials Summary -->
          <div class="bg-gradient-to-br from-gray-900 to-gray-800 text-white p-5 rounded-2xl border border-gray-700 shadow-xl space-y-3">
            <div class="flex items-center justify-between border-b border-gray-700/80 pb-2">
              <span class="text-xs font-bold text-[#E0B94F] uppercase tracking-wider">Active Faculty Credentials</span>
              <span class="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">Ready for Login</span>
            </div>

            <div class="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span class="text-gray-400 block text-[11px]">Staff ID (Username)</span>
                <span class="text-sm font-mono font-bold text-[#E0B94F]">{staff.identifier}</span>
              </div>
              <div>
                <span class="text-gray-400 block text-[11px]">Password</span>
                <span class="text-sm font-mono font-bold text-white">{temporaryPassword}</span>
              </div>
            </div>

            <!-- Action buttons -->
            <div class="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onclick={copyCredentials}
                class="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer border border-white/15"
              >
                {#if copied}
                  <Check class="w-3.5 h-3.5 text-emerald-400" />
                  <span class="text-emerald-300">Copied!</span>
                {:else}
                  <Copy class="w-3.5 h-3.5 text-[#E0B94F]" />
                  <span>Copy Login Info</span>
                {/if}
              </button>

              <button
                type="button"
                onclick={testLoginNow}
                class="flex-1 py-2 px-3 bg-[#E0B94F] hover:bg-[#d4ad40] text-[#1F4D36] rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
              >
                <ExternalLink class="w-3.5 h-3.5 text-[#1F4D36]" />
                <span>Test Login as {staff.name.split(' ')[0]}</span>
              </button>
            </div>
          </div>

          <!-- REAL-WORLD TRANSMISSION ACTIONS (WHATSAPP & GMAIL) -->
          <div class="p-4 bg-gradient-to-br from-emerald-50 via-teal-50/50 to-white border-2 border-emerald-300 rounded-2xl space-y-3 shadow-xs">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                <Send class="w-4 h-4 text-emerald-700" />
                Live Delivery to Faculty (1-Click Real Send):
              </span>
              <span class="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full shadow-xs">
                Real Outbound
              </span>
            </div>

            <p class="text-xs text-gray-700 leading-relaxed">
              To actually deliver these credentials to <strong>{staff.name}</strong>'s real phone or real email right now, use 1-click dispatch below:
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <!-- Real WhatsApp Button -->
              <button
                type="button"
                onclick={sendRealWhatsApp}
                class="py-2.5 px-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition cursor-pointer"
                title={staff.phone ? `Open WhatsApp to message ${staff.phone}` : 'No phone number available'}
              >
                <Smartphone class="w-4 h-4" />
                <span>📲 Send Real WhatsApp ({staff.phone || 'No phone'})</span>
              </button>

              <!-- Real Gmail Button -->
              <button
                type="button"
                onclick={sendRealGmail}
                class="py-2.5 px-3 bg-[#EA4335] hover:bg-[#D93025] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition cursor-pointer"
                title={staff.email ? `Open Gmail to email ${staff.email}` : 'No email available'}
              >
                <Mail class="w-4 h-4" />
                <span>✉️ Send Real Email via Gmail</span>
              </button>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onclick={() => dispatchRecord = null}
              class="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition cursor-pointer"
            >
              Dispatch Again
            </button>
            <button
              type="button"
              onclick={onclose}
              class="px-5 py-2 text-xs font-bold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-xl shadow-xs transition cursor-pointer"
            >
              Done / Close
            </button>
          </div>
        </div>

      {:else}

        <!-- DISPATCH CONFIGURATION & LIVE PREVIEWS -->
        <div class="space-y-5">
          
          <!-- Faculty Summary Card -->
          <div class="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-[#EFF3EA] border border-[#4A7A32]/30 text-[#1F4D36] font-bold flex items-center justify-center text-sm shadow-inner shrink-0">
                {staff.name.charAt(4) || staff.name.charAt(0) || 'F'}
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-black text-gray-900">{staff.name}</h3>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full {staff.role === 'hod' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">
                    {staff.role === 'hod' ? 'HOD' : `Incharge (${staff.section || 'All'})`}
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5">{staff.department} • {staff.designation || 'Faculty'}</p>
              </div>
            </div>

            <div class="text-right sm:border-l sm:border-gray-200 sm:pl-4">
              <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Staff ID (Username)</span>
              <span class="font-mono font-black text-[#1F4D36] text-sm">{staff.identifier}</span>
            </div>
          </div>

          <!-- Previous Dispatch Notice -->
          {#if previousInvitation}
            <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Clock class="w-4 h-4 text-amber-600 shrink-0" />
                <span>Last invitation sent on <strong>{previousInvitation.dispatchedAt}</strong></span>
              </div>
              <span class="text-[10px] bg-amber-200/60 font-bold px-2 py-0.5 rounded text-amber-900">
                Resending will refresh credentials
              </span>
            </div>
          {/if}

          <!-- Delivery Channels & Password Settings -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <!-- Channel Toggles -->
            <div class="space-y-2.5">
              <span class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                1. Select Dispatch Channels:
              </span>

              <label class="p-3 rounded-xl border flex items-center justify-between cursor-pointer transition {sendEmail ? 'border-[#1F4D36] bg-[#EFF3EA]/60' : 'border-gray-200 bg-white hover:bg-gray-50'}">
                <div class="flex items-center gap-2.5">
                  <Mail class="w-4 h-4 text-[#1F4D36]" />
                  <div>
                    <span class="text-xs font-bold text-gray-900 block">Email Invitation</span>
                    <span class="text-[10px] text-gray-500 truncate block max-w-[160px]">{staff.email}</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  bind:checked={sendEmail}
                  class="rounded text-[#1F4D36] focus:ring-[#4A7A32] w-4 h-4 cursor-pointer"
                />
              </label>

              <label class="p-3 rounded-xl border flex items-center justify-between cursor-pointer transition {sendSms ? 'border-[#1F4D36] bg-[#EFF3EA]/60' : 'border-gray-200 bg-white hover:bg-gray-50'}">
                <div class="flex items-center gap-2.5">
                  <Smartphone class="w-4 h-4 text-[#1F4D36]" />
                  <div>
                    <span class="text-xs font-bold text-gray-900 block">SMS Credentials</span>
                    <span class="text-[10px] text-gray-500">{staff.phone || 'No phone number'}</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  bind:checked={sendSms}
                  disabled={!staff.phone}
                  class="rounded text-[#1F4D36] focus:ring-[#4A7A32] w-4 h-4 cursor-pointer"
                />
              </label>
            </div>

            <!-- Password to Dispatch -->
            <div class="space-y-2.5">
              <span class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                2. Password to Issue:
              </span>

              <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                <label for="disp-pwd" class="text-[11px] font-bold text-gray-600 block">
                  Temporary Portal Password:
                </label>
                <div class="relative">
                  <input
                    id="disp-pwd"
                    type={showPassword ? 'text' : 'password'}
                    bind:value={temporaryPassword}
                    class="w-full pl-3 pr-8 py-1.5 text-xs font-mono font-bold text-gray-900 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
                  />
                  <button
                    type="button"
                    onclick={() => showPassword = !showPassword}
                    class="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {#if showPassword}
                      <EyeOff class="w-3.5 h-3.5" />
                    {:else}
                      <Eye class="w-3.5 h-3.5" />
                    {/if}
                  </button>
                </div>
                <span class="text-[10px] text-gray-400 block">Staff will receive this password in their email and SMS.</span>
              </div>
            </div>

          </div>

          <!-- Optional Custom Message -->
          <div>
            <label for="disp-custom-note" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              3. Optional Note / Directive (Included in Email Invitation):
            </label>
            <input
              id="disp-custom-note"
              type="text"
              bind:value={customNote}
              placeholder="e.g. Please log in to verify student On-Duty proofs and semester exam clearance."
              class="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium"
            />
          </div>

          <!-- Live Preview Selector -->
          <div class="border border-gray-200 rounded-2xl overflow-hidden">
            <div class="bg-gray-100 p-2 border-b border-gray-200 flex items-center justify-between">
              <span class="text-xs font-black text-gray-700 uppercase tracking-wider px-2">
                Live Dispatch Preview:
              </span>
              <div class="flex items-center gap-1 bg-white p-1 rounded-xl shadow-2xs border border-gray-200">
                <button
                  type="button"
                  onclick={() => activePreviewTab = 'email'}
                  class="px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer {activePreviewTab === 'email' ? 'bg-[#1F4D36] text-white shadow-2xs' : 'text-gray-600 hover:bg-gray-100'}"
                >
                  ✉️ Email Invitation Letter
                </button>
                <button
                  type="button"
                  onclick={() => activePreviewTab = 'sms'}
                  class="px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer {activePreviewTab === 'sms' ? 'bg-[#1F4D36] text-white shadow-2xs' : 'text-gray-600 hover:bg-gray-100'}"
                >
                  📱 Mobile SMS Dispatch
                </button>
              </div>
            </div>

            <!-- Email Letter Preview -->
            {#if activePreviewTab === 'email'}
              <div class="p-4 bg-gray-50 max-h-64 overflow-y-auto font-sans text-xs">
                <div class="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
                  <div class="bg-[#1F4D36] text-white p-3 text-center border-b-2 border-[#E0B94F]">
                    <h4 class="font-extrabold text-xs">Sona College of Technology (Autonomous)</h4>
                    <p class="text-[10px] text-[#E0B94F]">Central Academic Administration • CampusFlow Portal</p>
                  </div>

                  <div class="p-4 space-y-2.5 text-gray-700">
                    <p class="font-bold text-gray-900">Dear {staff.name},</p>
                    <p class="text-[11px]">
                      You have been formally onboarded to <strong>CampusFlow</strong> for <strong>{staff.department}</strong>.
                    </p>

                    {#if customNote.trim()}
                      <div class="p-2 bg-emerald-50 border-l-2 border-[#4A7A32] text-[11px] text-emerald-900 italic">
                        "{customNote.trim()}"
                      </div>
                    {/if}

                    <div class="bg-gray-50 p-2.5 rounded-lg border border-gray-200 space-y-1 text-[11px]">
                      <p>Portal URL: <span class="font-bold text-[#1F4D36]">{hostUrl}</span></p>
                      <p>Username / Staff ID: <span class="font-mono font-bold text-[#1F4D36]">{staff.identifier}</span></p>
                      <p>Temporary Password: <span class="font-mono font-bold text-amber-700">{temporaryPassword}</span></p>
                      <p>Role: <span class="font-bold text-gray-900">{staff.role === 'hod' ? 'Head of Department' : `Class Incharge (${staff.section || 'All'})`}</span></p>
                    </div>

                    <div class="text-center pt-1">
                      <span class="inline-block px-4 py-1.5 bg-[#1F4D36] text-white font-bold rounded-lg text-[11px]">
                        Sign In to Faculty Portal →
                      </span>
                    </div>

                    <p class="text-[10px] text-gray-400 pt-2 border-t border-gray-100">
                      Office of the Controller of Examinations (COE) • Sona College of Technology, Salem
                    </p>
                  </div>
                </div>
              </div>
            {:else}
              <!-- Mobile SMS Preview -->
              <div class="p-6 bg-gray-50 flex items-center justify-center">
                <div class="max-w-sm w-full bg-white border border-gray-300 rounded-2xl p-4 shadow-sm space-y-2">
                  <div class="flex items-center justify-between text-[10px] text-gray-400 border-b border-gray-100 pb-1.5">
                    <span class="font-bold text-gray-700">SONA-TECH (SMS)</span>
                    <span>Just Now</span>
                  </div>
                  <div class="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-gray-800 leading-relaxed font-sans">
                    [Sona College] Dear {staff.name}, your CampusFlow faculty account is ready.
                    <br/><br/>
                    • <strong>Username:</strong> {staff.identifier}
                    <br/>
                    • <strong>Password:</strong> {temporaryPassword}
                    <br/>
                    • <strong>Login:</strong> {hostUrl}
                  </div>
                  <div class="flex items-center justify-between text-[10px] text-emerald-700 font-semibold px-1">
                    <span>Delivered via SMS Gateway</span>
                    <span>✓✓ Received</span>
                  </div>
                </div>
              </div>
            {/if}
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100">
            <!-- Direct Quick Send Buttons for Live Delivery -->
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onclick={sendRealWhatsApp}
                disabled={!staff.phone}
                class="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                title="Direct Send to Real WhatsApp"
              >
                <Smartphone class="w-3.5 h-3.5 text-emerald-600" />
                <span>WhatsApp Mam</span>
              </button>

              <button
                type="button"
                onclick={sendRealGmail}
                disabled={!staff.email}
                class="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-800 border border-red-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                title="Direct Send via Real Gmail"
              >
                <Mail class="w-3.5 h-3.5 text-red-600" />
                <span>Gmail Mam</span>
              </button>
            </div>

            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onclick={onclose}
                class="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onclick={handleDispatch}
                disabled={isSending || (!sendEmail && !sendSms)}
                class="px-6 py-2.5 rounded-xl bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-black shadow-md flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                {#if isSending}
                  <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Transmitting Credentials...</span>
                {:else}
                  <Send class="w-4 h-4 text-[#E0B94F]" />
                  <span>Dispatch & Log to Portal</span>
                {/if}
              </button>
            </div>
          </div>

        </div>

      {/if}

    </div>

  </div>
</div>
