import { usePaperLabel } from '../../../components/ui/use-paper-label'
import { AppSelect } from '../../../components/ui/app-select'
import { needsFreeConfirmation } from '../../../domain/pricingReadiness'
import { answerFollowUp, nextFollowUp, unknownServiceProposal } from '../domain/followUp'
import { itemService } from '../../../domain/invoiceCalculation'
import type { Service } from '../../../domain/models'
import { useEffect, useRef, useState } from 'react'
import { MessageSquareText, Plus, Send, Undo2, X } from 'lucide-react'
import { Button } from '../../../components/ui/button'
import { rupiah } from '../../../lib/format'
import { emptyProposal, isRemovalCommand } from '../domain/parser'
import { parseConversation, type ConversationAction, type ConversationIntent } from '../domain/conversation'
import { proposalForItem, proposalToItem } from '../domain/adapter'
import type { ItemProposal, SmartCatalog, SmartWorkspace } from '../domain/types'
import type { ChatEntry, SmartSession } from '../domain/session'
import { DynamicForm } from './DynamicForm'
import { SmartFormRecord } from './SmartFormRecord'
import { itemCalculation } from '../../../domain/invoiceCalculation'
import type { InvoiceDraftItem } from '../../../domain/invoiceSession'
import { catalogSetupMessage, itemSetupMessage, orderedChatEntries, servicePaperLabel } from '../domain/chatPresentation'
import { PricingSetupNotice } from './PricingSetupNotice'
import { numericInputIssue } from '../domain/numericInput'

interface Props {onSaveService:(service:Service)=>Promise<boolean>;catalog:SmartCatalog;workspace:SmartWorkspace;conversationData:SmartSession;onConversationChange:(next:SmartSession)=>void;onChange:(next:SmartWorkspace)=>void;onCheckout:()=>void;onDraft:()=>void;total:number}
export function SmartInputPanel({onSaveService,catalog,workspace,conversationData,onConversationChange,onChange,onCheckout,onDraft,total}:Props){
  const paperLabel=usePaperLabel()
  const [text,setText]=useState('')
  const textRef=useRef('')
  const setupMessage=catalogSetupMessage(catalog)
  const lastItem=workspace.items.at(-1)
  const itemMessage=lastItem ? itemSetupMessage(lastItem,catalog) : null
  const [payment,setPayment]=useState<{value:string;method:''|'Tunai'|'Transfer'}|null>(null)
  const [choices,setChoices]=useState<(Extract<ConversationIntent,{type:'choose'}>&{itemsFingerprint:string})|null>(null)
  const [history,setHistory]=useState<{before:SmartWorkspace;after:string}[]>([])
  const latest=useRef(workspace), chat=useRef(conversationData)
  useEffect(()=>{latest.current=workspace},[workspace])
  useEffect(()=>{chat.current=conversationData},[conversationData])
  const updateChat=(transform:(s:SmartSession)=>SmartSession)=>{const next=transform(chat.current);chat.current=next;onConversationChange(next)}
  const append=(entries:ChatEntry[])=>updateChat(s=>{const combined=[...s.entries,...entries];let excess=combined.length-40;return {...s,entries:combined.filter(e=>{if(excess>0&&e.form?.state!=='pending'){excess--;return false}return true})}})
  const say=(value:string,from:ChatEntry['from']='app')=>append([{id:crypto.randomUUID(),from,text:value}])
  const pending=conversationData.entries.find(e=>e.form?.state==='pending')
  const log=useRef<HTMLDivElement>(null), follow=useRef(true), forceFollow=useRef(false)
  useEffect(()=>{const e=log.current;if(e&&(follow.current||forceFollow.current)){e.scrollTop=e.scrollHeight;forceFollow.current=false}},[conversationData,payment,choices])
  const apply=(next:SmartWorkspace)=>{const before=structuredClone(latest.current);setHistory(current=>[...current.slice(-9),{before,after:JSON.stringify(next)}]);latest.current=next;onChange(next)}
  const undo=()=>{const entry=history.at(-1);if(!entry||entry.after!==JSON.stringify(latest.current))return;setHistory(current=>current.slice(0,-1));latest.current=entry.before;onChange(entry.before);setPayment(null);setChoices(null);say('Perubahan terakhir diurungkan.')}
  const createForm=(proposal:ItemProposal,editItemId?:string,presentation:'conversation'|'form'='form')=>{const id=crypto.randomUUID();append([{id,from:'app',text:proposal.source,form:{proposal,state:'pending',presentation,...(editItemId?{editItemId}:{})}}]);return id}
  const edit=(id:string)=>{if(chat.current.entries.some(e=>e.form?.state==='pending')){say('Selesaikan usulan sebelumnya dahulu.');return}const item=latest.current.items.find(i=>i.id===id);if(!item)return;forceFollow.current=true;updateChat(s=>({...s,focusedItemId:id}));createForm(proposalForItem(item,true),id)}
  const confirming=useRef(new Set<string>())
  const confirmForm=async(entryId:string,item:InvoiceDraftItem)=>{
    if(confirming.current.has(entryId))return
    const entry=chat.current.entries.find(e=>e.id===entryId)
    if(entry?.form?.state!=='pending'||needsFreeConfirmation(item,catalog.services))return
    if(item.customService&&!catalog.services.some(service=>service.id===item.serviceId)&&!entry.form.editItemId&&!entry.form.proposal.customChoice){updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entryId?{...e,form:{...e.form!,presentation:'conversation',proposal:{...proposalForItem(item),customService:{...item.customService!,price:Number(item.manualUnit||item.customService!.price)}}}}:e)}));return}
    const old=entry.form.editItemId?latest.current.items.find(i=>i.id===entry.form!.editItemId):undefined
    if(entry.form.editItemId&&!old){updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entryId?{...e,form:{...e.form!,state:'cancelled'}}:e)}));say('Item sudah tidak ada. Usulan dibatalkan.');return}
    if(!old&&latest.current.items.length>=500){say('Maksimal 500 item.');return}
    confirming.current.add(entryId)
    let savedMaster:Service|undefined
    if(entry.form.proposal.customService&&entry.form.proposal.customChoice==='master'){
      const masterId=entry.form.proposal.customService.id.replace(/^once-/,'custom-')
      const existingService=catalog.services.find(s=>s.id===masterId)
      const service=existingService??{...entry.form.proposal.customService,price:Number(item.manualUnit||entry.form.proposal.customService.price),id:masterId,code:'SI-'+masterId.slice(-8).toUpperCase()}
      if(!existingService&&!await onSaveService(service)){updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entryId?{...e,form:{...e.form!,presentation:'conversation',proposal:{...e.form!.proposal,customChoice:undefined}}}:e)}));confirming.current.delete(entryId);say('Layanan belum tersimpan. Pilih lagi untuk mencoba; item belum ditambahkan.');return}
      if(chat.current.entries.find(e=>e.id===entryId)?.form?.state!=='pending')return
      item={...item,serviceId:service.id,customService:undefined,freePriceConfirmation:item.freePriceConfirmation?.replace(item.serviceId,service.id)}
      // Katalog baru diteruskan provider pada render berikutnya; snapshot memakai layanan yang baru berhasil disimpan.
      savedMaster=service
    }
    const applied=old?{...item,id:old.id,discountType:old.discountType,discount:old.discount}:item
    const calculationCatalog=savedMaster?[...catalog.services.filter(s=>s.id!==savedMaster!.id),savedMaster]:catalog.services
    const name=itemService(applied,calculationCatalog)?.name??'Layanan'
    const result=itemCalculation(applied,calculationCatalog)
    apply({...latest.current,items:old?latest.current.items.map(i=>i.id===old.id?applied:i):[...latest.current.items,applied]})
    updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entryId?{...e,form:{...e.form!,proposal:proposalForItem(applied),state:'applied',itemId:applied.id,name,snapshot:result?.snapshot}}:e)}))
    say(`${servicePaperLabel(name,applied.paperSize)}: ${result?.quantity??0} ${result?.snapshot.unit??'unit'} ${old?'diperbarui':'ditambahkan'}.`)
  }
  const cancelForms=()=>{updateChat(s=>({...s,entries:s.entries.map(e=>e.form?.state==='pending'?{...e,form:{...e.form,state:'cancelled'}}:e)}));setPayment(null);setChoices(null)}
  const execute=(intent:ConversationAction)=>{
    const current=latest.current
    if(intent.type==='undo'){undo();return}
    if(intent.type==='cancel'){cancelForms();say('Usulan dibatalkan.');return}
    if(intent.type==='total'){say(`Total nota sementara ${rupiah(total)}.`);return}
    if(intent.type==='resume'){say(current.items.length?`Nota ini berisi ${current.items.length} item. Lanjutkan lewat rekap atau tambahkan layanan.`:'Belum ada nota dalam sesi ini. Buka draft dari Transaksi untuk melanjutkannya.');return}
    if(intent.type==='clarify'){const custom=unknownServiceProposal(chat.current.entries.filter(e=>e.from==='user').at(-1)?.text??'',catalog);if(custom){createForm(custom,undefined,'conversation');return}say(intent.message);return}
    if(intent.type==='items'){
      if(intent.items.length>15){say('Masukkan paling banyak 15 layanan dalam satu pesan.');return}
      if(current.items.length+intent.items.length>500){say('Maksimal 500 item.');return}
      for(const proposal of intent.items)createForm(unknownServiceProposal(proposal.source,catalog)??proposal,undefined,'conversation')
      return
    }
    if(intent.type==='checkout'){say('Periksa pembayaran, lalu Simpan & Cetak.');onCheckout();return}
    if(intent.type==='draft'){say('Gunakan tombol Simpan Draft.');onDraft();return}
    if(intent.type==='customer'){apply({...current,customer:intent.value,customerId:''});say(`Nama pembeli: ${intent.value}.`);return}
    if(intent.type==='notes'){apply({...current,notes:intent.value});say('Catatan pesanan diperbarui.');return}
    if(intent.type==='payment'){
      if(!Number.isSafeInteger(Number(intent.value))||Number(intent.value)<0){say('Gunakan Rupiah bulat minimal 0.');return}
      if(!intent.method){setPayment({value:intent.value,method:''});say(`Uang diterima ${rupiah(Number(intent.value))}. Pilih metodenya.`);return}
      apply({...current,paidAmount:intent.value,method:intent.method});say(`Uang diterima ${rupiah(Number(intent.value))} (${intent.method}). Dicatat setelah nota disimpan.`);return
    }
    if(intent.type==='discount'){
      const value=Number(intent.value),subtotal=current.items.reduce((sum,item)=>sum+(itemCalculation(item,catalog.services)?.total??0),0)
      if(!Number.isSafeInteger(value)||value<0||(intent.kind==='percent'?value>100:value>subtotal)){say('Diskon tidak boleh melebihi tagihan.');return}
      apply({...current,invoiceDiscount:intent.value,invoiceDiscountType:intent.kind});say(`Diskon ${intent.kind==='percent'?value+'%':rupiah(value)} diterapkan pada rekap.`);return
    }
    if(intent.type==='delete'){
      const item=current.items[intent.index];if(!item){say('Item tidak ditemukan.');return}
      updateChat(s=>({...s,entries:s.entries.map(e=>e.form?.state==='pending'&&e.form.editItemId===item.id?{...e,form:{...e.form,state:'cancelled'}}:e)}))
      apply({...current,items:current.items.filter(i=>i.id!==item.id)});say(`${catalog.services.find(s=>s.id===item.serviceId)?.name??'Item'} dikeluarkan dari nota.`);return
    }
    if(intent.type==='correct'){
      const item=current.items[intent.index];if(!item){say('Item tidak ditemukan.');return}
      createForm({...proposalForItem(item,true),...intent.patch,source:'Koreksi item'},item.id,'conversation');return
    }
  }
  const send=(raw:string)=>{
    if(!raw.trim())return
    forceFollow.current=true;textRef.current='';setText('')
    const intent=parseConversation(raw,catalog,latest.current.items,chat.current.focusedItemId)
    if(intent.type==='undo'){cancelForms();undo();return}
    if(isRemovalCommand(raw)){
      say(raw,'user');setChoices(null)
      // Bersihkan hanya usulan keliru dari perintah hapus pada sesi versi lama.
      updateChat(s=>({...s,entries:s.entries.map(e=>e.form?.state==='pending'&&isRemovalCommand(e.form.proposal.source)?{...e,form:{...e.form,state:'cancelled'}}:e)}))
      if(intent.type==='choose')setChoices({...intent,itemsFingerprint:JSON.stringify(latest.current.items)})
      else execute(intent)
      return
    }
    const pendingEntry=chat.current.entries.find(e=>e.form?.state==='pending')
    if(pendingEntry?.form?.presentation==='conversation'&&intent.type!=='cancel'){
      const proposal=pendingEntry.form.proposal,question=nextFollowUp(proposal,catalog,true)
      say(raw,'user')
      const numericIssue=question?.slot==='itemName'?null:numericInputIssue(raw,catalog)
      if(numericIssue){say(numericIssue);return}
      if(/^(edit isian|ubah tarif)$/i.test(raw.trim())){updateChat(s=>({...s,entries:s.entries.map(e=>e.id===pendingEntry.id?{...e,form:{...e.form!,presentation:'form'}}:e)}));return}
      let next=answerFollowUp(proposal,raw,catalog,true)
      if(!next){
        const correction=parseConversation(raw,catalog,[proposalToItemSafe(proposal)],undefined)
        if(correction.type==='correct')next={...proposal,...correction.patch,issue:undefined}
      }
      if(!next){say(question?.slot==='service'?'Ketuk nama layanan di pilihan, atau tulis kode layanannya.':question?.slot==='side'?'Pilih Satu sisi atau Dua sisi. Bisa juga tulis “3 halaman dua sisi”.':question?.question??'Pilih Edit isian untuk memeriksa.');return}
      updateChat(s=>({...s,entries:s.entries.map(e=>e.id===pendingEntry.id?{id:e.id,from:'app',text:question?.question??''}:e)}))
      createForm(next,pendingEntry.form.editItemId,'conversation')
      return
    }
    say(raw,'user')
    if(intent.type==='cancel'){execute(intent);return}
    if(chat.current.entries.some(e=>e.form?.state==='pending')||payment){say('Lengkapi atau batalkan usulan sebelumnya.');return}
    setChoices(null)
    if(intent.type==='choose'){setChoices({...intent,itemsFingerprint:JSON.stringify(latest.current.items)});say(intent.message);return}
    execute(intent)
  }
  function proposalToItemSafe(proposal:ItemProposal):InvoiceDraftItem { try{return proposalToItem(proposal,catalog)}catch{return {id:'pending',serviceId:proposal.serviceId,paperSize:proposal.paperSize,mode:proposal.mode,quantity:proposal.quantity||proposal.single,doubleQuantity:proposal.double,pages:proposal.pages,copies:proposal.copies,sidedness:proposal.side==='duplex'?'duplex':'single',manualSingle:proposal.manualSingle,manualDouble:proposal.manualDouble,manualUnit:proposal.manualUnit,discount:'0',discountType:'amount'}} }
  useEffect(()=>{
    const entry=chat.current.entries.find(e=>e.form?.state==='pending')
    if(entry?.form?.presentation==='conversation'&&!nextFollowUp(entry.form.proposal,catalog,true)){
      try{void confirmForm(entry.id,proposalToItem(entry.form.proposal,catalog))}catch{/* Pertahankan usulan sampai input valid. */}
    }
  })
  const canUndo=history.length>0&&history.at(-1)?.after===JSON.stringify(workspace)
  return <section className="smart-input-panel" aria-label="Smart Input">
    <header><h2><MessageSquareText size={17}/>Percakapan</h2><div className="smart-header-actions"><button data-action="neutral" type="button" className="icon-button" aria-label="Undo Smart Input" title="Urungkan perubahan" disabled={!canUndo} onClick={undo}><Undo2 size={17}/></button><button data-action="neutral" type="button" className="icon-button" aria-label="Bersihkan percakapan" title="Bersihkan percakapan" disabled={!conversationData.entries.length} onClick={()=>{updateChat(()=>({version:1,entries:[]}));setHistory([]);setPayment(null);setChoices(null)}}><X size={17}/></button></div></header>
    <div ref={log} className="smart-conversation" onScroll={()=>{const e=log.current;if(e)follow.current=e.scrollHeight-e.scrollTop-e.clientHeight<50}}>
      <div role="log" aria-live="polite" aria-label="Percakapan nota" className="smart-message-list">
        {setupMessage&&<PricingSetupNotice message={setupMessage}/>}
        {!setupMessage&&!conversationData.entries.length&&<div className="smart-help"><p>Contoh: Fotokopi A4 50 lembar satu sisi.</p><p>Item masuk rekap. Konfirmasikan pembayaran sebelum menyimpan.</p></div>}
        {orderedChatEntries(conversationData.entries).map(entry=>entry.divider?<div key={entry.id} className="flex items-center gap-2.5 my-2 text-[11px] font-medium text-slate-400" role="separator"><span className="h-px flex-1 bg-slate-200"/><span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 whitespace-nowrap">{entry.text}</span><span className="h-px flex-1 bg-slate-200"/></div>:entry.form?entry.form.state==='pending'?entry.id===pending?.id?entry.form.presentation==='conversation'?<div className="smart-follow-up" key={entry.id} aria-label="Lengkapi lewat percakapan"><p>{nextFollowUp(entry.form.proposal,catalog,true)?.question??'Menambahkan item...'}</p><div className="smart-quick-replies">{nextFollowUp(entry.form.proposal,catalog,true)?.replies.filter(reply=>!['Edit isian','Batal'].includes(reply)).map(reply=><Button variant="outline" key={reply} onClick={()=>send(reply)}>{catalog.paperSizes.some(p=>p.name===reply)?paperLabel(reply):reply}</Button>)}<button data-action="edit" type="button" className="smart-text-button" onClick={()=>updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entry.id?{...e,form:{...e.form!,presentation:'form'}}:e)}))}>Edit isian</button><button data-action="neutral" type="button" className="smart-text-button" onClick={()=>send('batal')}>Batal</button></div></div>:<DynamicForm key={entry.id} proposal={entry.form.proposal} catalog={catalog} onApply={(item,proposal)=>{updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entry.id?{...e,form:{...e.form!,proposal}}:e)}));void confirmForm(entry.id,item)}} onCancel={()=>{updateChat(s=>({...s,entries:s.entries.map(e=>e.id===entry.id?{...e,form:{...e.form!,state:'cancelled'}}:e)}));say('Usulan layanan dibatalkan.')}}/>:<p className="smart-help" key={entry.id}>Usulan berikutnya menunggu.</p>:<SmartFormRecord key={entry.id} entry={entry} items={workspace.items} catalog={catalog} onEdit={edit}/>:<p key={entry.id} className={`smart-message ${entry.from}`}>{entry.text}</p>)}
        {!setupMessage&&itemMessage&&!pending&&<PricingSetupNotice message={itemMessage} serviceId={lastItem?.serviceId} paperSize={lastItem?.paperSize}/>}
      </div>
      {choices&&<div className="smart-dynamic-form" aria-label="Klarifikasi perintah"><strong>{choices.message}</strong>{choices.choices.map((choice,index)=><Button key={index} variant="outline" onClick={()=>{setChoices(null);forceFollow.current=true;if(choices.itemsFingerprint!==JSON.stringify(latest.current.items)){say('Isi nota sudah berubah. Ketik ulang perintah agar itemnya tepat.');return}execute(choice.action)}}>{choice.label}</Button>)}<Button variant="outline" onClick={()=>setChoices(null)}>Batal</Button></div>}
      {payment&&<form className="smart-dynamic-form" onSubmit={e=>{e.preventDefault();if(payment.method){apply({...latest.current,paidAmount:payment.value,method:payment.method});setPayment(null);say(`Uang diterima ${rupiah(Number(payment.value))} disiapkan pada nota.`)}}}><strong>Uang diterima {rupiah(Number(payment.value))}</strong><label className="field"><span>Metode pembayaran</span><AppSelect aria-label="Metode pembayaran" value={payment.method} onChange={e=>setPayment({...payment,method:e.target.value as typeof payment.method})}><option value="">Pilih metode</option><option>Tunai</option><option>Transfer</option></AppSelect></label><div className="smart-form-actions"><Button type="button" variant="outline" onClick={()=>setPayment(null)}>Batal</Button><Button disabled={!payment.method}>Gunakan pembayaran</Button></div></form>}
    </div>
    <form className="smart-message-form" onSubmit={e=>{e.preventDefault();send(textRef.current)}}><button data-action="neutral" type="button" className="icon-button" aria-label="Pilih layanan lewat form" title="Pilih layanan lewat form" disabled={!!pending||!!payment||!catalog.services.some(s=>s.active)} onClick={()=>{forceFollow.current=true;createForm(emptyProposal())}}><Plus size={20}/></button><label className="field"><span className="sr-only">Pesan transaksi</span><textarea maxLength={4000} rows={1} value={text} onChange={e=>{textRef.current=e.target.value;setText(e.target.value)}} placeholder="Tulis layanan dan jumlah…"/></label><Button type="submit" onPointerDown={e=>{if(e.isPrimary&&e.button===0)e.preventDefault()}} aria-label="Kirim" title="Kirim" disabled={!text.trim()}><Send size={17}/><span>Kirim</span></Button></form>
  </section>
}
