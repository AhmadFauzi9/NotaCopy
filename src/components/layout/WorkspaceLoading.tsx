import './workspace-loading.css'

export function WorkspaceLoading() {
 return <div className="workspace-loading" role="status" aria-live="polite" aria-busy="true">
  <div className="workspace-loading-content">
   <img src="/notacopy-icon.png" alt="" width={56} height={56}/>
   <strong>NotaCopy</strong>
   <p>Menyiapkan ruang kerja…</p>
   <span className="workspace-loading-progress" aria-hidden="true"/>
  </div>
 </div>
}
