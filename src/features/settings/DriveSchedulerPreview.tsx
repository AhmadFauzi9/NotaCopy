import {useState} from 'react'
import {createDriveSchedulePreview} from '../../platform/driveSchedulePreview'
import {DriveSchedulePanel} from './DriveSchedulePanel'
export function DriveSchedulerPreview(){
 const [adapter]=useState(createDriveSchedulePreview)
 return <><p className="settings-inline-notice">Pratinjau jadwal terisolasi. Tidak membaca data usaha, tidak menghubungi Google, dan tidak menjalankan backup.</p><DriveSchedulePanel adapter={adapter} connected preview/></>
}
