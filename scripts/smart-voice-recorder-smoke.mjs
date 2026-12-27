import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'] })
try {
  const page = await browser.newPage({ viewport: { width: 399, height: 844 } })
  const requests = []
  page.on('request', request => { if (!/^(http:\/\/127\.0\.0\.1:5233|data:|blob:)/.test(request.url())) requests.push(request.url()) })
  await page.goto('http://127.0.0.1:5233/buat-nota')
  await page.getByRole('button', { name: 'Smart Input', exact: true }).click()
  await page.locator('.smart-voice summary').click()
  await page.getByRole('button', { name: 'Mulai rekam', exact: true }).click()
  await page.getByText('Sedang merekam mikrofon', { exact: true }).waitFor()
  // Audio sintetis browser; tidak merekam percakapan pengguna.
  await page.getByRole('button', { name: /^Berhenti/ }).click()
  await page.locator('.smart-voice audio').waitFor()
  assert.match(await page.locator('.smart-voice').innerText(), /Belum ditranskripsi/)
  await page.getByRole('button', { name: 'Batal rekaman', exact: true }).click()
  assert.equal(await page.locator('.smart-voice audio').count(), 0)
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Deny QA', 'NotAllowedError') } })
  await page.getByRole('button', { name: 'Mulai rekam', exact: true }).click()
  await page.getByRole('status').filter({ hasText: 'Izin mikrofon ditolak' }).waitFor()
  assert.deepEqual(requests, [])
  await fs.mkdir('docs/testing/smart-input', { recursive: true })
  await fs.writeFile('docs/testing/smart-input/voice-browser-result.json', JSON.stringify({ recordStopCancel: true, permissionDenied: true, externalRequests: requests, audioSource: 'Chromium synthetic microphone', transcription: 'NOT IMPLEMENTED; benchmark/model deferred by user' }, null, 2))
  console.log('PASS Voice Note browser: rekam/stop/batal dengan mic sintetis, deny izin dan tanpa request eksternal; bukan bukti transkripsi.')
} finally { await browser.close() }
