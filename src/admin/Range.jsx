export const RANGES = [[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days']]

export default function Range({ days, setDays, onHero }) {
  return (
    <div role="group" aria-label="Time range" className={`inline-flex flex-wrap gap-1 rounded-2xl border p-1 ${onHero ? 'border-white/35 bg-white/15' : 'border-fg/15'}`}>
      {RANGES.map(([d, label]) => (
        <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}
          className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold ${days === d ? (onHero ? 'bg-white text-[#11666e]' : 'bg-teal text-night') : 'hover:bg-fg/10'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}
