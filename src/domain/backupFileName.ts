const pad=(value:number)=>String(value).padStart(2,'0')
export function backupDateTime(date=new Date()){
 if(!Number.isFinite(date.getTime()))throw new Error('Waktu backup tidak valid.')
 return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}-${String(date.getMilliseconds()).padStart(3,'0')}`
}
export function backupFileName(_prefix:string,extension:string,date=new Date(),_id?:string){
 return `NotaCopy_${backupDateTime(date)}.${extension}`
}
