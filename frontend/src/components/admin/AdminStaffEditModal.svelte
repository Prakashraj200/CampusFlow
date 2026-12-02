<script lang="ts">
  import { store } from '../../store.svelte';
  import type { User } from '../../types';
  import {
    X,
    UserCheck,
    Mail,
    Phone,
    Briefcase,
    Building2,
    Lock,
    Save,
    Check,
    AlertCircle,
    Eye,
    EyeOff,
    Send
  } from 'lucide-svelte';
  import confetti from 'canvas-confetti';

  let { staff, onclose }: { staff: User; onclose: () => void } = $props();

  let name = $state('');
  let email = $state('');
  let phone = $state('');
  let designation = $state('');
  let section = $state('MCA-A');
  let password = $state('Staff@123');
  let showPassword = $state(false);
  let officeLocation = $state('');

  // Department office location for HOD
  let currentDept = $derived(
    store.departments.find(d => d.code === (staff.department.includes('MCA') ? 'MCA' : (staff.department.split(' ')[0] || 'MCA'))) ||
    store.departments.find(d => d.name === staff.department)
  );

  $effect(() => {
    if (staff) {
      name = staff.name || '';
      email = staff.email || '';
      phone = staff.phone || '';
      designation = staff.designation || (staff.role === 'hod' ? 'Professor & Head' : 'Assistant Professor');
      section = staff.section || 'MCA-A';
      password = staff.password || 'Staff@123';
      officeLocation = currentDept?.officeLocation || '';
    }
  });

  let errorMessage = $state('');
  let successMessage = $state('');
  let isSaving = $state(false);

  function handleSave(e: Event) {
    e.preventDefault();
    errorMessage = '';
    successMessage = '';

    if (!email.trim()) {
      errorMessage = 'Email address cannot be empty.';
      return;
    }

    isSaving = true;

    const res = store.updateStaffMember({
      id: staff.id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      designation: designation.trim(),
      section: staff.role === 'hod' ? 'All' : section.trim(),
      password: password.trim() || 'Staff@123',
      officeLocation: officeLocation.trim()
    });

    isSaving = false;

    if (res.success) {
      successMessage = 'Profile updated and saved successfully!';
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      setTimeout(() => {
        onclose();
      }, 1200);
    } else {
      errorMessage = res.message;
    }
  }
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
  <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
    
    <!-- Modal Header -->
    <div class="p-6 bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] text-white flex items-center justify-between relative shrink-0">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#E0B94F] shadow-inner shrink-0">
          <UserCheck class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-base font-black tracking-tight text-white">Edit Faculty Details</h2>
            <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E0B94F] text-[#1F4D36]">
              {staff.identifier}
            </span>
          </div>
          <p class="text-xs text-emerald-100/90 mt-0.5">
            Update official Phone Number, Email Address, and credentials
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

    <!-- Modal Body Form -->
    <div class="p-6 overflow-y-auto space-y-4">

      {#if errorMessage}
        <div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle class="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      {/if}

      {#if successMessage}
        <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <Check class="w-4 h-4 text-emerald-600 shrink-0 stroke-[3]" />
          <span>{successMessage}</span>
        </div>
      {/if}

      <form onsubmit={handleSave} class="space-y-4 text-xs">
        
        <!-- Faculty Full Name -->
        <div>
          <label for="edit-name" class="block font-bold text-gray-700 uppercase tracking-wider mb-1">
            Faculty Full Name *
          </label>
          <input
            id="edit-name"
            type="text"
            bind:value={name}
            class="w-full px-3.5 py-2 rounded-xl border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
            required
          />
        </div>

        <!-- Phone Number & Email ID Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          
          <!-- Official Email ID -->
          <div>
            <label for="edit-email" class="block font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Mail class="w-3.5 h-3.5 text-[#1F4D36]" />
              Official Email ID *
            </label>
            <input
              id="edit-email"
              type="email"
              bind:value={email}
              class="w-full px-3.5 py-2 rounded-xl border border-gray-300 font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
              required
            />
            <span class="text-[10px] text-gray-400 mt-0.5 block">Used for official invitations & sign in</span>
          </div>

          <!-- Phone Number -->
          <div>
            <label for="edit-phone" class="block font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Phone class="w-3.5 h-3.5 text-[#1F4D36]" />
              Mobile / Phone Number *
            </label>
            <input
              id="edit-phone"
              type="tel"
              bind:value={phone}
              placeholder="e.g. 98421 22334"
              class="w-full px-3.5 py-2 rounded-xl border border-gray-300 font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
            />
            <span class="text-[10px] text-gray-400 mt-0.5 block">Receives SMS login credentials</span>
          </div>

        </div>

        <!-- Designation & Section -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label for="edit-desig" class="block font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Briefcase class="w-3.5 h-3.5 text-gray-500" />
              Academic Designation
            </label>
            <input
              id="edit-desig"
              type="text"
              bind:value={designation}
              class="w-full px-3.5 py-2 rounded-xl border border-gray-300 font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
            />
          </div>

          {#if staff.role === 'incharge'}
            <div>
              <label for="edit-section" class="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Assigned Section
              </label>
              <input
                id="edit-section"
                type="text"
                bind:value={section}
                placeholder="e.g. MCA-A, MCA-B"
                class="w-full px-3.5 py-2 rounded-xl border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
              />
            </div>
          {:else}
            <div>
              <label for="edit-office" class="block font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Building2 class="w-3.5 h-3.5 text-gray-500" />
                Office / Cabin Location
              </label>
              <input
                id="edit-office"
                type="text"
                bind:value={officeLocation}
                placeholder="e.g. MCA Block - Room 204"
                class="w-full px-3.5 py-2 rounded-xl border border-gray-300 font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
              />
            </div>
          {/if}
        </div>

        <!-- Password Setting -->
        <div class="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5">
          <div class="flex items-center justify-between">
            <label for="edit-pwd" class="font-bold text-gray-700 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Lock class="w-3.5 h-3.5 text-[#1F4D36]" />
              Portal Password
            </label>
            <span class="text-[10px] text-gray-400">Can be reset by admin</span>
          </div>

          <div class="relative">
            <input
              id="edit-pwd"
              type={showPassword ? 'text' : 'password'}
              bind:value={password}
              class="w-full pl-3 pr-8 py-2 rounded-xl border border-gray-300 bg-white font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A7A32]"
            />
            <button
              type="button"
              onclick={() => showPassword = !showPassword}
              class="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              {#if showPassword}
                <EyeOff class="w-3.5 h-3.5" />
              {:else}
                <Eye class="w-3.5 h-3.5" />
              {/if}
            </button>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            onclick={onclose}
            class="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            class="px-5 py-2 rounded-xl bg-[#1F4D36] hover:bg-[#163827] text-white font-bold flex items-center gap-1.5 shadow-md transition cursor-pointer disabled:opacity-50"
          >
            {#if isSaving}
              <div class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Saving...</span>
            {:else}
              <Save class="w-3.5 h-3.5 text-[#E0B94F]" />
              <span>Save Changes</span>
            {/if}
          </button>
        </div>

      </form>

    </div>

  </div>
</div>
