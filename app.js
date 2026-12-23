/* =========================================================
   SYED ALI HASSAN — STUDIO BY SYED
   Bulletproof SPA Engine · Zero-Lag Antique Animations
   Works identically in hosted browsers & sandboxed WebViews
   ========================================================= */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO;
  const main = document.getElementById('appMain');
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const floatingDock = document.getElementById('floatingDock');
  const dockTrigger = document.getElementById('dockTrigger');
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const pagePanel = document.getElementById('pagePanel');
  const hoverFloat = document.getElementById('hoverFloat');
  const hoverFloatImg = document.getElementById('hoverFloatImg');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const toastEl = document.getElementById('toast');

  let currentRoute = '/';
  let activeCleanup = [];
  let odometerPlayed = false;
  let scrollRaf = null;

  /* Safe HTML escaping */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
    ));
  }

  /* Stacked Character-Roll HTML builder */
  function rollingText(text) {
    return `<span class="rolling-text" aria-label="${escapeHtml(text)}">${Array.from(text)
      .map((ch, i) => {
        const display = ch === ' ' ? '&nbsp;' : escapeHtml(ch);
        return `<span class="rolling-text__char" style="--i:${i}" aria-hidden="true"><span class="rolling-text__orig">${display}</span><span class="rolling-text__clone">${display}</span></span>`;
      })
      .join('')}</span>`;
  }

  /* Curved Archival Horizon Divider (.bend-rim) — Olive & Bone */
  function bendRim(idSuffix) {
    return `
      <div class="bend-rim" aria-hidden="true">
        <svg viewBox="0 0 1440 72" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rimGrad-${idSuffix}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#94a34d" stop-opacity="0" />
              <stop offset="28%" stop-color="#94a34d" stop-opacity="0.55" />
              <stop offset="50%" stop-color="#ece8dc" stop-opacity="0.72" />
              <stop offset="72%" stop-color="#94a34d" stop-opacity="0.55" />
              <stop offset="100%" stop-color="#94a34d" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,68 Q720,4 1440,68 L1440,72 L0,72 Z" fill="#0c0d0a" />
          <path d="M0,68 Q720,4 1440,68" fill="none" stroke="url(#rimGrad-${idSuffix})" stroke-width="1.5" />
        </svg>
      </div>`;
  }

  /* Shared Footer */
  function renderFooter(nextLabel = 'WORK', nextRoute = '/work') {
    return `
      ${bendRim('foot-' + Math.random().toString(36).slice(2, 6))}
      <footer class="contact-footer" id="siteFooter">
        <div>
          <p class="contact-footer__lead">Have a brand, a packaging suite, or an idea? <a href="#/contact" data-route="/contact">Say hi.</a></p>
          <div class="contact-footer__cta-row">
            <a href="#/contact" data-route="/contact" class="cta-massive">${rollingText("LET'S TALK")}</a>
            <a href="#${nextRoute}" data-route="${nextRoute}" class="next-page-link rolling-link">
              <span class="next-page-link__label">NEXT PAGE</span>
              <span class="next-page-link__target">${rollingText(nextLabel + ' →')}</span>
            </a>
          </div>
        </div>

        <div>
          <div class="footer-grid">
            <div>
              <p class="footer-col__label">Direct Email</p>
              <a href="mailto:${DATA.owner.email}" class="footer-email" data-cursor-label="Email">${DATA.owner.email.toUpperCase()}</a>
              <a href="${DATA.owner.phoneHref}" class="footer-phone">${DATA.owner.phone}</a>
            </div>
            <div>
              <p class="footer-col__label">Socials</p>
              <ul class="footer-links">
                <li><a href="${DATA.owner.instagram}" target="_blank" rel="noopener">Instagram (${DATA.owner.handle})</a></li>
                <li><a href="mailto:${DATA.owner.email}">Email Inquiry</a></li>
                <li><a href="${DATA.owner.phoneHref}">Phone / WhatsApp</a></li>
              </ul>
            </div>
            <div>
              <p class="footer-col__label">Menu</p>
              <ul class="footer-links">
                <li><a href="#/" data-route="/">Home</a></li>
                <li><a href="#/work" data-route="/work">Work</a></li>
                <li><a href="#/archive" data-route="/archive">Archive</a></li>
                <li><a href="#/about" data-route="/about">About</a></li>
                <li><a href="#/contact" data-route="/contact">Contact</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bar">
            <div class="footer-bar__brand">
              <img src="${DATA.owner.logoSm}" alt="S Signature Logo" />
              <span>© ${DATA.owner.year} ${DATA.owner.name} &middot; ${DATA.owner.studio}</span>
            </div>
            <button type="button" class="back-to-top" id="backToTopBtn">Back to top ↑</button>
          </div>
        </div>
      </footer>`;
  }

  /* Word-by-word reveal paragraph */
  function wordRevealHtml(text, accents = []) {
    return text
      .split(' ')
      .map((w) => {
        const clean = w.replace(/[.,—–:;!?'"()]/g, '').toLowerCase();
        const isAcc = accents.includes(clean);
        return `<span class="word-reveal ${isAcc ? 'word-reveal--accent' : ''}">${escapeHtml(w)}</span>`;
      })
      .join(' ');
  }

  /* Odometer Counter (strictly 1em rows, translate3d smooth roll) */
  function odometerHtml(num, suffix) {
    const digits = String(num).split('');
    const slots = digits
      .map((d) => {
        const target = parseInt(d, 10);
        const strip = Array.from({ length: 10 }, (_, n) => `<span>${n}</span>`).join('');
        return `<span class="odometer__slot"><span class="odometer__strip" data-target="${target}">${strip}</span></span>`;
      })
      .join('');
    return `<div class="odometer" aria-label="${num}${suffix}">${slots}<span class="odometer__suffix">${escapeHtml(suffix)}</span></div>`;
  }

  /* ================= VIEW: HOME ================= */
  function viewHome() {
    const marqueeLogosA = [...DATA.logos.slice(0, 6), ...DATA.logos.slice(0, 6), ...DATA.logos.slice(0, 6)];
    const marqueeLogosB = [...DATA.logos.slice(6), ...DATA.logos.slice(6), ...DATA.logos.slice(6)];

    const featuredCards = DATA.caseStudies
      .map(
        (c) => `
      <a href="#/work/${c.slug}" data-route="/work/${c.slug}" class="case-card reveal-up" data-cursor-label="View Case">
        <div class="case-card__media">
          <img src="${c.cover}" alt="${escapeHtml(c.title)} brand identity" loading="lazy" />
          <span class="case-card__index">${c.index}</span>
        </div>
        <div class="case-card__body">
          <div class="case-card__top">
            <h3 class="case-card__title">${escapeHtml(c.title)}</h3>
            <span class="case-card__arrow">↗</span>
          </div>
          <p class="case-card__desc">${escapeHtml(c.summary)}</p>
          <div class="case-card__tags">
            ${c.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
          </div>
        </div>
      </a>`
      )
      .join('');

    const servicesHtml = DATA.services
      .map(
        (s, idx) => `
      <div class="service-row ${idx === 0 ? 'is-open' : ''}" data-preview="${s.preview}">
        <button type="button" class="service-row__trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span class="service-row__num">${s.num}</span>
          <span class="service-row__title">${rollingText(s.title)}</span>
          <span class="service-row__plus" aria-hidden="true"></span>
        </button>
        <div class="service-row__panel">
          <div class="service-row__body">
            <p class="service-row__desc">${escapeHtml(s.desc)}</p>
            <div class="service-row__tags">
              ${s.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>`
      )
      .join('');

    return `
      <div class="page-surface">
        <!-- Hero: Typography Left + Signature 'S' Emblem Plate Right (Zero Face) -->
        <section class="hero" aria-label="Introduction">
          <div class="hero__content">
            <p class="hero__kicker hero-enter">Syed Ali Hassan &middot; ${DATA.owner.year}</p>
            <h1 class="hero__title hero-enter hero-enter--d1">
              <span>BRAND IDENTITY</span>
              <span class="hero__accent-line">PACKAGING DESIGN</span>
              <span>VISUAL ARTIST</span>
            </h1>
            <p class="hero__desc-line hero-enter hero-enter--d2">
              Hand-illustrated brand worlds rooted in quiet luxury, museum-archive restraint, and zero templates.
            </p>
            <div class="hero__actions hero-enter hero-enter--d3">
              <a href="#/work" data-route="/work" class="pill-btn pill-btn--solid rolling-link">${rollingText('EXPLORE WORK →')}</a>
              <a href="#/contact" data-route="/contact" class="pill-btn rolling-link">${rollingText('INQUIRE')}</a>
            </div>
          </div>

          <!-- Monumental Signature 'S' Plate with Olive Brush Spotlight -->
          <div class="hero__sigil-wrap hero-enter hero-enter--d2" id="heroSigil" data-cursor-label="Studio Mark">
            <span class="sigil-corner-b" aria-hidden="true"></span>
            <div class="sigil-caption-top">
              <span>NO. 01</span>
              <span>SIGNATURE MARK</span>
            </div>
            <div class="sigil-stage">
              <img class="sigil-logo-base" src="${DATA.owner.logoCream}" alt="Syed Ali Hassan signature S logo" />
              <img class="sigil-logo-olive" src="${DATA.owner.logoOlive}" alt="" aria-hidden="true" />
            </div>
            <div class="sigil-caption-bot">
              <span>STUDIO BY SYED</span>
              <span>PROCREATE ORIGINAL</span>
            </div>
          </div>

          <div class="hero__meta">
            <a href="${DATA.owner.instagram}" target="_blank" rel="noopener" class="hero__handle">${DATA.owner.handle}</a>
            <span class="hero__dot" aria-hidden="true"></span>
            <span class="hero__sub">Bilingual: English &amp; Urdu</span>
          </div>
        </section>

        ${bendRim('hero')}

        <!-- Editorial Intro (Smooth Scroll Word-Reveal) -->
        <section class="intro">
          <p class="intro__text" id="introWords">
            ${wordRevealHtml(
              "I'm Syed. I craft quiet luxury identities, expressive packaging worlds, and custom logos drawn completely by hand — zero templates, every project built as a standalone piece of art.",
              ['quiet', 'luxury', 'expressive', 'packaging', 'hand', 'standalone', 'art']
            )}
          </p>
          <a href="#/about" data-route="/about" class="intro__cta rolling-link">${rollingText('MORE ABOUT ME →')}</a>
        </section>

        <!-- WORKS © Outline Marquee + Logo Rails -->
        <section class="home-works" aria-label="Client and project logos">
          <div class="outline-marquee" aria-hidden="true">
            <div class="outline-marquee__track">
              ${Array(6).fill('<span class="outline-marquee__item">WORKS ©</span>').join('')}
            </div>
            <div class="outline-marquee__track">
              ${Array(6).fill('<span class="outline-marquee__item">WORKS ©</span>').join('')}
            </div>
          </div>

          <div class="logo-marquee">
            <div class="logo-marquee__track">
              ${marqueeLogosA
                .map(
                  (l) => `
                <a href="#/work" data-route="/work" class="logo-badge" data-cursor-label="${escapeHtml(l.name)}" aria-label="${escapeHtml(l.name)}">
                  <img src="${l.src}" alt="${escapeHtml(l.name)}" loading="lazy" />
                </a>`
                )
                .join('')}
            </div>
          </div>

          <div class="logo-marquee logo-marquee--reverse">
            <div class="logo-marquee__track">
              ${marqueeLogosB
                .map(
                  (l) => `
                <a href="#/work" data-route="/work" class="logo-badge" data-cursor-label="${escapeHtml(l.name)}" aria-label="${escapeHtml(l.name)}">
                  <img src="${l.src}" alt="${escapeHtml(l.name)}" loading="lazy" />
                </a>`
                )
                .join('')}
            </div>
          </div>

          <div class="home-works__cta">
            <a href="#/work" data-route="/work" class="pill-btn rolling-link">${rollingText('SEE ALL WORK →')}</a>
          </div>
        </section>

        <!-- 4 Signature Case Studies Grid -->
        <section class="featured-preview">
          <div class="section-head">
            <div>
              <p class="eyebrow">Selected Case Studies</p>
              <h2 class="section-title">BRAND WORLDS</h2>
            </div>
            <a href="#/archive" data-route="/archive" class="pill-btn rolling-link">${rollingText('POSTS & COVERS →')}</a>
          </div>
          <div class="case-grid">${featuredCards}</div>
        </section>

        <!-- Stats Odometer Reels -->
        <section class="stats" id="statsSection" aria-label="Studio numbers">
          <div class="stats__grid">
            ${DATA.stats
              .map(
                (st) => `
              <div class="stat-cell">
                ${odometerHtml(st.value, st.suffix)}
                <span class="stat-cell__label">${escapeHtml(st.label)}</span>
                <span class="stat-cell__sub">${escapeHtml(st.sub)}</span>
              </div>`
              )
              .join('')}
          </div>
        </section>

        <!-- Services Accordion -->
        <section class="services" id="servicesSection">
          <div class="services__header">
            <p class="eyebrow">What I Do</p>
            <h2 class="section-title">SERVICES</h2>
          </div>
          <div class="services__list">${servicesHtml}</div>
        </section>
      </div>
      ${renderFooter('WORK', '/work')}`;
  }

  /* ================= VIEW: WORK ================= */
  function viewWork() {
    const items = DATA.caseStudies
      .map(
        (c) => `
      <article class="split-work__item reveal-up">
        <div class="split-work__info">
          <span class="eyebrow">Case ${c.index}</span>
          <h2 class="split-work__title">${escapeHtml(c.title)}</h2>
          <p class="split-work__role">${escapeHtml(c.role)}</p>
          <p class="split-work__desc">${escapeHtml(c.summary)}</p>
          <div class="case-card__tags">
            ${c.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="split-work__actions">
            <a href="#/work/${c.slug}" data-route="/work/${c.slug}" class="pill-btn pill-btn--solid rolling-link">${rollingText('VIEW CASE STUDY →')}</a>
          </div>
        </div>
        <a href="#/work/${c.slug}" data-route="/work/${c.slug}" class="split-work__media" data-cursor-label="Open ${escapeHtml(c.title)}">
          <img src="${c.cover}" alt="${escapeHtml(c.title)} showcase" loading="lazy" />
        </a>
      </article>`
      )
      .join('');

    const wallTiles = DATA.logos
      .map(
        (l) => `
      <button type="button" class="logo-tile" data-lightbox="${l.src}" data-caption="${escapeHtml(l.name)} — ${escapeHtml(l.cat)}" data-cursor-label="${escapeHtml(l.name)}">
        <img src="${l.src}" alt="${escapeHtml(l.name)} logo" loading="lazy" />
      </button>`
      )
      .join('');

    return `
      <div class="page-surface">
        <section class="subpage-hero">
          <p class="eyebrow">Branding &amp; Packaging</p>
          <h1 class="subpage-h1">SELECTED WORK</h1>
          <p class="subpage-lead">${escapeHtml(DATA.owner.brandingPhilosophy)}</p>
        </section>

        <section class="split-work">${items}</section>

        <section class="logo-wall-section">
          <p class="eyebrow">Marks &amp; Monograms</p>
          <h2 class="section-title">LOGO ARCHIVE</h2>
          <div class="logo-wall">${wallTiles}</div>
          <div class="home-works__cta">
            <a href="#/archive" data-route="/archive" class="pill-btn rolling-link">${rollingText('VIEW POSTS & BOOK COVERS →')}</a>
          </div>
        </section>
      </div>
      ${renderFooter('ARCHIVE', '/archive')}`;
  }

  /* ================= VIEW: CASE STUDY ================= */
  function viewCase(slug) {
    const idx = DATA.caseStudies.findIndex((c) => c.slug === slug);
    if (idx === -1) return viewWork();
    const c = DATA.caseStudies[idx];
    const next = DATA.caseStudies[(idx + 1) % DATA.caseStudies.length];

    return `
      <div class="page-surface">
        <section class="case-hero" style="background: radial-gradient(70% 60% at 75% 10%, ${c.accentGlow}, transparent 68%);">
          <a href="#/work" data-route="/work" class="eyebrow">← Back to Work</a>
          <div class="case-hero__tags">
            <span class="tag-pill">Case ${c.index}</span>
            ${c.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
          </div>
          <h1 class="case-hero__title">${escapeHtml(c.title)}</h1>
          <div class="case-hero__cover">
            <img src="${c.cover}" alt="${escapeHtml(c.title)} overview" />
          </div>
        </section>

        <section class="case-body">
          <div>
            <h2>THE CONCEPT</h2>
            ${c.narrative.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
          <aside class="case-aside">
            <div>
              <p class="eyebrow" style="margin-bottom:12px;">Deliverables</p>
              <ul class="case-aside__list">
                ${c.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <p class="eyebrow" style="margin-bottom:12px;">Brand Palette</p>
              <div class="palette-swatches">
                ${c.palette
                  .map(
                    (hex) => `
                  <div class="swatch">
                    <span class="swatch__dot" style="background:${hex};"></span>
                    <span>${hex}</span>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
            <a href="#/contact" data-route="/contact" class="pill-btn pill-btn--solid rolling-link" style="justify-content:center;">${rollingText('START A SIMILAR PROJECT →')}</a>
          </aside>
        </section>

        <section class="case-gallery" aria-label="${escapeHtml(c.title)} gallery">
          ${c.gallery
            .map(
              (g) => `
            <button type="button" class="case-gallery__item ${g.wide ? 'is-wide' : ''}" data-lightbox="${g.src}" data-caption="${escapeHtml(g.alt)}" data-cursor-label="Expand">
              <img src="${g.src}" alt="${escapeHtml(g.alt)}" loading="lazy" />
            </button>`
            )
            .join('')}
        </section>

        <a href="#/work/${next.slug}" data-route="/work/${next.slug}" class="next-project" data-preview="${next.cover}">
          <div>
            <p class="eyebrow">Next Case Study</p>
            <h2 class="next-project__title">${escapeHtml(next.title)} →</h2>
          </div>
          <span class="tag-pill">${escapeHtml(next.role)}</span>
        </a>
      </div>
      ${renderFooter('ABOUT', '/about')}`;
  }

  /* ================= VIEW: ARCHIVE ================= */
  function viewArchive() {
    const cats = ['All', 'Social Post', 'Food Photography', 'Book Cover'];
    const cards = DATA.archive
      .map(
        (a) => `
      <button type="button" class="archive-card reveal-up is-in" data-cat="${escapeHtml(a.cat)}" data-lightbox="${a.src}" data-caption="${escapeHtml(a.title)} — ${escapeHtml(a.client)}" data-cursor-label="View">
        <div class="archive-card__media">
          <img src="${a.src}" alt="${escapeHtml(a.title)}" loading="lazy" />
        </div>
        <div class="archive-card__meta">
          <div style="text-align:left;">
            <div class="archive-card__title">${escapeHtml(a.title)}</div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-top:3px;">${escapeHtml(a.client)}</div>
          </div>
          <span class="archive-card__cat">${escapeHtml(a.cat)}</span>
        </div>
      </button>`
      )
      .join('');

    return `
      <div class="page-surface">
        <section class="subpage-hero">
          <p class="eyebrow">Photography &middot; Editing &middot; Editorial</p>
          <h1 class="subpage-h1">ARCHIVE</h1>
          <p class="subpage-lead">Social media campaign posts for Patty Shatty, food photography edits for Foodverse, and hand-illustrated editorial book covers — all crafted with distinct visual energy.</p>
          <div class="filter-bar" role="tablist" aria-label="Filter archive">
            ${cats.map((c, i) => `<button type="button" class="filter-btn ${i === 0 ? 'is-active' : ''}" data-filter="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
          </div>
        </section>

        <section class="archive-grid" id="archiveGrid">${cards}</section>
      </div>
      ${renderFooter('ABOUT', '/about')}`;
  }

  /* ================= VIEW: ABOUT (Colophon Plate, No Face) ================= */
  function viewAbout() {
    return `
      <div class="page-surface">
        <section class="about-hero">
          <div>
            <p class="eyebrow">About &middot; Artist / Designer</p>
            <h1 class="subpage-h1">SYED ALI<br />HASSAN</h1>
            <p class="subpage-lead">Bilingual in English &amp; Urdu. Grounded in Fine Arts. Building original brand worlds from scratch in Procreate.</p>
          </div>
          <div class="colophon-plate reveal-up is-in" aria-label="Studio by Syed signature emblem">
            <div class="colophon-plate__top">
              <span>ARCHIVE EDITION</span>
              <span>EST. ${DATA.owner.year}</span>
            </div>
            <img src="${DATA.owner.logoCream}" alt="Syed Ali Hassan signature S logo" class="colophon-plate__logo" />
            <div class="colophon-plate__bot">
              <span>STUDIO BY SYED</span>
              <span>EN / اردو</span>
            </div>
          </div>
        </section>

        <section class="about-story">
          <p class="about-story__big reveal-up">${escapeHtml(DATA.owner.bioLead)}</p>
          <p class="about-story__sub reveal-up">${escapeHtml(DATA.owner.bioPhilosophy)}</p>
        </section>

        <section class="craft-widget-section">
          <div>
            <p class="eyebrow">Software &amp; Workflow</p>
            <h2 class="section-title" style="margin:10px 0 24px;">PROCREATE<br />STUDIO</h2>
            ${DATA.craftPillars
              .map(
                (p) => `
              <div style="margin-bottom:22px;">
                <h3 style="font-family:var(--font-display);font-size:30px;color:var(--text-pure);margin-bottom:6px;">${escapeHtml(p.title)}</h3>
                <p style="color:var(--text-soft);font-size:15.5px;line-height:1.65;max-width:560px;">${escapeHtml(p.text)}</p>
              </div>`
              )
              .join('')}
            <div class="procreate-img-wrap">
              <img src="${DATA.owner.procreateImg}" alt="iPad, Apple Pencil and Procreate setup" loading="lazy" />
            </div>
          </div>

          <div class="phone-demo" aria-label="Interactive brand style explorer">
            <span class="phone-demo__badge">TRY IT</span>
            <div class="phone-demo__top">
              <span class="phone-demo__title">STUDIO EXPLORER</span>
              <span class="tag-pill">Procreate</span>
            </div>
            <div class="phone-demo__tabs">
              <button type="button" class="phone-tab is-active" data-mood="luxury">Quiet Luxury</button>
              <button type="button" class="phone-tab" data-mood="playful">Playful Bold</button>
            </div>
            <div class="phone-demo__preview" id="moodPreview" style="background:linear-gradient(135deg,#2b070b,#5e1018);color:#f3e8d4;">
              <h4 id="moodTitle">MAISON MARQUISE</h4>
              <p id="moodDesc">Museum-archive minimalism, fine serif wordmarks, gold foil restraint, and timeless leather embossing.</p>
              <div class="phone-demo__swatches" id="moodSwatches">
                <span style="background:#2B070B;"></span>
                <span style="background:#681018;"></span>
                <span style="background:#E5CBA2;"></span>
                <span style="background:#F3E8D4;"></span>
              </div>
            </div>
            <p class="eyebrow" style="margin-bottom:10px;">Client Hand-Off Checklist</p>
            <div class="checklist" id="handOffChecklist">
              <button type="button" class="checklist__item is-done"><span>Hand-sketched concepts</span><span class="checklist__check">✓</span></button>
              <button type="button" class="checklist__item is-done"><span>Custom logo &amp; monogram</span><span class="checklist__check">✓</span></button>
              <button type="button" class="checklist__item"><span>Layered PSD source files</span><span class="checklist__check"></span></button>
              <button type="button" class="checklist__item"><span>Print-ready hi-res exports</span><span class="checklist__check"></span></button>
            </div>
          </div>
        </section>

        <section class="edu-grid">
          <p class="eyebrow">Academic Foundation</p>
          <h2 class="section-title">EDUCATION</h2>
          <div class="edu-cols">
            ${DATA.education
              .map(
                (e) => `
              <div class="edu-card reveal-up">
                <p class="edu-card__level">${escapeHtml(e.level)}</p>
                <h3>${escapeHtml(e.school)}</h3>
                <p>${escapeHtml(e.desc)}</p>
              </div>`
              )
              .join('')}
          </div>
        </section>

        <section class="toolkit-grid">
          <p class="eyebrow">Skills</p>
          <h2 class="section-title">TOOLKIT</h2>
          <div class="toolkit-cols">
            ${DATA.toolkit
              .map(
                (col) => `
              <div class="toolkit-col">
                <h3>${escapeHtml(col.title)}</h3>
                <ul>${col.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
              </div>`
              )
              .join('')}
          </div>
        </section>
      </div>
      ${renderFooter('CONTACT', '/contact')}`;
  }

  /* ================= VIEW: CONTACT ================= */
  function viewContact() {
    return `
      <div class="page-surface">
        <section class="contact-page">
          <div>
            <p class="eyebrow">Start a Conversation</p>
            <h1 class="subpage-h1">LET'S<br />CONNECT</h1>
            <p class="subpage-lead">Available for brand identity systems, artisanal packaging suites, custom logo marks, book covers, and creative collaborations — English or Urdu.</p>

            <div class="contact-cards">
              <div class="contact-card">
                <div>
                  <p class="contact-card__label">Email</p>
                  <a href="mailto:${DATA.owner.email}" class="contact-card__val">${DATA.owner.email}</a>
                </div>
                <button type="button" class="contact-card__btn" data-copy="${DATA.owner.email}">Copy</button>
              </div>

              <div class="contact-card">
                <div>
                  <p class="contact-card__label">Phone / WhatsApp</p>
                  <a href="${DATA.owner.phoneHref}" class="contact-card__val">${DATA.owner.phone}</a>
                </div>
                <button type="button" class="contact-card__btn" data-copy="${DATA.owner.phone}">Copy</button>
              </div>

              <div class="contact-card">
                <div>
                  <p class="contact-card__label">Instagram</p>
                  <a href="${DATA.owner.instagram}" target="_blank" rel="noopener" class="contact-card__val">${DATA.owner.handle}</a>
                </div>
                <a href="${DATA.owner.instagram}" target="_blank" rel="noopener" class="contact-card__btn">Open ↗</a>
              </div>
            </div>
          </div>

          <form class="inquiry-form" id="inquiryForm">
            <h2 style="font-family:var(--font-display);font-size:42px;line-height:0.95;color:var(--text-pure);">PROJECT BRIEF</h2>
            <p style="font-size:14px;color:var(--text-muted);margin-top:-6px;">Sending opens your email client pre-filled with your brief to ${DATA.owner.email}.</p>
            <div class="field">
              <label for="fName">Your Name</label>
              <input id="fName" name="name" type="text" required placeholder="e.g. Sara Khan" />
            </div>
            <div class="field">
              <label for="fEmail">Your Email</label>
              <input id="fEmail" name="email" type="email" required placeholder="you@brand.com" />
            </div>
            <div class="field">
              <label for="fService">Project Type</label>
              <select id="fService" name="service">
                <option>Brand Identity System</option>
                <option>Packaging Design Suite</option>
                <option>Custom Logo / Monogram</option>
                <option>Social Posts / Food Photography</option>
                <option>Book Cover / Editorial Illustration</option>
              </select>
            </div>
            <div class="field">
              <label for="fMessage">Tell me about your brand</label>
              <textarea id="fMessage" name="message" rows="4" required placeholder="Goals, aesthetic direction, timeline..."></textarea>
            </div>
            <button type="submit" class="pill-btn pill-btn--solid rolling-link" style="justify-content:center;">${rollingText('SEND BRIEF →')}</button>
          </form>
        </section>
      </div>
      ${renderFooter('HOME', '/')}`;
  }

  /* Toast */
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }

  /* Lightbox */
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    lightboxCaption.textContent = caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeMobileMenu();
      floatingDock.classList.remove('is-open');
    }
  });

  /* Mobile Menu */
  function closeMobileMenu() {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    burgerBtn.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  }
  burgerBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('is-open');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    burgerBtn.classList.toggle('is-open', open);
    burgerBtn.setAttribute('aria-expanded', String(open));
  });

  /* Floating Dock */
  dockTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = floatingDock.classList.toggle('is-open');
    dockTrigger.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!floatingDock.contains(e.target)) {
      floatingDock.classList.remove('is-open');
      dockTrigger.setAttribute('aria-expanded', 'false');
    }
  });

  /* Unified Zero-Lag Scroll Engine (Progress Bar + Header + Dock + Reveals + Word Scrub + Odometers) */
  function updateScrollEffects() {
    scrollRaf = null;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (y / docH) * 100));
    scrollProgress.style.width = pct.toFixed(2) + '%';

    header.classList.toggle('is-scrolled', y > 160);
    floatingDock.classList.toggle('is-visible', y > 240);

    const vh = window.innerHeight || 800;

    // 1. Word-by-word scroll illumination (always legible, silky smooth)
    const intro = document.getElementById('introWords');
    if (intro) {
      const rect = intro.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.90 - rect.top) / (rect.height + vh * 0.30)));
      const words = intro.querySelectorAll('.word-reveal');
      const count = Math.floor(progress * (words.length + 1));
      words.forEach((w, i) => w.classList.toggle('is-lit', i < count));
    }

    // 2. Reliable .reveal-up entrance (dual check with IntersectionObserver)
    main.querySelectorAll('.reveal-up:not(.is-in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94) el.classList.add('is-in');
    });

    // 3. Bulletproof Odometer Reel trigger
    const statsSec = document.getElementById('statsSection');
    if (statsSec && !odometerPlayed) {
      const r = statsSec.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) {
        triggerOdometers(statsSec);
      }
    }
  }

  function requestScrollTick() {
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(updateScrollEffects);
    }
  }
  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });

  function triggerOdometers(container) {
    if (odometerPlayed) return;
    odometerPlayed = true;
    const strips = container.querySelectorAll('.odometer__strip');
    strips.forEach((strip, i) => {
      const target = parseInt(strip.getAttribute('data-target'), 10) || 0;
      strip.style.transform = 'translate3d(0, 0%, 0)';
      setTimeout(() => {
        requestAnimationFrame(() => {
          strip.style.transform = `translate3d(0, -${target * 10}%, 0)`;
        });
      }, 60 + i * 95);
    });
  }

  /* Lightweight Custom Cursor (fine pointers only, pure translate3d) */
  const cursor = document.getElementById('customCursor');
  const cursorLabel = document.getElementById('customCursorLabel');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && cursor) {
    document.addEventListener('mousemove', (e) => {
      const x = e.clientX;
      const y = e.clientY;
      cursor.style.opacity = '1';
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (cursorLabel) {
        cursorLabel.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (hoverFloat.classList.contains('is-visible')) {
        hoverFloat.style.left = x + 150 + 'px';
        hoverFloat.style.top = y - 16 + 'px';
      }
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      const tagged = e.target.closest('[data-cursor-label]');
      const interactive = e.target.closest('a, button');
      cursor.classList.toggle('is-active', Boolean(interactive));
      if (cursorLabel) {
        if (tagged) {
          cursorLabel.textContent = tagged.getAttribute('data-cursor-label');
          cursorLabel.classList.add('is-visible');
        } else {
          cursorLabel.classList.remove('is-visible');
        }
      }
    });

    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      if (cursorLabel) cursorLabel.classList.remove('is-visible');
    });
  }

  /* Bind View-Specific Interactions */
  function hydrateView() {
    activeCleanup.forEach((fn) => fn());
    activeCleanup = [];
    hoverFloat.classList.remove('is-visible');
    odometerPlayed = false;

    const btt = document.getElementById('backToTopBtn');
    if (btt) btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Lightbox triggers
    main.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox(btn.getAttribute('data-lightbox'), btn.getAttribute('data-caption'));
      });
    });

    // Copy buttons
    main.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-copy');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(() => showToast('Copied: ' + val)).catch(() => showToast(val));
        } else {
          showToast(val);
        }
      });
    });

    // IntersectionObserver assisting scroll engine
    if ('IntersectionObserver' in window) {
      const revealEls = main.querySelectorAll('.reveal-up');
      if (revealEls.length) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) {
                en.target.classList.add('is-in');
                io.unobserve(en.target);
              }
            });
          },
          { threshold: 0.06 }
        );
        revealEls.forEach((el) => io.observe(el));
        activeCleanup.push(() => io.disconnect());
      }

      const statsSec = document.getElementById('statsSection');
      if (statsSec) {
        const ioStats = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) {
                triggerOdometers(statsSec);
                ioStats.disconnect();
              }
            });
          },
          { threshold: 0.1 }
        );
        ioStats.observe(statsSec);
        activeCleanup.push(() => ioStats.disconnect());
      }
    }

    // Hero Signature 'S' Olive Brush Spotlight Hover / Touch
    const sigil = document.getElementById('heroSigil');
    if (sigil) {
      const updateSpot = (clientX, clientY, radius) => {
        const stage = sigil.querySelector('.sigil-stage');
        if (!stage) return;
        const r = stage.getBoundingClientRect();
        sigil.style.setProperty('--mx', clientX - r.left + 'px');
        sigil.style.setProperty('--my', clientY - r.top + 'px');
        sigil.style.setProperty('--r', radius + 'px');
      };
      const onMove = (e) => updateSpot(e.clientX, e.clientY, 130);
      const onTouch = (e) => {
        if (e.touches[0]) updateSpot(e.touches[0].clientX, e.touches[0].clientY, 120);
      };
      const onLeave = () => sigil.style.setProperty('--r', '0px');
      sigil.addEventListener('mousemove', onMove);
      sigil.addEventListener('touchmove', onTouch, { passive: true });
      sigil.addEventListener('mouseleave', onLeave);
      sigil.addEventListener('touchend', onLeave);
      activeCleanup.push(() => {
        sigil.removeEventListener('mousemove', onMove);
        sigil.removeEventListener('touchmove', onTouch);
        sigil.removeEventListener('mouseleave', onLeave);
        sigil.removeEventListener('touchend', onLeave);
      });
    }

    // Services Accordion + Floating Preview
    main.querySelectorAll('.service-row').forEach((row) => {
      const trigger = row.querySelector('.service-row__trigger');
      trigger.addEventListener('click', () => {
        const isOpen = row.classList.contains('is-open');
        main.querySelectorAll('.service-row').forEach((r) => {
          r.classList.remove('is-open');
          r.querySelector('.service-row__trigger').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          row.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      const prev = row.getAttribute('data-preview');
      if (prev) {
        row.addEventListener('mouseenter', () => {
          hoverFloatImg.src = prev;
          hoverFloat.classList.add('is-visible');
        });
        row.addEventListener('mouseleave', () => hoverFloat.classList.remove('is-visible'));
      }
    });

    // Next Project hover preview
    const nextProj = main.querySelector('.next-project[data-preview]');
    if (nextProj) {
      const src = nextProj.getAttribute('data-preview');
      nextProj.addEventListener('mouseenter', () => {
        hoverFloatImg.src = src;
        hoverFloat.classList.add('is-visible');
      });
      nextProj.addEventListener('mouseleave', () => hoverFloat.classList.remove('is-visible'));
    }

    // Archive filter buttons
    const filterBtns = main.querySelectorAll('.filter-btn');
    if (filterBtns.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBtns.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const f = btn.getAttribute('data-filter');
          main.querySelectorAll('.archive-card').forEach((card) => {
            const match = f === 'All' || card.getAttribute('data-cat') === f;
            card.style.display = match ? 'flex' : 'none';
          });
        });
      });
    }

    // About interactive mood switcher
    const moodTabs = main.querySelectorAll('.phone-tab');
    if (moodTabs.length) {
      const moods = {
        luxury: {
          bg: 'linear-gradient(135deg,#2b070b,#5e1018)',
          color: '#f3e8d4',
          title: 'MAISON MARQUISE',
          desc: 'Museum-archive minimalism, fine serif wordmarks, gold foil restraint, and timeless leather embossing.',
          swatches: ['#2B070B', '#681018', '#E5CBA2', '#F3E8D4']
        },
        playful: {
          bg: 'linear-gradient(135deg,#4d2a8a,#f05a78)',
          color: '#ffffff',
          title: 'MELT DOWN × PULP',
          desc: 'High-energy retro typography, hand-drawn organic icons, bold fruit/dessert palettes built to pop on shelf.',
          swatches: ['#4D2A8A', '#FF6678', '#C9E74B', '#D2F1FE']
        }
      };
      moodTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          moodTabs.forEach((t) => t.classList.remove('is-active'));
          tab.classList.add('is-active');
          const m = moods[tab.getAttribute('data-mood')];
          const prev = document.getElementById('moodPreview');
          prev.style.background = m.bg;
          prev.style.color = m.color;
          document.getElementById('moodTitle').textContent = m.title;
          document.getElementById('moodDesc').textContent = m.desc;
          document.getElementById('moodSwatches').innerHTML = m.swatches
            .map((c) => `<span style="background:${c};"></span>`)
            .join('');
        });
      });
    }

    // Interactive checklist toggle
    main.querySelectorAll('.checklist__item').forEach((item) => {
      item.addEventListener('click', () => {
        const done = item.classList.toggle('is-done');
        item.querySelector('.checklist__check').textContent = done ? '✓' : '';
      });
    });

    // Contact form mailto
    const form = document.getElementById('inquiryForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const subject = encodeURIComponent(`Portfolio Inquiry: ${fd.get('service')} — ${fd.get('name')}`);
        const body = encodeURIComponent(
          `Name: ${fd.get('name')}\nEmail: ${fd.get('email')}\nProject Type: ${fd.get('service')}\n\n${fd.get('message')}`
        );
        window.location.href = `mailto:${DATA.owner.email}?subject=${subject}&body=${body}`;
        showToast('Opening email draft...');
      });
    }

    // Immediately compute scroll state on mount
    requestAnimationFrame(() => updateScrollEffects());
  }

  /* Apply rolling-text effect to navbar links once */
  document.querySelectorAll('.navbar__links .nav-link').forEach((a) => {
    a.innerHTML = rollingText(a.textContent.trim());
  });

  /* Bulletproof Internal SPA Router (works without hashchange in WebViews/iframes) */
  function setActiveNav(routeKey) {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-nav') === routeKey);
    });
  }

  function renderPath(path, withTransition = false) {
    const clean = (path || '/').replace(/^#/, '');
    const normalized = clean.startsWith('/') ? clean : '/' + clean;
    currentRoute = normalized;
    const parts = normalized.split('/').filter(Boolean);
    const route = parts[0] || 'home';
    const sub = parts[1] || '';

    const mount = () => {
      if (route === 'work' && sub) {
        main.innerHTML = viewCase(sub);
        setActiveNav('work');
      } else if (route === 'work') {
        main.innerHTML = viewWork();
        setActiveNav('work');
      } else if (route === 'archive') {
        main.innerHTML = viewArchive();
        setActiveNav('archive');
      } else if (route === 'about') {
        main.innerHTML = viewAbout();
        setActiveNav('about');
      } else if (route === 'contact') {
        main.innerHTML = viewContact();
        setActiveNav('contact');
      } else {
        main.innerHTML = viewHome();
        setActiveNav('home');
      }
      window.scrollTo(0, 0);
      hydrateView();
    };

    if (!withTransition) {
      mount();
      return;
    }

    pagePanel.classList.add('is-active');
    setTimeout(() => {
      mount();
      setTimeout(() => {
        pagePanel.classList.remove('is-active');
      }, 60);
    }, 150);
  }

  function navigateTo(path) {
    closeMobileMenu();
    floatingDock.classList.remove('is-open');
    dockTrigger.setAttribute('aria-expanded', 'false');
    const clean = (path || '/').replace(/^#/, '');
    const normalized = clean.startsWith('/') ? clean : '/' + clean;
    // Safely reflect hash when supported, without relying on hashchange
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#' + normalized);
      }
    } catch (_) {
      /* Sandbox iframes may restrict replaceState — ignored safely */
    }
    renderPath(normalized, true);
  }

  /* Global delegated click handler — makes EVERY page button work everywhere */
  document.addEventListener('click', (e) => {
    const routeEl = e.target.closest('[data-route]');
    if (routeEl) {
      e.preventDefault();
      navigateTo(routeEl.getAttribute('data-route'));
      return;
    }
    const hashLink = e.target.closest('a[href^="#/"]');
    if (hashLink) {
      e.preventDefault();
      navigateTo(hashLink.getAttribute('href').slice(1));
    }
  });

  /* Still support browser back/forward hash changes where available */
  window.addEventListener('hashchange', () => {
    const h = (window.location.hash || '#/').replace(/^#/, '') || '/';
    if (h !== currentRoute) renderPath(h, true);
  });

  /* Crisp, Fast Preloader (000 -> 100 + antique olive wipe) */
  function runPreloader() {
    const loader = document.getElementById('pageLoader');
    const countEl = document.getElementById('loaderCount');
    let n = 0;
    const step = () => {
      n += Math.floor(Math.random() * 14) + 12;
      if (n >= 100) {
        countEl.textContent = '100';
        setTimeout(() => {
          loader.classList.add('is-wiping');
          setTimeout(() => {
            loader.classList.add('is-done');
            updateScrollEffects();
          }, 300);
        }, 100);
        return;
      }
      countEl.textContent = String(n).padStart(3, '0');
      setTimeout(step, 32);
    };
    step();
  }

  /* Boot */
  const initialHash = (window.location.hash || '').replace(/^#/, '');
  renderPath(initialHash && initialHash.startsWith('/') ? initialHash : '/', false);
  runPreloader();
})();
