/* Guided review for Relay Tax. A reviewer-only layer, kept apart from the product:
   it only loads its panel when the URL has ?tour=N, and it styles itself distinctly (tour.css).
   Each step sets a scenario (?s=), a route (#…), a spotlight target and a short narration. */
(() => {
  const STEPS = [
    { s: 'new', h: 'accounts', t: '.tg-banner--info', chapter: 'The problem',
      title: 'Owners pay a CPA to file, then they’re alone for 11 months',
      body: '90% of small business owners use a paid preparer, but only about 39% talk to them monthly. 35% were caught off guard by a tax bill, and 65% of those couldn’t pay it in cash.',
      why: 'Relay already holds the money, the transactions and a Tax account. It just doesn’t know the target yet.' },
    { s: 'new', h: 'tax', t: '.found', chapter: 'New user',
      title: 'Show value before asking for anything',
      body: 'Before setup, Relay has already found 3 IRS payments this year. The first-run page leads with that, then asks for one number.',
      why: 'Adoption is the riskiest step. Proof that Relay is already watching makes setup feel worth a minute.' },
    { s: 'new', h: 'tax/setup', t: '.tg-page-layout__content .tg-card', chapter: 'New user',
      title: 'Setup: 5 short steps, about a minute',
      body: 'Last year’s total tax (or upload the return), two checks, your CPA, and reminders. Try Continue with the field empty to see the error state, or use Upload return.',
      why: 'The IRS safe harbor needs only last year’s tax, so Relay can protect owners from penalties without any personal tax data. First-year owners branch to their CPA.',
      try: 'Click Start, then Upload return' },
    { s: 'short', h: 'tax', t: '.hero', chapter: 'Returning user',
      title: 'One answer: am I covered?',
      body: 'The page leads with the gap. $6,150 of $7,800, $1,650 to go, and one primary action. The CPA and to-dos sit in the side pane.',
      why: 'Owners check the bank app daily. The meter turns a vague worry into one number and one move.',
      do: '[data-topup]', doLabel: 'Open the transfer' },
    { s: 'short', h: 'tax', t: '.hero__source', chapter: 'Trust',
      title: 'Every number shows where it came from',
      body: '“Why this number” explains the safe harbor and keeps a history of every change, including targets set by the CPA.',
      why: 'The bank prepares and the CPA decides. Estimates, not tax advice, with the source one click away.',
      do: '[data-history]', doLabel: 'Open Why this number' },
    { s: 'short', h: 'tax', t: 'section:has(.stepper)', chapter: 'Returning user',
      title: 'Payments are found, not uploaded',
      body: 'When an IRS payment posts (it shows as USATAXPYMT), Relay marks the quarter paid. The stepper is the single record of the year, with icon and text for every status.',
      why: 'Only a bank can do this. No screenshots for the CPA, no “did I pay Q3?”.' },
    { s: 'short', h: 'tax', t: 'section:has(.range)', chapter: 'AI, carefully',
      title: 'AI explains; a fixed formula computes',
      body: 'Profit is up 31%, so April will likely bring a $9,000–$14,000 balance. Shown as a range, labelled as an estimate, with “How we estimate this”.',
      why: 'Purple marks AI-written content only. Penalty protection never depends on the AI estimate.',
      do: '[data-setaside="0.22"]', doLabel: 'Save 22% instead' },
    { s: 'cantcover', h: 'tax', t: '.hero__actions', chapter: 'Hard moments',
      title: 'When the money isn’t there',
      body: 'Operating has $900 and the gap is $1,650. Instead of a dead end, Relay offers to pay what you have now and the rest later, with the estimated cost, or to ask the CPA.',
      why: '65% of owners hit by a surprise bill couldn’t pay it in cash. Calm and honest, with no credit upsell.',
      do: '[data-options]', doLabel: 'See the options' },
    { s: 'short', h: 'tax/books', t: '.q-card', chapter: 'Getting ready',
      title: 'Quick questions, one at a time',
      body: 'Relay asks only what it can’t know: was this equipment, did you pay yourself. 4 questions, about 30 seconds, and it remembers your answers next time.',
      why: 'This replaces the March spreadsheet of “what is this?” from the CPA.',
      do: '[data-answer]', doLabel: 'Answer one' },
    { s: 'short', h: 'tax/package', t: '.tg-page-layout__pane', chapter: 'Getting ready',
      title: 'The package builds itself, and stays yours',
      body: 'Grouped by what needs you. The CPA’s access is spelled out: can see, can change the target, can’t move money. Everything exports to QuickBooks, CSV or PDF.',
      why: 'Collecting documents is CPAs’ #1 workflow problem. And when Bench shut down in 2024, owners lost their books. Portability is a promise here.' },
    { s: 'april', h: 'tax', t: '.split', chapter: 'Closing the year',
      title: 'April: two payments on the same day',
      body: 'Maya filed. The 2026 balance ($11,240) and the first 2027 payment ($11,671) are both due Apr 15. Relay shows both, not just one.',
      why: 'This is the moment owners dread most. Paying both closes 2026 and sets the 2027 target automatically.' },
    { s: 'year2', h: 'tax', t: '.hero', chapter: 'Year 2',
      title: 'Nothing to set up again',
      body: 'The 2027 target came from the 2026 return: 110%, because income passed $150,000. Covered for Jun 15. The April estimate waits until there’s enough 2027 data.',
      why: 'Retention: the product gets easier every year, and leaving means losing your tax year.' },
    { s: 'cpanew', h: 'portal', t: '.tg-banner--info', chapter: 'The CPA',
      title: 'The CPA joins by invite',
      body: 'Maya sees exactly what she’ll get before accepting: view the Tax page and package, set the target, never move money.',
      why: 'About 40% of Relay’s business comes through accountants. Relay Tax makes the CPA an ally, not a competitor.',
      do: '[data-accept]', doLabel: 'Accept the invite' },
    { s: 'short', h: 'portal/ortiz', t: '.kpis', chapter: 'The CPA',
      title: 'The CPA’s view: status first, then the work',
      body: 'Payment status, target and the April outlook up top. Change target opens a side panel with federal and state targets, a note to the owner, and the history.',
      why: 'The CPA keeps the advice role. When she saves, the owner sees “Set by Maya Chen, CPA”.',
      do: '[data-cpatarget]', doLabel: 'Change the target' },
    { s: 'short', h: 'messages/maya', t: '.chat-card', chapter: 'Messages',
      title: 'Messages are their own place',
      body: 'Owner and CPA share one conversation per client, in a Messages area on both sides with unread counts in the nav. “Ask Maya first” on the can’t-cover screen lands here with the situation written and tagged with the payment it’s about.',
      why: 'Chasing clients for documents is CPAs’ biggest repeated cost. Conversations that sit next to the numbers replace the email back-and-forth.' },
    { s: 'short', h: 'portal', t: '.tbl-wrap', chapter: 'The CPA',
      title: 'Busy season, across every client',
      body: 'Select clients to remind them or download packages in one go. “Remind 2 short” nudges everyone short for Jan 15.',
      why: 'CPA exam candidates fell by about a third in 2024. Firms will favour clients who arrive pre-cleaned.' },
    { s: 'short', h: 'tax', t: null, chapter: 'Wrap up',
      title: 'Relay does the year. Your CPA signs.',
      body: 'North star: the share of owners covered on every due date. Next: 6–8 owner and CPA interviews to test the riskiest assumption, that owners act on a bank-shown target.',
      why: 'Explore freely from here. Every state has its own link in STATES.md.', last: true },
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
          <p class="tg-context-message__description tour__why"><b>Why it matters.</b> ${st.why}</p>
          ${st.try ? `<p class="tg-context-message__description tour__why"><b>Try it.</b> ${st.try}</p>` : ''}
          <div class="tg-context-message__actions">
            ${b('Back', 'prev', 'tertiary-inverse', i === 0 ? 'disabled' : '')}${b('Minimise', 'min')}
            ${st.do ? b(st.doLabel, 'do') : ''}
            ${st.last ? b('Explore freely', 'exit', 'secondary') : b('Next', 'next', 'secondary')}
          </div>
        </div>
      </div></div>`;
  }

  // spotlight: a separate overlay (ring + numbered tag) tracked over the target every frame,
  // so it never borrows the product's own strokes or colours.
  const ring = document.createElement('div'), tag = document.createElement('div');
  ring.className = 'tour-ring'; tag.className = 'tour-tag tg-badge tg-badge--secondary tg-badge--bold tg-badge--lg'; ring.setAttribute('aria-hidden', 'true'); tag.setAttribute('aria-hidden', 'true');
  document.body.append(ring, tag);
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
    ring.classList.toggle('is-on', !!show); tag.classList.toggle('is-on', !!show);
    if (show) {
      const r = t.getBoundingClientRect(), pad = 8;
      Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
      tag.textContent = `Step ${i + 1} · ${cur().chapter}`;
      // the tag sits on the ring's top edge, like a legend, so it reads as part of the annotation
      const top = r.top - pad - 12 > 66 ? r.top - pad - 12 : r.bottom + pad - 12;
      Object.assign(tag.style, { left: `${Math.max(8, r.left - pad + 16)}px`, top: `${top}px` });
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
        ? `<div class="tg-context-message tg-context-message--auto"><div class="tg-context-message__header"><div class="tg-context-message__heading"><span class="tg-context-message__title">Guided review · 5 min</span></div><div class="tg-context-message__actions">${b('Start', 'start', 'secondary')}</div></div></div>`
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
                <p class="tg-context-message__description">17 steps, about 5 minutes. It walks you through the problem, an owner’s tax year and the CPA’s side, pointing at each part as it goes.</p>
                <div class="tg-context-message__actions">${b('Not now', 'later', 'tertiary-inverse')}${b('Start the review', 'start', 'secondary')}</div>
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
