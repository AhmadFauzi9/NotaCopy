import {PageBackButton} from '../../components/ui/page-back-button'
import { ServicePaperField } from '../../components/ui/service-paper-field'
import { servicePaper } from '../../domain/servicePaper'
import { AppSelect } from '../../components/ui/app-select'
import { confirmFreePrices } from '../../platform/confirmFreePrices'
import { hasReadyService } from '../../domain/pricingReadiness'
import { NumberInput } from '../../components/ui/number-input'
import { Disclosure } from '../../components/ui/disclosure'
import { fresh, serviceForPaper } from '../../domain/invoiceCalculation'
import { useNavigate } from 'react-router-dom'
import { useMemo, useRef, useState } from 'react'
import { Calculator, RotateCcw, Settings2, TriangleAlert } from 'lucide-react'
import type { CalculationInput } from '../../domain/calculationEngine'
import { calculateCopy, calculatePrint, calculateUnit, parseQuantityInput, validateCalculation } from '../../domain/calculationEngine'
import type { Discount, Service } from '../../domain/models'
import { rupiah } from '../../lib/format'
import { SidednessChoice } from '../../components/ui/SidednessChoice'
import { useDemo } from '../../state/demo-context'

type Mode = 'copy' | 'print' | 'unit'
const emptyService: Service = { id: '', code: '', name: '', category: '', unit: 'layanan', kind: 'unit', price: 0, volumePricingEnabled: false, tiers: [], active: false }
export function CalculatorPage() {
  const navigate = useNavigate()
  const resultPanel=useRef<HTMLElement>(null)
  const { services: allServices, paperSizes } = useDemo()
  const catalog=allServices.filter(service=>service.active)
  const [serviceId, setServiceId] = useState(()=>catalog[0]?.id??'')
  const [selectedPaper, setPaper] = useState('')
  const [mode, setMode] = useState<Mode>(()=>catalog[0]?.kind??'copy')
  const [pages, setPages] = useState('')
  const [side, setSide] = useState<'single' | 'duplex'>('single')
  const [amount, setAmount] = useState('1')
  const fromPages=pages.trim()!==''&&parseQuantityInput(pages)!==0
  const [quantity, setQuantity] = useState('1')
  const [discountType, setDiscountType] = useState<Discount['type']>('amount')
  const [discountValue, setDiscountValue] = useState('0')
  const sourceService = catalog.find(item => item.id === serviceId) ?? catalog[0] ?? emptyService
  const paper=servicePaper(sourceService,paperSizes,selectedPaper)
  const chooseService=(id:string)=>{setServiceId(id);setPaper('')}
  const service = useMemo(() => serviceForPaper(sourceService,paper), [sourceService,paper])
  const input = useMemo((): CalculationInput => {
    const common = { service, discount: { type: discountType, value: parseQuantityInput(discountValue) } as Discount }
    if (service.kind !== 'unit') {
      if(fromPages) return service.kind==='copy'
        ? {...common,kind:'copy',mode:'pages',pages:parseQuantityInput(pages),copies:parseQuantityInput(amount),sidedness:side}
        : {...common,kind:'print',pages:parseQuantityInput(pages),copies:parseQuantityInput(amount),sidedness:side}
      return {...common,service:{...service,kind:'copy'},kind:'copy',mode:'sheets',singleSidedSheets:side==='single'?parseQuantityInput(amount):0,doubleSidedSheets:side==='duplex'?parseQuantityInput(amount):0}
    }
    return { ...common, kind: 'unit', quantity: parseQuantityInput(quantity),  }
  }, [service, discountType, discountValue, fromPages, pages, amount, side, quantity])
  const result = useMemo(() => { try { return input.kind === 'copy' ? calculateCopy(input) : input.kind === 'print' ? calculatePrint(input) : calculateUnit(input) } catch { return null } }, [input])
  const waitingForQuantity=service.kind==='unit'?parseQuantityInput(quantity)===0:parseQuantityInput(amount)===0
  const errors = result||waitingForQuantity ? [] : validateCalculation(input)
  if (!hasReadyService(catalog,paperSizes)) return <main className="page-content"><div className="empty-state"><Calculator size={24} /><header className="page-heading"><div><h1>Kalkulator layanan</h1></div><PageBackButton/></header><p>Tambahkan layanan pada Daftar Layanan terlebih dahulu untuk menghitung tarif.</p><a className="button" href="/layanan">Buka Daftar Layanan</a></div></main>
  return (
    <div className="dashboard calculator-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">PERHITUNGAN LAYANAN</div>
          <h1>Kalkulator layanan</h1>
          <p>Periksa jumlah dan tarif sebelum membuat nota.</p>
        </div>
      <PageBackButton/></div>

      <div className="calc-layout">
        <div className="grid gap-3 min-w-0">
          {/* Card 1: Jenis & Layanan */}
          <section className="panel p-4 grid gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-800">Pilih Layanan</h2>
              <span className="text-xs text-slate-500">Tarif & grosir otomatis</span>
            </div>

            <div className="segmented" role="group" aria-label="Jenis kalkulator">
              {(['copy', 'print', 'unit'] as const).map(itemMode => (
                <button data-action="neutral"
                  key={itemMode}
                  type="button"
                  className={mode === itemMode ? 'selected' : ''}
                  onClick={() => {
                    setMode(itemMode)
                    const found = catalog.find(item => item.kind === itemMode)
                    if (found) chooseService(found.id)
                  }}
                >
                  {itemMode === 'copy' ? 'Fotokopi' : itemMode === 'print' ? 'Print' : 'Jilid / Satuan'}
                </button>
              ))}
            </div>

            <div className={service.kind !== 'unit' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
              <label className="field">
                <span>Layanan</span>
                <AppSelect aria-label="Layanan" value={serviceId} onChange={event => chooseService(event.target.value)}>
                  {catalog.filter(item => item.kind === mode).map(item => (
                    <option key={item.id} value={item.id}>{item.name} · {item.code}</option>
                  ))}
                </AppSelect>
              </label>

              {service.kind !== 'unit' && <ServicePaperField paper={paper}/>}
            </div>
          </section>

          {/* Card 2: Jumlah & Sisi Cetak */}
          <section className="panel p-4 grid gap-3.5">
            <h2 className="text-sm font-semibold text-slate-800">Jumlah &amp; Spesifikasi</h2>

            {service.kind !== 'unit' ? (
              <div className="calculator-unified-input grid gap-3" aria-label="Jumlah dan halaman">
                <div className="grid grid-cols-2 gap-3">
                  <label className="field">
                    <span>{fromPages ? 'Jumlah rangkap' : 'Jumlah lembar'}</span>
                    <NumberInput emptyAsZero
                      aria-label={fromPages ? 'Jumlah rangkap' : 'Jumlah lembar'}
                      min="1"
                      step="1"
                      value={amount}
                      onChange={event => setAmount(event.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span className="whitespace-nowrap">Halaman / dokumen</span>
                    <NumberInput emptyAsZero
                      aria-label="Halaman per dokumen"
                      aria-describedby="calculator-pages-help"
                      min="1"
                      step="1"
                      placeholder="Opsional"
                      value={pages}
                      onChange={event => setPages(event.target.value)}
                    />
                  </label>
                </div>

                <SidednessChoice name="calculator-side" value={side} onChange={setSide} />

                <p id="calculator-pages-help" className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2" role="status">
                  {fromPages
                    ? <>Menghitung <strong>{pages} halaman {'\u00d7'} {amount || '?'} rangkap</strong>.</>
                    : <>Menghitung <strong>{amount || '?'} lembar</strong> {side === 'duplex' ? 'bolak-balik' : 'satu sisi'}.</>}
                </p>
              </div>
            ) : (
              <label className="field">
                <span>Jumlah ({service.unit})</span>
                <NumberInput emptyAsZero min="1" step="1" value={quantity} onChange={event => setQuantity(event.target.value)} />
              </label>
            )}
          </section>

          {/* Card 3: Diskon & Pengaturan Lanjutan */}
          <Disclosure className="calculator-advanced" title="Diskon &amp; harga grosir">
            <div className="calculator-advanced-content">
              <div className="toggle-row calculator-wholesale">
                <div>
                  <div className="calculator-wholesale-title">
                    <strong>Harga grosir</strong>
                    <span className={`badge ${service.volumePricingEnabled ? 'green' : 'gray'}`}>
                      {service.volumePricingEnabled ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <small>Mengikuti tarif {paper} di pengaturan layanan.</small>
                </div>
                <button data-action="neutral"
                  type="button"
                  className="calculator-wholesale-link"
                  onClick={() => navigate(`/pengaturan?${new URLSearchParams({ bagian: 'services', layanan: sourceService.id, kertas: paper, dari: 'kalkulator' })}#harga-grosir`)}
                >
                  <Settings2 size={16} aria-hidden="true" />
                  Atur harga grosir
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="field">
                  <span>Jenis diskon</span>
                  <AppSelect value={discountType} onChange={event => setDiscountType(event.target.value as Discount['type'])}>
                    <option value="amount">Nominal (Rp)</option>
                    <option value="percent">Persentase (%)</option>
                  </AppSelect>
                </label>
                <label className="field">
                  <span>Nilai diskon</span>
                  <NumberInput emptyAsZero min="0" step="1" value={discountValue} onChange={event => setDiscountValue(event.target.value)} />
                </label>
              </div>

              {errors.map((error, index) => (
                <p role="alert" className="calc-error" key={`${error.field}-${index}`}>{error.field}: {error.message}</p>
              ))}
            </div>
          </Disclosure>
        </div>

        {/* Card Kanan: Ringkasan Biaya */}
        <aside ref={resultPanel} tabIndex={-1} aria-label="Hasil perhitungan" className="panel p-4 grid gap-3">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <div className="eyebrow">RINGKASAN BIAYA</div>
              <h2 className="text-base font-bold text-slate-900">Rincian biaya</h2>
            </div>
            <span className="stat-icon blue"><Calculator size={18} /></span>
          </div>

          {result ? (
            <>
              <div className="calc-breakdown">
                <div><span>Layanan</span><strong>{service.name}</strong></div>
                <div><span>Ukuran kertas</span><strong>{paper}</strong></div>
                {service.kind !== 'unit' ? (
                  <>
                    {result.singleSidedSheets > 0 && (
                      <div className="calc-side-detail">
                        <span>Satu sisi</span>
                        <strong>{result.singleSidedSheets} lbr × {rupiah(result.unitPrice)} = {rupiah(result.unitPrice * result.singleSidedSheets)}</strong>
                      </div>
                    )}
                    {result.doubleSidedSheets > 0 && (
                      <div className="calc-side-detail">
                        <span>Dua sisi</span>
                        <strong>{result.doubleSidedSheets} lbr × {rupiah(result.duplexUnitPrice ?? 0)} = {rupiah((result.duplexUnitPrice ?? 0) * result.doubleSidedSheets)}</strong>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="calc-side-detail">
                    <span>Jumlah layanan</span>
                    <strong>{result.quantity} {service.unit} × {rupiah(result.unitPrice)} = {rupiah(result.grossSubtotal)}</strong>
                  </div>
                )}
                <div><span>Total item</span><strong>{result.quantity} {service.unit}</strong></div>
                <div><span>Subtotal</span><strong>{rupiah(result.grossSubtotal)}</strong></div>
                {result.discountAmount > 0 && <div><span>Diskon</span><strong>− {rupiah(result.discountAmount)}</strong></div>}
              </div>

              {result.pricingSource === 'manual' ? (
                <p className="text-xs text-slate-500">Memakai tarif manual untuk sisi yang diubah.</p>
              ) : result.tierMinimumQuantity && result.tierMinimumQuantity > 1 ? (
                <p className="text-xs text-blue-600 bg-blue-50 rounded-lg px-3 py-1.5">Harga grosir mulai {result.tierMinimumQuantity} {service.unit}.</p>
              ) : null}

              <div className="flex items-center justify-between pt-3 border-t border-dashed border-slate-200">
                <span className="text-sm font-medium text-slate-600">Total biaya</span>
                <strong className="text-2xl font-bold text-blue-600">{rupiah(result.total)}</strong>
              </div>

              <button data-action="save"
                type="button"
                className="w-full min-h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                onClick={async () => {
                  const approved = await confirmFreePrices([{
                    ...fresh(service.id, paper),
                    mode: service.kind === 'unit' ? 'sheets' : fromPages ? 'pages' : 'sheets',
                    quantity: service.kind === 'unit' ? quantity : side === 'single' ? amount : '0',
                    doubleQuantity: side === 'duplex' ? amount : '0',
                    pages,
                    copies: amount,
                    sidedness: side,
                    manualSingle: '',
                    manualDouble: '',
                    manualUnit: '',
                    discountType,
                    discount: discountValue,
                  }], catalog)
                  if (!approved) return
                  navigate('/buat-nota', { state: { calculatorItems: approved } })
                }}
              >
                Buat Nota dari hasil ini
              </button>
            </>
          ) : (
            <div className="calc-invalid">
              {waitingForQuantity?<Calculator/>:<TriangleAlert />}
              <strong>{waitingForQuantity?'Isi jumlah untuk menghitung':'Periksa input kalkulator'}</strong>
              <p>{waitingForQuantity?'Masukkan jumlah minimal 1.':'Masukkan bilangan yang valid. Total belum dihitung.'}</p>
              <button data-action="save" type="button" className="button" disabled>Buat Nota dari hasil ini</button>
            </div>
          )}

          <button data-action="neutral"
            type="button"
            className="reset-calc justify-center"
            onClick={() => {
              setPages('')
              setSide('single')
              setAmount('1')
              setQuantity('1')
              setDiscountType('amount')
              setDiscountValue('0')
            }}
          >
            <RotateCcw size={14} />
            Reset input
          </button>
        </aside>
      </div>
    </div>
  )
}

