<script lang="ts">
  import { store } from './store.svelte';
  
  // Public Pages
  import LandingPage from './components/landing/LandingPage.svelte';
  import LoginView from './components/auth/LoginView.svelte';

  // Portal Layout Components
  import Sidebar from './components/layout/Sidebar.svelte';
  import TopHeader from './components/layout/TopHeader.svelte';

  // Modals & Drawers
  import NotificationsDrawer from './components/NotificationsDrawer.svelte';
  import PasswordChangeModal from './components/PasswordChangeModal.svelte';
  import CollegeConfigModal from './components/CollegeConfigModal.svelte';
  import PassVerifierView from './components/PassVerifierView.svelte';

  // Student Views & Modals
  import StudentDashboard from './components/student/StudentDashboard.svelte';
  import ApplyODModal from './components/student/ApplyODModal.svelte';
  import ApplyLeaveModal from './components/student/ApplyLeaveModal.svelte';
  import ApprovedODPassModal from './components/student/ApprovedODPassModal.svelte';
  import StudentProfileModal from './components/student/StudentProfileModal.svelte';

  // Staff Views
  import StaffDashboard from './components/staff/StaffDashboard.svelte';
  import AttendanceMarker from './components/staff/AttendanceMarker.svelte';
  import DepartmentTrends from './components/staff/DepartmentTrends.svelte';

  // Admin Views
  import AdminDashboard from './components/admin/AdminDashboard.svelte';

  $effect(() => {
    if (typeof window === 'undefined') return;

    // Initial hash sync
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('login') || (!store.isLoggedIn && hash !== 'landing')) {
      store.activePage = 'login';
      store.isLoggedIn = false;
      if (hash === 'login-incharge') store.activeLoginRole = 'incharge';
      else if (hash === 'login-hod') store.activeLoginRole = 'hod';
      else if (hash === 'login-student') store.activeLoginRole = 'student';
      else if (hash === 'login-admin') store.activeLoginRole = 'admin';
      
      const expectedHash = `#${hash.startsWith('login') ? hash : 'login'}`;
      if (window.location.hash !== expectedHash) {
        window.history.replaceState({ page: 'login' }, '', expectedHash);
      }
    } else if (hash === 'landing') {
      store.activePage = 'landing';
    } else if (store.isLoggedIn) {
      store.activePage = 'portal';
      // Ensure #login is placed in history behind #portal so Chrome back button is ALWAYS enabled!
      window.history.replaceState({ page: 'login' }, '', '#login');
      window.history.pushState({ page: 'portal' }, '', '#portal');
    }

    // Chrome browser Back Arrow handler
    const handleBrowserBack = () => {
      const currentHash = window.location.hash.replace('#', '');
      
      // If user was in portal and clicks Chrome back button -> navigate back to Login page
      if (store.activePage === 'portal' || currentHash.startsWith('login') || !currentHash) {
        if (currentHash === 'login-incharge') store.activeLoginRole = 'incharge';
        else if (currentHash === 'login-hod') store.activeLoginRole = 'hod';
        else if (currentHash === 'login-student') store.activeLoginRole = 'student';
        else if (currentHash === 'login-admin') store.activeLoginRole = 'admin';
        store.logout();
        return;
      }

      if (currentHash === 'landing') {
        store.activePage = 'landing';
      }
    };

    window.addEventListener('popstate', handleBrowserBack);
    window.addEventListener('hashchange', handleBrowserBack);
    return () => {
      window.removeEventListener('popstate', handleBrowserBack);
      window.removeEventListener('hashchange', handleBrowserBack);
    };
  });
</script>

{#if store.activePage === 'landing'}
  <!-- 1. Index / Landing Page -->
  <LandingPage />

{:else if store.activePage === 'login'}
  <!-- 2. Single Unified Login with One-Side Animated Showcase -->
  <LoginView />

{:else}
  <!-- 3. Authenticated College Portal with Left Sidebar + Top Header -->
  <div class="min-h-screen bg-[#f7faf7] text-gray-900 flex font-sans antialiased">
    
    <!-- Left Navigation Sidebar (Dedicated menus for Student, Staff & Admin) -->
    <Sidebar />

    <!-- Right Content Area -->
    <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
      
      <!-- Top Header Bar with Breadcrumbs & Notifications -->
      <TopHeader />

      <!-- Main Ordered Content Body -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        
        <!-- Role Content Routing -->
        {#if store.activeTab === 'verify-pass'}
          <PassVerifierView />
        {:else if store.currentUser.role === 'student'}
          <StudentDashboard />
        {:else if store.currentUser.role === 'incharge' || store.currentUser.role === 'hod'}
          {#if store.activeTab === 'attendance'}
            <AttendanceMarker />
          {:else if store.activeTab === 'reports'}
            <DepartmentTrends />
          {:else}
            <StaffDashboard />
          {/if}
        {:else if store.currentUser.role === 'admin'}
          <AdminDashboard />
        {/if}

      </main>

      <!-- Institutional Footer -->
      <footer class="bg-white border-t border-gray-200 py-4 px-6 text-center text-xs text-gray-500">
        <div class="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
          <span>CampusFlow • {store.config.collegeName}</span>
          <span class="text-[11px] text-[#4A7A32] font-semibold">
            {store.config.departmentName} • MCA AI/ML Mini Project
          </span>
        </div>
      </footer>

    </div>

    <!-- Global Modals & Drawers -->
    <NotificationsDrawer />
    <ApplyODModal />
    <ApplyLeaveModal />
    <ApprovedODPassModal />
    <PasswordChangeModal />
    <StudentProfileModal />

  </div>
{/if}

<!-- Configuration Modal for Setting Real Staff, HOD & Student Names -->
<CollegeConfigModal />

<!-- Security Gate / QR Pass Verifier Modal -->
{#if store.showVerifyPassModal}
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs">
    <PassVerifierView isModal={true} onclose={() => store.showVerifyPassModal = false} />
  </div>
{/if}
