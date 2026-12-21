const VALID_LAYOUTS = ["executive", "bento", "editorial"];
const DEFAULT_STORAGE_KEY = "mh_default_layout";
const LANG_STORAGE_KEY = "mh_lang";
const SESSION_KEY = "mh_admin_session";

// Fixed admin credentials (salted PBKDF2-SHA256 hash — no plaintext password in repo)
const ADMIN_USERNAME = "admin";
const PASSWORD_SALT_B64 = "8WL96GqPQLZ8bs2+ukIUiw==";
const PASSWORD_HASH_B64 = "P+ZVjo5vt+kgs0XTN2HlOc1l9VwNCYHcftcpX2jEeOE=";
const PASSWORD_ITERATIONS = 200000;

const LAYOUT_NAMES = {
  en: { executive: "Executive", bento: "Bento", editorial: "Editorial" },
  ar: { executive: "التنفيذي (Executive)", bento: "بنتو الداكن (Bento)", editorial: "التحريري (Editorial)" },
};

const root = document.documentElement;
const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");
const logoutBtn = document.getElementById("logoutBtn");
const langToggle = document.getElementById("langToggle");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginSubmit = document.getElementById("loginSubmit");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePassword");
const eyeOpen = document.getElementById("eyeOpen");
const eyeClosed = document.getElementById("eyeClosed");
const activeStyleName = document.getElementById("activeStyleName");
const activeSourceBadge = document.getElementById("activeSourceBadge");
const resetOverrideBtn = document.getElementById("resetOverrideBtn");
const configPreview = document.getElementById("configPreview");
const downloadConfigBtn = document.getElementById("downloadConfigBtn");
const copyConfigBtn = document.getElementById("copyConfigBtn");
const githubForm = document.getElementById("githubForm");
const ghRepo = document.getElementById("ghRepo");
const ghBranch = document.getElementById("ghBranch");
const ghToken = document.getElementById("ghToken");
const ghPublishBtn = document.getElementById("ghPublishBtn");
const ghStatus = document.getElementById("ghStatus");
const toast = document.getElementById("toast");

let repoDefaultLayout = "executive";
let currentUpdatedAt = new Date().toISOString();
let toastTimer = null;

function isValidLayout(value) {
  return VALID_LAYOUTS.includes(value);
}

function getLang() {
  return root.lang === "ar" ? "ar" : "en";
}

function t(en, ar) {
  return getLang() === "ar" ? ar : en;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function verifyPassword(password) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Web Crypto API unavailable");
  }
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: base64ToBytes(PASSWORD_SALT_B64),
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  const actual = new Uint8Array(derivedBits);
  const expected = base64ToBytes(PASSWORD_HASH_B64);
  return constantTimeEqual(actual, expected);
}

function setLanguage(lang) {
  const safe = lang === "ar" ? "ar" : "en";
  root.lang = safe;
  root.dir = safe === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-en]").forEach((el) => {
    const next = el.dataset[safe];
    if (next !== undefined) el.textContent = next;
  });
  const label = langToggle.querySelector("span");
  if (label) label.textContent = safe === "ar" ? "English" : "العربية";
  togglePasswordBtn.setAttribute(
    "aria-label",
    passwordInput.type === "text" ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور"),
  );
  renderDashboardState();
}

function getLocalOverride() {
  try {
    const val = localStorage.getItem(DEFAULT_STORAGE_KEY);
    return isValidLayout(val) ? val : null;
  } catch {
    return null;
  }
}

function getActiveLayout() {
  return getLocalOverride() || repoDefaultLayout;
}

function getConfigObject() {
  return {
    defaultLayout: getActiveLayout(),
    updatedAt: currentUpdatedAt,
  };
}

function getConfigJson() {
  return JSON.stringify(getConfigObject(), null, 2) + "\n";
}

function renderDashboardState() {
  const active = getActiveLayout();
  const localOverride = getLocalOverride();
  const lang = getLang();

  activeStyleName.textContent = LAYOUT_NAMES[lang][active];
  if (localOverride) {
    activeSourceBadge.textContent = t("Local override", "تجاوز محلي");
    activeSourceBadge.className = "badge badge-local";
    resetOverrideBtn.classList.remove("hidden");
  } else {
    activeSourceBadge.textContent = "site-config.json";
    activeSourceBadge.className = "badge badge-neutral";
    resetOverrideBtn.classList.add("hidden");
  }

  document.querySelectorAll(".style-card").forEach((card) => {
    const isActive = card.dataset.cardLayout === active;
    card.classList.toggle("is-active", isActive);
    const pill = card.querySelector(".active-pill");
    const btn = card.querySelector(".activate-btn");
    const btnLabel = btn?.querySelector("span");
    if (pill) pill.classList.toggle("hidden", !isActive);
    if (btn) {
      btn.disabled = isActive;
      btn.setAttribute("aria-pressed", String(isActive));
    }
    if (btnLabel) {
      btnLabel.textContent = isActive ? t("Active", "مفعّل") : t("Activate", "تفعيل");
    }
  });

  configPreview.textContent = getConfigJson().trimEnd();
}

async function loadRepoConfig() {
  try {
    const res = await fetch("../site-config.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && isValidLayout(data.defaultLayout)) {
        repoDefaultLayout = data.defaultLayout;
      }
      if (data && typeof data.updatedAt === "string") {
        currentUpdatedAt = data.updatedAt;
      }
    }
  } catch {
    // Fallback to default executive if offline or missing
  }
  renderDashboardState();
}

function isAuthenticated() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function setAuthenticated(flag) {
  try {
    if (flag) sessionStorage.setItem(SESSION_KEY, "1");
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {}
  loginView.classList.toggle("hidden", flag);
  dashboardView.classList.toggle("hidden", !flag);
  logoutBtn.classList.toggle("hidden", !flag);
  if (flag) {
    renderDashboardState();
    loadRepoConfig();
  }
}

function showLoginError(message) {
  loginError.textContent = message;
  loginError.classList.remove("hidden");
}

function clearLoginError() {
  loginError.textContent = "";
  loginError.classList.add("hidden");
}

// Events
langToggle.addEventListener("click", () => {
  const next = getLang() === "en" ? "ar" : "en";
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {}
  setLanguage(next);
});

togglePasswordBtn.addEventListener("click", () => {
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  eyeOpen.classList.toggle("hidden", show);
  eyeClosed.classList.toggle("hidden", !show);
  togglePasswordBtn.setAttribute("aria-pressed", String(show));
  togglePasswordBtn.setAttribute(
    "aria-label",
    show ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور"),
  );
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearLoginError();

  const user = usernameInput.value.trim();
  const pass = passwordInput.value;

  if (!user || !pass) {
    showLoginError(t("Please enter both username and password.", "يرجى إدخال اسم المستخدم وكلمة المرور."));
    return;
  }

  loginSubmit.disabled = true;
  try {
    const validUser = user === ADMIN_USERNAME;
    const validPass = await verifyPassword(pass);
    if (validUser && validPass) {
      passwordInput.value = "";
      setAuthenticated(true);
    } else {
      await new Promise((r) => setTimeout(r, 450));
      showLoginError(t("Invalid username or password.", "اسم المستخدم أو كلمة المرور غير صحيحة."));
      passwordInput.select();
    }
  } catch {
    showLoginError(
      t(
        "Secure login requires a modern browser context (HTTPS or localhost).",
        "يتطلب تسجيل الدخول الآمن متصفحاً حديثاً (HTTPS أو localhost).",
      ),
    );
  } finally {
    loginSubmit.disabled = false;
  }
});

logoutBtn.addEventListener("click", () => {
  setAuthenticated(false);
  loginForm.reset();
  clearLoginError();
  ghToken.value = "";
  ghStatus.classList.add("hidden");
  usernameInput.focus();
});

document.querySelectorAll("[data-select-layout]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.dataset.selectLayout;
    if (!isValidLayout(next)) return;
    currentUpdatedAt = new Date().toISOString();
    try {
      localStorage.setItem(DEFAULT_STORAGE_KEY, next);
    } catch {}
    renderDashboardState();
    showToast(
      t(
        `Default style switched to ${LAYOUT_NAMES.en[next]}.`,
        `تم تفعيل التصميم: ${LAYOUT_NAMES.ar[next]}.`,
      ),
    );
  });
});

resetOverrideBtn.addEventListener("click", () => {
  try {
    localStorage.removeItem(DEFAULT_STORAGE_KEY);
  } catch {}
  renderDashboardState();
  showToast(t("Reset to site-config.json default.", "تمت إعادة التعيين إلى إعداد المستودع."));
});

downloadConfigBtn.addEventListener("click", () => {
  const blob = new Blob([getConfigJson()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "site-config.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(t("Downloaded site-config.json", "تم تحميل ملف site-config.json"));
});

copyConfigBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(getConfigJson());
    showToast(t("Copied JSON to clipboard.", "تم نسخ الإعداد إلى الحافظة."));
  } catch {
    showToast(t("Could not copy automatically — please select and copy the JSON.", "تعذر النسخ التلقائي."));
  }
});

function setGhStatus(type, content) {
  ghStatus.className = `alert ${type === "ok" ? "alert-ok" : "alert-error"}`;
  ghStatus.textContent = "";
  if (typeof content === "string") {
    ghStatus.textContent = content;
  } else {
    ghStatus.appendChild(content);
  }
  ghStatus.classList.remove("hidden");
}

function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

githubForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const repo = ghRepo.value.trim();
  const branch = ghBranch.value.trim() || "main";
  const token = ghToken.value.trim();
  const layout = getActiveLayout();

  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    setGhStatus("error", t("Invalid repository format. Use owner/repo.", "صيغة المستودع غير صالحة."));
    return;
  }
  if (!token) {
    setGhStatus("error", t("Please enter a GitHub token.", "يرجى إدخال رمز GitHub."));
    return;
  }

  ghPublishBtn.disabled = true;
  ghStatus.classList.add("hidden");

  try {
    const apiBase = `https://api.github.com/repos/${repo}/contents/site-config.json`;
    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    };

    let existingSha;
    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      existingSha = existing.sha;
    } else if (getRes.status !== 404) {
      const errBody = await getRes.json().catch(() => ({}));
      throw new Error(errBody.message || `GitHub GET failed (${getRes.status})`);
    }

    currentUpdatedAt = new Date().toISOString();
    const content = getConfigJson();
    const body = {
      message: `Set default portfolio layout to ${layout}`,
      content: utf8ToBase64(content),
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    };

    const putRes = await fetch(apiBase, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!putRes.ok) {
      const errBody = await putRes.json().catch(() => ({}));
      throw new Error(errBody.message || `GitHub PUT failed (${putRes.status})`);
    }

    const result = await putRes.json();
    repoDefaultLayout = layout;
    try {
      localStorage.removeItem(DEFAULT_STORAGE_KEY);
    } catch {}
    ghToken.value = "";
    renderDashboardState();

    const frag = document.createDocumentFragment();
    frag.appendChild(
      document.createTextNode(
        t("Committed site-config.json to GitHub! ", "تم حفظ site-config.json على GitHub! "),
      ),
    );
    if (result?.commit?.html_url) {
      const link = document.createElement("a");
      link.href = result.commit.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = t("View commit", "عرض التعديل");
      frag.appendChild(link);
    }
    setGhStatus("ok", frag);
  } catch (err) {
    setGhStatus("error", err?.message || t("Failed to publish to GitHub.", "فشل النشر إلى GitHub."));
  } finally {
    ghPublishBtn.disabled = false;
  }
});

// Initialize
const storedLang = (() => {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null;
  }
})();
const urlLang = new URLSearchParams(location.search).get("lang");
setLanguage(urlLang === "ar" || urlLang === "en" ? urlLang : storedLang === "ar" ? "ar" : "en");
setAuthenticated(isAuthenticated());
