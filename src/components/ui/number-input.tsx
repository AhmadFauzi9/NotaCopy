import { useImperativeHandle, useLayoutEffect, useRef, type ComponentProps } from 'react'
import { normalizeNumberInput } from '../../lib/numberInput'

type NumberInputProps = Omit<ComponentProps<'input'>, 'type' | 'value' | 'defaultValue'> & { value: string | number; emptyAsZero?:boolean }

export function NumberInput({ value, onChange, onBlur, ref, inputMode = 'numeric', emptyAsZero=false, ...props }: NumberInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const externalValue = normalizeNumberInput(String(value))
  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    // Sinkronkan perubahan dari luar (Uang Pas/reset/pilihan layanan), tanpa
    // memaksa nilai lama kembali saat pengguna menghapus angka sementara.
    if (input.current && input.current.value !== externalValue) input.current.value = externalValue
  }, [externalValue])
  return <input {...props} ref={input} type="number" inputMode={inputMode} defaultValue={externalValue}
    onChange={event => {
      const next = normalizeNumberInput(event.currentTarget.value)
      event.currentTarget.value = next
      // Master tarif/dimensi memakai model numerik. Kosong sementara jangan
      // diubah menjadi 0/NaN atau dikirim ke repository; blur kembali ke nilai sah.
      // Model teks tetap menerima kosong (misalnya reset override ke otomatis).
      if (next !== '' || typeof value === 'string') onChange?.(event)
    }}
    onBlur={event => {
      if(emptyAsZero&&event.currentTarget.value.trim()===''){
        event.currentTarget.value='0'
        onChange?.(event)
      }
      if (typeof value === 'number') event.currentTarget.value = externalValue
      onBlur?.(event)
    }} />
}
