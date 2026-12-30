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


  /* ---------- Interactive Visagno Clip & Flow Live Playground ---------- */
  function initClipFlowDemo() {
    document.querySelectorAll('[data-cf-demo]').forEach((root) => {
      const modeBtns = root.querySelectorAll('[data-cf-mode]');
      const clipPane = root.querySelector('[data-cf-pane="clip"]');
      const flowPane = root.querySelector('[data-cf-pane="flow"]');
      const statusBadge = root.querySelector('[data-cf-status]');

      const EXCEL_ROWS = [
        {
          label: '1/3 · ABC Technology Pte. Ltd.',
          company: 'ABC Technology Pte. Ltd.',
          contact: 'Ming Chen',
          email: 'sales@abctech.sg',
          phone: '+65 6123 4567'
        },
        {
          label: '2/3 · Horizon Logistics GmbH',
          company: 'Horizon Logistics GmbH',
          contact: 'Lukas Weber',
          email: 'procurement@horizon-log.de',
          phone: '+49 40 8821 900'
        },
        {
          label: '3/3 · Nordic Cloud Systems',
          company: 'Nordic Cloud Systems',
          contact: 'Astrid Lindqvist',
          email: 'ops@nordiccloud.se',
          phone: '+46 8 5012 3400'
        }
      ];

      let rowIdx = 0;
      let isFlowFilled = false;
      let isClipExtracted = false;

      function setMode(mode) {
        modeBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-cf-mode') === mode));
        if (clipPane) clipPane.style.display = mode === 'clip' ? '' : 'none';
        if (flowPane) flowPane.style.display = mode === 'flow' ? '' : 'none';
        if (statusBadge) {
          statusBadge.textContent = mode === 'flow' ? '0 TOKEN · LOCAL' : 'STRUCTURED · BYOK';
        }
      }

      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => setMode(btn.getAttribute('data-cf-mode') || 'flow'));
      });

      // Flow: Excel row switching + 0-Token form fill
      const rowLabelEl = root.querySelector('[data-cf-row-label]');
      const prevBtn = root.querySelector('[data-cf-prev]');
      const nextBtn = root.querySelector('[data-cf-next]');
      const fillBtn = root.querySelector('[data-cf-fill]');
      const flowFields = root.querySelectorAll('[data-cf-flow-field]');

      function renderFlowFields(filled) {
        isFlowFilled = filled;
        const row = EXCEL_ROWS[rowIdx];
        if (rowLabelEl) rowLabelEl.textContent = row.label;
        flowFields.forEach((box) => {
          const key = box.getAttribute('data-cf-flow-field');
          const valEl = box.querySelector('.cf-field-val');
          if (filled && key && row[key]) {
            box.classList.add('filled');
            if (valEl) {
              valEl.textContent = row[key];
              valEl.classList.remove('empty');
            }
          } else {
            box.classList.remove('filled');
            if (valEl) {
              valEl.textContent = valEl.getAttribute('data-placeholder') || '—';
              valEl.classList.add('empty');
            }
          }
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          rowIdx = (rowIdx - 1 + EXCEL_ROWS.length) % EXCEL_ROWS.length;
          renderFlowFields(true);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          rowIdx = (rowIdx + 1) % EXCEL_ROWS.length;
          renderFlowFields(true);
        });
      }
      if (fillBtn) {
        fillBtn.addEventListener('click', () => {
          renderFlowFields(!isFlowFilled);
        });
      }

      // Clip: Extract webpage -> 1-click Send to Flow
      const clipRunBtn = root.querySelector('[data-cf-clip-run]');
      const sendToFlowBtn = root.querySelector('[data-cf-send-flow]');
      const clipFields = root.querySelectorAll('[data-cf-clip-field]');

      function renderClipFields(extracted) {
        isClipExtracted = extracted;
        const sample = EXCEL_ROWS[0];
        clipFields.forEach((box) => {
          const key = box.getAttribute('data-cf-clip-field');
          const valEl = box.querySelector('.cf-field-val');
          if (extracted && key && sample[key]) {
            box.classList.add('filled');
            if (valEl) {
              valEl.textContent = sample[key];
              valEl.classList.remove('empty');
            }
          } else {
            box.classList.remove('filled');
            if (valEl) {
              valEl.textContent = valEl.getAttribute('data-placeholder') || '—';
              valEl.classList.add('empty');
            }
          }
        });
      }

      if (clipRunBtn) {
        clipRunBtn.addEventListener('click', () => renderClipFields(!isClipExtracted));
      }
      if (sendToFlowBtn) {
        sendToFlowBtn.addEventListener('click', () => {
          rowIdx = 0;
          setMode('flow');
          renderFlowFields(true);
        });
      }

      // Initialize default view (Flow mode ready to test)
      setMode('flow');
      renderFlowFields(true);
      renderClipFields(true);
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
    const bootPath = location.pathname.replace(/\/index\.html$/, '/');
    const bootEnglish = bootPath === '/en' || bootPath.startsWith('/en/');
    if (bootEnglish) {
      document.documentElement.lang = 'en';
    } else {
      applyLang(detectLang());
    }

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    }

    const select = document.getElementById('lang-switcher');
    if (select) {
      const path = location.pathname.replace(/\/index\.html$/, '/');
      const onEnglish = path === '/en' || path.startsWith('/en/');
      if (onEnglish) select.value = 'en';
      select.addEventListener('change', (e) => {
        const lang = e.target.value;
        const toEnglish = {
          '/': '/en/',
          '/about/': '/en/about/',
          '/pagerecall/': '/en/pagerecall/',
          '/pagerecall/privacy/': '/en/pagerecall/privacy/',
          '/clip-flow/': '/en/clip-flow/',
          '/clip-flow/privacy/': '/en/clip-flow/privacy/',
          '/support/': '/en/support/'
        };
        const toChinese = {
          '/en/': '/',
          '/en/about/': '/about/',
          '/en/pagerecall/': '/pagerecall/',
          '/en/pagerecall/privacy/': '/pagerecall/privacy/',
          '/en/clip-flow/': '/clip-flow/',
          '/en/clip-flow/privacy/': '/clip-flow/privacy/',
          '/en/support/': '/support/'
        };
        const normalized = path.endsWith('/') || path === '/en' ? (path === '/en' ? '/en/' : path) : path + '/';
        if (lang === 'en' && !onEnglish && toEnglish[normalized]) {
          location.href = toEnglish[normalized];
          return;
        }
        if (lang === 'zh' && onEnglish && toChinese[normalized]) {
          location.href = toChinese[normalized];
          return;
        }
        applyLang(lang);
      });
    }

    initDemoWorkspace();
    initClipFlowDemo();
    initMatrixFilter();
  });
})();
