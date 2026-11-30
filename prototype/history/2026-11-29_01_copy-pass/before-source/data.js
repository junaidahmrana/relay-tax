/* Relay Tax prototype data. All business data is fictional.
   Today is Sun Nov 29, 2026. Tax year 2026. Rules: IRS Topic 306, Pub 505 (2026), Form 2210 instr. */
window.TAX = {
  today: '2026-11-29',
  owner: { name: 'Sam Ortiz', initials: 'SO', business: 'Ortiz Studio', legal: 'Ortiz Studio LLC', entity: 'Single-member LLC', state: 'Massachusetts' },
  cpa: { name: 'Maya Chen', title: 'CPA', firm: 'Northside Tax Co.', initials: 'MC', email: 'maya@northsidetax.example' },

  priorYear: { year: 2025, totalTax: 31200, agi: 138400, fullYear: true, line: 'Form 1040, line 24', agiLine: 'Form 1040, line 11b' },

  accounts: {
    operating: { name: 'Operating', last4: '4410', balance: 28940 },
    tax: { name: 'Tax', last4: '2291', balance: 6150, number: '••••••2291' },
  },
  setAside: 0.15,

  // Federal estimated payments, tax year 2026 (due dates: IRS FAQ / Pub 505 2026)
  quarters: [
    { q: 'Q1', due: '2026-04-15', paid: '2026-04-14', amount: 7800, from: 'Tax ••2291', desc: 'IRS USATAXPYMT' },
    { q: 'Q2', due: '2026-06-15', paid: '2026-06-12', amount: 7800, from: 'Tax ••2291', desc: 'IRS USATAXPYMT' },
    { q: 'Q3', due: '2026-09-15', paid: '2026-09-15', amount: 7800, from: 'Tax ••2291', desc: 'IRS USATAXPYMT' },
    { q: 'Q4', due: '2027-01-15', paid: null, amount: 7800 },
  ],
  state: { name: 'Massachusetts', note: 'Due the same dates. Your CPA sets the state amount.' },

  // April outlook (labelled estimate; business income only)
  outlook: { ytd2026: 171800, ytd2025: 131100, change: 0.31, aprilLow: 9000, aprilHigh: 14000, at15: 4300, at22: 10100 },

  // Quick questions that keep books tax-ready
  questions: [
    { id: 'q1', date: 'Nov 21', merchant: 'Apple Store', amount: 2480, ask: 'Is this equipment for the business?', hint: 'Your CPA decides how equipment is treated. Flagging it now saves a question in March.', options: ['Yes, business equipment', 'Business supplies', 'Personal'] },
    { id: 'q2', date: 'Nov 18', merchant: 'Transfer to Sam Ortiz ••8812', amount: 4000, ask: 'Is this money you paid yourself?', hint: 'Owner draws aren’t expenses. Your CPA keeps them separate.', options: ['Yes, owner draw', 'Reimbursement', 'Something else'] },
    { id: 'q3', date: 'Nov 14', merchant: 'Delta Air Lines', amount: 642, ask: 'Was this trip for a client?', hint: '', options: ['Client trip', 'Conference', 'Personal'] },
    { id: 'q4', date: 'Nov 9', merchant: 'Whole Foods', amount: 86.4, ask: 'Business or personal?', hint: '', options: ['Client meeting', 'Office supplies', 'Personal'] },
  ],
  booksTotal: 1286,

  // 1099-NEC: $2,000 threshold for tax years beginning after 2025 (IRS i1099mec, 12/2026)
  contractors: [
    { name: 'Lena Brooks', role: 'Illustrator', paid: 14200, method: 'ACH', w9: 'received', type: 'Individual' },
    { name: 'Kofi Mensah', role: 'Web developer', paid: 9600, method: 'ACH', w9: 'missing', type: 'Individual' },
    { name: 'Ana Ruiz', role: 'Copywriter', paid: 1850, method: 'ACH', w9: 'received', type: 'Individual' },
    { name: 'Pixel Print Co.', role: 'Print vendor', paid: 3400, method: 'ACH', w9: 'received', type: 'C corporation' },
    { name: 'Upwork freelancers', role: '4 people', paid: 5120, method: 'Card', w9: 'n/a', type: 'Paid by card' },
  ],

  packageItems: [
    { id: 'pl', label: 'Profit and loss, Jan–Dec 2026', icon: 'chart-bar', status: 'auto', note: 'Built from your Relay accounts' },
    { id: 'books', label: 'Categorized transactions', icon: 'list-checks', status: 'questions', note: '' },
    { id: 'draws', label: 'Owner draws', icon: 'hand-coins', status: 'auto', note: '$96,000 so far' },
    { id: 'est', label: 'Estimated tax payments', icon: 'bank', status: 'q4', note: '3 of 4 paid' },
    { id: 'equip', label: 'Equipment purchases', icon: 'camera', status: 'auto', note: '2 flagged · $6,430' },
    { id: '1099', label: '1099s and W-9s', icon: 'identification-card', status: 'w9', note: '' },
    { id: 'stmt', label: 'Bank statements, 12 months', icon: 'file-text', status: 'jan', note: 'December closes Dec 31' },
  ],

  partners: [
    { firm: 'Northside Tax Co.', who: 'Maya Chen, CPA', focus: 'Creative studios, agencies', reply: 'Replies within 1 business day', clients: 'Works with 140 Relay businesses', fee: 'From $650 · Schedule C', yours: true },
    { firm: 'Harbor & Pine Accounting', who: 'Luis Ferreira, EA', focus: 'Trades, contractors', reply: 'Replies within 2 business days', clients: 'Works with 90 Relay businesses', fee: 'From $500 · Schedule C' },
    { firm: 'Ledgerlight CPAs', who: 'Priya Natarajan, CPA', focus: 'Single-member LLCs, S-corps', reply: 'Replies same day', clients: 'Works with 210 Relay businesses', fee: 'From $900 · Schedule C or 1120-S' },
  ],

  // Maya's Partner Portal
  clients: [
    { id: 'ortiz', name: 'Ortiz Studio', owner: 'Sam Ortiz', entity: 'Schedule C', pkg: 0.72, q4: 'short', q4note: 'Short $1,650', target: 'Relay safe harbor', open: 5 },
    { id: 'fernwood', name: 'Fernwood Landscape', owner: 'Dev Patel', entity: '1120-S', pkg: 0.9, q4: 'covered', q4note: 'Covered', target: 'Your target', open: 1 },
    { id: 'bright', name: 'Bright Lane Bakery', owner: 'Rosa Lin', entity: 'Schedule C', pkg: 0.41, q4: 'short', q4note: 'Short $3,200', target: 'Relay safe harbor', open: 14 },
    { id: 'kestrel', name: 'Kestrel Physio', owner: 'Amir Haddad', entity: '1065', pkg: 0.85, q4: 'covered', q4note: 'Covered', target: 'Your target', open: 2 },
    { id: 'juno', name: 'Juno Photo', owner: 'Jordan Lee', entity: 'Schedule C', pkg: 0.58, q4: 'paid', q4note: 'Paid early', target: 'Relay safe harbor', open: 6 },
  ],
};
