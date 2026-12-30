import { Info } from 'lucide-react'
import { notifyDialog } from '../../platform/appDialog'

export function InfoHint({ title, message }: { title: string; message: string }) {
  return (
    <button data-action="neutral"
      type="button"
      className="inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors shrink-0 cursor-pointer"
      aria-label={`Informasi ${title}`}
      title={title}
      onClick={() => void notifyDialog(title, message)}
    >
      <Info size={15} aria-hidden="true" />
    </button>
  )
}
