type Sidedness = 'single' | 'duplex'

export function SidednessChoice({ label = 'Sisi cetak', name, value, onChange,compact=false }: { label?: string; name: string; value: Sidedness; onChange: (value: Sidedness) => void;compact?:boolean }) {
  return <fieldset className="field side-choice-field">
    <legend>{label}</legend>
    <div className="side-choice-group" role="radiogroup" aria-label={label}>
      <label className={`side-choice ${value === 'single' ? 'selected' : ''}`}>
        <input aria-label={compact?'Satu sisi':undefined} type="radio" name={name} value="single" checked={value === 'single'} onChange={() => onChange('single')}/>
        <span className="radio-indicator" aria-hidden="true"/><span>{compact?'1':'Satu sisi'}</span>
      </label>
      <label className={`side-choice ${value === 'duplex' ? 'selected' : ''}`}>
        <input aria-label={compact?'Dua sisi':undefined} type="radio" name={name} value="duplex" checked={value === 'duplex'} onChange={() => onChange('duplex')}/>
        <span className="radio-indicator" aria-hidden="true"/><span>{compact?'2':'Bolak-balik'}</span>
      </label>
    </div>
  </fieldset>
}
