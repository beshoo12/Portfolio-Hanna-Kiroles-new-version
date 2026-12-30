/** The order an accounting learner needs. /accounting/ prints it; the sidebar uses it to say what comes next. */
export const sequence = `
  what-is-accounting accounting-equation debit-and-credit accounting-principles accrual-vs-cash-basis ifrs-ias-overview accounting-policies-estimates-errors
  accounting-cycle-solved-exercise tricky-journal-entries merchandise-entries ledger-and-trial-balance adjusting-entries closing-entries correcting-accounting-errors petty-cash bank-reconciliation receivables-and-doubtful-debts periodic-vs-perpetual-inventory inventory-valuation depreciation-methods disposal-of-fixed-assets partnership-profit-sharing end-of-service-kuwait revenue-recognition-ifrs-15 leases-ifrs-16
  income-statement statement-of-changes-in-equity balance-sheet cash-flow-statement how-financial-statements-connect financial-statements-exercise financial-ratios horizontal-vertical-analysis
  financial-vs-managerial cost-accounting-introduction manufacturing-cost-statement contribution-margin break-even-analysis relevant-costs-decisions cash-budget standard-costing-variances
`.trim().split(/\s+/);
/** An article missing from the list goes to the end. */
export const place = (id: string) => (sequence.includes(id) ? sequence.indexOf(id) : sequence.length);
