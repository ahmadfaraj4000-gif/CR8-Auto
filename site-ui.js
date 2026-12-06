(function () {
  const consentKey = 'cr8-cookie-preference-v2';
  const pixelId = '1546625833950389';
  let advertisingEnabled = false;
  let pageViewSent = false;

  function setAdvertising(enabled) {
    advertisingEnabled = enabled;
    if (!enabled) {
      if (window.fbq) window.fbq('consent', 'revoke');
      return;
    }

    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      fbq.queue = [];
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      window.fbq = window._fbq = fbq;
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
      fbq('set', 'autoConfig', false, pixelId);
      fbq('init', pixelId);
    }
    window.fbq('consent', 'grant');
    if (!pageViewSent) {
      window.fbq('track', 'PageView');
      pageViewSent = true;
    }
  }

  window.addEventListener('cr8-booking-saved', () => {
    if (advertisingEnabled) window.fbq('track', 'Schedule');
  });

  function initMenu() {
    const header = document.querySelector('.shop-header');
    const trigger = header.querySelector('.shop-toggle');
    const menu = document.createElement('dialog');
    // Row-top coordinates in CSS pixels, measured from the visible viewport.
    const rowPositions = [[667, 60], [750, 99], [812, 140], [844, 163], [932, 230]];
    function alignFirstMenuRow() {
      if (!menu.open) return;
      const area = menu.querySelector('.menu-content');
      const height = menu.getBoundingClientRect().height;
      let top = rowPositions[0][1];
      for (let i = 1; i < rowPositions.length; i++) {
        const [low, start] = rowPositions[i - 1];
        const [high, end] = rowPositions[i];
        const fraction = Math.max(0, Math.min(1, (height - low) / (high - low)));
        top += fraction * (end - start);
      }
      const space = Math.max(0, top - area.getBoundingClientRect().top);
      area.style.setProperty('--menu-leading-space', space + 'px');
    }
    const rowObserver = new ResizeObserver(alignFirstMenuRow);
    rowObserver.observe(menu);
    menu.id = 'shop-menu';
    menu.setAttribute('aria-label', 'Site menu');
    const bar = document.createElement('div');
    bar.className = 'menu-bar';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'menu-close';
    close.setAttribute('aria-label', 'Close navigation');
    const menuLogo = header.querySelector('.brand-link').cloneNode(true);
    menuLogo.querySelector('img').src = 'logo-header-transparent.png';
    bar.append(menuLogo, close);
    const content = document.createElement('div');
    content.className = 'menu-content';
    const nav = header.querySelector('nav').cloneNode(true);
    nav.removeAttribute('id');
    nav.className = 'menu-links';
    nav.append(header.querySelector('#mobile-only-links').content.cloneNode(true));
    content.append(nav, header.querySelector('.header-estimate').cloneNode(true));
    content.append(header.querySelector('.shop-social').cloneNode(true));
    menu.append(bar, content);
    menu.insertAdjacentHTML('beforeend', '<p class="menu-credit"><span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a></p>');
    document.body.append(menu);

    function alignClose() {
      const rect = trigger.getBoundingClientRect();
      close.style.left = (rect.left + rect.width / 2) + 'px';
      close.style.top = (rect.top + rect.height / 2) + 'px';
    }
    function dismiss() {
      menu.close();
      document.documentElement.classList.remove('menu-open');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus({ preventScroll: true });
    }
    trigger.addEventListener('click', event => {
      menu.classList.toggle('keyboard-open', event.detail === 0);
      alignClose();
      menu.showModal();
      alignFirstMenuRow();
      rowObserver.observe(menu.querySelector('.menu-content'), {box: 'border-box'});
      menu.querySelector('.menu-content').scrollTop = 0;
      document.documentElement.classList.add('menu-open');
      trigger.setAttribute('aria-expanded', 'true');
      close.focus({ preventScroll: true });
    });
    close.addEventListener('click', dismiss);
    menu.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
    menu.addEventListener('click', event => { if (event.target.closest('a')) dismiss(); });
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      menu.classList.add('keyboard-open');
      const controls = menu.querySelectorAll('a, button');
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (!menu.open) return;
      if (trigger.offsetWidth) alignClose();
      else dismiss();
    });
  }

  function initFooter() {
    const mobile = matchMedia('(max-width: 640px)');
    const columns = document.querySelectorAll('.foot-column');
    function update() {
      columns.forEach(column => {
        const heading = column.querySelector('h2');
        const links = column.querySelector('ul');
        const existing = heading.querySelector('button');
        if (!mobile.matches) {
          if (existing) heading.textContent = existing.textContent;
          links.hidden = false;
          return;
        }
        if (existing) return;
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'foot-toggle';
        toggle.textContent = heading.textContent;
        toggle.setAttribute('aria-controls', links.id);
        toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('click', () => {
          links.hidden = !links.hidden;
          toggle.setAttribute('aria-expanded', String(!links.hidden));
        });
        heading.replaceChildren(toggle);
        links.hidden = true;
      });
    }
    update();
    mobile.addEventListener('change', update);
  }

  function initMotion() {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (isIntersecting) {
          target.classList.remove('await-reveal');
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.fade-up, .visit-panel').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight || el.contains(document.activeElement)) return;
      el.style.setProperty('--delay', (Array.from(el.parentNode.children).indexOf(el) % 3) * 90 + 'ms');
      el.classList.add('await-reveal');
      observer.observe(el);
    });
  }

  function buildCookieNotice() {
    const notice = document.createElement('section');
    notice.className = 'cookie-notice';
    notice.setAttribute('role', 'dialog');
    notice.setAttribute('aria-modal', 'false');
    notice.setAttribute('aria-labelledby', 'cookie-notice-title');
    notice.setAttribute('aria-describedby', 'cookie-notice-description');
    notice.innerHTML = `
      <div class="cookie-copy">
        <h2 id="cookie-notice-title">Your privacy choices</h2>
        <p id="cookie-notice-description">We save your choice. Allow Meta Pixel to measure visits and bookings from ads? Read our <a href="cookie-policy.html">Cookie Policy</a>.</p>
      </div>
      <div class="cookie-actions">
        <button type="button" data-cookie-choice="accepted">Accept optional</button>
        <button type="button" data-cookie-choice="essential">Reject optional</button>
      </div>
    `;
    notice.hidden = true;
    document.body.appendChild(notice);
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--consent-space', notice.hidden ? '0px' : (notice.offsetHeight + 18) + 'px');
    }).observe(notice);

    let returnFocus = null;
    const open = (fromSettings = false) => {
      notice.hidden = false;
      if (fromSettings) {
        returnFocus = document.activeElement;
        notice.querySelector('button').focus({ preventScroll: true });
      }
    };
    const close = (choice) => {
      localStorage.setItem(consentKey, choice);
      notice.hidden = true;
      setAdvertising(choice === 'accepted');
      if (returnFocus) {
        returnFocus.focus({ preventScroll: true });
        returnFocus = null;
      }
    };

    notice.querySelectorAll('[data-cookie-choice]').forEach((button) => {
      button.addEventListener('click', () => close(button.dataset.cookieChoice));
    });
    document.querySelectorAll('[data-cookie-settings]').forEach((button) => {
      button.addEventListener('click', () => open(true));
    });

    const savedChoice = localStorage.getItem(consentKey);
    if (savedChoice === 'accepted') setAdvertising(true);
    else if (savedChoice !== 'essential') open();
    window.addEventListener('storage', (event) => {
      if (event.key === consentKey || event.key === null) {
        setAdvertising(localStorage.getItem(consentKey) === 'accepted');
      }
    });
  }

  function init() {
    initMenu();
    initFooter();
    initMotion();
    buildCookieNotice();
    document.querySelectorAll('#yr').forEach((year) => {
      year.textContent = new Date().getFullYear();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
