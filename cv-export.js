/* Style-matched A4 CV PDF generator (Executive / Bento / Editorial × EN / AR) */
(function () {
  const VALID_STYLES = ["executive", "bento", "editorial"];
  const STYLE_LABELS = {
    en: { executive: "Executive", bento: "Bento", editorial: "Editorial" },
    ar: { executive: "التنفيذي", bento: "بنتو الداكن", editorial: "التحريري" },
  };

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pickText(el, lang) {
    if (!el) return "";
    if (el.dataset && el.dataset[lang] !== undefined) return el.dataset[lang].trim();
    const inner = el.querySelector("[data-" + lang + "]");
    if (inner) return inner.dataset[lang].trim();
    return el.textContent.trim();
  }

  function extractPortfolioData(lang) {
    const isAr = lang === "ar";
    const fullName = isAr ? "ماهر حمّاد" : "Maher Hammad";
    const role = isAr ? "مدير تقنية المعلومات" : "IT Manager";
    const location = isAr ? "الكويت — إقامة قابلة للتحويل (18)" : "Kuwait — Transferable Visa (18)";
    const summary = pickText(document.querySelector(".intro p span"), lang);

    const stats = [...document.querySelectorAll(".stats .stat")].map((s) => ({
      value: s.querySelector("b")?.textContent.trim() || "",
      label: pickText(s.querySelector("span"), lang),
    }));

    const pillars = [...document.querySelectorAll("#pillars .pillar")].map((p) => ({
      title: pickText(p.querySelector("h3"), lang),
      items: [...p.querySelectorAll("li")].map((li) => pickText(li, lang)),
    }));

    const experience = [...document.querySelectorAll("#journey .t-item")].map((t) => ({
      date: pickText(t.querySelector(".t-date"), lang),
      role: pickText(t.querySelector(".t-role"), lang),
      org: pickText(t.querySelector(".t-org"), lang),
      desc: pickText(t.querySelector("p"), lang),
      chips: [...t.querySelectorAll(".chip")].map((c) => c.textContent.trim()),
    }));

    const impact = [...document.querySelectorAll("#impact .kpi")].map((k) => ({
      value: k.querySelector(".v")?.textContent.trim() || "",
      label: pickText(k.querySelector(".k"), lang),
      sub: pickText(k.querySelector(".s"), lang),
    }));

    const tech = [...document.querySelectorAll("#tech .tech-cat")].map((cat) => ({
      title: cat.querySelector("h4")?.textContent.trim() || "",
      items: [...cat.querySelectorAll("span")].map((s) => s.textContent.trim()),
    }));

    const certs = [...document.querySelectorAll("#certs .cert")].map((c) => {
      const span = c.querySelector("span");
      const small = span?.querySelector("small");
      const title = span ? span.childNodes[0]?.textContent.trim() || "" : "";
      const issuer = small?.textContent.trim() || "";
      return { title, issuer };
    });

    return {
      fullName,
      role,
      location,
      summary,
      email: "Maher-Hammad@hotmail.com",
      phone: "+965 5038 4844",
      linkedin: "linkedin.com/in/maher-hammad-4427a5a1",
      linkedinUrl: "https://kw.linkedin.com/in/maher-hammad-4427a5a1",
      stats,
      pillars,
      experience,
      impact,
      tech,
      certs,
    };
  }

  function buildCvCss(style) {
    const baseUrl = new URL(".", window.location.href).href;
    const themes = {
      executive: {
        bg: "#ffffff",
        pageBg: "#ffffff",
        card: "#f6f9ff",
        ink: "#101d35",
        sub: "#4c5b75",
        accent: "#215ee9",
        accentSoft: "#eaf1ff",
        accentInk: "#ffffff",
        line: "#dce5f2",
        radius: "10px",
        display: "Manrope, Arial, sans-serif",
      },
      bento: {
        bg: "#0a1018",
        pageBg: "#0a1018",
        card: "#121d29",
        ink: "#f3f7fc",
        sub: "#b0bfce",
        accent: "#65ebc3",
        accentSoft: "#1d313d",
        accentInk: "#071a1c",
        line: "#263445",
        radius: "10px",
        display: "Manrope, Arial, sans-serif",
      },
      editorial: {
        bg: "#faf7f0",
        pageBg: "#faf7f0",
        card: "#faf7f0",
        ink: "#26231d",
        sub: "#60574b",
        accent: "#a73c20",
        accentSoft: "#efe6d8",
        accentInk: "#ffffff",
        line: "#d6cab8",
        radius: "0px",
        display: 'Georgia, "Times New Roman", serif',
      },
    };
    const t = themes[style] || themes.executive;

    return `
@font-face {
  font-family: Manrope;
  src: url("${baseUrl}assets/manrope.woff2") format("woff2");
  font-weight: 200 800;
  font-display: swap;
}
@page {
  size: A4;
  margin: 0;
}
* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
html, body {
  margin: 0;
  padding: 0;
  background: ${t.pageBg};
  color: ${t.ink};
  font: 500 9pt/1.32 Manrope, "Segoe UI", Tahoma, Arial, sans-serif;
}
.sheet {
  width: 210mm;
  min-height: 296mm;
  padding: 9.5mm 11.5mm 8.5mm;
  background: ${t.bg};
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 7.5px;
}
h1, h2, h3, h4, p, ul { margin: 0; }
a { color: inherit; text-decoration: none; }
.mono-ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }

/* Header */
.cv-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-bottom: 8px;
  border-bottom: 2px solid ${style === "executive" ? t.accent : t.line};
}
.bento .cv-head {
  background: ${t.card};
  border: 1px solid ${t.line};
  border-radius: ${t.radius};
  padding: 10px 13px;
}
.head-text { flex: 1; min-width: 0; }
.badge-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 7.8pt;
  font-weight: 800;
  color: ${t.accent};
  margin-bottom: 2px;
}
.cv-head h1 {
  font-family: ${t.display};
  font-size: ${style === "editorial" ? "23pt" : "21pt"};
  font-weight: ${style === "editorial" ? "400" : "800"};
  letter-spacing: -0.03em;
  line-height: 1.06;
}
.cv-head h1 span { color: ${t.accent}; }
.cv-role {
  font-size: 10.2pt;
  font-weight: 700;
  color: ${t.accent};
  margin-top: 2px;
}
.cv-summary {
  font-size: 8pt;
  color: ${t.sub};
  margin-top: 4px;
  line-height: 1.38;
  max-width: 68ch;
}
.cv-contact {
  display: flex;
  flex-wrap: wrap;
  gap: 3px 12px;
  margin-top: 5px;
  font-size: 7.4pt;
  font-weight: 600;
  color: ${t.ink};
}
.cv-contact a { border-bottom: 1px dotted ${t.line}; }
.avatar {
  width: ${style === "editorial" ? "66px" : "74px"};
  height: ${style === "editorial" ? "66px" : "82px"};
  border-radius: ${style === "editorial" ? "50%" : "10px"};
  overflow: hidden;
  background: ${style === "bento" ? "#bfdedb" : "#dceaff"};
  border: ${style === "executive" ? "2px solid " + t.accent : "1px solid " + t.line};
  flex: none;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 12%;
  padding-top: 5%;
  display: block;
  ${style === "editorial" ? "filter: grayscale(1);" : ""}
  ${style !== "editorial" ? "mix-blend-mode: multiply;" : ""}
}

/* KPI strip */
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: ${style === "bento" ? "6px" : "0"};
  ${
    style === "executive"
      ? `border: 1px solid ${t.line}; border-radius: ${t.radius}; background: ${t.card}; padding: 6px 4px;`
      : style === "editorial"
        ? `border-block: 1px solid ${t.line}; padding: 5px 0;`
        : ""
  }
}
.kpi-cell {
  text-align: center;
  padding: ${style === "bento" ? "6px 4px" : "1px 5px"};
  ${
    style === "bento"
      ? `background: ${t.card}; border: 1px solid ${t.line}; border-radius: 8px;`
      : ""
  }
}
.kpi-cell + .kpi-cell {
  ${style !== "bento" ? `border-inline-start: 1px solid ${t.line};` : ""}
}
.kpi-cell b {
  display: block;
  font-family: ${t.display};
  font-size: 11.8pt;
  font-weight: 800;
  color: ${t.accent};
  line-height: 1.12;
}
.kpi-cell span {
  font-size: 6.9pt;
  color: ${t.sub};
  font-weight: 600;
}

/* Body grid */
.cv-body {
  display: grid;
  grid-template-columns: ${style === "editorial" ? "33% 1fr" : "1fr"};
  gap: ${style === "editorial" ? "12px" : "8px"};
  align-items: start;
}
.section {
  break-inside: avoid;
}
.sec-h {
  font-family: ${t.display};
  font-size: ${style === "editorial" ? "10.8pt" : "9.4pt"};
  font-weight: ${style === "editorial" ? "400" : "800"};
  font-style: ${style === "editorial" ? "italic" : "normal"};
  color: ${t.ink};
  letter-spacing: ${style === "editorial" ? "0" : "0.02em"};
  ${style !== "editorial" ? "text-transform: uppercase;" : ""}
  border-bottom: 1.5px solid ${style === "executive" ? t.accent : t.line};
  padding-bottom: 2px;
  margin-bottom: 5px;
}
[dir="rtl"] .sec-h {
  text-transform: none;
  letter-spacing: 0;
}

/* Experience */
.exp-list {
  display: grid;
  gap: ${style === "bento" ? "5px" : "6px"};
}
.exp-item {
  break-inside: avoid;
  ${
    style === "bento"
      ? `background: ${t.card}; border: 1px solid ${t.line}; border-radius: 8px; padding: 6.5px 9px;`
      : style === "executive"
        ? `padding-inline-start: 8px; border-inline-start: 2.5px solid ${t.accent};`
        : `padding-bottom: 5.5px; border-bottom: 1px solid ${t.line};`
  }
}
.editorial .exp-item:last-child { border-bottom: 0; padding-bottom: 0; }
.exp-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.exp-role {
  font-size: 9pt;
  font-weight: 800;
  color: ${t.ink};
}
.exp-date {
  font-size: 7.2pt;
  font-weight: 800;
  color: ${t.accent};
  white-space: nowrap;
}
.exp-org {
  font-size: 7.7pt;
  font-weight: 700;
  color: ${t.sub};
  margin-top: 0.5px;
}
.exp-desc {
  font-size: 7.4pt;
  color: ${t.sub};
  margin-top: 2px;
  line-height: 1.32;
}
.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  margin-top: 3px;
}
.chip {
  font-size: 6.4pt;
  font-weight: 700;
  background: ${t.accentSoft};
  color: ${style === "bento" ? t.accent : t.ink};
  padding: 1px 5px;
  border-radius: ${style === "editorial" ? "0" : "4px"};
}

/* Pillars grid */
.pillars-grid {
  display: grid;
  grid-template-columns: repeat(${style === "editorial" ? "1" : "2"}, 1fr);
  gap: 5px;
}
.pillar-box {
  ${
    style === "bento"
      ? `background: ${t.card}; border: 1px solid ${t.line}; border-radius: 8px; padding: 5.5px 8px;`
      : style === "executive"
        ? `background: ${t.card}; border: 1px solid ${t.line}; border-radius: 8px; padding: 5.5px 8px;`
        : `padding-bottom: 4.5px; border-bottom: 1px solid ${t.line};`
  }
}
.pillar-box h4 {
  font-size: 8pt;
  font-weight: 800;
  color: ${t.accent};
  margin-bottom: 2px;
}
.pillar-box ul {
  padding-inline-start: 12px;
  font-size: 7.1pt;
  color: ${t.sub};
  line-height: 1.28;
}
.pillar-box li + li { margin-top: 1px; }

/* Two column bottom */
.bottom-grid {
  display: grid;
  grid-template-columns: ${style === "editorial" ? "1fr" : "1.05fr 0.95fr"};
  gap: 9px;
}
.tech-list {
  display: grid;
  grid-template-columns: ${style === "editorial" ? "1fr" : "repeat(2, 1fr)"};
  gap: 4.5px;
}
.tech-box {
  ${
    style === "bento"
      ? `background: ${t.card}; border: 1px solid ${t.line}; border-radius: 8px; padding: 4.5px 7px;`
      : style === "executive"
        ? `border: 1px solid ${t.line}; border-radius: 7px; padding: 4.5px 7px;`
        : `padding-bottom: 3.5px; border-bottom: 1px solid ${t.line};`
  }
}
.tech-box strong {
  display: block;
  font-size: 7.2pt;
  font-weight: 800;
  color: ${t.ink};
  margin-bottom: 1px;
}
.tech-box span {
  font-size: 6.7pt;
  color: ${t.sub};
  line-height: 1.26;
}
.cert-list {
  display: grid;
  grid-template-columns: repeat(${style === "editorial" ? "1" : "2"}, 1fr);
  gap: ${style === "bento" ? "3px 6px" : "2.5px 7px"};
}
.cert-row {
  font-size: 6.9pt;
  line-height: 1.24;
  padding: ${style === "bento" ? "3px 6px" : "2px 0"};
  ${
    style === "bento"
      ? `background: ${t.card}; border: 1px solid ${t.line}; border-radius: 6px;`
      : `border-bottom: 1px solid ${t.line};`
  }
}
.cert-row strong {
  display: block;
  font-weight: 750;
  color: ${t.ink};
}
.cert-row small {
  color: ${t.sub};
  font-size: 6.4pt;
}

/* Editorial sidebar split */
.side-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-inline-end: 9px;
  border-inline-end: 1px solid ${t.line};
}
.main-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cv-foot {
  margin-top: auto;
  padding-top: 4px;
  border-top: 1px solid ${t.line};
  display: flex;
  justify-content: space-between;
  font-size: 6.8pt;
  color: ${t.sub};
}
`;
  }

  function buildCvDocument(style, lang) {
    const safeStyle = VALID_STYLES.includes(style) ? style : "executive";
    const safeLang = lang === "ar" ? "ar" : "en";
    const dir = safeLang === "ar" ? "rtl" : "ltr";
    const isAr = safeLang === "ar";
    const data = extractPortfolioData(safeLang);
    const baseUrl = new URL(".", window.location.href).href;
    const fileTitle = `Maher-Hammad-CV-${safeStyle.charAt(0).toUpperCase() + safeStyle.slice(1)}-${safeLang.toUpperCase()}`;

    const labels = isAr
      ? {
          exp: "الخبرة المهنية",
          pillars: "القيادة والحوكمة",
          tech: "الخبرات التقنية",
          certs: "الشهادات المهنية",
          footerLeft: "ماهر حمّاد — سيرة ذاتية تنفيذية",
          footerRight: `نمط ${STYLE_LABELS.ar[safeStyle]}`,
        }
      : {
          exp: "Professional Experience",
          pillars: "Leadership & Governance",
          tech: "Technical Expertise",
          certs: "Certifications",
          footerLeft: "Maher Hammad — Executive Curriculum Vitae",
          footerRight: `${STYLE_LABELS.en[safeStyle]} Edition`,
        };

    const experienceHtml = data.experience
      .map(
        (item) => `
      <div class="exp-item">
        <div class="exp-top">
          <div class="exp-role">${escapeHtml(item.role)}</div>
          <div class="exp-date"><span class="mono-ltr">${escapeHtml(item.date)}</span></div>
        </div>
        <div class="exp-org">${escapeHtml(item.org)}</div>
        <p class="exp-desc">${escapeHtml(item.desc)}</p>
        <div class="chip-row">${item.chips.map((c) => `<span class="chip">${escapeHtml(c)}</span>`).join("")}</div>
      </div>`,
      )
      .join("");

    const pillarsHtml = data.pillars
      .map(
        (p) => `
      <div class="pillar-box">
        <h4>${escapeHtml(p.title)}</h4>
        <ul>${p.items.map((li) => `<li>${escapeHtml(li)}</li>`).join("")}</ul>
      </div>`,
      )
      .join("");

    const techHtml = data.tech
      .map(
        (t) => `
      <div class="tech-box">
        <strong>${escapeHtml(t.title)}</strong>
        <span>${t.items.map(escapeHtml).join(" · ")}</span>
      </div>`,
      )
      .join("");

    const certsHtml = data.certs
      .map(
        (c) => `
      <div class="cert-row">
        <strong>${escapeHtml(c.title)}</strong>
        <small>${escapeHtml(c.issuer)}</small>
      </div>`,
      )
      .join("");

    const statsHtml = data.stats
      .map(
        (s) => `
      <div class="kpi-cell">
        <b><span class="mono-ltr">${escapeHtml(s.value)}</span></b>
        <span>${escapeHtml(s.label)}</span>
      </div>`,
      )
      .join("");

    const bodyHtml =
      safeStyle === "editorial"
        ? `
      <div class="cv-body">
        <aside class="side-col">
          <section class="section">
            <h2 class="sec-h">${labels.pillars}</h2>
            <div class="pillars-grid">${pillarsHtml}</div>
          </section>
          <section class="section">
            <h2 class="sec-h">${labels.tech}</h2>
            <div class="tech-list">${techHtml}</div>
          </section>
        </aside>
        <div class="main-col">
          <section class="section">
            <h2 class="sec-h">${labels.exp}</h2>
            <div class="exp-list">${experienceHtml}</div>
          </section>
          <section class="section">
            <h2 class="sec-h">${labels.certs}</h2>
            <div class="cert-list">${certsHtml}</div>
          </section>
        </div>
      </div>`
        : `
      <section class="section">
        <h2 class="sec-h">${labels.exp}</h2>
        <div class="exp-list">${experienceHtml}</div>
      </section>
      <section class="section">
        <h2 class="sec-h">${labels.pillars}</h2>
        <div class="pillars-grid">${pillarsHtml}</div>
      </section>
      <div class="bottom-grid">
        <section class="section">
          <h2 class="sec-h">${labels.certs}</h2>
          <div class="cert-list">${certsHtml}</div>
        </section>
        <section class="section">
          <h2 class="sec-h">${labels.tech}</h2>
          <div class="tech-list">${techHtml}</div>
        </section>
      </div>`;

    return `<!doctype html>
<html lang="${safeLang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(fileTitle)}</title>
  <style>${buildCvCss(safeStyle)}</style>
</head>
<body class="${safeStyle}">
  <main class="sheet">
    <header class="cv-head">
      <div class="head-text">
        <div class="badge-row">PMP® Certified · ${escapeHtml(data.location)}</div>
        <h1>${escapeHtml(data.fullName)}<span>.</span></h1>
        <div class="cv-role">${escapeHtml(data.role)}</div>
        <p class="cv-summary">${escapeHtml(data.summary)}</p>
        <div class="cv-contact">
          <a href="mailto:${escapeHtml(data.email)}"><span class="mono-ltr">${escapeHtml(data.email)}</span></a>
          <a href="tel:+96550384844"><span class="mono-ltr">${escapeHtml(data.phone)}</span></a>
          <a href="${escapeHtml(data.linkedinUrl)}"><span class="mono-ltr">${escapeHtml(data.linkedin)}</span></a>
        </div>
      </div>
      <div class="avatar"><img src="${baseUrl}profile.jpg" alt="${escapeHtml(data.fullName)}" /></div>
    </header>
    <div class="kpi-strip">${statsHtml}</div>
    ${bodyHtml}
    <footer class="cv-foot">
      <span>${escapeHtml(labels.footerLeft)}</span>
      <span>${escapeHtml(labels.footerRight)}</span>
    </footer>
  </main>
</body>
</html>`;
  }

  function printHtmlAsPdf(html) {
    return new Promise((resolve) => {
      const existing = document.getElementById("cvPrintFrame");
      if (existing) existing.remove();
      const iframe = document.createElement("iframe");
      iframe.id = "cvPrintFrame";
      iframe.style.cssText =
        "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;pointer-events:none;";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(html);
      doc.close();

      const waitReady = () => {
        const imgs = [...doc.images];
        const imgPromises = imgs.map((img) =>
          img.complete ? Promise.resolve() : new Promise((res) => (img.onload = img.onerror = res)),
        );
        const fontPromise = doc.fonts?.ready ? doc.fonts.ready : Promise.resolve();
        Promise.all([fontPromise, ...imgPromises]).then(() => {
          setTimeout(() => {
            try {
              iframe.contentWindow.focus();
              iframe.contentWindow.print();
            } finally {
              resolve();
            }
          }, 120);
        });
      };

      if (doc.readyState === "complete") waitReady();
      else iframe.onload = waitReady;
    });
  }

  window.MaherCV = {
    buildCvDocument,
    printHtmlAsPdf,
    STYLE_LABELS,
  };
})();
