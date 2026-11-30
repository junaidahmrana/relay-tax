/* Guided review for Relay Tax. A reviewer-only layer, kept apart from the product:
   it only loads its panel when the URL has ?tour=N, and it styles itself distinctly (tour.css).
   Each step sets a scenario (?s=), a route (#…), a spotlight target and a short narration. */
(() => {
  // Each card names the problem the step solves, then how Relay solves it. No statistics on the cards.
  // Two sides, two tracks: the business owner (Sam) first, then the CPA (Maya). `who` drives the side switch.
  const STEPS = [
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: null,
      chapter: 'Before you start',
      title: 'Meet Sam and Maya',
      intro: true },
    { who: 'owner',
      s: 'new',
      h: 'accounts',
      t: '.tg-banner--info',
      chapter: 'The problem',
      title: 'Nobody owns the 11 months',
      problem: 'Owners hire a CPA to file once a year. For the other 11 months, nobody tells them what to set aside or when to pay.',
      solution: 'Relay watches the Tax account all year and tells the owner whether they’re on track.' },
    { who: 'owner',
      s: 'new',
      h: 'tax',
      t: '.found',
      chapter: 'New user',
      title: 'Value before setup',
      problem: 'Setup screens ask for work before they show anything useful, so owners leave.',
      solution: 'Relay leads with what it already found: 3 IRS payments this year. Setting up now feels worth it.' },
    { who: 'owner',
      s: 'new',
      h: 'tax/setup',
      t: '.tg-page-layout__content .tg-card',
      chapter: 'New user',
      title: 'One number to set up',
      problem: 'Working out a safe quarterly payment usually means a spreadsheet or a call to the CPA.',
      solution: 'One number from last year’s return and two checks. Relay sets the IRS safe-harbor target.',
      try: 'Press Start, then Upload return.' },
    { who: 'owner',
      s: 'firstyear',
      h: 'tax',
      t: '.hero',
      chapter: 'New user',
      title: 'When the rule doesn’t apply',
      problem: 'In a first year there’s no prior return, so the safe-harbor rule can’t set a target.',
      solution: 'Relay says so plainly, hands the target to the CPA and keeps the reminders running.' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: '.hero',
      chapter: 'Returning user',
      title: 'Am I covered?',
      problem: 'Owners don’t know if they’ve saved enough until the bill arrives.',
      solution: 'The answer leads the page, “You’re $1,650 short for Jan 15”, with one action to close it. The balance sits underneath as context.',
      do: '[data-topup]',
      doLabel: 'Open the transfer' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: '.hero__source',
      chapter: 'Trust',
      title: 'Every number shows its source',
      problem: 'A number from a bank is easy to doubt, and owners won’t act on what they don’t trust.',
      solution: '“Why this number” shows how the target was set and every change since, including the CPA’s.',
      do: '[data-history]',
      doLabel: 'Open the history' },
    { who: 'owner',
      s: 'scorp',
      h: 'tax',
      t: '.hero__source',
      chapter: 'Every business',
      title: 'S-corps: payroll counts',
      problem: 'S-corp owners already pay part of their tax through payroll. A plain safe-harbor target would make them pay twice.',
      solution: 'Relay connects payroll and subtracts the withholding, so the quarterly target covers only what’s left.',
      do: '[data-history]',
      doLabel: 'See the math' },
    { who: 'owner',
      s: 'partner',
      h: 'tax',
      t: '.partners-card',
      chapter: 'Every business',
      title: 'Partners, each with their own',
      problem: 'Partners share one business account, but each owes their own personal tax.',
      solution: 'Each partner sets a target from their own return. The Tax account holds separate shares, and partners see only their own numbers.',
      do: '[data-invitepartner]',
      doLabel: 'Invite a partner' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: '.hero__actions',
      chapter: 'Returning user',
      title: 'Paying, step by step',
      problem: 'Paying the IRS means a separate site, the right form and the right tax year. Mistakes are easy.',
      solution: 'Relay moves the money into Tax, then lists exactly what to enter on IRS Direct Pay.',
      do: '[data-pay="q"]',
      doLabel: 'See how to pay' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: '.hero-split',
      chapter: 'Returning user',
      title: 'State tax, same dates',
      problem: 'Most owners also owe state estimated tax on the same days, to a different agency. It’s easy to forget one.',
      solution: 'The target covers the IRS and Massachusetts together. Pay walks through each, and the stepper marks a quarter done only when both are paid.' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: 'section:has(.stepper)',
      chapter: 'Returning user',
      title: 'Payments are found, not uploaded',
      problem: 'Owners lose track of which quarters they paid and dig for confirmations at tax time.',
      solution: 'When USATAXPYMT posts, Relay marks the quarter paid. Nothing to upload.' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: '.bell',
      chapter: 'Returning user',
      title: 'Relay does the remembering',
      problem: 'Four due dates a year, at uneven intervals, are easy to miss.',
      solution: 'Relay reminds 14 and 3 days ahead, when Tax runs short, and when a payment posts.',
      do: '[data-notif]',
      doLabel: 'Open notifications' },
    { who: 'owner',
      s: 'short',
      h: 'tax',
      t: 'section:has(.range)',
      chapter: 'AI, carefully',
      title: 'AI explains, rules compute',
      problem: 'Paying the safe-harbor target avoids penalties but can still leave a big bill in April.',
      solution: 'Relay estimates April as a range, marked as AI, and offers a way to save more now. Penalty protection never depends on it.',
      do: '[data-setaside="0.22"]',
      doLabel: 'Save more' },
    { who: 'owner',
      s: 'cantcover',
      h: 'tax',
      t: '.hero__actions',
      chapter: 'Hard moments',
      title: 'When the money isn’t there',
      problem: 'Sometimes the money isn’t there, and owners avoid the problem until it gets worse.',
      solution: 'Pay what you can now, see what paying the rest later costs, or ask the CPA. No credit upsell.',
      do: '[data-options]',
      doLabel: 'See the options' },
    { who: 'owner',
      s: 'short',
      h: 'tax/books',
      t: '.q-card',
      chapter: 'Getting ready',
      title: 'One question at a time',
      problem: 'CPAs chase owners in March with spreadsheets of unexplained transactions.',
      solution: 'Relay asks only what it can’t tell, one question at a time, as the year goes.',
      do: '[data-answer]',
      doLabel: 'Answer one' },
    { who: 'owner',
      s: 'short',
      h: 'tax/1099',
      t: '.needs-1099',
      chapter: 'Getting ready',
      title: '1099s, already sorted',
      problem: 'Owners don’t know which payees count as contractors, or how to reach them for a W-9.',
      solution: 'Relay builds the list from payments, spots duplicates, lets the owner add anyone paid elsewhere, and emails each contractor a secure W-9 link.',
      do: '[data-w9]',
      doLabel: 'Request the W-9' },
    { who: 'owner',
      s: 'short',
      h: 'tax/documents',
      t: '.space-panel',
      chapter: 'Shared space',
      title: 'One place for the work',
      problem: 'Collecting documents is the slowest part of a CPA’s job, done over email and attachments.',
      solution: 'Tax · Documents holds the package as Relay builds it. Maya’s requests arrive with a due date. Sam uploads a file, fills in a few fields, or says he can’t provide it.',
      do: '[data-answer-req]',
      doLabel: 'Answer a request' },
    { who: 'owner',
      s: 'short',
      h: 'tax/conversation',
      t: '.chat-card',
      chapter: 'Shared space',
      title: 'Questions sit next to the numbers',
      problem: 'Tax questions get lost in email threads, away from the numbers they’re about.',
      solution: 'One conversation with the CPA, next to the documents she already sees.' },
    { who: 'owner',
      s: 'short',
      h: 'tax/cpa',
      t: '.cpa-access',
      chapter: 'Trust',
      title: 'Your CPA, your rules',
      problem: 'Owners hesitate to invite a CPA without knowing what they’ll see, or how to undo it.',
      solution: 'One page shows what Maya can see and do. Sam can turn off target changes, switch CPAs without a gap, or remove access in one step.',
      do: '[data-removecpa]',
      doLabel: 'See what removing does' },
    { who: 'owner',
      s: 'nocpa',
      h: 'tax/find',
      t: '.grid-3',
      chapter: 'No CPA yet',
      title: 'No CPA? Find one',
      problem: 'Owners without a CPA don’t know where to find one or what it costs.',
      solution: 'Partner firms with fees shown. Request intros; nothing is shared until the owner chooses.',
      do: '[data-intro]',
      doLabel: 'Request an intro' },
    { who: 'owner',
      s: 'april',
      h: 'tax',
      t: '.split',
      chapter: 'Closing the year',
      title: 'Two payments, one day',
      problem: 'In April, last year’s balance and this year’s first payment fall on the same day. One gets missed.',
      solution: 'Relay shows both against the Tax account, so both get paid.' },
    { who: 'owner',
      s: 'year2',
      h: 'tax',
      t: '.hero',
      chapter: 'Year 2',
      title: 'Nothing to set up again',
      problem: 'Most tools make owners set everything up again each year.',
      solution: 'Next year’s target comes from the return just filed. Nothing to redo.' },
    { who: 'cpa',
      s: 'cpanew',
      h: 'portal',
      t: '.tg-banner--info',
      chapter: 'The CPA',
      title: 'The CPA joins by invite',
      problem: 'CPAs worry that a bank’s tax tools will compete with them or overstep.',
      solution: 'Maya joins by invite, sees exactly what she can do, and can never move money.',
      do: '[data-accept]',
      doLabel: 'Accept the invite' },
    { who: 'cpa',
      s: 'short',
      h: 'portal',
      t: '.clients-card',
      chapter: 'The CPA',
      title: 'Every client at once',
      problem: 'Firms can’t see which clients are behind until those clients arrive unprepared.',
      solution: 'One list shows who’s short and whose package lags, with reminders in bulk.' },
    { who: 'cpa',
      s: 'short',
      h: 'portal/ortiz',
      t: '.kpis',
      chapter: 'The CPA',
      title: 'Status first, then the work',
      problem: 'CPAs piece together a client’s status from statements and emails.',
      solution: 'Set aside, target and outlook sit at the top. Changing the target updates the owner’s page.',
      do: '[data-cpatarget]',
      doLabel: 'Change the target' },
    { who: 'cpa',
      s: 'short',
      h: 'portal/ortiz/documents',
      t: '.space-panel, [role=tabpanel]',
      chapter: 'The CPA',
      title: 'The CPA asks, the owner adds',
      problem: 'When a CPA needs a document, it means another email. When the wrong file comes back, another one.',
      solution: 'Maya requests it with a due date. Each upload lands for her to accept or send back with a note.',
      do: '[data-reqpanel="r2"]',
      doLabel: 'Review an upload' },
    { who: 'cpa',
      s: 'readytofile',
      h: 'portal/ortiz',
      t: '.file-banner',
      chapter: 'Closing the year',
      title: 'The CPA closes the year',
      problem: 'After filing, the numbers that set next year’s payments sit in the CPA’s software, not with the owner.',
      solution: 'Maya records the filed return in Relay. The balance due and the 2027 target update on Sam’s side straight away.',
      do: '[data-filereturn]',
      doLabel: 'Record the return' },
    { who: 'cpa',
      s: 'short',
      h: 'portal/juno',
      t: '.season-card',
      chapter: 'The CPA',
      title: 'Payments that follow the season',
      problem: 'Seasonal businesses pay the same amount every quarter, even when most of the money comes in later.',
      solution: 'Relay spots the pattern. Maya can time payments to income with the annualized method, keeping the yearly total, and confirms it at filing.',
      do: '[data-season]',
      doLabel: 'Plan by season' },
    { who: 'cpa',
      s: 'short',
      h: 'tax',
      t: null,
      chapter: 'Wrap up',
      title: 'Relay does the year. Your CPA signs.',
      problem: 'Small business taxes go wrong in the 11 months between filings.',
      solution: 'Relay carries the work between filings, so the CPA reviews and signs. Next: 6–8 interviews to test whether owners act on a bank-shown target.',
      last: true },
  ];

  const params = new URLSearchParams(location.search);
  // Without ?tour: an invitation, not an auto-start. A DS ContextMessage with its pulse dot sits at the
  // bottom right; "Not now" folds it to a small resume card for the session. Start opens step 1.
  if (!params.has('tour')) { launcher(); return; }
  let i = Math.max(0, Math.min(STEPS.length - 1, (parseInt(params.get('tour'), 10) || 1) - 1));
  let min = false;
  try { min = sessionStorage.getItem('tourMin') === '1'; } catch { min = false; }

  const urlFor = n => { const st = STEPS[n], p = new URLSearchParams(location.search); p.set('s', st.s); p.set('tour', n + 1); return `${location.pathname}?${p.toString()}#${st.h}`; };
  const cur = () => STEPS[i];
  // land on the right scenario and route for this step
  if (params.get('s') !== cur().s) { location.replace(urlFor(i)); return; }
  if (location.hash.slice(1) !== cur().h) { history.replaceState(null, '', urlFor(i)); window.dispatchEvent(new HashChangeEvent('hashchange')); }

  const el = document.createElement('aside');
  el.className = 'tour'; el.setAttribute('aria-label', 'Guided review'); el.setAttribute('role', 'dialog');
  document.body.append(el);

  function go(n) {
    if (n < 0 || n >= STEPS.length) return;
    aboutOpen = false;
    const same = STEPS[n].s === cur().s;
    i = n;
    if (!same) { location.href = urlFor(n); return; }
    history.replaceState(null, '', urlFor(n));
    if (location.hash.slice(1) !== STEPS[n].h || true) window.dispatchEvent(new HashChangeEvent('hashchange'));
    draw(); setTimeout(spot, 120);
  }
  function setMin(v) { min = v; try { sessionStorage.setItem('tourMin', v ? '1' : '0'); } catch {} draw(); spot(); }
  function exit() { try { sessionStorage.removeItem('tourMin'); sessionStorage.setItem('tourLauncher', 'min'); } catch {} const p = new URLSearchParams(location.search); p.delete('tour'); location.href = `${location.pathname}?${p.toString()}${location.hash}`; }

  // The panel is Telegraph's ContextMessage (inverse onboarding callout). Additions, all from DS atoms:
  // a side switch (two xs Buttons: the active side is `secondary`, the other `tertiary-inverse`; DS ToggleGroup
  // is light-only and unreadable on the inverse surface), per-side progress in the context Badge, IconButtons for
  // back and minimise, and an "All steps" DS Menu grouped by side and chapter.
  // Demo context: shown as step 1 and from the info button on every step.
  const CONTEXT = [
    ['storefront', 'Sam Ortiz', 'Owner of Ortiz Studio LLC, a brand-design studio in Boston, MA. Single-member LLC, files Schedule C.'],
    ['briefcase', 'Maya Chen, CPA', 'Northside Tax Co. Sam’s CPA; she files his return.'],
    ['calendar-blank', 'Today is Nov 29, 2026', 'Q4 estimated tax is due Jan 15. Some steps jump to other moments, like April or year 2.'],
    ['scales', 'The rules', 'Targets use the IRS safe-harbor rule. Massachusetts appears because Sam is based there.'],
    ['info', 'The data', 'People, businesses and numbers are made up. Estimates, not tax advice. No money moves.']];
  const contextList = () => `<ul class="tour__facts">${CONTEXT.map(([i, b, d]) => `<li><i class="ph ph-${i}" aria-hidden="true"></i><span><b>${b}</b>${d}</span></li>`).join('')}</ul>`;
  let aboutOpen = false;
  const SIDES = { owner: { label: 'Business owner', icon: 'storefront', who: 'Sam Ortiz, owner of Ortiz Studio' }, cpa: { label: 'CPA', icon: 'briefcase', who: 'Maya Chen, Sam’s CPA' } };
  const side = n => STEPS[n].who;
  const sideSteps = w => STEPS.map((x, n) => n).filter(n => side(n) === w);
  let menuOpen = false;
  function draw() {
    const st = cur(), w = side(i), list = sideSteps(w), pos = list.indexOf(i) + 1, crossed = i > 0 && side(i - 1) !== w;
    const close = `<div class="tg-context-message__close"><button class="tg-icon-button tg-icon-button--tertiary-inverse tg-icon-button--xs" aria-label="Exit guided review" data-t="exit"><i class="ph ph-x"></i></button></div>`;
    if (min) { el.className = 'tour tour--min'; el.innerHTML = `<div class="tg-context-message tg-context-message--auto"><div class="tg-context-message__header"><div class="tg-context-message__heading"><span class="tg-context-message__title">Guided review · ${SIDES[w].label} · ${pos} of ${list.length}</span></div><div class="tg-context-message__actions">${'<button class="tg-button tg-button--secondary tg-button--xs" data-t="open"><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__label">Resume</span></span></span></button>'}</div></div></div>`; return; }
    el.className = 'tour';
    const b = (label, k, v = 'tertiary-inverse', dis = '', icon = '') => `<button class="tg-button tg-button--${v} tg-button--xs" data-t="${k}" ${dis}><span class="tg-button__body"><span class="tg-button__content">${icon ? `<span class="tg-button__visual"><i class="ph ph-${icon}"></i></span>` : ''}<span class="tg-button__label">${label}</span></span></span></button>`;
    const ib = (icon, label, k, dis = '') => `<button class="tg-icon-button tg-icon-button--tertiary-inverse tg-icon-button--xs" aria-label="${label}" title="${label}" data-t="${k}" ${dis}><i class="ph ph-${icon}"></i></button>`;
    const sideBtn = k => `<button class="tg-button tg-button--${k === w ? 'secondary' : 'tertiary-inverse'} tg-button--xs" data-side="${k}" aria-pressed="${k === w}"><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__visual"><i class="ph ph-${SIDES[k].icon}"></i></span><span class="tg-button__label">${SIDES[k].label} · ${sideSteps(k).length}</span></span></span></button>`;
    let lastCh = null;
    const menu = menuOpen ? `<div class="tg-menu tg-menu--floating tour__menu" role="dialog" aria-label="All steps"><div class="tg-menu__body" role="listbox">${['owner', 'cpa'].map(k => `<h2 class="tg-menu__section-header">${SIDES[k].label}</h2>${sideSteps(k).map((n, m) => { const ch = STEPS[n].chapter !== lastCh ? STEPS[n].chapter : ''; lastCh = STEPS[n].chapter; return `<div class="tg-menu__item" role="option" tabindex="0" aria-selected="${n === i}" data-jump="${n}"><span class="tg-menu__check">${n === i ? '<i class="ph ph-check"></i>' : ''}</span><span class="tg-menu__item-text"><span class="tg-menu__item-line"><span class="tg-menu__item-label">${m + 1}. ${STEPS[n].title}</span></span>${ch ? `<span class="tg-menu__item-subtitle">${ch}</span>` : ''}</span></div>`; }).join('')}`).join('<div class="tg-menu__divider" role="separator"></div>')}</div></div>` : '';
    el.innerHTML = `${menu}<div class="tg-context-message tg-context-message--md" role="dialog" aria-label="Guided review" data-state="open">
      <div class="tg-context-message__body">
        <div class="tour__sides" role="group" aria-label="Whose side">${sideBtn('owner')}${sideBtn('cpa')}${close}</div>
        <div class="tg-context-message__header">
          <div class="tg-context-message__heading">
            <div class="tg-context-message__context"><span class="tg-badge tg-badge--success">${st.chapter} · ${pos} of ${list.length}</span></div>
            <span class="tg-context-message__title">${st.title}</span>
          </div>
        </div>
        <div class="tg-context-message__main">
          ${crossed ? `<p class="tg-context-message__description tour__switch"><i class="ph ph-arrows-left-right"></i>Now you’re ${SIDES[w].who}.</p>` : ''}
          ${st.intro || aboutOpen ? `${aboutOpen && !st.intro ? '<p class="tg-context-message__description tour__ps"><b class="tour__label">Demo context</b></p>' : '<p class="tg-context-message__description">The review follows one small business through a tax year, first as the owner, then as their CPA.</p>'}${contextList()}` : `<p class="tg-context-message__description tour__ps"><b class="tour__label">Problem</b>${st.problem}</p>
          <p class="tg-context-message__description tour__ps"><b class="tour__label">Solution</b>${st.solution}</p>`}
          ${st.try ? `<p class="tg-context-message__description tour__why"><b>Try:</b> ${st.try}</p>` : ''}
          <div class="tour__progress" aria-hidden="true">${list.map(n => `<span class="tour__tick ${n < i ? 'is-done' : n === i ? 'is-on' : ''}"></span>`).join('')}</div>
          <div class="tg-context-message__actions tour__controls">
            <span class="tour__controls-start">${ib('arrow-left', 'Back', 'prev', i === 0 ? 'disabled' : '')}${b('All steps', 'menu', 'tertiary-inverse', `aria-expanded="${menuOpen}"`, 'list-numbers')}${st.intro ? '' : ib(aboutOpen ? 'x-circle' : 'info', aboutOpen ? 'Back to this step' : 'Demo context', 'about')}${ib('arrows-in-simple', 'Minimise', 'min')}</span>
            <span class="tour__controls-end">${st.do && !aboutOpen ? b(st.doLabel, 'do') : ''}${st.intro ? b('Start as Sam', 'next', 'secondary') : st.last ? b('Explore freely', 'exit', 'secondary') : b(side(i + 1) !== w ? `Next: ${SIDES[side(i + 1)].label}` : 'Next', 'next', 'secondary', '', '')}</span>
          </div>
        </div>
      </div></div>`;
  }

  // spotlight: a separate overlay ring tracked over the target,
  // so it never borrows the product's own strokes or colours.
  // overlay carries no text: just an outline and a soft dim, so nothing covers what it points at
  const ring = document.createElement('div');
  ring.className = 'tour-ring'; ring.setAttribute('aria-hidden', 'true');
  document.body.append(ring);
  let raf;
  function spot() {
    clearTimeout(raf);
    raf = setTimeout(() => {
      document.querySelectorAll('.tour-spot').forEach(n => n.classList.remove('tour-spot'));
      const sel = cur().t; if (!sel || min) return;
      const t = document.querySelector(sel); if (!t) return;
      t.classList.add('tour-spot');
      if (!spot.scrolled) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); spot.scrolled = true; }
      setTimeout(place, 450);
    }, 0);
  }
  function track() {
    const t = document.querySelector('.tour-spot'), overlay = document.querySelector('#layer .tg-side-panel, #layer .tg-modal');
    const show = t && !min && !overlay;
    ring.classList.toggle('is-on', !!show);
    if (show) {
      const r = t.getBoundingClientRect(), pad = 8;
      Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    }
  }
  // timer + scroll/resize instead of a requestAnimationFrame loop, so the highlight keeps up even where
  // the browser throttles animation frames (embedded viewers, background tabs)
  setInterval(track, 80);
  document.addEventListener('scroll', track, true);
  window.addEventListener('resize', track);
  track();
  // keep the panel off whatever it is pointing at: flip to the top when they overlap
  function place() {
    const POS = ['', 'tour--top', 'tour--left', 'tour--left tour--top'];
    el.classList.remove('tour--top', 'tour--left');
    const t = document.querySelector('.tour-spot'), layerOpen = document.querySelector('#layer .tg-side-panel, #layer .tg-modal');
    if (min) return;
    if (layerOpen) { el.classList.add('tour--left'); return; }
    if (!t) return;
    const a = t.getBoundingClientRect(), hit = () => { const b = el.getBoundingClientRect(); return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom); };
    for (const p of POS) { el.classList.remove('tour--top', 'tour--left'); if (p) el.classList.add(...p.split(' ')); if (!hit()) return; }
    el.classList.remove('tour--top', 'tour--left');
  }
  window.addEventListener('resize', () => place());
  new MutationObserver(() => { const want = cur().t && document.querySelector(cur().t); if (want && !want.classList.contains('tour-spot')) spot(); }).observe(document.getElementById('app'), { childList: true, subtree: true });
  new MutationObserver(() => setTimeout(place, 50)).observe(document.getElementById('layer'), { childList: true });

  el.addEventListener('click', e => {
    const sd = e.target.closest('[data-side]'); if (sd) { menuOpen = false; spot.scrolled = false; if (side(i) !== sd.dataset.side) go(sideSteps(sd.dataset.side)[0]); else draw(); return; }
    const jp = e.target.closest('[data-jump]'); if (jp) { menuOpen = false; spot.scrolled = false; const n = +jp.dataset.jump; if (n === i) draw(); else go(n); return; }
    const b = e.target.closest('[data-t]'); if (!b) return;
    const k = b.dataset.t;
    if (k === 'about') { aboutOpen = !aboutOpen; draw(); return; }
    if (k === 'menu') {
      menuOpen = !menuOpen; draw();
      if (menuOpen) { // fit the menu to the room above the card, or drop it below when the card sits high
        const m = el.querySelector('.tour__menu'), r = el.getBoundingClientRect(), above = r.top - 24, below = innerHeight - r.bottom - 24;
        if (above >= 240 || above >= below) m.style.height = `${Math.min(520, above)}px`; else { m.classList.add('tour__menu--below'); m.style.height = `${Math.min(520, below)}px`; }
        m.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' });
      }
      return;
    }
    if (k === 'next') { spot.scrolled = false; go(i + 1); }
    if (k === 'prev') { spot.scrolled = false; go(i - 1); }
    if (k === 'min') setMin(true);
    if (k === 'open') setMin(false);
    if (k === 'exit') exit();
    if (k === 'do') { const t = document.querySelector(cur().do); if (t) t.click(); }
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (document.querySelector('#layer .tg-modal, #layer .tg-side-panel')) return;
    if (e.key === 'ArrowRight') { spot.scrolled = false; go(i + 1); }
    if (e.key === 'ArrowLeft') { spot.scrolled = false; go(i - 1); }
    if (e.key === 'Escape') { if (menuOpen) { menuOpen = false; draw(); } else setMin(!min); }
    if (e.key === 'Enter' && e.target.closest?.('[data-jump]')) e.target.click();
  });

  document.addEventListener('click', e => { if (menuOpen && !e.composedPath().includes(el)) { menuOpen = false; draw(); } });
  draw(); setTimeout(spot, 200);

  function launcher() {
    const startUrl = () => { const p = new URLSearchParams(location.search); p.set('tour', '1'); p.delete('s'); return `${location.pathname}?${p.toString()}`; };
    let state; try { state = sessionStorage.getItem('tourLauncher'); } catch { state = null; }
    const box = document.createElement('aside');
    box.className = 'tour tour-launch'; box.setAttribute('aria-label', 'Guided review');
    document.body.append(box);
    const b = (label, k, v) => `<button class="tg-button tg-button--${v} tg-button--xs" data-l="${k}"><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__label">${label}</span></span></span></button>`;
    const paint = () => {
      box.innerHTML = state === 'min'
        ? `<div class="tg-context-message tg-context-message--auto"><div class="tg-context-message__header"><div class="tg-context-message__heading"><span class="tg-context-message__title">Guided review</span></div><div class="tg-context-message__actions">${b('Start', 'start', 'secondary')}</div></div></div>`
        : `<div class="tg-context-message tg-context-message--sm" role="dialog" aria-label="Guided review" data-state="open">
            <span class="tg-context-message__pulse" aria-hidden="true"></span>
            <div class="tg-context-message__body">
              <div class="tg-context-message__header">
                <div class="tg-context-message__heading">
                  <div class="tg-context-message__context"><span class="tg-badge tg-badge--success">For reviewers</span></div>
                  <span class="tg-context-message__title">Take the guided review</span>
                </div>
                <div class="tg-context-message__close"><button class="tg-icon-button tg-icon-button--tertiary-inverse tg-icon-button--xs" aria-label="Not now" data-l="later"><i class="ph ph-x"></i></button></div>
              </div>
              <div class="tg-context-message__main">
                <p class="tg-context-message__description">See it as the business owner (${STEPS.filter(x => x.who === 'owner').length} steps), then as their CPA (${STEPS.filter(x => x.who === 'cpa').length}).</p>
                <div class="tg-context-message__actions">${b('Not now', 'later', 'tertiary-inverse')}${b('Start', 'start', 'secondary')}</div>
              </div>
            </div></div>`;
    };
    box.addEventListener('click', e => {
      const k = e.target.closest('[data-l]')?.dataset.l; if (!k) return;
      if (k === 'start') { try { sessionStorage.removeItem('tourLauncher'); } catch {} location.href = startUrl(); }
      if (k === 'later') { state = 'min'; try { sessionStorage.setItem('tourLauncher', 'min'); } catch {} paint(); }
    });
    paint();
  }
})();
