<script lang="ts">
  import { store } from '../store.svelte';
  import { X, CheckCheck, Bell, Info, CheckCircle2, AlertTriangle, AlertCircle, FileText } from 'lucide-svelte';

  function handleSelectRequest(reqId?: string) {
    if (!reqId) return;
    const req = store.requests.find(r => r.id === reqId);
    if (req) {
      if (req.status === 'approved' && req.type === 'OD') {
        store.selectedRequestForPass = req;
      } else if (store.currentUser.role === 'incharge' || store.currentUser.role === 'hod') {
        store.selectedRequestForReview = req;
      }
      store.showNotificationsDrawer = false;
    }
  }
</script>

{#if store.showNotificationsDrawer}
  <!-- Overlay Backdrop -->
  <button
    type="button"
    class="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={() => store.showNotificationsDrawer = false}
    aria-label="Close notification drawer"
  ></button>

  <!-- Slide-over Drawer -->
  <aside class="fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl z-50 flex flex-col transform transition-transform border-l border-gray-200">
    <!-- Header -->
    <div class="p-4 bg-[#1F4D36] text-white flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Bell class="w-5 h-5 text-[#E0B94F]" />
        <h2 class="font-bold text-base">Notifications & Decision Alerts</h2>
      </div>
      <div class="flex items-center gap-2">
        {#if store.unreadNotificationsCount > 0}
          <button
            onclick={() => store.markAllNotificationsRead()}
            class="text-xs text-emerald-200 hover:text-white flex items-center gap-1 bg-[#285c42] px-2 py-1 rounded"
          >
            <CheckCheck class="w-3.5 h-3.5" />
            Mark all read
          </button>
        {/if}
        <button
          onclick={() => store.showNotificationsDrawer = false}
          class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42]"
        >
          <X class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Notifications List -->
    <div class="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8faf8]">
      {#if store.myNotifications.length === 0}
        <div class="text-center py-12 text-gray-400">
          <Bell class="w-10 h-10 mx-auto text-gray-300 mb-2 stroke-1" />
          <p class="text-sm">No notifications right now.</p>
          <p class="text-xs text-gray-400 mt-1">Status changes and decision messages will appear here.</p>
        </div>
      {:else}
        {#each store.myNotifications as notif}
          <button
            type="button"
            onclick={() => { store.markNotificationRead(notif.id); handleSelectRequest(notif.requestId); }}
            class="w-full text-left p-3.5 rounded-xl border transition cursor-pointer {notif.read ? 'bg-white border-gray-200 opacity-80' : 'bg-[#EFF3EA] border-[#4A7A32]/30 shadow-xs ring-1 ring-[#4A7A32]/20'}"
          >
            <div class="flex items-start gap-3">
              <div class="mt-0.5 shrink-0">
                {#if notif.type === 'success'}
                  <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 class="w-4 h-4" />
                  </div>
                {:else if notif.type === 'warning'}
                  <div class="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                    <AlertTriangle class="w-4 h-4" />
                  </div>
                {:else if notif.type === 'error'}
                  <div class="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
                    <AlertCircle class="w-4 h-4" />
                  </div>
                {:else}
                  <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Info class="w-4 h-4" />
                  </div>
                {/if}
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-xs font-bold text-gray-900 truncate">{notif.title}</h3>
                  <span class="text-[10px] text-gray-400 shrink-0">{notif.timestamp}</span>
                </div>
                <p class="text-xs text-gray-700 mt-1 leading-relaxed">
                  {notif.message}
                </p>
                {#if notif.requestId}
                  <div class="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#4A7A32]">
                    <FileText class="w-3.5 h-3.5" />
                    <span>Click to view pass / details</span>
                  </div>
                {/if}
              </div>
            </div>
          </button>
        {/each}
      {/if}
    </div>

    <!-- Drawer Footer -->
    <div class="p-3 bg-white border-t border-gray-200 text-center text-xs text-gray-500">
      CampusFlow Notification Engine • Sona MCA
    </div>
  </aside>
{/if}
