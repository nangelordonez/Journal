import { ENERGY_LABELS } from '../../journal/moods.ts'

interface Props {
  value: number | null
  onChange: (energy: number | null) => void
}

/** 1–5 energy level shown as a filling bar. Clicking the selected level clears it. */
export default function EnergyScale({ value, onChange }: Props) {
  return (
    <div className="energy">
      <div className="energy-scale" role="radiogroup" aria-label="Energy level">
        {ENERGY_LABELS.map((label, i) => {
          const level = i + 1
          return (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={value === level}
              aria-label={label}
              title={label}
              className={value !== null && level <= value ? 'energy-step filled' : 'energy-step'}
              onClick={() => onChange(value === level ? null : level)}
            />
          )
        })}
      </div>
      <span className="energy-label caption">{value ? ENERGY_LABELS[value - 1] : 'Not set'}</span>
    </div>
  )
}
