// BONOIVU Main Application Controller & Router

let currentLanguage = localStorage.getItem('bonoivu_lang') || 'vi';

// Helper to get nested translation by key (e.g. 'dashboard.stats.ai_processed')
function getTranslation(key, lang = currentLanguage) {
  if (!window.translations || !window.translations[lang]) return key;
  const parts = key.split('.');
  let curr = window.translations[lang];
  for (const part of parts) {
    if (curr && curr[part] !== undefined) {
      curr = curr[part];
    } else {
      return key;
    }
  }
  return curr;
}

// Apply Language across entire DOM
function applyLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('bonoivu_lang', lang);
  document.documentElement.lang = lang;

  // Text translations
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = getTranslation(key, lang);
    if (typeof val === 'string') {
      el.textContent = val;
    }
  });

  // HTML translations
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    const val = getTranslation(key, lang);
    if (typeof val === 'string') {
      el.innerHTML = val;
    }
  });

  // Placeholder translations
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    const val = getTranslation(key, lang);
    if (typeof val === 'string') {
      el.placeholder = val;
    }
  });

  // Update Language toggle button label
  const langLabel = document.getElementById('lang-toggle-label');
  if (langLabel) {
    langLabel.textContent = lang === 'vi' ? 'ENGLISH' : 'TIẾNG VIỆT';
  }

  // Update Page Title in Top App Bar
  updateAppHeaderTitle();
}

// Toggle Language between VI and EN
window.toggleLanguage = function () {
  const nextLang = currentLanguage === 'vi' ? 'en' : 'vi';
  applyLanguage(nextLang);
};

// Sidebar Toggle
let isSidebarOpen = true;
window.toggleSidebar = function () {
  isSidebarOpen = !isSidebarOpen;
  const sidebar = document.getElementById('app-sidebar');
  const header = document.getElementById('app-header');
  const mainContent = document.getElementById('app-main-content');
  const toggleIcon = document.getElementById('sidebar-toggle-icon');

  if (sidebar) {
    if (isSidebarOpen) {
      sidebar.classList.remove('-translate-x-full', 'w-0');
      sidebar.classList.add('w-80', 'translate-x-0');
      if (toggleIcon) toggleIcon.textContent = 'menu_open';
    } else {
      sidebar.classList.remove('w-80', 'translate-x-0');
      sidebar.classList.add('-translate-x-full', 'w-0');
      if (toggleIcon) toggleIcon.textContent = 'menu';
    }
  }

  if (header) {
    if (isSidebarOpen) {
      header.classList.remove('left-0');
      header.classList.add('left-80');
    } else {
      header.classList.remove('left-80');
      header.classList.add('left-0');
    }
  }

  if (mainContent) {
    if (isSidebarOpen) {
      mainContent.classList.remove('ml-0');
      mainContent.classList.add('ml-80');
    } else {
      mainContent.classList.remove('ml-80');
      mainContent.classList.add('ml-0');
    }
  }
};

// Page title map for Top App Bar
const pageTitleKeys = {
  dashboard: 'nav.dashboard',
  'ai-copilot': 'nav.ai_copilot',
  'ocr-intake': 'nav.ocr_intake',
  'appraisal-board': 'nav.appraisal_board',
  'policy-simulation': 'nav.policy_simulation',
  'semantic-search': 'nav.semantic_search',
  profile: 'profile.title',
};

function updateAppHeaderTitle() {
  const hash = window.location.hash.replace('#', '').trim() || 'landing';
  const headerTitle = document.getElementById('app-page-title');
  if (headerTitle) {
    const key = pageTitleKeys[hash] || 'layout.control_center';
    headerTitle.textContent = getTranslation(key);
  }
}

// Client-Side Router
function handleRoute() {
  const hash = window.location.hash.replace('#', '').trim();
  const validAppPages = [
    'dashboard',
    'ai-copilot',
    'ocr-intake',
    'appraisal-board',
    'policy-simulation',
    'semantic-search',
    'profile',
  ];

  const landingContainer = document.getElementById('landing-view-container');
  const appLayoutContainer = document.getElementById('app-layout-container');
  const floatingAssistantBubble = document.getElementById('floating-assistant-bubble');

  if (!hash || hash === 'landing' || hash === 'home' || hash === 'architecture' || hash === 'pillars' || hash === 'flow') {
    // Show Landing View
    if (landingContainer) landingContainer.classList.remove('hidden');
    if (appLayoutContainer) appLayoutContainer.classList.add('hidden');
    if (floatingAssistantBubble) floatingAssistantBubble.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (validAppPages.includes(hash)) {
    // Show App Layout
    if (landingContainer) landingContainer.classList.add('hidden');
    if (appLayoutContainer) appLayoutContainer.classList.remove('hidden');

    // Show floating assistant except on ai-copilot page
    if (floatingAssistantBubble) {
      if (hash === 'ai-copilot') {
        floatingAssistantBubble.classList.add('hidden');
      } else {
        floatingAssistantBubble.classList.remove('hidden');
      }
    }

    // Hide all sub-pages, show active page
    validAppPages.forEach((p) => {
      const pageEl = document.getElementById(`page-${p}`);
      if (pageEl) {
        if (p === hash) {
          pageEl.classList.remove('hidden');
          pageEl.classList.add('page-view');
        } else {
          pageEl.classList.add('hidden');
          pageEl.classList.remove('page-view');
        }
      }
    });

    // Update active nav links in sidebar
    document.querySelectorAll('.sidebar-nav-link').forEach((link) => {
      const target = link.getAttribute('href').replace('#', '');
      if (target === hash) {
        link.className =
          'sidebar-nav-link flex items-center gap-4 px-8 py-4 font-sans text-sm font-medium tracking-wide transition-all duration-200 bg-[#f2f4f6] dark:bg-slate-800 text-[#8b1c1c] dark:text-[#dc2626] border-l-4 border-[#d4af37]';
      } else {
        link.className =
          'sidebar-nav-link flex items-center gap-4 px-8 py-4 font-sans text-sm font-medium tracking-wide transition-all duration-200 text-slate-600 dark:text-slate-400 hover:bg-[#f2f4f6] dark:hover:bg-slate-800';
      }
    });

    updateAppHeaderTitle();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Global Floating AI Assistant Chat
let isAssistantChatOpen = false;
window.toggleAssistantChat = function () {
  isAssistantChatOpen = !isAssistantChatOpen;
  const chatBox = document.getElementById('floating-chat-window');
  const triggerBtn = document.getElementById('floating-assistant-btn');

  if (chatBox) {
    if (isAssistantChatOpen) {
      chatBox.classList.remove('hidden');
      setTimeout(() => {
        const input = document.getElementById('floating-chat-input');
        if (input) input.focus();
      }, 100);
    } else {
      chatBox.classList.add('hidden');
    }
  }

  if (triggerBtn) {
    const icon = triggerBtn.querySelector('.material-symbols-outlined');
    if (icon) {
      icon.textContent = isAssistantChatOpen ? 'close' : 'smart_toy';
    }
  }
};

window.sendFloatingChatMessage = function () {
  const input = document.getElementById('floating-chat-input');
  const container = document.getElementById('floating-chat-messages');
  if (!input || !container) return;

  const text = input.value.trim();
  if (!text) return;

  // Add User Message
  const userMsg = document.createElement('div');
  userMsg.className = 'flex justify-end gap-2';
  userMsg.innerHTML = `
    <div class="bg-primary text-white p-3 rounded-sm text-xs leading-relaxed max-w-[85%] shadow-sm">
      ${text}
    </div>
  `;
  container.appendChild(userMsg);
  input.value = '';
  container.scrollTop = container.scrollHeight;

  // Typing indicator
  const typingMsg = document.createElement('div');
  typingMsg.className = 'flex gap-3 items-start';
  typingMsg.id = 'chat-typing-indicator';
  typingMsg.innerHTML = `
    <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm text-white">
      <span class="material-symbols-outlined text-xs">smart_toy</span>
    </div>
    <div class="bg-white p-3 rounded-sm shadow-sm text-xs text-slate-500 border-l-2 border-secondary animate-pulse">
      Trợ lý AI đang tra cứu cơ sở dữ liệu pháp luật...
    </div>
  `;
  container.appendChild(typingMsg);
  container.scrollTop = container.scrollHeight;

  setTimeout(() => {
    const indicator = document.getElementById('chat-typing-indicator');
    if (indicator) indicator.remove();

    const aiResponses = [
      'Căn cứ theo quy định của Bộ Nội vụ và Nghị định liên quan, yêu cầu của bạn đã được đối soát trên Trục liên thông dữ liệu.',
      'Hệ thống AI đã ghi nhận câu hỏi. Văn bản pháp luật số 06/2022/QH15 và Thông tư số 01/2024/TT-BNV đang có hiệu lực áp dụng.',
      'Dữ liệu hồ sơ đã được đồng bộ hóa thành công với Cổng dịch vụ công Quốc gia.',
    ];
    const replyText = aiResponses[Math.floor(Math.random() * aiResponses.length)];

    const aiMsg = document.createElement('div');
    aiMsg.className = 'flex gap-3 items-start';
    aiMsg.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-sm text-white">
        <span class="material-symbols-outlined text-xs">smart_toy</span>
      </div>
      <div class="bg-white p-3.5 rounded-sm shadow-sm text-xs text-slate-700 leading-relaxed max-w-[85%] border-l-4 border-secondary border-b border-outline-variant/10">
        <p class="font-bold text-primary mb-1 uppercase tracking-widest text-[8px] opacity-60">AI Assistant</p>
        ${replyText}
      </div>
    `;
    container.appendChild(aiMsg);
    container.scrollTop = container.scrollHeight;
  }, 900);
};

// Simulation calculation trigger
window.runPolicySimulation = function () {
  const baseSalaryInput = document.getElementById('sim-base-salary');
  const downsizingInput = document.getElementById('sim-downsizing');
  const resultText = document.getElementById('sim-ai-result-text');

  if (resultText) {
    resultText.innerHTML = `
      "Đã tái mô phỏng với mức lương ${baseSalaryInput ? baseSalaryInput.value : '2.340.000đ'} và tinh giản ${downsizingInput ? downsizingInput.value : '5%'}. Quỹ lương 5 năm tới ước tính giảm <strong>13,2 ngàn tỷ VNĐ</strong>, tối ưu 87% chi phí phát sinh."
    `;
  }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved language
  applyLanguage(currentLanguage);

  // Router listener
  window.addEventListener('hashchange', handleRoute);
  handleRoute();

  // Floating chat input Enter key listener
  const floatInput = document.getElementById('floating-chat-input');
  if (floatInput) {
    floatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        window.sendFloatingChatMessage();
      }
    });
  }
});
