// ---------- Slider ----------
(function () {
  const slides = document.querySelectorAll('.slide');
  const dotsBox = document.querySelector('.slide-dots');
  if (!slides.length) return;
  let current = 0;
  let timer;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', 'Chuyển đến slide ' + (i + 1));
    dot.addEventListener('click', () => { show(i); restart(); });
    dotsBox.appendChild(dot);
  });
  const dots = dotsBox.querySelectorAll('button');

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('active', idx === current));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
  }
  function restart() {
    clearInterval(timer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setInterval(() => show(current + 1), 5000);
    }
  }

  document.querySelector('.slide-arrow.prev').addEventListener('click', () => { show(current - 1); restart(); });
  document.querySelector('.slide-arrow.next').addEventListener('click', () => { show(current + 1); restart(); });

  show(0);
  restart();
})();

// ---------- Nút "Báo giá lăn bánh" tự chọn xe trong form ----------
document.querySelectorAll('[data-car]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('carSelect').value = btn.dataset.car;
  });
});

// ---------- Form ----------
(function () {
  const form = document.getElementById('quoteForm');
  const msg = document.getElementById('formMsg');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name;
    const phone = form.elements.phone;
    const phoneOk = /^0\d{9}$/.test(phone.value.replace(/\s/g, ''));
    name.classList.toggle('invalid', !name.value.trim());
    phone.classList.toggle('invalid', !phoneOk);

    if (!name.value.trim() || !phoneOk) {
      msg.className = 'form-msg err';
      msg.textContent = 'Vui lòng nhập họ tên và số điện thoại gồm 10 số (bắt đầu bằng 0).';
      return;
    }
    // Chưa có backend: ở đây chỉ hiển thị thông báo.
    msg.className = 'form-msg ok';
    msg.textContent = 'Đã gửi thông tin. Tư vấn viên sẽ gọi lại cho bạn sớm nhất.';
    form.reset();
  });
})();

// ---------- Tìm kiếm dòng xe và tin tức ----------
(function () {
  const searchButton = document.querySelector('.search-btn');
  if (!searchButton) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'site-search';
  dialog.setAttribute('aria-labelledby', 'siteSearchTitle');
  dialog.innerHTML = `
    <div class="site-search-head">
      <h2 id="siteSearchTitle">Tìm kiếm trên website</h2>
      <button class="site-search-close" type="button" aria-label="Đóng tìm kiếm">&times;</button>
    </div>
    <form class="site-search-form" role="search">
      <label class="visually-hidden" for="siteSearchInput">Nhập tên xe hoặc tin tức</label>
      <input id="siteSearchInput" type="search" placeholder="Ví dụ: Xpander, Destinator..." autocomplete="off">
      <button type="submit" class="btn btn-blue">Tìm</button>
    </form>
    <p class="site-search-status" role="status" aria-live="polite">Nhập tên xe, giá xe hoặc tin tức cần tìm.</p>
    <div class="site-search-results"></div>
  `;
  document.body.append(dialog);

  searchButton.type = 'button';
  searchButton.setAttribute('aria-haspopup', 'dialog');
  searchButton.setAttribute('aria-controls', 'siteSearchDialog');
  searchButton.setAttribute('aria-expanded', 'false');
  dialog.id = 'siteSearchDialog';

  const input = dialog.querySelector('#siteSearchInput');
  const form = dialog.querySelector('.site-search-form');
  const status = dialog.querySelector('.site-search-status');
  const results = dialog.querySelector('.site-search-results');
  const entries = [];

  document.querySelectorAll('.car-card').forEach((card, index) => {
    if (!card.id) card.id = `search-car-${index + 1}`;
    entries.push({
      category: 'Dòng xe',
      title: card.querySelector('h3')?.textContent.trim() || 'Dòng xe Mitsubishi',
      detail: card.querySelector('.car-price')?.textContent.trim() || '',
      text: card.textContent,
      href: `#${card.id}`
    });
  });

  document.querySelectorAll('.news-item').forEach((item) => {
    entries.push({
      category: 'Tin tức',
      title: item.querySelector('h3')?.textContent.trim() || 'Tin tức Mitsubishi',
      detail: item.querySelector('.news-more')?.textContent.trim() || '',
      text: item.textContent,
      href: item.href
    });
  });

  function normalize(value) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .toLocaleLowerCase('vi');
  }

  function renderResults() {
    const terms = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    results.replaceChildren();

    if (!terms.length) {
      status.textContent = 'Nhập tên xe, giá xe hoặc tin tức cần tìm.';
      return;
    }

    const matches = entries
      .filter((entry) => {
        const searchableText = normalize(`${entry.title} ${entry.detail} ${entry.text}`);
        return terms.every((term) => searchableText.includes(term));
      })
      .slice(0, 8);

    status.textContent = matches.length
      ? `Tìm thấy ${matches.length} kết quả.`
      : 'Không tìm thấy kết quả phù hợp.';

    matches.forEach((entry) => {
      const link = document.createElement('a');
      link.className = 'site-search-result';
      link.href = entry.href;

      const copy = document.createElement('span');
      copy.className = 'site-search-result-copy';
      const title = document.createElement('strong');
      title.textContent = entry.title;
      const detail = document.createElement('span');
      detail.textContent = entry.detail;
      copy.append(title, detail);

      const category = document.createElement('span');
      category.className = 'site-search-category';
      category.textContent = entry.category;
      link.append(copy, category);
      link.addEventListener('click', () => dialog.close());
      results.append(link);
    });
  }

  searchButton.addEventListener('click', () => {
    dialog.showModal();
    searchButton.setAttribute('aria-expanded', 'true');
    input.value = '';
    renderResults();
    input.focus();
  });

  dialog.querySelector('.site-search-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    searchButton.setAttribute('aria-expanded', 'false');
    searchButton.focus();
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') dialog.close();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  input.addEventListener('input', renderResults);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    results.querySelector('a')?.click();
  });
})();

//
const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector("#main-nav");
const dropdown = document.querySelector(".header-bottom .dropdown");
const dropdownTrigger = document.querySelector(".header-bottom .dropdown-trigger");

if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });
}

if (dropdown && dropdownTrigger) {
    dropdownTrigger.addEventListener("click", (e) => {
        if (window.innerWidth <= 900) {
            e.preventDefault();
            const isOpen = dropdown.classList.toggle("is-open");
            dropdownTrigger.setAttribute("aria-expanded", String(isOpen));
        }
    });
}

if (typeof ScrollReveal !== 'undefined') {
    const sr = ScrollReveal({
        origin: 'bottom',     // Trượt từ dưới lên ('top', 'left', 'right', 'bottom')
        distance: '36px',     // Khoảng cách trượt
        duration: 750,        // Thời gian chạy hiệu ứng (800ms = 0.8s)
        easing: 'ease-out',   // Độ trễ trước khi bắt đầu
        reset: false,         // false: chỉ chạy 1 lần khi cuộn tới; true: cuộn lên xuống chạy lại
        mobile: true
    });

    // Bắt đầu từ section dòng xe (#cars)
    sr.reveal('#cars .section-title', { origin: 'top', distance: '20px' });
    sr.reveal('#cars .car-card', { interval: 140 });
    sr.reveal('#cars .price-note', { delay: 150, distance: '16px' });

    // Các section nối tiếp phía dưới
    sr.reveal('#news .news-head', { origin: 'top', distance: '20px' });
    sr.reveal('#news .news-main', { origin: 'left', distance: '40px' });
    sr.reveal('#news .news-item', { interval: 120, origin: 'right', distance: '30px' });

    sr.reveal('#quote-form .quote-intro', { origin: 'left', distance: '36px' });
    sr.reveal('#quoteForm', { origin: 'right', distance: '36px', delay: 120 });
}
