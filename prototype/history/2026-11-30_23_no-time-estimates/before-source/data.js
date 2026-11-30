/* Relay Tax prototype data. All business data is fictional.
   Rules: IRS Topic 306, Pub 505 (2026), Form 2210 instructions, 1099-MISC/NEC instructions (12/2026).
   Scenarios are picked with ?s=… (see STATES.md). The product UI never mentions them. */
window.TAX = (() => {
  const owner = { name: 'Sam Ortiz', first: 'Sam', initials: 'SO', business: 'Ortiz Studio', legal: 'Ortiz Studio LLC', entity: 'Single-member LLC', state: 'Massachusetts', stateCode: 'MA' };
  const cpa = { name: 'Maya Chen', first: 'Maya', title: 'CPA', firm: 'Northside Tax Co.', initials: 'MC', email: 'maya@northsidetax.example' };

  const q2026 = [
    { q: 'Q1', due: '2026-04-15', paid: '2026-04-14', amount: 7800, statePaid: '2026-04-14' },
    { q: 'Q2', due: '2026-06-15', paid: '2026-06-12', amount: 7800, statePaid: '2026-06-12' },
    { q: 'Q3', due: '2026-09-15', paid: '2026-09-15', amount: 7800, statePaid: '2026-09-15' },
    { q: 'Q4', due: '2027-01-15', paid: null, amount: null },
  ];
  const q2027 = [
    { q: 'Q1', due: '2027-04-15', paid: null, amount: null },
    { q: 'Q2', due: '2027-06-15', paid: null, amount: null },
    { q: 'Q3', due: '2027-09-15', paid: null, amount: null },
    { q: 'Q4', due: '2028-01-15', paid: null, amount: null },
  ];

  const base = {
    today: '2026-11-29',
    taxYear: 2026,
    setupDone: true,
    firstYear: false,
    priorYear: { year: 2025, totalTax: 31200, agi: 138400 },
    cpaStatus: 'linked',            // linked · invited · none
    cpaTarget: null,                 // { fed, state, note, date }
    stateTarget: 1450,               // Massachusetts quarterly (Form 1-ES), set by the CPA
    stateSetBy: 'Maya',
    cpaCanChange: true,              // owner can turn off the CPA's target changes
    taxBalance: 7600,               // covers IRS $7,800 + Massachusetts $1,450 for Jan 15, $1,650 short
    opBalance: 28940,
    setAside: 0.15,
    quarters: q2026,
    plan: null,                      // { now, later, by }
    filing: null,                    // April: { filed, owed, nextTax, nextAgi }
    outlook: { ytd: 171800, ytdPrev: 131100, change: 0.31, low: 9000, high: 14000, at15: 4300, at22: 10100 },
    history: [{ date: '2026-11-02', who: 'Relay', label: 'Safe harbor', amount: 7800, note: '100% of your 2025 tax ($31,200) ÷ 4' }],
    lastViewed: 'Nov 26',
    notifications: [
      { id: 'n1', icon: 'warning', tone: 'warning', title: 'You’re $1,650 short for Jan 15', body: 'Move money to Tax to stay covered.', when: 'Today', href: '#tax' },
      { id: 'n2', icon: 'chat-circle-dots', tone: 'magic', title: '4 quick questions', body: 'About 40 seconds. Keeps your books ready for Maya.', when: 'Nov 21', href: '#tax/books' },
      { id: 'n3', icon: 'eye', tone: 'info', title: 'Maya viewed your package', body: '43% done, ready Feb 1.', when: 'Nov 26', href: '#tax/package' },
      { id: 'n4', icon: 'check-circle', tone: 'success', title: 'Q3 payment found', body: '$7,800 to the IRS from Tax ••2291.', when: 'Sep 15', href: '#tax' },
      { id: 'm1', icon: 'chat-circle-text', tone: 'info', title: 'Maya sent a message', body: 'Package is coming along. When you get a minute…', when: 'Nov 26', href: '#tax/conversation' },
      { id: 'r1n', icon: 'file-arrow-up', tone: 'warning', title: 'Maya requested a document', body: 'Home office measurements', when: 'Nov 26', href: '#tax/documents' },
      { id: 'w1', icon: 'identification-card', tone: 'info', title: 'Kofi Mensah passed $2,000 this year', body: 'He’ll need a 1099-NEC. Request his W-9 now, not in January.', when: 'Mar 12', href: '#tax/1099' },
    ],
    portalInvite: false,
    thread: [
      { from: 'owner', text: 'Hi Maya, I set up the Tax page in Relay. You should see my package there now.', at: 'Nov 12' },
      { from: 'cpa', text: 'Got it, thanks Sam. Package is coming along. When you get a minute, can you answer the 4 quick questions? Saves us a back-and-forth in March.', at: 'Nov 26' },
    ],
    unread: { owner: 1, cpa: 0 },
    // Requests go from the CPA to the owner, answered by a file (kind 'file') or a few fields (kind 'answer'). status: open · review · changes · cant · done · closed · cancelled
    requests: [
      { id: 'r1', name: 'Home office measurements', note: 'Square footage of your office and of the whole home, for the home office deduction.', at: 'Nov 26', due: '2026-12-13', status: 'open', files: [], answers: [], kind: 'answer', fields: [{ label: 'Office', type: 'number', unit: 'sq ft' }, { label: 'Whole home', type: 'number', unit: 'sq ft' }], derive: 'share', log: [['Nov 26', 'Maya asked']] },
      { id: 'r2', name: 'Vehicle mileage log', note: 'Business miles for 2026, with the date and reason for each trip.', at: 'Nov 20', due: '2026-12-04', status: 'review', kind: 'file', fields: [], answers: [], files: ['Mileage 2026.xlsx'], log: [['Nov 20', 'Maya asked'], ['Nov 28', 'Sam added 1 file']] },
    ],
    // Contractors are built from outgoing payments in Relay (payees saved in Contacts), plus anyone the owner adds.
    // Business type comes only from the contractor's W-9, so it's null until one is received.
    contractors: [
      { id: 'lena', name: 'Lena Brooks', role: 'Illustrator', email: 'lena@brooksillustration.example', method: 'ACH', source: 'relay', w9: 'received', type: 'Individual',
        payments: [['2026-02-03', 3200], ['2026-04-18', 2800], ['2026-07-09', 4100], ['2026-09-22', 2400], ['2026-11-04', 1700]] },
      { id: 'kofi', name: 'Kofi Mensah', role: 'Web developer', email: null, method: 'ACH', source: 'relay', w9: 'missing', type: null,
        payments: [['2026-03-12', 2400], ['2026-06-02', 3600], ['2026-10-15', 3600]] },
      { id: 'kmd', name: 'K. Mensah Design', role: 'Web developer', email: 'kofi@kmensah.example', method: 'ACH', source: 'relay', w9: 'missing', type: null, dupOf: 'kofi',
        payments: [['2026-08-08', 1200]] },
      { id: 'brightline', name: 'Brightline Supply Co.', role: 'Paper and materials', email: 'orders@brightlinesupply.example', method: 'ACH', source: 'relay', w9: 'missing', type: null,
        payments: [['2026-05-14', 1480], ['2026-10-01', 1160]] },
      { id: 'ana', name: 'Ana Ruiz', role: 'Copywriter', email: 'ana@anaruiz.example', method: 'ACH', source: 'relay', w9: 'received', type: 'Individual',
        payments: [['2026-05-06', 1100], ['2026-10-02', 750]] },
      { id: 'pixel', name: 'Pixel Print Co.', role: 'Print vendor', email: 'billing@pixelprint.example', method: 'ACH', source: 'relay', w9: 'received', type: 'C corporation',
        payments: [['2026-03-30', 1200], ['2026-08-19', 1300], ['2026-11-10', 900]] },
      { id: 'upwork', name: 'Upwork freelancers', role: '4 people', email: null, method: 'Card', source: 'relay', w9: 'n/a', type: null, cardCount: 11,
        payments: [['2026-12-01', 5120]] },
    ],
    uploads: [{ name: '2025 federal return.pdf', at: 'Nov 2', size: '1.4 MB' }],
    seen: 'Nov 26',
  };

  const scenarios = {
    short: {},
    covered: { taxBalance: 9470, notifications: base.notifications.slice(1) },
    cantcover: { opBalance: 900 },
    paid: {
      today: '2026-12-03', taxBalance: 1240, setAside: 0.22,
      quarters: q2026.map(q => q.q === 'Q4' ? { ...q, paid: '2026-12-02', amount: 7800, statePaid: '2026-12-02' } : q),
      notifications: [{ id: 'n5', icon: 'check-circle', tone: 'success', title: 'Q4 payment found', body: 'All 4 payments for 2026 are done.', when: 'Dec 2', href: '#tax' }, ...base.notifications.slice(1)],
    },
    new: {
      setupDone: false, cpaStatus: 'none', stateTarget: null, stateSetBy: null, history: [], thread: [], unread: { owner: 0, cpa: 0 }, requests: [], uploads: [],
      notifications: [{ id: 'n0', icon: 'sparkle', tone: 'magic', title: 'We found 3 IRS payments this year', body: 'Set your tax target to see if you’re covered for Jan 15.', when: 'Today', href: '#tax/setup' }],
    },
    firstyear: {
      firstYear: true, priorYear: null, history: [],
      thread: [{ from: 'owner', text: 'Hi Maya, this is my first full year. Can you set my quarterly tax target in Relay?', at: 'Nov 20' }, { from: 'cpa', text: 'On it. I’ll look at your numbers this week and set it there.', at: 'Nov 21' }],
      unread: { owner: 0, cpa: 0 }, requests: [],
      quarters: q2026.map(q => ({ ...q, paid: null, amount: null })),
      taxBalance: 9800,
      notifications: [{ id: 'n6', icon: 'hourglass', tone: 'info', title: 'Maya is setting your target', body: 'You asked on Nov 20. We’ll tell you when it’s ready.', when: 'Nov 20', href: '#tax' }],
    },
    nocpa: { cpaStatus: 'none', stateTarget: null, stateSetBy: null, thread: [], unread: { owner: 0, cpa: 0 }, requests: [], notifications: base.notifications.filter(n => !['n3', 'm1', 'r1n'].includes(n.id)) },
    april: {
      today: '2027-04-02', taxBalance: 10100, setAside: 0.22,
      quarters: q2026.map(q => q.q === 'Q4' ? { ...q, paid: '2027-01-12', amount: 7800, statePaid: '2027-01-12' } : q),
      filing: { filed: '2027-03-28', owed: 11240, nextTax: 42440, nextAgi: 186900 },
      notifications: [
        { id: 'a1', icon: 'signature', tone: 'info', title: 'Maya filed your 2026 return', body: '$11,240 is due Apr 15.', when: 'Mar 28', href: '#tax' },
        { id: 'a2', icon: 'calendar-dot', tone: 'warning', title: '$22,911 due Apr 15', body: 'Your balance due plus your first 2027 payment.', when: 'Apr 1', href: '#tax' },
      ],
    },
    year2: {
      today: '2027-05-10', taxYear: 2027, taxBalance: 13400, setAside: 0.25,
      priorYear: { year: 2026, totalTax: 42440, agi: 186900 },
      quarters: q2027.map(q => q.q === 'Q1' ? { ...q, paid: '2027-04-14', amount: 11671, statePaid: '2027-04-14' } : q),
      outlook: null,
      history: [
        { date: '2027-03-28', who: 'Relay', label: 'Safe harbor', amount: 11671, note: '110% of your 2026 tax ($42,440) ÷ 4. Your 2026 AGI passed $150,000.' },
        { date: '2026-11-02', who: 'Relay', label: 'Safe harbor', amount: 7800, note: '100% of your 2025 tax ($31,200) ÷ 4' },
      ],
      notifications: [{ id: 'y1', icon: 'check-circle', tone: 'success', title: 'Q1 2027 payment found', body: '$11,671 to the IRS. You’re on track for Jun 15.', when: 'Apr 14', href: '#tax' }],
      lastViewed: 'May 2',
    },
    // Mar 2027: everything is in, Maya is ready to record the filed return in Relay.
    readytofile: {
      today: '2027-03-24', setAside: 0.22, taxBalance: 14800, answeredAll: true, lastViewed: 'Mar 20',
      quarters: q2026.map(q => q.q === 'Q4' ? { ...q, paid: '2027-01-12', amount: 7800, statePaid: '2027-01-12' } : q),
      requests: [
        { id: 'r1', name: 'Home office measurements', note: 'Square footage of your office and of the whole home.', at: 'Nov 26', due: '2026-12-13', status: 'done', files: [], kind: 'answer', fields: [{ label: 'Office', type: 'number', unit: 'sq ft' }, { label: 'Whole home', type: 'number', unit: 'sq ft' }], derive: 'share', answers: [{ label: 'Office', raw: '180', shown: '180 sq ft' }, { label: 'Whole home', raw: '1,400', shown: '1,400 sq ft' }], log: [['Nov 26', 'Maya asked'], ['Dec 2', 'Sam answered'], ['Dec 3', 'Maya accepted it']] },
        { id: 'r2', name: 'Vehicle mileage log', note: 'Business miles for 2026.', at: 'Nov 20', due: '2026-12-04', status: 'done', kind: 'file', fields: [], answers: [], files: ['Mileage 2026.xlsx'], log: [['Nov 20', 'Maya asked'], ['Nov 28', 'Sam added 1 file'], ['Nov 30', 'Maya accepted it']] },
      ],
      w9AllIn: true, unread: { owner: 0, cpa: 0 },
      notifications: [{ id: 'f0', icon: 'check-circle', tone: 'success', title: 'Your package is complete', body: 'Maya has everything for your 2026 return.', when: 'Feb 1', href: '#tax/documents' }],
    },
    // An S-corp owner: Relay doesn't set the target (payroll withholding covers part of the tax).
    // S-corp owner: payroll withholding (from Gusto) counts toward the safe harbor; estimates cover the rest.
    scorp: {
      entity: 'scorp', taxBalance: 6800, unread: { owner: 0, cpa: 0 },
      payroll: { provider: 'Gusto', annual: 14400, ytd: 13200 },
      quarters: q2026.map(q => q.paid ? { ...q, amount: 4200 } : q),
      history: [{ date: '2026-11-02', who: 'Relay', label: 'Safe harbor minus payroll', amount: 4200, note: '100% of your 2025 tax ($31,200), minus $14,400 your payroll withholds this year, ÷ 4' }],
      notifications: [{ id: 'sc1', icon: 'check-circle', tone: 'success', title: 'Payroll connected', body: 'Gusto withholds $1,200 a month for you. Relay counts it toward your target.', when: 'Nov 2', href: '#tax' }],
    },
    // Partnership: each partner has a personal target from their own return; the Tax account holds separate shares.
    partner: {
      entity: 'partner', unread: { owner: 0, cpa: 0 },
      partnerInfo: { share: 0.6, others: [{ name: 'Lee Park', email: 'lee@ortizstudio.example', share: 0.4, status: 'active', onTrack: true }] },
      notifications: [{ id: 'pt1', icon: 'users-three', tone: 'info', title: 'Lee Park set up their target', body: 'Each partner sees only their own numbers.', when: 'Nov 8', href: '#tax' }],
    },
    cpanew: { portalInvite: true, thread: [], unread: { owner: 0, cpa: 0 }, requests: [] },
  };

  const pick = new URLSearchParams(location.search).get('s') || 'short';
  const s = { ...base, ...(scenarios[pick] || {}) };

  return {
    scenario: scenarios[pick] ? pick : 'short',
    owner, cpa, s,
    accounts: [
      { id: 'operating', name: 'Operating', last4: '4410', role: 'Income lands here' },
      { id: 'tax', name: 'Tax', last4: '2291', role: 'Profit First' },
      { id: 'owner', name: 'Owner’s Comp', last4: '7718', role: 'Profit First', balance: 12400 },
      { id: 'profit', name: 'Profit', last4: '3305', role: 'Profit First', balance: 9850 },
      { id: 'opex', name: 'OpEx', last4: '5521', role: 'Profit First', balance: 14320 },
    ],
    questions: [
      { id: 'q1', date: 'Nov 21', merchant: 'Apple Store', amount: 2480, ask: 'Is this equipment for the business?', hint: 'Maya decides how equipment is treated. Flagging it now saves a question later.', options: ['Yes, business equipment', 'Business supplies', 'Personal'] },
      { id: 'q2', date: 'Nov 18', merchant: 'Transfer to Sam Ortiz ••8812', amount: 4000, ask: 'Did you pay yourself?', hint: 'Owner pay isn’t a business expense, so Maya tracks it separately.', options: ['Yes, I paid myself', 'Expense reimbursement', 'Something else'] },
      { id: 'q3', date: 'Nov 14', merchant: 'Delta Air Lines', amount: 642, ask: 'Was this trip for a client?', hint: '', options: ['Client trip', 'Conference', 'Personal'] },
      { id: 'q4', date: 'Nov 9', merchant: 'Whole Foods', amount: 86.4, ask: 'Business or personal?', hint: '', options: ['Client meeting', 'Office supplies', 'Personal'] },
      // batch 2: arrives from the next week's transactions, after batch 1 is answered
      { id: 'q5', batch: 2, date: 'Dec 2', merchant: 'Figma', amount: 540, ask: 'Is this a business subscription?', hint: 'Software you use for client work is usually a business expense.', options: ['Yes, for the business', 'Personal', 'Something else'] },
      { id: 'q6', batch: 2, date: 'Dec 3', merchant: 'Venmo to K. Lee', amount: 300, ask: 'What was this payment for?', hint: 'If it was for work, Relay adds them to your contractor list.', options: ['Contractor work', 'Reimbursement', 'Personal'] },
      { id: 'q7', batch: 2, date: 'Dec 4', merchant: 'B&H Photo', amount: 1290, ask: 'Is this equipment for the business?', hint: '', options: ['Yes, business equipment', 'Business supplies', 'Personal'] },
    ],
    booksTotal: 1286,
    partners: [
      { firm: 'Northside Tax Co.', who: 'Maya Chen, CPA', focus: 'Creative studios, agencies', reply: 'Replies within 1 business day', clients: 'Works with 140 Relay businesses', fee: 'From $650 · Schedule C' },
      { firm: 'Harbor & Pine Accounting', who: 'Luis Ferreira, EA', focus: 'Trades, contractors', reply: 'Replies within 2 business days', clients: 'Works with 90 Relay businesses', fee: 'From $500 · Schedule C' },
      { firm: 'Ledgerlight CPAs', who: 'Priya Natarajan, CPA', focus: 'Single-member LLCs, S-corps', reply: 'Replies same day', clients: 'Works with 210 Relay businesses', fee: 'From $900 · Schedule C or 1120-S' },
    ],
    otherThreads: {
      bright: { unread: 1, msgs: [{ from: 'owner', text: 'Hi Maya, December is always slow for us. Can we lower the Jan 15 payment?', at: 'Nov 27' }] },
      juno: { unread: 0, msgs: [{ from: 'cpa', text: 'Your Q4 payment came through. You’re all set until April.', at: 'Nov 18' }, { from: 'owner', text: 'Amazing, thank you!', at: 'Nov 18' }] },
    },
    clients: [
      { id: 'fernwood', name: 'Fernwood Landscape', owner: 'Dev Patel', entity: '1120-S', pkg: 0.9, q4: 'covered', q4note: 'Covered', target: 'Relay safe harbor', open: 1, tgt: 3600, bal: 4100, payroll: 9800 },
      { id: 'bright', name: 'Bright Lane Bakery', owner: 'Rosa Lin', entity: 'Schedule C', pkg: 0.41, q4: 'short', q4note: 'Short $3,200', target: 'Relay safe harbor', open: 14, tgt: 5400, bal: 2200 },
      { id: 'kestrel', name: 'Kestrel Physio', owner: 'Amir Haddad', entity: '1065', pkg: 0.85, q4: 'short', q4note: 'Short $800', target: 'You', open: 2, tgt: 6300, bal: 5500,
        partners: [{ name: 'Amir Haddad', share: 0.5, tgt: 3200, bal: 3200 }, { name: 'Nadia Haddad', share: 0.5, tgt: 3100, bal: 2300 }] },
      { id: 'juno', name: 'Juno Photo', owner: 'Jordan Lee', entity: 'Schedule C', pkg: 0.58, q4: 'paid', q4note: 'Paid early', target: 'Relay safe harbor', open: 6, tgt: 3900, bal: 0,
        // share of 2026 profit by IRS installment period (Jan–Mar, Apr–May, Jun–Aug, Sep–Dec)
        season: [0.08, 0.15, 0.41, 0.36] },
    ],
  };
})();
