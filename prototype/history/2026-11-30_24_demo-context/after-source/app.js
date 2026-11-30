/* Relay Tax prototype · owner app (#accounts, #tax…) and CPA Partner Portal (#portal…).
   A fixed formula computes every number. AI writes explanations and questions (magic role).
   States: see STATES.md. */
(() => {
  const T = window.TAX, O = T.owner, C = T.cpa;
  const S = JSON.parse(JSON.stringify(T.s));
  // ready-to-file: every W-9 is in, the duplicate is merged and the supplier is excluded
  if (S.w9AllIn) S.contractors.forEach(c => { if (c.w9 === 'missing') { c.w9 = 'received'; c.type = 'Individual'; } if (c.id === 'kmd') { const k = S.contractors.find(x => x.id === 'kofi'); k.payments.push(...c.payments); k.email = c.email; k.aka = c.name; c.mergedInto = 'kofi'; } if (c.id === 'brightline') c.excluded = 'paid for goods or materials'; });
  Object.assign(S, {
    menu: false, answered: T.s.answeredAll ? Object.fromEntries(T.questions.map(q => [q.id, 'Answered'])) : {}, qBatch: T.s.answeredAll ? 99 : 1, qReady: false, qSession: 0, later: [], read: new Set(), entity: T.s.entity || 'schc',
    prefs: { due14: true, due3: true, short: true, found: true, cpa: true, outlook: true },
    setupStep: 1, draft: { tax: '', agiHigh: false, full: true, cpaMode: 'invite', email: '', entity: 'schc' }, setupTried: false,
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
  // S-corp owners: payroll withholding counts toward the safe harbor (treated as paid evenly), so estimates cover the rest.
  const payrollAnnual = () => S.entity === 'scorp' && S.payroll ? S.payroll.annual : 0;
  const relayTarget = () => py() ? Math.max(0, Math.round((py().totalTax * rateFor(py()) - payrollAnnual()) / 4)) : null;
  const target = () => S.cpaTarget?.fed ?? (S.setupDone ? relayTarget() : null);
  // a quarter is done when the IRS payment and (if the owner has a state target) the Massachusetts payment are both found
  const qDone = q => q.paid && (!S.stateTarget || q.statePaid);
  const nextQ = () => S.quarters.find(q => !qDone(q) && daysTo(q.due) >= 0) || S.quarters.find(q => !qDone(q));
  const allPaid = () => S.quarters.every(qDone);
  // what the Tax account needs for the next due date: IRS (unless paid) + Massachusetts (unless paid)
  const need = () => { if (target() == null) return null; const q = nextQ(); if (!q) return 0; return (q.paid ? 0 : target()) + (S.stateTarget && !q.statePaid ? S.stateTarget : 0); };
  const short = () => Math.max(0, (need() || 0) - S.taxBalance);
  const statePaidTotal = () => S.quarters.filter(q => q.statePaid).length * (S.stateTarget || 0);
  const foundPaid = () => S.quarters.filter(q => q.paid);
  const foundTotal = () => foundPaid().reduce((a, q) => a + q.amount, 0);
  const lateCost = (amt, days) => Math.max(1, Math.round(amt * 0.07 * days / 365));
  const next = () => S.filing ? { nextTax: S.filing.nextTax, nextAgi: S.filing.nextAgi, q: Math.round(S.filing.nextTax * (S.filing.nextAgi > 150000 ? 1.1 : 1) / 4) } : null;
  const phase = () => !S.setupDone ? 'setup' : S.filing ? 'filing' : target() == null ? 'awaiting' : allPaid() ? 'paid' : 'inyear';
  // Questions arrive in batches as transactions post; Relay asks at most 5 per visit.
  const QCAP = 5, lastBatch = Math.max(...T.questions.map(q => q.batch || 1));
  const visibleQs = () => T.questions.filter(q => (q.batch || 1) <= S.qBatch);
  const openQs = () => visibleQs().filter(q => !S.answered[q.id]);
  // what the questions are about, not how long they take: 'Apple Store, Delta Air Lines and 2 more'
  const qAbout = list => list.slice(0, 2).map(q => q.merchant.replace(/ ••\d+$/, '')).join(', ') + (list.length > 2 ? ` and ${list.length - 2} more` : '');
  const qCount = n => `${n} question${n === 1 ? '' : 's'}`;
  // a new batch lands the next time the owner comes back to Tax after clearing the last one
  function releaseQs() {
    if (!S.qReady || openQs().length || S.qBatch >= lastBatch) return 0;
    S.qBatch++; S.qReady = false; const n = openQs().length;
    S.notifications.unshift({ id: 'qb' + S.qBatch, icon: 'chat-circle-dots', tone: 'magic', title: `${qCount(n)} from this week`, body: `New transactions Relay couldn’t sort: ${qAbout(openQs())}.`, when: 'Today', href: '#tax/books' });
    return n;
  }
  /* contractors: built from Relay payments + owner additions; type comes from the W-9 */
  const ctrs = () => S.contractors.filter(c => !c.mergedInto);
  const paidOf = c => c.manual != null ? c.manual : c.payments.reduce((a, p) => a + p[1], 0);
  const status1099 = c => c.excluded ? 'excluded' : c.method === 'Card' ? 'card' : c.method === 'App' ? 'app' : c.type === 'C corporation' ? 'corp' : paidOf(c) < 2000 ? 'under' : 'needs';
  const needs1099 = () => ctrs().filter(c => status1099(c) === 'needs');
  const w9Missing = () => needs1099().filter(c => c.w9 === 'missing').length;
  const methodLabel = c => ({ ACH: 'Bank transfer from Relay', Transfer: 'Bank transfer or check, outside Relay', Cash: 'Cash', App: 'PayPal or Venmo', Card: 'Card' }[c.method] || c.method);
  /* document requests: CPA → owner */
  const ownerReqs = () => S.requests.filter(r => r.status === 'open' || r.status === 'changes');
  const cpaReqs = () => S.requests.filter(r => r.status === 'review' || r.status === 'cant');
  const addDays = (s, n) => new Date(dt(s).getTime() + n * 864e5).toISOString().slice(0, 10);
  const pkgItems = () => {
    const oq = openQs().length;
    return [
      { id: 'books', label: 'Categorized transactions', icon: 'list-checks', state: oq ? 'you' : 'ready', note: oq ? `${qCount(oq)} left` : `${(T.booksTotal + T.questions.length).toLocaleString()} transactions, all ready`, href: '#tax/books' },
      (() => { const miss = w9Missing(), asked = needs1099().filter(c => c.w9 === 'requested'); return { id: '1099', label: '1099s and W-9s', icon: 'identification-card', state: miss ? 'you' : asked.length ? 'progress' : 'ready', note: miss ? `${miss} W-9${miss > 1 ? 's' : ''} missing` : asked.length ? `W-9 requested from ${asked.map(c => c.name).join(', ')}` : `${needs1099().length} contractors, all W-9s in`, href: '#tax/1099' }; })(),
      { id: 'est', label: 'Estimated tax payments', icon: 'bank', state: allPaid() ? 'ready' : 'progress', note: `${foundPaid().length} of 4 paid` },
      { id: 'stmt', label: 'Bank statements, 12 months', icon: 'file-text', state: S.today >= '2027-01-01' ? 'ready' : 'progress', note: S.today >= '2027-01-01' ? 'Jan–Dec 2026, all accounts' : 'Available after Dec 31' },
      { id: 'pl', label: 'Profit and loss, Jan–Dec 2026', icon: 'chart-bar', state: 'ready', note: 'Built from your Relay accounts' },
      { id: 'draws', label: 'Owner draws', icon: 'hand-coins', state: 'ready', note: '$96,000 so far' },
      { id: 'equip', label: 'Equipment purchases', icon: 'camera', state: 'ready', note: '2 flagged · $6,430' },
    ];
  };
  const pkgPct = () => { const i = pkgItems(); return i.filter(x => x.state === 'ready').length / i.length; };
  const unread = () => (S.notifications || []).filter(n => !S.read.has(n.id)).length;

  /* ---------- shells ---------- */
  const NAV = [['Command centre', [['layout', 'Home'], ['credit-card', 'Spend'], ['paper-plane-tilt', 'Pay'], ['receipt', 'Get Paid'], ['user', 'Contacts', '#contacts']]], ['Banking', [['stack', 'Accounts', '#accounts'], ['swap', 'Transfer'], ['trend-up', 'Capital']]], ['Manage', [['users', 'Team'], ['bank', 'Tax', '#tax', () => S.unread.owner + openReqs().length], ['gear', 'Settings']]]];
  function ownerShell(body, section, route) {
    const n = unread();
    return `<nav class="tg-sidenav app-nav" aria-label="Main">
      <div class="tg-sidenav__header"><p class="tg-sidenav__header-title nav-biz"><span class="nav-biz__mark">O</span><span class="nav-biz__name">${O.business}</span></p></div>
      <div class="tg-sidenav__content"><div class="tg-sidenav__list">${NAV.map(([t, items]) => `<div class="tg-sidenav__title">${t}</div>${items.map(([i, l, h, count]) => `<a class="tg-sidenav__item" href="${h || '#'}" ${h ? `aria-current="${route.startsWith(h.slice(1)) ? 'page' : 'false'}"` : 'data-inert'}><i class="ph ph-${i} tg-sidenav__icon"></i><p class="tg-sidenav__label">${l}</p>${count && count() ? `<span class="tg-sidenav__trailing"><span class="tg-sidenav__count">${count()}</span></span>` : ''}</a>`).join('')}`).join('')}</div></div>
      <div class="tg-sidenav__footer"><div class="tg-sidenav__title">Help</div><a class="tg-sidenav__item" href="#" data-inert><i class="ph ph-headset tg-sidenav__icon"></i><p class="tg-sidenav__label">Support</p></a></div>
    </nav>
    <div class="app-main">
      <header class="topbar">
        <button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm topbar__menu" aria-label="Open menu" data-navopen><i class="ph ph-list"></i></button>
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
    const item = (i, l, h, n) => `<a class="tg-sidenav__item" href="${h}" aria-current="${(h === '#portal' ? (r === 'portal' || r === 'portal/ortiz' || r === 'portal/client') : r.startsWith(h.slice(1))) ? 'page' : 'false'}"><i class="ph ph-${i} tg-sidenav__icon"></i><p class="tg-sidenav__label">${l}</p>${n ? `<span class="tg-sidenav__trailing"><span class="tg-sidenav__count">${n}</span></span>` : ''}</a>`;
    return `<nav class="tg-sidenav app-nav" aria-label="Partner Portal">
      <div class="tg-sidenav__header"><p class="tg-sidenav__header-title nav-biz"><span class="nav-biz__mark">N</span><span class="nav-biz__name">${C.firm}</span></p></div>
      <div class="tg-sidenav__content"><div class="tg-sidenav__list"><div class="tg-sidenav__title">Practice</div>${item('users', 'Clients', '#portal', cpaReqs().length)}${item('chat-circle-text', 'Messages', '#portal/messages', unreadAll)}<a class="tg-sidenav__item" href="#" data-inert><i class="ph ph-gear tg-sidenav__icon"></i><p class="tg-sidenav__label">Settings</p></a></div></div>
    </nav>
    <div class="app-main">
      <header class="topbar">
        <button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm topbar__menu" aria-label="Open menu" data-navopen><i class="ph ph-list"></i></button>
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

  /* ---------- owner: Your CPA (what they can see and do; remove or switch) ---------- */
  function cpaPage() {
    const head = header({ crumbs: [['Tax', '#tax'], ['Your CPA']], title: 'Your CPA', sub: S.cpaStatus === 'linked' ? `${C.name}, ${C.title} · ${C.firm} · connected since Nov 2` : 'Who sees your Tax page, and what they can do' });
    if (S.cpaStatus !== 'linked') return layout('', head, `${S.cpaRemoved ? `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-user-minus"></i></div><div class="tg-banner__text"><span class="tg-banner__title">You removed ${esc(S.cpaRemoved.name)}’s access ${S.cpaRemoved.date}</span><span class="tg-banner__subtitle">Your documents and conversation stay here. They keep only copies they already downloaded.</span></div></div></div></div>` : ''}
      <section class="tg-card tg-card--lg cpa-access"><div class="empty"><i class="ph-duotone ph-user-circle-plus"></i><b>${S.cpaStatus === 'invited' ? 'Invite sent' : 'No CPA connected'}</b><span class="sub">${S.cpaStatus === 'invited' ? `${esc(S.draft.email || C.email)} sees your Tax page once they accept.` : 'Add your CPA or find a partner firm. You choose what they can do.'}</span>
        <div class="row" style="justify-content:center;margin-top:var(--space-150)">${S.cpaStatus === 'invited' ? btn('Resend invite', { attrs: 'data-resend' }) + btn('Cancel invite', { variant: 'tertiary', attrs: 'data-cancelinvite' }) : btn('Invite your CPA', { variant: 'primary', icon: 'user-plus', attrs: 'data-invite' }) + btn('Find a CPA', { href: '#tax/find' })}</div></div></section>`);
    const yes = (i, t, d, off) => `<div class="perm"><span class="perm__icon perm__icon--${off ? 'no' : 'yes'}"><i class="ph-bold ph-${off ? 'minus' : 'check'}"></i></span><span><b>${t}</b><small>${d}</small></span>${i || ''}</div>`;
    const no = (t, d) => `<div class="perm"><span class="perm__icon perm__icon--no"><i class="ph-bold ph-x"></i></span><span><b>${t}</b><small>${d}</small></span></div>`;
    const sw = S.switchTo ? `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-arrows-left-right"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Switching to ${esc(S.switchTo)}</span><span class="tg-banner__subtitle">${C.first} keeps access until they accept. Then Relay removes ${C.first}’s access and tells her.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn('Cancel switch', { variant: 'tertiary', size: 'xs', attrs: 'data-cancelswitch' })}${btn('Resend', { size: 'xs', attrs: 'data-resend' })}</div></div></div></div>` : '';
    return layout('', head, `${sw}<section class="tg-card tg-card--md cpa-access"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-eye"></i>${C.first} can see</h2></div>
        <div class="perms">${yes('', 'Your Tax page and package', 'Target, payments, outlook and everything in Documents')}${yes('', 'Transactions in your Relay accounts', 'To categorize them and build your package. Read only.')}${yes('', 'Your conversation', 'Messages and requests between you')}</div></section>
      <section class="tg-card tg-card--md"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-pencil-simple"></i>${C.first} can do</h2></div>
        <div class="perms">${yes(`<button class="tg-checkbox" role="checkbox" aria-checked="${S.cpaCanChange}" data-state="${S.cpaCanChange ? 'checked' : 'unchecked'}" data-cpacanchange aria-label="Let ${C.first} change your target"><i class="ph-bold ph-check"></i></button>`, 'Change your quarterly target', S.cpaCanChange ? 'You get a notification and her note each time' : 'Off. She can suggest a target in your conversation instead.', !S.cpaCanChange)}${yes('', 'Request documents and answers', 'They arrive in Documents with a due date')}</div></section>
      <section class="tg-card tg-card--md"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-lock-simple"></i>${C.first} can never</h2></div>
        <div class="perms">${no('Move money or make payments', 'Only you can move money or pay the IRS')}${no('See your login or other businesses', 'Access covers Ortiz Studio’s Tax page only')}</div></section>
      <section class="tg-card tg-card--md"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-clock-counter-clockwise"></i>Recent activity</h2></div>
        <div class="review"><div class="review__row"><span>Last viewed your package</span><span>${S.lastViewed}</span></div><div class="review__row"><span>Requests sent</span><span>${S.requests.length}</span></div><div class="review__row"><span>Target changes</span><span>${S.cpaTarget ? `1 · ${fmt(S.cpaTarget.date)}` : 'None'}</span></div></div></section>
      <div class="row">${btn('Switch CPA', { icon: 'arrows-left-right', attrs: 'data-switchcpa' })}${btn('Remove access', { variant: 'critical', icon: 'user-minus', attrs: 'data-removecpa' })}</div>`);
  }
  function removeCpaModal() {
    modal(`Remove ${C.first}’s Access?`, `<div class="review"><div class="review__row"><span>Right away</span><span>${C.first} can’t see your Tax page, package or transactions</span></div><div class="review__row"><span>Stays with you</span><span>Documents, answers and your conversation</span></div><div class="review__row"><span>Already downloaded</span><span>${C.first} keeps copies she downloaded</span></div><div class="review__row"><span>Your target</span><span>Goes back to Relay’s safe harbor</span></div></div>
      <p class="sub" style="margin:0">${C.first} is told her access ended. You can invite her again any time.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Remove access', { variant: 'critical', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => { if (closing(e)) return close(); if (e.target.closest('[data-ok]')) { S.cpaStatus = 'none'; S.cpaRemoved = { name: C.name, date: fmt(S.today) }; S.cpaTarget = null; S.switchTo = null; close(); render(); toast('success', `${C.first}’s access removed`, 'Your documents and conversation stay here.'); } };
  }
  function switchCpaModal() {
    modal('Switch CPA', `<p class="sub" style="margin:0">${C.first} keeps access until your new CPA accepts, so nothing falls through the gap. Then Relay removes ${C.first}’s access and tells her.</p>
      <div class="pick pick--stack"><label class="check"><input type="radio" name="sw" value="invite" checked><span style="flex:1"><b>Invite a CPA by email</b><small>They get the same access ${C.first} has now</small><span class="tg-input tg-input--md" id="swWrap" style="display:flex;margin-top:var(--space-100)"><input class="tg-input__control" id="swEmail" type="email" placeholder="name@firm.com" aria-label="New CPA email"></span><span id="swErr"></span></span></label>
      <label class="check"><input type="radio" name="sw" value="find"><span><b>Find a partner firm</b><small>Request intros. Nothing is shared until you choose.</small></span></label></div>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      if (layer.querySelector('input[name=sw]:checked').value === 'find') { close(); location.hash = 'tax/find'; return; }
      const v = $('#swEmail').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { $('#swWrap').classList.add('tg-input--error'); $('#swErr').outerHTML = `<span class="field-error" id="swErr" role="alert"><i class="ph ph-warning-circle"></i>Enter your new CPA’s email</span>`; return; }
      S.switchTo = v; close(); render(); toast('success', 'Invite sent', `${v} gets a secure link. ${C.first} keeps access until they accept.`);
    };
  }
  // Partnership: each partner's target is personal; the pane shows only status for the others.
  const partnersCard = () => S.entity === 'partner' && S.partnerInfo ? `<section class="tg-card tg-card--md partners-card"><p class="eyebrow">Partners</p>
      <div class="list" style="margin-top:var(--space-150)">
        <div class="li li--plain tg-card tg-card--xs tg-card--secondary"><span><b>You · ${pct(S.partnerInfo.share)}</b><small>Your target: ${money(target())} a quarter</small></span>${short() ? badge('warning', 'Short') : badge('success', 'Covered', 'check')}</div>
        ${S.partnerInfo.others.map(o => `<div class="li li--plain tg-card tg-card--xs tg-card--secondary"><span><b>${esc(o.name)} · ${pct(o.share)}</b><small>${o.status === 'invited' ? `Invite sent to ${esc(o.email)}` : 'Has their own target'}</small></span>${o.status === 'invited' ? btn('Resend', { variant: 'tertiary', size: 'xs', attrs: 'data-resend' }) : o.onTrack ? badge('success', 'On track', 'check') : badge('warning', 'Behind')}</div>`).join('')}
      </div>
      <p class="sub">Each partner sees only their own target and share of the Tax account.</p>
      <div class="row" style="margin-top:var(--space-150)">${btn('Invite a partner', { icon: 'user-plus', attrs: 'data-invitepartner' })}</div></section>` : '';
  function invitePartnerModal() {
    modal('Invite a Partner', `<label class="tg-field"><span class="tg-field__label">Email</span><span class="tg-input tg-input--md" id="ipWrap"><input class="tg-input__control" id="ipEmail" type="email" placeholder="partner@business.com"></span><span id="ipErr"></span></label>
      <label class="tg-field"><span class="tg-field__label">Their share of profits</span><span class="tg-input tg-input--md tg-input--has-trailing"><input class="tg-input__control tnum" id="ipShare" inputmode="decimal" placeholder="40"><span class="tg-input__trailing input-unit">%</span></span><span class="sub">From their K-1. They set their own target from their own return.</span></label>
      <div class="review"><div class="review__row"><span>They can see</span><span>Their own target and share of Tax</span></div><div class="review__row"><span>They can’t see</span><span>Your target or your personal tax</span></div></div>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Send invite', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      const v = $('#ipEmail').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { $('#ipWrap').classList.add('tg-input--error'); $('#ipErr').outerHTML = `<span class="field-error" id="ipErr" role="alert"><i class="ph ph-warning-circle"></i>Enter your partner’s email</span>`; return; }
      S.partnerInfo.others.push({ name: v.split('@')[0], email: v, share: (num($('#ipShare').value) || 0) / 100, status: 'invited' }); close(); render(); toast('success', 'Invite sent', `${v} gets a secure link to set up their own target.`);
    };
  }

  /* ---------- owner: Contacts (payees; W-9 emails are saved here) ---------- */
  function contacts() {
    const list = S.contractors.filter(c => !c.mergedInto && c.source === 'relay' && c.method !== 'Card');
    const last = c => c.payments.length ? fmt(c.payments.map(p => p[0]).sort().slice(-1)[0], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
    return layout('', header({ title: 'Contacts', sub: `${list.length} people and businesses you pay from Relay` }),
      `<section class="tg-card tg-card--md table-card table-card--fit">${dsTable([{ t: 'Name' }, { t: 'Email', m: false }, { t: 'Last paid', w: '144px', m: false }, { t: 'Paid in 2026', w: '144px', align: 'end' }],
        list.map(c => ({ cls: 'tg-table__row--interactive', attrs: `data-ctr="${c.id}"`, cells: [titleCell('', esc(c.name), esc(c.role)), textCell(c.email ? esc(c.email) : '<span class="muted">No email yet</span>'), textCell(last(c)), amountCell(money(paidOf(c)))] })))}</section>
      <p class="sub">Emails you add when requesting a W-9 are saved here.</p>`);
  }

  /* ---------- owner: Tax home pieces ---------- */
  function stepper() {
    const ph = phase(), nq = nextQ(), steps = S.quarters.map(q => {
      if (qDone(q)) return { cls: 'is-done', icon: 'check', name: q.q, meta: `${S.stateTarget ? 'Both paid' : 'Paid'} ${fmt(q.paid)}` };
      if (q.paid && S.stateTarget && !q.statePaid && q !== nextQ()) return { cls: '', icon: 'circle', name: q.q, meta: `IRS paid · MA due` };
      const past = daysTo(q.due) < 0;
      if (S.firstYear && past) return { cls: '', icon: 'minus', name: q.q, meta: 'No payment found' };
      if (q === nq) return { cls: ph === 'awaiting' ? '' : short() && ph === 'inyear' && daysTo(q.due) <= 60 ? 'is-next' : 'is-ok', icon: ph === 'awaiting' || (short() && ph === 'inyear') ? 'circle' : 'check', name: q.q, meta: `${q.paid ? 'IRS paid · MA due' : `Due ${fmt(q.due)}`}${ph === 'inyear' ? S.plan ? ' · on a plan' : short() && daysTo(q.due) > 60 ? ' · building up' : short() ? ' · short' : ' · covered' : ''}` };
      return { cls: '', icon: 'circle', name: q.q, meta: `Due ${fmt(q.due)}` };
    });
    const file = S.filing ? (S.filingPaid ? { cls: 'is-done', icon: 'check', name: 'File', meta: 'Filed and paid' } : { cls: 'is-next', icon: 'signature', name: 'File', meta: `Filed ${fmt(S.filing.filed)} · ${money(S.filing.owed)} due` })
      : { cls: '', icon: 'signature', name: 'File', meta: `By Apr 15, ${S.taxYear + 1}` };
    return `<section class="tg-card tg-card--md" aria-labelledby="yr"><div class="section-head"><h2 class="card-title" id="yr"><i class="ph-duotone ph-calendar"></i>${S.taxYear} tax year</h2>${foundPaid().length ? `<span class="sub">${money(foundTotal())} to the IRS${S.stateTarget && statePaidTotal() ? ` · ${money(statePaidTotal())} to Massachusetts` : ''}, found in your account</span>` : ''}</div>
      <ol class="stepper">${[...steps, file].map(s => `<li class="${s.cls}"><span class="step__icon" aria-hidden="true"><i class="ph-bold ph-${s.icon}"></i></span><span class="step__name">${s.name}</span><span class="step__meta">${s.meta}</span></li>`).join('')}</ol></section>`;
  }

  // Hero meter: one quiet row (balance · of target · account) above the bar. The headline is the only large type.
  const acctLabel = () => S.entity === 'partner' ? 'Your share · Tax ••2291' : 'In Tax ••2291';
  const stateSplit = () => { const q = nextQ(); return S.stateTarget && q && target() != null ? `<p class="hero-split"><span>IRS ${q.paid ? '<span class="muted">paid</span>' : money(target())}</span><span title="${O.business} is in ${O.city}, ${O.stateCode}">Massachusetts ${q.statePaid ? '<span class="muted">paid</span>' : money(S.stateTarget)}<span class="sr-only"> (${O.business} is in ${O.city}, ${O.stateCode})</span></span></p>` : ''; };
  const heroMeter = (bal, goal, color, label, ofText) => `<div class="hero-meter"><div class="hero-meter__row"><span><span class="hero-meter__num">${money(bal)}</span> <span class="hero-meter__of">${goal ? (ofText || `of ${money(goal)} for ${fmt(nextQ().due)}`) : 'set aside so far'}</span></span><span class="hero-meter__acct">${acctLabel()}</span></div>${goal ? progress(bal / goal, color, 'lg', label) : ''}${goal && !ofText ? stateSplit() : ''}</div>`;
  function hero() {
    const ph = phase(), t = target(), q = nextQ();
    const why = '<button class="link" data-history>Why this number</button>';
    const sourceLine = S.cpaTarget ? `${avatar('cpa', 'sm')}<span>Set by ${C.name}, ${C.title}.</span>${why}`
      : S.entity === 'scorp' ? `<i class="ph ph-briefcase"></i><span>Safe harbor minus ${money(payrollAnnual())} your payroll withholds (${esc(S.payroll.provider)}).</span>${why}`
      : S.entity === 'partner' ? `<i class="ph ph-user"></i><span>Your personal safe harbor, from your own 2025 return.</span>${why}`
      : `<i class="ph ph-shield-check"></i><span>Safe harbor target${S.cpaStatus === 'linked' ? ' · Maya can change it' : ''}.</span>${why}`;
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
      ${heroMeter(S.taxBalance)}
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
      <div class="hero-meter"><div class="hero-meter__row"><span><span class="hero-meter__num hero-meter__num--good">${money(S.taxBalance)}</span> <span class="hero-meter__of">set aside for April · saving ${pct(S.setAside)}</span></span><span class="hero-meter__acct">In Tax ••2291</span></div></div>
      <div class="hero__actions">${S.cpaStatus === 'linked' ? btn('Open documents', { variant: 'primary', size: 'md', href: '#tax/documents' }) : btn('Add your CPA', { variant: 'primary', size: 'md', attrs: 'data-invite' })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    if (ph === 'filing') {
      const n = next(), total = S.filing.owed + n.q, sh = Math.max(0, total - S.taxBalance);
      if (S.filingPaid) return '';
      return `<section class="tg-card tg-card--lg hero">
        <div class="hero__due"><span>Due ${fmtL('2027-04-15')} · ${inDays('2027-04-15')}</span>${sh ? badge('warning', `Short ${money(sh)}`) : badge('success', 'Covered', 'check')}</div>
        <h2 class="hero__line">Maya filed your 2026 return. ${money(total)} is due Apr 15.</h2>${S.filing.refund ? `<p class="hero__body">Your 2026 refund is ${money(S.filing.refund)}. What’s due is your first 2027 payment.</p>` : ''}
        ${heroMeter(S.taxBalance, total, sh ? '--color-background-fill-warning' : '--color-evergreen-600', 'Tax account toward Apr 15', `of ${money(total)} due Apr 15`)}
        <div class="split">
          ${S.filing.owed ? '' : '<!--'}<div class="split__row tg-card tg-card--xs tg-card--secondary"><span><b>2026 balance due</b><small>From your return, filed ${fmt(S.filing.filed)}</small></span><span class="split__amt">${money(S.filing.owed)}</span>${badge('secondary', 'Form 1040')}</div>${S.filing.owed ? '' : '-->'}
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
      ${heroMeter(S.taxBalance, need(), '--color-evergreen-600', 'Tax account toward target')}
      <p class="hero__source">${sourceLine}</p>
      <div class="hero__actions">${btn('Move money now', { size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${sh}"` })}</div>
      <div class="hero__foot">${disclaimer}</div></section>`;
    const badgeH = plan ? badge('info', 'On a plan') : covered ? badge('success', 'Covered', 'check') : badge('warning', 'Short');
    const line = plan ? `Plan: pay ${money(plan.later)} more by ${fmt(plan.by)}` : covered ? `You’re covered for ${fmt(q.due)}` : cant ? `You’re ${money(sh)} short for ${fmt(q.due)}. Operating has ${money(S.opBalance)}.` : `You’re ${money(sh)} short for ${fmt(q.due)}`;
    const actions = plan ? btn(`Pay ${money(S.taxBalance)} now`, { variant: 'primary', size: 'md', icon: 'arrow-up-right', attrs: 'data-pay="q"' }) + btn('Change plan', { size: 'md', attrs: 'data-options' })
      : covered ? btn(`Pay ${q.q}`, { variant: 'primary', size: 'md', icon: 'arrow-up-right', attrs: 'data-pay="q"' }) + btn(`Remind me ${fmt(new Date(dt(q.due) - 3 * 864e5).toISOString().slice(0, 10))}`, { size: 'md', icon: 'bell', attrs: 'data-remind' })
      : cant ? btn(`Move ${money(S.opBalance)} now`, { variant: 'primary', size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${S.opBalance}"` }) + btn('See your options', { size: 'md', attrs: 'data-options' })
      : btn(`Move ${money(sh)} to Tax`, { variant: 'primary', size: 'md', icon: 'arrow-down-left', attrs: `data-topup="${sh}"` }) + btn('See how to pay', { size: 'md', attrs: 'data-pay="q"' });
    return `<section class="tg-card tg-card--lg hero" aria-labelledby="hl">
      <div class="hero__due"><span>${q.q}${S.taxYear !== 2026 ? ` ${S.taxYear}` : ''} estimated tax · due ${fmtL(q.due)} · ${inDays(q.due)}</span>${badgeH}</div>
      <h2 class="hero__line" id="hl">${line}</h2>
      ${plan ? `<p class="hero__body">Estimated late-payment cost: about ${money(plan.cost)}, added when you pay the rest.</p>` : ''}
      ${heroMeter(S.taxBalance, need(), covered ? '--color-evergreen-600' : '--color-background-fill-warning', 'Tax account toward target')}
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
        <p class="sub">${n.nextAgi > 150000 ? '110' : '100'}% of your 2026 tax (${money(n.nextTax)}) ÷ 4, from the return ${S.cpaStatus === 'linked' ? 'Maya filed' : 'you filed'}. ${n.nextAgi > 150000 ? `Your 2026 AGI was ${money(n.nextAgi)}, over $150,000, so the safe harbor rises to 110%.` : `Your 2026 AGI was ${money(n.nextAgi)}, under $150,000.`} ${S.cpaStatus === 'linked' ? 'Maya can change it.' : ''}</p></section>`;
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
        <div class="row" style="margin-top:var(--space-200)">${btn('Open documents', { icon: 'files', href: '#tax/documents' })}${btn('Manage access', { variant: 'tertiary', href: '#tax/cpa' })}</div></section>`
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
    const partners = partnersCard();
    const todos = ph === 'filing' || S.taxYear === 2027 ? `<section class="tg-card tg-card--md"><p class="eyebrow">To do</p><div class="empty"><i class="ph-duotone ph-check-circle"></i><b>You’re all caught up</b><span class="sub">We’ll let you know when something needs you.</span></div></section>`
      : `<section class="tg-card tg-card--md">
        <div class="section-head" style="margin-bottom:var(--space-150)"><p class="eyebrow">Before Feb 1</p><a class="link link--sm" href="#tax/documents">Open documents</a></div>
        <div class="row" style="margin-bottom:var(--space-200)"><div style="flex:1">${progress(pkgPct(), null, 'sm', 'Package progress')}</div><span class="sub">${pct(pkgPct())} ready</span></div>
        <div class="list">
          ${openReqs().length ? `<a class="li tg-card tg-card--xs tg-card--secondary" href="#tax/documents"><span class="li__icon"><i class="ph ph-${openReqs().every(r => r.kind === 'answer') ? 'pencil-simple-line' : 'file-arrow-up'}"></i></span><span><b>${openReqs().length === 1 ? (openReqs()[0].status === 'changes' ? 'Fix 1 request' : openReqs()[0].kind === 'answer' ? 'Answer 1 request' : 'Add 1 document') : `${openReqs().length} requests from Maya`}</b><small>${openReqs().map(r => esc(r.name)).join(', ')}</small></span>${badge('warning', 'From Maya')}</a>` : ''}
          ${oq ? `<a class="li tg-card tg-card--xs tg-card--secondary" href="#tax/books"><span class="li__icon"><i class="ph ph-chat-circle-dots"></i></span><span><b>Answer ${qCount(oq)}</b><small>${oq > QCAP ? `${QCAP} now · ${oq - QCAP} can wait` : qAbout(openQs())}</small></span>${badge('magic', 'Relay asks')}</a>` : ''}
          ${wm ? `<a class="li tg-card tg-card--xs tg-card--secondary" href="#tax/1099"><span class="li__icon"><i class="ph ph-identification-card"></i></span><span><b>Request ${wm} W-9${wm > 1 ? 's' : ''}</b><small>For 1099s due Feb 1</small></span><i class="ph ph-caret-right muted"></i></a>` : ''}
          ${!oq && !wm && !openReqs().length ? `<div class="li li--plain tg-card tg-card--xs tg-card--secondary"><span><b>Nothing needs you</b><small>The rest fills in on its own.</small></span>${badge('success', 'Done', 'check')}</div>` : ''}
        </div></section>`;
    return cpaCard + partners + todos;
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
  // Massachusetts: the CPA usually sets it; without one, the owner adds it from last year's state return.
  const stateCard = () => S.setupDone && !S.stateTarget && !S.filing ? `<section class="tg-card tg-card--md state-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-map-pin"></i>Massachusetts estimated tax</h2>${badge('warning', 'Not set')}</div>
      <p class="sub" style="margin:0">${O.business} is in ${O.city}, ${O.stateCode}, so Massachusetts has its own quarterly payments, due the same days as the IRS. Add your quarterly amount and Relay sets aside for both.</p>
      <div class="tg-field state-card__field"><label class="tg-field__label" for="stAmt">Quarterly amount</label><div class="row state-card__form"><span class="tg-input tg-input--md tg-input--has-leading" id="stWrap"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="stAmt" inputmode="decimal" placeholder="1,450"></span>${btn('Add to my target', { size: 'md', attrs: 'data-stateset' })}</div><span class="sub" id="stHelp">From your 2025 Massachusetts return, or ask your CPA.</span></div></section>` : '';
  function home() {
    const ph = phase();
    const body = `${hero()}${ph === 'setup' ? benefits() : stepper()}${stateCard()}${outlookCard()}`;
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
        </ul><p class="sub">Have your 2025 return handy.</p>`;
      foot = `${btn('Not now', { variant: 'tertiary', size: 'md', href: '#accounts' })}${btn('Start', { variant: 'primary', size: 'md', attrs: 'data-step="2"' })}`;
    } else if (st === 2) {
      card = `<label class="tg-field"><span class="tg-field__label">Total Tax for 2025</span><span class="tg-input tg-input--md tg-input--has-leading ${err ? 'tg-input--error' : ''}"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="pyTax" value="${esc(d.tax)}" inputmode="decimal" placeholder="31,200" aria-describedby="taxHelp"></span>
          ${err ? `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>Enter your total tax for 2025</span>` : `<span class="sub" id="taxHelp">Form 1040, line 24. Not sure? Ask your CPA.</span>`}</label>
        <div class="ai-row"><i class="ph-fill ph-sparkle"></i><span style="flex:1;min-width:200px">Upload your 2025 return and Relay fills this in. We keep 2 numbers and delete the file.</span>${btn('Upload return', { size: 'xs', icon: 'upload-simple', attrs: 'data-upload' })}</div>
        <button class="link link--sm" data-firstyear style="justify-self:start">This is my first year in business</button>`;
      foot = `${btn('Back', { variant: 'tertiary', size: 'md', attrs: 'data-step="1"' })}${btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-step="3"' })}`;
    } else if (st === 3) {
      const ent = (v, title, small) => `<label class="check"><input type="radio" name="entity" value="${v}" ${d.entity === v ? 'checked' : ''}><span><b>${title}</b><small>${small}</small></span></label>`;
      const entityQ = `<fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">How is your business taxed?</legend>
          <div class="pick pick--stack">${ent('schc', 'Sole owner or single-member LLC', 'Business income goes on Schedule C of your personal return')}${ent('scorp', 'S-corp', 'You pay yourself a salary through payroll')}${ent('partner', 'Partnership or multi-member LLC', 'Each owner gets a K-1')}</div></fieldset>`;
      card = entityQ + `<fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Was your 2025 adjusted gross income over $150,000?</legend><span class="sub">Form 1040, line 11b</span>
          <div class="pick"><label class="check"><input type="radio" name="agi" value="no" ${!d.agiHigh ? 'checked' : ''}><span><b>No</b><small>Target is 100% of last year’s tax</small></span></label><label class="check"><input type="radio" name="agi" value="yes" ${d.agiHigh ? 'checked' : ''}><span><b>Yes</b><small>Target is 110% of last year’s tax</small></span></label></div></fieldset>
        <fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Did your 2025 return cover the full year?</legend>
          <div class="pick"><label class="check"><input type="radio" name="full" value="yes" ${d.full ? 'checked' : ''}><span><b>Yes</b></span></label><label class="check"><input type="radio" name="full" value="no" ${!d.full ? 'checked' : ''}><span><b>No, 2025 was my first year</b><small>Your CPA sets your target instead</small></span></label></div></fieldset>
        ${d.entity === 'scorp' ? `<label class="tg-field"><span class="tg-field__label">Federal tax withheld from your salary in 2026</span><span class="tg-input tg-input--md tg-input--has-leading"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="withheld" inputmode="decimal" value="${esc(d.withheld || '')}" placeholder="14,400"></span><span class="sub">Expected for the whole year. ${btn('Connect payroll', { variant: 'tertiary', size: 'xs', icon: 'plugs-connected', attrs: 'data-payroll' })}</span></label>` : ''}
        ${d.entity === 'partner' ? `<label class="tg-field"><span class="tg-field__label">Your share of profits</span><span class="tg-input tg-input--md tg-input--has-trailing"><input class="tg-input__control tnum" id="pshare" inputmode="decimal" value="${esc(d.share || '60')}"><span class="tg-input__trailing input-unit">%</span></span><span class="sub">From your K-1. Your target comes from your own 2025 return; each partner sets their own.</span></label>` : ''}
        ${d.full ? (() => { const wh = d.entity === 'scorp' ? num(d.withheld) : 0, tq = Math.max(0, Math.round((num(d.tax) * (d.agiHigh ? 1.1 : 1) - wh) / 4)); return `<div class="result" aria-live="polite"><span class="num-label" style="justify-content:center">Your quarterly target</span><span class="num num--good">${money(tq)}</span><span class="sub">${d.agiHigh ? '110%' : '100%'} of ${money(num(d.tax))}${wh ? `, minus ${money(wh)} withheld through payroll,` : ''} ÷ 4. Pay at least this each quarter and you generally won’t owe a penalty for 2026.${d.entity === 'partner' ? ' This is your personal target.' : ''}</span></div>`; })()
          : `<div class="result result--wait" aria-live="polite"><span class="num-label" style="justify-content:center">Your CPA sets this one</span><span class="sub">This rule needs a full-year return. Next, add your CPA.</span></div>`}`;
      if (!S.draft.entity) S.draft.entity = 'schc';
      foot = `${btn('Back', { variant: 'tertiary', size: 'md', attrs: 'data-step="2"' })}${btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-step="4"' })}`;
    } else if (st === 4) {
      const opt = (v, title, small, extra = '') => `<label class="check"><input type="radio" name="cpa" value="${v}" ${d.cpaMode === v ? 'checked' : ''}><span style="flex:1"><b>${title}</b><small>${small}</small>${d.cpaMode === v ? extra : ''}</span></label>`;
      card = `<fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">Do you work with a CPA?</legend><span class="sub">Your CPA can view your Tax page and set your target. They can’t move money.</span>
        <div class="pick pick--stack">
          ${opt('invite', 'Yes, invite them', 'We’ll email them a secure invite', `<span class="tg-input tg-input--md" style="display:flex"><input class="tg-input__control" id="cpaEmail" type="email" placeholder="name@firm.com" value="${esc(d.email)}" aria-label="CPA email"></span>`)}
          ${opt('find', 'Not yet, help me find one', 'Browse Relay partner firms after setup')}
          ${d.full && d.entity === 'schc' ? opt('skip', 'Skip for now', 'You can add a CPA any time') : ''}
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
    const total = visibleQs().length, done = total - open.length, now = Math.min(open.length, QCAP - S.qSession);
    const head = header({ crumbs: [['Tax', '#tax'], ['Quick Questions']], title: 'Quick Questions', sub: !q ? 'All transactions are ready' : now > 0 ? `${qCount(now)}${open.length > now ? ` now · ${open.length - now} can wait` : ''}` : `${qCount(open.length)} saved for later this week` });
    const answered = visibleQs().filter(x => S.answered[x.id]);
    // enough for one visit: the rest wait, so it stays a 30-second habit
    if (q && now <= 0) return layout('sm', head, `<section class="tg-card tg-card--lg"><div class="empty"><i class="ph-duotone ph-coffee"></i><b>That’s enough for today</b><span class="sub">${qCount(open.length)} can wait. Relay will ask again later this week.</span><div style="margin-top:var(--space-150)">${btn('Back to Tax', { href: '#tax' })}</div></div></section>`);
    const list = answered.length ? `<details class="fold tg-card tg-card--md"><summary class="row"><span class="card-title">Answered (${answered.length})</span><span class="spacer"></span><i class="ph ph-caret-down"></i></summary>
      <div class="list" style="margin-top:var(--space-200)">${answered.map(x => `<div class="li li--plain tg-card tg-card--xs tg-card--secondary"><span><b>${esc(x.merchant)} · ${money(x.amount, x.amount % 1 !== 0)}</b><small>${esc(S.answered[x.id])}</small></span>${btn('Change', { variant: 'tertiary', size: 'xs', attrs: `data-undo="${x.id}"` })}</div>`).join('')}</div></details>` : '';
    if (!q) return layout('sm', head, `<section class="tg-card tg-card--lg"><div class="empty"><i class="ph-duotone ph-check-circle"></i><b>You’re all caught up</b><span class="sub">${(T.booksTotal + total).toLocaleString()} transactions are ready for Maya. New questions arrive as transactions post, a few at a time.</span><div style="margin-top:var(--space-150)">${btn('Back to Tax', { href: '#tax' })}</div></div></section>${list}`);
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
    const list = ctrs(), needs = list.filter(c => status1099(c) === 'needs'), not = list.filter(c => status1099(c) !== 'needs');
    const relay = list.filter(c => c.source === 'relay'), manual = list.filter(c => c.source === 'manual');
    const nPay = relay.reduce((a, c) => a + (c.cardCount || c.payments.length), 0);
    const src = c => c.source === 'manual' ? `Added by you · ${methodLabel(c)}` : c.method === 'Card' ? `${c.cardCount} card payments in Relay` : `${c.payments.length} payment${c.payments.length > 1 ? 's' : ''} in Relay${c.aka ? ' · merged' : ''}`;
    const why = c => ({ excluded: `You marked this: ${c.excluded}`, card: 'Card payments go on the card processor’s 1099-K', app: 'PayPal and Venmo business payments go on their 1099-K', corp: 'A corporation, per its W-9. Maya will confirm.', under: `${money(2000 - paidOf(c))} under $2,000` }[status1099(c)]);
    const w9 = c => c.w9 === 'received' ? badge('success', 'W-9 received', 'check') : c.w9 === 'requested' ? badge('secondary', `Requested ${fmt(c.reqAt)}`) : btn('Request W-9', { size: 'xs', attrs: `data-w9="${c.id}"` });
    const dup = S.contractors.find(c => c.dupOf && !c.mergedInto && !c.dupKept), dupT = dup && S.contractors.find(c => c.id === dup.dupOf);
    const row = (c, cells) => ({ cls: 'tg-table__row--interactive', attrs: `data-ctr="${c.id}"`, cells });
    return layout('', header({ crumbs: [['Tax', '#tax'], ['1099s']], title: '1099s for 2026', sub: 'Due to contractors and the IRS by Mon, Feb 1, 2027.', actions: btn('Export CSV', { icon: 'download-simple', attrs: 'data-export="1099 CSV"' }) + (S.cpaStatus === 'linked' ? (S.shared1099 ? badge('success', 'In Documents', 'check') + btn('Open documents', { icon: 'files', href: '#tax/documents' }) : btn('Share with Maya', { variant: 'primary', icon: 'share-network', attrs: 'data-send1099' })) : '') }),
      `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-info"></i></div><div class="tg-banner__text"><span class="tg-banner__title">New for 2026: the threshold is $2,000</span><span class="tg-banner__subtitle">Send a 1099-NEC only to contractors you paid $2,000 or more by bank transfer, check or cash. It was $600.</span></div></div></div></div>
      <div class="source-line"><p class="disclaimer"><i class="ph ph-arrows-clockwise"></i>Built from ${nPay} payments in Relay to ${relay.length} payees${manual.length ? `, plus ${manual.length} you added` : ''}. Updated today.</p>${btn('Add someone paid outside Relay', { size: 'xs', icon: 'plus', attrs: 'data-addctr' })}</div>
      ${dup ? `<div class="tg-banner tg-banner--warning"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-users-three"></i></div><div class="tg-banner__text"><span class="tg-banner__title">${esc(dupT.name)} and ${esc(dup.name)} may be the same person</span><span class="tg-banner__subtitle">Both are paid into the same bank account. Merging adds ${money(paidOf(dup))} to ${esc(dupT.name.split(' ')[0])}’s total and fills in the email from Contacts.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn('Keep separate', { variant: 'tertiary', size: 'xs', attrs: `data-keepdup="${dup.id}"` })}${btn('Merge', { size: 'xs', attrs: `data-merge="${dup.id}"` })}</div></div></div></div>` : ''}
      <section class="tg-card tg-card--md table-card table-card--fit needs-1099"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-identification-card"></i>Needs a 1099-NEC (${needs.length})</h2></div>
        ${needs.length ? dsTable([{ t: 'Contractor' }, { t: 'Paid in 2026', w: '144px', align: 'end' }, { t: 'W-9', w: '176px' }], needs.map(c => row(c, [titleCell('', esc(c.name), `${esc(c.role)} · ${src(c)}`), amountCell(money(paidOf(c))), badgeCell(w9(c))]))) : `<p class="sub">No one needs a 1099-NEC so far this year.</p>`}</section>
      <details class="fold tg-card tg-card--md table-card"><summary class="row"><span class="card-title"><i class="ph-duotone ph-check-circle"></i>No form needed (${not.length})</span><span class="spacer"></span><i class="ph ph-caret-down"></i></summary>
        ${dsTable([{ t: 'Payee' }, { t: 'Paid in 2026', w: '144px', align: 'end' }, { t: 'Why', w: '40%', m: false }], not.map(c => row(c, [titleCell('', esc(c.name), `${esc(c.role)} · ${src(c)}`), amountCell(money(paidOf(c))), `<div class="why-cell"><span>${why(c)}</span>${status1099(c) === 'under' ? progress(paidOf(c) / 2000, '--color-gray-400', 'sm', 'Toward $2,000') : ''}</div>`])))}</details>
      <p class="sub">Relay can only see payments made from Relay. Add anyone you paid another way. ${S.cpaStatus === 'linked' ? 'Maya' : 'Your CPA'} or a filing service files the forms.</p>`);
  }

  // Side panel for one payee: where the total comes from, W-9 status, and the owner's decisions.
  function ctrPanel(id) {
    const c = S.contractors.find(x => x.id === id), st = status1099(c);
    const w9 = c.w9 === 'received' ? 'Received' : c.w9 === 'requested' ? `Requested ${fmt(c.reqAt)}` : c.w9 === 'n/a' ? 'Not needed' : 'Not requested yet';
    const pays = c.source === 'manual' ? `<p class="sub">Added by you. Relay can’t see payments made outside Relay.</p>`
      : c.method === 'Card' ? `<p class="sub">${c.cardCount} card payments in Relay, ${money(paidOf(c))} in all.</p>`
      : `<div class="table-card table-card--fit">${dsTable([{ t: 'Date', w: '136px' }, { t: 'From', m: false }, { t: 'Amount', w: '104px', align: 'end' }], c.payments.map(p => [textCell(fmt(p[0], { month: 'short', day: 'numeric', year: 'numeric' })), textCell('Operating ••4410'), amountCell(money(p[1]))]))}</div>`;
    panel(esc(c.name), `<div class="review">
        <div class="review__row"><span>Paid in 2026</span><span>${money(paidOf(c))}</span></div>
        <div class="review__row"><span>How you paid</span><span>${methodLabel(c)}</span></div>
        <div class="review__row"><span>Email</span><span>${c.email ? esc(c.email) : '<span class="muted">Not in your Contacts</span>'}</span></div>
        <div class="review__row"><span>W-9</span><span>${w9}</span></div>
        <div class="review__row"><span>Business type</span><span>${c.type ? esc(c.type) : '<span class="muted">Known once the W-9 is back</span>'}</span></div>
        <div class="review__row"><span>1099-NEC</span><span>${st === 'needs' ? 'Needed by Feb 1' : 'Not needed'}</span></div></div>
      ${c.aka ? `<p class="sub">Includes payments to ${esc(c.aka)}, merged by you.</p>` : ''}
      <h3 class="card-title">${c.source === 'manual' ? 'Payments' : 'Payments found in Relay'}</h3>${pays}
      ${c.excluded ? `<p class="sub">You marked this payee as not a contractor: ${esc(c.excluded)}. Maya can see why.</p>` : ''}`,
      c.excluded ? btn('Put back on the list', { size: 'md', attrs: 'data-ctrundo' })
        : (c.source === 'manual' ? btn('Remove', { variant: 'tertiary', size: 'md', attrs: 'data-ctrremove' }) : c.method === 'Card' ? '' : btn('Not a contractor', { variant: 'tertiary', size: 'md', attrs: 'data-ctrexclude' }))
          + (st === 'needs' && c.w9 === 'missing' ? btn('Request W-9', { variant: 'primary', size: 'md', attrs: 'data-ctrw9' }) : c.w9 === 'requested' ? btn('Resend request', { size: 'md', attrs: 'data-ctrw9' }) : ''),
      `<p class="eyebrow">${esc(c.role)}</p>`);
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ctrw9]')) return w9Modal(id);
      if (e.target.closest('[data-ctrexclude]')) return excludeModal(id);
      if (e.target.closest('[data-ctrundo]')) { c.excluded = null; render(true); ctrPanel(id); return toast('success', `${c.name} is back on the list`, ''); }
      if (e.target.closest('[data-ctrremove]')) { c.mergedInto = 'removed'; close(); render(); return toast('success', `${c.name} removed`, ''); }
    };
  }
  // The W-9 goes to the contractor, by email. They don't need a Relay account.
  function w9Modal(id) {
    const c = S.contractors.find(x => x.id === id);
    modal(`Request a W-9 from ${esc(c.name)}`, `<div class="review"><div class="review__row"><span>Goes to</span><span>${esc(c.name)}, your contractor</span></div><div class="review__row"><span>Why</span><span>You paid them ${money(paidOf(c))} in 2026</span></div></div>
      <label class="tg-field"><span class="tg-field__label">Their email</span><span class="tg-input tg-input--md" id="w9Wrap"><input class="tg-input__control" id="w9Email" type="email" value="${esc(c.email || '')}" placeholder="name@example.com"></span><span class="sub" id="w9Help">${c.email ? 'From your Contacts.' : 'Not in your Contacts yet. We’ll save it there.'}</span></label>
      <ul class="benefits benefits--sm">
        <li><span class="li__icon"><i class="ph ph-link-simple"></i></span><span><b>They fill in Form W-9 online</b><small>A secure link by email. No Relay account needed.</small></span></li>
        <li><span class="li__icon"><i class="ph ph-lock-simple"></i></span><span><b>Their tax ID stays private</b><small>Only you and ${S.cpaStatus === 'linked' ? 'Maya' : 'your CPA'} can see it.</small></span></li>
        <li><span class="li__icon"><i class="ph ph-bell"></i></span><span><b>Relay follows up</b><small>A reminder after 7 days if it isn’t signed.</small></span></li></ul>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(c.w9 === 'requested' ? 'Resend request' : 'Send request', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) {
        const v = $('#w9Email').value.trim();
        if (!/^\S+@\S+\.\S+$/.test(v)) { $('#w9Wrap').classList.add('tg-input--error'); $('#w9Help').outerHTML = `<span class="field-error" id="w9Help" role="alert"><i class="ph ph-warning-circle"></i>Enter their email to send the request</span>`; return; }
        c.email = v; c.w9 = 'requested'; c.reqAt = S.today; close(); render();
        toast('success', `W-9 request sent to ${c.name}`, `${v}. It’s saved here once they sign.`);
      }
    };
  }
  function excludeModal(id) {
    const c = S.contractors.find(x => x.id === id);
    const opt = (v, title, small) => `<label class="check"><input type="radio" name="exc" value="${title}" ${v === 'goods' ? 'checked' : ''}><span><b>${title}</b><small>${small}</small></span></label>`;
    modal(`Not a Contractor?`, `<p class="sub" style="margin:0">${esc(c.name)} · ${money(paidOf(c))} in 2026. Tell Relay why, so it stays off your 1099s.</p>
      <div class="pick pick--stack">${opt('goods', 'Paid for goods or materials', 'Products aren’t reported on a 1099-NEC')}${opt('payroll', 'On your payroll', 'They get a W-2 instead')}${opt('refund', 'Refund or money returned', 'Not payment for work')}${opt('other', 'Something else', 'Maya will check it')}</div>
      <p class="sub" style="margin:0">${S.cpaStatus === 'linked' ? 'Maya' : 'Your CPA'} sees your reason and can put them back.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Remove from 1099s', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) { c.excluded = layer.querySelector('input[name=exc]:checked').value.toLowerCase(); close(); render(); toast('success', `${c.name} moved to No form needed`, `Reason: ${c.excluded}.`); }
    };
  }
  function addCtrModal() {
    const m = (v, title, small, on) => `<label class="check"><input type="radio" name="how" value="${v}" ${on ? 'checked' : ''}><span><b>${title}</b><small>${small}</small></span></label>`;
    modal('Add a Contractor', `<p class="sub" style="margin:0">Relay finds everyone you pay from Relay. Add people you paid another way, so your 1099 list is complete.</p>
      <label class="tg-field"><span class="tg-field__label">Name</span><span class="tg-input tg-input--md" id="acNameWrap"><input class="tg-input__control" id="acName" placeholder="Person or business"></span><span id="acNameErr"></span></label>
      <label class="tg-field"><span class="tg-field__label">What they did <span class="muted">(optional)</span></span><span class="tg-input tg-input--md"><input class="tg-input__control" id="acRole" placeholder="Photographer"></span></label>
      <label class="tg-field"><span class="tg-field__label">Paid in 2026</span><span class="tg-input tg-input--md tg-input--has-leading" id="acAmtWrap"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="acAmt" inputmode="decimal" placeholder="2,500"></span><span id="acAmtErr"></span></label>
      <fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">How did you pay them?</legend>
        <div class="pick pick--stack">${m('Transfer', 'Zelle, another bank’s transfer, or check', 'Counts toward the $2,000', true)}${m('Cash', 'Cash', 'Counts toward the $2,000')}${m('App', 'PayPal or Venmo business payment', 'Goes on the app’s 1099-K, not yours')}${m('Card', 'Credit or debit card', 'Goes on the card processor’s 1099-K')}</div></fieldset>
      <label class="tg-field"><span class="tg-field__label">Email <span class="muted">(optional)</span></span><span class="tg-input tg-input--md"><input class="tg-input__control" id="acEmail" type="email" placeholder="name@example.com"></span><span class="sub">You’ll need it to request their W-9.</span></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Add contractor', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) {
        const name = $('#acName').value.trim(), amt = num($('#acAmt').value);
        const err = (w, el, msg) => { $(w).classList.add('tg-input--error'); $(el).outerHTML = `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>${msg}</span>`; };
        let bad = false;
        if (!name) { err('#acNameWrap', '#acNameErr', 'Enter who you paid'); bad = true; }
        if (!amt) { err('#acAmtWrap', '#acAmtErr', 'Enter how much you paid in 2026'); bad = true; }
        if (bad) return;
        const c = { id: 'm' + Date.now(), name, role: $('#acRole').value.trim() || 'Contractor', email: $('#acEmail').value.trim() || null, method: layer.querySelector('input[name=how]:checked').value, source: 'manual', manual: amt, w9: 'missing', type: null, payments: [] };
        S.contractors.push(c); close(); render();
        toast('success', `${name} added`, status1099(c) === 'needs' ? 'They need a 1099-NEC. Request their W-9 next.' : 'Listed under No form needed.');
      }
    };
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
  const ortizRow = () => ({ id: 'ortiz', name: O.business, owner: O.name, entity: 'Schedule C', pkg: pkgPct(), q4: allPaid() ? 'paid' : short() ? 'short' : 'covered', q4note: allPaid() ? 'Paid' : short() ? `Short ${money(short())}` : 'Covered', target: S.cpaTarget ? 'You' : 'Relay safe harbor', open: openQs().length + w9Missing() + ownerReqs().length });
  const showOrtiz = () => (!S.portalInvite || S.inviteAccepted) && !S.cpaRemoved;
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
    const clientRows = rows.map(c => ({ cls: `tg-table__row--interactive ${sel.has(c.id) ? 'is-sel' : ''}`, attrs: `data-go="#portal/${c.id}"`,
      cells: [check(c), who(`<span class="tg-avatar tg-avatar--md tg-avatar--${c.id === 'ortiz' ? 'brand' : 'blue'}">${initials(c.owner)}</span>`, c.name, c.owner, c.id === 'ortiz' ? (cpaReqs().length ? badge('warning', `${cpaReqs().length} to review`) : '') + (S.unread.cpa ? badge('info', `${S.unread.cpa} new`) : '') : ''),
        textCell(c.entity), `<div class="meter">${progress(c.pkg, null, 'sm', `${c.name} package`)}<small>${pct(c.pkg)}</small></div>`,
        badgeCell(badge(c.q4 === 'short' ? 'warning' : 'success', c.q4note, c.q4 === 'short' ? '' : 'check')), textCell(c.target), amountCell(c.open)] }));
    const bulk = sel.size ? `<div class="row" role="region" aria-label="Bulk actions">${btn('Clear', { variant: 'tertiary', size: 'xs', attrs: 'data-bulk="clear"' })}${btn('Request a document', { size: 'xs', icon: 'file-arrow-up', attrs: 'data-bulk="request"' })}${btn('Download packages', { size: 'xs', icon: 'download-simple', attrs: 'data-bulk="download"' })}${btn('Remind', { size: 'xs', icon: 'bell', attrs: 'data-bulk="remind"' })}</div>` : `<span class="sub">Select clients to remind them or download packages</span>`;
    const removed = S.cpaRemoved && !S.removedSeen ? `<div class="tg-banner tg-banner--info"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-user-minus"></i></div><div class="tg-banner__text"><span class="tg-banner__title">${O.name} removed your access to ${O.business}</span><span class="tg-banner__subtitle">${S.cpaRemoved.date}. Anything you downloaded stays with you.</span></div></div><div class="tg-banner__end"><button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" aria-label="Dismiss" data-removedseen><i class="ph ph-x"></i></button></div></div></div>` : '';
    return layout('', header({ crumbs: [[C.firm]], title: 'Clients', sub: `Tax year 2026 · ${rows.length} Relay clients`, actions: btn(`Remind ${shortN} short`, { icon: 'bell', attrs: 'data-remindshort' }) + btn('Invite a client', { variant: 'primary', icon: 'user-plus', attrs: 'data-inviteclient' }) }),
      `${removed}${invite}<div class="kpis">
        ${kpi('Packages on track', `${rows.filter(c => c.pkg >= 0.6).length} of ${rows.length}`, 'Due Feb 1')}
        ${kpi('Short for Jan 15', shortN, 'Relay reminds them weekly')}
        ${kpi('Open client questions', rows.reduce((a, c) => a + c.open, 0), 'Clients answer in Relay, not by email')}</div>
      <section class="tg-card tg-card--md table-card table-card--wide clients-card"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-users"></i>${sel.size ? `${sel.size} selected` : 'All clients'}</h2>${bulk}</div>
        ${dsTable(cols, [...inviteRows, ...clientRows])}</section>`);
  }
  // Summary page for the rest of the practice. S-corps and partnerships show the scope boundary.
  const ENTITY = { 'Schedule C': 'Schedule C', '1120-S': 'S-corp · Form 1120-S', '1065': 'Partnership · Form 1065' };
  function clientLite() {
    const id = location.hash.slice(1).split('/')[1], c = T.clients.find(x => x.id === id);
    if (!c) { location.hash = 'portal'; return ''; }
    if (!S.others[id]) S.others[id] = { unread: 0, msgs: [] }; // a client page can always start a conversation
    S.others[id].unread = 0;
    const schc = c.entity === 'Schedule C', first = c.owner.split(' ')[0], sh = Math.max(0, c.tgt - c.bal);
    const scope = c.entity === '1120-S' ? `<div class="tg-banner tg-banner--info scope-banner"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-briefcase"></i></div><div class="tg-banner__text"><span class="tg-banner__title">S-corp: payroll counts toward the target</span><span class="tg-banner__subtitle">${first}’s payroll withholds ${money(c.payroll)} a year. Relay subtracts it from the safe harbor, so the quarterly target covers only what’s left.</span></div></div></div></div>`
      : c.entity === '1065' ? `<div class="tg-banner tg-banner--info scope-banner"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-users-three"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Partnership: each partner has their own target</span><span class="tg-banner__subtitle">Targets come from each partner’s own return. The Tax account holds separate shares, and partners see only their own numbers.</span></div></div></div></div>` : '';
    const partnerTable = c.partners ? `<section class="tg-card tg-card--md table-card table-card--fit"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-users-three"></i>Partners</h2></div>
      ${dsTable([{ t: 'Partner' }, { t: 'Set aside', w: '112px', align: 'end', m: false }, { t: 'Target', w: '112px', align: 'end' }, { t: 'Jan 15', w: '128px' }, { t: '', w: '96px' }], c.partners.map((pt, k) => [titleCell('', esc(pt.name), `${pct(pt.share)} share`), amountCell(money(pt.bal)), amountCell(money(pt.tgt)), badgeCell(pt.bal >= pt.tgt ? badge('success', 'Covered', 'check') : badge('warning', `Short ${money(pt.tgt - pt.bal)}`)), btn('Change', { variant: 'tertiary', size: 'xs', attrs: `data-litetarget="${id}" data-partner="${k}"` })]))}</section>` : '';
    const sched = c.seasonPlan;
    const seasonCard = c.season ? `<section class="tg-card tg-card--md season-card"><span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate · Uneven income</span>
      <h2 class="card-title">${sched ? '2027 payments follow the season' : `Most of ${first}’s income comes Jun–Dec`}</h2>
      <div class="season-bars" role="img" aria-label="Share of 2026 profit by period">${['Jan–Mar', 'Apr–May', 'Jun–Aug', 'Sep–Dec'].map((l, k) => `<div class="season-bar"><span class="season-bar__fill" style="--h:${Math.round(c.season[k] / Math.max(...c.season) * 100)}%"></span><b>${pct(c.season[k])}</b><small>${l}</small></div>`).join('')}</div>
      <p class="sub" style="margin:0">${sched ? `Set for 2027: ${sched.map((v, k) => `${['Apr', 'Jun', 'Sep', 'Jan'][k]} ${money(v)}`).join(' · ')}. Same total, timed to income. You confirm it on Form 2210, Schedule AI, at filing.` : `Equal payments mean ${first} pays the most when business is slow. With the annualized income method, 2027 payments can follow income: smaller in April and June, larger later. The yearly total doesn’t change.`}</p>
      <div class="row">${sched ? btn('Change schedule', { variant: 'tertiary', size: 'xs', attrs: `data-season="${id}"` }) : btn('Plan 2027 by season', { size: 'xs', icon: 'calendar-dots', attrs: `data-season="${id}"` })}</div></section>` : '';
    const conv = convos('cpa').find(x => x.id === id);
    return layout('', header({ crumbs: [['Clients', '#portal'], [c.name]], title: c.name, sub: `${c.owner} · ${ENTITY[c.entity]}`, actions: btn('Open in Messages', { icon: 'chat-circle-text', href: `#portal/messages/${id}` }) + btn('Change target', { variant: 'primary', icon: 'pencil-simple', attrs: `data-litetarget="${id}"` }) }),
      `${scope}<div class="kpis">
        ${kpi(`In Tax account for Jan 15`, money(c.bal), c.q4 === 'paid' ? badge('success', c.q4note, 'check') : `${badge(c.q4 === 'short' ? 'warning' : 'success', c.q4 === 'short' ? `Short ${money(sh)}` : 'Covered', c.q4 === 'short' ? '' : 'check')}<span>of ${money(c.tgt)}</span>`)}
        ${kpi(`Quarterly target · ${c.target === 'You' ? 'set by you' : 'Relay safe harbor'}`, money(c.tgt), c.target === 'You' ? (schc ? 'Set by you' : 'Set by you, not Relay') : 'From last year’s return')}
        ${kpi('2026 package', pct(c.pkg), `${c.open} open item${c.open === 1 ? '' : 's'}`)}</div>
      ${partnerTable}${seasonCard}${threadCard('cpa', conv, true)}`);
  }
  // Annualized income method: payments follow cumulative income; the yearly total stays the safe-harbor amount.
  function seasonPanel(id) {
    const c = T.clients.find(x => x.id === id), first = c.owner.split(' ')[0], year = c.tgt * 4;
    let cum = 0; const plan = c.season.map(sh => { const prev = cum; cum += sh; return Math.round(year * cum) - Math.round(year * prev); });
    const due = ['Apr 15, 2027', 'Jun 15, 2027', 'Sep 15, 2027', 'Jan 15, 2028'];
    panel('Plan 2027 by Season', `<p class="sub" style="margin:0">Payments follow ${first}’s 2026 income pattern. The yearly total stays ${money(year)}, the safe harbor, so the plan is never short in total.</p>
      <div class="table-card table-card--fit">${dsTable([{ t: 'Payment' }, { t: 'Income by then', w: '112px', align: 'end' }, { t: 'Amount', w: '96px', align: 'end' }], plan.map((v, k) => [titleCell('', `Q${k + 1}`, due[k]), amountCell(pct(c.season.slice(0, k + 1).reduce((a, x) => a + x, 0))), amountCell(`<b>${money(v)}</b>`)]))}</div>
      <p class="sub" style="margin:0">Instead of ${money(c.tgt)} each quarter.</p>
      <div class="tg-banner tg-banner--warning"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-info"></i></div><div class="tg-banner__text"><span class="tg-banner__title">You confirm this at filing</span><span class="tg-banner__subtitle">The annualized method uses actual income for each period (Form 2210, Schedule AI). If 2027 doesn’t follow 2026, you adjust the next payment here.</span></div></div></div></div>
      <label class="tg-field"><span class="tg-field__label">Note for ${first}</span><textarea class="tg-textarea" id="ssNote" rows="2">Your income comes mostly June to December, so I’ve timed your 2027 payments to match. Same total for the year.</textarea></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Use this schedule', { variant: 'primary', size: 'md', attrs: 'data-ok' }), '<span class="ai-eyebrow"><i class="ph-fill ph-sparkle"></i>Relay estimate · You decide</span>');
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      c.seasonPlan = plan; const note = $('#ssNote').value.trim();
      if (!S.others[id]) S.others[id] = { unread: 0, msgs: [] };
      S.others[id].msgs.push({ from: 'cpa', text: `${note} April ${money(plan[0])}, June ${money(plan[1])}, September ${money(plan[2])}, January ${money(plan[3])}.`, at: 'Just now' });
      close(); render(); toast('success', '2027 schedule set', `${first} sees the four amounts and gets reminders for each.`);
    };
  }
  function liteTargetModal(id, pi) {
    const c0 = T.clients.find(x => x.id === id), c = pi != null && c0.partners ? { ...c0.partners[pi], entity: c0.entity, owner: c0.partners[pi].name, name: c0.name } : c0, first = c.owner.split(' ')[0];
    modal('Change Target', `<div class="review"><div class="review__row"><span>Client</span><span>${c.owner} · ${c.name}</span></div><div class="review__row"><span>Current target</span><span>${money(c.tgt)} a quarter</span></div><div class="review__row"><span>In Tax account</span><span>${money(c.bal)}</span></div></div>
      <label class="tg-field"><span class="tg-field__label">New quarterly target</span><span class="tg-input tg-input--md tg-input--has-leading" id="ltWrap"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="ltAmt" inputmode="decimal" placeholder="${(c.tgt - 1000).toLocaleString()}"></span><span id="ltErr" class="sub">${c.entity === 'Schedule C' ? 'Paying less than safe harbor can mean a small penalty. Say so in your note if it applies.' : ''}</span></label>
      <label class="tg-field"><span class="tg-field__label">Note for ${first}</span><textarea class="tg-textarea" id="ltNote" rows="2" placeholder="December is slow, so we lowered Q4. We’ll catch up in April."></textarea><span class="sub">${first} sees this with the new target.</span></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Save target', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      const v = Math.round(num($('#ltAmt').value));
      if (!v) { $('#ltWrap').classList.add('tg-input--error'); $('#ltErr').outerHTML = `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>Enter the new quarterly target</span>`; return; }
      if (pi != null && c0.partners) { c0.partners[pi].tgt = v; c0.tgt = c0.partners.reduce((a, x) => a + x.tgt, 0); const shp = c0.partners.reduce((a, x) => a + Math.max(0, x.tgt - x.bal), 0); c0.q4 = shp ? 'short' : 'covered'; c0.q4note = shp ? `Short ${money(shp)}` : 'Covered'; close(); render(); return toast('success', 'Target saved', `${first} now sees ${money(v)} a quarter.`); }
      c.tgt = v; c.target = 'You'; const sh = Math.max(0, v - c.bal); if (c.q4 !== 'paid') { c.q4 = sh ? 'short' : 'covered'; c.q4note = sh ? `Short ${money(sh)}` : 'Covered'; }
      const note = $('#ltNote').value.trim();
      if (note && S.others[id]) S.others[id].msgs.push({ from: 'cpa', text: `I set your quarterly target to ${money(v)}. ${note}`, at: 'Just now' });
      close(); render(); toast('success', 'Target saved', `${first} now sees ${money(v)} a quarter${sh ? `, ${money(sh)} short` : ', covered'}.`);
    };
  }
  function client() {
    if (!showOrtiz()) { location.hash = 'portal'; return ''; }
    const items = pkgItems(), t = target(), sh = short(), tab = location.hash.split('/')[2] || 'overview';
    if (tab === 'conversation') markRead('cpa', 'ortiz');
    const tabsHtml = tabs([{ id: 'overview', label: 'Overview', icon: 'squares-four', href: '#portal/ortiz' }, { id: 'documents', label: 'Documents', icon: 'files', href: '#portal/ortiz/documents', count: cpaReqs().length }, { id: 'conversation', label: 'Conversation', icon: 'chat-circle-text', href: '#portal/ortiz/conversation', count: tab === 'conversation' ? 0 : S.unread.cpa }], tab);
    const welcome = S.justAccepted ? `<div class="tg-banner tg-banner--success"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-handshake"></i></div><div class="tg-banner__text"><span class="tg-banner__title">You’re connected to ${O.business}</span><span class="tg-banner__subtitle">Start with the target. Relay set it from ${O.first}’s 2025 return.</span></div></div><div class="tg-banner__end"><button class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" aria-label="Dismiss" data-dismisswelcome><i class="ph ph-x"></i></button></div></div></div>` : '';
    const head = `<div class="tab-head">${header({ crumbs: [['Clients', '#portal'], [O.business]], title: O.business, sub: `${O.name} · Schedule C · ${O.entity} · ${O.state}`, actions: btn('Download a copy', { icon: 'download-simple', attrs: 'data-export="package (PDF + CSV)"' }) + btn('Request a document', { variant: 'primary', icon: 'file-arrow-up', attrs: 'data-reqdoc' }) })}${tabsHtml}</div>`;
    const nq = nextQ();
    const setAside = allPaid() ? kpi('Paid to the IRS in 2026', money(foundTotal()), badge('success', 'All 4 quarters paid', 'check'))
      : kpi(`In Tax account for ${nq ? fmt(nq.due) : 'next quarter'}`, money(S.taxBalance), t == null ? badge('warning', 'Target not set') : `${sh ? badge('warning', `Short ${money(sh)}`) : badge('success', 'Covered', 'check')}<span>of ${money(need())}${S.stateTarget ? ' with MA' : ''}</span>`);
    const targetTile = S.filing ? kpi('2027 quarterly target · from the return', money(next().q), `${btn('Change target', { size: 'xs', icon: 'pencil-simple', attrs: 'data-cpatarget' })}<span>Q1 due Apr 15</span>`) : kpi(`Quarterly target · ${S.cpaTarget ? 'set by you' : 'Relay safe harbor'}`, t == null ? 'Not set' : money(t), `${S.cpaCanChange ? btn(t == null ? 'Set target' : 'Change target', { size: 'xs', icon: 'pencil-simple', attrs: 'data-cpatarget' }) : `<span>${O.first} manages his own target</span>`}${S.stateTarget ? `<span>MA ${money(S.stateTarget)}</span>` : ''}`);
    const outlook = kpi('April outlook', `${kfmt(S.outlook?.low || 0)}–${kfmt(S.outlook?.high || 0)}`, `Profit up ${pct(S.outlook?.change || 0)} · ${O.first} saving ${pct(S.setAside)}`, true);
    const stateBadge = it => it.state === 'ready' ? badge('success', 'Ready', 'check') : it.state === 'you' ? badge('warning', `Waiting on ${O.first}`) : badge('secondary', 'In progress');
    const ordered = [...items.filter(i => i.state !== 'ready'), ...items.filter(i => i.state === 'ready')];
    const pkgCard = `<section class="tg-card tg-card--md table-card table-card--fit"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-folder-simple-user"></i>2026 package</h2><div class="row"><span class="sub">${pct(pkgPct())} ready</span><div class="mini-meter">${progress(pkgPct(), null, 'sm', 'Package progress')}</div></div></div>
      ${dsTable([{ t: 'Item' }, { t: 'Status', w: '152px' }], ordered.map(it => [titleCell(it.icon, it.label, it.note), badgeCell(stateBadge(it))]))}
      <div class="row table-card__foot">${btn('Sync to QuickBooks', { icon: 'arrows-clockwise', attrs: 'data-export="QuickBooks sync"' })}${btn('Open documents', { variant: 'tertiary', trail: 'arrow-right', href: '#portal/ortiz/documents' })}</div></section>`;
    const payCard = `<section class="tg-card tg-card--md table-card table-card--fit"><div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-bank"></i>2026 estimated payments</h2></div>
      ${dsTable([{ t: 'Quarter' }, { t: 'Status', w: '128px' }, { t: 'Amount', w: '104px', align: 'end' }], S.quarters.map(q => [titleCell('calendar-blank', q.q, `Due ${fmt(q.due, { month: 'short', day: 'numeric', year: 'numeric' })}`), badgeCell(q.paid ? badge('success', `Paid ${fmt(q.paid)}`, 'check') : badge(sh ? 'warning' : 'secondary', sh ? 'Short' : 'Covered')), amountCell(money(q.amount || t || 0))]))}
      <div class="review pay-summary"><div class="review__row"><span>Paid to the IRS</span><span>${money(foundTotal())}</span></div>${S.stateTarget ? `<div class="review__row"><span>Paid to Massachusetts</span><span>${money(S.quarters.filter(q => q.statePaid).length * S.stateTarget)}</span></div>` : ''}${nextQ() && need() ? `<div class="review__row"><span>Due ${fmt(nextQ().due)}</span><span><b>${money(need())}</b></span></div>` : `<div class="review__row"><span>Still due for 2026</span><span>${badge('success', 'Nothing', 'check')}</span></div>`}</div>
      <p class="sub table-card__foot">Matched to IRS USATAXPYMT${S.stateTarget ? ' and MA DOR' : ''} payments on ${O.first}’s Relay statements.</p></section>`;
    const ready = !S.filing && allPaid() && pkgPct() === 1;
    const fileBanner = S.filing ? `<div class="tg-banner tg-banner--success file-banner"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-signature"></i></div><div class="tg-banner__text"><span class="tg-banner__title">2026 return filed ${fmt(S.filing.filed)}</span><span class="tg-banner__subtitle">${O.first} sees ${S.filing.owed ? `${money(S.filing.owed)} due Apr 15` : `a ${money(S.filing.refund)} refund`} and a 2027 target of ${money(next().q)} a quarter.</span></div></div></div></div>`
      : ready ? `<div class="tg-banner tg-banner--info file-banner"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-check-circle"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Package complete. Ready to file.</span><span class="tg-banner__subtitle">Once you’ve filed, record the return here. ${O.first}’s balance due and 2027 target come from it.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn('Record filed return', { size: 'xs', icon: 'signature', attrs: 'data-filereturn' })}</div></div></div></div>` : '';
    const panel = tab === 'documents' ? documentsTab('cpa') : tab === 'conversation' ? threadCard('cpa', convos('cpa').find(c => c.id === 'ortiz'), true)
      : `${tab === 'overview' ? fileBanner : ''}<div class="kpis">${setAside}${targetTile}${outlook}</div><div class="grid-2">${pkgCard}${payCard}</div>`;
    return layout('', head, `${welcome}<div role="tabpanel" class="space-panel">${panel}</div>`);
  }

  /* ---------- overlays ---------- */
  const close = () => { layer.innerHTML = ''; layer.onclick = null; layer.oninput = null; layer.onchange = null; };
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
    const goal = ph === 'filing' ? S.filing.owed + next().q : need();
    modal('Move Money to Tax', `<div class="review">
        <div class="review__row"><span>From</span><span>Operating ••4410 · ${money(S.opBalance, true)}</span></div>
        <div class="review__row"><span>To</span><span>Tax ••2291</span></div>
        <div class="review__row"><span>Amount</span><span><b>${money(max, true)}</b></span></div>
        <div class="review__row"><span>Tax after</span><span>${money(after, true)}${after >= goal ? ', covers the payment' : `, ${money(goal - after)} short`}</span></div></div>
      ${S.entity === 'scorp' ? `<p class="sub" style="margin:0">Moving money into Tax counts as a shareholder distribution from ${O.business}. ${S.cpaStatus === 'linked' ? 'Maya' : 'Your CPA'} records it.</p>` : ''}${ph === 'inyear' && S.setAside < .22 && S.outlook ? `<label class="check"><input type="checkbox" id="raise"><span><b><i class="ph-fill ph-sparkle" style="color:var(--color-icon-magic)"></i> Also save 22% until Apr 15</b><small>So April’s bill isn’t a surprise. Change it any time.</small></span></label>` : ''}`,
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
        ${S.cpaStatus === 'linked' ? opt('season', 'My income comes in seasons', 'Maya can time payments to when you earn, with the same yearly total', 0) : ''}
      </div>
      <p class="disclaimer"><i class="ph ph-info"></i>Late-payment cost estimated at a 7% yearly rate. The IRS sets the rate each quarter.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Continue', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      const r = e.target.closest('input[name=opt]'); if (r) pick = r.value;
      if (e.target.closest('[data-ok]')) {
        pick = document.querySelector('input[name=opt]:checked')?.value || pick; close();
        if (pick === 'season') { S.msgDraft = { text: 'Most of my income comes at certain times of year. Could we time my payments to match (the annualized method)?', ctx: { icon: 'calendar-dots', label: 'Uneven income' } }; location.hash = 'tax/conversation'; return; }
        if (pick === 'maya') { S.msgDraft = { text: `I’m ${money(sh)} short for my ${fmt(q.due)} payment and Operating has ${money(S.opBalance)}. What would you suggest?`, ctx: { icon: 'bank', label: `Q4 payment · short ${money(sh)}` } }; location.hash = 'shared/maya/conversation'; return; }
        S.taxBalance += now; S.opBalance -= now; S.plan = { now, later: rest, by: pick === 'feb' ? feb : '2027-04-15', cost: pick === 'feb' ? c1 : c2 };
        render(); toast('success', 'Plan saved', `${money(now)} moved to Tax. We’ll remind you before ${fmt(S.plan.by)}.`);
      }
    };
  }
  function pay(kind) {
    const ph = phase(), filing = kind === 'filing', qq = nextQ();
    // two agencies, same due date: default to whichever is still unpaid
    if (kind === 'q' && qq?.paid && S.stateTarget && !qq.statePaid) kind = 'state';
    const st = kind === 'state';
    const amount = filing ? S.filing.owed + next().q : st ? S.stateTarget : S.plan ? S.taxBalance : target();
    const sh = filing ? Math.max(0, amount - S.taxBalance) : (S.plan ? 0 : Math.max(0, amount - S.taxBalance));
    const which = !filing && S.stateTarget ? `<div class="pick" role="radiogroup" aria-label="Which payment">
        <label class="check"><input type="radio" name="agency" value="q" ${!st ? 'checked' : ''} ${qq?.paid ? 'disabled' : ''}><span><b>IRS</b><small>${money(target())} · ${qq?.paid ? `paid ${fmt(qq.paid)}` : 'Form 1040-ES'}</small></span></label>
        <label class="check"><input type="radio" name="agency" value="state" ${st ? 'checked' : ''} ${qq?.statePaid ? 'disabled' : ''}><span><b>Massachusetts</b><small>${money(S.stateTarget)} · ${qq?.statePaid ? `paid ${fmt(qq.statePaid)}` : 'Form 1-ES'}</small></span></label></div>` : '';
    modal(filing ? 'Pay Your Apr 15 Payments' : `Pay ${qq.q} Estimated Tax`, `${which}<div class="review">
        ${filing ? `<div class="review__row"><span>2026 balance due · Form 1040</span><span>${money(S.filing.owed, true)}</span></div><div class="review__row"><span>Q1 2027 estimated tax · 1040-ES</span><span>${money(next().q, true)}</span></div>`
          : `<div class="review__row"><span>Amount</span><span><b>${money(amount, true)}</b></span></div>`}
        <div class="review__row"><span>Due</span><span>${fmtL(filing ? '2027-04-15' : nextQ().due)}</span></div>
        <div class="review__row"><span>Pay from</span><span>Tax ••2291 · ${money(S.taxBalance, true)}</span></div></div>
      ${sh ? `<div class="tg-banner tg-banner--warning"><div class="tg-banner__title-bar"><div class="tg-banner__heading"><div class="tg-banner__icon"><i class="ph ph-warning"></i></div><div class="tg-banner__text"><span class="tg-banner__title">Your Tax account is ${money(sh)} short</span><span class="tg-banner__subtitle">Move ${money(sh)} first so the payment doesn’t bounce.</span></div></div><div class="tg-banner__end"><div class="tg-banner__actions">${btn(`Move ${money(sh)}`, { size: 'xs', attrs: 'data-totopup' })}</div></div></div></div>` : ''}
      <ol class="steps-list">
        <li><span><b>${st ? 'Open MassTaxConnect' : 'Open IRS Direct Pay'}</b><span class="sub" style="display:block">${filing ? 'Make 2 payments: Balance Due (1040, 2026) and Estimated Tax (1040-ES, 2027).' : st ? 'Choose Make a payment, then Estimated payment (Form 1-ES), tax year 2026. No login needed.' : 'Choose Estimated Tax, Form 1040-ES, tax year 2026.'}</span></span></li>
        <li><span><b>Pay from your Tax account</b><span class="copy"><span>Routing number</span>${btn('Copy', { variant: 'tertiary', size: 'xs', attrs: 'data-copy' })}</span><span class="copy"><span>Account number ••2291</span>${btn('Copy', { variant: 'tertiary', size: 'xs', attrs: 'data-copy' })}</span></span></li>
        <li><span><b>Relay marks it paid</b><span class="sub" style="display:block">When the payment posts, we mark it paid${S.cpaStatus === 'linked' ? ' and Maya sees it' : ''}. Nothing to upload.</span></span></li>
      </ol>`,
      btn('I already paid', { variant: 'tertiary', size: 'md', attrs: 'data-markpaid' }) + (st ? btn('Open MassTaxConnect', { variant: 'primary', size: 'md', trail: 'arrow-up-right', href: 'https://mtc.dor.state.ma.us/mtc/_/', attrs: 'target="_blank" rel="noopener" data-opened' }) : btn('Open IRS Direct Pay', { variant: 'primary', size: 'md', trail: 'arrow-up-right', href: 'https://www.irs.gov/payments/direct-pay-with-bank-account', attrs: 'target="_blank" rel="noopener" data-opened' })));
    layer.onchange = e => { if (e.target.name === 'agency') pay(e.target.value); };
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
        const q = nextQ(); S.taxBalance = Math.max(0, S.taxBalance - amount);
        if (st) q.statePaid = S.today; else { q.paid = S.today; q.amount = amount; }
        const left = S.stateTarget && !(q.paid && q.statePaid) ? (st ? `IRS next: ${money(target())}.` : `Massachusetts next: ${money(S.stateTarget)}.`) : '';
        render(); toast('success', `${q.q} payment found`, `${money(amount)} to ${st ? 'Massachusetts' : 'the IRS'} from Tax ••2291. ${left}${S.plan ? ` We’ll remind you to pay ${money(S.plan.later)} before ${fmt(S.plan.by)}.` : ''}`);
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
    panel('Why This Number', `<div><div class="num-label">${S.taxYear} quarterly target · IRS</div><div class="num">${money(t)}</div><p class="sub">${cur ? `Set by ${C.name}, ${C.title}.` : `Safe harbor: ${rateFor(py()) > 1 ? '110' : '100'}% of your ${py()?.year} tax (${money(py()?.totalTax || 0)})${payrollAnnual() ? `, minus ${money(payrollAnnual())} withheld through payroll (the IRS treats withholding as paid evenly through the year)` : ''}, ÷ 4.`}${S.stateTarget ? ` Plus Massachusetts, because ${O.business} is in ${O.city}: ${money(S.stateTarget)} a quarter, set by ${S.stateSetBy === 'you' ? 'you' : C.first}.` : ''}</p></div>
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
        if (!/^\S+@\S+\.\S+$/.test(email)) { $('#clEmail').closest('.tg-input').classList.add('tg-input--error'); if (!$('#clErr')) $('#clEmail').closest('.tg-field').insertAdjacentHTML('beforeend', `<span class="field-error" id="clErr" role="alert"><i class="ph ph-warning-circle"></i>Enter the client’s email</span>`); return; }
        S.clientInvites.unshift({ email, name: name || email.split('@')[1] || email }); close(); render(); toast('success', 'Invite sent', `${email} gets a secure link. They’ll appear as pending until they accept.`);
      }
    };
  }
  function invite() {
    modal('Invite Your CPA', `<label class="tg-field"><span class="tg-field__label">CPA Email</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="invEmail" type="email" placeholder="name@firm.com" value="${C.email}"></span></label>
      <div class="review"><div class="review__row"><span>They can see</span><span>Tax page, package, transactions</span></div><div class="review__row"><span>They can change</span><span>Your quarterly target</span></div><div class="review__row"><span>They can’t</span><span>Move money</span></div></div>
      <p class="sub" style="margin:0">You can change or remove their access any time in Tax › Your CPA.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn('Send invite', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => { if (closing(e)) return close(); if (e.target.closest('[data-ok]')) { S.draft.email = $('#invEmail').value; S.cpaStatus = 'invited'; close(); render(); toast('success', 'Invite sent', `${S.draft.email} gets a secure link.`); } };
  }
  // Year-end: the CPA records the filed return; Relay derives the balance due and next year's safe-harbor target.
  function fileReturnPanel() {
    const paid = foundTotal();
    panel('Record Filed Return', `<div class="review"><div class="review__row"><span>Client</span><span>${O.name} · ${O.business}</span></div><div class="review__row"><span>Tax year</span><span>2026 · Form 1040</span></div><div class="review__row"><span>Estimated payments found</span><span>${money(paid)}</span></div></div>
      <div class="form">
        <label class="tg-field"><span class="tg-field__label">Filed on</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="frDate" type="date" value="${S.today}" max="${S.today}"></span></label>
        <label class="tg-field"><span class="tg-field__label">Total tax · Form 1040, line 24</span><span class="tg-input tg-input--md tg-input--has-leading" id="frTaxWrap"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="frTax" inputmode="decimal" placeholder="42,440"></span><span id="frTaxErr"></span></label>
        <label class="tg-field"><span class="tg-field__label">Adjusted gross income · line 11b</span><span class="tg-input tg-input--md tg-input--has-leading" id="frAgiWrap"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="frAgi" inputmode="decimal" placeholder="186,900"></span><span id="frAgiErr"></span></label>
      </div>
      <div class="result result--wait" id="frPreview" aria-live="polite"><span class="sub">Enter the two numbers to see what ${O.first} will owe and next year’s target.</span></div>
      <label class="tg-field"><span class="tg-field__label">Note for ${O.first} <span class="muted">(optional)</span></span><textarea class="tg-textarea" id="frNote" rows="2" placeholder="Filed today. Pay both on Apr 15."></textarea></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(`Send to ${O.first}`, { variant: 'primary', size: 'md', attrs: 'data-ok' }), '<p class="eyebrow">Close the year</p>');
    const calc = () => { const tax = num($('#frTax').value), agi = num($('#frAgi').value); if (!tax || !agi) return null; const rate = agi > 150000 ? 1.1 : 1; return { tax, agi, owed: Math.max(0, tax - paid), refund: Math.max(0, paid - tax), rate, q: Math.round(tax * rate / 4) }; };
    layer.oninput = () => { const c = calc(); $('#frPreview').className = c ? 'result' : 'result result--wait'; $('#frPreview').innerHTML = c
      ? `<span class="num-label" style="justify-content:center">${c.owed ? 'Balance due Apr 15' : 'Refund'}</span><span class="num">${money(c.owed || c.refund)}</span><span class="sub">${money(c.tax)} total tax − ${money(paid)} paid in estimates.</span><span class="sub"><b>2027 target: ${money(c.q)} a quarter</b> · ${Math.round(c.rate * 100)}% of ${money(c.tax)} ÷ 4${c.rate > 1 ? ', because AGI is over $150,000' : ''}. Q1 is also due Apr 15.</span>`
      : `<span class="sub">Enter the two numbers to see what ${O.first} will owe and next year’s target.</span>`; };
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      const c = calc(), err = (w, el, m) => { $(w).classList.add('tg-input--error'); const x = $(el); if (x) x.outerHTML = `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>${m}</span>`; };
      if (!num($('#frTax').value)) err('#frTaxWrap', '#frTaxErr', 'Enter the total tax from line 24');
      if (!num($('#frAgi').value)) err('#frAgiWrap', '#frAgiErr', 'Enter AGI from line 11b');
      if (!c) return;
      const filed = $('#frDate').value || S.today, note = $('#frNote').value.trim();
      S.filing = { filed, owed: c.owed, refund: c.refund, nextTax: c.tax, nextAgi: c.agi };
      S.history.unshift({ date: filed, who: `${C.name}, ${C.title}`, label: 'Safe harbor 2027', amount: c.q, note: `${Math.round(c.rate * 100)}% of your 2026 tax (${money(c.tax)}) ÷ 4, from the return Maya filed.` });
      S.notifications.unshift({ id: 'fr' + Date.now(), icon: 'signature', tone: 'info', title: `${C.first} filed your 2026 return`, body: `${c.owed ? `${money(c.owed)} is due Apr 15` : `Your refund is ${money(c.refund)}`}, plus your first 2027 payment. ${note}`, when: 'Today', href: '#tax' });
      close(); render(); toast('success', 'Return recorded', `${O.first} sees ${c.owed ? `${money(c.owed)} due` : `a ${money(c.refund)} refund`} and a 2027 target of ${money(c.q)}.`);
    };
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
        const v = num($('#cpaFed').value); if (!v) { $('#cpaFed').closest('.tg-input').classList.add('tg-input--error'); if (!$('#fedErr')) $('#cpaFed').closest('.tg-field').insertAdjacentHTML('beforeend', `<span class="field-error" id="fedErr" role="alert"><i class="ph ph-warning-circle"></i>Enter a federal target</span>`); return; }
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
  const openReqs = ownerReqs;
  function documentsTab(side) {
    const owner = side === 'owner';
    const items = pkgItems();
    // Requests: CPA → owner. Owner can upload or say they can't; the CPA accepts or asks for changes.
    const REQ = {
      open: owner ? ['warning', 'Needs you'] : ['warning', `Waiting on ${O.first}`],
      changes: owner ? ['warning', 'Changes requested'] : ['warning', 'Changes asked'],
      review: owner ? ['info', `Sent to ${C.first}`] : ['info', 'Ready to review'],
      cant: owner ? ['secondary', 'Can’t provide'] : ['warning', `${O.first} can’t provide`],
      done: ['success', 'Accepted'], closed: ['secondary', 'Closed'], cancelled: ['secondary', 'Cancelled'] };
    const reqSub = r => r.status === 'changes' ? `${C.first}: “${esc(r.change)}”` : r.status === 'cant' ? `${owner ? 'You' : O.first}: ${esc(r.reason)}${r.reasonNote ? ` · “${esc(r.reasonNote)}”` : ''}` : (r.status === 'review' || r.status === 'done') && r.answers?.length ? answerSummary(r) : (r.status === 'review' || r.status === 'done') && r.files.length ? `${r.files.map(esc).join(', ')}` : esc(r.note);
    const reqAct = r => owner
      ? (r.status === 'open' || r.status === 'changes' ? `<div class="row row--tight">${r.kind === 'answer' ? btn(r.status === 'changes' ? 'Answer again' : 'Answer', { size: 'xs', icon: 'pencil-simple-line', attrs: `data-answer-req="${r.id}"` }) : btn(r.status === 'changes' ? 'Upload again' : 'Upload', { size: 'xs', icon: 'upload-simple', attrs: `data-upload-req="${r.id}"` })}${btn('Can’t provide', { variant: 'tertiary', size: 'xs', attrs: `data-cant="${r.id}"` })}</div>` : textCell(`<span class="muted">${r.status === 'review' || r.status === 'cant' ? `Waiting on ${C.first}` : ''}</span>`))
      : btn(r.status === 'review' || r.status === 'cant' ? 'Review' : 'Manage', { variant: r.status === 'review' || r.status === 'cant' ? 'secondary' : 'tertiary', size: 'xs', attrs: `data-reqpanel="${r.id}"` });
    const reqList = S.requests.filter(r => !owner || r.status !== 'cancelled');
    const reqRows = reqList.map(r => [titleCell(r.kind === 'answer' ? 'pencil-simple-line' : 'file-arrow-up', esc(r.name), reqSub(r)), textCell(r.due ? fmt(r.due) : '—'), badgeCell(badge(...REQ[r.status])), reqAct(r)]);
    const reqCols = [{ t: 'Document' }, { t: 'Due', w: '96px', m: false }, { t: 'Status', w: '152px', m: false }, { t: '', w: owner ? '264px' : '112px' }];
    const stateBadge = it => it.state === 'ready' ? badge('success', 'Ready', 'check') : it.state === 'you' ? badge(owner ? 'primary' : 'warning', owner ? 'Needs you' : `Waiting on ${O.first}`) : badge('secondary', 'In progress');
    const pkgRows = items.map(it => [titleCell(it.icon, it.label, it.note), textCell(it.state === 'ready' ? 'Live' : it.id === 'stmt' ? 'After Dec 31' : 'Updating'), badgeCell(stateBadge(it)),
      it.state === 'ready' ? textCell(`<span class="muted">${owner ? (S.cpaStatus === 'linked' ? `Seen ${S.seen}` : '') : `Viewed ${S.seen}`}</span>`) : (owner && it.href ? btn('Finish', { variant: 'tertiary', size: 'xs', href: it.href }) : textCell(''))]);
    if (S.shared1099) pkgRows.splice(1, 0, [titleCell('identification-card', '1099 list, 2026', `${needs1099().length} contractors need a 1099-NEC`), textCell('Today'), badgeCell(badge('success', 'Shared', 'check')), textCell('')]);
    const upRows = S.uploads.map(u => [titleCell('file-text', esc(u.name), u.size), textCell(u.at), badgeCell(badge('secondary', owner ? 'By you' : `By ${O.first}`)), textCell('')]);
    const cols = [{ t: 'Document' }, { t: 'Updated', w: '120px' }, { t: 'Status', w: '136px' }, { t: '', w: '128px' }];
    const reqHead = `<div class="section-head"><h2 class="card-title"><i class="ph-duotone ph-file-arrow-up"></i>${owner ? `Requested by ${C.first}` : `Your requests to ${O.first}`}</h2></div>`;
    const linked = S.cpaStatus === 'linked';
    return `<p class="disclaimer doc-intro"><i class="ph ph-eye"></i>${owner ? (linked ? `${C.first} sees everything here as it updates. Nothing to download or email.` : 'Your tax documents, built and kept up to date by Relay.') : `Everything ${O.first} adds, plus what Relay builds, updates here live.`}</p>
      ${reqList.length ? `<section class="tg-card tg-card--md table-card table-card--fit">${reqHead}${dsTable(reqCols, reqRows)}</section>`
        : (owner ? '' : `<section class="tg-card tg-card--md table-card">${reqHead}<p class="sub">Ask ${O.first} for anything Relay can’t build. It shows up on their side with an Upload button and a due date.</p></section>`)}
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
    let picked = [];
    modal(r ? `Send to ${C.first}` : 'Add Files', `${r ? `<div class="review"><div class="review__row"><span>${C.first} asked for</span><span>${esc(r.name)}</span></div>${r.due ? `<div class="review__row"><span>Due</span><span>${fmt(r.due, { weekday: 'short', month: 'short', day: 'numeric' })}</span></div>` : ''}</div><p class="sub" style="margin:0">${r.status === 'changes' ? `${C.first} asked for changes: “${esc(r.change)}”` : esc(r.note)}</p>` : `<p class="sub" style="margin:0">${C.first} sees anything you add here. No need to email it.</p>`}
      <label class="dropzone" for="fileIn"><i class="ph-duotone ph-upload-simple"></i><b id="fileName">Choose files</b><small>PDF, image or spreadsheet. Add as many as you need.</small><input type="file" id="fileIn" class="sr-only" multiple></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + `<button type="button" class="tg-button tg-button--primary tg-button--md" data-ok disabled><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__label">${r ? `Send to ${C.first}` : 'Add to Documents'}</span></span></span></button>`);
    const inp = $('#fileIn');
    inp.addEventListener('change', () => { picked = [...inp.files]; $('#fileName').textContent = picked.length ? (picked.length === 1 ? picked[0].name : `${picked.length} files`) : 'Choose files'; $('#layer [data-ok]').disabled = !picked.length; });
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]') && picked.length) {
        const size = f => f.size > 1e6 ? `${(f.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1e3))} KB`;
        picked.forEach(f => S.uploads.unshift({ name: f.name, at: 'Today', size: size(f) }));
        const what = picked.length === 1 ? picked[0].name : `${picked.length} files`;
        if (r) { r.status = 'review'; r.files = picked.map(f => f.name); r.log.push(['Today', `${O.first} added ${picked.length} file${picked.length > 1 ? 's' : ''}`]); S.read.add('r1n'); }
        close(); render(); toast('success', r ? `Sent to ${C.first}` : 'Added to Documents', r ? `She’ll accept it or ask for changes. You’ll get a notification either way.` : `${C.first} can see ${esc(what)} now.`);
      }
    };
  }
  // Owner can't fulfil a request: say why, or ask a question (opens Conversation with the request attached).
  function cantModal(reqId) {
    const r = S.requests.find(x => x.id === reqId);
    const opt = (v, title, small, on) => `<label class="check"><input type="radio" name="cant" value="${v}" ${on ? 'checked' : ''}><span><b>${title}</b><small>${small}</small></span></label>`;
    modal('Can’t Provide This?', `<div class="review"><div class="review__row"><span>${C.first} asked for</span><span>${esc(r.name)}</span></div></div>
      <div class="pick pick--stack">${opt('none', 'I don’t have it', `${C.first} will tell you if there’s another way`, true)}${opt('na', 'It doesn’t apply to me', 'For example, you don’t use a car for work')}${opt('ask', 'I have a question first', `Opens your conversation with ${C.first}`)}</div>
      <label class="tg-field"><span class="tg-field__label">Note for ${C.first} <span class="muted">(optional)</span></span><textarea class="tg-textarea" id="cantNote" rows="2" placeholder="Anything that helps"></textarea></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(`Send to ${C.first}`, { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-ok]')) {
        const v = layer.querySelector('input[name=cant]:checked').value, note = $('#cantNote').value.trim();
        if (v === 'ask') { S.msgDraft = { text: note, ctx: { icon: 'file-arrow-up', label: r.name } }; close(); location.hash = 'tax/conversation'; return; }
        r.status = 'cant'; r.reason = v === 'none' ? 'Doesn’t have it' : 'Doesn’t apply'; r.reasonNote = note; r.log.push(['Today', `${O.first}: ${r.reason.toLowerCase()}`]);
        close(); render(); toast('success', `${C.first} will see your answer`, 'She can close the request or suggest another way.');
      }
    };
  }
  // CPA: new request, edit, or bulk request to selected clients. Recipient is always named.
  // Requests are answered by uploading a file or by filling in a few fields (kind: file · answer).
  const SQFT = [{ label: 'Office', type: 'number', unit: 'sq ft' }, { label: 'Whole home', type: 'number', unit: 'sq ft' }];
  const DOC_TYPES = [
    ['Vehicle mileage log', 'Business miles for 2026, with the date and reason for each trip.', 'file'],
    ['Home office measurements', 'Square footage of your office and of the whole home.', 'answer', SQFT],
    ['Form 1098 (mortgage interest)', 'From your lender. It usually arrives in January.', 'file'],
    ['Receipts for equipment purchases', 'For the purchases flagged in your package.', 'file'],
    ['Health insurance premiums', 'What you paid for your own health coverage in 2026.', 'answer', [{ label: 'Premiums paid in 2026', type: 'money' }, { label: 'Insurance company', type: 'text' }]],
    ['Retirement contributions', 'SEP-IRA or Solo 401(k) contributions for 2026.', 'answer', [{ label: 'SEP-IRA', type: 'money' }, { label: 'Solo 401(k)', type: 'money' }]],
    ['Schedule K-1', 'From any partnership or S-corp you own part of.', 'file']];
  const FIELD_TYPES = [['number', 'Number'], ['money', 'Amount ($)'], ['text', 'Text'], ['date', 'Date']];
  const shareOf = r => r.derive === 'share' && r.answers?.length === 2 ? num(r.answers[0].raw) / num(r.answers[1].raw) : null;
  const answerSummary = r => r.answers.map(a => `${esc(a.label)}: ${esc(a.shown)}`).join(' · ') + (shareOf(r) ? ` · ${(shareOf(r) * 100).toFixed(1)}% of the home` : '');
  function requestModal(opt = {}) {
    const ed = opt.edit ? S.requests.find(x => x.id === opt.edit) : null, n = opt.bulk || 0;
    const known = ed ? DOC_TYPES.find(d => d[0] === ed.name) : DOC_TYPES[0];
    const to = n ? `${n} selected client${n > 1 ? 's' : ''}` : `${O.name} · ${O.business}`;
    let kind = ed ? (ed.kind || 'file') : known[2], fields = JSON.parse(JSON.stringify(ed?.fields?.length ? ed.fields : known?.[3] || [{ label: '', type: 'text' }]));
    const who = n ? 'clients' : O.first;
    const fieldRow = (f, i) => `<div class="field-def">
        <span class="tg-input tg-input--md field-def__label"><input class="tg-input__control" data-flabel="${i}" value="${esc(f.label)}" placeholder="Field name" aria-label="Field ${i + 1} name"></span>
        <span class="tg-input tg-input--md tg-input--has-trailing field-def__type"><select class="tg-input__control select-bare" data-ftype="${i}" aria-label="Field ${i + 1} type">${FIELD_TYPES.map(([v, l]) => `<option value="${v}" ${f.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select><i class="ph ph-caret-down tg-input__trailing"></i></span>
        ${f.type === 'number' ? `<span class="tg-input tg-input--md field-def__unit"><input class="tg-input__control" data-funit="${i}" value="${esc(f.unit || '')}" placeholder="Unit" aria-label="Field ${i + 1} unit"></span>` : ''}
        <button type="button" class="tg-icon-button tg-icon-button--tertiary tg-icon-button--sm" aria-label="Remove field ${i + 1}" data-fdel="${i}" ${fields.length === 1 ? 'disabled' : ''}><i class="ph ph-x"></i></button></div>`;
    const drawFields = () => { $('#fieldList').innerHTML = fields.map(fieldRow).join(''); $('#fieldAdd').hidden = fields.length >= 4; };
    const drawKind = () => { layer.querySelectorAll('input[name=rkind]').forEach(x => { x.checked = x.value === kind; }); $('#fieldsBox').hidden = kind !== 'answer'; $('#reqHelp').textContent = `${n ? 'They get' : `${O.first} gets`} a notification, ${kind === 'answer' ? 'a short form to fill in' : 'an Upload button'} and a reminder 3 days before.`; };
    modal(ed ? 'Edit Request' : 'New Request', `<div class="review"><div class="review__row"><span>To</span><span>${to}</span></div></div>
      <label class="tg-field"><span class="tg-field__label">What you need</span><span class="tg-input tg-input--md tg-input--has-trailing"><select class="tg-input__control select-bare" id="reqType" role="combobox">${DOC_TYPES.map(d => `<option ${known && known[0] === d[0] ? 'selected' : ''}>${d[0]}</option>`).join('')}<option value="other" ${ed && !known ? 'selected' : ''}>Something else…</option></select><i class="ph ph-caret-down tg-input__trailing"></i></span></label>
      <label class="tg-field" id="reqOther" ${ed && !known ? '' : 'hidden'}><span class="tg-field__label">Name it</span><span class="tg-input tg-input--md" id="reqNameWrap"><input class="tg-input__control" id="reqName" value="${ed && !known ? esc(ed.name) : ''}" placeholder="Childcare costs"></span><span id="reqNameErr"></span></label>
      <fieldset class="tg-field" style="border:0;padding:0;margin:0"><legend class="tg-field__label">How should ${who} respond?</legend>
        <div class="pick"><label class="check"><input type="radio" name="rkind" value="file"><span><b>Upload a file</b><small>Statements, forms, receipts</small></span></label><label class="check"><input type="radio" name="rkind" value="answer"><span><b>Fill in a few fields</b><small>Numbers or short answers, no file</small></span></label></div></fieldset>
      <div class="tg-field" id="fieldsBox"><span class="tg-field__label">Fields ${who} fills in</span><div class="field-defs" id="fieldList"></div><div>${btn('Add a field', { variant: 'tertiary', size: 'xs', icon: 'plus', attrs: 'data-fadd id="fieldAdd"' })}</div><span id="fieldsErr"></span></div>
      <label class="tg-field"><span class="tg-field__label">Note for ${who}</span><textarea class="tg-textarea" id="reqNote" rows="2">${esc(ed ? ed.note : known[1])}</textarea></label>
      <label class="tg-field"><span class="tg-field__label">Due</span><span class="tg-input tg-input--md"><input class="tg-input__control" id="reqDue" type="date" value="${ed?.due || addDays(S.today, 14)}" min="${S.today}"></span><span class="sub" id="reqHelp"></span></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(ed ? 'Save changes' : n ? `Send to ${n} client${n > 1 ? 's' : ''}` : 'Send request', { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    drawFields(); drawKind();
    let touched = !!ed;
    layer.oninput = e => {
      const t = e.target;
      if (t.id === 'reqNote') touched = true;
      if (t.id === 'reqType') { const d = DOC_TYPES.find(x => x[0] === t.value); $('#reqOther').hidden = t.value !== 'other'; if (!touched) $('#reqNote').value = d ? d[1] : ''; kind = d ? d[2] : 'file'; fields = JSON.parse(JSON.stringify(d?.[3] || [{ label: '', type: 'text' }])); drawFields(); drawKind(); }
      if (t.name === 'rkind') { kind = t.value; drawKind(); }
      if (t.dataset.flabel) fields[+t.dataset.flabel].label = t.value;
      if (t.dataset.funit) fields[+t.dataset.funit].unit = t.value;
      if (t.dataset.ftype) { fields[+t.dataset.ftype].type = t.value; drawFields(); }
    };
    layer.onclick = e => {
      if (closing(e)) return close();
      if (e.target.closest('[data-fadd]')) { fields.push({ label: '', type: 'text' }); drawFields(); layer.querySelector(`[data-flabel="${fields.length - 1}"]`)?.focus(); return; }
      const fd = e.target.closest('[data-fdel]'); if (fd) { fields.splice(+fd.dataset.fdel, 1); drawFields(); return; }
      if (!e.target.closest('[data-ok]')) return;
      const type = $('#reqType').value, name = type === 'other' ? $('#reqName').value.trim() : type;
      if (!name) { $('#reqNameWrap').classList.add('tg-input--error'); $('#reqNameErr').outerHTML = `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>Name what you need</span>`; return; }
      const defs = fields.filter(f => f.label.trim()).map(f => ({ label: f.label.trim(), type: f.type, unit: f.type === 'number' ? (f.unit || '').trim() : '' }));
      if (kind === 'answer' && !defs.length) { const x = $('#fieldsErr'); if (x) x.outerHTML = `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>Name at least one field</span>`; return; }
      const note = $('#reqNote').value.trim() || 'Requested for your 2026 return.', due = $('#reqDue').value || null;
      const shape = { kind, fields: kind === 'answer' ? defs : [], derive: kind === 'answer' && name === 'Home office measurements' && defs.length === 2 && defs.every(f => f.type === 'number') ? 'share' : null };
      if (ed) { if (ed.kind !== kind) ed.answers = []; Object.assign(ed, { name, note, due }, shape); ed.log.push(['Today', `${C.first} edited the request`]); close(); render(); return toast('success', 'Request updated', `${O.first} sees the change.`); }
      const dupe = S.requests.find(r => r.name === name && !['done', 'closed', 'cancelled'].includes(r.status));
      const toOrtiz = (!n || S.selected.has('ortiz')) && !dupe, skipped = n && S.selected.has('ortiz') && dupe;
      if (!n && dupe) { $('#reqType').closest('.tg-input').classList.add('tg-input--error'); $('#reqType').closest('.tg-field').insertAdjacentHTML('beforeend', `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>${O.first} already has an open request for this</span>`); return; }
      if (toOrtiz) {
        S.requests.push({ id: 'r' + Date.now(), name, note, at: 'Today', due, status: 'open', files: [], answers: [], ...shape, log: [['Today', `${C.first} asked`]] });
        S.notifications.unshift({ id: 'rq' + Date.now(), icon: kind === 'answer' ? 'pencil-simple-line' : 'file-arrow-up', tone: 'warning', title: kind === 'answer' ? `${C.first} has a quick question` : `${C.first} requested a document`, body: `${name}${due ? ` · due ${fmt(due)}` : ''}`, when: 'Today', href: '#tax/documents' });
      }
      if (n) S.selected.clear();
      const how = kind === 'answer' ? 'a short form to fill in' : 'an Upload button';
      close(); render(); toast('success', n ? `Requested from ${n} client${n > 1 ? 's' : ''}` : 'Request sent', n ? (skipped ? `${O.business} already had this open, so it wasn’t sent twice.` : `Each one sees it in Relay with ${how}.`) : `${O.first} sees it in Tax · Documents with ${how}.`);
    };
  }
  // Owner answers a field-based request. No file needed.
  function answerModal(reqId) {
    const r = S.requests.find(x => x.id === reqId), prev = l => r.answers?.find(a => a.label === l)?.raw ?? '';
    const control = (f, i) => f.type === 'money' ? `<span class="tg-input tg-input--md tg-input--has-leading" id="ans${i}w"><span class="tg-input__leading">$</span><input class="tg-input__control tnum" id="ans${i}" inputmode="decimal" value="${esc(prev(f.label))}"></span>`
      : f.type === 'number' ? `<span class="tg-input tg-input--md ${f.unit ? 'tg-input--has-trailing' : ''}" id="ans${i}w"><input class="tg-input__control tnum" id="ans${i}" inputmode="decimal" value="${esc(prev(f.label))}">${f.unit ? `<span class="tg-input__trailing input-unit">${esc(f.unit)}</span>` : ''}</span>`
      : f.type === 'date' ? `<span class="tg-input tg-input--md" id="ans${i}w"><input class="tg-input__control" id="ans${i}" type="date" value="${esc(prev(f.label))}"></span>`
      : `<span class="tg-input tg-input--md" id="ans${i}w"><input class="tg-input__control" id="ans${i}" value="${esc(prev(f.label))}"></span>`;
    modal(`Answer ${C.first}`, `<div class="review"><div class="review__row"><span>${C.first} asked for</span><span>${esc(r.name)}</span></div>${r.due ? `<div class="review__row"><span>Due</span><span>${fmt(r.due, { weekday: 'short', month: 'short', day: 'numeric' })}</span></div>` : ''}</div>
      <p class="sub" style="margin:0">${r.status === 'changes' ? `${C.first} asked for changes: “${esc(r.change)}”` : esc(r.note)}</p>
      ${r.fields.map((f, i) => `<label class="tg-field"><span class="tg-field__label">${esc(f.label)}</span>${control(f, i)}<span id="ans${i}e"></span></label>`).join('')}
      ${r.derive === 'share' ? `<div class="result" id="ansShare" aria-live="polite" hidden></div>` : ''}
      <p class="sub" style="margin:0">${C.first} sees your answers as soon as you send them.</p>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(`Send to ${C.first}`, { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    const share = () => { if (r.derive !== 'share') return; const a = num($('#ans0').value), b = num($('#ans1').value), box = $('#ansShare'); box.hidden = !(a && b && a <= b); if (!box.hidden) box.innerHTML = `<span class="num-label" style="justify-content:center">Your office is</span><span class="num">${(a / b * 100).toFixed(1)}%</span><span class="sub">of your home. ${C.first} uses this for the home office deduction.</span>`; };
    share(); layer.oninput = e => { const m = e.target.id?.match(/^ans(\d+)$/); if (m) { $(`#ans${m[1]}w`).classList.remove('tg-input--error'); const x = $(`#ans${m[1]}e`); if (x && x.tagName === 'SPAN' && x.classList.contains('field-error')) x.outerHTML = `<span id="ans${m[1]}e"></span>`; } share(); };
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      let bad = false;
      const err = (i, m) => { bad = true; $(`#ans${i}w`).classList.add('tg-input--error'); const x = $(`#ans${i}e`); if (x) x.outerHTML = `<span class="field-error" id="ans${i}e" role="alert"><i class="ph ph-warning-circle"></i>${m}</span>`; };
      const vals = r.fields.map((f, i) => { const v = $(`#ans${i}`).value.trim(); if (!v || ((f.type === 'number' || f.type === 'money') && !num(v))) err(i, `Enter ${f.type === 'money' ? 'an amount' : f.type === 'date' ? 'a date' : f.type === 'number' ? 'a number' : 'an answer'}`); return v; });
      if (!bad && r.derive === 'share' && num(vals[0]) > num(vals[1])) err(0, 'Your office can’t be bigger than your home');
      if (bad) return;
      r.answers = r.fields.map((f, i) => ({ label: f.label, raw: vals[i], shown: f.type === 'money' ? money(num(vals[i])) : f.type === 'number' ? `${num(vals[i]).toLocaleString()}${f.unit ? ` ${f.unit}` : ''}` : f.type === 'date' ? fmt(vals[i], { month: 'short', day: 'numeric', year: 'numeric' }) : vals[i] }));
      r.status = 'review'; r.files = []; r.log.push(['Today', `${O.first} answered`]); S.read.add('r1n');
      close(); render(); toast('success', `Sent to ${C.first}`, 'She’ll accept it or ask for changes.');
    };
  }
  // CPA: everything about one request in a side panel. Review uploads, remind, edit, cancel.
  function reqPanel(id) {
    const r = S.requests.find(x => x.id === id), remindedToday = r.reminded === S.today;
    const answers = r.answers?.length ? `<h3 class="card-title">${r.status === 'review' ? 'To review' : 'Answers'}</h3><div class="review">${r.answers.map(a => `<div class="review__row"><span>${esc(a.label)}</span><span>${esc(a.shown)}</span></div>`).join('')}${shareOf(r) ? `<div class="review__row"><span>Office share of home</span><span><b>${(shareOf(r) * 100).toFixed(1)}%</b></span></div>` : ''}</div>` : '';
    const files = r.files.length ? `<h3 class="card-title">${r.status === 'review' ? 'To review' : 'Files'}</h3><div class="list">${r.files.map(f => `<div class="li li--file tg-card tg-card--xs tg-card--secondary"><span class="li__icon"><i class="ph ph-file-text"></i></span><span><b>${esc(f)}</b><small>Added by ${O.first}</small></span>${btn('Open', { variant: 'tertiary', size: 'xs', attrs: `data-export="${esc(f)}"` })}</div>`).join('')}</div>` : '';
    const st = { open: `Waiting on ${O.first}`, changes: `Changes asked · waiting on ${O.first}`, review: 'Ready to review', cant: `${O.first} can’t provide: ${r.reason}`, done: 'Accepted', closed: 'Closed', cancelled: 'Cancelled' }[r.status];
    const foot = r.status === 'review' ? btn('Ask for changes', { size: 'md', attrs: 'data-rq="changes"' }) + btn('Accept', { variant: 'primary', size: 'md', icon: 'check', attrs: 'data-rq="accept"' })
      : r.status === 'cant' ? btn('Ask again', { size: 'md', attrs: 'data-rq="again"' }) + btn('Close request', { variant: 'primary', size: 'md', attrs: 'data-rq="close"' })
      : r.status === 'open' || r.status === 'changes' ? btn('Cancel request', { variant: 'tertiary', size: 'md', attrs: 'data-rq="cancel"' }) + btn('Edit', { size: 'md', attrs: 'data-rq="edit"' }) + (remindedToday ? btn('Reminded today', { size: 'md', attrs: 'disabled' }) : btn(`Remind ${O.first}`, { variant: 'primary', size: 'md', icon: 'bell', attrs: 'data-rq="remind"' }))
      : btn('Close', { size: 'md', attrs: 'data-close' });
    panel(esc(r.name), `<div class="review">
        <div class="review__row"><span>To</span><span>${O.name}</span></div>
        <div class="review__row"><span>Response</span><span>${r.kind === 'answer' ? `${r.fields.length} field${r.fields.length > 1 ? 's' : ''}: ${r.fields.map(f => esc(f.label)).join(', ')}` : 'File upload'}</span></div>
        <div class="review__row"><span>Asked</span><span>${r.at}</span></div>
        <div class="review__row"><span>Due</span><span>${r.due ? fmt(r.due, { weekday: 'short', month: 'short', day: 'numeric' }) : '—'}</span></div>
        <div class="review__row"><span>Status</span><span>${st}</span></div></div>
      <p class="sub" style="margin:0">${esc(r.note)}</p>
      ${r.status === 'cant' && r.reasonNote ? `<p class="sub" style="margin:0">${O.first}: “${esc(r.reasonNote)}”</p>` : ''}
      ${answers}${files}
      <h3 class="card-title">History</h3><div class="hist">${[...r.log].reverse().map(l => `<div class="hist__item"><b>${esc(l[1])}</b><small>${esc(l[0])}</small></div>`).join('')}</div>`, foot, '<p class="eyebrow">Document request</p>');
    layer.onclick = e => {
      if (closing(e)) return close();
      const a = e.target.closest('[data-rq]')?.dataset.rq; if (!a) return;
      if (a === 'accept') { r.status = 'done'; r.log.push(['Today', `${C.first} accepted it`]); close(); render(); return toast('success', 'Accepted', `${O.first} is told it’s done.`); }
      if (a === 'close') { r.status = 'closed'; r.log.push(['Today', `${C.first} closed the request`]); close(); render(); return toast('success', 'Request closed', ''); }
      if (a === 'cancel') { r.status = 'cancelled'; r.log.push(['Today', `${C.first} cancelled it`]); close(); render(); return toast('success', 'Request cancelled', `It’s gone from ${O.first}’s to-dos.`); }
      if (a === 'remind') { r.reminded = S.today; r.log.push(['Today', `${C.first} sent a reminder`]); render(true); reqPanel(id); return toast('success', `Reminded ${O.first}`, 'A notification with the Upload button. You can remind again tomorrow.'); }
      if (a === 'edit') return requestModal({ edit: id });
      if (a === 'changes' || a === 'again') return changesModal(id, a);
    };
  }
  function changesModal(id, mode) {
    const r = S.requests.find(x => x.id === id);
    modal(mode === 'again' ? 'Ask Again' : 'Ask for Changes', `<div class="review"><div class="review__row"><span>To</span><span>${O.name}</span></div><div class="review__row"><span>Request</span><span>${esc(r.name)}</span></div></div>
      <label class="tg-field"><span class="tg-field__label">What should ${O.first} change?</span><textarea class="tg-textarea" id="chgNote" rows="3" placeholder="${mode === 'again' ? 'A bank statement showing the payments works too.' : 'This is the 2025 log. I need 2026.'}"></textarea><span id="chgErr" class="sub">${O.first} sees this note with an Upload button.</span></label>`,
      btn('Cancel', { size: 'md', attrs: 'data-close' }) + btn(`Send to ${O.first}`, { variant: 'primary', size: 'md', attrs: 'data-ok' }));
    layer.onclick = e => {
      if (closing(e)) return close();
      if (!e.target.closest('[data-ok]')) return;
      const note = $('#chgNote').value.trim();
      if (!note) { $('#chgNote').classList.add('tg-textarea--error'); $('#chgErr').outerHTML = `<span class="field-error" role="alert"><i class="ph ph-warning-circle"></i>Tell ${O.first} what to change</span>`; return; }
      r.status = 'changes'; r.change = note; r.files = []; r.log.push(['Today', `${C.first} asked for changes`]);
      S.notifications.unshift({ id: 'rc' + Date.now(), icon: 'file-arrow-up', tone: 'warning', title: `${C.first} asked for changes`, body: `${r.name}: ${note}`, when: 'Today', href: '#tax/documents' });
      close(); render(); toast('success', `Sent to ${O.first}`, 'The request reopens on their side with your note.');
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
        ${embedded ? '' : `<div class="chat-head">${cur.av}<span class="chat-head__text"><b>${cur.name}</b><small>${cur.pending ? `${cur.sub} · intro requested` : side === 'owner' ? `${C.firm} · usually replies within 1 business day` : `${cur.sub} · ${cur.id === 'ortiz' ? 'Schedule C' : 'client'}`}</small></span><span class="spacer"></span>${cur.pending ? btn('Back to firms', { variant: 'tertiary', href: '#tax/find' }) : side === 'owner' ? btn('Open documents', { variant: 'tertiary', href: '#tax/documents' }) : cur.id === 'ortiz' ? btn('Open documents', { variant: 'tertiary', href: '#portal/ortiz/documents' }) : btn('Open client', { variant: 'tertiary', href: `#portal/${cur.id}` })}</div>
        <div class="tg-divider tg-divider--bleed" role="separator"><span class="tg-divider__line"></span></div>`}
        <div class="chat-thread" id="chatThread" aria-live="polite">${cur.pending ? turns + `<p class="sub" style="text-align:center;margin:0">Waiting for a reply. ${cur.sub.split(',')[0].split(' ')[0]} usually replies ${cur.pending.replace('Replies ', '')}.</p>` : ''}${cur.pending ? '' : (turns || `<div class="empty"><i class="ph-duotone ph-chat-circle-text"></i><b>No messages yet</b><span class="sub">Start the conversation.</span></div>`)}</div>
        ${side === 'owner' && cur.id === 'maya' && S.cpaRemoved ? `<p class="sub chat-closed"><i class="ph ph-lock-simple"></i>${C.first} no longer has access. This conversation is kept for your records.</p>` : `<div class="composer" data-convo="${cur.id}" data-side="${side}">
          <label class="sr-only" for="msgBox">Message ${esc(cur.name)}</label>
          <textarea id="msgBox" rows="1" placeholder="Message ${esc(cur.name.split(',')[0])}">${d ? esc(d.text) : ''}</textarea>
          <div class="composer__row">${d && d.ctx ? `<div role="group" class="tg-token tg-token--md tg-token--removable"><div class="tg-token__label"><i class="tg-token__icon ph-duotone ph-${d.ctx.icon}"></i>${esc(d.ctx.label)}</div><button class="tg-token__remove" aria-label="Remove ${esc(d.ctx.label)}" data-dropctx><i class="ph-bold ph-x"></i></button></div>` : ''}<span class="spacer"></span>
            <button class="tg-icon-button tg-icon-button--primary tg-icon-button--sm" aria-label="Send message" data-send ${d && d.text ? '' : 'disabled'}><i class="ph ph-paper-plane-right"></i></button></div>
        </div>
        <p class="sub" style="margin-top:var(--space-100)">Enter to send · Shift+Enter for a new line</p>`}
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
    el.className = `tg-toast ${variant === 'neutral' ? '' : `tg-toast--${variant}`}`;
    el.innerHTML = `<div class="tg-toast__content"><div class="tg-toast__lead"><i class="ph ph-${variant === 'warning' ? 'warning' : variant === 'neutral' ? 'chat-circle-dots' : 'check-circle'} tg-toast__icon"></i><div class="tg-toast__text"><div class="tg-toast__title">${title}</div>${desc ? `<div class="tg-toast__description">${desc}</div>` : ''}</div></div></div>`;
    $('#toasts').append(el); setTimeout(() => el.remove(), 4200);
  }

  /* ---------- setup actions ---------- */
  function readSetup() {
    const d = S.draft;
    if ($('#pyTax')) d.tax = $('#pyTax').value;
    const a = document.querySelector('input[name=agi]:checked'); if (a) d.agiHigh = a.value === 'yes';
    const f = document.querySelector('input[name=full]:checked'); if (f) d.full = f.value === 'yes';
    const en = document.querySelector('input[name=entity]:checked'); if (en) d.entity = en.value;
    if ($('#withheld')) d.withheld = $('#withheld').value;
    if ($('#pshare')) d.share = $('#pshare').value;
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
    S.entity = d.entity;
    if (d.entity === 'scorp') S.payroll = { provider: d.payrollFrom || 'entered by you', annual: num(d.withheld) };
    if (d.entity === 'partner') S.partnerInfo = { share: (num(d.share) || 60) / 100, others: [] };
    if (d.full) { S.priorYear = { year: 2025, totalTax: num(d.tax), agi: d.agiHigh ? 160000 : 138400 }; S.firstYear = false; S.history = [{ date: S.today, who: 'Relay', label: 'Safe harbor', amount: relayTarget(), note: `${d.agiHigh ? '110' : '100'}% of your 2025 tax (${money(num(d.tax))})${payrollAnnual() ? `, minus ${money(payrollAnnual())} withheld through payroll,` : ''} ÷ 4` }]; }
    else { S.priorYear = null; S.firstYear = true; }
    if (d.cpaMode === 'invite') S.cpaStatus = 'invited';
    S.notifications = target() != null && short() ? [{ id: 's1', icon: 'warning', tone: 'warning', title: `You’re ${money(short())} short for Jan 15`, body: 'Move money to Tax to stay covered.', when: 'Today', href: '#tax' }] : [];
    location.hash = d.cpaMode === 'find' ? 'tax/find' : 'tax';
    toast('success', target() != null ? `Target set: ${money(relayTarget())} a quarter` : 'Setup done', target() != null ? 'Reminders are on.' : 'We’ll let you know when your CPA sets your target.');
  }

  /* ---------- router ---------- */
  const ROUTES = { accounts, 'tax/documents': taxDocuments, 'tax/conversation': taxConversation, 'portal/messages': () => messages('cpa'), tax: home, 'tax/setup': setup, 'tax/books': books, 'tax/1099': ten99, 'tax/package': pkg, 'tax/find': find, portal, 'portal/ortiz': client, 'portal/client': clientLite, contacts, 'tax/cpa': cpaPage };
  const route = () => { const r = location.hash.slice(1); if (r.startsWith('portal/messages')) return 'portal/messages'; if (r.startsWith('portal/ortiz')) return 'portal/ortiz'; if (/^portal\/[a-z]+$/.test(r) && T.clients.some(c => `portal/${c.id}` === r)) return 'portal/client'; if (r.startsWith('tax/conversation')) return 'tax/conversation'; return ROUTES[r] ? r : (T.scenario === 'cpanew' ? 'portal' : 'tax'); };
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
    app.innerHTML = isPortal ? portalShell(body, r) : ownerShell(body, r === 'accounts' ? 'Accounts' : r === 'contacts' ? 'Contacts' : 'Tax', r);
    if ($('#msgBox')) afterMessages();
    if (render.last === r) $('#view').scrollTop = scroll; render.last = r;
    document.title = `${isPortal ? 'Partner Portal' : ($('h1')?.textContent || 'Tax')} · Relay`;
  }
  window.addEventListener('hashchange', () => { S.menu = false; if (!location.hash.includes('conversation') && !location.hash.includes('messages') && S.msgDraft && !S.msgDraft.text?.trim()) S.msgDraft = null; if (!location.hash.startsWith('#portal/ortiz')) S.justAccepted = false; if (location.hash === '#tax/setup' && S.setupDone) S.setupStep = 2; if (location.hash !== '#tax/books') S.qSession = 0; const nq = location.hash === '#tax' ? releaseQs() : 0; render(); $('#view').scrollTop = 0; if (nq) toast('neutral', `${qCount(nq)} from this week`, 'New transactions Relay couldn’t sort. They’re in your to-dos.'); });

  document.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-navopen]')) { app.classList.add('nav-open'); app.querySelector('.app-nav a')?.focus(); return; }
    if (app.classList.contains('nav-open') && !t.closest('.app-nav')) { app.classList.remove('nav-open'); return; }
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
    if (t.closest('[data-filereturn]')) return fileReturnPanel();
    if (t.closest('[data-cpacanchange]')) { S.cpaCanChange = !S.cpaCanChange; render(); return toast('success', S.cpaCanChange ? `${C.first} can change your target` : `${C.first} can’t change your target`, S.cpaCanChange ? 'You’ll get her note each time.' : 'She can still suggest one in your conversation.'); }
    if (t.closest('[data-removecpa]')) return removeCpaModal();
    if (t.closest('[data-removedseen]')) { S.removedSeen = true; return render(); }
    if (t.closest('[data-switchcpa]')) return switchCpaModal();
    if (t.closest('[data-cancelswitch]')) { S.switchTo = null; render(); return toast('success', 'Switch cancelled', `${C.first} keeps access.`); }
    if (t.closest('[data-cancelinvite]')) { S.cpaStatus = 'none'; render(); return toast('success', 'Invite cancelled', ''); }
    if (t.closest('[data-invitepartner]')) return invitePartnerModal();
    if (t.closest('[data-season]')) return seasonPanel(t.closest('[data-season]').dataset.season);
    if (t.closest('[data-stateset]')) { const v = Math.round(num($('#stAmt').value)); if (!v) { $('#stWrap').classList.add('tg-input--error'); $('#stHelp').outerHTML = `<span class="field-error" id="stHelp" role="alert"><i class="ph ph-warning-circle"></i>Enter the quarterly amount</span>`; return; } S.stateTarget = v; S.stateSetBy = 'you'; render(); return toast('success', 'Massachusetts added', `Relay now sets aside ${money(v)} a quarter for the state, too.`); }
    const ltt = t.closest('[data-litetarget]'); if (ltt) return liteTargetModal(ltt.dataset.litetarget, ltt.dataset.partner != null ? +ltt.dataset.partner : null);
    if (t.closest('[data-resend]')) return toast('success', 'Invite resent', '');
    if (t.closest('[data-dismiss]')) { S.bannerHidden = true; render(); return toast('success', 'Hidden for now', 'Set a target any time from the Tax row or the Tax page.'); }
    if (t.closest('[data-remind]')) return toast('success', 'Reminder set', `We’ll remind you on ${fmt(new Date(dt(nextQ().due) - 3 * 864e5).toISOString().slice(0, 10), { weekday: 'short', month: 'short', day: 'numeric' })}.`);
    if (t.closest('[data-msg]')) { location.hash = 'shared/maya/conversation'; return; }
    const ur = t.closest('[data-upload-req]'); if (ur) return uploadModal(ur.dataset.uploadReq);
    const ar = t.closest('[data-answer-req]'); if (ar) return answerModal(ar.dataset.answerReq);
    if (t.closest('[data-addfile]')) return uploadModal(null);
    if (t.closest('[data-reqdoc]')) return requestModal();
    const cn = t.closest('[data-cant]'); if (cn) return cantModal(cn.dataset.cant);
    const rp = t.closest('[data-reqpanel]'); if (rp) return reqPanel(rp.dataset.reqpanel);
    if (t.closest('[data-send]')) return sendMsg();
    if (t.closest('[data-dropctx]')) { if (S.msgDraft) S.msgDraft.ctx = null; return render(); }
    const sa = t.closest('[data-setaside]'); if (sa) { S.setAside = +sa.dataset.setaside; render(); return toast('success', S.setAside > .15 ? `Saving ${pct(S.setAside)} until Apr 15` : 'Back to saving 15%', S.setAside > .15 ? 'Profit First rule updated.' : ''); }
    const st = t.closest('[data-step]'); if (st) return goStep(+st.dataset.step);
    if (t.closest('[data-finish]')) return finishSetup();
    if (t.closest('[data-payroll]')) { readSetup(); S.draft.withheld = '14,400'; S.draft.payrollFrom = 'Gusto'; render(); return toast('success', 'Gusto connected', '$1,200 a month withheld for you. $14,400 expected for 2026.'); }
    if (t.closest('[data-firstyear]')) { S.draft.full = false; S.setupStep = 3; return render(); }
    if (t.closest('[data-upload]')) { S.draft.tax = '31,200'; S.setupTried = false; render(); return toast('success', 'Read your 2025 return', 'Line 24: $31,200 · Line 11b: $138,400. File deleted.'); }
    const an = t.closest('[data-answer]'); if (an) { S.answered[an.dataset.answer] = an.dataset.val; S.later = S.later.filter(x => x !== an.dataset.answer); S.qSession++; if (!openQs().length) S.qReady = true; render(); if (!openQs().length) toast('success', 'Books are ready', S.cpaStatus === 'linked' ? 'Maya can see your answers.' : ''); return; }
    const lt = t.closest('[data-later]'); if (lt) { S.later.push(lt.dataset.later); return render(); }
    const un = t.closest('[data-undo]'); if (un) { delete S.answered[un.dataset.undo]; return render(); }
    const w9b = t.closest('[data-w9]'); if (w9b) return w9Modal(w9b.dataset.w9);
    if (t.closest('[data-addctr]')) return addCtrModal();
    const mg = t.closest('[data-merge]'); if (mg) { const d = S.contractors.find(c => c.id === mg.dataset.merge), k = S.contractors.find(c => c.id === d.dupOf); k.payments = [...k.payments, ...d.payments].sort((a, b) => a[0] < b[0] ? -1 : 1); k.email = k.email || d.email; k.aka = d.name; d.mergedInto = k.id; render(); return toast('success', `Merged into ${k.name}`, `${money(paidOf(k))} in 2026. Email filled in from Contacts.`); }
    const kd = t.closest('[data-keepdup]'); if (kd) { S.contractors.find(c => c.id === kd.dataset.keepdup).dupKept = true; return render(); }
    const cr = t.closest('[data-ctr]'); if (cr) return ctrPanel(cr.dataset.ctr);
    if (t.closest('[data-send1099]')) { S.shared1099 = true; render(); return toast('success', '1099 list added to Documents', 'Maya can see it now. Nothing to send.'); }
    const ex = t.closest('[data-export]'); if (ex) return toast('success', 'Download ready', ex.dataset.export);
    const intro = t.closest('[data-intro]'); if (intro) return introModal(intro.dataset.intro);
    // portal
    const sl = t.closest('[data-sel]'); if (sl) { e.stopPropagation(); const id = sl.dataset.sel; S.selected.has(id) ? S.selected.delete(id) : S.selected.add(id); return render(); }
    const bk = t.closest('[data-bulk]'); if (bk && bk.dataset.bulk === 'request') return requestModal({ bulk: S.selected.size }); if (bk) { const n = S.selected.size, k = bk.dataset.bulk; S.selected.clear(); render(); return k === 'clear' ? null : toast('success', k === 'remind' ? `Reminded ${n} client${n > 1 ? 's' : ''}` : `${n} package${n > 1 ? 's' : ''} downloading`, k === 'remind' ? 'They’ll see it in Relay and by email.' : ''); }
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
    if (['agi', 'full', 'cpa', 'entity'].includes(e.target.name) && !layer.contains(e.target)) { readSetup(); render(); }
    if (['withheld', 'pshare'].includes(e.target.id)) { readSetup(); render(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && layer.innerHTML) close(); else if (e.key === 'Escape') app.classList.remove('nav-open'); });

  render();
})();
