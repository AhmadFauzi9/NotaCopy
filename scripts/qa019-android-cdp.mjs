import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
export async function connectAndroidQa(){
 const adb='C:/Users/Jipau/AppData/Local/Android/Sdk/platform-tools/adb.exe',pid=execFileSync(adb,['shell','pidof','id.notacopy.app.goal04qa'],{encoding:'utf8',timeout:10000}).trim()
 if(!/^\d+$/.test(pid))throw new Error('Proses NotaCopy QA harus sudah berjalan; helper tidak membuka aplikasi')
 execFileSync(adb,['forward','tcp:9244','localabstract:webview_devtools_remote_'+pid],{timeout:10000})
 return chromium.connectOverCDP('http://127.0.0.1:9244',{timeout:10000})
}
