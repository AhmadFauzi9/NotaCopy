type Sidedness = 'single' | 'duplex'

export function SidednessChoice({ label = 'Sisi cetak', name, value, onChange }: { label?: string; name: string; value: Sidedness; onChange: (value: Sidedness) => void }) {
  return <fieldset className="field side-choice-field">
    <legend>{label}</legend>
    <div className="side-choice-group" role="radiogroup" aria-label={label}>
      <label className={`side-choice ${value === 'single' ? 'selected' : ''}`}>
        <input type="radio" name={name} value="single" checked={value === 'single'} onChange={() => onChange('single')}/>
        <span className="radio-indicator" aria-hidden="true"/><span>Satu sisi</span>
      </label>
      <label className={`side-choice ${value === 'duplex' ? 'selected' : ''}`}>
        <input type="radio" name={name} value="duplex" checked={value === 'duplex'} onChange={() => onChange('duplex')}/>
        <span className="radio-indicator" aria-hidden="true"/><span>Bolak-balik</span>
      </label>
    </div>
  </fieldset>
}
