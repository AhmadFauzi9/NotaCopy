export interface SpeechResult { text: string; language: string; durationMs: number }
export interface SpeechToTextAdapter {
  availability(): Promise<{ available: boolean; reason?: string }>
  transcribe(recording: Blob, signal: AbortSignal): Promise<SpeechResult>
}
// Tidak menggunakan SpeechRecognition browser: provider dapat memerlukan cloud.
// Adapter native dipilih setelah benchmark dan persetujuan teknologi.
export const offlineSpeech: SpeechToTextAdapter = {
  async availability() { return { available: false, reason: 'Model suara offline belum dipasang. Pengujian model ditunda; gunakan Smart Chat.' } },
  async transcribe() { throw new Error('Transkripsi offline belum tersedia; tidak ada audio yang dikirim ke server.') },
}
