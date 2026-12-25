/**
 * Dijalankan wrangler sebelum deploy ([build] di wrangler.toml).
 * Secret yang diisi di bagian Build dashboard hanya terbaca saat build, jadi
 * salin ke Worker yang berjalan. Hanya aktif di Workers Builds, branch main.
 */
import { spawnSync } from 'node:child_process'

const NAMES = ['ADMIN_PASSWORD', 'SESSION_SECRET']

if (process.env.WORKERS_CI === '1' && process.env.WORKERS_CI_BRANCH === 'main') {
  const found = NAMES.filter((name) => process.env[name])
  console.log(`[secrets] Terbaca di Build: ${found.join(', ') || 'tidak ada'}`)
  if (found.length > 0) {
    const input = JSON.stringify(Object.fromEntries(found.map((name) => [name, process.env[name]])))
    const run = spawnSync('npx', ['wrangler', 'secret', 'bulk'], { input, stdio: ['pipe', 'inherit', 'inherit'] })
    if (run.status !== 0) process.exit(run.status ?? 1)
  }
}
