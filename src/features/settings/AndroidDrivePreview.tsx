import {createAndroidDrivePreview} from '../../platform/androidDrivePreview'
import {useState} from 'react'
import {NativeDriveBackupPanel} from './NativeDriveBackupPanel'

export function AndroidDrivePreview(){
 const [adapter]=useState(createAndroidDrivePreview)
 return <NativeDriveBackupPanel platform="Android" adapter={adapter} preview/>
}
