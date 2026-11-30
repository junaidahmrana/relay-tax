/* Guided review for Relay Tax. A reviewer-only layer, kept apart from the product:
   it only loads its panel when the URL has ?tour=N, and it styles itself distinctly (tour.css).
   Each step sets a scenario (?s=), a route (#…), a spotlight target and a short narration. */
(() => {
  const STEPS = [
    { s: 'new', h: 'accounts', t: '.tg-banner--info', chapter: 'The problem',
      title: 'Nobody owns the 11 months',
      body: '90% of owners pay a CPA to file. Between filings, they’re on their own.',
      why: '35% were caught off guard by a tax bill. Most couldn’t pay it in cash.' },
    { s: 'new', h: 'tax', t: '.found', chapter: 'New user',
      title: 'Value before setup',
      body: 'Relay has already found 3 IRS payments this year, so the first screen leads with that.',
      why: 'Proof that Relay is watching makes a minute of setup feel worth it.' },
    { s: 'new', h: 'tax/setup', t: '.tg-page-layout__content .tg-card', chapter: 'New user',
      title: 'Setup takes a minute',
      body: 'One number from last year’s return, two checks, your CPA and your reminders.',
      why: 'The IRS safe harbor needs only last year’s tax, so no personal data is needed.',
      try: 'Press Start, then Upload return.' },
    { s: 'firstyear', h: 'tax', t: '.hero', chapter: 'New user',
      title: 'When the rule doesn’t apply',
      body: 'In a first year, last year’s return can’t set a target. Relay hands it to the CPA and keeps reminding.',
      why: 'Relay says what it can’t do instead of guessing.' },
    { s: 'short', h: 'tax', t: '.hero', chapter: 'Returning user',
      title: 'Am I covered?',
      body: 'The gap leads: $6,150 of $7,800. One primary action closes it.',
      why: 'A vague worry becomes one number and one move.',
      do: '[data-topup]', doLabel: 'Open the transfer' },
    { s: 'short', h: 'tax', t: '.hero__source', chapter: 'Trust',
      title: 'Every number shows its source',
      body: '“Why this number” explains the target and keeps a history of every change.',
      why: 'Relay prepares. The CPA decides.',
      do: '[data-history]', doLabel: 'Open the history' },
    { s: 'short', h: 'tax', t: '.hero__actions', chapter: 'Returning user',
      title: 'Paying, step by step',
      body: 'Move money to Tax, then pay on IRS Direct Pay. Relay shows exactly what to enter.',
      why: 'Relay never pays the IRS for you. It makes the right payment hard to get wrong.',
      do: '[data-pay="q"]', doLabel: 'See how to pay' },
    { s: 'short', h: 'tax', t: 'section:has(.stepper)', chapter: 'Returning user',
      title: 'Payments are found, not uploaded',
      body: 'When USATAXPYMT posts, Relay marks the quarter paid.',
      why: 'Only a bank can do this. No screenshots, no “did I pay Q3?”' },
    { s: 'short', h: 'tax', t: '.bell', chapter: 'Returning user',
      title: 'Relay does the remembering',
      body: 'Reminders 14 and 3 days before each due date, when Tax runs short, and when a payment posts.',
      why: 'Four due dates a year shouldn’t live in the owner’s head.',
      do: '[data-notif]', doLabel: 'Open notifications' },
    { s: 'short', h: 'tax', t: 'section:has(.range)', chapter: 'AI, carefully',
      title: 'AI explains, rules compute',
      body: 'April’s likely bill is shown as a range and labelled as an estimate.',
      why: 'Purple marks AI writing. Penalty protection never depends on it.',
      do: '[data-setaside="0.22"]', doLabel: 'Save 22% instead' },
    { s: 'cantcover', h: 'tax', t: '.hero__actions', chapter: 'Hard moments',
      title: 'When the money isn’t there',
      body: 'Pay what you have now, the rest later, and see what it costs. Or ask your CPA.',
      why: 'An honest way through, with no credit upsell.',
      do: '[data-options]', doLabel: 'See the options' },
    { s: 'short', h: 'tax/books', t: '.q-card', chapter: 'Getting ready',
      title: 'One question at a time',
      body: 'Relay asks only what it can’t know. 4 questions, about 30 seconds.',
      why: 'It replaces the CPA’s March spreadsheet of “what is this?”',
      do: '[data-answer]', doLabel: 'Answer one' },
    { s: 'short', h: 'tax/1099', t: '.needs-1099', chapter: 'Getting ready',
      title: '1099s, already sorted',
      body: 'Relay applies the new $2,000 threshold and flags the missing W-9.',
      why: 'Card payments go on a 1099-K, so those contractors drop off the list.',
      do: '[data-w9]', doLabel: 'Request the W-9' },
    { s: 'short', h: 'tax/documents', t: '.space-panel', chapter: 'Shared space',
      title: 'One place for the work',
      body: 'Documents holds the package as Relay builds it. Maya’s requests arrive with an Upload button.',
      why: 'Collecting documents is CPAs’ #1 cost. Nothing to download or email.',
      do: '[data-upload-req]', doLabel: 'Answer a request' },
    { s: 'short', h: 'tax/conversation', t: '.chat-card', chapter: 'Shared space',
      title: 'Questions sit next to the numbers',
      body: 'Conversation is for real questions. Maya already sees the documents, so nothing gets attached.',
      why: 'One thread per CPA, not an inbox of email chains.' },
    { s: 'nocpa', h: 'tax/find', t: '.grid-3', chapter: 'No CPA yet',
      title: 'No CPA? Find one',
      body: 'Partner firms with fees shown. Request intros; nothing is shared until you choose.',
      why: 'Owners get a CPA. Firms get clients who arrive ready.',
      do: '[data-intro]', doLabel: 'Request an intro' },
    { s: 'april', h: 'tax', t: '.split', chapter: 'Closing the year',
      title: 'Two payments, one day',
      body: 'The 2026 balance and the first 2027 payment are both due Apr 15.',
      why: 'Paying both closes the year and sets next year’s target.' },
    { s: 'year2', h: 'tax', t: '.hero', chapter: 'Year 2',
      title: 'Nothing to set up again',
      body: 'The 2027 target came from the 2026 return. Covered for Jun 15.',
      why: 'The product gets easier every year.' },
    { s: 'cpanew', h: 'portal', t: '.tg-banner--info', chapter: 'The CPA',
      title: 'The CPA joins by invite',
      body: 'Maya sees what she can do before accepting. She can never move money.',
      why: 'Relay makes CPAs allies, not competitors.',
      do: '[data-accept]', doLabel: 'Accept the invite' },
    { s: 'short', h: 'portal', t: '.clients-card', chapter: 'The CPA',
      title: 'Every client at once',
      body: 'Who’s short, whose package is behind. Select clients to remind them or download packages.',
      why: 'Firms are short-staffed. Clients who arrive ready save hours.' },
    { s: 'short', h: 'portal/ortiz', t: '.kpis', chapter: 'The CPA',
      title: 'Status first, then the work',
      body: 'Set aside, target and outlook at the top. She can change the target here.',
      why: 'When she does, the owner sees “Set by Maya Chen, CPA”.',
      do: '[data-cpatarget]', doLabel: 'Change the target' },
    { s: 'short', h: 'portal/ortiz/documents', t: '.space-panel, [role=tabpanel]', chapter: 'The CPA',
      title: 'The CPA asks, the owner adds',
      body: 'Maya sees the same documents. When she needs something, she requests it instead of emailing.',
      why: 'The owner gets it as a to-do with an Upload button.',
      do: '[data-reqdoc]', doLabel: 'Request a document' },
    { s: 'short', h: 'tax', t: null, chapter: 'Wrap up',
      title: 'Relay does the year. Your CPA signs.',
      body: 'Next: 6–8 interviews to test whether owners act on a bank-shown target.',
      why: 'Explore freely. Every state has a link in STATES.md.', last: true },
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
  if (location.hash.slice(1) !== cur().h) history.replaceState(null, '', urlFor(i));

  const el = document.createElement('aside');
  el.className = 'tour'; el.setAttribute('aria-label', 'Guided review'); el.setAttribute('role', 'dialog');
  document.body.append(el);

  function go(n) {
    if (n < 0 || n >= STEPS.length) return;
    const same = STEPS[n].s === cur().s;
    i = n;
    if (!same) { location.href = urlFor(n); return; }
    history.replaceState(null, '', urlFor(n));
    if (location.hash.slice(1) !== STEPS[n].h || true) window.dispatchEvent(new HashChangeEvent('hashchange'));
    draw(); setTimeout(spot, 120);
  }
  function setMin(v) { min = v; try { sessionStorage.setItem('tourMin', v ? '1' : '0'); } catch {} draw(); spot(); }
  function exit() { try { sessionStorage.removeItem('tourMin'); sessionStorage.setItem('tourLauncher', 'min'); } catch {} const p = new URLSearchParams(location.search); p.delete('tour'); location.href = `${location.pathname}?${p.toString()}${location.hash}`; }

  // The panel is Telegraph's ContextMessage (inverse onboarding callout): context Badge, label-lg title,
  // body-md description, xs actions (tertiary-inverse + secondary). Only its anchoring is replaced by fixed placement.
  function draw() {
    const st = cur(), n = STEPS.length;
    const close = `<div class="tg-context-message__close"><button class="tg-icon-button tg-icon-button--tertiary-inverse tg-icon-button--xs" aria-label="Exit guided review" data-t="exit"><i class="ph ph-x"></i></button></div>`;
    if (min) { el.className = 'tour tour--min'; el.innerHTML = `<div class="tg-context-message tg-context-message--auto"><div class="tg-context-message__header"><div class="tg-context-message__heading"><span class="tg-context-message__title">Guided review · ${i + 1} of ${n}</span></div><div class="tg-context-message__actions">${'<button class="tg-button tg-button--secondary tg-button--xs" data-t="open"><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__label">Resume</span></span></span></button>'}</div></div></div>`; return; }
    el.className = 'tour';
    const b = (label, k, v = 'tertiary-inverse', dis = '') => `<button class="tg-button tg-button--${v} tg-button--xs" data-t="${k}" ${dis}><span class="tg-button__body"><span class="tg-button__content"><span class="tg-button__label">${label}</span></span></span></button>`;
    el.innerHTML = `<div class="tg-context-message tg-context-message--md" role="dialog" aria-label="Guided review" data-state="open">
      <div class="tg-context-message__body">
        <div class="tg-context-message__header">
          <div class="tg-context-message__heading">
            <div class="tg-context-message__context"><span class="tg-badge tg-badge--success">Step ${i + 1} of ${n} · ${st.chapter}</span></div>
            <span class="tg-context-message__title">${st.title}</span>
          </div>${close}
        </div>
        <div class="tg-context-message__main">
          <p class="tg-context-message__description">${st.body}</p>
          <p class="tg-context-message__description tour__why"><b>Why:</b> ${st.why}</p>
          ${st.try ? `<p class="tg-context-message__description tour__why"><b>Try:</b> ${st.try}</p>` : ''}
          <div class="tg-context-message__actions">
            ${b('Back', 'prev', 'tertiary-inverse', i === 0 ? 'disabled' : '')}${b('Minimise', 'min')}
            ${st.do ? b(st.doLabel, 'do') : ''}
            ${st.last ? b('Explore freely', 'exit', 'secondary') : b('Next', 'next', 'secondary')}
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
    const b = e.target.closest('[data-t]'); if (!b) return;
    const k = b.dataset.t;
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
    if (e.key === 'Escape') setMin(!min);
  });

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
        ? `<div class="tg-context-message tg-context-message--auto"><div class="tg-context-message__header"><div class="tg-context-message__heading"><span class="tg-context-message__title">Guided review · 7 min</span></div><div class="tg-context-message__actions">${b('Start', 'start', 'secondary')}</div></div></div>`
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
                <p class="tg-context-message__description">${STEPS.length} short steps through an owner’s tax year and the CPA’s side. About 7 minutes.</p>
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
