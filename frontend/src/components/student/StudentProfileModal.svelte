<script lang="ts">
  import { store, cleanStudentName } from '../../store.svelte';
  import {
    User,
    Mail,
    Phone,
    X,
    CheckCircle2,
    ShieldCheck,
    GraduationCap,
    Camera,
    Upload,
    Trash2,
    Lock,
    Save,
    Building2,
    Check
  } from 'lucide-svelte';

  let name = $state('');
  let email = $state('');
  let phone = $state('');
  let avatar = $state('');
  let section = $state('MCA-A');
  let successMsg = $state('');
  let fileError = $state('');
  let fileInputRef: HTMLInputElement | null = $state(null);

  // Sync state whenever modal opens
  $effect(() => {
    if (store.showProfileModal) {
      name = cleanStudentName(store.currentUser.name || '');
      email = store.currentUser.email || '';
      phone = store.currentUser.phone || '';
      avatar = store.currentUser.avatar || '';
      section = store.currentUser.section || store.config.sectionName || 'MCA-A';
      successMsg = '';
      fileError = '';
    }
  });

  function handleImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    fileError = '';
    if (!input.files || !input.files[0]) return;

    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      fileError = 'Please upload a valid image file (JPG or PNG).';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      fileError = 'Image size must be less than 5MB.';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Compress & resize to 256x256 max square to fit comfortably in localStorage
        const canvas = document.createElement('canvas');
        const maxSize = 256;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          avatar = canvas.toDataURL('image/jpeg', 0.85);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  function handleRemovePhoto() {
    avatar = '';
    if (fileInputRef) fileInputRef.value = '';
  }

  function handleSave(e?: Event) {
    if (e) e.preventDefault();

    const sanitizedName = cleanStudentName(name);
    const cleanSec = section.trim() || 'MCA-A';

    store.updateStudentProfile({
      name: sanitizedName || cleanStudentName(store.currentUser.name),
      email: email.trim() || store.currentUser.email,
      phone: phone.trim(),
      avatar: avatar,
      section: cleanSec
    });

    successMsg = 'Profile saved successfully! Changes updated across your portal.';
    setTimeout(() => {
      successMsg = '';
      store.showProfileModal = false;
    }, 1200);
  }
</script>

{#if store.showProfileModal}
  <!-- Backdrop -->
  <div
    class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
    role="dialog"
    aria-modal="true"
  >
    <!-- Modal Card with Fixed Header and Scrollable Body -->
    <div class="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden transform transition-all animate-scale-up my-auto max-h-[92vh] flex flex-col">
      
      <!-- 1. Top Forest Green Banner (Always Visible & Never Scrolled Away) -->
      <div class="bg-gradient-to-r from-[#123022] via-[#1F4D36] to-[#2E7D32] px-6 py-4 text-white relative shrink-0">
        <button
          onclick={() => store.showProfileModal = false}
          class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
          title="Close profile modal"
        >
          <X class="w-4 h-4" />
        </button>

        <div class="flex items-center gap-2 text-[11px] font-bold text-[#E0B94F] uppercase tracking-wider mb-0.5">
          <GraduationCap class="w-4 h-4" />
          CampusFlow • Student Portal
        </div>
        <h2 class="text-xl sm:text-2xl font-black text-white tracking-tight">
          Student Profile
        </h2>
        <p class="text-xs text-emerald-100/90 mt-0.5">
          Official Student Information & Contact Details
        </p>
      </div>

      <!-- 2. Form Name Heading Bar (Directly Above the Form) -->
      <div class="bg-[#EFF3EA] px-6 py-2.5 border-b border-gray-200/80 flex items-center justify-between shrink-0">
        <span class="text-xs font-black uppercase tracking-wider text-[#1F4D36] flex items-center gap-1.5">
          <User class="w-4 h-4 text-[#4A7A32]" />
          Student Profile Form
        </span>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded bg-white text-gray-800 border border-gray-200">
          Section: <strong class="text-[#1F4D36]">{section || store.currentUser.section || 'MCA-A'}</strong>
        </span>
      </div>

      <!-- Scrollable Form Container -->
      <div class="flex-1 overflow-y-auto">

        <!-- Student Image Upload & Identity Header Strip -->
        <div class="bg-gray-50/70 p-5 border-b border-gray-200 flex flex-col sm:flex-row items-center gap-4">
          
          <!-- Profile Image Preview Container -->
          <div class="relative group shrink-0">
            <div class="w-20 h-20 rounded-2xl bg-[#1F4D36] text-[#E0B94F] font-black text-2xl flex items-center justify-center shadow-md overflow-hidden border-2 border-white ring-2 ring-[#4A7A32]/40">
              {#if avatar}
                <img src={avatar} alt="Student Profile Preview" class="w-full h-full object-cover" />
              {:else}
                {(name || store.currentUser.name || 'S').charAt(0).toUpperCase()}
              {/if}
            </div>
            
            <!-- Hidden File Input -->
            <input
              type="file"
              bind:this={fileInputRef}
              onchange={handleImageUpload}
              accept="image/png,image/jpeg,image/webp"
              class="hidden"
            />

            <!-- Quick camera overlay on avatar hover -->
            <button
              type="button"
              onclick={() => fileInputRef?.click()}
              class="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
              title="Upload new photo"
            >
              <Camera class="w-6 h-6 text-white drop-shadow" />
            </button>
          </div>

          <!-- Photo Actions & Basic Info -->
          <div class="flex-1 text-center sm:text-left min-w-0">
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
              <button
                type="button"
                onclick={() => fileInputRef?.click()}
                class="px-3 py-1.5 bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Upload class="w-3.5 h-3.5" />
                <span>{avatar ? 'Change Photo' : 'Add Student Image'}</span>
              </button>

              {#if avatar}
                <button
                  type="button"
                  onclick={handleRemovePhoto}
                  class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 flex items-center gap-1 transition cursor-pointer"
                  title="Remove photo"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              {/if}
            </div>

            <p class="text-[11px] text-gray-500">
              Supports JPG or PNG (Max 5MB). Photo appears on your gate pass.
            </p>

            {#if fileError}
              <p class="text-[11px] text-rose-600 font-bold mt-1">
                ⚠️ {fileError}
              </p>
            {/if}
          </div>
        </div>

        <!-- Form Body -->
        <form onsubmit={handleSave} class="p-6 space-y-4">
          
          {#if successMsg}
            <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2 animate-bounce-subtle">
              <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          {/if}

          <!-- 1. Student Full Name (Editable by Student - Strictly Clean Name Without Numbers) -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label for="prof-name" class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Student Full Name *
              </label>
              <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Editable by Student
              </span>
            </div>
            <div class="relative">
              <input
                id="prof-name"
                type="text"
                bind:value={name}
                placeholder="e.g. prakashraj A V"
                class="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition font-medium text-gray-900"
                required
              />
              <User class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
            <p class="text-[10px] text-gray-400 mt-1">
              Legal full name (Enter name only. Register number is assigned below separately).
            </p>
          </div>

          <!-- 2. Official Register Number (Admin-Controlled & Non-Editable) -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label for="prof-regno" class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Official Register Number
              </label>
              <span class="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Lock class="w-3 h-3 text-amber-600" />
                Admin Assigned • Locked
              </span>
            </div>
            <div class="relative">
              <input
                id="prof-regno"
                type="text"
                value={store.currentUser.identifier}
                readonly
                disabled
                class="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-100 text-gray-700 font-mono font-bold cursor-not-allowed select-all"
              />
              <ShieldCheck class="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
            </div>
            <p class="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
              <Lock class="w-3 h-3 text-gray-400 shrink-0" />
              <span>Assigned by College Admin & COE. This official identifier cannot be edited by students.</span>
            </p>
          </div>

          <!-- 3. Class Section (MCA-A or MCA-B Selection) -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label for="prof-sec" class="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                Class Section *
              </label>
              <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Editable by Student
              </span>
            </div>

            <!-- Quick Choice Toggle Buttons -->
            <div class="grid grid-cols-2 gap-2.5 mb-2">
              <button
                type="button"
                onclick={() => section = 'MCA-A'}
                class="py-2.5 px-3 rounded-xl border text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer {section === 'MCA-A' ? 'bg-[#1F4D36] text-white border-[#1F4D36] shadow-sm ring-2 ring-[#4A7A32]/30' : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-300'}"
              >
                <span>MCA - A</span>
                {#if section === 'MCA-A'}
                  <Check class="w-3.5 h-3.5 text-[#E0B94F]" />
                {/if}
              </button>

              <button
                type="button"
                onclick={() => section = 'MCA-B'}
                class="py-2.5 px-3 rounded-xl border text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer {section === 'MCA-B' ? 'bg-[#1F4D36] text-white border-[#1F4D36] shadow-sm ring-2 ring-[#4A7A32]/30' : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-300'}"
              >
                <span>MCA - B</span>
                {#if section === 'MCA-B'}
                  <Check class="w-3.5 h-3.5 text-[#E0B94F]" />
                {/if}
              </button>
            </div>

            <!-- Custom Input for Section with Building2 Icon -->
            <div class="relative">
              <input
                id="prof-sec"
                type="text"
                bind:value={section}
                placeholder="e.g. MCA-A or MCA-B"
                class="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition font-bold text-gray-900"
                required
              />
              <Building2 class="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
            </div>
            <p class="text-[10px] text-gray-400 mt-1">
              Select or type your enrolled section (e.g. MCA-A or MCA-B).
            </p>
          </div>

          <!-- 4. Email Address (Editable) -->
          <div>
            <label for="prof-email" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Official Email Address *
            </label>
            <div class="relative">
              <input
                id="prof-email"
                type="email"
                bind:value={email}
                placeholder="e.g. prakashraj.25cap@sonatech.ac.in"
                class="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition text-gray-900"
                required
              />
              <Mail class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
            <p class="text-[10px] text-gray-400 mt-1">
              Approval notifications and digital QR pass alerts are sent to this address.
            </p>
          </div>

          <!-- 5. Phone Number (Editable) -->
          <div>
            <label for="prof-phone" class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Mobile Phone Number *
            </label>
            <div class="relative">
              <input
                id="prof-phone"
                type="tel"
                bind:value={phone}
                placeholder="e.g. 6374670158"
                class="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white transition font-mono text-gray-900"
              />
              <Phone class="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            </div>
            <p class="text-[10px] text-gray-400 mt-1">
              Used for emergency approval alerts from Class Incharge & HOD.
            </p>
          </div>

          <!-- Academic Mentorship Strip -->
          <div class="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
            <p class="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Academic Mentorship</p>
            <div class="flex items-center justify-between text-gray-700">
              <span>Class Incharge:</span>
              <span class="font-bold text-[#1F4D36]">{store.config.inchargeName || 'Class Incharge'}</span>
            </div>
            <div class="flex items-center justify-between text-gray-700">
              <span>Head of Department:</span>
              <span class="font-bold text-[#1F4D36]">{store.config.hodName || 'Head of Department'}</span>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onclick={() => store.showProfileModal = false}
              class="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-bold transition cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="px-5 py-2.5 rounded-xl bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold shadow-md hover:shadow-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Save class="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </div>

        </form>

      </div>

    </div>
  </div>
{/if}
