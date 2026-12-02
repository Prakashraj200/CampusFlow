<script lang="ts">
  import { store } from '../../store.svelte';
  import {
    GraduationCap,
    LayoutDashboard,
    Sparkles,
    Calendar,
    Clock,
    FileText,
    Activity,
    Users,
    Building2,
    TrendingUp,
    ShieldCheck,
    CheckCircle2,
    Sliders,
    LogOut,
    ChevronRight,
    RefreshCw,
    UserCheck,
    AlertTriangle,
    Bell,
    ScanLine
  } from 'lucide-svelte';

  let role = $derived(store.currentUser.role);
  let isHOD = $derived(role === 'hod');
  let currentTab = $derived(store.activeTab);

  let defaultStudentUser = $derived(
    store.users.find(u => u.role === 'student') || {
      id: 'user-stud-prakash',
      name: store.config.studentName || 'prakashraj A V',
      identifier: store.config.studentRegisterNo || '2503617862221063'
    }
  );

  let showDemoSwitcher = $state(false);

  function handleSwitchUser(userId: string) {
    const user = store.users.find(u => u.id === userId);
    if (user) {
      store.switchUser(user);
      showDemoSwitcher = false;
    }
  }
</script>

<aside class="w-64 bg-[#1F4D36] text-white flex flex-col justify-between shrink-0 shadow-xl border-r border-[#173b2a] select-none min-h-screen">
  
  <!-- Top Section: Brand & Profile -->
  <div class="p-5 space-y-5">
    
    <!-- College Identity -->
    <div class="flex items-center gap-3 pb-4 border-b border-emerald-800/60">
      <div class="w-10 h-10 rounded-xl bg-[#EFF3EA] text-[#1F4D36] flex items-center justify-center font-bold shadow-inner shrink-0">
        <GraduationCap class="w-6 h-6" />
      </div>
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="font-black text-base tracking-wide text-white">CampusFlow</span>
          <span class="text-[9px] bg-[#E0B94F] text-[#1F4D36] px-1.5 py-0.5 rounded font-extrabold uppercase">
            MCA
          </span>
        </div>
        <p class="text-[10px] text-emerald-200 truncate">
          {store.config.collegeName}
        </p>
      </div>
    </div>

    <!-- Active User Profile Pill -->
    <div class="bg-[#285c42]/80 p-3 rounded-xl border border-emerald-700/50 space-y-2">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-full bg-[#E0B94F] text-[#1F4D36] font-extrabold text-xs flex items-center justify-center shadow shrink-0 overflow-hidden">
          {#if store.currentUser.avatar}
            <img src={store.currentUser.avatar} alt={store.currentUser.name} class="w-full h-full object-cover rounded-full" />
          {:else}
            {(store.currentUser.name || 'U').charAt(0)}
          {/if}
        </div>
        <div class="min-w-0 flex-1">
          <p class="font-bold text-xs text-white truncate leading-tight">{store.currentUser.name}</p>
          {#if role !== 'student'}
            <p class="text-[10px] font-mono text-emerald-200 truncate mt-0.5">{store.currentUser.identifier}</p>
          {/if}
        </div>
      </div>

      <div class="flex items-center justify-between pt-1 border-t border-emerald-800/40 text-[10px]">
        <span class="font-bold uppercase tracking-wider text-[#E0B94F]">
          {role === 'incharge' ? 'Class Incharge' : role.toUpperCase()}
        </span>
        <span class="text-emerald-300 font-bold">
          {role === 'student' ? `Year 2 (${store.currentUser.section || store.config.sectionName || 'MCA-A'})` : 'MCA Dept'}
        </span>
      </div>
    </div>

    <!-- Navigation Menu (Ordered for each role) -->
    <nav class="space-y-1 text-xs font-semibold">
      <div class="px-3 py-1 text-[10px] uppercase tracking-wider text-emerald-300/70 font-bold">
        Navigation
      </div>

      <!-- 1. STUDENT MENU -->
      {#if role === 'student'}
        <button
          onclick={() => store.activeTab = 'dashboard'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'dashboard' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <LayoutDashboard class="w-4 h-4 text-[#E0B94F]" />
          <span>Dashboard Overview</span>
        </button>

        <button
          onclick={() => { store.activeTab = 'dashboard'; store.showApplyODModal = true; }}
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-emerald-100 hover:bg-[#285c42] hover:text-white cursor-pointer"
        >
          <div class="flex items-center gap-3">
            <Sparkles class="w-4 h-4 text-[#E0B94F]" />
            <span>Apply On-Duty (OD)</span>
          </div>
          <span class="text-[9px] bg-[#E0B94F]/20 text-[#E0B94F] px-1.5 py-0.5 rounded font-mono font-bold">AI</span>
        </button>

        <button
          onclick={() => { store.activeTab = 'dashboard'; store.showApplyLeaveModal = true; }}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition text-emerald-100 hover:bg-[#285c42] hover:text-white cursor-pointer"
        >
          <Calendar class="w-4 h-4 text-emerald-300" />
          <span>Apply Leave</span>
        </button>

        <button
          onclick={() => store.activeTab = 'my-applications'}
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'my-applications' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <div class="flex items-center gap-3">
            <FileText class="w-4 h-4 text-emerald-300" />
            <span>My Applications</span>
          </div>
          <span class="text-[10px] bg-emerald-900/60 text-emerald-200 px-2 py-0.5 rounded-full font-bold">
            {store.requests.filter(r => r.studentId === store.currentUser.id).length}
          </span>
        </button>

      <!-- 2. STAFF MENU (Class Incharge & HOD) -->
      {:else if role === 'incharge' || role === 'hod'}
        <button
          onclick={() => store.activeTab = 'dashboard'}
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'dashboard' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <div class="flex items-center gap-3">
            <ShieldCheck class="w-4 h-4 text-[#E0B94F]" />
            <span>Approvals Queue</span>
          </div>
          {#if isHOD}
            <span class="text-[10px] bg-amber-400 text-[#1F4D36] font-bold px-2 py-0.5 rounded-full">
              {store.requests.filter(r => r.status === 'pending_hod').length}
            </span>
          {:else}
            <span class="text-[10px] bg-amber-400 text-[#1F4D36] font-bold px-2 py-0.5 rounded-full">
              {store.requests.filter(r => r.status === 'pending_incharge').length}
            </span>
          {/if}
        </button>

        <button
          onclick={() => store.activeTab = 'attendance'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'attendance' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <Calendar class="w-4 h-4 text-emerald-300" />
          <span>Attendance Register</span>
        </button>

        <button
          onclick={() => store.activeTab = 'reports'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'reports' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <TrendingUp class="w-4 h-4 text-emerald-300" />
          <span>Leave & OD Analytics</span>
        </button>

      <!-- 3. ADMIN MENU (COE / Academic Admin) -->
      {:else if role === 'admin'}
        <button
          onclick={() => store.activeTab = 'dashboard'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'dashboard' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <LayoutDashboard class="w-4 h-4 text-[#E0B94F]" />
          <span>Executive Overview</span>
        </button>

        <button
          onclick={() => store.activeTab = 'admin-students'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'admin-students' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <Users class="w-4 h-4 text-emerald-300" />
          <span>Student Directory & CSV</span>
        </button>

        <button
          onclick={() => store.activeTab = 'admin-depts'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'admin-depts' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <Building2 class="w-4 h-4 text-emerald-300" />
          <span>Departments & Staff</span>
        </button>

        <button
          onclick={() => store.activeTab = 'reports'}
          class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'reports' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
        >
          <FileText class="w-4 h-4 text-emerald-300" />
          <span>Institutional Reports</span>
        </button>
      {/if}

      <button
        onclick={() => store.activeTab = 'verify-pass'}
        class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition cursor-pointer {store.activeTab === 'verify-pass' ? 'bg-[#4A7A32] text-white shadow-md' : 'text-emerald-100 hover:bg-[#285c42] hover:text-white'}"
      >
        <ScanLine class="w-4 h-4 text-[#E0B94F]" />
        <span>QR Gate Verifier</span>
      </button>

    </nav>
  </div>

  <!-- Bottom Utility Menu -->
  <div class="p-4 border-t border-emerald-800/60 space-y-2">
    
    <!-- Configure Names button -->
    <button
      onclick={() => store.showConfigModal = true}
      class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-200 hover:text-white hover:bg-[#285c42] transition cursor-pointer"
    >
      <Sliders class="w-4 h-4 text-[#E0B94F]" />
      <span>Set Real Faculty Names</span>
    </button>

    <!-- Quick Role Switcher Pill -->
    <div class="relative">
      <button
        onclick={() => showDemoSwitcher = !showDemoSwitcher}
        class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold bg-[#285c42]/80 text-emerald-100 hover:bg-[#326e50] border border-emerald-700/60 transition cursor-pointer"
      >
        <span class="flex items-center gap-2">
          <RefreshCw class="w-3.5 h-3.5 text-[#E0B94F]" />
          <span>Demo Role Switcher</span>
        </span>
        <span class="text-[10px] text-emerald-300">▼</span>
      </button>

      {#if showDemoSwitcher}
        <button
          type="button"
          onclick={() => showDemoSwitcher = false}
          class="fixed inset-0 z-40 bg-transparent cursor-default"
          aria-label="Close menu"
        ></button>

        <div class="absolute left-0 bottom-full mb-2 w-60 bg-white rounded-xl shadow-2xl border border-gray-200 py-1.5 z-50 text-gray-800 text-xs">
          <p class="px-3 py-1 font-bold text-[10px] text-gray-400 uppercase tracking-wider">Fast Role Switch</p>
          
          <button
            onclick={() => handleSwitchUser(defaultStudentUser.id)}
            class="w-full text-left px-3 py-2 hover:bg-[#EFF3EA] flex items-center gap-2 font-medium cursor-pointer"
          >
            <span>🎓</span> Student ({defaultStudentUser.name.split(' ')[0]})
          </button>
          <button
            onclick={() => { store.switchRole('incharge'); showDemoSwitcher = false; }}
            class="w-full text-left px-3 py-2 hover:bg-[#EFF3EA] flex items-center gap-2 font-medium cursor-pointer"
          >
            <span>👨‍🏫</span> Class Incharge
          </button>
          <button
            onclick={() => { store.switchRole('hod'); showDemoSwitcher = false; }}
            class="w-full text-left px-3 py-2 hover:bg-[#EFF3EA] flex items-center gap-2 font-medium cursor-pointer"
          >
            <span>👩‍🏫</span> Head of Dept (HOD)
          </button>
          <button
            onclick={() => { store.switchRole('admin'); showDemoSwitcher = false; }}
            class="w-full text-left px-3 py-2 hover:bg-[#EFF3EA] flex items-center gap-2 font-medium cursor-pointer"
          >
            <span>🏛️</span> COE / Admin
          </button>
        </div>
      {/if}
    </div>

    <!-- Sign Out Button -->
    <button
      onclick={() => store.logout()}
      class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-200 hover:text-white hover:bg-rose-900/40 transition cursor-pointer"
    >
      <LogOut class="w-4 h-4 text-rose-300" />
      <span>Sign Out to Home</span>
    </button>

  </div>

</aside>
