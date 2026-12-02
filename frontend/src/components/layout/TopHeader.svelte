<script lang="ts">
  import { store } from '../../store.svelte';
  import { Bell, User, Edit3 } from 'lucide-svelte';

  let role = $derived(store.currentUser.role);

  // Time of day greeting
  let greeting = $derived.by(() => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good Morning', icon: '☀️' };
    if (hour < 17) return { text: 'Good Afternoon', icon: '🌤️' };
    return { text: 'Good Evening', icon: '🌙' };
  });

  let roleLabel = $derived.by(() => {
    if (role === 'student') return 'Student Portal';
    if (role === 'incharge') return 'Class Incharge Portal';
    if (role === 'hod') return 'Head of Department Portal';
    return 'COE & Administration Portal';
  });
</script>

<header class="h-20 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
  
  <!-- Left: Dynamic Big Greeting with Student Name (Made Prominent & Bold) -->
  <div class="flex items-center gap-3 min-w-0">
    <span class="text-3xl sm:text-4xl shrink-0 select-none drop-shadow-xs" aria-hidden="true">{greeting.icon}</span>
    <div class="min-w-0">
      <h1 class="text-lg sm:text-2xl font-black text-gray-900 leading-tight truncate tracking-tight">
        <span class="text-[#1F4D36]">{greeting.text}</span>, <span>{store.currentUser.name}</span>!
      </h1>
      <p class="text-xs text-gray-500 flex items-center gap-1.5 mt-1 truncate">
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 ring-2 ring-emerald-100"></span>
        <span class="font-semibold text-gray-700">{roleLabel}</span>
        <span>•</span>
        <span class="text-gray-400">{store.config.departmentName}</span>
      </p>
    </div>
  </div>

  <!-- Right: Notifications & User Name + Register Number (Clickable to Edit Profile for Student) -->
  <div class="flex items-center gap-3 shrink-0">
    
    <!-- Notification Bell -->
    <button
      onclick={() => store.showNotificationsDrawer = !store.showNotificationsDrawer}
      class="relative p-2.5 rounded-xl text-gray-600 hover:text-[#1F4D36] hover:bg-gray-100 transition cursor-pointer"
      title="Notifications & Decision Alerts"
    >
      <Bell class="w-5 h-5" />
      {#if store.unreadNotificationsCount > 0}
        <span class="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
          {store.unreadNotificationsCount}
        </span>
      {/if}
    </button>

    <!-- Student Avatar, Name and Register Number -->
    {#if role === 'student'}
      <button
        type="button"
        onclick={() => store.showProfileModal = true}
        class="flex items-center gap-2.5 pl-3 border-l border-gray-200 hover:bg-[#EFF3EA]/90 px-3 py-2 rounded-2xl transition cursor-pointer group text-right focus:outline-none focus:ring-2 focus:ring-[#1F4D36]/20"
        title="Click to view and edit your profile (Name, Email, Phone)"
      >
        <div class="text-right hidden sm:block">
          <p class="font-extrabold text-sm text-gray-900 leading-tight truncate max-w-[180px] group-hover:text-[#1F4D36] transition">
            {store.currentUser.name}
          </p>
          <span class="text-[11px] text-emerald-700 font-bold flex items-center justify-end gap-1 mt-0.5">
            <Edit3 class="w-3.5 h-3.5 text-[#4A7A32]" />
            Student Profile
          </span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#EFF3EA] text-[#1F4D36] font-extrabold text-sm flex items-center justify-center border border-[#4A7A32]/30 shadow-xs shrink-0 group-hover:bg-[#1F4D36] group-hover:text-[#E0B94F] transition overflow-hidden">
          {#if store.currentUser.avatar}
            <img src={store.currentUser.avatar} alt={store.currentUser.name} class="w-full h-full object-cover rounded-xl" />
          {:else}
            {(store.currentUser.name || 'S').charAt(0).toUpperCase()}
          {/if}
        </div>
      </button>
    {:else}
      <div class="flex items-center gap-2.5 pl-3 border-l border-gray-200">
        <div class="text-right hidden sm:block">
          <p class="font-extrabold text-xs text-gray-900 leading-tight truncate max-w-[160px]">
            {store.currentUser.name}
          </p>
          <p class="text-[11px] font-mono font-bold text-[#1F4D36] leading-tight mt-0.5">
            {store.currentUser.identifier}
          </p>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#EFF3EA] text-[#1F4D36] font-extrabold text-sm flex items-center justify-center border border-[#4A7A32]/30 shadow-xs shrink-0 overflow-hidden">
          {#if store.currentUser.avatar}
            <img src={store.currentUser.avatar} alt={store.currentUser.name} class="w-full h-full object-cover rounded-xl" />
          {:else}
            {(store.currentUser.name || 'U').charAt(0).toUpperCase()}
          {/if}
        </div>
      </div>
    {/if}

  </div>
</header>
