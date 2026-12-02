<script lang="ts">
  import { store } from '../../store.svelte';
  import type { Role, User, StaffInvitationRecord } from '../../types';
  import {
    X,
    UserCheck,
    Building2,
    ShieldCheck,
    KeyRound,
    User as UserIcon,
    Mail,
    Phone,
    Briefcase,
    Layers,
    Check,
    Copy,
    ExternalLink,
    Sparkles,
    AlertCircle,
    Eye,
    EyeOff,
    Smartphone,
    Send
  } from 'lucide-svelte';
  import confetti from 'canvas-confetti';

  let { initialDepartmentCode = 'MCA', onclose }: { initialDepartmentCode?: string; onclose: () => void } = $props();

  let selectedDeptCode = $state('MCA');
  $effect(() => {
    if (initialDepartmentCode) {
      selectedDeptCode = initialDepartmentCode;
    }
  });
  let selectedRole = $state<'incharge' | 'hod'>('incharge');
  let staffName = $state('');
  let staffEmail = $state('');
  let staffPhone = $state('');
  let designation = $state('Assistant Professor & Class Incharge');
  let selectedSection = $state('MCA-A');
  let customSection = $state('');
  let staffId = $state('');
  let password = $state('Staff@123');
  let showPassword = $state(false);

  let sendEmailInvitation = $state(true);
  let sendSmsInvitation = $state(true);
  let customDirective = $state('');

  let errorMessage = $state('');
  let registrationSuccess = $state(false);
  let registeredUser = $state<User | null>(null);
  let invitationRecord = $state<StaffInvitationRecord | null>(null);
  let previewTab = $state<'email' | 'sms'>('email');
  let copied = $state(false);

  let hostUrl = $derived(
    typeof window !== 'undefined' ? `${window.location.origin}/#login` : 'http://localhost:5174/#login'
  );

  function sendRegisteredWhatsApp() {
    if (!registeredUser || !registeredUser.phone) {
      alert('No phone number provided for this faculty member.');
      return;
    }
    let clean = registeredUser.phone.replace(/[^0-9]/g, '');
    if (clean.length === 10) clean = '91' + clean;

    const message = `*Sona College of Technology (Autonomous)*\n*CampusFlow Faculty Portal Onboarding*\n\nDear ${registeredUser.name},\nYour faculty account is registered on CampusFlow (${registeredUser.department}).\n\n👤 *Staff ID / Username:* ${registeredUser.identifier}\n🔑 *Password:* ${password}\n🏢 *Department:* ${registeredUser.department}\n🌐 *Portal URL:* ${hostUrl}\n\nPlease sign in to verify student On-Duty and Leave requests.\n\n— Central Academic Administration, Sona College`;

    const url = `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }

  function sendRegisteredGmail() {
    if (!registeredUser || !registeredUser.email) {
      alert('No email provided for this faculty member.');
      return;
    }
    const subject = `Sona College CampusFlow - Faculty Portal Onboarding & Credentials (${registeredUser.identifier})`;
    const body = `Dear ${registeredUser.name},

You have been formally registered on the Sona College CampusFlow portal for ${registeredUser.department}.

Faculty Portal Login Credentials:
--------------------------------------------------
Portal URL: ${hostUrl}
Staff ID / Username: ${registeredUser.identifier}
Password: ${password}
Department: ${registeredUser.department}
Role: ${registeredUser.role === 'hod' ? 'Head of Department' : `Class Incharge (${registeredUser.section || 'All'})`}
--------------------------------------------------

${customDirective.trim() ? `Administrative Directive:\n"${customDirective.trim()}"\n\n` : ''}Please sign in to access your faculty dashboard and review student On-Duty applications.

Regards,
Office of the Controller of Examinations (COE)
Sona College of Technology (Autonomous), Salem`;

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(registeredUser.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  }

  // Available departments from store
  let departments = $derived(store.departments);

  let activeDept = $derived(
    departments.find(d => d.code === selectedDeptCode) || departments[0]
  );

  // Auto-generate suggested Staff ID whenever department or role changes
  $effect(() => {
    const code = selectedDeptCode.toUpperCase();
    if (selectedRole === 'hod') {
      staffId = `STAFF-HOD-${code}`;
      designation = `Professor & Head, Department of ${code}`;
      selectedSection = 'All';
    } else {
      // Count existing staff in this department to determine next sequence
      const existingStaffCount = store.users.filter(u => 
        u.role === 'incharge' && (u.department.includes(code) || (u.identifier && u.identifier.includes(code)))
      ).length;
      const nextNum = String(existingStaffCount + 1).padStart(2, '0');
      staffId = `STAFF-${code}-${nextNum}`;
      if (designation.includes('Professor & Head')) {
        designation = 'Assistant Professor & Class Incharge';
      }
      selectedSection = `${code}-A`;
    }
  });

  // Auto-suggest email based on staff name and department
  function handleNameBlur() {
    if (staffName.trim() && !staffEmail.trim()) {
      const sanitized = staffName.trim().toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.');
      staffEmail = `${sanitized}.${selectedDeptCode.toLowerCase()}@sonatech.ac.in`;
    }
  }

  function handleRegister(e: Event) {
    e.preventDefault();
    errorMessage = '';

    if (!staffName.trim()) {
      errorMessage = 'Please enter the faculty member full name.';
      return;
    }
    if (!staffId.trim()) {
      errorMessage = 'Please provide a valid Staff ID.';
      return;
    }
    if (!staffEmail.trim()) {
      errorMessage = 'Please provide an official college email address.';
      return;
    }

    const effectiveSection = selectedRole === 'hod'
      ? 'All'
      : (customSection.trim() || selectedSection || `${selectedDeptCode}-A`);

    const result = store.registerFacultyStaff({
      name: staffName.trim(),
      email: staffEmail.trim(),
      phone: staffPhone.trim(),
      role: selectedRole,
      department: activeDept.name,
      section: effectiveSection,
      designation: designation.trim(),
      staffId: staffId.trim().toUpperCase(),
      password: password.trim() || 'Staff@123',
      sendEmail: sendEmailInvitation,
      sendSms: sendSmsInvitation,
      customNote: customDirective.trim() || undefined
    });

    if (result.success && result.user) {
      registeredUser = result.user;
      invitationRecord = result.invitation || null;
      registrationSuccess = true;
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    } else {
      errorMessage = result.message || 'Failed to register faculty staff.';
    }
  }

  function copyCredentials() {
    if (!registeredUser) return;
    const text = `CampusFlow Sona College - Faculty Login Credentials:\nStaff ID / Username: ${registeredUser.identifier}\nPassword: ${password}\nDepartment: ${registeredUser.department}\nRole: ${registeredUser.role.toUpperCase()}`;
    navigator.clipboard.writeText(text);
    copied = true;
    setTimeout(() => copied = false, 2500);
  }

  function testLoginNow() {
    if (!registeredUser) return;
    // Log in directly as this newly created user
    store.unifiedLogin(registeredUser.identifier, password);
    onclose();
  }

  function resetFormForNew() {
    staffName = '';
    staffEmail = '';
    staffPhone = '';
    registrationSuccess = false;
    registeredUser = null;
    errorMessage = '';
  }
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
    
    <!-- Modal Header -->
    <div class="p-6 bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] text-white flex items-center justify-between relative shrink-0">
      <div class="flex items-center gap-3.5">
        <div class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#E0B94F] shadow-inner shrink-0">
          <UserCheck class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-lg font-black tracking-tight text-white">Register Faculty / Staff Member</h2>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E0B94F] text-[#1F4D36]">
              {selectedDeptCode}
            </span>
          </div>
          <p class="text-xs text-emerald-100/90 mt-0.5">
            Assign Staff ID, login credentials, and department leadership roles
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

      {#if registrationSuccess && registeredUser}
        <!-- SUCCESS REGISTRATION BANNER & CREDENTIALS CARD -->
        <div class="space-y-5 animate-in fade-in duration-300">
          <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
            <div class="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
              <Check class="w-6 h-6 stroke-[3]" />
            </div>
            <h3 class="text-base font-black text-emerald-950">
              Faculty Member Successfully Registered!
            </h3>
            <p class="text-xs text-emerald-800">
              The staff profile and login credentials have been created in the institution directory.
            </p>
          </div>

          <!-- Official Issued Credential Card -->
          <div class="bg-gradient-to-br from-gray-900 to-gray-800 text-white p-5 rounded-2xl border border-gray-700 shadow-xl space-y-4">
            <div class="flex items-center justify-between border-b border-gray-700/80 pb-3">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-[#E0B94F] uppercase tracking-wider">Official Portal Credentials</span>
              </div>
              <span class="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                Active in System
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div class="p-3 bg-white/5 rounded-xl border border-white/10">
                <span class="text-gray-400 block text-[11px] mb-1">Staff Member Name</span>
                <span class="text-sm font-bold text-white block">{registeredUser.name}</span>
                <span class="text-[10px] text-gray-400">{registeredUser.designation}</span>
              </div>

              <div class="p-3 bg-white/5 rounded-xl border border-white/10">
                <span class="text-gray-400 block text-[11px] mb-1">Department & Section</span>
                <span class="text-sm font-bold text-white block">{registeredUser.department}</span>
                <span class="text-[10px] text-emerald-300">Role: {registeredUser.role === 'hod' ? 'Head of Department' : `Incharge (${registeredUser.section})`}</span>
              </div>

              <!-- STAFF ID USERNAME BADGE -->
              <div class="p-3 bg-[#E0B94F]/10 border border-[#E0B94F]/30 rounded-xl">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-[#E0B94F] font-bold text-[11px] uppercase tracking-wider">Login Username (Staff ID)</span>
                  <span class="text-[10px] text-amber-200">Required at #login</span>
                </div>
                <div class="flex items-center justify-between bg-black/40 px-3 py-2 rounded-lg font-mono text-sm font-black text-[#E0B94F]">
                  <span>{registeredUser.identifier}</span>
                </div>
              </div>

              <!-- TEMPORARY PASSWORD BADGE -->
              <div class="p-3 bg-white/10 border border-white/15 rounded-xl">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-gray-300 font-bold text-[11px] uppercase tracking-wider">Portal Password</span>
                  <span class="text-[10px] text-gray-400">Default Password</span>
                </div>
                <div class="flex items-center justify-between bg-black/40 px-3 py-2 rounded-lg font-mono text-sm font-black text-white">
                  <span>{password}</span>
                </div>
              </div>
            </div>

            <!-- Dispatch Delivery Status -->
            {#if invitationRecord}
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-gray-700/70">
                {#if invitationRecord.emailSent}
                  <div class="p-2.5 bg-blue-500/10 border border-blue-400/20 rounded-xl flex items-center gap-2 text-[11px] text-blue-200">
                    <Mail class="w-4 h-4 text-blue-300 shrink-0" />
                    <span>Invitation Email Sent to <strong>{registeredUser.email}</strong> ✓</span>
                  </div>
                {/if}
                {#if invitationRecord.smsSent && registeredUser.phone}
                  <div class="p-2.5 bg-emerald-500/10 border border-emerald-400/20 rounded-xl flex items-center gap-2 text-[11px] text-emerald-200">
                    <Smartphone class="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>Credentials SMS Sent to <strong>{registeredUser.phone}</strong> ✓</span>
                  </div>
                {/if}
              </div>
            {/if}

            <!-- Copy and Test Login CTA Buttons -->
            <div class="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onclick={copyCredentials}
                class="flex-1 py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer border border-white/15"
              >
                {#if copied}
                  <Check class="w-4 h-4 text-emerald-400" />
                  <span class="text-emerald-300">Credentials Copied!</span>
                {:else}
                  <Copy class="w-4 h-4 text-[#E0B94F]" />
                  <span>Copy Login Credentials</span>
                {/if}
              </button>

              <button
                type="button"
                onclick={testLoginNow}
                class="flex-1 py-2.5 px-4 bg-[#E0B94F] hover:bg-[#d4ad40] text-[#1F4D36] rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                title="Immediately login with this new Staff ID"
              >
                <ExternalLink class="w-4 h-4 text-[#1F4D36]" />
                <span>Test Login Now as Staff</span>
              </button>
            </div>
          </div>

          <!-- REAL-WORLD TRANSMISSION ACTIONS (WHATSAPP & GMAIL) -->
          {#if registeredUser}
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
                Because this portal is in local dev mode, click below to <strong>actually deliver</strong> these credentials to <strong>{registeredUser.name}</strong>'s real phone or email right now:
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <!-- Real WhatsApp Button -->
                <button
                  type="button"
                  onclick={sendRegisteredWhatsApp}
                  class="py-2.5 px-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition cursor-pointer"
                  title={registeredUser.phone ? `Open WhatsApp to message ${registeredUser.phone}` : 'No phone number available'}
                >
                  <Smartphone class="w-4 h-4" />
                  <span>📲 Send Real WhatsApp ({registeredUser.phone || 'No phone'})</span>
                </button>

                <!-- Real Gmail Button -->
                <button
                  type="button"
                  onclick={sendRegisteredGmail}
                  class="py-2.5 px-3 bg-[#EA4335] hover:bg-[#D93025] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition cursor-pointer"
                  title={registeredUser.email ? `Open Gmail to email ${registeredUser.email}` : 'No email available'}
                >
                  <Mail class="w-4 h-4" />
                  <span>✉️ Send Real Email via Gmail</span>
                </button>
              </div>
            </div>
          {/if}

          <div class="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onclick={resetFormForNew}
              class="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer"
            >
              + Register Another Faculty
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

        <!-- REGISTRATION FORM -->
        <form onsubmit={handleRegister} class="space-y-4">
          
          {#if errorMessage}
            <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle class="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          {/if}

          <!-- Step 1: Department Selection -->
          <div>
            <label for="reg-dept-select" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              1. Choose Department *
            </label>
            <div class="relative">
              <select
                id="reg-dept-select"
                bind:value={selectedDeptCode}
                class="w-full pl-10 pr-4 py-2.5 text-xs font-bold rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition cursor-pointer"
              >
                {#each departments as dept}
                  <option value={dept.code}>
                    {dept.code} - {dept.name}
                  </option>
                {/each}
              </select>
              <Building2 class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <!-- Step 2: Role Selection (Class Incharge vs HOD) -->
          <div>
            <span class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              2. Faculty Role in Department *
            </span>
            <div class="grid grid-cols-2 gap-3">
              <label class="p-3 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition {selectedRole === 'incharge' ? 'border-[#1F4D36] bg-[#EFF3EA]' : 'border-gray-200 bg-white hover:bg-gray-50'}">
                <input
                  type="radio"
                  name="faculty-role"
                  value="incharge"
                  bind:group={selectedRole}
                  class="text-[#1F4D36] focus:ring-[#4A7A32]"
                />
                <div>
                  <span class="text-xs font-black text-gray-900 block">Class Incharge / Faculty</span>
                  <span class="text-[10px] text-gray-500">First-stage review & attendance</span>
                </div>
              </label>

              <label class="p-3 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition {selectedRole === 'hod' ? 'border-[#1F4D36] bg-[#EFF3EA]' : 'border-gray-200 bg-white hover:bg-gray-50'}">
                <input
                  type="radio"
                  name="faculty-role"
                  value="hod"
                  bind:group={selectedRole}
                  class="text-[#1F4D36] focus:ring-[#4A7A32]"
                />
                <div>
                  <span class="text-xs font-black text-gray-900 block">👑 Head of Dept (HOD)</span>
                  <span class="text-[10px] text-gray-500">Department final pass approver</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Step 3: Staff Full Name -->
          <div>
            <label for="reg-staff-name" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              3. Faculty Full Name *
            </label>
            <div class="relative">
              <input
                id="reg-staff-name"
                type="text"
                bind:value={staffName}
                onblur={handleNameBlur}
                placeholder="e.g. Dr. J. Akilandeswari or Prof. K. Ramesh"
                class="w-full pl-10 pr-4 py-2.5 text-xs font-semibold rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition"
                required
              />
              <UserIcon class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <!-- Step 4: Designation -->
          <div>
            <label for="reg-staff-designation" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              4. Academic Designation *
            </label>
            <div class="relative">
              <input
                id="reg-staff-designation"
                type="text"
                bind:value={designation}
                placeholder="e.g. Assistant Professor & Class Incharge"
                class="w-full pl-10 pr-4 py-2.5 text-xs font-semibold rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition"
                required
              />
              <Briefcase class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
            
            <!-- Quick Chips for Designation -->
            <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
              <button
                type="button"
                onclick={() => designation = 'Assistant Professor & Class Incharge'}
                class="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#1F4D36] transition cursor-pointer"
              >
                Assistant Professor & Class Incharge
              </button>
              <button
                type="button"
                onclick={() => designation = 'Assistant Professor (Sr.G)'}
                class="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#1F4D36] transition cursor-pointer"
              >
                Assistant Professor (Sr.G)
              </button>
              <button
                type="button"
                onclick={() => designation = 'Associate Professor'}
                class="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#1F4D36] transition cursor-pointer"
              >
                Associate Professor
              </button>
              <button
                type="button"
                onclick={() => designation = `Professor & Head, Department of ${selectedDeptCode}`}
                class="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-[#1F4D36] transition cursor-pointer"
              >
                Professor & Head
              </button>
            </div>
          </div>

          <!-- Step 5: Official Email & Phone -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="reg-staff-email" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Official Email *
              </label>
              <div class="relative">
                <input
                  id="reg-staff-email"
                  type="email"
                  bind:value={staffEmail}
                  placeholder={`name.${selectedDeptCode.toLowerCase()}@sonatech.ac.in`}
                  class="w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition"
                  required
                />
                <Mail class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label for="reg-staff-phone" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Mobile / Phone
              </label>
              <div class="relative">
                <input
                  id="reg-staff-phone"
                  type="tel"
                  bind:value={staffPhone}
                  placeholder="e.g. 98421 23456"
                  class="w-full pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition"
                />
                <Phone class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          <!-- Step 6: Assigned Class Section (Only for Incharge) -->
          {#if selectedRole === 'incharge'}
            <div>
              <span class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Assigned Class Section *
              </span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onclick={() => { selectedSection = `${selectedDeptCode}-A`; customSection = ''; }}
                  class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border {selectedSection === `${selectedDeptCode}-A` && !customSection ? 'bg-[#1F4D36] text-white border-[#1F4D36]' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}"
                >
                  {selectedDeptCode}-A
                </button>
                <button
                  type="button"
                  onclick={() => { selectedSection = `${selectedDeptCode}-B`; customSection = ''; }}
                  class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border {selectedSection === `${selectedDeptCode}-B` && !customSection ? 'bg-[#1F4D36] text-white border-[#1F4D36]' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}"
                >
                  {selectedDeptCode}-B
                </button>
                <input
                  type="text"
                  bind:value={customSection}
                  placeholder="Or custom (e.g. MCA-C)"
                  class="flex-1 px-3 py-1.5 text-xs font-medium rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
                />
              </div>
            </div>
          {/if}

          <!-- Step 7: System Issued Staff ID (Username) & Password -->
          <div class="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-gray-900 flex items-center gap-1.5">
                <KeyRound class="w-4 h-4 text-[#1F4D36]" />
                Portal Login Credentials (Auto-Generated)
              </span>
              <span class="text-[10px] text-gray-500 font-medium">Used at #login</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- Staff ID (Username) -->
              <div>
                <label for="reg-staff-id" class="block text-[11px] font-bold text-gray-600 mb-1">
                  Staff ID (Username for Login) *
                </label>
                <input
                  id="reg-staff-id"
                  type="text"
                  bind:value={staffId}
                  class="w-full px-3 py-2 text-xs font-mono font-bold text-[#1F4D36] uppercase rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
                  required
                />
                <span class="text-[10px] text-gray-400 mt-0.5 block">Staff types this ID at login page</span>
              </div>

              <!-- Password -->
              <div>
                <label for="reg-staff-pwd" class="block text-[11px] font-bold text-gray-600 mb-1">
                  Initial Password *
                </label>
                <div class="relative">
                  <input
                    id="reg-staff-pwd"
                    type={showPassword ? 'text' : 'password'}
                    bind:value={password}
                    class="w-full pl-3 pr-8 py-2 text-xs font-mono font-bold text-gray-900 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
                    required
                  />
                  <button
                    type="button"
                    onclick={() => showPassword = !showPassword}
                    class="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                    tabindex="-1"
                  >
                    {#if showPassword}
                      <EyeOff class="w-3.5 h-3.5" />
                    {:else}
                      <Eye class="w-3.5 h-3.5" />
                    {/if}
                  </button>
                </div>
                <span class="text-[10px] text-gray-400 mt-0.5 block">Default: Staff@123</span>
              </div>
            </div>
          </div>

          <!-- Step 8: Automated Invitation & Credentials Dispatch -->
          <div class="bg-[#EFF3EA]/60 p-4 rounded-2xl border border-[#4A7A32]/30 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-gray-900 flex items-center gap-1.5">
                <Send class="w-4 h-4 text-[#1F4D36]" />
                Automated Faculty Onboarding Dispatch
              </span>
              <span class="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                Email + SMS Gateway
              </span>
            </div>

            <div class="space-y-2">
              <label class="flex items-center gap-2.5 text-xs text-gray-800 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  bind:checked={sendEmailInvitation}
                  class="rounded text-[#1F4D36] focus:ring-[#4A7A32] w-4 h-4"
                />
                <span>Send Official Invitation Email with Portal Link & Credentials to <strong>{staffEmail || 'official email'}</strong></span>
              </label>

              <label class="flex items-center gap-2.5 text-xs text-gray-800 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  bind:checked={sendSmsInvitation}
                  class="rounded text-[#1F4D36] focus:ring-[#4A7A32] w-4 h-4"
                />
                <span>Send SMS with Username & Password to Mobile <strong>{staffPhone || 'faculty phone'}</strong></span>
              </label>
            </div>

            <div>
              <label for="reg-directive" class="block text-[11px] font-bold text-gray-600 mb-1">
                Custom Directive Note (Optional):
              </label>
              <input
                id="reg-directive"
                type="text"
                bind:value={customDirective}
                placeholder="e.g. Please log in to review and verify semester student OD applications."
                class="w-full px-3 py-1.5 text-xs rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
              />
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
              type="submit"
              class="px-6 py-2.5 rounded-xl bg-[#1F4D36] hover:bg-[#163827] text-white text-xs font-black shadow-md flex items-center gap-2 transition cursor-pointer"
            >
              <UserCheck class="w-4 h-4 text-[#E0B94F]" />
              <span>Complete Registration & Dispatch Invitation</span>
            </button>
          </div>

        </form>

      {/if}

    </div>

  </div>
</div>
