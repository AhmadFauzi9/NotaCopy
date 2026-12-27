import { usePaperLabel } from '../../components/ui/use-paper-label'
import { servicePaper, servicePapers } from '../../domain/servicePaper'
import { AppSelect } from '../../components/ui/app-select'
import { confirmFreePrices } from '../../platform/confirmFreePrices'
import { hasReadyService } from '../../domain/pricingReadiness'
import { NumberInput } from '../../components/ui/number-input'
import { Disclosure } from '../../components/ui/disclosure'
import { fresh, serviceForPaper } from '../../domain/invoiceCalculation'
import { useNavigate } from 'react-router-dom'
import { useMemo, useRef, useState } from 'react'
import { Calculator, Info, RotateCcw, Settings2, TriangleAlert } from 'lucide-react'
import type { CalculationInput } from '../../domain/calculationEngine'
import { calculateCopy, calculatePrint, calculateUnit, parseIntegerInput, validateCalculation } from '../../domain/calculationEngine'
import type { Discount, Service } from '../../domain/models'
import { rupiah } from '../../lib/format'
import { SidednessChoice } from '../../components/ui/SidednessChoice'
import { useDemo } from '../../state/demo-context'

type Mode = 'copy' | 'print' | 'unit'
const emptyService: Service = { id: '', code: '', name: '', category: '', unit: 'layanan', kind: 'unit', price: 0, volumePricingEnabled: false, tiers: [], active: false }
export function CalculatorPage() {
  const navigate = useNavigate()
  const paperLabel=usePaperLabel()
  const resultPanel=useRef<HTMLElement>(null)
  const { services: allServices, paperSizes } = useDemo()
  const catalog=allServices.filter(service=>service.active)
  const [serviceId, setServiceId] = useState(()=>catalog[0]?.id??'')
  const [selectedPaper, setPaper] = useState('')
  const [mode, setMode] = useState<Mode>(()=>catalog[0]?.kind??'copy')
  const [pages, setPages] = useState('')
  const [side, setSide] = useState<'single' | 'duplex'>('single')
  const [amount, setAmount] = useState('1')
  const fromPages=pages.trim()!==''
  const [quantity, setQuantity] = useState('1')
  const [discountType, setDiscountType] = useState<Discount['type']>('amount')
  const [discountValue, setDiscountValue] = useState('0')
  const sourceService = catalog.find(item => item.id === serviceId) ?? catalog[0] ?? emptyService
  const paper=servicePaper(sourceService,paperSizes,selectedPaper)
  const availablePapers=servicePapers(sourceService,paperSizes)
  const chooseService=(id:string)=>{setServiceId(id);setPaper('')}
  const service = useMemo(() => serviceForPaper(sourceService,paper), [sourceService,paper])
  const input = useMemo((): CalculationInput => {
    const common = { service, discount: { type: discountType, value: parseIntegerInput(discountValue) } as Discount }
    if (service.kind !== 'unit') {
      if(fromPages) return service.kind==='copy'
        ? {...common,kind:'copy',mode:'pages',pages:Number(pages),copies:Number(amount),sidedness:side}
        : {...common,kind:'print',pages:Number(pages),copies:Number(amount),sidedness:side}
      return {...common,service:{...service,kind:'copy'},kind:'copy',mode:'sheets',singleSidedSheets:side==='single'?Number(amount):0,doubleSidedSheets:side==='duplex'?Number(amount):0}
    }
    return { ...common, kind: 'unit', quantity: Number(quantity),  }
  }, [service, discountType, discountValue, fromPages, pages, amount, side, quantity])
  const result = useMemo(() => { try { return input.kind === 'copy' ? calculateCopy(input) : input.kind === 'print' ? calculatePrint(input) : calculateUnit(input) } catch { return null } }, [input])
  const errors = result ? [] : validateCalculation(input)
  if (!hasReadyService(catalog,paperSizes)) return <main className="page-content"><div className="empty-state"><Calculator size={24} /><h1>Kalkulator layanan</h1><p>Tambahkan layanan pada Daftar Layanan terlebih dahulu untuk menghitung tarif.</p><a className="button" href="/layanan">Buka Daftar Layanan</a></div></main>
  return <div className="dashboard calculator-page"><div className="page-heading"><div><div className="eyebrow">PERHITUNGAN LAYANAN</div><h1>Kalkulator layanan</h1><p>Periksa jumlah dan tarif sebelum membuat nota.</p></div></div><div className="calc-notice"><Info size={17} /><span>Harga mengikuti tarif layanan dan harga grosir yang berlaku.</span></div>
    <div className="calc-layout"><section className="panel calc-form"><div className="panel-heading calc-panel-heading"><div><h2>Hitung layanan</h2><p>Pilih layanan dan jumlah.</p></div><Calculator size={20} className="text-blue-600" /></div><div className="calc-fields"><label className="field"><span>Jenis kalkulator</span><AppSelect aria-label="Jenis kalkulator" value={mode} onChange={event => { const next = event.target.value as Mode; setMode(next); const found = catalog.find(item => item.kind === next); if (found) chooseService(found.id) }}><option value="copy">Fotokopi</option><option value="print">Print</option><option value="unit">Jilid, laminasi, scan, custom</option></AppSelect></label>
    <label className="field"><span>Layanan</span><AppSelect aria-label="Layanan" value={serviceId} onChange={event => chooseService(event.target.value)}>{catalog.filter(item => item.kind === mode).map(item => <option key={item.id} value={item.id}>{item.name} · {item.code}</option>)}</AppSelect></label>
    {service.kind!=='unit' && (availablePapers.length===1?<div className="field"><span>Ukuran kertas layanan</span><strong>{paperLabel(paper)}</strong></div>:<label className="field"><span>Ukuran kertas</span><AppSelect aria-label="Ukuran kertas" value={paper} onChange={event=>setPaper(event.target.value)}>{availablePapers.map(item=><option key={item.id} value={item.name}>{paperLabel(item.name)}</option>)}</AppSelect></label>)}
    {service.kind !== 'unit' && <div className="calculator-unified-input" aria-label="Jumlah dan halaman">
      <div className="calc-two-fields">
        <label className="field"><span>{fromPages?'Jumlah rangkap':'Jumlah lembar'}</span><NumberInput aria-label={fromPages?'Jumlah rangkap':'Jumlah lembar'} min="1" step="1" value={amount} onChange={event=>setAmount(event.target.value)}/></label>
        <label className="field"><span>Halaman per dokumen <small>(opsional)</small></span><NumberInput aria-label="Halaman per dokumen" aria-describedby="calculator-pages-help" min="1" step="1" placeholder="Kosongkan jika menghitung lembar" value={pages} onChange={event=>setPages(event.target.value)}/></label>
      </div>
      <p id="calculator-pages-help" className="calculator-quantity-help">{fromPages?'Jumlah di atas dihitung sebagai rangkap dokumen.':'Kosongkan halaman jika jumlah di atas adalah lembar.'}</p>
      <SidednessChoice name="calculator-side" value={side} onChange={setSide}/>
      <p className="calculator-input-summary" role="status">{fromPages?<>Menghitung <strong>{pages} halaman {'\u00d7'} {amount||'?'} rangkap</strong>.</>:<>Menghitung <strong>{amount||'?'} lembar</strong> {side==='duplex'?'bolak-balik':'satu sisi'}.</>}</p>
    </div>}
    {service.kind === 'unit' && <label className="field"><span>Jumlah ({service.unit})</span><NumberInput min="1" step="1" value={quantity} onChange={event => setQuantity(event.target.value)} /></label>}
    <Disclosure className="calculator-advanced" title="Harga, diskon dan pengaturan lanjutan"><div className="calculator-advanced-content"><div className="toggle-row calculator-wholesale"><div><div className="calculator-wholesale-title"><strong>Harga grosir</strong><span className={`badge ${service.volumePricingEnabled ? 'green' : 'gray'}`}>{service.volumePricingEnabled ? 'Aktif' : 'Nonaktif'}</span></div><small>Mengikuti tarif {paper} di pengaturan layanan.</small></div><button type="button" className="calculator-wholesale-link" onClick={() => navigate(`/pengaturan?${new URLSearchParams({ bagian:'services', layanan:sourceService.id, kertas:paper })}#harga-grosir`)}><Settings2 size={16} aria-hidden="true"/>Atur harga grosir</button></div>
    <div className="calc-two-fields"><label className="field"><span>Jenis diskon</span><AppSelect value={discountType} onChange={event => setDiscountType(event.target.value as Discount['type'])}><option value="amount">Nominal (Rp)</option><option value="percent">Persentase (%)</option></AppSelect></label><label className="field"><span>Nilai diskon</span><NumberInput min="0" step="1" value={discountValue} onChange={event => setDiscountValue(event.target.value)} /></label></div>
    {errors.map((error, index) => <p role="alert" className="calc-error" key={`${error.field}-${index}`}>{error.field}: {error.message}</p>)}
    </div></Disclosure><button type="button" className="calculator-show-result" disabled={!result} onClick={()=>{resultPanel.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});resultPanel.current?.focus({preventScroll:true})}}>Lihat hasil perhitungan</button></div></section>
    <aside ref={resultPanel} tabIndex={-1} aria-label="Hasil perhitungan" className="panel calc-result"><div className="calc-result-title"><span className="stat-icon blue"><Calculator size={19} /></span><div><h2>Rincian biaya</h2><p>{service.name} · {service.code}</p></div></div>{result ? <><div className="calc-breakdown"><div><span>Layanan</span><strong>{service.name}</strong></div><div><span>Ukuran kertas</span><strong>{paper}</strong></div>{service.kind !== 'unit' ? <>{result.singleSidedSheets>0&&<div className="calc-side-detail"><span>Satu sisi</span><strong>{result.singleSidedSheets} lembar × {rupiah(result.unitPrice)} = {rupiah(result.unitPrice*result.singleSidedSheets)}</strong></div>}{result.doubleSidedSheets>0&&<div className="calc-side-detail"><span>Dua sisi</span><strong>{result.doubleSidedSheets} lembar × {rupiah(result.duplexUnitPrice??0)} = {rupiah((result.duplexUnitPrice??0)*result.doubleSidedSheets)}</strong></div>}</> : <div className="calc-side-detail"><span>Jumlah layanan</span><strong>{result.quantity} {service.unit} × {rupiah(result.unitPrice)} = {rupiah(result.grossSubtotal)}</strong></div>}<div><span>Jumlah keseluruhan</span><strong>{result.quantity} {service.unit}</strong></div><div><span>Subtotal</span><strong>{rupiah(result.grossSubtotal)}</strong></div>{result.discountAmount>0&&<div><span>Diskon</span><strong>− {rupiah(result.discountAmount)}</strong></div>}{result.pricingSource==='manual'?<p className="settings-help">Memakai tarif manual untuk sisi yang diubah.</p>:result.tierMinimumQuantity&&result.tierMinimumQuantity>1?<p className="settings-help">Harga grosir mulai {result.tierMinimumQuantity} {service.unit}.</p>:null}</div><div className="calc-total"><span>Total</span><strong>{rupiah(result.total)}</strong></div><div className="snapshot-info technical-hidden"><Info size={15} /><span>Snapshot demo menyimpan tarif dan harga grosir terpilih agar perubahan master tidak menghitung ulang transaksi lama.</span></div><details className="snapshot-details technical-hidden"><summary>Lihat snapshot tarif</summary><pre>{JSON.stringify(result.snapshot, null, 2)}</pre></details></> : <div className="calc-invalid"><TriangleAlert /><strong>Periksa input kalkulator</strong><p>Masukkan bilangan yang valid. Total belum dihitung.</p></div>}{result && <button className="primary-create" onClick={async()=>{const approved=await confirmFreePrices([{...fresh(service.id,paper),mode:service.kind==='unit'?'sheets':fromPages?'pages':'sheets',quantity:service.kind==='unit'?quantity:side==='single'?amount:'0',doubleQuantity:side==='duplex'?amount:'0',pages,copies:amount,sidedness:side,manualSingle:'',manualDouble:'',manualUnit:'',discountType,discount:discountValue}],catalog);if(!approved)return;navigate('/buat-nota',{state:{calculatorItems:approved}})}}>Buat Nota dari hasil ini</button>}<button className="reset-calc" onClick={() => { setPages(''); setSide('single'); setAmount('1'); setQuantity('1'); setDiscountType('amount'); setDiscountValue('0') }}><RotateCcw size={14} />Reset input</button></aside></div></div>
}

