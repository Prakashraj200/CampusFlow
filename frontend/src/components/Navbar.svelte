<script lang="ts">
  import { store } from '../store.svelte';
  import {
    GraduationCap,
    Bell,
    UserCheck,
    Building2,
    Users,
    Shield,
    ChevronDown,
    LogOut,
    Sparkles,
    Calendar,
    FileText
  } from 'lucide-svelte';

  let showRoleDropdown = $state(false);

  function handleSwitchUser(userId: string) {
    const user = store.users.find(u => u.id === userId);
    if (user) {
      store.switchUser(user);
      showRoleDropdown = false;
    }
  }
</script>

<header class="bg-[#1F4D36] text-white shadow-md sticky top-0 z-40 border-b-2 border-[#E0B94F]">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between h-16">
      
      <!-- College Logo & Title -->
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-[#EFF3EA] flex items-center justify-center text-[#1F4D36] shadow-inner font-bold text-lg">
          <GraduationCap class="w-6 h-6 text-[#1F4D36]" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-lg tracking-wide text-white">CampusFlow</span>
            <span class="text-xs bg-[#E0B94F] text-[#1F4D36] px-2 py-0.5 rounded font-semibold tracking-wider uppercase">
              Sona MCA
            </span>
          </div>
          <p class="text-xs text-emerald-100 hidden sm:block">
            Sona College of Technology • OD & Leave Approval System
          </p>
        </div>
      </div>

      <!-- Center Nav / Tab Switcher (depends on role) -->
      <nav class="hidden md:flex items-center space-x-1 text-sm font-medium">
        {#if store.currentUser.role === 'student'}
          <button
            onclick={() => store.activeTab = 'dashboard'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'dashboard' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'}"
          >
            My Requests
          </button>
          <button
            onclick={() => { store.activeTab = 'dashboard'; store.showApplyODModal = true; }}
            class="px-3 py-1.5 rounded-md transition text-emerald-100 hover:bg-[#285c42] flex items-center gap-1.5"
          >
            <Sparkles class="w-3.5 h-3.5 text-[#E0B94F]" />
            Apply OD
          </button>
          <button
            onclick={() => { store.activeTab = 'dashboard'; store.showApplyLeaveModal = true; }}
            class="px-3 py-1.5 rounded-md transition text-emerald-100 hover:bg-[#285c42]"
          >
            Apply Leave
          </button>
        {:else if store.currentUser.role === 'incharge' || store.currentUser.role === 'hod'}
          <button
            onclick={() => store.activeTab = 'dashboard'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'dashboard' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'}"
          >
            Approvals Queue
          </button>
          <button
            onclick={() => store.activeTab = 'attendance'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'attendance' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'} flex items-center gap-1.5"
          >
            <Calendar class="w-3.5 h-3.5 text-[#E0B94F]" />
            Attendance Register
          </button>
          <button
            onclick={() => store.activeTab = 'reports'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'reports' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'}"
          >
            Leave Trends
          </button>
        {:else if store.currentUser.role === 'admin'}
          <button
            onclick={() => store.activeTab = 'dashboard'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'dashboard' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'}"
          >
            Admin Overview
          </button>
          <button
            onclick={() => store.activeTab = 'admin-students'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'admin-students' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'} flex items-center gap-1.5"
          >
            <Users class="w-3.5 h-3.5 text-[#E0B94F]" />
            Students & Bulk Import
          </button>
          <button
            onclick={() => store.activeTab = 'admin-depts'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'admin-depts' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'}"
          >
            Departments & Staff
          </button>
          <button
            onclick={() => store.activeTab = 'reports'}
            class="px-3 py-1.5 rounded-md transition {store.activeTab === 'reports' ? 'bg-[#4A7A32] text-white shadow' : 'text-emerald-100 hover:bg-[#285c42]'}"
          >
            College Reports
          </button>
        {/if}
      </nav>

      <!-- Right controls: Notifications, Role Switcher Demo, User Info -->
      <div class="flex items-center gap-3">
        
        <!-- Notification Bell -->
        <button
          onclick={() => store.showNotificationsDrawer = !store.showNotificationsDrawer}
          class="relative p-2 rounded-full text-emerald-100 hover:text-white hover:bg-[#285c42] transition"
          title="Notifications"
        >
          <Bell class="w-5 h-5" />
          {#if store.unreadNotificationsCount > 0}
            <span class="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
              {store.unreadNotificationsCount}
            </span>
          {/if}
        </button>

        <!-- Demo Role Switcher Dropdown -->
        <div class="relative">
          <button
            onclick={() => showRoleDropdown = !showRoleDropdown}
            class="flex items-center gap-2 bg-[#285c42] hover:bg-[#326e50] text-white px-3 py-1.5 rounded-lg border border-emerald-700/60 transition text-xs sm:text-sm font-medium"
          >
            <span class="w-2 h-2 rounded-full bg-[#E0B94F]"></span>
            <span class="capitalize">{store.currentUser.role === 'incharge' ? 'Class Incharge' : store.currentUser.role.toUpperCase()}</span>
            <ChevronDown class="w-4 h-4 text-emerald-200" />
          </button>

          {#if showRoleDropdown}
            <!-- Backdrop to close -->
            <button
              type="button"
              onclick={() => showRoleDropdown = false}
              class="fixed inset-0 z-40 bg-transparent cursor-default"
              aria-label="Close menu"
            ></button>

            <div class="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 text-gray-800">
              <div class="px-3 py-2 border-b border-gray-100">
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Demo Persona Switcher</p>
                <p class="text-[11px] text-gray-500">Test different approval workflows in one click</p>
              </div>

              <!-- Student -->
              {#if store.users.find(u => u.role === 'student')}
                {@const stud = store.users.find(u => u.role === 'student')!}
                <button
                  onclick={() => handleSwitchUser(stud.id)}
                  class="w-full text-left px-3 py-2 text-xs hover:bg-[#EFF3EA] flex items-center gap-2.5 transition {store.currentUser.role === 'student' ? 'bg-[#EFF3EA] font-semibold text-[#1F4D36]' : ''}"
                >
                  <div class="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                    🎓
                  </div>
                  <div>
                    <p class="font-medium">{stud.name}</p>
                    <p class="text-[10px] text-gray-500 font-mono">{stud.identifier}</p>
                  </div>
                </button>
              {/if}

              <!-- Class Incharge -->
              <button
                onclick={() => store.switchRole('incharge')}
                class="w-full text-left px-3 py-2 text-xs hover:bg-[#EFF3EA] flex items-center gap-2.5 transition {store.currentUser.role === 'incharge' ? 'bg-[#EFF3EA] font-semibold text-[#1F4D36]' : ''}"
              >
                <div class="w-7 h-7 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                  👨‍🏫
                </div>
                <div>
                  <p class="font-medium">{store.config.inchargeName || 'Class Incharge'}</p>
                  <p class="text-[10px] text-gray-500">{store.config.sectionName} Incharge</p>
                </div>
              </button>

              <!-- HOD -->
              <button
                onclick={() => store.switchRole('hod')}
                class="w-full text-left px-3 py-2 text-xs hover:bg-[#EFF3EA] flex items-center gap-2.5 transition {store.currentUser.role === 'hod' ? 'bg-[#EFF3EA] font-semibold text-[#1F4D36]' : ''}"
              >
                <div class="w-7 h-7 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">
                  👩‍🏫
                </div>
                <div>
                  <p class="font-medium">{store.config.hodName || 'Head of Department'}</p>
                  <p class="text-[10px] text-gray-500">Head of Department (MCA)</p>
                </div>
              </button>

              <!-- COE / Admin -->
              <button
                onclick={() => store.switchRole('admin')}
                class="w-full text-left px-3 py-2 text-xs hover:bg-[#EFF3EA] flex items-center gap-2.5 transition {store.currentUser.role === 'admin' ? 'bg-[#EFF3EA] font-semibold text-[#1F4D36]' : ''}"
              >
                <div class="w-7 h-7 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center font-bold text-xs">
                  🏛️
                </div>
                <div>
                  <p class="font-medium">{store.config.adminName || 'COE / Admin'}</p>
                  <p class="text-[10px] text-gray-500">Academic Administration</p>
                </div>
              </button>

              <div class="border-t border-gray-100 mt-1 pt-1 px-3 py-1 flex items-center justify-between">
                <button
                  onclick={() => { store.resetToInitial(); showRoleDropdown = false; }}
                  class="text-[11px] text-red-600 hover:underline"
                >
                  Reset Demo State
                </button>
              </div>
            </div>
          {/if}
        </div>

        <!-- Configure Names Button -->
        <button
          onclick={() => store.showConfigModal = true}
          class="p-2 rounded-full text-emerald-100 hover:text-white hover:bg-[#285c42] transition"
          title="Configure HOD, Staff & Student Names"
        >
          <Sparkles class="w-4 h-4 text-[#E0B94F]" />
        </button>

        <!-- User Identity Mini Card -->
        <div class="hidden lg:flex items-center gap-2 pl-2 border-l border-emerald-700/60">
          <div class="w-8 h-8 rounded-full bg-[#E0B94F] text-[#1F4D36] font-bold text-xs flex items-center justify-center">
            {store.currentUser.name.charAt(0)}
          </div>
          <div class="text-left text-xs">
            <p class="font-semibold text-white leading-tight">{store.currentUser.name}</p>
            <p class="text-emerald-200 text-[10px]">{store.currentUser.identifier}</p>
          </div>
        </div>

        <!-- Logout Button -->
        <button
          onclick={() => store.logout()}
          class="text-xs text-emerald-200 hover:text-white hover:bg-[#285c42] p-2 rounded-lg border border-emerald-700/60 flex items-center gap-1 transition"
          title="Sign Out to Landing / Login Page"
        >
          <LogOut class="w-4 h-4" />
        </button>

      </div>
    </div>
  </div>
</header>
