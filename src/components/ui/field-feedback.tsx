import { CircleAlert, CircleCheck, Info } from 'lucide-react'
export function FieldFeedback({children,tone='error',id}:{children:React.ReactNode;tone?:'error'|'warning'|'success'|'info';id?:string}) {
 const Icon=tone==='success'?CircleCheck:tone==='error'||tone==='warning'?CircleAlert:Info
 return <div id={id} className={`field-feedback field-feedback-${tone}`} role={tone==='error'||tone==='warning'?'alert':'status'}><Icon size={14} aria-hidden="true"/><span>{children}</span></div>
}
