/* ============================================
   MANDFAR GROUP — MAIN JAVASCRIPT
   ============================================ */

// ── Page Loader ──────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('page-loader');
    if (loader) loader.classList.add('loaded');
  }, 1800);
});

// ── Custom Cursor ─────────────────────────────
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  if (cursor) { cursor.style.left = mouseX + 'px'; cursor.style.top = mouseY + 'px'; }
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  if (follower) { follower.style.left = followerX + 'px'; follower.style.top = followerY + 'px'; }
  requestAnimationFrame(animateFollower);
}
animateFollower();

document.querySelectorAll('a, button, [data-hover]').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});
document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
document.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));

// ── Navigation ────────────────────────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');

window.addEventListener('scroll', () => {
  if (navbar) {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
}, { passive: true });

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });
}

// Close mobile nav on link click
document.querySelectorAll('.mobile-nav a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger?.classList.remove('open');
    mobileNav?.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ── Scroll Reveal ─────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
  revealObserver.observe(el);
});

// ── Counter Animation ─────────────────────────
function animateCounter(el, target, suffix = '', duration = 2000) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      animateCounter(el, target, suffix);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-counter]').forEach(el => counterObserver.observe(el));

// ── Partners Track Cloning ────────────────────
const track = document.querySelector('.partners-track');
if (track) {
  track.innerHTML = track.innerHTML + track.innerHTML;;
}

// ── Services Tabs ─────────────────────────────
document.querySelectorAll('.services-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.services-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.services-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    const content = document.getElementById(target);
    if (content) content.classList.add('active');
  });
});

// ── Magnetic Buttons ──────────────────────────
document.querySelectorAll('.btn-primary, .btn-outline, .btn-nav').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

// ── Parallax on scroll ────────────────────────
const parallaxEls = document.querySelectorAll('[data-parallax]');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  parallaxEls.forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.3;
    const rect = el.getBoundingClientRect();
    const offset = (rect.top + scrollY) - window.innerHeight / 2;
    el.style.transform = `translateY(${offset * speed}px)`;
  });
}, { passive: true });

// ── Active nav link ───────────────────────────
const currentPath = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPath || (currentPath === '' && href === 'index.html')) {
    link.classList.add('nav-active');
  }
});

// ── Form submission ───────────────────────────
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('[type="submit"]');
    const original = btn.innerHTML;
    btn.innerHTML = '<span>Message Sent!</span> ✓';
    btn.style.background = 'var(--green-dark)';
    setTimeout(() => {
      btn.innerHTML = original;
      btn.style.background = '';
      contactForm.reset();
    }, 3000);
  });
}

// ── Image hover tilt ──────────────────────────
document.querySelectorAll('.division-card, .project-card, .team-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-8px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

  (function () {
    var i = 0;
    var track = document.getElementById("cwt");
    var total = track.children.length;
    setInterval(function () {
      i = (i + 1) % total;
      track.style.transform = "translateY(-" + (i * 1) + "em)";
    }, 2000);
  })();

// ── Social Media New-Post Notifier ────────────
(function () {
  // ── Config ──────────────────────────────────
  const SOCIAL_JSON_URL  = '/social_data.json';  // path relative to public_html root
  const POLL_INTERVAL_MS = 5 * 60 * 1000;        // re-check every 5 minutes
  const TOAST_DURATION   = 7000;                  // ms before auto-dismiss
  const LS_PREFIX        = 'mandfar_social_seen_'; // localStorage key prefix

  // Platform display config
  const PLATFORMS = {
    instagram: {
      label:    'Instagram',
      class:    'toast-instagram',
      dotColor: '#e6683c',
      icon:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                   <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                   <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                   <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                 </svg>`,
    },
    facebook: {
      label:    'Facebook',
      class:    'toast-facebook',
      dotColor: '#1877F2',
      icon:     `<svg viewBox="0 0 24 24" fill="currentColor">
                   <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
                 </svg>`,
    },
    linkedin: {
      label:    'LinkedIn',
      class:    'toast-linkedin',
      dotColor: '#0A66C2',
      icon:     `<svg viewBox="0 0 24 24" fill="currentColor">
                   <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/>
                   <circle cx="4" cy="4" r="2"/>
                 </svg>`,
    },
  };

  // ── Helpers ─────────────────────────────────
  function getSeenId(platform) {
    return localStorage.getItem(LS_PREFIX + platform) || null;
  }

  function markSeen(platform, id) {
    localStorage.setItem(LS_PREFIX + platform, String(id));
  }

  function timeAgo(isoString) {
    if (!isoString) return '';
    const diff = Date.now() - new Date(isoString).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)  return 'Just now';
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    return Math.floor(h / 24) + 'd ago';
  }

  // ── Toast renderer ───────────────────────────
  function showToast(platform, post) {
    const container = document.getElementById('social-toast-container');
    if (!container) return;

    const cfg     = PLATFORMS[platform];
    const snippet = (post.snippet || 'View our latest post →').slice(0, 80);
    const url     = post.url || '#';

    const toast = document.createElement('a');
    toast.href   = url;
    toast.target = '_blank';
    toast.rel    = 'noopener';
    toast.className = `social-toast ${cfg.class}`;
    toast.setAttribute('aria-label', `New ${cfg.label} post`);
    toast.innerHTML = `
      <div class="social-toast-icon">${cfg.icon}</div>
      <div class="social-toast-body">
        <div class="social-toast-label">New ${cfg.label} Post</div>
        <div class="social-toast-text">${snippet}</div>
        <div class="social-toast-time">${timeAgo(post.published_at)}</div>
      </div>
      <button class="social-toast-close" aria-label="Dismiss" onclick="event.preventDefault();event.stopPropagation();this.closest('.social-toast').dispatchEvent(new CustomEvent('dismiss'))">✕</button>
      <div class="social-toast-progress" style="animation-duration:${TOAST_DURATION}ms"></div>
    `;

    // Add new-post indicator dot on the side panel button
    const panelBtn = document.querySelector(`.social-panel-${platform}`);
    if (panelBtn && !panelBtn.querySelector('.social-new-dot')) {
      const dot = document.createElement('span');
      dot.className = 'social-new-dot';
      panelBtn.appendChild(dot);
    }

    function dismiss() {
      toast.classList.add('dismissing');
      setTimeout(() => toast.remove(), 380);
      // Remove dot after user notices
      if (panelBtn) panelBtn.querySelector('.social-new-dot')?.remove();
    }

    toast.addEventListener('dismiss', dismiss);
    const autoTimer = setTimeout(dismiss, TOAST_DURATION);
    toast.addEventListener('click', () => clearTimeout(autoTimer));
    toast.addEventListener('mouseenter', () => clearTimeout(autoTimer));

    container.appendChild(toast);
  }

  // ── Fetch & diff logic ────────────────────────
  async function checkForNewPosts() {
    let data;
    try {
      const res = await fetch(SOCIAL_JSON_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      data = await res.json();
    } catch {
      return; // silently fail if file missing or network error
    }

    ['instagram', 'facebook', 'linkedin'].forEach(platform => {
      const post = data[platform];
      if (!post || !post.id) return;
      const seenId = getSeenId(platform);
      if (String(post.id) !== String(seenId)) {
        // Only show toast if we've seen *something* before (not first-ever visit)
        if (seenId !== null) {
          showToast(platform, post);
        }
        markSeen(platform, post.id);
      }
    });
  }

  // ── Init ─────────────────────────────────────
  checkForNewPosts();
  setInterval(checkForNewPosts, POLL_INTERVAL_MS);

})();
