import { paperOptionLabel } from '../../domain/paperSizes'
import { useDemo } from '../../state/demo-context'

export function usePaperLabel() {
 const {settings}=useDemo()
 return (name:string,custom?:readonly [number,number])=>paperOptionLabel(name,settings.preferences.paperDimensionUnit??'mm',custom).replace(/ \u2014 (.*)$/, ' ($1)')
}
