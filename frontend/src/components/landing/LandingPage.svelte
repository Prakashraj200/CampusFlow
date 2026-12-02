<script lang="ts">
  import { store } from '../../store.svelte';
  import {
    GraduationCap,
    ArrowRight,
    Sparkles,
    ShieldCheck,
    CheckCircle2,
    Calendar,
    Users,
    Activity,
    FileText,
    Award,
    Building2,
    LogIn,
    ChevronRight,
    Sliders,
    ScanLine
  } from 'lucide-svelte';

  function goToRoleLogin(role: 'student' | 'incharge' | 'hod' | 'admin', roleIdentifier?: string) {
    store.goToLogin(role);
    if (roleIdentifier) {
      store.unifiedLogin(roleIdentifier, undefined, role);
    }
  }

  function goToLogin(roleIdentifier?: string) {
    store.goToLogin('student');
    if (roleIdentifier) {
      store.unifiedLogin(roleIdentifier);
    }
  }
</script>

<div class="min-h-screen bg-[#f7faf7] text-gray-900 flex flex-col font-sans">
  
  <!-- Top Navigation Bar -->
  <header class="bg-[#1F4D36] text-white sticky top-0 z-40 shadow-md border-b-2 border-[#E0B94F]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      
      <!-- Brand -->
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-[#EFF3EA] text-[#1F4D36] flex items-center justify-center font-bold text-lg shadow-inner">
          <GraduationCap class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="font-extrabold text-lg tracking-wide text-white">CampusFlow</span>
            <span class="text-xs bg-[#E0B94F] text-[#1F4D36] px-2 py-0.5 rounded font-bold uppercase">
              Sona MCA
            </span>
          </div>
          <p class="text-[11px] text-emerald-100 hidden sm:block">
            {store.config.collegeName} • Autonomous Institution
          </p>
        </div>
      </div>

      <!-- Nav Links -->
      <nav class="hidden md:flex items-center space-x-6 text-xs font-semibold text-emerald-100">
        <a href="#workflow" class="hover:text-white transition">Approval Workflow</a>
        <a href="#features" class="hover:text-white transition">AI Features</a>
        <a href="#roles" class="hover:text-white transition">Dedicated Logins</a>
      </nav>

      <!-- Right Action Buttons -->
      <div class="flex items-center gap-2 sm:gap-3">
        <button
          onclick={() => store.showConfigModal = true}
          class="text-xs text-emerald-200 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-700/60 hover:bg-[#285c42] transition"
          title="Configure real faculty and student names"
        >
          <Sliders class="w-3.5 h-3.5 text-[#E0B94F]" />
          <span class="hidden sm:inline">Set Names</span>
        </button>

        <!-- Separate Direct Login Buttons -->
        <button
          onclick={() => goToRoleLogin('incharge')}
          class="hidden lg:flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition"
          title="Direct Class Incharge Login"
        >
          <span>👨‍🏫 Incharge</span>
        </button>

        <button
          onclick={() => goToRoleLogin('hod')}
          class="hidden lg:flex items-center gap-1 px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl shadow transition"
          title="Direct HOD Login"
        >
          <span>👩‍🏫 HOD</span>
        </button>

        <button
          onclick={() => goToRoleLogin('student')}
          class="px-3.5 py-1.5 bg-[#E0B94F] hover:bg-amber-400 text-[#1F4D36] font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition"
        >
          <LogIn class="w-4 h-4" />
          <span>Login</span>
        </button>
      </div>

    </div>
  </header>

  <!-- Hero Section -->
  <section class="relative bg-gradient-to-b from-[#1F4D36] via-[#23553c] to-[#1F4D36] text-white py-16 lg:py-24 overflow-hidden">
    <!-- Subtle glowing background shapes -->
    <div class="absolute -top-32 -left-32 w-96 h-96 bg-[#4A7A32]/30 rounded-full blur-3xl"></div>
    <div class="absolute -bottom-32 -right-32 w-96 h-96 bg-[#E0B94F]/20 rounded-full blur-3xl"></div>

    <div class="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
      
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-[#E0B94F]">
        <Sparkles class="w-3.5 h-3.5" />
        MCA AI/ML Mini Project • October 2026
      </div>

      <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
        College On-Duty (OD), Leave & Attendance Approval System
      </h1>

      <p class="text-sm sm:text-lg text-emerald-100 max-w-3xl mx-auto leading-relaxed">
        Eliminate manual paperwork and long approval queues. CampusFlow brings the complete On-Duty and Leave approval workflow online with AI-assisted document parsing, Class Incharge & HOD digital signatures, and automated ERP attendance synchronization.
      </p>

      <!-- CTA Buttons: Direct Logins for Roles -->
      <div class="flex flex-wrap items-center justify-center gap-3 pt-4">
        <!-- Incharge Direct Login -->
        <button
          onclick={() => goToRoleLogin('incharge')}
          class="px-5 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-lg hover:shadow-xl flex items-center gap-2 transition duration-200 cursor-pointer"
        >
          <span>👨‍🏫 Class Incharge Login</span>
          <ArrowRight class="w-4 h-4" />
        </button>

        <!-- HOD Direct Login -->
        <button
          onclick={() => goToRoleLogin('hod')}
          class="px-5 py-3.5 bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-sm rounded-xl shadow-lg hover:shadow-xl flex items-center gap-2 transition duration-200 cursor-pointer"
        >
          <span>👩‍🏫 HOD Login</span>
          <ArrowRight class="w-4 h-4" />
        </button>

        <!-- Student Direct Login -->
        <button
          onclick={() => goToRoleLogin('student')}
          class="px-5 py-3.5 bg-[#E0B94F] hover:bg-amber-400 text-[#1F4D36] font-extrabold text-sm rounded-xl shadow-lg hover:shadow-xl flex items-center gap-2 transition duration-200 cursor-pointer"
        >
          <span>🎓 Student Login</span>
          <ArrowRight class="w-4 h-4" />
        </button>

        <!-- Verify QR Pass Button -->
        <button
          onclick={() => store.showVerifyPassModal = true}
          class="px-5 py-3.5 bg-emerald-950/60 hover:bg-emerald-950/80 backdrop-blur-md text-emerald-100 font-bold text-sm rounded-xl border border-emerald-400/30 flex items-center gap-2 transition duration-200 cursor-pointer"
        >
          <ScanLine class="w-4 h-4 text-[#E0B94F]" />
          <span>Verify QR Pass</span>
        </button>
      </div>

      <!-- Quick stats bar -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10 max-w-3xl mx-auto text-left">
        <div class="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15">
          <p class="text-2xl font-black text-[#E0B94F]">100%</p>
          <p class="text-xs text-emerald-200">Paperless Approval</p>
        </div>
        <div class="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15">
          <p class="text-2xl font-black text-[#E0B94F]">3-Stage</p>
          <p class="text-xs text-emerald-200">Student ➔ Staff ➔ HOD</p>
        </div>
        <div class="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15">
          <p class="text-2xl font-black text-[#E0B94F]">OCR AI</p>
          <p class="text-xs text-emerald-200">Letter Auto-Fill</p>
        </div>
        <div class="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15">
          <p class="text-2xl font-black text-[#E0B94F]">&gt;75%</p>
          <p class="text-xs text-emerald-200">Cutoff Risk Predictor</p>
        </div>
      </div>

    </div>
  </section>

  <!-- Interactive Workflow Section -->
  <section id="workflow" class="py-16 bg-white border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="text-xs font-bold text-[#4A7A32] uppercase tracking-wider bg-[#EFF3EA] px-3 py-1 rounded-full">
          Transparent Approval Flow
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
          How CampusFlow Works
        </h2>
        <p class="text-xs sm:text-sm text-gray-500 mt-1">
          From paperless application submission to official printable pass issuance
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <!-- Step 1 -->
        <div class="bg-[#EFF3EA]/60 p-5 rounded-2xl border border-[#4A7A32]/20 space-y-3 relative">
          <div class="w-10 h-10 rounded-xl bg-[#1F4D36] text-[#E0B94F] flex items-center justify-center font-black text-sm shadow">
            1
          </div>
          <h3 class="font-bold text-sm text-gray-900">Student Applies Online</h3>
          <p class="text-xs text-gray-600 leading-relaxed">
            Upload interview call letter or conference invite PDF. AI OCR auto-fills event details and checks semester attendance impact.
          </p>
          <span class="text-[10px] font-bold text-[#4A7A32] block">AI Document Scanner</span>
        </div>

        <!-- Step 2 -->
        <div class="bg-[#EFF3EA]/60 p-5 rounded-2xl border border-[#4A7A32]/20 space-y-3 relative">
          <div class="w-10 h-10 rounded-xl bg-[#4A7A32] text-white flex items-center justify-center font-black text-sm shadow">
            2
          </div>
          <h3 class="font-bold text-sm text-gray-900">Class Incharge Audit</h3>
          <p class="text-xs text-gray-600 leading-relaxed">
            {store.config.inchargeName} reviews request, inspects AI anomaly flags (weekend extension patterns, shortage risks), and forwards.
          </p>
          <span class="text-[10px] font-bold text-[#4A7A32] block">Section Level Clearance</span>
        </div>

        <!-- Step 3 -->
        <div class="bg-[#EFF3EA]/60 p-5 rounded-2xl border border-[#4A7A32]/20 space-y-3 relative">
          <div class="w-10 h-10 rounded-xl bg-[#1F4D36] text-[#E0B94F] flex items-center justify-center font-black text-sm shadow">
            3
          </div>
          <h3 class="font-bold text-sm text-gray-900">HOD Final Sanction</h3>
          <p class="text-xs text-gray-600 leading-relaxed">
            HOD {store.config.hodName} digitally approves. Student immediately receives real-time notification: <em>"Your OD application has been approved. You are permitted to attend."</em>
          </p>
          <span class="text-[10px] font-bold text-[#4A7A32] block">Sanction Decision</span>
        </div>

        <!-- Step 4 -->
        <div class="bg-[#EFF3EA]/60 p-5 rounded-2xl border border-[#4A7A32]/20 space-y-3 relative">
          <div class="w-10 h-10 rounded-xl bg-[#E0B94F] text-[#1F4D36] flex items-center justify-center font-black text-sm shadow">
            4
          </div>
          <h3 class="font-bold text-sm text-gray-900">ERP Sync & Official Pass</h3>
          <p class="text-xs text-gray-600 leading-relaxed">
            Attendance register marks approved days as OD. Access your scannable QR pass with verification seal and cryptographic token.
          </p>
          <span class="text-[10px] font-bold text-[#4A7A32] block">Scannable QR Gate Pass</span>
        </div>

      </div>

    </div>
  </section>

  <!-- 4 Distinct Role Portals Section -->
  <section id="roles" class="py-16 bg-[#f7faf7] border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="text-xs font-bold text-[#4A7A32] uppercase tracking-wider bg-white px-3 py-1 rounded-full border border-gray-200">
          Role-Based Access Control
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
          Dedicated Logins for Every Role
        </h2>
        <p class="text-xs sm:text-sm text-gray-500 mt-1">
          Separate portals for Students, Class Incharges, Department HODs, and COE Administrators
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <!-- Role 1: Student -->
        <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-200 flex flex-col justify-between space-y-4 hover:border-[#4A7A32] transition">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="w-11 h-11 rounded-xl bg-emerald-100 text-[#1F4D36] flex items-center justify-center font-bold text-lg">
                🎓
              </div>
              <span class="text-[10px] font-bold bg-emerald-50 text-[#1F4D36] border border-emerald-200 px-2 py-0.5 rounded-full">
                Self-Service
              </span>
            </div>
            <div>
              <h3 class="text-base font-bold text-gray-900">Student Portal</h3>
              <p class="text-[11px] text-gray-500 font-mono mt-0.5">Reg No: {store.config.studentRegisterNo}</p>
            </div>
            <p class="text-xs text-gray-500 leading-relaxed">
              Apply for OD or Leave, upload event permission letters, track 2-stage approvals live, and download sanctioned passes.
            </p>
            <ul class="text-[11px] text-gray-600 space-y-1 list-disc list-inside">
              <li>AI OCR letter auto-fill</li>
              <li>Attendance % forecast</li>
              <li>Official digital pass download</li>
            </ul>
          </div>
          <button
            onclick={() => goToRoleLogin('student', store.config.studentRegisterNo)}
            class="w-full py-2 bg-[#EFF3EA] hover:bg-emerald-100 text-[#1F4D36] text-xs font-bold rounded-xl border border-[#4A7A32]/30 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            Launch Student Login
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Role 2: Class Incharge (Separate) -->
        <div class="bg-white p-5 rounded-2xl shadow-xs border border-blue-200 flex flex-col justify-between space-y-4 hover:border-blue-500 transition ring-1 ring-blue-50">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="w-11 h-11 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-lg">
                👨‍🏫
              </div>
              <span class="text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-full">
                Tier 1 Clearance
              </span>
            </div>
            <div>
              <h3 class="text-base font-bold text-gray-900">Class Incharge</h3>
              <p class="text-[11px] text-gray-500 font-mono mt-0.5">{store.config.inchargeName}</p>
            </div>
            <p class="text-xs text-gray-500 leading-relaxed">
              Verify section attendance %, audit student invitation letters, mark period-wise attendance, and endorse eligible requests to HOD.
            </p>
            <ul class="text-[11px] text-gray-600 space-y-1 list-disc list-inside">
              <li>Section MCA-A / MCA-B audit</li>
              <li>Period-wise ERP attendance</li>
              <li>Proof screening & remarks</li>
            </ul>
          </div>
          <button
            onclick={() => goToRoleLogin('incharge', 'STAFF-MCA-01')}
            class="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold rounded-xl border border-blue-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            Launch Incharge Login
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Role 3: HOD (Separate) -->
        <div class="bg-white p-5 rounded-2xl shadow-xs border border-purple-200 flex flex-col justify-between space-y-4 hover:border-purple-500 transition ring-1 ring-purple-50">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="w-11 h-11 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-lg">
                👩‍🏫
              </div>
              <span class="text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200 px-2 py-0.5 rounded-full">
                Tier 2 Sanction
              </span>
            </div>
            <div>
              <h3 class="text-base font-bold text-gray-900">Department HOD</h3>
              <p class="text-[11px] text-gray-500 font-mono mt-0.5">{store.config.hodName}</p>
            </div>
            <p class="text-xs text-gray-500 leading-relaxed">
              Executive authority to grant final sanctions, issue certified digital passes with official department seals, and track department trends.
            </p>
            <ul class="text-[11px] text-gray-600 space-y-1 list-disc list-inside">
              <li>Department-wide sanction</li>
              <li>Digital pass & QR seal issuance</li>
              <li>Shortage risk & OD analytics</li>
            </ul>
          </div>
          <button
            onclick={() => goToRoleLogin('hod', 'STAFF-HOD-MCA')}
            class="w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-bold rounded-xl border border-purple-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            Launch HOD Login
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Role 4: COE / Admin -->
        <div class="bg-white p-5 rounded-2xl shadow-xs border border-gray-200 flex flex-col justify-between space-y-4 hover:border-amber-600 transition">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-lg">
                🏛️
              </div>
              <span class="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                Institutional
              </span>
            </div>
            <div>
              <h3 class="text-base font-bold text-gray-900">COE & Admin</h3>
              <p class="text-[11px] text-gray-500 font-mono mt-0.5">ADMIN-COE-01</p>
            </div>
            <p class="text-xs text-gray-500 leading-relaxed">
              Academic administration portal for annual batch promotions, student register imports via CSV, and compliance reporting.
            </p>
            <ul class="text-[11px] text-gray-600 space-y-1 list-disc list-inside">
              <li>Annual student promotion</li>
              <li>CSV bulk account provisioning</li>
              <li>Institutional compliance archive</li>
            </ul>
          </div>
          <button
            onclick={() => goToRoleLogin('admin', 'admin')}
            class="w-full py-2 bg-[#EFF3EA] hover:bg-amber-50 text-amber-900 text-xs font-bold rounded-xl border border-amber-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            Launch Admin Login
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-[#1F4D36] text-white py-10 mt-auto border-t-2 border-[#E0B94F]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2 text-xs">
      <div class="flex items-center justify-center gap-2 font-bold text-base text-[#E0B94F]">
        <GraduationCap class="w-5 h-5" />
        CampusFlow • {store.config.collegeName}
      </div>
      <p class="text-emerald-100">
        Department of Master of Computer Applications (MCA) • Academic OD & Attendance Approval System
      </p>
      <p class="text-emerald-200 text-[11px] pt-1">
        AI/ML Mini Project (MCA 2nd Year) • {store.config.studentName ? store.config.studentName + ' (' + store.config.studentRegisterNo + ')' : 'Student Register No: ' + store.config.studentRegisterNo} • October 2026
      </p>
    </div>
  </footer>

</div>
