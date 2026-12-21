const VALID_LAYOUTS = ["executive", "bento", "editorial"];
const DEFAULT_STORAGE_KEY = "mh_default_layout";
const LANG_STORAGE_KEY = "mh_lang";

const TYPE_PHRASES = {
  en: [
    "IT Manager",
    "Digital Transformation Leader",
    "Cloud & ERP Strategist",
    "IT Governance & PMO Lead",
  ],
  ar: [
    "مدير تقنية المعلومات",
    "قائد التحول الرقمي",
    "خبير السحابة وأنظمة ERP",
    "قائد الحوكمة والمشاريع",
  ],
};

const root = document.documentElement;
const layouts = document.querySelectorAll("button[data-layout]");
const menu = document.querySelector("#menu");
const links = document.querySelector("nav");
const header = document.querySelector("header");
const language = document.querySelector("#language");
const typedRole = document.querySelector("#typedRole");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const url = new URL(location.href);

let typeTimer = null;
let typeRunId = 0;

function stopTyping() {
  typeRunId += 1;
  clearTimeout(typeTimer);
  typeTimer = null;
}

function startTyping(lang) {
  stopTyping();
  if (!typedRole) return;
  const phrases = TYPE_PHRASES[lang === "ar" ? "ar" : "en"];
  if (reducedMotion.matches) {
    typedRole.textContent = phrases[0];
    return;
  }

  const runId = typeRunId;
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  typedRole.textContent = "";

  const tick = () => {
    if (runId !== typeRunId) return;
    const word = phrases[phraseIndex];

    if (!deleting) {
      charIndex += 1;
      typedRole.textContent = word.slice(0, charIndex);
      if (charIndex >= word.length) {
        deleting = true;
        typeTimer = setTimeout(tick, 1800);
        return;
      }
      typeTimer = setTimeout(tick, lang === "ar" ? 68 : 54);
    } else {
      charIndex -= 1;
      typedRole.textContent = word.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeTimer = setTimeout(tick, 280);
        return;
      }
      typeTimer = setTimeout(tick, lang === "ar" ? 38 : 28);
    }
  };

  typeTimer = setTimeout(tick, 180);
}

if (reducedMotion.addEventListener) {
  reducedMotion.addEventListener("change", () => startTyping(root.lang));
}

function isValidLayout(value) {
  return VALID_LAYOUTS.includes(value);
}

function getStoredDefaultLayout() {
  try {
    const stored = localStorage.getItem(DEFAULT_STORAGE_KEY);
    return isValidLayout(stored) ? stored : null;
  } catch {
    return null;
  }
}

function getStoredLanguage() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    return stored === "ar" || stored === "en" ? stored : null;
  } catch {
    return null;
  }
}

function setLayout(layout) {
  const safeLayout = isValidLayout(layout) ? layout : "executive";
  root.dataset.layout = safeLayout;
  const firstSection = safeLayout === "editorial" ? "journey" : "pillars";
  const details = document.querySelector(".details");
  const targetSection = document.getElementById(firstSection);
  if (details && targetSection) details.prepend(targetSection);
  const firstLink = links?.querySelector('a[href="#' + firstSection + '"]');
  if (links?.firstElementChild && firstLink) links.firstElementChild.after(firstLink);
  layouts.forEach((button) => button.setAttribute("aria-pressed", button.dataset.layout === safeLayout));
  updateNav();
}

function setLanguage(lang) {
  const safeLang = lang === "ar" ? "ar" : "en";
  root.lang = safeLang;
  root.dir = safeLang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-en]").forEach((el) => {
    const next = el.dataset[safeLang];
    if (next !== undefined) el.textContent = next;
  });
  const langLabel = language.querySelector("span");
  if (langLabel) langLabel.textContent = safeLang === "ar" ? "English" : "العربية";
  startTyping(safeLang);
  updateNav();
}

function saveParam(key, value) {
  const current = new URL(location.href);
  current.searchParams.set(key, value);
  history.replaceState(null, "", current);
}

layouts.forEach(
  (button) =>
    (button.onclick = () => {
      setLayout(button.dataset.layout);
      saveParam("layout", root.dataset.layout);
      window.scrollTo({ top: 0, behavior: "instant" });
      history.replaceState(null, "", location.pathname + location.search);
      toggleMenu(false);
    }),
);

language.onclick = () => {
  const next = root.lang === "en" ? "ar" : "en";
  setLanguage(next);
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {}
  saveParam("lang", next);
};

function toggleMenu(open) {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}

menu.onclick = () => toggleMenu(!links.classList.contains("open"));

links.querySelectorAll("a").forEach((anchor) => {
  anchor.addEventListener("click", () => toggleMenu(false));
});

document.addEventListener("click", (e) => {
  if (!header.contains(e.target)) toggleMenu(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && links.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

function updateNav() {
  let nearest = -Infinity;
  let active;
  for (const a of links.children) {
    const target = document.querySelector(a.hash);
    if (!target) continue;
    const y = target.getBoundingClientRect().top;
    if ((scrollY > 5 || a.hash === "#home") && y <= 140 && y > nearest) {
      active = a;
      nearest = y;
    }
  }
  if (innerHeight + scrollY >= root.scrollHeight - 2) active = links.lastElementChild;
  for (const a of links.children) {
    if (a === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  }
}

window.addEventListener("scroll", updateNav, { passive: true });
window.addEventListener("resize", updateNav);

/* Certificate preview dialog */
const certDialog = document.querySelector("#certDialog");
if (certDialog) {
  document.querySelectorAll("[data-file]").forEach(
    (button) =>
      (button.onclick = () => {
        const image = certDialog.querySelector("img");
        image.src = button.dataset.file;
        image.alt = button.querySelector("span").firstChild.textContent.trim();
        certDialog.querySelector("strong").textContent = image.alt;
        certDialog.showModal();
      }),
  );
  certDialog.querySelector("button").onclick = () => certDialog.close();
  certDialog.onclick = (e) => {
    if (e.target === certDialog) certDialog.close();
  };
}

/* Style-matched CV PDF preview & print/export dialog */
const cvDialog = document.querySelector("#cvDialog");
const cvPreviewFrame = document.querySelector("#cvPreviewFrame");
const cvStyleButtons = document.querySelectorAll("[data-cv-style]");
const cvLangBtn = document.querySelector("#cvLangBtn");
const cvPrintBtn = document.querySelector("#cvPrintBtn");
const cvCloseBtn = document.querySelector("#cvCloseBtn");

let cvStyle = "executive";
let cvLang = "en";

function renderCvPreview() {
  if (!window.MaherCV || !cvPreviewFrame) return;
  cvStyleButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cvStyle === cvStyle)));
  if (cvLangBtn) cvLangBtn.textContent = cvLang === "ar" ? "English" : "العربية";
  const html = window.MaherCV.buildCvDocument(cvStyle, cvLang);
  cvPreviewFrame.srcdoc = html;
}

if (cvDialog && cvPreviewFrame) {
  document.querySelectorAll(".cv-trigger").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      if (!window.MaherCV) return;
      e.preventDefault();
      cvStyle = isValidLayout(root.dataset.layout) ? root.dataset.layout : "executive";
      cvLang = root.lang === "ar" ? "ar" : "en";
      renderCvPreview();
      cvDialog.showModal();
    });
  });

  cvStyleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      cvStyle = btn.dataset.cvStyle;
      renderCvPreview();
    });
  });

  if (cvLangBtn) {
    cvLangBtn.addEventListener("click", () => {
      cvLang = cvLang === "en" ? "ar" : "en";
      renderCvPreview();
    });
  }

  if (cvPrintBtn) {
    cvPrintBtn.addEventListener("click", () => {
      if (!window.MaherCV) return;
      const html = window.MaherCV.buildCvDocument(cvStyle, cvLang);
      window.MaherCV.printHtmlAsPdf(html);
    });
  }

  if (cvCloseBtn) {
    cvCloseBtn.addEventListener("click", () => cvDialog.close());
  }

  cvDialog.addEventListener("click", (e) => {
    if (e.target === cvDialog) cvDialog.close();
  });
}

document.querySelector("#year").textContent = new Date().getFullYear();

const queryLayout = url.searchParams.get("layout");
const storedLayout = getStoredDefaultLayout();
const initialLayout = isValidLayout(queryLayout)
  ? queryLayout
  : storedLayout || root.dataset.layout || "executive";
setLayout(initialLayout);

const queryLang = url.searchParams.get("lang");
const initialLang = queryLang === "ar" || queryLang === "en" ? queryLang : getStoredLanguage() || "en";
setLanguage(initialLang);

if (!isValidLayout(queryLayout) && !storedLayout) {
  fetch("site-config.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((config) => {
      if (config && isValidLayout(config.defaultLayout) && config.defaultLayout !== root.dataset.layout) {
        setLayout(config.defaultLayout);
      }
    })
    .catch(() => {});
}

window.addEventListener("storage", (e) => {
  if (e.key === DEFAULT_STORAGE_KEY && !new URL(location.href).searchParams.get("layout")) {
    if (isValidLayout(e.newValue)) {
      setLayout(e.newValue);
    } else {
      fetch("site-config.json", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((config) => setLayout(config?.defaultLayout || "executive"))
        .catch(() => setLayout("executive"));
    }
  }
});
