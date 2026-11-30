/* Relay Tax prototype · owner app (#accounts, #tax…) and CPA Partner Portal (#portal…).
   A fixed formula computes every number. AI writes explanations and questions (magic role).
   States: see STATES.md. */
(() => {
  const T = window.TAX, O = T.owner, C = T.cpa;
  const S = JSON.parse(JSON.stringify(T.s));
  Object.assign(S, {
    menu: false, answered: {}, later: [], w9Requested: false, read: new Set(),
    prefs: { due14: true, due3: true, short: true, found: true, cpa: true, outlook: true },
    setupStep: 1, draft: { tax: '', agiHigh: false, full: true, cpaMode: 'invite', email: '' }, setupTried: false,
    selected: new Set(), inviteAccepted: false, justAccepted: false, filingPaid: false,
    others: JSON.parse(JSON.stringify(T.otherThreads)), msgDraft: null,
    intros: {}, clientInvites: [], bannerHidden: false, sent1099: false, shared1099: false,
  });
  const $ = s => document.querySelector(s);
  const slug = f => f.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-+$/, '');
  const app = $('#app'), layer = $('#layer');

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n, cents) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  const dt = s => new Date(s + 'T12:00:00Z');
  const fmt = (s, o = { month: 'short', day: 'numeric' }) => dt(s).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
  const fmtL = s => fmt(s, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const daysTo = s => Math.round((dt(s) - dt(S.today)) / 864e5);
  const inDays = s => { const d = daysTo(s); return d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`; };
  const pct = n => Math.round(n * 100) + '%';
  const num = v => parseFloat(String(v).replace(/[^0-9.]/g, '')) || 0;
  const btn = (label, { variant = 'secondary', size = 'sm', icon, trail, attrs = '', href } = {}) => {
    const inner = `<span class="tg-button__body"><span class="tg-button__content">${icon ? `<span class="tg-button__visual"><i class="ph ph-${icon}"></i></span>` : ''}<span class="tg-button__label">${label}</span>${trail ? `<span class="tg-button__visual"><i class="ph ph-${trail}"></i></span>` : ''}</span></span>`;
    return href ? `<a class="tg-button tg-button--${variant} tg-button--${size}" href="${href}" ${attrs}>${inner}</a>` : `<button type="button" class="tg-button tg-button--${variant} tg-button--${size}" ${attrs}>${inner}</button>`;
  };
  const badge = (variant, text, icon) => `<span class="tg-badge tg-badge--${variant}">${icon ? `<i class="ph-bold ph-${icon}"></i>` : ''}${text}</span>`;
  const progress = (p, color, size = 'md', label = '') => `<div class="tg-progress tg-progress--${size}" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${Math.round(Math.min(1, p) * 100)}" aria-valuemin="0" aria-valuemax="100"><div class="tg-progress__item" style="--progress:${Math.min(100, p * 100)}%;${color ? `--tg-progress-color:var(${color})` : ''}"></div></div>`;
  const avatar = (who, size = 'md') => `<span class="tg-avatar tg-avatar--${size} tg-avatar--${who === 'cpa' ? 'sage' : 'brand'}">${who === 'cpa' ? C.initials : O.initials}</span>`;
  const header = ({ crumbs, title, sub, actions = '' }) => `<header class="tg-page-header">
    ${crumbs ? `<nav class="tg-breadcrumbs" aria-label="Breadcrumb"><ol class="tg-breadcrumbs__list">${crumbs.map(([l, h]) => `<li class="tg-breadcrumbs__item">${h ? `<a class="tg-breadcrumbs__link" href="${h}">${l}</a>` : `<span class="tg-breadcrumbs__current">${l}</span>`}</li>`).join('')}</ol></nav>` : ''}
    <div class="tg-page-header__title-area"><div class="tg-page-header__title-content"><h1 class="tg-page-header__title">${title}</h1></div><div class="tg-page-header__actions">${actions}</div></div>
    ${sub ? `<p class="tg-page-header__subtitle">${sub}</p>` : ''}</header>`;
  const layout = (size, head, body, pane) => `<div class="tg-page-layout ${size ? `tg-page-layout--${size}` : ''}"><div class="tg-page-layout__inner">${head}
    <div class="tg-page-layout__body ${pane ? 'has-pane' : ''}"><div class="tg-page-layout__content">${body}</div>${pane ? `<aside class="tg-page-layout__pane tg-page-layout__pane--end" aria-label="Your CPA and to-dos">${pane}</aside>` : ''}</div></div></div>`;
  const disclaimer = `<p class="disclaimer"><i class="ph ph-info"></i>Estimates, not tax advice. Your CPA has the final say.</p>`;

  /* ---------- the numbers (IRS Topic 306 / Pub 505) ---------- */
  const py = () => S.priorYear;
  const rateFor = p => p && p.agi > 150000 ? 1.1 : 1;
  const relayTarget = () => py() ? Math.round(py().totalTax * rateFor(py()) / 4) : null;
  const target = () => S.cpaTarget?.fed ?? (S.setupDone ? relayTarget() : null);
  const nextQ = () => S.quarters.find(q => !q.paid && daysTo(q.due) >= 0) || S.quarters.find(q => !q.paid);
  const allPaid = () => S.quarters.every(q => q.paid);
  const short = () => Math.max(0, (target() || 0) - S.taxBalance);
  const foundPaid = () => S.quarters.filter(q => q.paid);
  const foundTotal = () => foundPaid().reduce((a, q) => a + q.amount, 0);
  const lateCost = (amt, days) => Math.max(1, Math.round(amt * 0.07 * days / 365));
  const next = () => S.filing ? { nextTax: S.filing.nextTax, nextAgi: S.filing.nextAgi, q: Math.round(S.filing.nextTax * (S.filing.nextAgi > 150000 ? 1.1 : 1) / 4) } : null;
  const phase = () => !S.setupDone ? 'setup' : S.filing ? 'filing' : target() == null ? 'awaiting' : allPaid() ? 'paid' : 'inyear';
  const openQs = () => T.questions.filter(q => !S.answered[q.id]);
  const w9Missing = () => T.contractors.filter(c => c.w9 === 'missing' && !S.w9Requested).length;
  const pkgItems = () => {
    const oq = openQs().length;
    return [
      { id: 'books', label: 'Categorized transactions', icon: 'list-checks', state: oq ? 'you' : 'ready', note: oq ? `${oq} quick question${oq > 1 ? 's' : ''} left` : `${(T.booksTotal + T.questions.length).toLocaleString()} transactions, all ready`, href: '#tax/books' },
      { id: '1099', label: '1099s and W-9s', icon: 'identification-card', state: S.w9Requested ? 'progress' : 'you', note: S.w9Requested ? 'W-9 requested from Kofi Mensah' : '1 W-9 missing', href: '#tax/1099' },
      { id: 'est', label: 'Estimated tax payments', icon: 'bank', state: allPaid() ? 'ready' : 'progress', note: `${foundPaid().length} of 4 paid` },
      { id: 'stmt', label: 'Bank statements, 12 months', icon: 'file-text', state: 'progress', note: 'Available after Dec 31' },
      { id: 'pl', label: 'Profit and loss, Jan–Dec 2026', icon: 'chart-bar', state: 'ready', note: 'Built from your Relay accounts' },
      { id: 'draws', label: 'Owner draws', icon: 'hand-coins', state: 'ready', note: '$96,000 so far' },
      { id: 'equip', label: 'Equipment purchases', icon: 'camera', state: 'ready', note: '2 flagged · $6,430' },
    ];
  };
  const pkgPct = () => { const i = pkgItems(); return i.filter(x => x.state === 'ready').length / i.length; };
  const unread = () => (S.notifications || []).filter(n => !S.read.has(n.id)).length;

  /* ---------- shells ---------- */
  const NAV = [['Command centre', [['layout', 'Home'], ['credit-card', 'Spend'], ['paper-plane-tilt', 'Pay'], ['receipt', 'Get Paid'], ['user', 'Contacts']]], ['Banking', [['stack', 'Accounts', '#accounts'], ['swap', 'Transfer'], ['trend-up', 'Capital']]], ['Manage', [['users', 'Team'], ['bank', 'Tax', '#tax', () => S.unread.owner + S.requests.filter(r => r.status === 'open').length], ['gear', 'Settings']]]];
  function ownerShell(body, section, route) {
    const n = unread();
    return `<nav class="tg-sidenav app-nav" aria-label="Main">
      <div class="tg-sidenav__header"><p class="tg-sidenav__header-title nav-biz"><span class="nav-biz__mark">O</span><span class="nav-biz__name">${O.business}</span></p></div>
      <div class="tg-sidenav__content"><div class="tg-sidenav__list">${NAV.map(([t, items]) => `<div class="tg-sidenav__title">${t}</div>${items.map(([i, l, h, count]) => `<a class="tg-sidenav__item" href="${h || '#'}" ${h ? `aria-current="${route.startsWith(h.slice(1)) ? 'page' : 'false'}"` : 'data-inert'}><i class="ph ph-${i} tg-sidenav__icon"></i><p class="tg-sidenav__label">${l}</p>${count && count() ? `<span class="tg-sidenav__trailing"><span class="tg-sidenav__count">${count()}</span></span>` : ''}</a>`).join('')}`).join('')}</div></div>
      <div class="tg-sidenav__footer"><div class="tg-sidenav__title">Help</div><a class="tg-sidenav__item" href="#" data-inert><i class="ph ph-headset tg-sidenav__icon"></i><p class="tg-sidenav__label">Support</p></a></div>
    </nav>
    <div class="app-main">
      <header class="topbar">
        <a href="#accounts" class="topbar__logo" aria-label="Relay home"><img src="../../../design-system/assets/relay-logo.svg" alt="Relay" width="64" height="32"></a>
        <span class="topbar__section">${section}</span>
        <div class="topbar__end">
          <button class="topbar__user" data-menu aria-haspopup="true" aria-expanded="${S.menu}">${avatar('owner', 'sm')}<span class="topbar__username">${O.name}</span><i class="ph ph-caret-down"></i></button>
          <span class="bell"><button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" aria-label="Notifications${n ? `, ${n} unread` : ''}" data-notif><i class="ph ph-bell"></i></button>${n ? `<span class="bell__dot" aria-hidden="true">${n}</span>` : ''}</span>
          ${S.menu ? `<div class="menu" role="menu"><div class="menu__title">Switch account</div><button class="menu__item" data-go="#portal" role="menuitem">${avatar('cpa', 'sm')}<span>${C.name}, ${C.title}<small>${C.firm} · Partner Portal</small></span></button></div>` : ''}
        </div>
      </header>
      <main class="view" id="view">${body}</main>
    </div>`;
  }
  function portalShell(body, r) {
    const unreadAll = S.unread.cpa + Object.values(S.others).reduce((a, t) => a + t.unread, 0);
    const item = (i, l, h, n) => `<a class="tg-sidenav__item" href="${h}" aria-current="${(h === '#portal' ? (r === 'portal' || r === 'portal/ortiz') : r.startsWith(h.slice(1))) ? 'page' : 'false'}"><i class="ph ph-${i} tg-sidenav__icon"></i><p class="tg-sidenav__label">${l}</p>${n ? `<span class="tg-sidenav__trailing"><span class="tg-sidenav__count">${n}</span></span>` : ''}</a>`;
    return `<nav class="tg-sidenav app-nav" aria-label="Partner Portal">
      <div class="tg-sidenav__header"><p class="tg-sidenav__header-title nav-biz"><span class="nav-biz__mark">N</span><span class="nav-biz__name">${C.firm}</span></p></div>
      <div class="tg-sidenav__content"><div class="tg-sidenav__list"><div class="tg-sidenav__title">Practice</div>${item('users', 'Clients', '#portal')}${item('chat-circle-text', 'Messages', '#portal/messages', unreadAll)}<a class="tg-sidenav__item" href="#" data-inert><i class="ph ph-gear tg-sidenav__icon"></i><p class="tg-sidenav__label">Settings</p></a></div></div>
    </nav>
    <div class="app-main">
      <header class="topbar">
        <a href="#portal" class="topbar__logo" aria-label="Partner Portal home"><img src="../../../design-system/assets/relay-logo.svg" alt="Relay" width="64" height="32"></a>
        <span class="topbar__section">Partner Portal</span>
        <div class="topbar__end">
          <button class="topbar__user" data-menu aria-haspopup="true" aria-expanded="${S.menu}">${avatar('cpa', 'sm')}<span class="topbar__username">${C.name}</span><i class="ph ph-caret-down"></i></button>
          ${S.menu ? `<div class="menu" role="menu"><div class="menu__title">Switch account</div><button class="menu__item" data-go="#tax" role="menuitem">${avatar('owner', 'sm')}<span>${O.name}<small>${O.business}</small></span></button></div>` : ''}
        </div>
      </header>
      <main class="view" id="view">${body}</main>
    </div>`;
  }

  /* ---------- owner: Accounts (entry point) ---------- */
  function accounts() {
    const ph = phase();
    const taxStatus = ph === 'setup' ? badge('primary', 'Set a target') : ph === 'awaiting' ? badge('info', 'Waiting on Maya') : ph === 'filing' ? badge('warning', `${money(S.filing.owed + next().q)} due Apr 15`) : ph === 'paid' ? badge('success', 'All 2026 paid', 'check') : short() && daysTo(nextQ().due) > 60 ? badge('info', 'Building up') : short() ? badge('warning', `Short ${money(short())}`) : badge('success', 'Covered', 'check');
    const bal = a => a.id === 'operating' ? S.opBalance : a.id === 'tax' ? S.taxBalance : a.balance;
    const total = T.accounts.reduce((s, a) => s + bal(a), 0);
    const banner = ph === 'setup' && !S.bannerHidden ? `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-bank"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Your Tax account doesn’t know its target</span><span class="tg-banner__subtitle">We found ${foundPaid().length} IRS payments this year (${money(foundTotal())}). Set a target and Relay tells you if you’re covered.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn('Not now', { variant: 'tertiary', size: 'xs', attrs: 'data-dismiss' })}${btn('Set target', { size: 'xs', href: '#tax/setup' })}</div></div></div></div>` : '';
    return layout('', header({ title: 'Accounts', sub: `${money(total)} across ${T.accounts.length} accounts` }), `${banner}
      <section class="tg-card tg-card--md table-card table-card--fit">${dsTable([{ t: 'Account' }, { t: 'Role', m: false }, { t: 'Balance', w: '160px', align: 'end' }, { t: 'Status', w: '176px' }],
        T.accounts.map(a => ({ cls: a.id === 'tax' ? 'tg-table__row--interactive' : '', attrs: a.id === 'tax' ? `data-go="${ph === 'setup' ? '#tax/setup' : '#tax'}"` : '',
          cells: [titleCell('', `${a.name} ••${a.last4}`), textCell(`<span class="muted">${a.role}${a.id === 'tax' ? ` · ${pct(S.setAside)} of income` : ''}</span>`), amountCell(money(bal(a), true)), a.id === 'tax' ? badgeCell(taxStatus) : ''] })))}</section>`);
  }

  /* ---------- owner: Tax home pieces ---------- */
  function stepper() {
    const ph = phase(), nq = nextQ(), steps = S.quarters.map(q => {
      if (q.paid) return { cls: 'is-done', icon: 'check', name: q.q, meta: `Paid ${fmt(q.paid)}` };
      const past = daysTo(q.due) < 0;
      if (S.firstYear && past) return { cls: '', icon: 'minus', name: q.q, meta: 'No payment found' };
      if (q === nq) return { cls: short() && ph === 'inyear' && daysTo(q.due) <= 60 ? 'is-next' : 'is-ok', icon: short() && ph === 'inyear' ? 'circle' : 'check', name: q.q, meta: `Due ${fmt(q.due)}${ph === 'inyear' ? S.plan ? ' · on a plan' : short() && daysTo(q.due) > 60 ? ' · building up' : short() ? ' · short' : ' · covered' : ''}` };
      return { cls: '', icon: 'circle', name: q.q, meta: `Due ${fmt(q.due)}` };
    });
    const file = S.filing ? (S.filingPaid ? { cls: 'is-done', icon: 'check', name: 'File', meta: 'Filed and paid' } : { cls: 'is-next', icon: 'signature', name: 'File', meta: `Filed ${fmt(S.filing.filed)} · ${money(S.filing.owed)} due` })
      : { cls: '', icon: 'signature', name: 'File', meta: `By Apr 15, ${S.taxYear + 1}` };
    return `<section class="tg-card tg-card--md" aria-labelledby="yr"><div class="section-head"><h2 class="card-title" id="yr"><i class="ph-duotone ph-calendar"></i>${S.taxYear} tax year</h2>${foundPaid().length ? `<span class="sub">${money(foundTotal())} paid, found in your account</span>` : ''}</div>
      <ol class="stepper">${[...steps, file].map(s => `<li class="${s.cls}"><span class="step__icon" aria-hidden="true"><i class="ph-bold ph-${s.icon}"></i></span><span class="step__name">${s.name}</span><span class="step__meta">${s.meta}</span></li>`).join('')}</ol></section>`;
  }

  function hero() {
    const ph = phase(), t = target(), q = nextQ();
    const sourceLine = S.cpaTarget ? `${avatar('cpa', 'sm')}<span>Set by ${C.name}, ${C.title}.</span><button class="link" data-history>Why this number</button>` : `<i class="ph ph-shield-check"></i><span>Safe harbor target${S.cpaStatus === 'linked' ? ' · Maya can change it' : ''}.</span><button class="link" data-history>Why this number</button>`;
    if (ph === 'setup') return `<section class="tg-card tg-card--lg hero">
      <p class="hero__due">Q4 estimated tax · due ${fmtL(q.due)}</p>
      <h2 class="hero__line">Know if you’re covered for Jan 15</h2>
      <div class="found"><i class="ph-fill ph-check-circle"></i><span><b>We found ${foundPaid().length} IRS payments this year, ${money(foundTotal())}.</b><br><span class="muted">Add one number from last year’s return and Relay sets your target.</span></span></div>
      <div class="hero__actions">${btn('Set target', { variant: 'primary', size: 'md', href: '#tax/setup' })}${btn('How it works', { variant: 'tertiary', size: 'md', attrs: 'data-how' })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    if (ph === 'awaiting') return `<section class="tg-card tg-card--lg hero">
      <div class="hero__due"><span>Q4 estimated tax · due ${fmtL(q.due)} · ${inDays(q.due)}</span>${badge('info', S.cpaStatus === 'linked' ? 'Waiting on Maya' : 'Needs a CPA')}</div>
      <h2 class="hero__line">${S.cpaStatus === 'none' ? 'Add a CPA to set your target' : S.cpaStatus === 'invited' ? 'Your CPA will set your target' : 'Maya is setting your target'}</h2>
      <p class="hero__body">This is your first full year, so last year’s return can’t set it. ${S.cpaStatus === 'invited' ? 'They’ll see your account once they accept your invite.' : S.cpaStatus === 'linked' ? 'You asked on Nov 20.' : ''} We didn’t find IRS payments this year, so your CPA can tell you if you should catch up.</p>
      <div><div class="num-label">In Tax ••2291</div><div class="num">${money(S.taxBalance)}</div></div>
      <div class="hero__actions">${S.cpaStatus === 'none' ? btn('Find a CPA', { variant: 'primary', size: 'md', href: '#tax/find' }) + btn('Invite your CPA', { size: 'md', attrs: 'data-invite' }) : S.cpaStatus === 'invited' ? btn('Resend invite', { size: 'md', attrs: 'data-resend' }) : btn('Message Maya', { variant: 'primary', size: 'md', icon: 'chat-circle-text', href: '#tax/conversation' })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    if (ph === 'paid' && S.plan) return `<section class="tg-card tg-card--lg hero">
      <div class="hero__due"><span>Q4 estimated tax · paid in part</span>${badge('info', 'On a plan')}</div>
      <h2 class="hero__line">Pay ${money(S.plan.later)} more by ${fmt(S.plan.by)}</h2>
      <p class="hero__body">Estimated late-payment cost: about ${money(S.plan.cost)}. We’ll remind you a week before.</p>
      <div class="hero__actions">${btn(`Move ${money(Math.min(S.plan.later, S.opBalance))} and pay`, { variant: 'primary', size: 'md', attrs: 'data-payrest' })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    if (ph === 'paid') return `<section class="tg-card tg-card--lg hero">
      <div class="hero__due"><span>${S.taxYear} estimated tax</span>${badge('success', 'All paid', 'check')}</div>
      <h2 class="hero__line">All ${S.taxYear} payments are done</h2>
      <p class="hero__body">${money(foundTotal())} paid across 4 quarters. Next, Maya files your return by Apr 15, ${S.taxYear + 1}.</p>
      <div><div class="num-label">In Tax ••2291 for April · saving ${pct(S.setAside)}</div><div class="num num--good">${money(S.taxBalance)}</div></div>
      <div class="hero__actions">${S.cpaStatus === 'linked' ? btn('Open documents', { variant: 'primary', size: 'md', href: '#tax/documents' }) : btn('Add your CPA', { variant: 'primary', size: 'md', attrs: 'data-invite' })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    if (ph === 'filing') {
      const n = next(), total = S.filing.owed + n.q, sh = Math.max(0, total - S.taxBalance);
      if (S.filingPaid) return '';
      return `<section class="tg-card tg-card--lg hero">
        <div class="hero__due"><span>Due ${fmtL('2027-04-15')} · ${inDays('2027-04-15')}</span>${sh ? badge('warning', `Short ${money(sh)}`) : badge('success', 'Covered', 'check')}</div>
        <h2 class="hero__line">Maya filed your 2026 return. ${money(total)} is due Apr 15.</h2>
        <div><div class="meter-big"><span class="num">${money(S.taxBalance)}</span><span class="of">of ${money(total)}</span></div>${progress(S.taxBalance / total, sh ? '--color-background-fill-warning' : '--color-evergreen-600', 'lg', 'Tax account toward Apr 15')}</div>
        <div class="split">
          <div class="split__row tg-card tg-card--xs tg-card--secondary"><span><b>2026 balance due</b><small>From your return, filed ${fmt(S.filing.filed)}</small></span><span class="split__amt">${money(S.filing.owed)}</span>${badge('secondary', 'Form 1040')}</div>
          <div class="split__row tg-card tg-card--xs tg-card--secondary"><span><b>Q1 2027 estimated tax</b><small>Your new target. <button class="link" data-history>Why it went up</button></small></span><span class="split__amt">${money(n.q)}</span>${badge('secondary', '1040-ES')}</div>
        </div>
        <div class="hero__actions">${sh ? btn(`Move ${money(sh)} to Tax`, { variant: 'primary', size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${sh}"` }) + btn('See how to pay', { size: 'md', attrs: 'data-pay="filing"' }) : btn('Pay both', { variant: 'primary', size: 'md', icon: 'arrow-up-right', attrs: 'data-pay="filing"' })}</div>
        <div class="hero__foot">${disclaimer}</div></section>`;
    }
    // in year
    const sh = short(), covered = !sh, cant = sh && S.opBalance < sh, plan = S.plan, far = sh && !plan && daysTo(q.due) > 60;
    if (far) return `<section class="tg-card tg-card--lg hero" aria-labelledby="hl">
      <div class="hero__due"><span>${q.q}${S.taxYear !== 2026 ? ` ${S.taxYear}` : ''} estimated tax · due ${fmtL(q.due)} · ${inDays(q.due)}</span>${badge('info', 'Building up')}</div>
      <h2 class="hero__line" id="hl">${money(sh)} to set aside by ${fmt(q.due)}</h2>
      <p class="hero__body">You’re saving ${pct(S.setAside)} of income into Tax. We’ll tell you if you fall behind.</p>
      <div><div class="meter-big"><span class="num">${money(S.taxBalance)}</span><span class="of">of ${money(t)} target</span></div>${progress(S.taxBalance / t, '--color-evergreen-600', 'lg', 'Tax account toward target')}
        <div class="meter-legend"><span>In Tax ••2291</span><span>${money(sh)} to go</span></div></div>
      <p class="hero__source">${sourceLine}</p>
      <div class="hero__actions">${btn('Move money now', { size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${sh}"` })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    const badgeH = plan ? badge('info', 'On a plan') : covered ? badge('success', 'Covered', 'check') : badge('warning', `Short ${money(sh)}`);
    const line = plan ? `Plan: pay ${money(plan.later)} more by ${fmt(plan.by)}` : covered ? `You’re covered for ${fmt(q.due)}` : cant ? `You’re ${money(sh)} short for ${fmt(q.due)}. Operating has ${money(S.opBalance)}.` : `You’re ${money(sh)} short for ${fmt(q.due)}`;
    const actions = plan ? btn(`Pay ${money(S.taxBalance)} now`, { variant: 'primary', size: 'md', icon: 'arrow-up-right', attrs: 'data-pay="q"' }) + btn('Change plan', { size: 'md', attrs: 'data-options' })
      : covered ? btn(`Pay ${q.q}`, { variant: 'primary', size: 'md', icon: 'arrow-up-right', attrs: 'data-pay="q"' }) + btn(`Remind me ${fmt(new Date(dt(q.due) - 3 * 864e5).toISOString().slice(0, 10))}`, { size: 'md', icon: 'bell', attrs: 'data-remind' })
      : cant ? btn(`Move ${money(S.opBalance)} now`, { variant: 'primary', size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${S.opBalance}"` }) + btn('See your options', { size: 'md', attrs: 'data-options' })
      : btn(`Move ${money(sh)} to Tax`, { variant: 'primary', size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${sh}"` }) + btn('See how to pay', { size: 'md', attrs: 'data-pay="q"' });
    return `<section class="tg-card tg-card--lg hero" aria-labelledby="hl">
      <div class="hero__due"><span>${q.q}${S.taxYear !== 2026 ? ` ${S.taxYear}` : ''} estimated tax · due ${fmtL(q.due)} · ${inDays(q.due)}</span>${badgeH}</div>
      <h2 class="hero__line" id="hl">${line}</h2>
      ${plan ? `<p class="hero__body">Estimated late-payment cost: about ${money(plan.cost)}, added when you pay the rest.</p>` : ''}
      <div><div class="meter-big"><span class="num">${money(S.taxBalance)}</span><span class="of">of ${money(t)} target</span></div>${progress(S.taxBalance / t, covered ? '--color-evergreen-600' : '--color-background-fill-warning', 'lg', 'Tax account toward target')}
        <div class="meter-legend"><span>In Tax ••2291</span><span>${covered ? 'Covered' : `${money(sh)} to go`}</span></div></div>
      <p class="hero__source">${sourceLine}</p>
      <div class="hero__actions">${actions}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
  }

  function outlookCard() {
    const ph = phase();
    if (ph === 'setup' || ph === 'awaiting') return '';
    if (ph === 'filing' && !S.filingPaid) {
      const n = next();
      return `<section class="tg-card tg-card--md"><h2 class="card-title"><i class="ph-duotone ph-target"></i>Your 2027 target is set</h2>
        <div style="margin:var(--space-200) 0 var(--space-100)" class="row"><span class="num--md">${money(n.q)}</span><span class="muted">a quarter</span></div>
        <p class="sub">110% of your 2026 tax (${money(n.nextTax)}) ÷ 4. Your 2026 AGI was ${money(n.nextAgi)}, over $150,000, so the safe harbor rises to 110%. ${S.cpaStatus === 'linked' ? 'Maya can change it.' : ''}</p></section>`;
    }
    if (!S.outlook) return `<section class="tg-card tg-card--md"><span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate · April ${S.taxYear + 1}</span>
      <div class="empty"><i class="ph-duotone ph-hourglass-medium"></i><b>Too early to estimate</b><span class="sub">We’ll show a range once there are 6 months of ${S.taxYear} income, around July.</span></div></section>`;
    const o = S.outlook, raised = S.setAside >= 0.22;
    return `<section class="tg-card tg-card--md" aria-labelledby="ol">
      <div class="section-head" style="margin-bottom:var(--space-150)"><span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate · April 2027</span><button class="link link--sm" data-how>How we estimate this</button></div>
      <h2 class="card-title" id="ol">Profit is up ${pct(o.change)} from last year</h2>
      <p class="sub">Your payments are based on 2025, so expect to owe more in April. You’re still safe from penalties.</p>
      <div style="margin:var(--space-200) 0"><div class="num-label">Likely owed Apr 15, 2027</div><div class="range">${money(o.low)}–${money(o.high)}</div></div>
      <div class="compare"><div class="${raised ? '' : 'is-on'}"><small>Saving 15%</small><b>~${money(o.at15)}</b><small>by April</small></div><div class="${raised ? 'is-on' : ''}"><small>Saving 22%</small><b>~${money(o.at22)}</b><small>by April</small></div></div>
      <div class="row" style="margin-top:var(--space-200)">${raised ? badge('success', 'Saving 22% until Apr 15', 'check') + btn('Undo', { variant: 'tertiary', attrs: 'data-setaside="0.15"' }) : btn('Save 22% instead', { icon: 'trend-up', attrs: 'data-setaside="0.22"' })}</div>
    </section>`;
  }

  function pane() {
    const ph = phase(), oq = openQs().length, wm = w9Missing();
    const cpaCard = S.cpaStatus === 'linked' ? `<section class="tg-card tg-card--md"><p class="eyebrow">Your CPA</p>
        <div class="person" style="margin:var(--space-150) 0">${avatar('cpa')}<span><b>${C.name}, ${C.title}</b><small>${C.firm} · viewed ${S.lastViewed}</small></span></div>
        <p class="sub">Can view your Tax page and set your target. Can’t move money.</p>
        <div class="row" style="margin-top:var(--space-200)">${btn('Open documents', { icon: 'files', href: '#tax/documents' })}${S.unread.owner + openReqs().length ? badge('info', `${S.unread.owner + openReqs().length} new`) : ''}</div></section>`
      : S.cpaStatus === 'invited' ? `<section class="tg-card tg-card--md"><p class="eyebrow">Your CPA</p>
        <div class="person" style="margin:var(--space-150) 0"><span class="tg-avatar tg-avatar--md tg-avatar--icon"><i class="ph ph-envelope-simple"></i></span><span><b>Invite sent</b><small>${esc(S.draft.email || C.email)} · pending</small></span></div>
        <p class="sub">They’ll see your package once they accept.</p><div class="row" style="margin-top:var(--space-200)">${btn('Resend', { attrs: 'data-resend' })}</div></section>`
      : Object.keys(S.intros).length ? `<section class="tg-card tg-card--md"><p class="eyebrow">Finding a CPA</p>
        ${Object.keys(S.intros).map(f => `<div class="person" style="margin-top:var(--space-150)"><span class="tg-avatar tg-avatar--md tg-avatar--blue">${f.split(' ').map(w => w[0]).slice(0, 2).join('')}</span><span><b>${f}</b><small>Intro requested · waiting for a reply</small></span></div>`).join('')}
        <div class="row" style="margin-top:var(--space-200)">${btn('Open conversation', { icon: 'chat-circle-text', href: `#tax/conversation/${slug(Object.keys(S.intros)[0])}` })}${btn('See more firms', { variant: 'tertiary', href: '#tax/find' })}</div></section>`
      : `<section class="tg-card tg-card--md"><p class="eyebrow">Your CPA</p>
        <h2 class="card-title" style="margin-top:var(--space-150)">Add your CPA</h2>
        <p class="sub">They see your package and can set your target. They can’t move money.</p>
        <div class="row" style="margin-top:var(--space-200)">${btn('Invite your CPA', { icon: 'user-plus', attrs: 'data-invite' })}${btn('Find a CPA', { variant: 'tertiary', href: '#tax/find' })}</div></section>`;
    if (ph === 'setup') return cpaCard;
    const todos = ph === 'filing' || S.taxYear === 2027 ? `<section class="tg-card tg-card--md"><p class="eyebrow">To do</p><div class="empty"><i class="ph-duotone ph-check-circle"></i><b>You’re all caught up</b><span class="sub">We’ll let you know when something needs you.</span></div></section>`
      : `<section class="tg-card tg-card--md">
        <div class="section-head" style="margin-bottom:var(--space-150)"><p class="eyebrow">Before Feb 1</p><a class="link link--sm" href="#tax/documents">Open documents</a></div>
        <div class="row" style="margin-bottom:var(--space-200)"><div style="flex:1">${progress(pkgPct(), null, 'sm', 'Package progress')}</div><span class="sub">${pct(pkgPct())} ready</span></div>
        <div class="list">
          ${openReqs().length ? `<a class="li tg-card tg-card--xs tg-card--secondary" href="#tax/documents"><span class="li__icon"><i class="ph ph-file-arrow-up"></i></span><span><b>Add ${openReqs().length} requested document</b><small>${esc(openReqs()[0].name)}</small></span>${badge('warning', 'From Maya')}</a>` : ''}
          ${oq ? `<a class="li tg-card tg-card--xs tg-card--secondary" href="#tax/books"><span class="li__icon"><i class="ph ph-chat-circle-dots"></i></span><span><b>Answer ${oq} questions</b><small>About 30 seconds</small></span>${badge('magic', 'Relay asks')}</a>` : ''}
          ${wm ? `<a class="li tg-card tg-card--xs tg-card--secondary" href="#tax/1099"><span class="li__icon"><i class="ph ph-identification-card"></i></span><span><b>Request 1 W-9</b><small>For 1099s due Feb 1</small></span><i class="ph ph-caret-right muted"></i></a>` : ''}
          ${!oq && !wm && !openReqs().length ? `<div class="li li--plain tg-card tg-card--xs tg-card--secondary"><span><b>Nothing needs you</b><small>The rest fills in on its own.</small></span>${badge('success', 'Done', 'check')}</div>` : ''}
        </div></section>`;
    return cpaCard + todos;
  }

  // Tax has three tabs, mirroring the CPA's client page: Overview · Documents · Conversation.
  // An owner has one CPA, so the CPA is named in the subtitle rather than listed in a column.
  function taxHead(active) {
    const who = S.cpaStatus === 'linked' ? ` · shared with ${C.name}, ${C.title}` : '';
    return `<div class="tab-head">` + header({ title: 'Tax', sub: `${O.legal} · ${S.taxYear} tax year${who}` }) + tabs([
      { id: 'overview', label: 'Overview', icon: 'squares-four', href: '#tax' },
      { id: 'documents', label: 'Documents', icon: 'files', href: '#tax/documents', count: openReqs().length },
      { id: 'conversation', label: 'Conversation', icon: 'chat-circle-text', href: '#tax/conversation', count: active === 'conversation' ? 0 : S.unread.owner }], active) + `</div>`;
  }
  function home() {
    const ph = phase();
    const body = `${hero()}${ph === 'setup' ? benefits() : stepper()}${outlookCard()}`;
    return layout('', taxHead('overview'), body, pane());
  }
  const benefits = () => `<section class="tg-card tg-card--md"><h2 class="card-title" style="margin-bottom:var(--space-200)"><i class="ph-duotone ph-list-checks"></i>What Relay does</h2>
    <ul class="benefits">
      <li><span class="li__icon"><i class="ph ph-target"></i></span><span><b>Sets a target you can trust</b><small>The IRS safe harbor, from one number on last year’s return. Your CPA can change it.</small></span></li>
      <li><span class="li__icon"><i class="ph ph-bell"></i></span><span><b>Reminds you before each due date</b><small>14 and 3 days ahead, and if your Tax account runs short.</small></span></li>
      <li><span class="li__icon"><i class="ph ph-magnifying-glass"></i></span><span><b>Finds your payments</b><small>Payments to the IRS are marked paid automatically. Nothing to upload.</small></span></li>
    </ul></section>`;

  /* ---------- owner: setup (PageLayout sm) ---------- */
  function setup() {
    const d = S.draft, st = S.setupStep, N = 5, err = S.setupTried && !num(d.tax);
    const head = header({ crumbs: [['Tax', '#tax'], ['Set Up']], title: 'Set Your Tax Target' });
    const bar = `<div class="steps-head"><span class="sub">Step ${st} of ${N}</span><div class="mini-meter">${progress(st / N, null, 'sm', 'Setup progress')}</div></div>`;
    const t = Math.round(num(d.tax) * (d.agiHigh ? 1.1 : 1) / 4);
    let card = '', foot = '';
    if (st === 1) {
      card = `<div class="found"><i class="ph-fill ph-check-circle"></i><span><b>We found ${foundPaid().length} IRS payments this year, ${money(foundTotal())}.</b><br><span class="muted">Let’s check if you’re covered for Jan 15.</span></span></div>
        <ul class="benefits">
          <li><span class="li__icon"><i class="ph ph-target"></i></span><span><b>A target you can trust</b><small>From one number on your 2025 return</small></span></li>
          <li><span class="li__icon"><i class="ph ph-bell"></i></span><span><b>Reminders before each due date</b><small>You choose which ones</small></span></li>
          <li><span class="li__icon"><i class="ph ph-user-circle-check"></i></span><span><b>Your CPA in the loop</b><small>They can view and change your target</small></span></li>
        </ul><p class="sub">Takes about a minute. Have your 2025 return handy.</p>`;
      foot = `${btn('Not now', { variant: 'tertiary', size: 'md', href: '#accounts' })}${btn('Start', { variant: 'primary', size: 'md', attrs: 'data-step="2"' })}`;
    } else if (st === 2) {
      card = `<label class="tg-field"><span class="tg-field__label">Total Tax for 2025</span><span class="tg-input tg-input--md tg-input--has-leading ${err ? 'tg-input--error' : ''}"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="pyTax" value="${esc(d.tax)}" inputmode="decimal" placeholder="31,200" aria-describedby="taxHelp"></span>
          ${err ? `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>Enter your total tax for 2025</span>` : `<span class="sub" id="taxHelp">Form 1040, line 24. Not sure? Ask your CPA.</span>`}</label>
        <div class="ai-row"><i class="ph-fill ph-sparkle"></i><span style="flex:1;min-width:200px">Upload your 2025 return and Relay fills this in. We keep 2 numbers and delete the file.</span>${btn('Upload return', { size: 'xs', icon: 'upload-simple', attrs: 'data-upload' })}</div>
        <button class="link link--sm" data-firstyear style="justify-self:start">This is my first year in business</button>`;
      foot = `${btn('Back', { variant: 'tertiary', size: 'md', attrs: 'data-step="1"' })}${btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-step="3"' })}`;
    } else if (st === 3) {
      card = `<fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Was your 2025 adjusted gross income over $150,000?</legend><span class="sub">Form 1040, line 11b</span>
          <div class="pick"><label class="check"><input type="radio" name="agi" value="no" ${!d.agiHigh ? 'checked' : ''}><span><b>No</b><small>Target is 100% of last year’s tax</small></span></label><label class="check"><input type="radio" name="agi" value="yes" ${d.agiHigh ? 'checked' : ''}><span><b>Yes</b><small>Target is 110% of last year’s tax</small></span></label></div></fieldset>
        <fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Did your 2025 return cover the full year?</legend>
          <div class="pick"><label class="check"><input type="radio" name="full" value="yes" ${d.full ? 'checked' : ''}><span><b>Yes</b></span></label><label class="check"><input type="radio" name="full" value="no" ${!d.full ? 'checked' : ''}><span><b>No, 2025 was my first year</b><small>Your CPA sets your target instead</small></span></label></div></fieldset>
        ${d.full ? `<div class="result" aria-live="polite"><span class="num-label" style="justify-content:center">Your quarterly target</span><span class="num num--good">${money(t)}</span><span class="sub">${d.agiHigh ? '110%' : '100%'} of ${money(num(d.tax))} ÷ 4. Pay at least this each quarter and you generally won’t owe a penalty for 2026.</span></div>`
          : `<div class="result result--wait" aria-live="polite"><span class="num-label" style="justify-content:center">Your CPA sets this one</span><span class="sub">This rule needs a full-year return. Next, add your CPA.</span></div>`}`;
      foot = `${btn('Back', { variant: 'tertiary', size: 'md', attrs: 'data-step="2"' })}${btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-step="4"' })}`;
    } else if (st === 4) {
      const opt = (v, title, small, extra = '') => `<label class="check"><input type="radio" name="cpa" value="${v}" ${d.cpaMode === v ? 'checked' : ''}><span style="flex:1"><b>${title}</b><small>${small}</small>${d.cpaMode === v ? extra : ''}</span></label>`;
      card = `<fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Do you work with a CPA?</legend><span class="sub">Your CPA can view your Tax page and set your target. They can’t move money.</span>
        <div class="pick pick--stack">
          ${opt('invite', 'Yes, invite them', 'We’ll email them a secure invite', `<span class="tg-input tg-input--md" style="display:flex"><input class="tg-input__control" id="cpaEmail" type="email" placeholder="name@firm.com" value="${esc(d.email)}" aria-label="CPA email"></span>`)}
          ${opt('find', 'Not yet, help me find one', 'Browse Relay partner firms after setup')}
          ${d.full ? opt('skip', 'Skip for now', 'You can add a CPA any time') : ''}
        </div></fieldset>`;
      foot = `${btn('Back', { variant: 'tertiary', size: 'md', attrs: 'data-step="3"' })}${btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-step="5"' })}`;
    } else {
      const p = S.prefs, tog = (k, title, small) => `<label class="check"><input type="checkbox" data-pref="${k}" ${p[k] ? 'checked' : ''}><span><b>${title}</b><small>${small}</small></span></label>`;
      card = `<fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">How should Relay remind you?</legend><span class="sub">By push and email. Change these any time.</span>
        <div class="pick pick--stack">${tog('due14', '14 days before a due date', 'Time to move money if you need to')}${tog('due3', '3 days before a due date', 'A final check')}${tog('short', 'When your Tax account is short', 'At most once a week')}${tog('found', 'When a payment is found', 'So you know it went through')}</div></fieldset>`;
      foot = `${btn('Back', { variant: 'tertiary', size: 'md', attrs: 'data-step="4"' })}${btn('Finish setup', { variant: 'primary', size: 'md', attrs: 'data-finish' })}`;
    }
    return layout('sm', head, `<section class="tg-card tg-card--lg form">${bar}${card}<div class="foot">${foot}</div></section>`);
  }

  /* ---------- owner: quick questions (queue, PageLayout sm) ---------- */
  function books() {
    const open = openQs(), order = [...open.filter(q => !S.later.includes(q.id)), ...open.filter(q => S.later.includes(q.id))], q = order[0];
    const total = T.questions.length, done = total - open.length;
    const head = header({ crumbs: [['Tax', '#tax'], ['Quick Questions']], title: 'Quick Questions', sub: q ? `${open.length} left · about ${open.length * 8} seconds` : 'All transactions are ready' });
    const answered = T.questions.filter(x => S.answered[x.id]);
    const list = answered.length ? `<details class="fold tg-card tg-card--md"><summary class="row"><span class="card-title">Answered (${answered.length})</span><span class="spacer"></span><i class="ph ph-caret-down"></i></summary>
      <div class="list" style="margin-top:var(--space-200)">${answered.map(x => `<div class="li li--plain tg-card tg-card--xs tg-card--secondary"><span><b>${esc(x.merchant)} · ${money(x.amount, x.amount % 1 !== 0)}</b><small>${esc(S.answered[x.id])}</small></span>${btn('Change', { variant: 'tertiary', size: 'xs', attrs: `data-undo="${x.id}"` })}</div>`).join('')}</div></details>` : '';
    if (!q) return layout('sm', head, `<section class="tg-card tg-card--lg"><div class="empty"><i class="ph-duotone ph-check-circle"></i><b>You’re all caught up</b><span class="sub">${(T.booksTotal + total).toLocaleString()} transactions are ready for Maya. We’ll ask when something new comes in.</span><div style="margin-top:var(--space-150)">${btn('Back to Tax', { href: '#tax' })}</div></div></section>${list}`);
    return layout('sm', head, `<section class="tg-card tg-card--lg q-card q-anim" aria-live="polite">
        <div class="steps-head"><span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay asks · ${done + 1} of ${total}</span><div class="mini-meter">${progress(done / total, null, 'sm', 'Questions answered')}</div></div>
        <div><span class="sub">${q.date} · ${esc(q.merchant)}</span><div class="num--md" style="margin-top:var(--space-50)">${money(q.amount, q.amount % 1 !== 0)}</div></div>
        <h2 class="q-card__ask">${q.ask}</h2>
        ${q.hint ? `<p class="sub" style="margin:0">${q.hint}</p>` : ''}
        <div class="q-card__opts">${q.options.map(o => btn(o, { size: 'md', attrs: `data-answer="${q.id}" data-val="${esc(o)}"` })).join('')}</div>
        <div class="foot"><button class="link" data-later="${q.id}">Ask me later</button><span class="sub">Relay remembers your answer next time</span></div>
      </section>${list}
      <p class="disclaimer"><i class="ph ph-lock-simple"></i>Relay doesn’t decide how anything is taxed. Maya does, using your answers.</p>`);
  }

  /* ---------- owner: 1099s (PageLayout md, grouped) ---------- */
  function ten99() {
    const needs = T.contractors.filter(c => c.method !== 'Card' && c.type !== 'C corporation' && c.paid >= 2000);
    const not = T.contractors.filter(c => !needs.includes(c));
    const why = c => c.method === 'Card' ? 'Card payments go on the processor’s 1099-K' : c.type === 'C corporation' ? 'Corporations are usually exempt. Maya will confirm.' : `${money(2000 - c.paid)} under $2,000`;
    const w9 = c => c.w9 === 'received' ? badge('success', 'W-9 received', 'check') : S.w9Requested ? badge('secondary', `Requested ${fmt(S.today)}`) : btn('Request W-9', { size: 'xs', attrs: 'data-w9' });
    return layout('', header({ crumbs: [['Tax', '#tax'], ['1099s']], title: '1099s for 2026', sub: 'Due to contractors and the IRS by Mon, Feb 1, 2027.', actions: btn('Export CSV', { icon: 'download-simple', attrs: 'data-export="1099 CSV"' }) + (S.cpaStatus === 'linked' ? (S.shared1099 ? badge('success', 'In Documents', 'check') + btn('Open documents', { icon: 'files', href: '#tax/documents' }) : btn('Share with Maya', { variant: 'primary', icon: 'share-network', attrs: 'data-send1099' })) : '') }),
      `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-info"></i></div><div class="tg-banner__text"><span class="tg-banner__title">New for 2026: the threshold is $2,000</span><span class="tg-banner__subtitle">Send a 1099-NEC only to contractors you paid $2,000 or more by bank transfer or check. It was $600.</span></div></div></div></div>
      <section class="tg-card tg-card--md table-card table-card--fit needs-1099"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-identification-card"></i>Needs a 1099-NEC (${needs.length})</h2></div>
        ${dsTable([{ t: 'Contractor' }, { t: 'Paid in 2026', w: '144px', align: 'end' }, { t: 'W-9', w: '176px' }], needs.map(c => [titleCell('', esc(c.name), `${esc(c.role)} · ${c.method}`), amountCell(money(c.paid)), badgeCell(w9(c))]))}</section>
      <details class="fold tg-card tg-card--md table-card"><summary class="row"><span class="card-title"><i class="ph-duotone ph-check-circle"></i>No form needed (${not.length})</span><span class="spacer"></span><i class="ph ph-caret-down"></i></summary>
        ${dsTable([{ t: 'Contractor' }, { t: 'Paid in 2026', w: '144px', align: 'end' }, { t: 'Why', w: '40%' }], not.map(c => [titleCell('', esc(c.name), `${esc(c.role)} · ${esc(c.type)}`), amountCell(money(c.paid)), `<div class="why-cell"><span>${why(c)}</span>${c.paid < 2000 && c.method !== 'Card' ? progress(c.paid / 2000, '--color-gray-400', 'sm', 'Toward $2,000') : ''}</div>`]))}</details>
      <p class="sub">Relay prepares the list and W-9s. ${S.cpaStatus === 'linked' ? 'Maya' : 'Your CPA'} or a filing service files the forms.</p>`);
  }

  /* ---------- owner: package (content + pane, grouped by status) ---------- */
  function pkg() {
    const items = pkgItems(), grp = (k, title) => { const g = items.filter(i => i.state === k); if (!g.length) return ''; const rows = g.map(it => `<${it.href && k === 'you' ? `a href="${it.href}"` : 'div'} class="li tg-card tg-card--xs tg-card--secondary"><span class="li__icon"><i class="ph ph-${it.icon}"></i></span><span><b>${it.label}</b><small>${it.note}</small></span>${k === 'you' ? badge('primary', 'Needs you') : k === 'progress' ? badge('secondary', 'In progress') : badge('success', 'Ready', 'check')}</${it.href && k === 'you' ? 'a' : 'div'}>`).join('');
      return k === 'ready' ? `<details class="fold"><summary class="group-title">Ready (${g.length}) <i class="ph ph-caret-down"></i></summary><div class="list">${rows}</div></details>` : `<p class="group-title">${title} (${g.length})</p><div class="list">${rows}</div>`; };
    const linked = S.cpaStatus === 'linked';
    const share = linked ? `<section class="tg-card tg-card--md"><p class="eyebrow">Shared with</p>
        <div class="person" style="margin:var(--space-150) 0">${avatar('cpa')}<span><b>${C.name}, ${C.title}</b><small>${C.firm} · accountant access</small></span></div>
        <div class="review"><div class="review__row"><span>Can see</span><span>Tax page, package, transactions</span></div><div class="review__row"><span>Can change</span><span>Quarterly target</span></div><div class="review__row"><span>Can’t</span><span>Move money</span></div></div></section>`
      : `<section class="tg-card tg-card--md"><p class="eyebrow">Not shared yet</p><h2 class="card-title" style="margin-top:var(--space-150)">Add your CPA</h2><p class="sub">Or download everything and send it yourself.</p><div class="row" style="margin-top:var(--space-200)">${btn('Invite your CPA', { icon: 'user-plus', attrs: 'data-invite' })}${btn('Find a CPA', { variant: 'tertiary', href: '#tax/find' })}</div></section>`;
    const paneHtml = `${share}<section class="tg-card tg-card--md tg-card--secondary"><h2 class="card-title"><i class="ph-duotone ph-lock-key-open"></i>Your records are yours</h2><p class="sub">Download everything, any time: QuickBooks Online, CSV or PDF. If you switch CPA or bank, your records come with you.</p></section>`;
    return layout('', header({ crumbs: [['Tax', '#tax'], ['Package']], title: linked ? 'Package for Maya' : 'Your Tax Package', sub: `Builds itself as the year goes. Ready Feb 1, 2027.`, actions: btn('Download all', { icon: 'download-simple', attrs: 'data-export="ZIP of all files"' }) }),
      `<section class="tg-card tg-card--md"><div class="row" style="margin-bottom:var(--space-250)"><h2 class="card-title"><i class="ph-duotone ph-folder-simple-user"></i>2026 package</h2><span class="spacer"></span><span class="sub">${pct(pkgPct())} ready</span><div class="mini-meter">${progress(pkgPct(), null, 'md', 'Package progress')}</div></div>
        ${grp('you', 'Needs you')}${grp('progress', 'In progress')}${grp('ready', 'Ready')}</section>`, paneHtml);
  }

  /* ---------- owner: find a CPA ---------- */
  function find() {
    return layout('', header({ crumbs: [['Tax', '#tax'], ['Find a CPA']], title: 'Find a CPA', sub: 'Partner firms that work with Relay businesses. Each sets its own fees.' }),
      `<div class="grid-3">${T.partners.map(p => `<section class="tg-card tg-card--md firm">
        <div class="person"><span class="tg-avatar tg-avatar--md tg-avatar--blue">${p.firm.split(' ').map(w => w[0]).slice(0, 2).join('')}</span><span><b>${p.firm}</b><small>${p.who}</small></span></div>
        <div class="firm__facts"><span><i class="ph ph-target"></i>${p.focus}</span><span><i class="ph ph-clock"></i>${p.reply}</span><span><i class="ph ph-buildings"></i>${p.clients}</span><span><i class="ph ph-currency-dollar"></i>${p.fee}</span></div>
        <div class="row">${S.intros[p.firm] ? `${badge('success', 'Intro requested', 'check')}${btn('Open conversation', { size: 'xs', icon: 'chat-circle-text', href: `#tax/conversation/${slug(p.firm)}` })}` : btn('Request intro', { attrs: `data-intro="${esc(p.firm)}"` })}</div></section>`).join('')}</div>
      ${Object.keys(S.intros).length ? `<section class="tg-card tg-card--md"><h2 class="card-title"><i class="ph-duotone ph-signpost"></i>What happens next</h2>
        <ol class="steps-list" style="margin-top:var(--space-200)">
          <li><span><b>They reply in Tax · Conversation</b><span class="sub" style="display:block">Usually within 1–2 business days. We’ll notify you.</span></span></li>
          <li><span><b>You choose a firm</b><span class="sub" style="display:block">Talk to as many as you like first. Nothing is shared until you choose.</span></span></li>
          <li><span><b>They see your package and set your target</b><span class="sub" style="display:block">They can’t move money. You can change firms any time.</span></span></li>
        </ol><div class="row" style="margin-top:var(--space-200)">${btn('Open conversation', { href: '#tax/conversation', icon: 'chat-circle-text' })}</div></section>` : `<p class="sub">Firms see your package only after you choose one.</p>`}`);
  }

  /* ---------- CPA: Partner Portal ---------- */
  const ortizRow = () => ({ id: 'ortiz', name: O.business, owner: O.name, entity: 'Schedule C', pkg: pkgPct(), q4: allPaid() ? 'paid' : short() ? 'short' : 'covered', q4note: allPaid() ? 'Paid' : short() ? `Short ${money(short())}` : 'Covered', target: S.cpaTarget ? 'You' : 'Relay safe harbor', open: openQs().length + w9Missing() });
  const showOrtiz = () => !S.portalInvite || S.inviteAccepted;
  // KPI / stat tile (relay-ds-map §6): label label-light-sm subtle, value number-bold-3xl, footer pinned to the bottom.
  const kpi = (label, value, foot, magic) => `<section class="tg-card tg-card--sm kpi"><div class="num-label ${magic ? 'num-label--magic' : ''}">${magic ? '<i class="ph-fill ph-sparkle"></i>' : ''}${label}</div><div class="num ${magic ? 'num--magic' : ''}">${value}</div><div class="kpi__foot">${foot}</div></section>`;
  const kfmt = n => '$' + (n >= 1000 ? (Math.round(n / 100) / 10).toString().replace(/\.0$/, '') + 'K' : n);
  const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('');
  function portal() {
    const rows = showOrtiz() ? [ortizRow(), ...T.clients] : [...T.clients];
    const shortN = rows.filter(c => c.q4 === 'short').length, sel = S.selected;
    const invite = S.portalInvite && !S.inviteAccepted ? `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon">${avatar('owner', 'sm')}</div><div class="tg-banner__text"><span class="tg-banner__title">${O.name} invited you to ${O.business}</span><span class="tg-banner__subtitle">You’ll see their Tax page, package and transactions, and can set their target. You can’t move money.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn('Decline', { variant: 'tertiary', size: 'xs', attrs: 'data-decline' })}${btn('Accept', { size: 'xs', attrs: 'data-accept' })}</div></div></div></div>` : '';
    const check = c => `<button class="tg-checkbox" role="checkbox" aria-checked="${sel.has(c.id)}" data-state="${sel.has(c.id) ? 'checked' : 'unchecked'}" data-sel="${c.id}" aria-label="Select ${esc(c.name)}"><i class="ph-bold ph-check"></i></button>`;
    const who = (av, name, sub, trail = '') => `<div class="tg-cell-title">${av}<span class="tg-cell-title__text">${name}<small class="doc-sub">${sub}</small></span>${trail}</div>`;
    const cols = [{ t: '<span class="sr-only">Select</span>', w: '56px' }, { t: 'Client' }, { t: 'Return', w: '112px' }, { t: 'Package', w: '144px' }, { t: 'Jan 15 payment', w: '152px' }, { t: 'Target set by', w: '152px' }, { t: 'Open items', w: '112px', align: 'end' }];
    const inviteRows = S.clientInvites.map(ci => ({ cells: ['', who(`<span class="tg-avatar tg-avatar--md tg-avatar--blue">${esc(ci.name[0])}</span>`, esc(ci.name), esc(ci.email)), badgeCell(badge('secondary', 'Invite pending')), '', '', '', `<div class="tg-cell-badge tg-cell-badge--end">${btn('Resend', { variant: 'tertiary', size: 'xs', attrs: `data-resendclient="${esc(ci.email)}"` })}</div>`] }));
    const clientRows = rows.map(c => ({ cls: `${c.id === 'ortiz' ? 'tg-table__row--interactive' : ''} ${sel.has(c.id) ? 'is-sel' : ''}`, attrs: c.id === 'ortiz' ? 'data-go="#portal/ortiz"' : '',
      cells: [check(c), who(`<span class="tg-avatar tg-avatar--md tg-avatar--${c.id === 'ortiz' ? 'brand' : 'blue'}">${initials(c.owner)}</span>`, c.name, c.owner, c.id === 'ortiz' && S.unread.cpa ? badge('info', `${S.unread.cpa} new`) : ''),
        textCell(c.entity), `<div class="meter">${progress(c.pkg, null, 'sm', `${c.name} package`)}<small>${pct(c.pkg)}</small></div>`,
        badgeCell(badge(c.q4 === 'short' ? 'warning' : 'success', c.q4note, c.q4 === 'short' ? '' : 'check')), textCell(c.target), amountCell(c.open)] }));
    const bulk = sel.size ? `<div class="row" role="region" aria-label="Bulk actions">${btn('Clear', { variant: 'tertiary', size: 'xs', attrs: 'data-bulk="clear"' })}${btn('Download packages', { size: 'xs', icon: 'download-simple', attrs: 'data-bulk="download"' })}${btn('Remind', { size: 'xs', icon: 'bell', attrs: 'data-bulk="remind"' })}</div>` : `<span class="sub">Select clients to remind them or download packages</span>`;
    return layout('', header({ crumbs: [[C.firm]], title: 'Clients', sub: `Tax year 2026 · ${rows.length} Relay clients`, actions: btn(`Remind ${shortN} short`, { icon: 'bell', attrs: 'data-remindshort' }) + btn('Invite a client', { variant: 'primary', icon: 'user-plus', attrs: 'data-inviteclient' }) }),
      `${invite}<div class="kpis">
        ${kpi('Packages on track', `${rows.filter(c => c.pkg >= 0.6).length} of ${rows.length}`, 'Due Feb 1')}
        ${kpi('Short for Jan 15', shortN, 'Relay reminds them weekly')}
        ${kpi('Open client questions', rows.reduce((a, c) => a + c.open, 0), 'Clients answer in Relay, not by email')}</div>
      <section class="tg-card tg-card--md table-card table-card--wide clients-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-users"></i>${sel.size ? `${sel.size} selected` : 'All clients'}</h2>${bulk}</div>
        ${dsTable(cols, [...inviteRows, ...clientRows])}</section>`);
  }
  function client() {
    if (!showOrtiz()) { location.hash = 'portal'; return ''; }
    const items = pkgItems(), t = target(), sh = short(), tab = location.hash.split('/')[2] || 'overview';
    if (tab === 'conversation') markRead('cpa', 'ortiz');
    const tabsHtml = tabs([{ id: 'overview', label: 'Overview', icon: 'squares-four', href: '#portal/ortiz' }, { id: 'documents', label: 'Documents', icon: 'files', href: '#portal/ortiz/documents', count: openReqs().length }, { id: 'conversation', label: 'Conversation', icon: 'chat-circle-text', href: '#portal/ortiz/conversation', count: tab === 'conversation' ? 0 : S.unread.cpa }], tab);
    const welcome = S.justAccepted ? `<div class="tg-banner tg-banner--success"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-handshake"></i></div><div class="tg-banner__text"><span class="tg-banner__title">You’re connected to ${O.business}</span><span class="tg-banner__subtitle">Start with the target. Relay set it from ${O.first}’s 2025 return.</span></div></div><div class="tg-banner__end"><button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" aria-label="Dismiss" data-dismisswelcome><i class="ph ph-x"></i></button></div></div></div>` : '';
    const head = `<div class="tab-head">${header({ crumbs: [['Clients', '#portal'], [O.business]], title: O.business, sub: `${O.name} · Schedule C · ${O.entity} · ${O.state}`, actions: btn('Download a copy', { icon: 'download-simple', attrs: 'data-export="package (PDF + CSV)"' }) + btn('Request a document', { variant: 'primary', icon: 'file-arrow-up', attrs: 'data-reqdoc' }) })}${tabsHtml}</div>`;
    const nq = nextQ();
    const setAside = allPaid() ? kpi('Paid to the IRS in 2026', money(foundTotal()), badge('success', 'All 4 quarters paid', 'check'))
      : kpi(`In Tax account for ${nq ? fmt(nq.due) : 'next quarter'}`, money(S.taxBalance), t == null ? badge('warning', 'Target not set') : `${sh ? badge('warning', `Short ${money(sh)}`) : badge('success', 'Covered', 'check')}<span>of ${money(t)}</span>`);
    const targetTile = kpi(`Quarterly target · ${S.cpaTarget ? 'set by you' : 'Relay safe harbor'}`, t == null ? 'Not set' : money(t), `${btn(t == null ? 'Set target' : 'Change target', { size: 'xs', icon: 'pencil-simple', attrs: 'data-cpatarget' })}<span>MA ${money(S.stateTarget)}</span>`);
    const outlook = kpi('April outlook', `${kfmt(S.outlook?.low || 0)}–${kfmt(S.outlook?.high || 0)}`, `Profit up ${pct(S.outlook?.change || 0)} · ${O.first} saving ${pct(S.setAside)}`, true);
    const stateBadge = it => it.state === 'ready' ? badge('success', 'Ready', 'check') : it.state === 'you' ? badge('warning', `Waiting on ${O.first}`) : badge('secondary', 'In progress');
    const ordered = [...items.filter(i => i.state !== 'ready'), ...items.filter(i => i.state === 'ready')];
    const pkgCard = `<section class="tg-card tg-card--md table-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-folder-simple-user"></i>2026 package</h2><div class="row"><span class="sub">${pct(pkgPct())} ready</span><div class="mini-meter">${progress(pkgPct(), null, 'sm', 'Package progress')}</div></div></div>
      ${dsTable([{ t: 'Item' }, { t: 'Status', w: '152px' }], ordered.map(it => [titleCell(it.icon, it.label, it.note), badgeCell(stateBadge(it))]))}
      <div class="row table-card__foot">${btn('Sync to QuickBooks', { icon: 'arrows-clockwise', attrs: 'data-export="QuickBooks sync"' })}${btn('Open documents', { variant: 'tertiary', trail: 'arrow-right', href: '#portal/ortiz/documents' })}</div></section>`;
    const payCard = `<section class="tg-card tg-card--md table-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-bank"></i>2026 estimated payments</h2></div>
      ${dsTable([{ t: 'Quarter' }, { t: 'Status', w: '128px' }, { t: 'Amount', w: '104px', align: 'end' }], S.quarters.map(q => [titleCell('calendar-blank', q.q, `Due ${fmt(q.due, { month: 'short', day: 'numeric', year: 'numeric' })}`), badgeCell(q.paid ? badge('success', `Paid ${fmt(q.paid)}`, 'check') : badge(sh ? 'warning' : 'secondary', sh ? 'Short' : 'Covered')), amountCell(money(q.amount || t || 0))]))}
      <p class="sub table-card__foot">Matched to IRS USATAXPYMT on ${O.first}’s Relay statements.</p></section>`;
    const panel = tab === 'documents' ? documentsTab('cpa') : tab === 'conversation' ? threadCard('cpa', convos('cpa').find(c => c.id === 'ortiz'), true)
      : `<div class="kpis">${setAside}${targetTile}${outlook}</div><div class="grid-2">${pkgCard}${payCard}</div>`;
    return layout('', head, `${welcome}<div role="tabpanel" class="space-panel">${panel}</div>`);
  }

  /* ---------- overlays ---------- */
  const close = () => { layer.innerHTML = ''; layer.onclick = null; layer.oninput = null; };
  let openedAt = 0;
  const closing = e => e.target.closest('[data-close]') && !(e.target.classList.contains('tg-overlay') && performance.now() - openedAt < 400);
  new MutationObserver(() => { if (layer.innerHTML) openedAt = performance.now(); }).observe(layer, { childList: true });
  function modal(title, body, foot) {
    layer.innerHTML = `<div class="tg-overlay tg-overlay--fixed" data-close></div><div class="tg-modal tg-modal--md tg-modal--fixed" role="dialog" aria-modal="true" aria-labelledby="mt">
      <div class="tg-modal__sticky-header"><div class="tg-modal__sticky-row"></div><button class="tg-icon-button tg-icon-button--tertiary" aria-label="Close" data-close><i class="ph ph-x"></i></button></div>
      <div class="tg-modal__content"><div class="tg-modal__stack"><h2 class="tg-modal__title" id="mt">${title}</h2>${body}</div></div>
      <div class="tg-modal__footer modal-foot">${foot}</div></div>`;
  }
  function panel(title, body, foot = '', eyebrow = '') {
    layer.innerHTML = `<div class="tg-overlay tg-overlay--fixed" data-close></div><aside class="tg-side-panel tg-side-panel--md tg-side-panel--fixed" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="tg-side-panel__sticky-header"><div class="tg-side-panel__sticky-row"></div><button class="tg-icon-button tg-icon-button--tertiary" aria-label="Close" data-close><i class="ph ph-x"></i></button></div>
      <div class="tg-side-panel__content"><div class="tg-side-panel__stack">${eyebrow}<h2 class="tg-modal__title">${title}</h2>${body}</div></div>${foot ? `<div class="tg-side-panel__footer modal-foot">${foot}</div>` : ''}</aside>`;
  }
  function topup(amt) {
    const max = Math.min(amt, S.opBalance), after = S.taxBalance + max, ph = phase();
    const goal = ph === 'filing' ? S.filing.owed + next().q : target();
    modal('Move Money to Tax', `<div class="review">
        <div class="review__row"><span>From</span><span>Operating ••4410 · ${money(S.opBalance, true)}</span></div>
        <div class="review__row"><span>To</span><span>Tax ••2291</span></div>
        <div class="review__row"><span>Amount</span><span><b>${money(max, true)}</b></span></div>
        <div class="review__row"><span>Tax after</span><span>${money(after, true)}${after >= goal ? ', covers the payment' : `, ${money(goal - after)} short`}</span></div></div>
      ${ph === 'inyear' && S.setAside < .22 && S.outlook ? `<label class="check"><input type="checkbox" id="raise"><span><b><i class="ph-fill ph-sparkle" style="color:var(--color-icon-magic)"></i> Also save 22% until Apr 15</b><small>So April’s bill isn’t a surprise. Change it any time.</small></span></label>` : ''}`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(`Move ${money(max)}`, { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) { const raise = $('#raise')?.checked; S.taxBalance += max; S.opBalance -= max; if (raise) S.setAside = .22; close(); render(); toast('success', `Moved ${money(max)} to Tax`, after >= goal ? `You’re covered${ph === 'filing' ? ' for Apr 15' : ` for ${fmt(nextQ().due)}`}.${raise ? ' Saving 22% until Apr 15.' : ''}` : `${money(goal - after)} still to go.`); }
    };
  }
  function options() {
    const sh = short(), now = Math.min(S.opBalance, sh), rest = sh - now, q = nextQ(), feb = '2027-02-15';
    const c1 = lateCost(rest, daysTo(feb) - daysTo(q.due)), c2 = lateCost(rest, daysTo('2027-04-15') - daysTo(q.due));
    let pick = 'feb';
    const opt = (v, title, small, cost) => `<label class="check"><input type="radio" name="opt" value="${v}" ${pick === v ? 'checked' : ''}><span style="flex:1"><b>${title}</b><small>${small}</small></span>${cost ? `<span class="split__amt">~${money(cost)}</span>` : ''}</label>`;
    modal('If You Can’t Cover It All', `<p class="sub" style="margin:0">You’re ${money(sh)} short and Operating has ${money(S.opBalance)}. Paying late isn’t a disaster: the IRS charges interest on the late part only.</p>
      <div class="pick pick--stack">
        ${opt('feb', `Move ${money(now)} now, pay ${money(rest)} by Feb 15`, 'Pay what you have on Jan 15, the rest a month later', c1)}
        ${opt('apr', `Move ${money(now)} now, pay ${money(rest)} in April`, 'Add it to your balance when Maya files', c2)}
        ${S.cpaStatus === 'linked' ? opt('maya', 'Ask Maya first', 'She may lower your target or suggest another way', 0) : ''}
      </div>
      <p class="disclaimer"><i class="ph ph-info"></i>Late-payment cost estimated at a 7% yearly rate. The IRS sets the rate each quarter.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      const r = e.target.closest('input[name=opt]'); if (r) pick = r.value;
      if (e.target.closest('[data-ok]')) {
        pick = document.querySelector('input[name=opt]:checked')?.value || pick; close();
        if (pick === 'maya') { S.msgDraft = { text: `I’m ${money(sh)} short for my ${fmt(q.due)} payment and Operating has ${money(S.opBalance)}. What would you suggest?`, ctx: { icon: 'bank', label: `Q4 payment · short ${money(sh)}` } }; location.hash = 'shared/maya/conversation'; return; }
        S.taxBalance += now; S.opBalance -= now; S.plan = { now, later: rest, by: pick === 'feb' ? feb : '2027-04-15', cost: pick === 'feb' ? c1 : c2 };
        render(); toast('success', 'Plan saved', `${money(now)} moved to Tax. We’ll remind you before ${fmt(S.plan.by)}.`);
      }
    };
  }
  function pay(kind) {
    const ph = phase(), filing = kind === 'filing';
    const amount = filing ? S.filing.owed + next().q : S.plan ? S.taxBalance : target();
    const sh = filing ? Math.max(0, amount - S.taxBalance) : (S.plan ? 0 : short());
    modal(filing ? 'Pay Your Apr 15 Payments' : `Pay ${nextQ().q} Estimated Tax`, `<div class="review">
        ${filing ? `<div class="review__row"><span>2026 balance due · Form 1040</span><span>${money(S.filing.owed, true)}</span></div><div class="review__row"><span>Q1 2027 estimated tax · 1040-ES</span><span>${money(next().q, true)}</span></div>`
          : `<div class="review__row"><span>Amount</span><span><b>${money(amount, true)}</b></span></div>`}
        <div class="review__row"><span>Due</span><span>${fmtL(filing ? '2027-04-15' : nextQ().due)}</span></div>
        <div class="review__row"><span>Pay from</span><span>Tax ••2291 · ${money(S.taxBalance, true)}</span></div></div>
      ${sh ? `<div class="tg-banner tg-banner--warning"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-warning"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Your Tax account is ${money(sh)} short</span><span class="tg-banner__subtitle">Move ${money(sh)} first so the payment doesn’t bounce.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn(`Move ${money(sh)}`, { size: 'xs', attrs: 'data-totopup' })}</div></div></div></div>` : ''}
      <ol class="steps-list">
        <li><span><b>Open IRS Direct Pay</b><span class="sub" style="display:block">${filing ? 'Make 2 payments: Balance Due (1040, 2026) and Estimated Tax (1040-ES, 2027).' : 'Choose Estimated Tax, Form 1040-ES, tax year 2026.'}</span></span></li>
        <li><span><b>Pay from your Tax account</b><span class="copy"><span>Routing number</span>${btn('Copy', { variant: 'tertiary', size: 'xs', attrs: 'data-copy' })}</span><span class="copy"><span>Account number ••2291</span>${btn('Copy', { variant: 'tertiary', size: 'xs', attrs: 'data-copy' })}</span></span></li>
        <li><span><b>Relay marks it paid</b><span class="sub" style="display:block">When the payment posts, we mark it paid${S.cpaStatus === 'linked' ? ' and Maya sees it' : ''}. Nothing to upload.</span></span></li>
      </ol>`,
      btn('I already paid', { variant: 'tertiary', size: 'md', attrs: 'data-markpaid' }) + btn('Open IRS Direct Pay', { variant: 'primary', size: 'md', trail: 'arrow-up-right', href: 'https://www.irs.gov/payments/direct-pay-with-bank-account', attrs: 'target="_blank" rel="noopener" data-opened' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-copy]')) return toast('success', 'Copied', '');
      if (e.target.closest('[data-totopup]')) { close(); return topup(sh); }
      if (e.target.closest('[data-markpaid]') || e.target.closest('[data-opened]')) setTimeout(() => {
        close();
        if (filing) {
          const n = next(); S.taxBalance = Math.max(0, S.taxBalance - amount); S.filingPaid = true;
          S.history.unshift({ date: S.today, who: 'Relay', label: 'Safe harbor', amount: n.q, note: `110% of your 2026 tax (${money(n.nextTax)}) ÷ 4. Your 2026 AGI passed $150,000.` });
          S.priorYear = { year: 2026, totalTax: n.nextTax, agi: n.nextAgi }; S.filing = null; S.taxYear = 2027; S.outlook = null; S.cpaTarget = null;
          S.quarters = [{ q: 'Q1', due: '2027-04-15', paid: S.today, amount: n.q }, { q: 'Q2', due: '2027-06-15', paid: null, amount: null }, { q: 'Q3', due: '2027-09-15', paid: null, amount: null }, { q: 'Q4', due: '2028-01-15', paid: null, amount: null }];
          render(); return toast('success', '2026 is closed', `Both payments found. Your 2027 target is ${money(n.q)} a quarter.`);
        }
        const q = nextQ(); q.paid = S.today; q.amount = amount; S.taxBalance = Math.max(0, S.taxBalance - amount);
        render(); toast('success', `${q.q} payment found`, `${money(amount)} to the IRS from Tax ••2291.${S.plan ? ` We’ll remind you to pay ${money(S.plan.later)} before ${fmt(S.plan.by)}.` : ''}`);
      }, e.target.closest('[data-opened]') ? 600 : 0);
    };
  }
  function how() {
    const o = S.outlook, t = target();
    panel('How Relay Works Out Your Numbers', `
      <h3 class="card-title">Your target</h3>
      <p class="sub" style="margin:0">The IRS generally won’t charge an underpayment penalty if you pay at least 100% of last year’s tax across the year (110% if your AGI was over $150,000). Relay divides that by 4.${t ? ` Yours is ${money(t)} a quarter.` : ''}</p>
      ${o ? `<h3 class="card-title">The April range</h3>
      <div class="review"><div class="review__row"><span>Business profit, Jan 1–Nov 28, 2026</span><span>${money(o.ytd)}</span></div><div class="review__row"><span>Same period, 2025</span><span>${money(o.ytdPrev)}</span></div><div class="review__row"><span>Change</span><span>+${pct(o.change)}</span></div><div class="review__row"><span>Likely owed in April</span><span>${money(o.low)}–${money(o.high)}</span></div></div>
      <p class="sub" style="margin:0">We scale last year’s tax by the change in business profit, then widen the range for December and deductions we can’t see. We don’t see spouse income, other jobs or credits. If Maya sets a number, hers replaces ours.</p>` : ''}
      <h3 class="card-title">Payments</h3><p class="sub" style="margin:0">Payments to the IRS from your Relay accounts are marked paid automatically when they post.</p>
      ${disclaimer}`, '', `<span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate</span>`);
    layer.onclick = e => { if (closing(e)) close(); };
  }
  function history() {
    const t = target(), cur = S.cpaTarget;
    const items = [...(cur ? [{ date: cur.date, who: C.name, label: 'Set by your CPA', amount: cur.fed, note: cur.note }] : []), ...S.history];
    panel('Why This Number', `<div><div class="num-label">${S.taxYear} quarterly target</div><div class="num">${money(t)}</div><p class="sub">${cur ? `Set by ${C.name}, ${C.title}.` : `Safe harbor: ${rateFor(py()) > 1 ? '110' : '100'}% of your ${py()?.year} tax (${money(py()?.totalTax || 0)}) ÷ 4.`}</p></div>
      <h3 class="card-title">History</h3>
      <div class="hist">${items.map(h => `<div class="hist__item"><b>${money(h.amount)} · ${h.label}</b><small>${fmt(h.date, { month: 'short', day: 'numeric', year: 'numeric' })} · ${esc(h.who)}</small>${h.note ? `<small>${esc(h.note)}</small>` : ''}</div>`).join('')}</div>${disclaimer}`, cur ? '' : btn('Update last year’s tax', { size: 'md', href: '#tax/setup', attrs: 'data-closelink' }));
    layer.onclick = e => { if (closing(e) || e.target.closest('[data-closelink]')) close(); };
  }
  function notifs() {
    S.notifications.forEach(n => S.read.add(n.id));
    const p = S.prefs, tog = (k, l) => `<label class="check" style="padding:var(--space-150)"><input type="checkbox" data-pref="${k}" ${p[k] ? 'checked' : ''}><span><b>${l}</b></span></label>`;
    panel('Notifications', `<div class="list" style="gap:0">${S.notifications.map(n => `<a class="notif" href="${n.href}" data-closelink><span class="notif__icon notif__icon--${n.tone}"><i class="ph ph-${n.icon}"></i></span><span><b>${n.title}</b><small>${n.body} · ${n.when}</small></span></a>`).join('') || `<div class="empty"><i class="ph-duotone ph-bell-simple"></i><b>No notifications</b></div>`}</div>
      <h3 class="card-title" style="margin-top:var(--space-200)">Tax reminders</h3>
      <div class="pick pick--stack">${tog('due14', '14 days before a due date')}${tog('due3', '3 days before a due date')}${tog('short', 'When my Tax account is short')}${tog('found', 'When a payment is found')}${tog('cpa', 'When my CPA changes my target')}${tog('outlook', 'When the April estimate moves by $2,000+')}</div>`);
    render(true);
    layer.onclick = e => { if (closing(e)) return close(); if (e.target.closest('[data-closelink]')) close(); };
  }
  function introModal(firm) {
    const p = T.partners.find(x => x.firm === firm);
    modal('Request an Intro', `<div class="person">${`<span class="tg-avatar tg-avatar--lg tg-avatar--blue">${firm.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>`}<span><b>${firm}</b><small>${p.who} · ${p.reply.toLowerCase()}</small></span></div>
      <div class="review"><div class="review__row"><span>Shared now</span><span>Your name, business and entity type</span></div><div class="review__row"><span>Shared later</span><span>Your package, only if you choose them</span></div></div>
      <label class="tg-field"><span class="tg-field__label">Note (Optional)</span><textarea class="tg-textarea" id="introNote" rows="3">Hi, I run a design studio (single-member LLC) and I’m looking for a CPA for my 2026 return.</textarea></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Send request', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) {
        const note = $('#introNote').value.trim() || `Hi, I’d like an intro about my 2026 return.`;
        S.intros[firm] = { msgs: [{ from: 'owner', text: note, at: 'Just now', ctx: { icon: 'handshake', label: 'Intro request' } }], who: p.who, reply: p.reply };
        close(); render(); toast('success', `Intro sent to ${firm}`, 'They’ll reply in Tax · Conversation.');
      }
    };
  }
  function inviteClient() {
    modal('Invite a Client', `<label class="tg-field"><span class="tg-field__label">Client Email</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="clEmail" type="email" placeholder="owner@business.com"></span></label>
      <label class="tg-field"><span class="tg-field__label">Business Name</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="clName" placeholder="Business name"></span></label>
      <div class="review"><div class="review__row"><span>If they bank with Relay</span><span>They accept and their package appears here</span></div><div class="review__row"><span>If they don’t</span><span>They’re invited to open a Relay account</span></div></div>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Send invite', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) {
        const email = $('#clEmail').value.trim(), name = $('#clName').value.trim();
        if (!email) return toast('warning', 'Enter the client’s email', '');
        S.clientInvites.unshift({ email, name: name || email.split('@')[1] || email }); close(); render(); toast('success', 'Invite sent', `${email} gets a secure link. They’ll appear as pending until they accept.`);
      }
    };
  }
  function invite() {
    modal('Invite Your CPA', `<label class="tg-field"><span class="tg-field__label">CPA Email</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="invEmail" type="email" placeholder="name@firm.com" value="${C.email}"></span></label>
      <div class="review"><div class="review__row"><span>They can see</span><span>Tax page, package, transactions</span></div><div class="review__row"><span>They can change</span><span>Your quarterly target</span></div><div class="review__row"><span>They can’t</span><span>Move money</span></div></div>
      <p class="sub" style="margin:0">You can remove their access any time in Team.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Send invite', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => { if (closing(e)) return close(); if (e.target.closest('[data-ok]')) { S.draft.email = $('#invEmail').value; S.cpaStatus = 'invited'; close(); render(); toast('success', 'Invite sent', `${S.draft.email} gets a secure link.`); } };
  }
  function cpaTargetPanel() {
    const items = [...(S.cpaTarget ? [{ date: S.cpaTarget.date, who: 'You', label: 'Your target', amount: S.cpaTarget.fed, note: S.cpaTarget.note }] : []), ...S.history];
    panel('Change Target', `<div><div class="num-label">Current · ${S.cpaTarget ? 'set by you' : 'Relay safe harbor'}</div><div class="num">${money(target())}</div><p class="sub">Safe harbor: 100% of 2025 total tax (${money(py().totalTax)}, line 24) ÷ 4. AGI ${money(py().agi)}, under $150,000.</p></div>
      <div class="form">
        <label class="tg-field"><span class="tg-field__label">Federal Quarterly Target</span><span class="tg-input tg-input--md tg-input--has-leading"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="cpaFed" placeholder="9,200" inputmode="decimal" value="${S.cpaTarget?.fed ?? ''}"></span></label>
        <label class="tg-field"><span class="tg-field__label">Massachusetts Quarterly Target</span><span class="tg-input tg-input--md tg-input--has-leading"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="cpaState" inputmode="decimal" value="${S.stateTarget.toLocaleString()}"></span></label>
        <label class="tg-field"><span class="tg-field__label">Note for ${O.first}</span><textarea class="tg-textarea" id="cpaNote" rows="3" placeholder="Explain the change">${esc(S.cpaTarget?.note || '')}</textarea><span class="sub">${O.first} sees this note and gets a notification.</span></label>
      </div>
      <h3 class="card-title">History</h3><div class="hist">${items.map(h => `<div class="hist__item"><b>${money(h.amount)} · ${h.label}</b><small>${fmt(h.date, { month: 'short', day: 'numeric', year: 'numeric' })} · ${esc(h.who)}</small>${h.note ? `<small>${esc(h.note)}</small>` : ''}</div>`).join('')}</div>`,
      (S.cpaTarget ? btn('Reset to safe harbor', { variant: 'tertiary', size: 'md', attrs: 'data-reset' }) : '') + btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Save target', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-reset]')) { S.cpaTarget = null; close(); render(); return toast('success', 'Back to Relay’s safe harbor', `${money(relayTarget())} per quarter.`); }
      if (e.target.closest('[data-ok]')) {
        const v = num($('#cpaFed').value); if (!v) return toast('warning', 'Enter a federal target', '');
        S.cpaTarget = { fed: Math.round(v), note: $('#cpaNote').value.trim(), date: S.today }; S.stateTarget = Math.round(num($('#cpaState').value)) || S.stateTarget;
        S.notifications.unshift({ id: 'c' + Date.now(), icon: 'user-circle-check', tone: 'info', title: `Maya set your target to ${money(S.cpaTarget.fed)}`, body: S.cpaTarget.note || 'Open Tax to see why.', when: 'Today', href: '#tax' });
        close(); render(); toast('success', 'Target saved', `${O.first} now sees ${money(S.cpaTarget.fed)} per quarter.`);
      }
    };
  }


  /* ---------- Shared space: documents first, conversation second ----------
     Built from DS Tabs, Table (+ Title/Text/Badge cells), Card, Badge, Button, Avatar. */
  const tabs = (items, active) => `<div class="tg-tabs"><div class="tg-tabs__header"><div class="tg-tabs__bar"><div role="tablist" class="tg-tabs__list">${items.map(t => `<a role="tab" class="tg-tabs__tab" href="${t.href}" aria-selected="${t.id === active}" ${t.id === active ? '' : 'tabindex="-1"'}><i class="ph-duotone ph-${t.icon}"></i>${t.label}${t.count ? `<span class="tg-badge">${t.count}</span>` : ''}</a>`).join('')}</div></div></div></div>`;
  // DS Table (relay-ds-map §5 Table): cols {t, w, align:'end', m:false = not persistent on mobile}; rows are cell arrays or {cells, cls, attrs}.
  const dsTable = (cols, rows) => `<div class="tg-table tg-table--bleed tg-table--inherit"><div class="tg-table__track"><div class="tg-table__gutter"></div><table class="tg-table__table">
    <thead><tr>${cols.map(c => `<th class="tg-table__th ${c.m === false ? 'is-hide-mobile' : ''}" ${c.w ? `style="width:${c.w}"` : ''}><div class="tg-table__th-inner ${c.align === 'end' ? 'tg-table__th-inner--end' : ''}"><div class="tg-table__th-label"><small class="tg-table__th-text">${c.t}</small></div></div></th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => { const o = Array.isArray(r) ? { cells: r } : r; return `<tr class="tg-table__row ${o.cls || ''}" ${o.attrs || ''}>${o.cells.map((c, k) => `<td class="tg-table__td ${cols[k]?.m === false ? 'is-hide-mobile' : ''}"><div class="tg-table__cell">${c}</div></td>`).join('')}</tr>`; }).join('')}</tbody></table><div class="tg-table__gutter"></div></div></div>`;
  const amountCell = n => `<div class="tg-cell-amount"><p class="tg-cell-amount__value">${n}</p></div>`;
  const titleCell = (icon, text, sub) => `<div class="tg-cell-title">${icon ? `<i class="ph ph-${icon}"></i>` : ''}<span class="tg-cell-title__text">${text}${sub ? `<small class="doc-sub">${sub}</small>` : ''}</span></div>`;
  const textCell = t => `<div class="tg-cell-text"><span class="tg-cell-text__text">${t}</span></div>`;
  const badgeCell = b => `<div class="tg-cell-badge">${b}</div>`;
  const openReqs = () => S.requests.filter(r => r.status === 'open');
  function documentsTab(side) {
    const owner = side === 'owner';
    const items = pkgItems();
    const reqRows = S.requests.map(r => [titleCell('file-arrow-up', esc(r.name), esc(r.note)), textCell(r.at),
      badgeCell(r.status === 'open' ? badge('warning', owner ? 'Needs you' : `Waiting on ${O.first}`) : badge('success', 'Added', 'check')),
      r.status === 'open' ? (owner ? btn('Upload', { size: 'xs', icon: 'upload-simple', attrs: `data-upload-req="${r.id}"` }) : btn('Remind', { variant: 'tertiary', size: 'xs', attrs: `data-remind-req="${r.id}"` })) : textCell(`<span class="muted">${esc(r.file)}</span>`)]);
    const stateBadge = it => it.state === 'ready' ? badge('success', 'Ready', 'check') : it.state === 'you' ? badge(owner ? 'primary' : 'warning', owner ? 'Needs you' : `Waiting on ${O.first}`) : badge('secondary', 'In progress');
    const pkgRows = items.map(it => [titleCell(it.icon, it.label, it.note), textCell(it.state === 'ready' ? 'Live' : it.id === 'stmt' ? 'After Dec 31' : 'Updating'), badgeCell(stateBadge(it)),
      it.state === 'ready' ? textCell(`<span class="muted">${owner ? (S.cpaStatus === 'linked' ? `Seen ${S.seen}` : '') : `Viewed ${S.seen}`}</span>`) : (owner && it.href ? btn('Finish', { variant: 'tertiary', size: 'xs', href: it.href }) : textCell(''))]);
    if (S.shared1099) pkgRows.splice(1, 0, [titleCell('identification-card', '1099 list, 2026', '2 contractors need a 1099-NEC'), textCell('Today'), badgeCell(badge('success', 'Shared', 'check')), textCell('')]);
    const upRows = S.uploads.map(u => [titleCell('file-text', esc(u.name), u.size), textCell(u.at), badgeCell(badge('secondary', owner ? 'By you' : `By ${O.first}`)), textCell('')]);
    const cols = [{ t: 'Document' }, { t: 'Updated', w: '120px' }, { t: 'Status', w: '136px' }, { t: '', w: '128px' }];
    const reqHead = `<div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-file-arrow-up"></i>${owner ? `Requested by ${C.first}` : 'Your requests'}</h2></div>`;
    const linked = S.cpaStatus === 'linked';
    return `<p class="disclaimer doc-intro"><i class="ph ph-eye"></i>${owner ? (linked ? `${C.first} sees everything here as it updates. Nothing to download or email.` : 'Your tax documents, built and kept up to date by Relay.') : `Everything ${O.first} adds, plus what Relay builds, updates here live.`}</p>
      ${S.requests.length ? `<section class="tg-card tg-card--md table-card">${reqHead}${dsTable(cols, reqRows)}</section>`
        : (owner ? '' : `<section class="tg-card tg-card--md table-card">${reqHead}<p class="sub">Ask ${O.first} for anything Relay can’t build. It shows up on their side with an Upload button.</p></section>`)}
      <section class="tg-card tg-card--md table-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-folder-simple-user"></i>2026 package · built by Relay</h2><div class="row"><span class="sub">${pct(pkgPct())} ready</span><div class="mini-meter">${progress(pkgPct(), null, 'sm', 'Package progress')}</div></div></div>${dsTable(cols, pkgRows)}</section>
      <section class="tg-card tg-card--md table-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-paperclip"></i>${owner ? 'Added by you' : `Added by ${O.first}`}</h2>${owner ? btn('Add files', { size: 'xs', icon: 'plus', attrs: 'data-addfile' }) : ''}</div>${S.uploads.length ? dsTable(cols, upRows) : `<p class="sub">Nothing added yet.</p>`}</section>
      ${owner ? `<div class="row">${btn('Download a copy', { variant: 'tertiary', size: 'xs', icon: 'download-simple', attrs: 'data-export="ZIP of the shared space"' })}<span class="sub">Your records are yours: QuickBooks Online, CSV or PDF, any time.</span></div>` : ''}`;
  }
  function taxDocuments() {
    const linked = S.cpaStatus === 'linked';
    const firms = Object.keys(S.intros);
    const notShared = linked ? '' : `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-lock-simple"></i></div><div class="tg-banner__text"><span class="tg-banner__title">${S.cpaStatus === 'invited' ? 'Waiting for your CPA to accept' : firms.length ? `Intro requested with ${firms.join(', ')}` : 'Not shared with a CPA yet'}</span><span class="tg-banner__subtitle">${S.cpaStatus === 'invited' ? 'They’ll see everything here once they accept.' : 'Your package builds here either way. A CPA sees it only after you add or choose them.'}</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${S.cpaStatus === 'invited' ? btn('Resend invite', { size: 'xs', attrs: 'data-resend' }) : firms.length ? btn('Open conversation', { size: 'xs', href: '#tax/conversation' }) : btn('Find a CPA', { variant: 'tertiary', size: 'xs', href: '#tax/find' }) + btn('Invite your CPA', { size: 'xs', attrs: 'data-invite' })}</div></div></div></div>`;
    return layout('', taxHead('documents'), `${notShared}<div class="space-panel">${documentsTab('owner')}</div>`);
  }
  function taxConversation() {
    const spaces = convos('owner'), id = location.hash.slice(1).split('/')[2];
    if (!spaces.length) return layout('', taxHead('conversation'), `<section class="tg-card tg-card--lg"><div class="empty"><i class="ph-duotone ph-chat-circle-text"></i><b>${S.cpaStatus === 'invited' ? 'Waiting for your CPA to accept' : 'No CPA to talk to yet'}</b><span class="sub">${S.cpaStatus === 'invited' ? 'Your conversation opens here once they accept.' : 'Add your CPA, or request an intro to a partner firm.'}</span><div class="row" style="justify-content:center;margin-top:var(--space-150)">${S.cpaStatus === 'invited' ? btn('Resend invite', { attrs: 'data-resend' }) : btn('Invite your CPA', { variant: 'primary', icon: 'user-plus', attrs: 'data-invite' }) + btn('Find a CPA', { href: '#tax/find' })}</div></div></section>`);
    const cur = spaces.find(c => c.id === id) || spaces[0];
    markRead('owner', cur.id);
    // only before choosing a CPA can there be several people (firms you asked for an intro)
    const picker = spaces.length > 1 ? `<div class="firm-pick" role="group" aria-label="Firms">${spaces.map(c => `<a class="tg-card tg-card--xs tg-card--secondary convo" href="#tax/conversation/${c.id}" data-selected="${c.id === cur.id}">${c.av}<span class="convo__main"><span class="convo__top"><b>${c.name}</b></span><span class="convo__last">${c.pending ? 'Intro requested' : 'Your CPA'}</span></span></a>`).join('')}</div>` : '';
    const who = `<div class="chat-head space-head">${cur.av}<span class="chat-head__text"><b>${cur.name}</b><small>${cur.pending ? `${cur.sub} · intro requested. Nothing is shared until you choose them.` : `${C.firm} · usually replies within 1 business day`}</small></span><span class="spacer"></span>${cur.pending ? btn('Back to firms', { variant: 'tertiary', href: '#tax/find' }) : ''}</div>`;
    return layout('', taxHead('conversation'), `${picker}${who}${threadCard('owner', cur, true)}`);
  }
  function uploadModal(reqId) {
    const r = reqId ? S.requests.find(x => x.id === reqId) : null;
    let picked = null;
    modal(r ? 'Add Requested Document' : 'Add Files', `${r ? `<div class="review"><div class="review__row"><span>${C.first} asked for</span><span>${esc(r.name)}</span></div></div><p class="sub" style="margin:0">${esc(r.note)}</p>` : `<p class="sub" style="margin:0">${C.first} sees anything you add here. No need to email it.</p>`}
      <label class="dropzone" for="fileIn"><i class="ph-duotone ph-upload-simple"></i><b id="fileName">Choose a file</b><small>PDF, image or spreadsheet</small><input type="file" id="fileIn" class="sr-only"></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + `<button type="button" class="tg-button tg-button--primary tg-button--md" data-ok disabled><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__label">${r ? 'Add to request' : 'Add to Shared'}</span></span></span></button>`);
    const inp = $('#fileIn');
    inp.addEventListener('change', () => { picked = inp.files[0]; $('#fileName').textContent = picked ? picked.name : 'Choose a file'; $('#layer [data-ok]').disabled = !picked; });
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]') && picked) {
        const size = picked.size > 1e6 ? `${(picked.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(picked.size / 1e3))} KB`;
        if (r) { r.status = 'done'; r.file = picked.name; S.read.add('r1n'); }
        S.uploads.unshift({ name: picked.name, at: 'Today', size });
        close(); render(); toast('success', r ? 'Request completed' : 'File added', `${C.first} can see ${esc(picked.name)} now.`);
      }
    };
  }
  function requestModal() {
    modal('Request a Document', `<label class="tg-field"><span class="tg-field__label">Document</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="reqName" placeholder="Vehicle mileage log"></span></label>
      <label class="tg-field"><span class="tg-field__label">Note for ${O.first}</span><textarea class="tg-textarea" id="reqNote" rows="3" placeholder="What you need and why"></textarea></label>
      <p class="sub" style="margin:0">${O.first} gets a notification and an Upload button in Tax · Documents.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Send request', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) {
        const name = $('#reqName').value.trim(); if (!name) return toast('warning', 'Name the document you need', '');
        S.requests.push({ id: 'r' + Date.now(), name, note: $('#reqNote').value.trim() || 'Requested for your 2026 return.', at: 'Today', status: 'open', file: null });
        S.notifications.unshift({ id: 'rq' + Date.now(), icon: 'file-arrow-up', tone: 'warning', title: 'Maya requested a document', body: name, when: 'Today', href: '#tax/documents' });
        close(); render(); toast('success', 'Request sent', `${O.first} sees it in Tax · Documents with an Upload button.`);
      }
    };
  }

  /* ---------- Messages: its own area for owner and CPA ----------
     Anatomy follows relay-ds-map.md §6: chat thread (Stack, gap space-300 between turns, space-100 within a turn,
     max 720 centred, day Dividers), user message (Card secondary styling, right, max 80%), other party
     (full-width text + 24px Avatar, no bubble), composer (TextArea field + context Token + primary send IconButton). */
  const convos = side => side === 'owner'
    ? [...(S.cpaStatus === 'linked' || S.thread.length ? [{ id: 'maya', name: `${C.name}, ${C.title}`, sub: C.firm, av: avatar('cpa', 'lg'), msgs: S.thread, unread: S.unread.owner }] : []),
       ...Object.entries(S.intros).map(([firm, x]) => ({ id: slug(firm), name: firm, sub: x.who, av: `<span class="tg-avatar tg-avatar--lg tg-avatar--blue">${firm.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>`, msgs: x.msgs, unread: 0, pending: x.reply }))]
    : [...(showOrtiz() ? [{ id: 'ortiz', name: O.business, sub: O.name, av: avatar('owner', 'lg'), msgs: S.thread, unread: S.unread.cpa }] : []),
       ...T.clients.filter(c => S.others[c.id]).map(c => ({ id: c.id, name: c.name, sub: c.owner, av: `<span class="tg-avatar tg-avatar--lg tg-avatar--blue">${c.owner.split(' ').map(w => w[0]).join('')}</span>`, msgs: S.others[c.id].msgs, unread: S.others[c.id].unread }))];
  const markRead = (side, id) => { if (side === 'owner') { S.unread.owner = 0; S.read.add('m1'); } else if (id === 'ortiz') S.unread.cpa = 0; else if (S.others[id]) S.others[id].unread = 0; };
  function messages(side) {
    const base = side === 'owner' ? 'messages' : 'portal/messages';
    const id = location.hash.slice(1).split('/')[side === 'owner' ? 1 : 2];
    const list = convos(side), cur = list.find(c => c.id === id) || (window.innerWidth > 900 ? list[0] : null);
    if (cur) markRead(side, cur.id);
    const head = header({ crumbs: side === 'owner' ? null : [[C.firm]], title: 'Messages', sub: side === 'owner' ? 'Talk to your CPA next to your numbers' : 'Your clients, in one place' });
    if (!list.length && S.cpaStatus === 'invited') return layout('md', head, `<section class="tg-card tg-card--lg"><div class="empty"><i class="ph-duotone ph-hourglass-medium"></i><b>Waiting for your CPA to accept</b><span class="sub">Your conversation opens here once they accept your invite.</span><div style="margin-top:var(--space-150)">${btn('Resend invite', { attrs: 'data-resend' })}</div></div></section>`);
    if (!list.length) return layout('md', head, `<section class="tg-card tg-card--lg"><div class="empty"><i class="ph-duotone ph-chat-circle-text"></i><b>No conversations yet</b><span class="sub">Add your CPA to message them here. They see your Tax page and package, so you don’t have to explain everything.</span><div class="row" style="justify-content:center;margin-top:var(--space-150)">${btn('Invite your CPA', { variant: 'primary', icon: 'user-plus', attrs: 'data-invite' })}${btn('Find a CPA', { href: '#tax/find' })}</div></div></section>`);
    const me = side, them = side === 'owner' ? 'cpa' : 'owner';
    const rows = list.map(c => { const last = c.msgs[c.msgs.length - 1]; return `<a class="tg-card tg-card--xs tg-card--secondary convo" href="#${base}/${c.id}" data-selected="${cur && c.id === cur.id}" ${cur && c.id === cur.id ? 'aria-current="true"' : ''}>
        ${c.av}<span class="convo__main"><span class="convo__top"><b>${c.name}</b><small>${last ? last.at : ''}</small></span><span class="convo__last">${last ? `${last.from === me ? 'You: ' : ''}${esc(last.text)}` : 'No messages yet'}</span></span>${c.unread && !(cur && c.id === cur.id) ? badge('primary', c.unread) : ''}</a>`; }).join('');
    const dayOf = at => at === 'Just now' ? 'Today' : at;
    const thread = cur ? threadCard(side, cur) : ''; // on narrow screens the list comes first; tapping one opens it
    return `<div class="tg-page-layout"><div class="tg-page-layout__inner">${head}
      <div class="tg-page-layout__body has-start-pane"><aside class="tg-page-layout__pane tg-page-layout__pane--start" aria-label="Conversations"><p class="eyebrow pane-title">Conversations</p><div class="convo-list">${rows}</div></aside>
      <div class="tg-page-layout__content">${thread}</div></div></div></div>`;
  }
  function threadCard(side, cur, embedded) {
    const me = side, dayOf = at => at === 'Just now' ? 'Today' : at;

      let lastDay = null, lastFrom = null;
      const turns = cur.msgs.map(m => {
        const day = dayOf(m.at), sep = day !== lastDay ? `<div class="tg-divider" role="separator"><span class="tg-divider__line"></span><small class="tg-divider__text">${day}</small><span class="tg-divider__line"></span></div>` : '';
        const cont = !sep && m.from === lastFrom; lastDay = day; lastFrom = m.from;
        const ctx = m.ctx ? `<div class="tg-token tg-token--sm"><div class="tg-token__label"><i class="tg-token__icon ph-duotone ph-${m.ctx.icon}"></i>${esc(m.ctx.label)}</div></div>` : '';
        const name = m.from === 'cpa' ? C.first : (side === 'owner' ? O.first : cur.sub.split(' ')[0]);
        return sep + (m.from === me
          ? `<div class="chat-turn chat-turn--me ${cont ? 'is-cont' : ''}">${ctx}<div class="msg-user">${esc(m.text)}</div><small class="msg-meta">You · ${m.at}</small></div>`
          : `<div class="chat-turn ${cont ? 'is-cont' : ''}"><div class="msg-other">${cont ? '<span></span>' : (m.from === 'cpa' ? avatar('cpa') : `<span class="tg-avatar tg-avatar--md tg-avatar--${side === 'owner' ? 'brand' : 'blue'}">${cur.sub.split(' ').map(w => w[0]).join('')}</span>`)}<div class="msg-other__body">${cont ? '' : `<small class="msg-meta">${name} · ${m.at}</small>`}${ctx}<p>${esc(m.text)}</p></div></div></div>`);
      }).join('');
      const d = S.msgDraft;
      return `<section class="tg-card tg-card--md chat-card" aria-label="Conversation with ${esc(cur.name)}">
        ${embedded ? '' : `<div class="chat-head">${cur.av}<span class="chat-head__text"><b>${cur.name}</b><small>${cur.pending ? `${cur.sub} · intro requested` : side === 'owner' ? `${C.firm} · usually replies within 1 business day` : `${cur.sub} · ${cur.id === 'ortiz' ? 'Schedule C' : 'client'}`}</small></span><span class="spacer"></span>${cur.pending ? btn('Back to firms', { variant: 'tertiary', href: '#tax/find' }) : side === 'owner' ? btn('Open documents', { variant: 'tertiary', href: '#tax/documents' }) : cur.id === 'ortiz' ? btn('Open documents', { variant: 'tertiary', href: '#portal/ortiz/documents' }) : ''}</div>
        <div class="tg-divider tg-divider--bleed" role="separator"><span class="tg-divider__line"></span></div>`}
        <div class="chat-thread" id="chatThread" aria-live="polite">${cur.pending ? turns + `<p class="sub" style="text-align:center;margin:0">Waiting for a reply. ${cur.sub.split(',')[0].split(' ')[0]} usually replies ${cur.pending.replace('Replies ', '')}.</p>` : ''}${cur.pending ? '' : (turns || `<div class="empty"><i class="ph-duotone ph-chat-circle-text"></i><b>No messages yet</b><span class="sub">Start the conversation.</span></div>`)}</div>
        <div class="composer" data-convo="${cur.id}" data-side="${side}">
          <label class="sr-only" for="msgBox">Message ${esc(cur.name)}</label>
          <textarea id="msgBox" rows="1" placeholder="Message ${esc(cur.name.split(',')[0])}">${d ? esc(d.text) : ''}</textarea>
          <div class="composer__row">${d && d.ctx ? `<div role="group" class="tg-token tg-token--md tg-token--removable"><div class="tg-token__label"><i class="tg-token__icon ph-duotone ph-${d.ctx.icon}"></i>${esc(d.ctx.label)}</div><button class="tg-token__remove" aria-label="Remove ${esc(d.ctx.label)}" data-dropctx><i class="ph-bold ph-x"></i></button></div>` : ''}<span class="spacer"></span>
            <button class="tg-icon-button tg-icon-button--primary tg-icon-button--sm" aria-label="Send message" data-send ${d && d.text ? '' : 'disabled'}><i class="ph ph-paper-plane-right"></i></button></div>
        </div>
        <p class="sub" style="margin-top:var(--space-100)">Enter to send · Shift+Enter for a new line</p>
      </section>`;
  }
  function afterMessages() {
    const box = $('#msgBox'), list = $('#chatThread'); if (!box) return;
    list.scrollTop = list.scrollHeight;
    const grow = () => { box.style.height = 'auto'; box.style.height = Math.min(box.scrollHeight, 6 * 24 + 16) + 'px'; $('[data-send]').disabled = !box.value.trim(); };
    grow(); box.addEventListener('input', () => { grow(); if (S.msgDraft) S.msgDraft.text = box.value; else S.msgDraft = { text: box.value }; });
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } });
    if (S.msgDraft?.text || afterMessages.focus) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); afterMessages.focus = false; }
  }
  function sendMsg() {
    const box = $('#msgBox'), wrap = box?.closest('.composer'); if (!wrap) return;
    const text = box.value.trim(); if (!text) return;
    const side = wrap.dataset.side, id = wrap.dataset.convo, msg = { from: side, text, at: 'Just now', ctx: S.msgDraft?.ctx || null };
    if (id === 'maya' || id === 'ortiz') { S.thread.push(msg); if (side === 'owner') S.unread.cpa++; else S.unread.owner++; }
    else if (S.others[id]) S.others[id].msgs.push(msg);
    else { const f = Object.keys(S.intros).find(k => slug(k) === id); if (f) S.intros[f].msgs.push(msg); }
    S.msgDraft = null; afterMessages.focus = true; render();
    toast('success', 'Message sent', side === 'owner' ? (id === 'maya' ? `${C.first} gets a notification.` : 'They get a notification.') : 'Your client gets a notification.');
  }
  function toast(variant, title, desc) {
    const el = document.createElement('div');
    el.className = `tg-toast tg-toast--${variant}`;
    el.innerHTML = `<div class="tg-toast__content"><div class="tg-toast__lead"><i class="ph ph-${variant === 'warning' ? 'warning' : 'check-circle'} tg-toast__icon"></i><div class="tg-toast__text"><div class="tg-toast__title">${title}</div>${desc ? `<div class="tg-toast__description">${desc}</div>` : ''}</div></div></div>`;
    $('#toasts').append(el); setTimeout(() => el.remove(), 4200);
  }

  /* ---------- setup actions ---------- */
  function readSetup() {
    const d = S.draft;
    if ($('#pyTax')) d.tax = $('#pyTax').value;
    const a = document.querySelector('input[name=agi]:checked'); if (a) d.agiHigh = a.value === 'yes';
    const f = document.querySelector('input[name=full]:checked'); if (f) d.full = f.value === 'yes';
    const c = document.querySelector('input[name=cpa]:checked'); if (c) d.cpaMode = c.value;
    if ($('#cpaEmail')) d.email = $('#cpaEmail').value;
  }
  function goStep(n) {
    readSetup();
    if (S.setupStep === 2 && n === 3 && S.draft.full && !num(S.draft.tax)) { S.setupTried = true; return render(); }
    S.setupTried = false; S.setupStep = n; render();
  }
  function finishSetup() {
    readSetup(); const d = S.draft;
    S.setupDone = true;
    if (d.full) { S.priorYear = { year: 2025, totalTax: num(d.tax), agi: d.agiHigh ? 160000 : 138400 }; S.firstYear = false; S.history = [{ date: S.today, who: 'Relay', label: 'Safe harbor', amount: relayTarget(), note: `${d.agiHigh ? '110' : '100'}% of your 2025 tax (${money(num(d.tax))}) ÷ 4` }]; }
    else { S.priorYear = null; S.firstYear = true; }
    if (d.cpaMode === 'invite') S.cpaStatus = 'invited';
    S.notifications = d.full && short() ? [{ id: 's1', icon: 'warning', tone: 'warning', title: `You’re ${money(short())} short for Jan 15`, body: 'Move money to Tax to stay covered.', when: 'Today', href: '#tax' }] : [];
    location.hash = d.cpaMode === 'find' ? 'tax/find' : 'tax';
    toast('success', d.full ? `Target set: ${money(relayTarget())} a quarter` : 'Setup done', d.full ? 'Reminders are on.' : 'We’ll let you know when your CPA sets your target.');
  }

  /* ---------- router ---------- */
  const ROUTES = { accounts, 'tax/documents': taxDocuments, 'tax/conversation': taxConversation, 'portal/messages': () => messages('cpa'), tax: home, 'tax/setup': setup, 'tax/books': books, 'tax/1099': ten99, 'tax/package': pkg, 'tax/find': find, portal, 'portal/ortiz': client };
  const route = () => { const r = location.hash.slice(1); if (r.startsWith('portal/messages')) return 'portal/messages'; if (r.startsWith('portal/ortiz')) return 'portal/ortiz'; if (r.startsWith('tax/conversation')) return 'tax/conversation'; return ROUTES[r] ? r : (T.scenario === 'cpanew' ? 'portal' : 'tax'); };
  function render(keepLayer) {
    // older owner routes now live under Tax
    const h = location.hash.slice(1);
    if (h.startsWith('messages')) { const id = h.split('/')[1]; window.history.replaceState(null, '', `#tax/conversation${id && id !== 'maya' ? `/${id}` : ''}`); }
    if (h.startsWith('shared')) { const [, id, tab] = h.split('/'); window.history.replaceState(null, '', tab === 'conversation' ? `#tax/conversation${id && id !== 'maya' ? `/${id}` : ''}` : '#tax/documents'); }
    if (h === 'tax/package') window.history.replaceState(null, '', '#tax/documents');
    const r = route(), isPortal = r.startsWith('portal');
    app.className = 'app';
    const scroll = $('#view')?.scrollTop || 0;
    const body = ROUTES[r]();
    app.innerHTML = isPortal ? portalShell(body, r) : ownerShell(body, r === 'accounts' ? 'Accounts' : 'Tax', r);
    if ($('#msgBox')) afterMessages();
    if (render.last === r) $('#view').scrollTop = scroll; render.last = r;
    document.title = `${isPortal ? 'Partner Portal' : ($('h1')?.textContent || 'Tax')} · Relay`;
  }
  window.addEventListener('hashchange', () => { S.menu = false; if (!location.hash.includes('conversation') && !location.hash.includes('messages') && S.msgDraft && !S.msgDraft.text?.trim()) S.msgDraft = null; if (!location.hash.startsWith('#portal/ortiz')) S.justAccepted = false; if (location.hash === '#tax/setup' && S.setupDone) S.setupStep = 2; render(); $('#view').scrollTop = 0; });

  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-inert]')) { e.preventDefault(); return; }
    if (layer.contains(t)) return;
    if (t.closest('[data-menu]')) { S.menu = !S.menu; return render(); }
    if (S.menu && !t.closest('.menu')) { S.menu = false; render(); }
    const go = t.closest('[data-go]'); if (go && !t.closest('[data-sel]')) { S.menu = false; location.hash = go.dataset.go; return; }
    if (t.closest('[data-notif]')) return notifs();
    const tu = t.closest('[data-topup]'); if (tu) return topup(+tu.dataset.topup);
    const py_ = t.closest('[data-pay]'); if (py_) return pay(py_.dataset.pay);
    if (t.closest('[data-options]')) return options();
    if (t.closest('[data-how]')) return how();
    if (t.closest('[data-history]')) return history();
    if (t.closest('[data-invite]')) return invite();
    if (t.closest('[data-cpatarget]')) return cpaTargetPanel();
    if (t.closest('[data-resend]')) return toast('success', 'Invite resent', '');
    if (t.closest('[data-dismiss]')) { S.bannerHidden = true; render(); return toast('success', 'Hidden for now', 'Set a target any time from the Tax row or the Tax page.'); }
    if (t.closest('[data-remind]')) return toast('success', 'Reminder set', `We’ll remind you on ${fmt(new Date(dt(nextQ().due) - 3 * 864e5).toISOString().slice(0, 10), { weekday: 'short', month: 'short', day: 'numeric' })}.`);
    if (t.closest('[data-msg]')) { location.hash = 'shared/maya/conversation'; return; }
    const ur = t.closest('[data-upload-req]'); if (ur) return uploadModal(ur.dataset.uploadReq);
    if (t.closest('[data-addfile]')) return uploadModal(null);
    if (t.closest('[data-reqdoc]')) return requestModal();
    const rr = t.closest('[data-remind-req]'); if (rr) return toast('success', `Reminded ${O.first}`, 'They get a notification with the Upload button.');
    if (t.closest('[data-send]')) return sendMsg();
    if (t.closest('[data-dropctx]')) { if (S.msgDraft) S.msgDraft.ctx = null; return render(); }
    const sa = t.closest('[data-setaside]'); if (sa) { S.setAside = +sa.dataset.setaside; render(); return toast('success', S.setAside > .15 ? `Saving ${pct(S.setAside)} until Apr 15` : 'Back to saving 15%', S.setAside > .15 ? 'Profit First rule updated.' : ''); }
    const st = t.closest('[data-step]'); if (st) return goStep(+st.dataset.step);
    if (t.closest('[data-finish]')) return finishSetup();
    if (t.closest('[data-firstyear]')) { S.draft.full = false; S.setupStep = 3; return render(); }
    if (t.closest('[data-upload]')) { S.draft.tax = '31,200'; S.setupTried = false; render(); return toast('success', 'Read your 2025 return', 'Line 24: $31,200 · Line 11b: $138,400. File deleted.'); }
    const an = t.closest('[data-answer]'); if (an) { S.answered[an.dataset.answer] = an.dataset.val; S.later = S.later.filter(x => x !== an.dataset.answer); render(); if (!openQs().length) toast('success', 'Books are ready', S.cpaStatus === 'linked' ? 'Maya can see your answers.' : ''); return; }
    const lt = t.closest('[data-later]'); if (lt) { S.later.push(lt.dataset.later); return render(); }
    const un = t.closest('[data-undo]'); if (un) { delete S.answered[un.dataset.undo]; return render(); }
    if (t.closest('[data-w9]')) { S.w9Requested = true; render(); return toast('success', 'W-9 requested', 'Kofi Mensah gets a secure link by email. It’s saved here once signed.'); }
    if (t.closest('[data-send1099]')) { S.shared1099 = true; render(); return toast('success', '1099 list added to Documents', 'Maya can see it now. Nothing to send.'); }
    const ex = t.closest('[data-export]'); if (ex) return toast('success', 'Download ready', ex.dataset.export);
    const intro = t.closest('[data-intro]'); if (intro) return introModal(intro.dataset.intro);
    // portal
    const sl = t.closest('[data-sel]'); if (sl) { e.stopPropagation(); const id = sl.dataset.sel; S.selected.has(id) ? S.selected.delete(id) : S.selected.add(id); return render(); }
    const bk = t.closest('[data-bulk]'); if (bk) { const n = S.selected.size, k = bk.dataset.bulk; S.selected.clear(); render(); return k === 'clear' ? null : toast('success', k === 'remind' ? `Reminded ${n} client${n > 1 ? 's' : ''}` : `${n} package${n > 1 ? 's' : ''} downloading`, k === 'remind' ? 'They’ll see it in Relay and by email.' : ''); }
    if (t.closest('[data-inviteclient]')) return inviteClient();
    const rc = t.closest('[data-resendclient]'); if (rc) return toast('success', 'Invite resent', rc.dataset.resendclient);
    if (t.closest('[data-remindshort]')) return toast('success', 'Reminders sent', 'Every client short for Jan 15 gets a reminder in Relay.');
    if (t.closest('[data-accept]')) { S.inviteAccepted = true; S.justAccepted = true; location.hash = 'portal/ortiz'; return toast('success', `${O.business} added`, 'You can now see their package and set their target.'); }
    if (t.closest('[data-decline]')) { S.portalInvite = false; S.declined = true; render(); return toast('success', 'Invite declined', `${O.first} will be told.`); }
    if (t.closest('[data-dismisswelcome]')) { S.justAccepted = false; return render(); }
    if (t.closest('[data-payrest]')) { const amt = S.plan.later; S.opBalance -= Math.min(amt, S.opBalance); const q = S.quarters[3]; q.amount += amt; S.plan = null; render(); return toast('success', `${money(amt)} paid to the IRS`, 'Q4 is paid in full. All 2026 payments are done.'); }
    if (t.closest('[data-ask]')) { location.hash = 'portal/ortiz/conversation'; return; }
  });
  document.addEventListener('change', e => {
    const p = e.target.closest('[data-pref]'); if (p) { S.prefs[p.dataset.pref] = p.checked; return; }
    if (['agi', 'full', 'cpa'].includes(e.target.name) && !layer.contains(e.target)) { readSetup(); render(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && layer.innerHTML) close(); });

  render();
})();
