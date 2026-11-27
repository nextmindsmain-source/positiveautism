export const button = 'btn !min-h-[44px] !px-5 bg-teal text-night text-sm hover:bg-teal-soft disabled:opacity-50'
export const ghost = 'btn !min-h-[44px] !px-5 border border-fg/25 text-sm hover:border-accent disabled:opacity-50'
export const danger = 'btn !min-h-[44px] !px-5 border border-pink text-sm hover:bg-pink hover:text-night'
export const field = 'mt-1 min-h-[46px] w-full rounded-xl border border-fg/25 bg-surface px-4 py-2 text-fg'

// a leading = + - @ would run as a formula in spreadsheet apps
const cell = (v) => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
export function downloadCsv(name, header, rows) {
  const csv = [header.join(','), ...rows.map((r) => r.map(cell).join(','))].join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
