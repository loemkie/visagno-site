(function () {
  const LANG_KEY = 'visagno_lang';
  const THEME_KEY = 'visagno_theme';
  const SUPPORTED_LANGS = ['zh', 'en', 'ro'];

  /* ---------- Theme (Light / Dark) ---------- */
  function detectTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀' : '☾';
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.title = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
  }

  /* ---------- i18n (zh / en / ro) ---------- */
  function detectLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    const nav = (navigator.language || 'zh').toLowerCase();
    if (nav.startsWith('zh')) return 'zh';
    if (nav.startsWith('ro')) return 'ro';
    return 'en';
  }

  function applyLang(lang) {
    const chosen = SUPPORTED_LANGS.includes(lang) ? lang : 'zh';
    document.documentElement.lang = chosen === 'zh' ? 'zh-CN' : chosen;
    localStorage.setItem(LANG_KEY, chosen);

    document.querySelectorAll('[data-lang]').forEach((el) => {
      const target = el.getAttribute('data-lang');
      el.style.display = target === chosen ? '' : 'none';
    });

    const select = document.getElementById('lang-switcher');
    if (select && select.value !== chosen) {
      select.value = chosen;
    }

    const demoInput = document.getElementById('demo-search-input');
    if (demoInput) {
      const placeholders = {
        zh: '试试输入：SQLite、微信、API...',
        en: 'Try typing: SQLite, API, Obsidian...',
        ro: 'Încearcă: SQLite, API, Obsidian...'
      };
      demoInput.placeholder = placeholders[chosen] || placeholders.en;
    }
  }

  /* ---------- Interactive PageRecall Live Preview ---------- */
  function initDemoWorkspace() {
    const input = document.getElementById('demo-search-input');
    const tags = document.querySelectorAll('.demo-tag');
    const rows = document.querySelectorAll('.demo-row');
    const emptyEl = document.getElementById('demo-empty');
    const countEl = document.getElementById('demo-latency');
    if (!input || !rows.length) return;

    let activeTag = 'all';

    function renderFilter() {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      rows.forEach((row) => {
        const text = (row.getAttribute('data-search') || row.textContent || '').toLowerCase();
        const rowTags = (row.getAttribute('data-tags') || '').split(',');
        const tagMatch = activeTag === 'all' || rowTags.includes(activeTag);
        const queryMatch = !q || text.includes(q);
        const show = tagMatch && queryMatch;
        row.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (emptyEl) emptyEl.style.display = visible === 0 ? '' : 'none';
      if (countEl) {
        const ms = q ? '0.2 ms' : '0.3 ms';
        countEl.textContent = `PageRecall · ${visible} hits · ${ms}`;
      }
    }

    input.addEventListener('input', renderFilter);
    tags.forEach((btn) => {
      btn.addEventListener('click', () => {
        tags.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeTag = btn.getAttribute('data-tag') || 'all';
        renderFilter();
      });
    });
  }

  /* ---------- Product Matrix Filter ---------- */
  function initMatrixFilter() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('[data-status]');
    if (!tabs.length || !cards.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.getAttribute('data-filter');
        cards.forEach((card) => {
          const status = card.getAttribute('data-status');
          card.style.display = filter === 'all' || status === filter ? '' : 'none';
        });
      });
    });
  }

  // Apply theme immediately to reduce flash
  applyTheme(detectTheme());

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(detectTheme());
    applyLang(detectLang());

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    }

    const select = document.getElementById('lang-switcher');
    if (select) {
      select.addEventListener('change', (e) => applyLang(e.target.value));
    }

    initDemoWorkspace();
    initMatrixFilter();
  });
})();
