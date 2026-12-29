import type {DriveScheduleStatus} from './driveSchedule'
export type DriveChange={kind:'account'|'backup'|'schedule';status?:DriveScheduleStatus}
const listeners=new Set<(event:DriveChange)=>void>()
export function notifyDriveChange(event:DriveChange){for(const listener of listeners)listener(event)}
export function subscribeDriveChanges(listener:(event:DriveChange)=>void){listeners.add(listener);return()=>{listeners.delete(listener)}}
