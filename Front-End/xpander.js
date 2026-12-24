// ---------- Chuyển trang nội bộ ----------
(function () {
  const root = document.documentElement;
  const duration = 220;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const style = document.createElement('style');
  style.textContent = `
    @keyframes site-page-enter {
      from { opacity: 0; transform: translateX(1rem); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes site-page-leave {
      from { opacity: 1; transform: translateX(0); }
      to { opacity: 0; transform: translateX(-1rem); }
    }

    html.site-page-enter {
      animation: site-page-enter ${duration}ms ease both;
    }

    html.site-page-leave {
      animation: site-page-leave ${duration}ms ease both;
      pointer-events: none;
    }
  `;
  document.head.append(style);

  if (!prefersReducedMotion.matches) {
    root.classList.add('site-page-enter');
  }

  window.addEventListener('pageshow', (event) => {
    root.classList.remove('site-page-leave');
    if (!event.persisted || prefersReducedMotion.matches) return;

    root.classList.remove('site-page-enter');
    requestAnimationFrame(() => root.classList.add('site-page-enter'));
  });

  document.addEventListener('click', (event) => {
    if (
      prefersReducedMotion.matches ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return;

    const target = event.target;
    if (!(target instanceof Element)) return;

    const link = target.closest('a[href]');
    if (!link || link.hasAttribute('download')) return;

    const linkTarget = link.getAttribute('target');
    if (linkTarget && linkTarget.toLowerCase() !== '_self') return;

    const destination = new URL(link.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      (destination.pathname === window.location.pathname &&
        destination.search === window.location.search)
    ) return;

    event.preventDefault();
    root.classList.remove('site-page-enter');
    root.classList.add('site-page-leave');
    window.setTimeout(() => window.location.assign(destination.href), duration);
  });
})();

const mainPhoto = document.getElementById('mainPhoto');
const thumbButtons = document.querySelectorAll('.thumbs button');

thumbButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (!mainPhoto || !button.dataset.src) return;
    mainPhoto.src = button.dataset.src;
    thumbButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    thumbButtons.forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    const thumbnail = button.querySelector('img');
    if (thumbnail) mainPhoto.alt = thumbnail.alt;
  });
});

const navToggle = document.querySelector('.nav-toggle');
const mainNav = document.getElementById('mainNav');

if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const dropdownToggle = document.querySelector('.dropdown-toggle');
const dropdown = document.querySelector('.dropdown');

if (dropdownToggle && dropdown) {
  dropdownToggle.addEventListener('click', () => {
    const open = dropdown.classList.toggle('open');
    dropdownToggle.setAttribute('aria-expanded', String(open));
  });
}

const form = document.getElementById('quoteForm');
const formMsg = document.getElementById('formMsg');

if (form && formMsg && document.getElementById('mainPhoto')) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = form.elements.name;
    const phone = form.elements.phone;
    const phoneOk = /^0\d{9}$/.test(phone.value.replace(/\s/g, ''));

    name.classList.toggle('invalid', !name.value.trim());
    phone.classList.toggle('invalid', !phoneOk);

    if (!name.value.trim() || !phoneOk) {
      formMsg.className = 'form-msg err';
      formMsg.textContent = 'Vui lòng nhập họ tên và số điện thoại gồm 10 số (bắt đầu bằng 0).';
      (!name.value.trim() ? name : phone).focus();
      return;
    }

    formMsg.className = 'form-msg ok';
    formMsg.textContent = 'Đã gửi thông tin. Tư vấn viên sẽ gọi lại cho bạn sớm nhất.';
    form.reset();
  });
}