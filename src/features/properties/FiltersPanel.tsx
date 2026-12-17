import { SelectField, TextField } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import type { PropertyFilters } from '@/types'
import { useAreas } from '@/lib/queries'
import { AMENITIES } from './amenities'
import { purposeLabel, typeLabel } from './labels'

interface Props {
  value: PropertyFilters
  onChange: (next: PropertyFilters) => void
  onClear: () => void
}

export function FiltersPanel({ value, onChange, onClear }: Props) {
  const areas = useAreas().data ?? []
  const set = (patch: Partial<PropertyFilters>) => onChange({ ...value, ...patch, page: 1 })
  const numOrUndef = (s: string) => (s === '' ? undefined : Math.max(0, Number(s)))
  return (
    <div className="space-y-5">
      <SelectField
        label="Purpose"
        value={value.purpose ?? ''}
        onChange={(e) =>
          set({ purpose: (e.target.value || undefined) as PropertyFilters['purpose'] })
        }
      >
        <option value="">Any</option>
        {Object.entries(purposeLabel).map(([k, l]) => (
          <option key={k} value={k}>
            {l}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Property type"
        value={value.type ?? ''}
        onChange={(e) => set({ type: (e.target.value || undefined) as PropertyFilters['type'] })}
      >
        <option value="">Any</option>
        {Object.entries(typeLabel).map(([k, l]) => (
          <option key={k} value={k}>
            {l}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Location"
        value={value.area ?? ''}
        onChange={(e) => set({ area: e.target.value || undefined })}
      >
        <option value="">Anywhere</option>
        {areas.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </SelectField>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Price range (₦)</legend>
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Min"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="0"
            value={value.minPrice ?? ''}
            onChange={(e) => set({ minPrice: numOrUndef(e.target.value) })}
          />
          <TextField
            label="Max"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Any"
            value={value.maxPrice ?? ''}
            onChange={(e) => set({ maxPrice: numOrUndef(e.target.value) })}
          />
        </div>
      </fieldset>
      <SelectField
        label="Bedrooms"
        value={value.bedrooms ?? ''}
        onChange={(e) => set({ bedrooms: numOrUndef(e.target.value) })}
      >
        <option value="">Any</option>
        {[1, 2, 3, 4].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
        <option value="5">5 or more</option>
      </SelectField>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Amenities</legend>
        <div className="grid gap-0.5">
          {AMENITIES.map((a) => {
            const on = value.amenities?.includes(a) ?? false
            return (
              <label key={a} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-5 accent-navy"
                  checked={on}
                  onChange={() => {
                    const cur = value.amenities ?? []
                    const next = on ? cur.filter((x) => x !== a) : [...cur, a]
                    set({ amenities: next.length ? next : undefined })
                  }}
                />
                {a}
              </label>
            )
          })}
        </div>
      </fieldset>
      <Button variant="outline" className="w-full" onClick={onClear}>
        Clear all filters
      </Button>
    </div>
  )
}
