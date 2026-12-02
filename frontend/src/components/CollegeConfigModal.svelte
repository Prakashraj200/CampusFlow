<script lang="ts">
  import { store } from '../store.svelte';
  import { X, Save, Sliders, GraduationCap, UserCheck, ShieldCheck, CheckCircle2 } from 'lucide-svelte';

  let collegeName = $state(store.config.collegeName);
  let departmentName = $state(store.config.departmentName);
  let hodName = $state(store.config.hodName);
  let hodDesignation = $state(store.config.hodDesignation);
  let inchargeName = $state(store.config.inchargeName);
  let inchargeDesignation = $state(store.config.inchargeDesignation);
  let adminName = $state(store.config.adminName);
  let studentName = $state(store.config.studentName);
  let studentRegisterNo = $state(store.config.studentRegisterNo);
  let sectionName = $state(store.config.sectionName);

  let successMsg = $state('');

  function handleSave() {
    store.updateCollegeConfig({
      collegeName,
      departmentName,
      hodName,
      hodDesignation,
      inchargeName,
      inchargeDesignation,
      adminName,
      studentName,
      studentRegisterNo,
      sectionName
    });

    successMsg = 'Names & College Details successfully updated across all portals!';
    setTimeout(() => {
      successMsg = '';
      store.showConfigModal = false;
    }, 1200);
  }
</script>

{#if store.showConfigModal}
  <!-- Backdrop -->
  <button
    type="button"
    class="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity cursor-default"
    onclick={() => store.showConfigModal = false}
    aria-label="Close modal"
  ></button>

  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-100">
      
      <!-- Header -->
      <div class="px-6 py-4 bg-[#1F4D36] text-white flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-[#E0B94F] text-[#1F4D36] flex items-center justify-center">
            <Sliders class="w-4 h-4" />
          </div>
          <div>
            <h2 class="font-bold text-base">Configure College, HOD & Staff Names</h2>
            <p class="text-xs text-emerald-100">Set your exact real faculty and student credentials</p>
          </div>
        </div>
        <button
          onclick={() => store.showConfigModal = false}
          class="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-[#285c42]"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Scrollable Form Body -->
      <div class="p-6 overflow-y-auto space-y-5 text-gray-800">
        
        {#if successMsg}
          <div class="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-emerald-600" />
            {successMsg}
          </div>
        {/if}

        <p class="text-xs text-gray-600">
          No dummy data required. Enter your real HOD Name, Faculty / Incharge Name, and Student Name below, and the system will automatically synchronize across all dashboards, approval workflows, and printable passes.
        </p>

        <!-- Section 1: HOD Details -->
        <div class="p-4 bg-purple-50/60 rounded-xl border border-purple-200 space-y-3">
          <div class="flex items-center gap-2 text-purple-900 font-bold text-xs uppercase tracking-wider">
            <ShieldCheck class="w-4 h-4 text-purple-700" />
            Head of Department (HOD)
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label for="cfg-hod-name" class="block font-semibold text-gray-700 mb-1">HOD Full Name *</label>
              <input
                id="cfg-hod-name"
                type="text"
                bind:value={hodName}
                placeholder="Enter your HOD Name"
                class="w-full px-3 py-2 rounded-lg border border-purple-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium"
              />
            </div>
            <div>
              <label for="cfg-hod-desig" class="block font-semibold text-gray-700 mb-1">Designation</label>
              <input
                id="cfg-hod-desig"
                type="text"
                bind:value={hodDesignation}
                placeholder="Professor & Head, MCA"
                class="w-full px-3 py-2 rounded-lg border border-purple-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
              />
            </div>
          </div>
        </div>

        <!-- Section 2: Class Incharge / Staff Details -->
        <div class="p-4 bg-blue-50/60 rounded-xl border border-blue-200 space-y-3">
          <div class="flex items-center gap-2 text-blue-900 font-bold text-xs uppercase tracking-wider">
            <UserCheck class="w-4 h-4 text-blue-700" />
            Class Incharge / Staff Name
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label for="cfg-incharge-name" class="block font-semibold text-gray-700 mb-1">Staff / Incharge Name *</label>
              <input
                id="cfg-incharge-name"
                type="text"
                bind:value={inchargeName}
                placeholder="Enter your Staff Name"
                class="w-full px-3 py-2 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium"
              />
            </div>
            <div>
              <label for="cfg-incharge-desig" class="block font-semibold text-gray-700 mb-1">Designation</label>
              <input
                id="cfg-incharge-desig"
                type="text"
                bind:value={inchargeDesignation}
                placeholder="Assistant Professor & Class Incharge"
                class="w-full px-3 py-2 rounded-lg border border-blue-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white"
              />
            </div>
          </div>
        </div>

        <!-- Section 3: Student Details -->
        <div class="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-3">
          <div class="flex items-center gap-2 text-emerald-900 font-bold text-xs uppercase tracking-wider">
            <GraduationCap class="w-4 h-4 text-emerald-700" />
            Primary Student Identity
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label for="cfg-stud-name" class="block font-semibold text-gray-700 mb-1">Student Name *</label>
              <input
                id="cfg-stud-name"
                type="text"
                bind:value={studentName}
                placeholder="Enter your Student Name"
                class="w-full px-3 py-2 rounded-lg border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium"
              />
            </div>
            <div>
              <label for="cfg-stud-regno" class="block font-semibold text-gray-700 mb-1">Register Number *</label>
              <input
                id="cfg-stud-regno"
                type="text"
                bind:value={studentRegisterNo}
                placeholder="e.g. 24MCA042"
                class="w-full px-3 py-2 rounded-lg border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-mono font-bold"
              />
            </div>
            <div>
              <label for="cfg-stud-sec" class="block font-semibold text-gray-700 mb-1">Section</label>
              <input
                id="cfg-stud-sec"
                type="text"
                bind:value={sectionName}
                placeholder="MCA-A"
                class="w-full px-3 py-2 rounded-lg border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-[#4A7A32] bg-white font-medium"
              />
            </div>
          </div>
        </div>

        <!-- Section 4: Institution Details -->
        <div class="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3 text-xs">
          <span class="font-bold text-gray-700 uppercase tracking-wider block">College & Department</span>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="cfg-col-name" class="block font-semibold text-gray-700 mb-1">Institution Name</label>
              <input
                id="cfg-col-name"
                type="text"
                bind:value={collegeName}
                class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
              />
            </div>
            <div>
              <label for="cfg-dept-name" class="block font-semibold text-gray-700 mb-1">Department</label>
              <input
                id="cfg-dept-name"
                type="text"
                bind:value={departmentName}
                class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
              />
            </div>
          </div>
        </div>

      </div>

      <!-- Footer Buttons -->
      <div class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
        <button
          onclick={() => store.showConfigModal = false}
          class="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
        >
          Cancel
        </button>

        <button
          onclick={handleSave}
          class="px-5 py-2.5 bg-[#4A7A32] hover:bg-[#3d6628] text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition"
        >
          <Save class="w-4 h-4 text-[#E0B94F]" />
          Save & Apply Everywhere
        </button>
      </div>

    </div>
  </div>
{/if}
