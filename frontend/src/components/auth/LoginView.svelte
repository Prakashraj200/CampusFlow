<script lang="ts">
  import { store } from '../../store.svelte';
  import type { Role } from '../../types';
  import {
    GraduationCap,
    Lock,
    User,
    ArrowRight,
    Sparkles,
    ShieldCheck,
    CheckCircle2,
    Calendar,
    ArrowLeft,
    AlertCircle,
    Building2,
    KeyRound,
    UserCheck,
    Briefcase,
    Award,
    School,
    HelpCircle
  } from 'lucide-svelte';

  // Role tab state (defaults to store.activeLoginRole or 'incharge')
  let currentTab = $state<'student' | 'incharge' | 'hod' | 'admin'>(store.activeLoginRole || 'student');
  let identifier = $state('');
  let password = $state('password');
  let errorMessage = $state('');
  let rememberMe = $state(true);

  let defaultStudentUser = $derived(
    store.users.find(u => u.role === 'student') || {
      id: 'user-stud-prakash',
      name: store.config.studentName || 'prakashraj A V',
      identifier: store.config.studentRegisterNo || '2503617862221063',
      password: 'password'
    }
  );

  let inchargeUsers = $derived(
    store.users.filter(u => u.role === 'incharge').slice(0, 4)
  );

  let hodUsers = $derived(
    store.users.filter(u => u.role === 'hod').slice(0, 4)
  );

  // Sync with store.activeLoginRole and set sensible defaults
  $effect(() => {
    if (store.activeLoginRole) {
      currentTab = store.activeLoginRole;
      errorMessage = '';
      if (currentTab === 'incharge') {
        identifier = 'STAFF-MCA-01';
        password = 'password';
      } else if (currentTab === 'hod') {
        identifier = 'STAFF-HOD-MCA';
        password = 'password';
      } else if (currentTab === 'student') {
        identifier = store.config.studentRegisterNo || '2503617862221063';
        password = 'password';
      } else if (currentTab === 'admin') {
        identifier = 'admin';
        password = 'password';
      }
    }
  });

  function selectTab(tab: 'student' | 'incharge' | 'hod' | 'admin') {
    store.activeLoginRole = tab;
    currentTab = tab;
    errorMessage = '';
    if (tab === 'incharge') {
      identifier = 'STAFF-MCA-01';
      password = 'password';
    } else if (tab === 'hod') {
      identifier = 'STAFF-HOD-MCA';
      password = 'password';
    } else if (tab === 'student') {
      identifier = store.config.studentRegisterNo || '2503617862221063';
      password = 'password';
    } else if (tab === 'admin') {
      identifier = 'admin';
      password = 'password';
    }

    if (typeof window !== 'undefined') {
      window.history.replaceState({ page: 'login' }, '', `#login-${tab}`);
    }
  }

  function handleLogin(e?: Event) {
    if (e) e.preventDefault();
    errorMessage = '';

    const res = store.unifiedLogin(identifier, password, currentTab);
    if (!res.success) {
      errorMessage = res.message;
    }
  }

  function quickFill(id: string, pw: string = 'password', tab?: 'student' | 'incharge' | 'hod' | 'admin') {
    if (tab) {
      store.activeLoginRole = tab;
      currentTab = tab;
    }
    identifier = id;
    password = pw;
    handleLogin();
  }
</script>

<div class="min-h-screen flex flex-col lg:flex-row bg-[#f8faf8]">
  
  <!-- LEFT SIDE: Animated Institutional Workflow Showcase -->
  <div class="lg:w-1/2 bg-gradient-to-br from-[#123022] via-[#1F4D36] to-[#0d2319] text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
    
    <!-- Animated Background Glow Orbs -->
    <div class="absolute -top-24 -left-24 w-96 h-96 bg-[#4A7A32]/25 rounded-full blur-3xl animate-pulse"></div>
    <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-[#E0B94F]/20 rounded-full blur-3xl animate-pulse" style="animation-delay: 2s;"></div>

    <!-- Top College Identity -->
    <div class="relative z-10 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#E0B94F] shadow-lg">
          <GraduationCap class="w-6 h-6" />
        </div>
        <div>
          <h2 class="font-extrabold text-lg tracking-wide text-white">CampusFlow</h2>
          <p class="text-xs text-emerald-200">{store.config.collegeName}</p>
        </div>
      </div>

      <button
        type="button"
        onclick={() => store.activePage = 'landing'}
        class="text-xs text-emerald-200 hover:text-white flex items-center gap-1.5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 transition cursor-pointer"
      >
        <ArrowLeft class="w-3.5 h-3.5" />
        Home
      </button>
    </div>

    <!-- Center Interactive Live Animated Approval Pipeline -->
    <div class="relative z-10 my-8 max-w-md mx-auto w-full space-y-3.5">
      
      <div class="text-center mb-5">
        <span class="text-[11px] font-bold text-[#E0B94F] uppercase tracking-widest bg-[#E0B94F]/10 px-3 py-1 rounded-full border border-[#E0B94F]/30">
          Role-Based Approval Workflow
        </span>
        <h3 class="text-2xl font-extrabold text-white mt-2">
          Separated Staff & Authority Logins
        </h3>
        <p class="text-xs text-emerald-100/80 mt-1">
          Each role has a dedicated portal for focused operational clarity
        </p>
      </div>

      <!-- Animated Stage 1: Student Request -->
      <div
        class="border p-4 rounded-2xl shadow-xl transition-all duration-300 {currentTab === 'student' ? 'bg-white/20 border-emerald-400 ring-2 ring-emerald-400/80 scale-[1.02]' : 'bg-white/10 border-white/20 hover:bg-white/15'}"
      >
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-400/30">
            <Sparkles class="w-5 h-5 text-[#E0B94F]" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                <span>1. Student Application</span>
                {#if currentTab === 'student'}
                  <span class="text-[9px] bg-emerald-500 text-white px-1.5 py-0.2 rounded font-extrabold uppercase">Selected Login</span>
                {/if}
              </h4>
              <span class="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">OCR Auto-Fill</span>
            </div>
            <p class="text-[11px] text-emerald-100/80 mt-0.5">
              Infosys interview, hackathon or symposium letter parsed automatically.
            </p>
          </div>
        </div>
      </div>

      <!-- Connector Line -->
      <div class="flex justify-center my-0.5">
        <div class="w-0.5 h-5 bg-gradient-to-b from-[#E0B94F] to-blue-400 rounded-full animate-pulse"></div>
      </div>

      <!-- Animated Stage 2: Class Incharge Verification (Dedicated Highlight) -->
      <div
        class="border p-4 rounded-2xl shadow-xl transition-all duration-300 {currentTab === 'incharge' ? 'bg-white/20 border-blue-400 ring-2 ring-blue-400/90 scale-[1.02]' : 'bg-white/10 border-white/20 hover:bg-white/15'}"
      >
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0 border border-blue-400/30">
            <CheckCircle2 class="w-5 h-5 text-blue-300" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                <span>2. Class Incharge Verification</span>
                {#if currentTab === 'incharge'}
                  <span class="text-[9px] bg-blue-500 text-white px-1.5 py-0.2 rounded font-extrabold uppercase">Selected Login</span>
                {/if}
              </h4>
              <span class="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono">Section Audit</span>
            </div>
            <p class="text-[11px] text-emerald-100/80 mt-0.5">
              {store.config.inchargeName} audits attendance, checks letters & forwards recommendation.
            </p>
          </div>
        </div>
      </div>

      <!-- Connector Line -->
      <div class="flex justify-center my-0.5">
        <div class="w-0.5 h-5 bg-gradient-to-b from-blue-400 to-[#E0B94F] rounded-full animate-pulse"></div>
      </div>

      <!-- Animated Stage 3: HOD Final Sanction (Dedicated Highlight) -->
      <div
        class="border p-4 rounded-2xl shadow-xl transition-all duration-300 {currentTab === 'hod' ? 'bg-white/20 border-amber-400 ring-2 ring-amber-400/90 scale-[1.02]' : 'bg-white/10 border-white/20 hover:bg-white/15'}"
      >
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl bg-[#E0B94F]/20 text-[#E0B94F] flex items-center justify-center shrink-0 border border-[#E0B94F]/40">
            <ShieldCheck class="w-5 h-5 text-[#E0B94F]" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                <span>3. HOD Final Sanction</span>
                {#if currentTab === 'hod'}
                  <span class="text-[9px] bg-amber-400 text-gray-900 px-1.5 py-0.2 rounded font-extrabold uppercase">Selected Login</span>
                {/if}
              </h4>
              <span class="text-[10px] bg-[#E0B94F]/30 text-[#E0B94F] px-2 py-0.5 rounded font-mono font-bold">Pass Issued</span>
            </div>
            <p class="text-[11px] text-emerald-100/80 mt-0.5">
              HOD {store.config.hodName} grants final sanction with digital college seal & scannable QR pass.
            </p>
          </div>
        </div>
      </div>

    </div>

    <!-- Bottom Feature Badges -->
    <div class="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15 text-[11px] text-emerald-200">
      <span class="flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-[#E0B94F]"></span>
        Class Incharge Clearance
      </span>
      <span class="flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-blue-400"></span>
        HOD Executive Sanction
      </span>
      <span class="flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
        Period-wise ERP Attendance
      </span>
    </div>

  </div>

  <!-- RIGHT SIDE: Dedicated Separate Login Tabs for Incharge, HOD, Student, Admin -->
  <div class="lg:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-white">
    <div class="max-w-md w-full space-y-6">
      
      <!-- ROLE SELECTOR TABS: Explicitly separates Incharge and HOD -->
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
            <School class="w-3.5 h-3.5 text-[#1F4D36]" />
            Choose Login Portal:
          </span>
          <span class="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            Dedicated Roles
          </span>
        </div>

        <div class="grid grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-2xl border border-gray-200">
          
          <!-- Tab 1: Class Incharge -->
          <button
            type="button"
            onclick={() => selectTab('incharge')}
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer {currentTab === 'incharge' ? 'bg-blue-700 text-white shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'}"
            title="Class Incharge Login"
          >
            <span class="text-base">👨‍🏫</span>
            <span class="text-[11px] leading-none">Incharge</span>
          </button>

          <!-- Tab 2: HOD -->
          <button
            type="button"
            onclick={() => selectTab('hod')}
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer {currentTab === 'hod' ? 'bg-purple-800 text-white shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'}"
            title="Head of Department Login"
          >
            <span class="text-base">👩‍🏫</span>
            <span class="text-[11px] leading-none">HOD</span>
          </button>

          <!-- Tab 3: Student -->
          <button
            type="button"
            onclick={() => selectTab('student')}
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer {currentTab === 'student' ? 'bg-[#1F4D36] text-white shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'}"
            title="Student Portal Login"
          >
            <span class="text-base">🎓</span>
            <span class="text-[11px] leading-none">Student</span>
          </button>

          <!-- Tab 4: Admin / COE -->
          <button
            type="button"
            onclick={() => selectTab('admin')}
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 cursor-pointer {currentTab === 'admin' ? 'bg-amber-700 text-white shadow-md' : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'}"
            title="Academic Administration / COE"
          >
            <span class="text-base">🏛️</span>
            <span class="text-[11px] leading-none">COE/Admin</span>
          </button>

        </div>
      </div>

      <!-- PORTAL SPECIFIC HEADER & BADGE -->
      <div class="rounded-2xl p-4 border transition-colors duration-200 {currentTab === 'incharge' ? 'bg-blue-50/70 border-blue-200' : currentTab === 'hod' ? 'bg-purple-50/70 border-purple-200' : currentTab === 'student' ? 'bg-emerald-50/70 border-emerald-200' : 'bg-amber-50/70 border-amber-200'}">
        <div class="flex items-center justify-between mb-1">
          <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full {currentTab === 'incharge' ? 'bg-blue-600 text-white' : currentTab === 'hod' ? 'bg-purple-700 text-white' : currentTab === 'student' ? 'bg-emerald-700 text-white' : 'bg-amber-700 text-white'}">
            {#if currentTab === 'incharge'}
              Tier 1 • Section Clearance
            {:else if currentTab === 'hod'}
              Tier 2 • Final Sanction Authority
            {:else if currentTab === 'student'}
              Student Self-Service
            {:else}
              Controller of Examinations
            {/if}
          </span>
          <span class="text-xs font-mono font-bold text-gray-500">
            {currentTab.toUpperCase()}
          </span>
        </div>

        <h1 class="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
          {#if currentTab === 'incharge'}
            Class Incharge Login
          {:else if currentTab === 'hod'}
            Head of Department (HOD) Login
          {:else if currentTab === 'student'}
            Student Portal Login
          {:else}
            COE & Administrator Login
          {/if}
        </h1>

        <p class="text-xs text-gray-600 mt-1 leading-relaxed">
          {#if currentTab === 'incharge'}
            Verify student section attendance %, inspect event invitations, and recommend OD/Leave to HOD.
          {:else if currentTab === 'hod'}
            Grant final sanctions, issue official digital passes with department seals, and inspect department trends.
          {:else if currentTab === 'student'}
            Submit OD or Leave applications, track approval stages, and download sanctioned digital passes.
          {:else}
            Institutional portal for academic session rollover, section allocations, and compliance reporting.
          {/if}
        </p>
      </div>

      <!-- Error Message Banner -->
      {#if errorMessage}
        <div class="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2 animate-shake">
          <AlertCircle class="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      {/if}

      <!-- Dedicated Login Form -->
      <form onsubmit={handleLogin} class="space-y-4">
        
        <!-- Identifier Input -->
        <div>
          <label for="login-identifier" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
            {#if currentTab === 'incharge'}
              Class Incharge Staff ID / Faculty Email *
            {:else if currentTab === 'hod'}
              HOD Staff ID / Official Department Email *
            {:else if currentTab === 'student'}
              Anna University Register Number *
            {:else}
              Admin Username / Staff ID *
            {/if}
          </label>
          <div class="relative">
            <input
              id="login-identifier"
              type="text"
              bind:value={identifier}
              placeholder={currentTab === 'incharge' ? 'e.g. STAFF-MCA-01 or balakrishnan.mca@sonatech.ac.in' : currentTab === 'hod' ? 'e.g. STAFF-HOD-MCA or mca@sonatech.ac.in' : currentTab === 'student' ? 'e.g. 2503617862221063 or 25MCA001' : 'e.g. admin or ADMIN-COE-01'}
              class="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 {currentTab === 'incharge' ? 'focus:ring-blue-600' : currentTab === 'hod' ? 'focus:ring-purple-600' : currentTab === 'student' ? 'focus:ring-[#4A7A32]' : 'focus:ring-amber-600'} bg-white transition"
              required
            />
            <User class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          </div>
        </div>

        <!-- Password Input -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label for="login-password" class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Password *
            </label>
            <span class="text-[10px] text-gray-400 font-mono">
              {#if currentTab === 'student'}
                default: password
              {:else}
                default: password or Staff@123
              {/if}
            </span>
          </div>
          <div class="relative">
            <input
              id="login-password"
              type="password"
              bind:value={password}
              placeholder="Enter your password"
              class="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 {currentTab === 'incharge' ? 'focus:ring-blue-600' : currentTab === 'hod' ? 'focus:ring-purple-600' : currentTab === 'student' ? 'focus:ring-[#4A7A32]' : 'focus:ring-amber-600'} bg-white transition"
            />
            <Lock class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          </div>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          class="w-full py-3 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition duration-200 cursor-pointer {currentTab === 'incharge' ? 'bg-blue-700 hover:bg-blue-800' : currentTab === 'hod' ? 'bg-purple-800 hover:bg-purple-900' : currentTab === 'student' ? 'bg-[#4A7A32] hover:bg-[#3d6628]' : 'bg-amber-700 hover:bg-amber-800'}"
        >
          {#if currentTab === 'incharge'}
            Sign In as Class Incharge
          {:else if currentTab === 'hod'}
            Sign In as Head of Department (HOD)
          {:else if currentTab === 'student'}
            Sign In to Student Portal
          {:else}
            Sign In as Administrator
          {/if}
          <ArrowRight class="w-4 h-4" />
        </button>

      </form>

      <!-- ROLE-SPECIFIC 1-CLICK FAST SIGN-IN ACCOUNTS -->
      <div class="pt-3 border-t border-gray-200 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles class="w-3.5 h-3.5 text-[#E0B94F]" />
            1-Click Demo Logins for {currentTab.toUpperCase()}:
          </span>
          <span class="text-[10px] text-gray-400">Click to instantly test</span>
        </div>

        <!-- 1. If Class Incharge is selected -->
        {#if currentTab === 'incharge'}
          <div class="grid grid-cols-2 gap-2 text-xs">
            {#each inchargeUsers as incharge}
              <button
                type="button"
                onclick={() => quickFill(incharge.identifier, incharge.password || 'password', 'incharge')}
                class="p-2.5 rounded-xl border border-blue-200 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-100/60 text-left transition flex items-center gap-2 cursor-pointer shadow-2xs"
                title={`Click to login as Class Incharge ${incharge.name}`}
              >
                <div class="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-xs">
                  👨‍🏫
                </div>
                <div class="min-w-0">
                  <p class="font-bold text-gray-900 truncate">{incharge.name.replace('Dr. ', '').replace('Prof. ', '')}</p>
                  <p class="text-[10px] text-blue-800 font-mono font-bold truncate">{incharge.identifier} • {incharge.section || 'Incharge'}</p>
                </div>
              </button>
            {/each}
          </div>

        <!-- 2. If HOD is selected -->
        {:else if currentTab === 'hod'}
          <div class="grid grid-cols-2 gap-2 text-xs">
            {#each hodUsers as hod}
              <button
                type="button"
                onclick={() => quickFill(hod.identifier, hod.password || 'password', 'hod')}
                class="p-2.5 rounded-xl border border-purple-200 hover:border-purple-500 bg-purple-50/50 hover:bg-purple-100/60 text-left transition flex items-center gap-2 cursor-pointer shadow-2xs"
                title={`Click to login as HOD ${hod.name}`}
              >
                <div class="w-7 h-7 rounded-lg bg-purple-700 text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-xs">
                  👩‍🏫
                </div>
                <div class="min-w-0">
                  <p class="font-bold text-gray-900 truncate">{hod.name.replace('Dr. ', '')}</p>
                  <p class="text-[10px] text-purple-900 font-mono font-bold truncate">{hod.identifier} • {hod.department?.split(' ')[0] || 'HOD'}</p>
                </div>
              </button>
            {/each}
          </div>

        <!-- 3. If Student is selected -->
        {:else if currentTab === 'student'}
          <div class="grid grid-cols-1 gap-2 text-xs">
            <button
              type="button"
              onclick={() => quickFill(defaultStudentUser.identifier, defaultStudentUser.password || 'password', 'student')}
              class="p-2.5 rounded-xl border border-emerald-300 hover:border-[#4A7A32] bg-emerald-50/70 hover:bg-emerald-100 text-left transition flex items-center gap-2.5 cursor-pointer shadow-2xs"
              title={`Click to login as student ${defaultStudentUser.name}`}
            >
              <div class="w-8 h-8 rounded-lg bg-emerald-700 text-white font-bold flex items-center justify-center shrink-0 text-sm shadow-xs">
                🎓
              </div>
              <div class="min-w-0">
                <p class="font-bold text-gray-900 truncate">{defaultStudentUser.name} (Student MCA)</p>
                <p class="text-[10px] text-[#1F4D36] font-mono font-bold truncate">Reg No: {defaultStudentUser.identifier}</p>
              </div>
            </button>
          </div>

        <!-- 4. If Admin is selected -->
        {:else}
          <div class="grid grid-cols-1 gap-2 text-xs">
            <button
              type="button"
              onclick={() => quickFill('admin', 'password', 'admin')}
              class="p-2.5 rounded-xl border border-amber-300 hover:border-amber-600 bg-amber-50/70 hover:bg-amber-100 text-left transition flex items-center gap-2.5 cursor-pointer shadow-2xs"
              title="Click to login as COE Admin"
            >
              <div class="w-8 h-8 rounded-lg bg-amber-700 text-white font-bold flex items-center justify-center shrink-0 text-sm shadow-xs">
                🏛️
              </div>
              <div class="min-w-0">
                <p class="font-bold text-gray-900 truncate">Academic Administrator (COE)</p>
                <p class="text-[10px] text-amber-900 font-mono font-bold truncate">admin / ADMIN-COE-01</p>
              </div>
            </button>
          </div>
        {/if}

        <!-- Recently registered faculty matching selected role -->
        {#if (currentTab === 'incharge' || currentTab === 'hod') && store.users.some(u => u.id.startsWith('user-faculty-') && u.role === currentTab)}
          <div class="pt-2">
            <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
              Custom Registered {currentTab === 'hod' ? 'HODs' : 'Class Incharges'}:
            </span>
            <div class="flex flex-wrap gap-1.5">
              {#each store.users.filter(u => u.id.startsWith('user-faculty-') && u.role === currentTab) as rf}
                <button
                  type="button"
                  onclick={() => quickFill(rf.identifier, rf.password || 'Staff@123', rf.role as any)}
                  class="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 border border-gray-300 text-xs font-semibold text-gray-800 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <span class="font-mono font-bold text-xs">{rf.identifier}</span>
                  <span class="text-gray-600 truncate max-w-[120px]">({rf.name})</span>
                </button>
              {/each}
            </div>
          </div>
        {/if}

      </div>

      <!-- Quick Switch to Other Roles Helper -->
      <div class="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <button
          type="button"
          onclick={() => store.showConfigModal = true}
          class="hover:text-[#1F4D36] underline cursor-pointer"
        >
          ⚙️ Change Names
        </button>

        <div class="flex items-center gap-2 text-[11px]">
          <span>Switch role:</span>
          {#if currentTab !== 'incharge'}
            <button type="button" onclick={() => selectTab('incharge')} class="text-blue-700 font-bold hover:underline cursor-pointer">Incharge</button>
          {/if}
          {#if currentTab !== 'hod'}
            <button type="button" onclick={() => selectTab('hod')} class="text-purple-700 font-bold hover:underline cursor-pointer">HOD</button>
          {/if}
          {#if currentTab !== 'student'}
            <button type="button" onclick={() => selectTab('student')} class="text-emerald-700 font-bold hover:underline cursor-pointer">Student</button>
          {/if}
        </div>
      </div>

    </div>
  </div>

</div>
