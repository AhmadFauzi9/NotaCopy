import fs from 'node:fs'
import assert from 'node:assert/strict'
const windows=JSON.parse(fs.readFileSync('src-tauri/tauri.driveqa.conf.json','utf8')),android=JSON.parse(fs.readFileSync('src-tauri/tauri.android-driveqa.conf.json','utf8')),production=JSON.parse(fs.readFileSync('src-tauri/tauri.conf.json','utf8'))
assert.ok(windows.build.features.includes('drive-windows-qa'))
assert.ok(android.build.features.includes('drive-android-qa'))
assert.equal(windows.identifier,'id.notacopy.driveqa');assert.equal(production.identifier,'id.notacopy.app');assert.ok(!production.build.features?.length)
const androidBuild=fs.readFileSync('scripts/build-android-driveqa.ps1','utf8')
assert.match(androidBuild,/--features drive-android-qa/)
assert.match(androidBuild,/qaBuild\.features -notmatch/)
console.log('PASS QA-only build features present and production identity/features unchanged')
