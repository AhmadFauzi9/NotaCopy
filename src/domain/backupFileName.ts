const pad=(value:number)=>String(value).padStart(2,'0')
export function backupDateTime(date=new Date()){
 if(!Number.isFinite(date.getTime()))throw new Error('Waktu backup tidak valid.')
 const offset=-date.getTimezoneOffset(),sign=offset>=0?'+':'-'
 return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}${sign}${pad(Math.floor(Math.abs(offset)/60))}${pad(Math.abs(offset)%60)}`
}
export function backupFileName(prefix:string,extension:string,date=new Date(),id?:string){
 return `${prefix}-${backupDateTime(date)}${id?'-'+id:''}.${extension}`
}
