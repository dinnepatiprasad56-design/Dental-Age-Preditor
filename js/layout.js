// ═══════════════════════════════════════════════════════════
// DENTALAGE-PT — Layout Renderer (Sidebar & Topbar)
// ═══════════════════════════════════════════════════════════

function loadLayout(activePage) {
  let user = auth ? auth.get() : null;
  if (!user) {
    user = {
      full_name: 'Dr. Provider',
      role: 'Dental Specialist',
      clinic: 'Apex Dental Care & Research Center'
    };
  }

  const isPagesFolder = window.location.pathname.includes('/pages/');

  // Helper function for dynamic path generation
  const getPath = (route) => {
    if (isPagesFolder) {
      const pageMap = {
        dashboard: '/pages/dashboard.html',
        upload: '/pages/upload.html',
        history: '/pages/history.html',
        profile: '/pages/profile.html',
        settings: '/pages/settings.html',
        help: '/pages/help.html',
        results: '/pages/results.html'
      };
      return pageMap[route] || `/pages/${route}.html`;
    }
    return `/${route}/`;
  };

  // Inject layout CSS if not already present
  if (!document.querySelector('link[href*="layout.css"]')) {
    const layoutLink = document.createElement('link');
    layoutLink.rel = 'stylesheet';
    layoutLink.href = isPagesFolder ? '../styles/layout.css' : '/styles/layout.css';
    document.head.appendChild(layoutLink);
  }

  // Ensure sidebar is not already loaded
  if (document.getElementById('sidebar')) return;

  const rawName = user.full_name || user.fullName || 'Provider';
  const doctorName = rawName.toLowerCase().startsWith('dr') ? rawName : `Dr. ${rawName}`;
  const doctorRole = user.role || 'Dental Specialist';
  const doctorInitials = initials(rawName);
  
  const avatarContent = user.avatar
    ? `<img src="${user.avatar}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`
    : doctorInitials;

  // Build sidebar HTML
  const sidebarHTML = `
  <div class="sidebar-overlay" id="sidebarOverlay" onclick="toggleSidebar()"></div>
  <aside class="sidebar" id="sidebar">
    <a href="${getPath('dashboard')}" class="sidebar-logo">
      <div class="sidebar-logo-icon" style="background:transparent;box-shadow:none;padding:0">
        <img src="/e651093a-202f-4453-906d-5c59f76158b6.png" style="width:100%;height:100%;object-fit:cover;border-radius:12px;box-shadow:0 0 20px rgba(212,175,55,0.3)">
      </div>
      <div>
        <div class="sidebar-logo-text">DENTALAGE-PT</div>
        <div class="sidebar-logo-sub">CLINICAL AI PLATFORM</div>
      </div>
    </a>

    <nav class="sidebar-nav">
      <div class="nav-section-label">Main Workspace</div>
      <a href="${getPath('dashboard')}" class="nav-item ${activePage==='dashboard'?'active':''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
        Dashboard
      </a>
      <a href="${getPath('upload')}" class="nav-item ${activePage==='upload'?'active':''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        Upload OPG Scan
        <span style="margin-left:auto;background:var(--teal);color:#050505;border-radius:999px;font-size:0.5625rem;font-weight:800;padding:2px 7px">AI 4.0</span>
      </a>
      <a href="${getPath('history')}" class="nav-item ${activePage==='history'?'active':''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        Scan History
      </a>

      <div class="nav-section-label">Account & Security</div>
      <a href="${getPath('profile')}" class="nav-item ${activePage==='profile'?'active':''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
        Profile Settings
      </a>
      <a href="${getPath('settings')}" class="nav-item ${activePage==='settings'?'active':''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
        System Settings
      </a>

      <div class="nav-section-label">Support</div>
      <a href="${getPath('help')}" class="nav-item ${activePage==='help'?'active':''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12" y2="17.01" stroke-width="2.5"/></svg>
        Help Center
      </a>
    </nav>

    <div class="sidebar-footer">
      <a href="${getPath('profile')}" class="sidebar-user">
        <div class="sidebar-avatar" style="padding:0;overflow:hidden">${avatarContent}</div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">${doctorName}</div>
          <div class="sidebar-user-role">${doctorRole}</div>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--teal)" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
      </a>
    </div>
  </aside>`;

  // Build topbar HTML
  const titles = {
    dashboard: { title: 'Dashboard', sub: `Welcome back, ${doctorName}` },
    upload:    { title: 'Upload OPG Scan', sub: 'Begin new AI analysis' },
    history:   { title: 'Scan History', sub: 'Review past clinical cases' },
    profile:   { title: 'Profile Settings', sub: 'Manage credentials & identity' },
    settings:  { title: 'System Settings', sub: 'Configure interface & API options' },
    help:      { title: 'Help Center', sub: 'Documentation & support' },
    results:   { title: 'Analysis Results', sub: 'AI diagnostic report' }
  };
  const t = titles[activePage] || { title: 'DENTALAGE-PT', sub: '' };

  const topbarHTML = `
  <header class="topbar">
    <div class="topbar-left">
      <button class="hamburger" onclick="toggleSidebar()" aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
      <div>
        <div class="topbar-title">${t.title}</div>
        <div class="topbar-subtitle">${t.sub}</div>
      </div>
    </div>
    <div class="topbar-right">
      <button class="topbar-btn" onclick="window.location.href='${getPath('upload')}'" title="New Scan">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
      </button>
      <button class="topbar-btn" title="Notifications" style="position:relative" onclick="showToast('No new notifications','info')">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
        <span style="position:absolute;top:6px;right:6px;width:6px;height:6px;background:var(--teal);border-radius:50%;box-shadow:0 0 4px var(--teal)"></span>
      </button>
      <a href="${getPath('profile')}" style="width:36px;height:36px;background:linear-gradient(135deg,var(--teal) 0%,var(--teal-deep) 100%);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.875rem;color:#050505;text-decoration:none;box-shadow:0 0 12px rgba(212,175,55,0.3);overflow:hidden" title="Profile">
        ${avatarContent}
      </a>
    </div>
  </header>`;

  // Inject into DOM
  document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
  const mainLayout = document.getElementById('mainLayout');
  if (mainLayout) {
    mainLayout.insertAdjacentHTML('afterbegin', topbarHTML);
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (sidebar) sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('show');
}

// Global Keyboard Navigation
document.addEventListener('keydown', (e) => {
  // 1. Esc key to close sidebar and modals
  if (e.key === 'Escape') {
    const sidebar = document.getElementById('sidebar');
    if (sidebar && sidebar.classList.contains('open')) {
      toggleSidebar();
    }
    // Close any potential modals using commonly defined functions or closing logic
    if (typeof closePasswordModal === 'function') closePasswordModal();
    if (typeof closeOpgModal === 'function') closeOpgModal();
    
    // Close any div with a modal class (if standard modal class is used)
    const openModals = document.querySelectorAll('.modal.show');
    openModals.forEach(modal => modal.classList.remove('show'));
  }
  
  // 2. Arrow keys to navigate sidebar links when focused
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const active = document.activeElement;
    if (active && active.classList.contains('nav-item')) {
      e.preventDefault();
      const navItems = Array.from(document.querySelectorAll('.nav-item'));
      const currentIndex = navItems.indexOf(active);
      if (e.key === 'ArrowDown' && currentIndex < navItems.length - 1) {
        navItems[currentIndex + 1].focus();
      } else if (e.key === 'ArrowUp' && currentIndex > 0) {
        navItems[currentIndex - 1].focus();
      }
    }
  }
});
