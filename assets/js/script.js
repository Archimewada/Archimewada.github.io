/**
 * Portfolio Scripts — Archi Mistri
 * Phase 2: Theme Toggle, Sticky Navbar Scrollspy, Smooth Scrolling,
 *          Hero Typing Animation & Profile Image Fallback
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initNavbarBehavior();
  initTypingAnimation();
  initProfileImageFallback();
  renderProjects();
  initScrollReveal();
});

/**
 * Dark / Light theme toggle persisted in localStorage,
 * defaulting to the user's system color-scheme preference.
 */
function initThemeToggle() {
  const THEME_KEY = 'portfolio-theme';
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const toggleIcon = document.getElementById('theme-toggle-icon');

  if (!toggleBtn || !toggleIcon) return;

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);

    const isDark = theme === 'dark';
    toggleIcon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    toggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Switch to light theme' : 'Switch to dark theme'
    );
    toggleBtn.setAttribute('aria-pressed', String(!isDark));
  }

  // Sync UI state with the initial theme resolved in <head>
  const initialTheme =
    getSavedTheme() || (mediaQuery.matches ? 'dark' : 'light');
  applyTheme(initialTheme);

  toggleBtn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';

    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors (e.g., private browsing restrictions)
    }

    applyTheme(next);
  });

  // Follow system preference changes when the user has not explicitly saved a choice
  mediaQuery.addEventListener('change', (event) => {
    if (!getSavedTheme()) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
}

/**
 * Sticky navbar elevation, smooth anchor scrolling, mobile menu collapse,
 * and active link highlighting on scroll.
 */
function initNavbarBehavior() {
  const header = document.getElementById('site-header');
  const navCollapseEl = document.getElementById('primaryNav');
  const navLinks = Array.from(
    document.querySelectorAll('.site-navbar .nav-link[href^="#"]')
  );
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Smooth scrolling for in-page links + auto-collapse mobile menu
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      const headerOffset = header ? header.offsetHeight : 0;
      const targetTop =
        targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      if (navCollapseEl && navCollapseEl.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(navCollapseEl).hide();
      }
    });
  });

  function setActiveLink(activeId) {
    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateOnScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    if (!sections.length) return;

    const headerHeight = header ? header.offsetHeight : 0;
    const scrollMarker = window.scrollY + headerHeight + 36;
    let currentId = sections[0].id;

    for (const section of sections) {
      if (section.offsetHeight === 0) continue;
      if (scrollMarker >= section.offsetTop) {
        currentId = section.id;
      }
    }

    // Ensure last non-empty section activates when scrolled to the bottom
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;
    if (atBottom) {
      const nonEmptySections = sections.filter((s) => s.offsetHeight > 0);
      if (nonEmptySections.length) {
        currentId = nonEmptySections[nonEmptySections.length - 1].id;
      }
    }

    setActiveLink(currentId);
  }

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();
}

/**
 * Typing animation for the Hero role subtitle.
 */
function initTypingAnimation() {
  const roleEl = document.getElementById('typed-role');
  if (!roleEl) return;

  const titles = [
    'Full-Stack .NET Developer',
    'ASP.NET Core Developer',
    'AI-Integrated Web Apps',
  ];

  // Keep static first title for users who prefer reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    roleEl.textContent = titles[0];
    return;
  }

  let titleIndex = 0;
  let charIndex = titles[0].length;
  let isDeleting = true;

  const TYPE_SPEED_MS = 65;
  const DELETE_SPEED_MS = 38;
  const HOLD_TYPED_MS = 1800;
  const HOLD_EMPTY_MS = 350;

  function step() {
    const currentTitle = titles[titleIndex];

    if (isDeleting) {
      charIndex -= 1;
      roleEl.textContent = currentTitle.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        titleIndex = (titleIndex + 1) % titles.length;
        window.setTimeout(step, HOLD_EMPTY_MS);
        return;
      }

      window.setTimeout(step, DELETE_SPEED_MS);
    } else {
      charIndex += 1;
      roleEl.textContent = currentTitle.slice(0, charIndex);

      if (charIndex === currentTitle.length) {
        isDeleting = true;
        window.setTimeout(step, HOLD_TYPED_MS);
        return;
      }

      window.setTimeout(step, TYPE_SPEED_MS);
    }
  }

  // Pause briefly on the initial title before starting the delete/cycle loop
  window.setTimeout(step, HOLD_TYPED_MS);
}

/**
 * Gracefully displays the monogram fallback if assets/images/profile.jpg
 * is missing or fails to load.
 */
function initProfileImageFallback() {
  const frame = document.getElementById('profile-avatar-frame');
  const img = document.getElementById('profile-image');
  if (!frame || !img) return;

  attachImageFallback(frame, img);
}

/**
 * Subtle scroll-reveal animations powered by IntersectionObserver.
 */
function initScrollReveal() {
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Apply optional per-element stagger delay from data-reveal-delay (ms)
  revealElements.forEach((el) => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) {
      el.style.setProperty('--reveal-delay', `${delay}ms`);
    }
  });

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * Portfolio project entries. Add new objects here to render additional cards.
 */
const PROJECTS_DATA = [
  {
    title: 'SmartCollegeERP (2026)',
    image: 'assets/images/smartcollegeerp.png',
    description:
      'Full-stack secure enterprise ERP web app built with ASP.NET Core MVC, Web API, and PostgreSQL using Clean Architecture, the repository pattern, RBAC, and ASP.NET Identity. Integrates Google Gemini LLM for a context-aware smart assistant.',
    stack: [
      '.NET 8',
      'ASP.NET Core MVC/API',
      'C#',
      'EF Core',
      'PostgreSQL',
      'ASP.NET Identity',
      'Bootstrap 5',
      'JavaScript',
      'Gemini API',
    ],
    githubUrl: 'https://github.com/Archimewada/SmartCollegeERP.git',
    liveDemoUrl: '',
  },
  {
    title: 'Digital Lead Integration Portal (2026)',
    image: 'assets/images/digital-lead-portal.png',
    description:
      'Full-stack B2B portal to manage industrial customer inquiries and product catalog requests, with a login-gated Energy Saving Calculator to estimate utility bill savings. Features an automated SMTP email engine and responsive frontend with basic SEO metadata.',
    stack: [
      '.NET Core MVC',
      'C#',
      'SQL Server',
      'Bootstrap 5',
      'JavaScript',
      'SMTP',
      'Git',
    ],
    githubUrl: 'https://github.com/Archimewada/IndustrialProject1.git',
    liveDemoUrl: '',
  },
];

/**
 * Attaches load/error listeners so missing project screenshots fall back cleanly.
 */
function attachImageFallback(container, img) {
  const showImage = () => {
    container.classList.add('has-image');
    container.classList.remove('is-fallback');
  };

  const showFallback = () => {
    container.classList.remove('has-image');
    container.classList.add('is-fallback');
  };

  img.addEventListener('load', () => {
    if (img.naturalWidth > 0) {
      showImage();
    } else {
      showFallback();
    }
  });

  img.addEventListener('error', showFallback);

  if (img.complete) {
    if (img.naturalWidth > 0) {
      showImage();
    } else {
      showFallback();
    }
  }
}

/**
 * Builds a single responsive project card element from a project data object.
 */
function createProjectCard(project, index) {
  const col = document.createElement('div');
  col.className = 'col-12 col-lg-6';

  const card = document.createElement('article');
  card.className = 'project-card reveal';
  card.setAttribute('data-reveal-delay', String((index % 2) * 100 + 60));

  // Media preview with fallback
  const media = document.createElement('div');
  media.className = 'project-media';

  const img = document.createElement('img');
  img.src = project.image;
  img.alt = `${project.title} screenshot`;
  img.className = 'project-img';
  img.loading = 'lazy';

  const fallback = document.createElement('div');
  fallback.className = 'project-img-fallback';
  fallback.setAttribute('aria-hidden', 'true');

  const fallbackIcon = document.createElement('i');
  fallbackIcon.className = 'bi bi-window-stack';

  const fallbackTitle = document.createElement('span');
  fallbackTitle.className = 'project-fallback-title';
  fallbackTitle.textContent = project.title;

  const fallbackLabel = document.createElement('span');
  fallbackLabel.className = 'project-fallback-label';
  fallbackLabel.textContent = 'Preview Coming Soon';

  fallback.append(fallbackIcon, fallbackTitle, fallbackLabel);
  media.append(img, fallback);
  attachImageFallback(media, img);

  // Card body
  const body = document.createElement('div');
  body.className = 'project-body';

  const title = document.createElement('h3');
  title.className = 'project-title';
  title.textContent = project.title;

  const description = document.createElement('p');
  description.className = 'project-description';
  description.textContent = project.description;

  const techList = document.createElement('ul');
  techList.className = 'project-tech-list';
  techList.setAttribute('aria-label', `${project.title} tech stack`);

  project.stack.forEach((tech) => {
    const item = document.createElement('li');
    item.className = 'project-tech-badge';
    item.textContent = tech;
    techList.appendChild(item);
  });

  // Action buttons
  const actions = document.createElement('div');
  actions.className = 'project-actions';

  if (project.githubUrl && project.githubUrl.trim()) {
    const githubBtn = document.createElement('a');
    githubBtn.href = project.githubUrl.trim();
    githubBtn.target = '_blank';
    githubBtn.rel = 'noopener noreferrer';
    githubBtn.className = 'btn btn-project-github d-inline-flex align-items-center gap-2';
    githubBtn.innerHTML = '<i class="bi bi-github" aria-hidden="true"></i><span>GitHub</span>';
    actions.appendChild(githubBtn);
  }

  if (project.liveDemoUrl && project.liveDemoUrl.trim()) {
    const demoBtn = document.createElement('a');
    demoBtn.href = project.liveDemoUrl.trim();
    demoBtn.target = '_blank';
    demoBtn.rel = 'noopener noreferrer';
    demoBtn.className = 'btn btn-project-demo d-inline-flex align-items-center gap-2';
    demoBtn.innerHTML =
      '<i class="bi bi-box-arrow-up-right" aria-hidden="true"></i><span>Live Demo</span>';
    actions.appendChild(demoBtn);
  }

  body.append(title, description, techList, actions);
  card.append(media, body);
  col.appendChild(card);

  return col;
}

/**
 * Renders all entries from PROJECTS_DATA into #projects-grid.
 */
function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const fragment = document.createDocumentFragment();
  PROJECTS_DATA.forEach((project, index) => {
    fragment.appendChild(createProjectCard(project, index));
  });

  grid.replaceChildren(fragment);
}
