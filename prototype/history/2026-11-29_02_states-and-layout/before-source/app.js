/* Relay Tax prototype. Owner app (#tax…) and CPA Partner Portal (#portal…).
   Rule: a fixed formula computes every number; AI-authored text uses the magic role. */
(() => {
  const D = window.TAX;
  const $ = s => document.querySelector(s);
  const app = $('#app'), layer = $('#layer');

  /* ---------- state ---------- */
  const S = {
    taxBalance: D.accounts.tax.balance,
    opBalance: D.accounts.operating.balance,
    setAside: D.setAside,
    cpaTarget: null, cpaNote: '',
    answered: {},
    w9Requested: false,
    q4Paid: false,
    menu: false,
    intro: null,
  };

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n, cents) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  const dt = s => new Date(s + 'T12:00:00Z');
  const fmt = (s, o = { month: 'short', day: 'numeric' }) => dt(s).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  const daysTo = s => Math.round((dt(s) - dt(D.today)) / 864e5);
  const pct = n => Math.round(n * 100) + '%';
  const btn = (label, { variant = 'secondary', size = 'sm', icon, trail, attrs = '', href } = {}) => {
    const inner = `<span class="tg-button__body"><span class="tg-button__content">${icon ? `<span class="tg-button__visual"><i class="ph ph-${icon}"></i></span>` : ''}<span class="tg-button__label">${label}</span>${trail ? `<span class="tg-button__visual"><i class="ph ph-${trail}"></i></span>` : ''}</span></span>`;
    return href ? `<a class="tg-button tg-button--${variant} tg-button--${size}" href="${href}" ${attrs}>${inner}</a>` : `<button type="button" class="tg-button tg-button--${variant} tg-button--${size}" ${attrs}>${inner}</button>`;
  };
  const badge = (variant, text, icon) => `<span class="tg-badge tg-badge--${variant}">${icon ? `<i class="ph-bold ph-${icon}"></i>` : ''}${text}</span>`;
  const progress = (p, color, size = 'md') => `<div class="tg-progress tg-progress--${size}" role="progressbar" aria-valuenow="${Math.round(p * 100)}" aria-valuemin="0" aria-valuemax="100"><div class="tg-progress__item" style="--progress:${Math.min(100, p * 100)}%;${color ? `--tg-progress-color:var(${color})` : ''}"></div></div>`;
  const header = ({ context, title, sub, actions = '', back }) => `<header class="tg-page-header">
    ${context ? `<small class="tg-page-header__context-text">${context}</small>` : ''}
    <div class="tg-page-header__title-area"><div class="tg-page-header__title-content">${back ? `<a class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" href="${back}" aria-label="Back"><i class="ph ph-arrow-left"></i></a>` : ''}<h1 class="tg-page-header__title">${title}</h1></div>
    <div class="tg-page-header__actions">${actions}</div></div>
    ${sub ? `<p class="tg-page-header__subtitle">${sub}</p>` : ''}</header>`;

  /* ---------- the numbers (fixed rules, IRS Topic 306 / Pub 505) ---------- */
  const py = D.priorYear;
  const safeHarborRate = py.agi > 150000 ? 1.1 : 1;
  const relayTarget = Math.round(py.totalTax * safeHarborRate / 4);
  const target = () => S.cpaTarget ?? relayTarget;
  const q4 = D.quarters[3];
  const short = () => Math.max(0, target() - S.taxBalance);
  const paidQs = () => D.quarters.filter(q => q.paid || (q.q === 'Q4' && S.q4Paid));
  const openQuestions = () => D.questions.filter(q => !S.answered[q.id]).length;
  const w9Missing = () => D.contractors.filter(c => c.w9 === 'missing' && !S.w9Requested).length;
  const pkgItems = () => D.packageItems.map(it => {
    if (it.status === 'questions') { const n = openQuestions(); return { ...it, done: !n, note: n ? `${n} quick question${n > 1 ? 's' : ''} left` : `${D.booksTotal.toLocaleString()} transactions, all tax-ready` }; }
    if (it.status === 'w9') return { ...it, done: false, note: S.w9Requested ? 'W-9 requested from Kofi Mensah' : '1 W-9 missing', wait: S.w9Requested };
    if (it.status === 'q4') return { ...it, done: S.q4Paid, note: S.q4Paid ? '4 of 4 paid' : '3 of 4 paid · Q4 due Jan 15', wait: !S.q4Paid };
    if (it.status === 'jan') return { ...it, done: false, wait: true };
    return { ...it, done: true };
  });
  const pkgPct = () => { const it = pkgItems(); return it.filter(i => i.done).length / it.length; };

  /* ---------- shells ---------- */
  const NAV = [['Command centre', [['layout', 'Home'], ['credit-card', 'Spend'], ['paper-plane-tilt', 'Pay'], ['receipt', 'Get Paid'], ['user', 'Contacts']]], ['Banking', [['stack', 'Accounts'], ['swap', 'Transfer'], ['trend-up', 'Capital']]], ['Manage', [['users', 'Team'], ['bank', 'Tax', true], ['gear', 'Settings']]]];
  function ownerShell(body, section = 'Tax') {
    return `<nav class="tg-sidenav app-nav" aria-label="Main">
      <div class="tg-sidenav__header"><p class="tg-sidenav__header-title nav-biz"><span class="nav-biz__mark">O</span><span class="nav-biz__name">${D.owner.business}</span></p></div>
      <div class="tg-sidenav__content"><div class="tg-sidenav__list">${NAV.map(([t, items]) => `<div class="tg-sidenav__title">${t}</div>${items.map(([i, l, on]) => `<a class="tg-sidenav__item" href="${on ? '#tax' : '#'}" ${on ? 'aria-current="page"' : 'data-inert'}><i class="ph ph-${i} tg-sidenav__icon"></i><p class="tg-sidenav__label">${l}</p></a>`).join('')}`).join('')}</div></div>
      <div class="tg-sidenav__footer"><div class="tg-sidenav__title">Help</div><a class="tg-sidenav__item" href="#" data-inert><i class="ph ph-headset tg-sidenav__icon"></i><p class="tg-sidenav__label">Support</p></a></div>
    </nav>
    <div class="app-main">
      <header class="topbar">
        <a href="#tax" class="topbar__logo" aria-label="Relay home"><img src="../../../design-system/assets/relay-logo.svg" alt="Relay" width="64" height="32"></a>
        <span class="topbar__section">${section}</span>
        <div class="topbar__end">
          <button class="topbar__user" data-menu aria-haspopup="true" aria-expanded="${S.menu}"><span class="tg-avatar tg-avatar--sm tg-avatar--brand">${D.owner.initials}</span><span class="topbar__username">${D.owner.name}</span><i class="ph ph-caret-down"></i></button>
          <button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" aria-label="Notifications"><i class="ph ph-bell"></i></button>
          ${S.menu ? `<div class="menu" role="menu"><div class="menu__title">Switch account</div>
            <button class="menu__item" data-go="#portal" role="menuitem"><span class="tg-avatar tg-avatar--sm tg-avatar--sage">${D.cpa.initials}</span><span>${D.cpa.name}, ${D.cpa.title}<small>${D.cpa.firm} · Partner Portal</small></span></button></div>` : ''}
        </div>
      </header>
      <main class="view" id="view">${body}</main>
    </div>`;
  }
  function portalShell(body) {
    return `<div class="app-main">
      <header class="topbar">
        <a href="#portal" class="topbar__logo" aria-label="Partner Portal home"><img src="../../../design-system/assets/relay-logo.svg" alt="Relay" width="64" height="32"></a>
        <span class="topbar__section">Partner Portal</span><span class="portal-tag">${D.cpa.firm}</span>
        <div class="topbar__end">
          <button class="topbar__user" data-menu aria-haspopup="true" aria-expanded="${S.menu}"><span class="tg-avatar tg-avatar--sm tg-avatar--sage">${D.cpa.initials}</span><span class="topbar__username">${D.cpa.name}</span><i class="ph ph-caret-down"></i></button>
          ${S.menu ? `<div class="menu" role="menu"><div class="menu__title">Switch account</div>
            <button class="menu__item" data-go="#tax" role="menuitem"><span class="tg-avatar tg-avatar--sm tg-avatar--brand">${D.owner.initials}</span><span>${D.owner.name}<small>${D.owner.business}</small></span></button></div>` : ''}
        </div>
      </header>
      <main class="view" id="view">${body}</main>
    </div>`;
  }

  /* ---------- owner: Tax home ---------- */
  function timeline() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
    const pos = s => { const d = dt(s), y = d.getUTCFullYear(), m = d.getUTCMonth(); const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return ((y - 2026) * 12 + m + (d.getUTCDate() - 1) / dim) / 16 * 100; };
    const ev = [
      { d: '2026-03-12', l: '', cls: 'is-done', t: '2025 return filed' },
      ...D.quarters.slice(0, 3).map(q => ({ d: q.due, l: q.q, cls: 'is-done', t: `${q.q} paid ${fmt(q.paid)}` })),
      { d: D.today, l: 'Today', cls: 'is-today', t: 'Today' },
      { d: q4.due, l: S.q4Paid ? 'Q4 ✓' : 'Q4 · Jan 15', cls: S.q4Paid ? 'is-done' : 'is-next', t: 'Q4 estimate' },
      { d: '2027-02-01', l: '', cls: '', t: '1099s due; package ready' },
      { d: '2027-04-15', l: 'Apr 15', cls: '', t: 'Maya files your return' },
    ];
    return `<div class="tl" aria-label="Tax year timeline">
      <div class="tl__track"><div class="tl__done" style="width:${pos(D.today)}%"></div>
        ${ev.map(e => `<div class="tl__ev ${e.cls}" style="left:${pos(e.d)}%" title="${esc(e.t)}"><span class="tl__lbl">${e.l}</span><span class="dot"></span></div>`).join('')}
      </div>
      <div class="tl__months" aria-hidden="true">${months.map((m, i) => `<span>${m}${i === 0 || i === 12 ? ` ’${i ? 27 : 26}` : ''}</span>`).join('')}</div>
    </div>
    <div class="tl-legend">
      <div class="tl-item"><i class="ph-fill ph-check-circle" style="color:var(--color-icon-success)"></i><span><b>Q1–Q3 paid on time</b>${money(23400)}, found in your Tax account</span></div>
      <div class="tl-item"><i class="ph ph-calendar-dot" style="color:var(--color-icon-warning)"></i><span><b>Jan 15 · Q4 payment</b>${S.q4Paid ? 'Paid' : `${money(target())} · in ${daysTo(q4.due)} days`}</span></div>
      <div class="tl-item"><i class="ph ph-package" style="color:var(--color-icon-brand-secondary)"></i><span><b>Feb 1 · 1099s and package</b>1099s are due. Maya gets your package.</span></div>
      <div class="tl-item"><i class="ph ph-signature" style="color:var(--color-icon-brand-secondary)"></i><span><b>Apr 15, 2027 · Maya files</b>Pay any balance due</span></div>
    </div>`;
  }

  function home() {
    const sh = short(), covered = sh === 0 || S.q4Paid;
    const src = S.cpaTarget != null
      ? `<i class="ph ph-user-circle-check"></i><span><b>Set by ${D.cpa.name}, ${D.cpa.title}.</b> ${S.cpaNote ? esc(S.cpaNote) : ''}</span>`
      : `<i class="ph ph-info"></i><span><b>Safe harbor target:</b> ${safeHarborRate === 1 ? 'your' : '110% of your'} 2025 tax (${money(py.totalTax)}) ÷ 4. Pay this each quarter and you generally won’t owe an underpayment penalty. Maya can change it. <a class="link" href="#tax/setup">Edit target</a></span>`;
    const line = S.q4Paid ? 'Q4 is paid. You’re covered for 2026.' : covered ? 'You’re covered for Jan 15.' : `You’re ${money(sh)} short for Jan 15.`;
    const hero = `<section class="tg-card tg-card--lg hero" aria-labelledby="next">
      <div>
        <div class="hero__due"><span>Q4 estimated tax · due ${fmt(q4.due, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>${S.q4Paid ? badge('success', 'Paid', 'check') : covered ? badge('success', 'Covered', 'check') : badge('warning', `Short ${money(sh)}`)}</div>
        <h2 class="hero__line" id="next">${line}</h2>
        <div class="hero__nums">
          <div><div class="num-label">Q4 target</div><div class="num tnum">${money(target())}</div></div>
          <div><div class="num-label"><i class="ph ph-bank"></i>In Tax ••${D.accounts.tax.last4}</div><div class="num tnum ${covered ? 'num--good' : ''}">${money(S.q4Paid ? S.taxBalance : S.taxBalance)}</div></div>
        </div>
        ${S.q4Paid ? '' : progress(S.taxBalance / target(), covered ? '--color-evergreen-600' : '--color-background-fill-warning', 'lg')}
        <div class="source">${src}</div>
        <div class="hero__actions">
          ${S.q4Paid ? '' : !covered ? btn(`Move ${money(sh)} to Tax`, { variant: 'primary', size: 'md', icon: 'arrow-down-left', attrs: 'data-topup' }) + btn('See how to pay', { size: 'md', attrs: 'data-pay' }) : btn('Pay Q4', { variant: 'primary', size: 'md', icon: 'arrow-up-right', attrs: 'data-pay' }) + btn('Remind me Jan 12', { size: 'md', icon: 'bell', attrs: 'data-remind' })}
        </div>
      </div>
      <aside class="hero__side" aria-label="Payments this year">
        <p class="eyebrow">2026 payments</p>
        ${D.quarters.map(q => { const paid = q.paid || (q.q === 'Q4' && S.q4Paid); return `<div class="qrow"><span class="qrow__q">${q.q}</span><span class="qrow__main">${paid ? `Paid ${fmt(q.paid || D.today)}` : `Due ${fmt(q.due)}, 2027`}<small>${paid ? 'Found in your Tax account' : `${money(target())} target`}</small></span>${paid ? badge('success', money(q.q === 'Q4' ? target() : q.amount), 'check') : badge('secondary', 'Upcoming')}</div>`; }).join('')}
        <div class="qrow"><span class="qrow__q">MA</span><span class="qrow__main">${D.state.name}<small>${D.state.note}</small></span>${badge('info', 'Maya')}</div>
      </aside>
    </section>`;

    const o = D.outlook, raised = S.setAside >= 0.22;
    const outlook = `<section class="tg-card tg-card--md is-ai">
      <span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate · April 2027</span>
      <h3 class="h2" style="margin-top:var(--space-150)">Profit is up ${pct(o.change)} from last year</h3>
      <p class="sub">Your payments are based on 2025, so expect to owe more in April.</p>
      <div style="margin:var(--space-200) 0"><div class="num-label">Likely owed Apr 15, 2027</div><div class="range">${money(o.aprilLow)}–${money(o.aprilHigh)}</div></div>
      <div class="ai-note">${raised ? `You’re saving 22% until Apr 15, on track for about <b>${money(o.at22)}</b>.` : `You’re still safe from penalties. Saving 15% gets you about <b>${money(o.at15)}</b> by April. Saving 22% gets you about <b>${money(o.at22)}</b>.`}</div>
      <div class="row" style="margin-top:var(--space-200)">${raised ? badge('success', 'Saving 22%', 'check') + btn('Undo', { variant: 'tertiary', attrs: 'data-setaside="0.15"' }) : btn('Save 22% instead', { variant: 'secondary', icon: 'trend-up', attrs: 'data-setaside="0.22"' })}</div>
      <p class="sub" style="margin-top:var(--space-200)">Uses business income in Relay only. <button class="link" data-how>How we estimate this</button></p>
    </section>`;

    const oq = openQuestions(), wm = w9Missing();
    const ready = `<section class="tg-card tg-card--md">
      <h3 class="card-title"><i class="ph-duotone ph-package"></i>Package for Maya</h3>
      <p class="sub">Builds itself. ${pct(pkgPct())} done, ready Feb 1.</p>
      <div style="margin:var(--space-200) 0">${progress(pkgPct(), null, 'sm')}</div>
      <div class="list">
        <a class="li" href="#tax/books"><span class="li__icon"><i class="ph ph-chat-circle-dots"></i></span><span><b>${oq ? `Answer ${oq} questions` : 'Books are ready'}</b><small>${oq ? 'About 30 seconds' : `${D.booksTotal.toLocaleString()} transactions`}</small></span>${oq ? badge('magic', 'Relay asks') : badge('success', 'Done', 'check')}</a>
        <a class="li" href="#tax/1099"><span class="li__icon"><i class="ph ph-identification-card"></i></span><span><b>1099s for 2 contractors</b><small>${wm ? 'Request 1 missing W-9' : 'W-9 requested'}</small></span>${wm ? badge('warning', 'To do') : badge('secondary', 'Waiting')}</a>
        <a class="li" href="#tax/package"><span class="li__icon"><i class="ph ph-folder-simple-user"></i></span><span><b>See what Maya sees</b><small>Shared with accountant access</small></span><i class="ph ph-caret-right muted"></i></a>
      </div>
    </section>`;

    const cpa = `<section class="tg-card tg-card--md">
      <h3 class="card-title"><i class="ph-duotone ph-user-circle-check"></i>Your CPA</h3>
      <div class="firm__head" style="margin-top:var(--space-200)"><span class="tg-avatar tg-avatar--md tg-avatar--sage">${D.cpa.initials}</span><span><b style="font:var(--text-label-md);display:block">${D.cpa.name}, ${D.cpa.title}</b><small class="muted">${D.cpa.firm}</small></span></div>
      <div class="list" style="margin-top:var(--space-200)">
        <div class="li" style="grid-template-columns:1fr"><span><b>Last viewed Nov 26</b><small>Can view your Tax page and set your target. Can’t move money.</small></span></div>
      </div>
      <div class="row" style="margin-top:var(--space-200)">${btn('Message Maya', { icon: 'chat-text', attrs: 'data-msg' })}${btn('See Maya’s view', { variant: 'tertiary', href: '#tax/package' })}</div>
    </section>`;

    return `<div class="page">
      ${header({ context: 'Tax year 2026', title: 'Tax', sub: `${D.owner.legal} · ${D.cpa.name}, ${D.cpa.title}`, actions: btn('Share with Maya', { href: '#tax/package', icon: 'share-network' }) })}
      ${hero}
      <div class="grid-3">${outlook}${ready}${cpa}</div>
      <section class="tg-card tg-card--md"><div class="section-head"><div><h3 class="card-title"><i class="ph-duotone ph-calendar"></i>Your 2026 tax year</h3><p class="sub">You approve money moves. Maya signs the return.</p></div></div>${timeline()}</section>
    </div>`;
  }

  /* ---------- owner: quick questions ---------- */
  function books() {
    const n = openQuestions();
    return `<div class="page">
      ${header({ back: '#tax', context: 'Tax', title: 'Quick Questions', sub: n ? `${n} transactions need a quick answer. The other ${D.booksTotal.toLocaleString()} are ready.` : `All ${(D.booksTotal + D.questions.length).toLocaleString()} transactions are ready.` })}
      ${n ? '' : `<div class="tg-banner tg-banner--success"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-check-circle"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Books are ready for Maya</span><span class="tg-banner__subtitle">Relay remembers your answers next time.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn('Back to Tax', { href: '#tax', size: 'xs' })}</div></div></div></div>`}
      <div class="grid-2" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">
        ${D.questions.map(q => { const a = S.answered[q.id]; return `<section class="tg-card tg-card--md is-ai qcard ${a ? 'is-done' : ''}">
          <div class="qcard__top"><span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay asks</span><span class="muted" style="font:var(--text-body-sm)">${q.date} · ${esc(q.merchant)}</span><span class="spacer"></span><span class="qcard__amt">${money(q.amount, q.amount % 1 !== 0)}</span></div>
          <h3 class="qcard__ask">${q.ask}</h3>
          ${q.hint ? `<p class="sub" style="margin:0">${q.hint}</p>` : ''}
          ${a ? `<div class="qcard__done"><i class="ph-bold ph-check"></i>Saved as “${esc(a)}”<button class="link" data-undo="${q.id}" style="margin-left:var(--space-100)">Change</button></div>` : `<div class="qcard__opts">${q.options.map(o => btn(o, { attrs: `data-answer="${q.id}" data-val="${esc(o)}"` })).join('')}</div>`}
        </section>`; }).join('')}
      </div>
      <p class="sub"><i class="ph ph-lock-simple"></i> Relay doesn’t decide how anything is taxed. Maya does, using your answers.</p>
    </div>`;
  }

  /* ---------- owner: 1099s ---------- */
  function ten99() {
    const need = c => c.method === 'Card' ? ['secondary', 'Not needed', 'Card payments go on the processor’s 1099-K'] : c.type === 'C corporation' ? ['secondary', 'Likely not needed', 'Corporations are usually exempt. Maya will confirm.'] : c.paid >= 2000 ? ['primary', 'Needed', ''] : ['secondary', 'Not needed yet', `${money(2000 - c.paid)} under $2,000`];
    const w9 = c => c.w9 === 'received' ? badge('success', 'Received', 'check') : c.w9 === 'missing' ? (S.w9Requested ? badge('secondary', 'Requested Nov 29') : btn('Request W-9', { variant: 'secondary', size: 'xs', attrs: 'data-w9' })) : '<span class="muted">—</span>';
    return `<div class="page">
      ${header({ back: '#tax', context: 'Tax', title: '1099s for 2026', sub: 'Due to contractors and the IRS by Mon, Feb 1, 2027.', actions: btn('Export CSV', { icon: 'download-simple', attrs: 'data-export="1099 CSV"' }) + btn('Send to Maya', { variant: 'primary', icon: 'paper-plane-tilt', attrs: 'data-send1099' }) })}
      <div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-info"></i></div><div class="tg-banner__text"><span class="tg-banner__title">New for 2026: the threshold is $2,000</span><span class="tg-banner__subtitle">Send a 1099-NEC only to contractors you paid $2,000 or more by bank transfer or check. It was $600.</span></div></div></div></div>
      <section class="tg-card tg-card--md">
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Contractor</th><th class="r">Paid in 2026</th><th>Toward $2,000</th><th>W-9</th><th>1099-NEC</th></tr></thead>
          <tbody>${D.contractors.map(c => { const [v, l, why] = need(c); return `<tr>
            <td><b>${esc(c.name)}</b><small>${esc(c.role)} · ${esc(c.type)}</small></td>
            <td class="r">${money(c.paid)}<br><small>${c.method}</small></td>
            <td>${c.method === 'Card' || c.type === 'C corporation' ? '<span class="muted">—</span>' : `<div class="meter">${progress(c.paid / 2000, c.paid >= 2000 ? '--color-evergreen-600' : '--color-gray-400', 'sm')}<small>${c.paid >= 2000 ? 'Over threshold' : `${pct(c.paid / 2000)} of $2,000`}</small></div>`}</td>
            <td>${w9(c)}</td>
            <td>${badge(v, l)}${why ? `<br><small>${why}</small>` : ''}</td></tr>`; }).join('')}</tbody>
        </table></div>
      </section>
      <p class="sub">Relay prepares the list and W-9s. Maya or a filing service files the forms.</p>
    </div>`;
  }

  /* ---------- owner: package ---------- */
  function pkg() {
    const items = pkgItems();
    return `<div class="page">
      ${header({ back: '#tax', context: 'Tax', title: 'Package for Maya', sub: 'Builds itself as the year goes. Ready Feb 1, 2027.', actions: btn('Download all', { icon: 'download-simple', attrs: 'data-export="ZIP of all files"' }) })}
      <div class="grid-2">
        <section class="tg-card tg-card--md">
          <div class="section-head"><div><h3 class="card-title"><i class="ph-duotone ph-folder-simple-user"></i>2026 package</h3><p class="sub">${items.filter(i => i.done).length} of ${items.length} ready</p></div><div style="min-width:180px">${progress(pkgPct())}</div></div>
          <div class="list">${items.map(it => `<${it.id === 'books' && !it.done ? 'a href="#tax/books"' : it.id === '1099' ? 'a href="#tax/1099"' : 'div'} class="li"><span class="li__icon"><i class="ph ph-${it.icon}"></i></span><span><b>${it.label}</b><small>${it.note}</small></span>${it.done ? badge('success', 'Ready', 'check') : it.wait ? badge('secondary', 'In progress') : badge('magic', 'Needs you')}</${it.id === 'books' && !it.done || it.id === '1099' ? 'a' : 'div'}>`).join('')}</div>
        </section>
        <div style="display:grid;gap:var(--space-200);align-content:start">
          <section class="tg-card tg-card--md">
            <h3 class="card-title"><i class="ph-duotone ph-share-network"></i>Shared with</h3>
            <div class="firm__head" style="margin-top:var(--space-200)"><span class="tg-avatar tg-avatar--md tg-avatar--sage">${D.cpa.initials}</span><span><b style="font:var(--text-label-md);display:block">${D.cpa.name}, ${D.cpa.title}</b><small class="muted">${D.cpa.firm} · Accountant role</small></span></div>
            <div class="review" style="margin-top:var(--space-200)">
              <div class="review__row"><span>Can see</span><span>Tax page, package, transactions</span></div>
              <div class="review__row"><span>Can change</span><span>Quarterly target</span></div>
              <div class="review__row"><span>Can’t</span><span>Move money</span></div>
              <div class="review__row"><span>Exports</span><span>QuickBooks Online, CSV, PDF</span></div>
            </div>
          </section>
          <section class="tg-card tg-card--md tg-card--secondary">
            <h3 class="card-title"><i class="ph-duotone ph-lock-key-open"></i>Your records are yours</h3>
            <p class="sub">Download everything, any time, in standard formats. If you switch CPA or bank, your records come with you.</p>
          </section>
          <section class="tg-card tg-card--md">
            <h3 class="card-title"><i class="ph-duotone ph-handshake"></i>Need a CPA?</h3>
            <p class="sub">Relay partner firms can review your package before your first call.</p>
            <div style="margin-top:var(--space-200)">${btn('Find a CPA', { href: '#tax/find', trail: 'arrow-right' })}</div>
          </section>
        </div>
      </div>
    </div>`;
  }

  /* ---------- owner: find a CPA ---------- */
  function find() {
    return `<div class="page">
      ${header({ back: '#tax/package', context: 'Tax', title: 'Find a CPA', sub: 'Partner firms that work with Relay businesses. Each sets its own fees.' })}
      <div class="grid-3">${D.partners.map(p => `<section class="tg-card tg-card--md firm">
        <div class="firm__head"><span class="tg-avatar tg-avatar--md tg-avatar--${p.yours ? 'sage' : 'blue'}">${p.firm.split(' ').map(w => w[0]).slice(0, 2).join('')}</span><span><b style="font:var(--text-label-md);display:block">${p.firm}</b><small class="muted">${p.who}</small></span>${p.yours ? `<span class="spacer"></span>${badge('success', 'Your CPA')}` : ''}</div>
        <div class="firm__facts"><span><i class="ph ph-target"></i>${p.focus}</span><span><i class="ph ph-clock"></i>${p.reply}</span><span><i class="ph ph-buildings"></i>${p.clients}</span><span><i class="ph ph-currency-dollar"></i>${p.fee}</span></div>
        <div>${p.yours ? btn('Message', { icon: 'chat-text', attrs: 'data-msg' }) : S.intro === p.firm ? badge('success', 'Intro requested', 'check') : btn('Request intro', { attrs: `data-intro="${esc(p.firm)}"` })}</div>
      </section>`).join('')}</div>
      <p class="sub">Firms see your package only after you choose one.</p>
    </div>`;
  }

  /* ---------- owner: setup ---------- */
  function setup() {
    return `<div class="page" style="max-width:720px">
      ${header({ back: '#tax', context: 'Tax', title: 'Your Tax Target', sub: '2 numbers from last year’s return. About a minute.' })}
      <section class="tg-card tg-card--lg form">
        <label class="tg-field"><span class="tg-field__label">Business</span><select class="select" disabled><option>${D.owner.legal} · ${D.owner.entity} · ${D.owner.state}</option></select><span class="sub">From your Relay account</span></label>
        <label class="tg-field"><span class="tg-field__label">Total Tax for 2025</span><span class="tg-input tg-input--md tg-input--has-leading"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="pyTax" value="${py.totalTax.toLocaleString()}" inputmode="decimal"></span><span class="sub">Form 1040, line 24. Not sure? Ask Maya.</span></label>
        <div class="ai-note row"><i class="ph-fill ph-sparkle" style="color:var(--color-icon-magic)"></i><span>Upload your 2025 return and Relay fills these in. We keep the 2 numbers and delete the file.</span><span class="spacer"></span>${btn('Upload return', { size: 'xs', icon: 'upload-simple', attrs: 'data-upload' })}</div>
        <fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Was your 2025 adjusted gross income over $150,000?</legend><span class="sub">Form 1040, line 11b</span>
          <div class="pick"><label class="check"><input type="radio" name="agi" value="no" checked><span><b>No</b><small>Target is 100% of last year’s tax</small></span></label><label class="check"><input type="radio" name="agi" value="yes"><span><b>Yes</b><small>Target is 110% of last year’s tax</small></span></label></div></fieldset>
        <fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Did your 2025 return cover the full year?</legend>
          <div class="pick"><label class="check"><input type="radio" name="full" value="yes" checked><span><b>Yes</b></span></label><label class="check"><input type="radio" name="full" value="no"><span><b>No, 2025 was my first year</b><small>Maya sets your target instead</small></span></label></div></fieldset>
        <div class="result" id="setupResult"></div>
        <div class="modal-foot">${btn('Cancel', { href: '#tax', size: 'md' })}${btn('Save target', { variant: 'primary', size: 'md', attrs: 'data-savesetup' })}</div>
      </section>
    </div>`;
  }
  function updateSetup() {
    const el = $('#setupResult'); if (!el) return;
    const v = parseFloat(($('#pyTax').value || '').replace(/[^0-9.]/g, '')) || 0;
    const hi = document.querySelector('input[name=agi]:checked')?.value === 'yes';
    const full = document.querySelector('input[name=full]:checked')?.value === 'yes';
    el.innerHTML = full ? `<span class="num-label" style="justify-content:center">Your quarterly target</span><span class="num num--good tnum">${money(Math.round(v * (hi ? 1.1 : 1) / 4))}</span><span class="sub">${hi ? '110%' : '100%'} of ${money(v)} ÷ 4. Pay at least this each quarter and you generally won’t owe a penalty for 2026.</span>`
      : `<span class="num-label" style="justify-content:center">Maya will set your target</span><span class="sub">This rule needs a full-year 2025 return. We’ll ask Maya.</span>`;
  }

  /* ---------- CPA: Partner Portal ---------- */
  function portal() {
    const shortN = D.clients.filter(c => c.q4 === 'short').length;
    return `<div class="page">
      ${header({ context: D.cpa.firm, title: 'Clients', sub: 'Tax year 2026 · 5 Relay clients', actions: btn('Invite a client', { icon: 'user-plus' }) })}
      <div class="grid-3">
        <section class="tg-card tg-card--sm"><div class="num-label">Packages on track</div><div class="num tnum">3 of 5</div><p class="sub">Due Feb 1</p></section>
        <section class="tg-card tg-card--sm"><div class="num-label">Short for Jan 15</div><div class="num tnum">${shortN}</div><p class="sub">Relay has reminded them</p></section>
        <section class="tg-card tg-card--sm"><div class="num-label">Open client questions</div><div class="num tnum">${D.clients.reduce((a, c) => a + c.open, 0) - (D.questions.length - openQuestions())}</div><p class="sub">Clients answer in Relay, not by email</p></section>
      </div>
      <section class="tg-card tg-card--md">
        <div class="tbl-wrap"><table class="tbl">
          <thead><tr><th>Client</th><th>Return</th><th>Package</th><th>Jan 15 payment</th><th>Target set by</th><th class="r">Open items</th></tr></thead>
          <tbody>${D.clients.map(c => { const me = c.id === 'ortiz'; const p = me ? pkgPct() : c.pkg; const q4s = me ? (S.q4Paid ? 'paid' : short() ? 'short' : 'covered') : c.q4; const q4n = me ? (S.q4Paid ? 'Paid' : short() ? `Short ${money(short())}` : 'Covered') : c.q4note; const tgt = me ? (S.cpaTarget != null ? 'You' : 'Relay safe harbor') : c.target === 'Your target' ? 'You' : c.target; const open = me ? openQuestions() + w9Missing() : c.open;
            return `<tr class="${me ? 'is-click' : ''}" ${me ? 'data-go="#portal/ortiz"' : ''}>
            <td><b>${c.name}</b><small>${c.owner}</small></td><td>${c.entity}</td>
            <td><div class="meter">${progress(p, null, 'sm')}<small>${pct(p)}</small></div></td>
            <td>${badge(q4s === 'short' ? 'warning' : 'success', q4n, q4s === 'short' ? '' : 'check')}</td>
            <td>${tgt}</td><td class="r">${open}</td></tr>`; }).join('')}</tbody>
        </table></div>
      </section>
    </div>`;
  }
  function client() {
    const items = pkgItems();
    return `<div class="page">
      ${header({ back: '#portal', context: `${D.cpa.firm} · clients`, title: D.owner.business, sub: `${D.owner.name} · Schedule C · ${D.owner.entity} · ${D.owner.state}`, actions: btn('Download package', { icon: 'download-simple', attrs: 'data-export="package (PDF + CSV)"' }) + btn('Ask Sam', { variant: 'primary', icon: 'chat-circle-dots', attrs: 'data-ask' }) })}
      <div class="grid-2">
        <div style="display:grid;gap:var(--space-200);align-content:start">
          <section class="tg-card tg-card--md">
            <div class="section-head"><div><h3 class="card-title"><i class="ph-duotone ph-folder-simple-user"></i>2026 package</h3><p class="sub">Updates live. Ready Feb 1.</p></div><div style="min-width:180px">${progress(pkgPct())}</div></div>
            <div class="list">${items.map(it => `<div class="li"><span class="li__icon"><i class="ph ph-${it.icon}"></i></span><span><b>${it.label}</b><small>${it.note}</small></span>${it.done ? badge('success', 'Ready', 'check') : it.wait ? badge('secondary', 'In progress') : badge('warning', 'Waiting on Sam')}</div>`).join('')}</div>
            <div class="row" style="margin-top:var(--space-200)">${btn('Sync to QuickBooks', { icon: 'arrows-clockwise', attrs: 'data-export="QuickBooks sync"' })}${btn('Export CSV', { icon: 'file-csv', attrs: 'data-export="CSV"' })}${btn('Export PDF', { icon: 'file-pdf', attrs: 'data-export="PDF"' })}</div>
          </section>
          <section class="tg-card tg-card--md">
            <h3 class="card-title"><i class="ph-duotone ph-bank"></i>2026 estimated payments</h3>
            <div class="tbl-wrap" style="margin-top:var(--space-100)"><table class="tbl"><thead><tr><th>Quarter</th><th>Due</th><th>Paid</th><th class="r">Amount</th></tr></thead><tbody>
              ${D.quarters.map(q => { const paid = q.paid || (q.q === 'Q4' && S.q4Paid); return `<tr><td>${q.q}</td><td>${fmt(q.due, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>${paid ? `${fmt(q.paid || D.today)} <small>· IRS USATAXPYMT</small>` : badge(short() ? 'warning' : 'secondary', short() ? `Tax account short ${money(short())}` : 'Covered')}</td><td class="r">${paid ? money(q.q === 'Q4' ? target() : q.amount) : money(target())}</td></tr>`; }).join('')}
            </tbody></table></div>
            <p class="sub">Pulled from Sam’s Relay account.</p>
          </section>
        </div>
        <div style="display:grid;gap:var(--space-200);align-content:start">
          <section class="tg-card tg-card--md">
            <h3 class="card-title"><i class="ph-duotone ph-target"></i>Quarterly target</h3>
            <div style="margin:var(--space-200) 0"><div class="num-label">${S.cpaTarget != null ? 'Set by you' : 'Relay safe harbor'}</div><div class="num tnum">${money(target())}</div>
            <p class="sub">${S.cpaTarget != null ? esc(S.cpaNote || 'Your target') : `100% of 2025 total tax (${money(py.totalTax)}, line 24) ÷ 4. AGI ${money(py.agi)}, under $150,000.`}</p></div>
            <div class="form">
              <label class="tg-field"><span class="tg-field__label">Your Target</span><span class="tg-input tg-input--md tg-input--has-leading"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="cpaAmt" placeholder="9,200" inputmode="decimal" value="${S.cpaTarget ?? ''}"></span></label>
              <label class="tg-field"><span class="tg-field__label">Note for Sam</span><textarea class="tg-textarea" id="cpaNote" rows="2" placeholder="Explain the change">${esc(S.cpaNote)}</textarea></label>
              <div class="row">${btn('Save target', { variant: 'primary', attrs: 'data-savecpa' })}${S.cpaTarget != null ? btn('Reset to safe harbor', { variant: 'tertiary', attrs: 'data-resetcpa' }) : ''}</div>
            </div>
          </section>
          <section class="tg-card tg-card--md is-ai">
            <span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay summary</span>
            <p style="margin:var(--space-150) 0 0">Profit is up ${pct(D.outlook.change)} from 2025. Payments follow the 2025 safe harbor, so Sam expects ${money(D.outlook.aprilLow)}–${money(D.outlook.aprilHigh)} due in April${S.setAside >= .22 ? ' and is saving 22%' : ''}. 2 equipment purchases flagged ($6,430). 1 W-9 ${S.w9Requested ? 'requested' : 'missing'}.</p>
            <p class="sub">Generated from Sam’s Relay data.</p>
          </section>
        </div>
      </div>
    </div>`;
  }

  /* ---------- overlays ---------- */
  const close = () => { layer.innerHTML = ''; layer.onclick = null; };
  let openedAt = 0;
  // ignore a backdrop click that arrives in the same gesture that opened the layer
  const closing = e => e.target.closest('[data-close]') && !(e.target.classList.contains('tg-overlay') && performance.now() - openedAt < 400);
  new MutationObserver(() => { if (layer.innerHTML) openedAt = performance.now(); }).observe(layer, { childList: true });
  function modal(title, body, foot) {
    layer.innerHTML = `<div class="tg-overlay tg-overlay--fixed" data-close></div><div class="tg-modal tg-modal--md tg-modal--fixed" role="dialog" aria-modal="true" aria-labelledby="mt">
      <div class="tg-modal__sticky-header"><div class="tg-modal__sticky-row"></div><button class="tg-icon-button tg-icon-button--tertiary" aria-label="Close" data-close><i class="ph ph-x"></i></button></div>
      <div class="tg-modal__content"><div class="tg-modal__stack"><h2 class="tg-modal__title" id="mt">${title}</h2>${body}</div></div>
      <div class="tg-modal__footer modal-foot">${foot}</div></div>`;
  }
  function topup() {
    const amt = short();
    modal('Move Money to Tax', `<div class="review">
        <div class="review__row"><span>From</span><span>Operating ••${D.accounts.operating.last4} · ${money(S.opBalance, true)}</span></div>
        <div class="review__row"><span>To</span><span>Tax ••${D.accounts.tax.last4}</span></div>
        <div class="review__row"><span>Amount</span><span><b>${money(amt, true)}</b></span></div>
        <div class="review__row"><span>When</span><span>Today</span></div>
        <div class="review__row"><span>Tax after</span><span>${money(S.taxBalance + amt, true)}, covers Jan 15</span></div>
      </div>
      ${S.setAside < .22 ? `<label class="check"><input type="checkbox" id="raise"><span><b><i class="ph-fill ph-sparkle" style="color:var(--color-icon-magic)"></i> Also save 22% until Apr 15</b><small>So April’s bill isn’t a surprise. Change it any time.</small></span></label>` : ''}`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(`Move ${money(amt)}`, { variant: 'primary', size: 'md', attrs: 'data-confirmtopup' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-confirmtopup]')) {
        const raise = $('#raise')?.checked; S.taxBalance += amt; S.opBalance -= amt; if (raise) S.setAside = .22;
        close(); render(); toast('success', `Moved ${money(amt)} to Tax`, `You’re covered for Jan 15.${raise ? ' Saving 22% until Apr 15.' : ''}`);
      }
    };
  }
  function pay() {
    modal('Pay Q4 Estimated Tax', `<div class="review">
        <div class="review__row"><span>Amount</span><span><b>${money(target(), true)}</b></span></div>
        <div class="review__row"><span>Due</span><span>Fri, Jan 15, 2027</span></div>
        <div class="review__row"><span>Pay from</span><span>Tax ••${D.accounts.tax.last4} · ${money(S.taxBalance, true)}</span></div>
      </div>
      ${short() && !S.q4Paid ? `<div class="tg-banner tg-banner--warning"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-warning"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Your Tax account is ${money(short())} short</span><span class="tg-banner__subtitle">Move ${money(short())} first so the payment doesn’t bounce.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn(`Move ${money(short())}`, { size: 'xs', attrs: 'data-totopup' })}</div></div></div></div>` : ''}
      <ol class="steps-list">
        <li><span><b>Open IRS Direct Pay</b><span class="sub" style="display:block">Choose Estimated Tax, Form 1040-ES, tax year 2026.</span></span></li>
        <li><span><b>Pay from your Tax account</b><span class="copy"><span>Routing number</span>${btn('Copy', { variant: 'tertiary', size: 'xs', attrs: 'data-copy' })}</span><span class="copy"><span>Account number ${D.accounts.tax.number}</span>${btn('Copy', { variant: 'tertiary', size: 'xs', attrs: 'data-copy' })}</span></span></li>
        <li><span><b>Relay marks it paid</b><span class="sub" style="display:block">When the payment posts, we mark Q4 paid and Maya sees it. Nothing to upload.</span></span></li>
      </ol>`,
      btn('I already paid', { variant: 'tertiary', size: 'md', attrs: 'data-markpaid' }) + btn('Open IRS Direct Pay', { variant: 'primary', size: 'md', trail: 'arrow-up-right', href: 'https://www.irs.gov/payments/direct-pay-with-bank-account', attrs: 'target="_blank" rel="noopener" data-opened' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-copy]')) return toast('success', 'Copied', '');
      if (e.target.closest('[data-totopup]')) { close(); return topup(); }
      if (e.target.closest('[data-markpaid]') || e.target.closest('[data-opened]')) {
        setTimeout(() => { S.q4Paid = true; S.taxBalance = Math.max(0, S.taxBalance - target()); close(); render(); toast('success', 'Q4 payment found', `${money(target())} to the IRS from Tax ••${D.accounts.tax.last4}. Maya can see it.`); }, e.target.closest('[data-opened]') ? 600 : 0);
      }
    };
  }
  function how() {
    const o = D.outlook;
    layer.innerHTML = `<div class="tg-overlay tg-overlay--fixed" data-close></div><aside class="tg-side-panel tg-side-panel--md tg-side-panel--fixed" role="dialog" aria-modal="true" aria-label="How we estimate April">
      <div class="tg-side-panel__sticky-header"><div class="tg-side-panel__sticky-row"></div><button class="tg-icon-button tg-icon-button--tertiary" aria-label="Close" data-close><i class="ph ph-x"></i></button></div>
      <div class="tg-side-panel__content"><div class="tg-side-panel__stack">
        <span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate</span><h2 class="tg-modal__title">How We Estimate April</h2>
        <div class="review">
          <div class="review__row"><span>Business profit, Jan 1–Nov 28, 2026</span><span>${money(o.ytd2026)}</span></div>
          <div class="review__row"><span>Same period, 2025</span><span>${money(o.ytd2025)}</span></div>
          <div class="review__row"><span>Change</span><span>+${pct(o.change)}</span></div>
          <div class="review__row"><span>2026 payments, paid and due</span><span>${money(py.totalTax)}</span></div>
          <div class="review__row"><span>Likely balance due in April</span><span>${money(o.aprilLow)}–${money(o.aprilHigh)}</span></div>
        </div>
        <p class="sub">We scale last year’s tax by the change in business profit, then widen the range for December and deductions we can’t see. We don’t see spouse income, other jobs or credits. If Maya sets a number, hers replaces ours.</p>
        <p class="sub">Your penalty protection comes from the safe harbor target, not this estimate.</p>
      </div></div></aside>`;
    layer.onclick = e => { if (closing(e)) close(); };
  }
  function toast(variant, title, desc) {
    const el = document.createElement('div');
    el.className = `tg-toast tg-toast--${variant}`;
    el.innerHTML = `<div class="tg-toast__content"><div class="tg-toast__lead"><i class="ph ph-${variant === 'warning' ? 'warning' : 'check-circle'} tg-toast__icon"></i><div class="tg-toast__text"><div class="tg-toast__title">${title}</div>${desc ? `<div class="tg-toast__description">${desc}</div>` : ''}</div></div></div>`;
    $('#toasts').append(el); setTimeout(() => el.remove(), 4200);
  }

  /* ---------- router ---------- */
  const ROUTES = { tax: home, 'tax/books': books, 'tax/1099': ten99, 'tax/package': pkg, 'tax/find': find, 'tax/setup': setup, portal, 'portal/ortiz': client };
  const SECTIONS = { tax: 'Tax', 'tax/books': 'Tax', 'tax/1099': 'Tax', 'tax/package': 'Tax', 'tax/find': 'Tax', 'tax/setup': 'Tax' };
  const route = () => { const r = location.hash.slice(1) || 'tax'; return ROUTES[r] ? r : 'tax'; };
  function render() {
    const r = route(), isPortal = r.startsWith('portal');
    app.className = 'app' + (isPortal ? ' app--portal' : '');
    const scroll = $('#view')?.scrollTop || 0;
    app.innerHTML = isPortal ? portalShell(ROUTES[r]()) : ownerShell(ROUTES[r](), SECTIONS[r]);
    if (render.last === r) $('#view').scrollTop = scroll; render.last = r;
    document.title = isPortal ? 'Partner Portal · Relay' : (r === 'tax' ? 'Tax · Relay' : `${$('h1')?.textContent || 'Tax'} · Relay`);
    if (r === 'tax/setup') updateSetup();
  }
  window.addEventListener('hashchange', () => { S.menu = false; render(); $('#view').scrollTop = 0; });

  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-inert]')) { e.preventDefault(); return; }
    if (t.closest('[data-menu]')) { S.menu = !S.menu; return render(); }
    if (S.menu && !t.closest('.menu')) { S.menu = false; render(); }
    const go = t.closest('[data-go]'); if (go && !layer.contains(go)) { S.menu = false; location.hash = go.dataset.go; return; }
    if (layer.contains(t)) return;
    if (t.closest('[data-topup]')) return topup();
    if (t.closest('[data-pay]')) return pay();
    if (t.closest('[data-how]')) return how();
    if (t.closest('[data-remind]')) return toast('success', 'Reminder set', 'We’ll remind you on Tue, Jan 12.');
    if (t.closest('[data-msg]')) return toast('success', 'Message sent to Maya', 'She usually replies within 1 business day.');
    const sa = t.closest('[data-setaside]'); if (sa) { S.setAside = +sa.dataset.setaside; render(); return toast('success', S.setAside > .15 ? `Saving ${pct(S.setAside)} until Apr 15` : 'Back to saving 15%', S.setAside > .15 ? 'Profit First rule updated.' : ''); }
    const an = t.closest('[data-answer]'); if (an) { S.answered[an.dataset.answer] = an.dataset.val; render(); if (!openQuestions()) toast('success', 'Books are ready', 'Maya can see your answers.'); return; }
    const un = t.closest('[data-undo]'); if (un) { delete S.answered[un.dataset.undo]; return render(); }
    if (t.closest('[data-w9]')) { S.w9Requested = true; render(); return toast('success', 'W-9 requested', 'Kofi Mensah gets a secure link by email. It’s saved here once signed.'); }
    if (t.closest('[data-send1099]')) return toast('success', '1099 list sent to Maya', '2 forms needed. Kofi’s W-9 will follow.');
    const ex = t.closest('[data-export]'); if (ex) return toast('success', 'Download ready', ex.dataset.export);
    const intro = t.closest('[data-intro]'); if (intro) { S.intro = intro.dataset.intro; render(); return toast('success', 'Intro requested', `${S.intro} will reply here. Your package stays private until you accept.`); }
    if (t.closest('[data-upload]')) { $('#pyTax').value = py.totalTax.toLocaleString(); updateSetup(); return toast('success', 'Read your 2025 return', 'Line 24: $31,200 · Line 11b: $138,400. File deleted.'); }
    if (t.closest('[data-savesetup]')) { location.hash = 'tax'; return toast('success', 'Target saved', `${money(relayTarget)} per quarter. Maya can see it.`); }
    if (t.closest('[data-savecpa]')) { const v = parseFloat(($('#cpaAmt').value || '').replace(/[^0-9.]/g, '')); if (!v) return toast('warning', 'Enter a target amount', ''); S.cpaTarget = Math.round(v); S.cpaNote = $('#cpaNote').value.trim(); render(); return toast('success', 'Target saved', `Sam now sees ${money(S.cpaTarget)} per quarter, set by you.`); }
    if (t.closest('[data-resetcpa]')) { S.cpaTarget = null; S.cpaNote = ''; render(); return toast('success', 'Back to Relay’s safe harbor', `${money(relayTarget)} per quarter.`); }
    if (t.closest('[data-ask]')) return toast('success', 'Question sent to Sam', 'It shows up in Sam’s quick questions.');
  });
  document.addEventListener('input', e => { if (e.target.closest('#pyTax')) updateSetup(); });
  document.addEventListener('change', e => { if (e.target.name === 'agi' || e.target.name === 'full') updateSetup(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && layer.innerHTML) close(); });

  render();
})();
