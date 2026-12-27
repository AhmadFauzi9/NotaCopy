import { useEffect, useRef, useState } from 'react'
import { Mic, Square, X } from 'lucide-react'
import { Button } from '../../../components/ui/button'
import { offlineSpeech } from '../platform/speechToText'

export function VoiceInput() {
  const [state, setState] = useState<'idle' | 'permission' | 'recording' | 'ready' | 'error'>('idle')
  const [message, setMessage] = useState('Transkripsi offline belum tersedia. Rekam hanya untuk memeriksa mikrofon; gunakan teks untuk nota.')
  const [seconds, setSeconds] = useState(0)
  const [url, setUrl] = useState('')
  const stream = useRef<MediaStream | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const audioUrl = useRef('')
  const generation = useRef(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const release = () => {
    stream.current?.getTracks().forEach(track => track.stop()); stream.current = null
    if (timer.current) clearInterval(timer.current)
    timer.current = null
  }
  const cancel = () => {
    generation.current++
    if (recorder.current?.state === 'recording') recorder.current.stop()
    recorder.current = null
    release()
    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current)
    audioUrl.current = ''; setUrl(''); setSeconds(0); setState('idle')
  }
  useEffect(() => {
    const requestGeneration = generation
    const hide = () => { if (document.hidden) cancel() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      requestGeneration.current++
      document.removeEventListener('visibilitychange', hide)
      if (recorder.current?.state === 'recording') recorder.current.stop()
      stream.current?.getTracks().forEach(track => track.stop())
      if (timer.current) clearInterval(timer.current)
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current)
    }
  }, [])
  const start = async () => {
    cancel()
    const request = ++generation.current
    setState('permission')
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('Perekaman belum didukung perangkat ini. Gunakan input teks.')
      const next = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      if (request !== generation.current) { next.getTracks().forEach(track => track.stop()); return }
      stream.current = next
      const audio = new MediaRecorder(next)
      recorder.current = audio
      const chunks: Blob[] = []
      audio.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
      audio.onerror = () => { release(); if (request === generation.current) { setState('error'); setMessage('Rekaman gagal. Coba lagi atau gunakan teks.') } }
      audio.onstop = () => {
        release()
        if (request !== generation.current) return
        const blob = new Blob(chunks, { type: audio.mimeType })
        if (!blob.size) { setState('error'); setMessage('Rekaman kosong. Coba lagi.'); return }
        audioUrl.current = URL.createObjectURL(blob); setUrl(audioUrl.current); setState('ready')
        void offlineSpeech.availability().then(status => { if (request === generation.current) setMessage(status.reason ?? '') })
      }
      audio.start()
      const started = Date.now()
      setState('recording')
      timer.current = setInterval(() => { const elapsed = Math.floor((Date.now()-started)/1000); setSeconds(elapsed); if (elapsed >= 60 && audio.state === 'recording') audio.stop() }, 250)
    } catch (error) {
      release()
      if (request !== generation.current) return
      setState('error')
      setMessage(error instanceof DOMException && error.name === 'NotAllowedError' ? 'Izin mikrofon ditolak. Izinkan saat ingin merekam, atau gunakan teks.' : error instanceof Error ? error.message : 'Mikrofon tidak dapat digunakan.')
    }
  }
  return <details className="smart-voice"><summary><Mic size={16}/>Catatan suara · transkripsi belum tersedia</summary><div>
    <p className="smart-help">{message}</p><p className="smart-help">Audio hanya di memori sesi, tidak dikirim atau disimpan permanen. Maksimal60detik. Tutup halaman/batalkan untuk membuang.</p>
    <div className="smart-form-actions">{state === 'recording' ? <Button type="button" variant="outline" onClick={() => recorder.current?.stop()}><Square size={15}/>Berhenti ({seconds} dtk)</Button> : <Button type="button" variant="outline" disabled={state === 'permission'} onClick={() => void start()}><Mic size={15}/>{state === 'permission' ? 'Meminta izin…' : 'Mulai rekam'}</Button>}<Button type="button" variant="outline" onClick={cancel}><X size={15}/>Batal rekaman</Button></div>
    <p role="status" className="smart-help">{state === 'recording' ? 'Sedang merekam mikrofon' : state === 'ready' ? 'Rekaman sementara siap didengarkan. Belum ditranskripsi.' : state === 'error' ? message : 'Mikrofon tidak sedang merekam.'}</p>
    {url && <audio controls src={url} preload="metadata"/>}
  </div></details>
}
