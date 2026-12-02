<script lang="ts">
  import { store } from '../store.svelte';
  import { KeyRound, Lock, CheckCircle2, AlertCircle } from 'lucide-svelte';

  let newPassword = $state('');
  let confirmPassword = $state('');
  let error = $state('');
  let success = $state(false);

  function handleSubmit() {
    error = '';
    if (newPassword.length < 6) {
      error = 'Password must be at least 6 characters long.';
      return;
    }
    if (newPassword !== confirmPassword) {
      error = 'Passwords do not match.';
      return;
    }

    store.changePassword(newPassword);
    success = true;
    setTimeout(() => {
      newPassword = '';
      confirmPassword = '';
      success = false;
      store.showPasswordChangeModal = false;
    }, 900);
  }
</script>

{#if store.showPasswordChangeModal && store.currentUser?.role !== 'student'}
  <div class="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100 space-y-4">
      
      <div class="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
        <KeyRound class="w-6 h-6" />
      </div>

      <div class="text-center">
        <h2 class="text-lg font-bold text-gray-900">Mandatory First-Login Password Change</h2>
        <p class="text-xs text-gray-500 mt-1">
          Welcome <strong class="text-[#1F4D36]">{store.currentUser.name}</strong> ({store.currentUser.identifier}).
          As per institutional policy, please update your temporary system password before proceeding.
        </p>
      </div>

      {#if error}
        <div class="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-1.5">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      {/if}

      {#if success}
        <div class="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-lg flex items-center gap-1.5">
          <CheckCircle2 class="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Password updated & saved! Entering CampusFlow...</span>
        </div>
      {/if}

      <div class="space-y-3">
        <div>
          <label for="new-pw-input" class="block text-xs font-bold text-gray-700 uppercase mb-1">New Password</label>
          <div class="relative">
            <input
              id="new-pw-input"
              type="password"
              bind:value={newPassword}
              placeholder="••••••••"
              class="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
            />
            <Lock class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>
        </div>

        <div>
          <label for="confirm-pw-input" class="block text-xs font-bold text-gray-700 uppercase mb-1">Confirm New Password</label>
          <div class="relative">
            <input
              id="confirm-pw-input"
              type="password"
              bind:value={confirmPassword}
              placeholder="••••••••"
              class="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
            />
            <Lock class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          </div>
        </div>
      </div>

      <div class="pt-2">
        <button
          onclick={handleSubmit}
          class="w-full py-2.5 bg-[#4A7A32] hover:bg-[#3d6628] text-white font-bold text-xs rounded-xl shadow-md transition"
        >
          Update Password & Enter CampusFlow
        </button>
      </div>

    </div>
  </div>
{/if}
