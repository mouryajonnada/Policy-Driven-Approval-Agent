/* ── lib/constants.js ── */
export const API_BASE = '/api'

export const CATEGORIES = [
  'Travel', 'Meals', 'Software', 'Office Supplies',
  'Equipment', 'Training', 'Client Entertainment',
]

export const DEPARTMENTS = [
  'Sales', 'Engineering', 'Marketing', 'Finance',
  'HR', 'Operations', 'Legal', 'Product',
]

export const DEFAULT_RULES = [
  'Reject Travel expenses without a receipt',
  'Auto-approve Travel expenses under $500 for Sales',
  'Reject Travel expenses over $1,000 without a receipt',
  'Escalate expenses above $2,000',
  'Auto-approve Meals expenses under $100',
  'Auto-approve Office Supplies expenses under $200',
  'Approve Training expenses under $1,000 for Engineering',
  'Auto-approve Software expenses under $2,000 for Engineering',
  'Escalate Client Entertainment expenses above $500',
  'Auto-approve Travel expenses under $1,000',
]

export const DEFAULT_CLAIMS = [
  { id: 'EXP-001', employee: 'Alice Chen',     department: 'Sales',       category: 'Travel',               amount: 320,  has_receipt: true,  note: '' },
  { id: 'EXP-002', employee: 'Bob Martinez',   department: 'Engineering', category: 'Software',             amount: 1500, has_receipt: true,  note: '' },
  { id: 'EXP-003', employee: 'Carol White',    department: 'Sales',       category: 'Travel',               amount: 1200, has_receipt: false, note: '' },
  { id: 'EXP-004', employee: 'David Kim',      department: 'Marketing',   category: 'Client Entertainment', amount: 2500, has_receipt: true,  note: '' },
  { id: 'EXP-005', employee: 'Eva Johnson',    department: '',            category: 'Meals',                amount: 85,   has_receipt: true,  note: '★ No dept' },
  { id: 'EXP-006', employee: 'Frank Lee',      department: 'Operations',  category: 'Equipment',            amount: 750,  has_receipt: false, note: '★ Policy gap' },
  { id: 'EXP-007', employee: 'Grace Park',     department: 'HR',          category: 'Training',             amount: 400,  has_receipt: true,  note: '' },
  { id: 'EXP-008', employee: 'Henry Wilson',   department: 'Sales',       category: 'Travel',               amount: 480,  has_receipt: false, note: '★ Receipt override' },
  { id: 'EXP-009', employee: 'Isabel Torres',  department: 'Finance',     category: 'Office Supplies',      amount: 120,  has_receipt: true,  note: '' },
  { id: 'EXP-010', employee: 'James Brown',    department: 'Engineering', category: 'Equipment',            amount: 3200, has_receipt: false, note: '' },
  { id: 'EXP-011', employee: 'Karen Davis',    department: 'Sales',       category: 'Meals',                amount: 95,   has_receipt: true,  note: '' },
  { id: 'EXP-012', employee: 'Leo Garcia',     department: 'Marketing',   category: 'Travel',               amount: 890,  has_receipt: true,  note: '' },
  { id: 'EXP-013', employee: 'Maya Patel',     department: 'Engineering', category: 'Training',             amount: 1800, has_receipt: true,  note: '' },
  { id: 'EXP-014', employee: 'Noah Thompson',  department: 'Finance',     category: 'Training',             amount: 650,  has_receipt: false, note: '' },
]

export const DECISION_META = {
  APPROVE:  { label: '✓ APPROVE',  rowCls: 'ok', badgeCls: 'badge-ok' },
  REJECT:   { label: '✗ REJECT',   rowCls: 'rj', badgeCls: 'badge-rj' },
  ESCALATE: { label: '⬆ ESCALATE', rowCls: 'es', badgeCls: 'badge-es' },
}

export const money = (n) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

let seq = 15
export const genClaimId = () => `EXP-${String(seq++).padStart(3, '0')}`
