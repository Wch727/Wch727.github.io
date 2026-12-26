import { spawnSync } from 'node:child_process'
const python = process.platform === 'win32' ? 'python' : 'python3'
const result = spawnSync(python, ['tools/bundle-editorial-fonts.py', '--if-missing'], {stdio: 'inherit'})
if (result.status !== 0) console.warn('Font setup failed. Starting preview with fallback fonts.')
