import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, describe, expect, it } from 'vitest'

const migrationPath = join(process.cwd(), 'src-tauri', 'migrations', '001_initial.sql')
const temporaryDirectories: string[] = []
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

function openDatabase() {
  const directory = mkdtempSync(join(tmpdir(), 'notacopy-sqlite-'))
  temporaryDirectories.push(directory)
  const path = join(directory, 'test.db')
  const database = new DatabaseSync(path)
  database.exec('PRAGMA foreign_keys = ON')
  return { database, path }
}

describe('SQLite migration dan snapshot tarif', () => {
  it('menerapkan schema dan menolak nominal tarif negatif', async () => {
    const { database } = openDatabase()
    const { readFileSync } = await import('node:fs')
    database.exec(readFileSync(migrationPath, 'utf8'))
    database.prepare('INSERT INTO services(id,code,name,category,unit,kind,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run('copy', 'FC', 'Fotokopi', 'Fotokopi', 'lembar', 'copy', '2026-12-25', '2026-12-25')
    expect(() => database.prepare('INSERT INTO service_prices(id,service_id,one_side_price,updated_at) VALUES (?,?,?,?)').run('negative', 'copy', -1, '2026-12-25')).toThrow()
    expect(database.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='transaction_items'").get()).toBeTruthy()
    database.close()
  })

  it('menjaga foreign key, nomor nota unik, tier unik, dan rollback transaksi SQL', async () => {
    const { database } = openDatabase()
    const { readFileSync } = await import('node:fs')
    database.exec(readFileSync(migrationPath, 'utf8'))
    database.prepare('INSERT INTO services(id,code,name,category,unit,kind,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run('copy', 'FC', 'Fotokopi', 'Fotokopi', 'lembar', 'copy', '2026-12-25', '2026-12-25')
    database.prepare('INSERT INTO service_prices(id,service_id,one_side_price,updated_at) VALUES (?,?,?,?)').run('sp1', 'copy', 300, '2026-12-25')
    database.prepare('INSERT INTO price_tiers(id,service_price_id,minimum_quantity,one_side_price) VALUES (?,?,?,?)').run('tier1', 'sp1', 1, 300)
    expect(() => database.prepare('INSERT INTO price_tiers(id,service_price_id,minimum_quantity,one_side_price) VALUES (?,?,?,?)').run('tier2', 'sp1', 1, 250)).toThrow()
    expect(() => database.prepare('INSERT INTO transactions(id,invoice_number,order_status,subtotal,total,created_at,updated_at) VALUES (?,?,?,?,?,?,?)').run('bad', 'NC-BAD', 'Menunggu', 100, 100, '2026-12-25', '2026-12-25')).not.toThrow()
    expect(() => database.prepare('INSERT INTO transactions(id,invoice_number,order_status,subtotal,total,created_at,updated_at) VALUES (?,?,?,?,?,?,?)').run('duplicate', 'NC-BAD', 'Menunggu', 100, 100, '2026-12-25', '2026-12-25')).toThrow()
    expect(() => database.prepare('INSERT INTO transactions(id,invoice_number,customer_id,order_status,subtotal,total,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run('fk', 'NC-FK', 'missing-customer', 'Menunggu', 100, 100, '2026-12-25', '2026-12-25')).toThrow()
    database.exec('BEGIN; INSERT INTO app_settings(key,value_json,updated_at) VALUES (\'rollback-check\', \'{}\', \'2026-12-25\'); ROLLBACK;')
    expect(database.prepare('SELECT key FROM app_settings WHERE key = ?').get('rollback-check')).toBeUndefined()
    database.close()
  })

  it('mempertahankan tarif aktual, otomatis, dan override setelah koneksi ditutup lalu dibuka', async () => {
    const { database, path } = openDatabase()
    const { readFileSync } = await import('node:fs')
    database.exec(readFileSync(migrationPath, 'utf8'))
    database.prepare('INSERT INTO services(id,code,name,category,unit,kind,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run('copy', 'FC', 'Fotokopi', 'Fotokopi', 'lembar', 'copy', '2026-12-25', '2026-12-25')
    database.prepare('INSERT INTO transactions(id,invoice_number,order_status,subtotal,total,created_at,updated_at) VALUES (?,?,?,?,?,?,?)').run('tx1', 'NC-0001', 'Menunggu', 83250, 83250, '2026-12-25', '2026-12-25')
    database.prepare(`INSERT INTO transaction_items(id,transaction_id,service_code_snapshot,service_name_snapshot,category_snapshot,unit_snapshot,quantity,one_side_sheets,two_side_sheets,selected_tier_minimum,automatic_one_side_price_snapshot,automatic_two_side_price_snapshot,actual_one_side_price_snapshot,actual_two_side_price_snapshot,one_side_override_snapshot,two_side_override_snapshot,pricing_rule_snapshot_json,subtotal,total,position) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run('item1', 'tx1', 'FC', 'Fotokopi A4', 'Fotokopi', 'lembar', 100, 50, 50, 100, 250, 420, 777, 888, 777, 888, '{"mode":"all-units"}', 83250, 83250, 0)
    database.close()

    const reopened = new DatabaseSync(path)
    const snapshot = reopened.prepare('SELECT automatic_one_side_price_snapshot, automatic_two_side_price_snapshot, actual_one_side_price_snapshot, actual_two_side_price_snapshot, one_side_override_snapshot, two_side_override_snapshot FROM transaction_items WHERE id = ?').get('item1')
    expect(snapshot).toEqual({ automatic_one_side_price_snapshot: 250, automatic_two_side_price_snapshot: 420, actual_one_side_price_snapshot: 777, actual_two_side_price_snapshot: 888, one_side_override_snapshot: 777, two_side_override_snapshot: 888 })
    reopened.close()
  })
})
