// =======================================================
// Utility: DOM Ready
// =======================================================
function onReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();
  }
}

// =======================================================
// Theme Toggle with localStorage
// =======================================================
const THEME_KEY = "portfolio-theme";

function applyTheme(theme) {
  const html = document.documentElement;
  html.setAttribute("data-theme", theme);
  const toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }
}

function getPreferredTheme() {
  const stored = window.localStorage.getItem(THEME_KEY);
  if (stored === "dark" || stored === "light") return stored;
  // Default to light mode when there is no stored preference
  return "light";
}

function initThemeToggle() {
  const current = getPreferredTheme();
  applyTheme(current);

  const toggle = document.querySelector(".theme-toggle");
  if (!toggle) return;

  toggle.addEventListener("click", () => {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    window.localStorage.setItem(THEME_KEY, next);
  });
}

// =======================================================
// Smooth Scroll for CTA buttons
// =======================================================
function initSmoothScroll() {
  const triggers = document.querySelectorAll("[data-scroll-target]");
  if (!triggers.length) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selector = btn.getAttribute("data-scroll-target");
      if (!selector) return;
      const target = document.querySelector(selector);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// =======================================================
// Intersection Observer for Scroll Reveal
// =======================================================
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -60px 0px"
    }
  );

  elements.forEach((el) => observer.observe(el));
}

// =======================================================
// Skills Panel: interactive, analytic display
// =======================================================
function buildSkillPanel(data) {
  const container = document.createElement("div");
  container.className = "skills-panel-inner";

  const title = document.createElement("h3");
  title.className = "skills-panel-title";
  title.textContent = data.title;

  const summary = document.createElement("p");
  summary.className = "skills-panel-summary";
  summary.textContent = data.summary;

  const list = document.createElement("ul");
  list.className = "skills-panel-list";
  data.bullets.forEach((b) => {
    const li = document.createElement("li");
    li.textContent = b;
    list.appendChild(li);
  });

  const barsWrapper = document.createElement("div");
  barsWrapper.className = "skill-bars";

  data.levels.forEach((lvl) => {
    const bar = document.createElement("div");
    bar.className = "skill-bar";

    const row = document.createElement("div");
    row.className = "skill-bar-label-row";

    const label = document.createElement("span");
    label.textContent = lvl.label;

    const value = document.createElement("span");
    value.textContent = `${lvl.value}%`;

    row.append(label, value);

    const track = document.createElement("div");
    track.className = "skill-bar-track";

    const fill = document.createElement("div");
    fill.className = "skill-bar-fill";
    fill.dataset.targetWidth = String(lvl.value);

    track.appendChild(fill);
    bar.append(row, track);
    barsWrapper.appendChild(bar);
  });

  container.append(title, summary, list, barsWrapper);
  return container;
}

function animateSkillBars(panel) {
  const fills = panel.querySelectorAll(".skill-bar-fill");
  fills.forEach((fill) => {
    const value = Number(fill.dataset.targetWidth || "0");
    requestAnimationFrame(() => {
      fill.style.width = `${value}%`;
    });
  });
}

function initSkills() {
  const dataEl = document.getElementById("skills-data");
  const panelContainer = document.querySelector(".skills-panel");
  const pills = document.querySelectorAll(".skill-pill");

  if (!dataEl || !panelContainer || !pills.length) return;

  /** @type {Record<string, any>} */
  const skillsData = JSON.parse(dataEl.textContent || "{}");

  function setActiveSkill(key) {
    const data = skillsData[key];
    if (!data) return;

    pills.forEach((pill) => {
      const isActive = pill.dataset.skill === key;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    const newPanel = buildSkillPanel(data);
    panelContainer.innerHTML = "";
    panelContainer.appendChild(newPanel);

    // trigger bar animation
    animateSkillBars(newPanel);
  }

  // initial state
  setActiveSkill("html");

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const key = pill.dataset.skill;
      if (!key) return;
      setActiveSkill(key);
    });

    pill.addEventListener("keydown", (event) => {
      // allow left/right arrow navigation for accessibility
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const currentIndex = Array.from(pills).indexOf(pill);
      if (currentIndex === -1) return;

      const direction = event.key === "ArrowRight" ? 1 : -1;
      let nextIndex = currentIndex + direction;
      if (nextIndex < 0) nextIndex = pills.length - 1;
      if (nextIndex >= pills.length) nextIndex = 0;

      const nextPill = pills[nextIndex];
      nextPill.focus();
      const key = nextPill.dataset.skill;
      if (key) setActiveSkill(key);
    });
  });
}

// =======================================================
// Contact Form Validation
// =======================================================
function validateEmail(email) {
  // Simple, pragmatic pattern (not perfect, but robust enough)
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

function initContactForm() {
  const form = document.querySelector(".contact-form");
  if (!form) return;

  const statusEl = form.querySelector(".form-status");

  function setError(fieldName, message) {
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearErrors() {
    form.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();
    if (statusEl) statusEl.textContent = "";

    const name = /** @type {HTMLInputElement} */ (form.querySelector("#name"));
    const email = /** @type {HTMLInputElement} */ (form.querySelector("#email"));
    const message = /** @type {HTMLTextAreaElement} */ (form.querySelector("#message"));

    let valid = true;

    if (!name.value.trim()) {
      setError("name", "Please enter your name.");
      valid = false;
    }

    if (!email.value.trim()) {
      setError("email", "Please enter your email.");
      valid = false;
    } else if (!validateEmail(email.value.trim())) {
      setError("email", "Please enter a valid email address.");
      valid = false;
    }

    if (!message.value.trim()) {
      setError("message", "Please share a brief message.");
      valid = false;
    } else if (message.value.trim().length < 10) {
      setError("message", "Message should be at least 10 characters.");
      valid = false;
    }

    if (!valid) {
      if (statusEl) {
        statusEl.textContent = "There are a few issues to review.";
      }
      return;
    }

    // At this point you could integrate with an email API or backend.
    if (statusEl) {
      statusEl.textContent = "Thanks for reaching out — I’ll respond shortly.";
    }
    form.reset();
  });
}

// =======================================================
// Misc: Dynamic year in footer
// =======================================================
function initYear() {
  const el = document.getElementById("year");
  if (el) {
    el.textContent = String(new Date().getFullYear());
  }
}

// =======================================================
// Boot
// =======================================================
onReady(() => {
  initThemeToggle();
  initSmoothScroll();
  initScrollReveal();
  initSkills();
  initContactForm();
  initYear();
});

