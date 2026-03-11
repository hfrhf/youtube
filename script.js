(function() {
  const byId = (id) => document.getElementById(id);

  const selectVideo = () => /** @type {HTMLSelectElement|null} */ (document.getElementById('input-video-select'));
  const getSelectedIndex = () => {
    const sel = selectVideo();
    return sel ? parseInt(sel.value, 10) : 0;
  };

  const cardsState = Array.from({ length: 6 }, () => ({ views: '1.2M', time: '2 days ago' }));

  function updateMetaForIndex(index) {
    const metaEl = byId(`meta-${index}`);
    if (!metaEl) return;
    const { views, time } = cardsState[index];
    metaEl.textContent = `${views} views • ${time}`;
  }

  function seedControlsFromCard(index) {
    const inputTitle = byId('input-title');
    const inputChannel = byId('input-channel');
    const inputViews = byId('input-views');
    const inputTime = byId('input-time');
    const inputThumb = byId('input-thumbnail');
    const inputAvatar = byId('input-avatar');

    const titleEl = byId(`title-${index}`);
    const channelEl = byId(`channel-${index}`);
    const metaEl = byId(`meta-${index}`);

    if (titleEl) inputTitle.value = titleEl.textContent.trim();
    if (channelEl) inputChannel.value = channelEl.textContent.trim();

    if (metaEl) {
      const parts = metaEl.textContent.split('•');
      if (parts.length === 2) {
        cardsState[index].views = parts[0].replace('views', '').trim();
        cardsState[index].time = parts[1].trim();
      }
    }
    inputViews.value = cardsState[index].views;
    inputTime.value = cardsState[index].time;

    if (inputThumb) inputThumb.value = '';
    if (inputAvatar) inputAvatar.value = '';
  }

  function initControlPanel() {
    const inputTitle = byId('input-title');
    const inputChannel = byId('input-channel');
    const inputViews = byId('input-views');
    const inputTime = byId('input-time');
    const inputThumb = byId('input-thumbnail');
    const inputAvatar = byId('input-avatar');
    const videoSelect = selectVideo();

    // Handlers update the currently selected card
    inputTitle.addEventListener('input', () => {
      const idx = getSelectedIndex();
      const el = byId(`title-${idx}`);
      if (el) el.textContent = inputTitle.value || 'Untitled video';
    });

    inputChannel.addEventListener('input', () => {
      const idx = getSelectedIndex();
      const el = byId(`channel-${idx}`);
      if (el) el.textContent = inputChannel.value || 'Unknown channel';
    });

    inputViews.addEventListener('input', () => {
      const idx = getSelectedIndex();
      cardsState[idx].views = inputViews.value || '0';
      updateMetaForIndex(idx);
    });

    inputTime.addEventListener('input', () => {
      const idx = getSelectedIndex();
      cardsState[idx].time = inputTime.value || 'just now';
      updateMetaForIndex(idx);
    });

    inputThumb.addEventListener('change', () => {
      const idx = getSelectedIndex();
      const file = inputThumb.files && inputThumb.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = byId(`thumb-${idx}`);
      if (!img) return;
      img.onload = () => URL.revokeObjectURL(url);
      img.src = url;
    });

    inputAvatar.addEventListener('change', () => {
      const idx = getSelectedIndex();
      const file = inputAvatar.files && inputAvatar.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = byId(`avatar-${idx}`);
      if (!img) return;
      img.onload = () => URL.revokeObjectURL(url);
      img.src = url;
    });

    if (videoSelect) {
      videoSelect.addEventListener('change', () => {
        const idx = getSelectedIndex();
        seedControlsFromCard(idx);
      });
    }

    // Seed initial values for first card
    seedControlsFromCard(0);
  }

  function createVideoCard(index, data) {
    const article = document.createElement('article');
    article.className = 'video-card';
    article.id = `card-${index}`;
    article.setAttribute('data-index', String(index));
    article.innerHTML = `
      <a class="video-card__thumb" href="#" aria-label="Video thumbnail">
        <img id="thumb-${index}" src="${data.thumb}" alt="Video thumbnail placeholder">
      </a>
      <div class="video-card__body">
        <div class="video-card__avatar" aria-hidden="false">
          <img id="avatar-${index}" src="${data.avatar}" alt="Channel logo">
        </div>
        <div class="video-card__meta">
          <h3 class="video-card__title" id="title-${index}">${data.title}</h3>
          <div class="video-card__channel" id="channel-${index}">${data.channel}</div>
          <div class="video-card__stats" id="meta-${index}">${data.views} views • ${data.time}</div>
        </div>
      </div>
    `;
    return article;
  }

  function populateGrid() {
    const grid = document.querySelector('.video-grid');
    if (!grid) return;

    const samples = [
      { title: 'Mastering CSS Grid in 10 Minutes', channel: 'Grid Academy' },
      { title: 'Top 10 Productivity Apps in 2025', channel: 'App Insider' },
      { title: 'Build a Vanilla JS App (No Frameworks!)', channel: 'CodeCraft' },
      { title: 'Morning Lo-Fi Beats to Focus', channel: 'Chill Vibes' },
      { title: 'Epic Mountain Drone Footage 4K', channel: 'AerialWorld' },
    ];

    // We already have card-0 in HTML. Create cards 1..5 (total 6)
    samples.forEach((s, i) => {
      const index = i + 1;
      const seed = `yourtube${index}`;
      const data = {
        thumb: `https://picsum.photos/seed/${encodeURIComponent(seed)}/640/360`,
        avatar: `https://picsum.photos/seed/av-${encodeURIComponent(String(index))}/64/64`,
        title: s.title,
        channel: s.channel,
        views: `${(Math.random() * 5 + 0.1).toFixed(1)}M`,
        time: `${Math.floor(Math.random() * 11) + 1} days ago`,
      };
      const card = createVideoCard(index, data);
      grid.appendChild(card);
      cardsState[index] = { views: data.views, time: data.time };
    });

    // Initialize state for card-0 based on existing DOM
    const meta0 = byId('meta-0');
    if (meta0) {
      const parts = meta0.textContent.split('•');
      if (parts.length === 2) {
        cardsState[0].views = parts[0].replace('views', '').trim();
        cardsState[0].time = parts[1].trim();
      }
    }
  }

  function initTheme() {
    const root = document.body;
    const toggleBtn = document.getElementById('theme-toggle');
    const saved = localStorage.getItem('yourtube:theme');
    if (saved === 'light') {
      root.classList.remove('theme-dark');
      root.classList.add('theme-light');
    }
    toggleBtn.addEventListener('click', () => {
      const isDark = root.classList.contains('theme-dark');
      root.classList.toggle('theme-dark', !isDark);
      root.classList.toggle('theme-light', isDark);
      localStorage.setItem('yourtube:theme', isDark ? 'light' : 'dark');
    });
  }

  function initSidebar() {
    const toggle = document.getElementById('menu-toggle');
    const scrim = document.getElementById('scrim');
    const closeSidebar = () => document.body.classList.remove('sidebar-open');
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('sidebar-open');
    });
    scrim.addEventListener('click', closeSidebar);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSidebar();
    });
  }

  function initSearch() {
    const form = document.querySelector('.search');
    if (!form) return;
    form.addEventListener('submit', (e) => e.preventDefault());
  }

  document.addEventListener('DOMContentLoaded', () => {
    populateGrid();
    initControlPanel();
    initTheme();
    initSidebar();
    initSearch();
    // Ensure first card meta is consistent with state
    updateMetaForIndex(0);
  });
})(); 