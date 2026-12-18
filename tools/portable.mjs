import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises'
import { extname, join } from 'node:path'
const types = {
  '.mp3': 'audio/mpeg',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
}
const res = Object.create(null)
for (const entry of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !types[extname(entry.name)]) continue
  const path = join(entry.parentPath, entry.name)
    .replaceAll('\\', '/')
    .replace(/^dist\//, '')
  const raw = await readFile(join('dist', path))
  res[path] = 'data:' + types[extname(path)] + ';base64,' + raw.toString('base64')
}
let html = await readFile('dist/index.html', 'utf8')
const script = /<script\s+[^>]*?src="(.+?\.js)"[^>]*><\/script>/,
  style = /<link\s+[^>]*?href="(.+?\.css)"[^>]*>/
const js = await readFile(join('dist', html.match(script)[1]), 'utf8')
const css = await readFile(join('dist', html.match(style)[1]), 'utf8')
const inlineCSS = css.replace(/url\(["']?(?:\.\.\/|\.\/|\/)?([^"')]+)["']?\)/g, (m, key) => {
  if (key.startsWith('data:')) return m
  if (!res[key]) throw new Error('Missing ' + key)
  return 'url("' + res[key] + '")'
})
for (const key of Object.keys(res)) if (key.startsWith('fonts/')) delete res[key]
html = html.replace(style, () => '<style>' + inlineCSS + '</style>').replace(script, '')
const inlineScript =
  '<script>window.__CASA__=' +
  JSON.stringify(res) +
  '</script><script type="module">' +
  js.replace(/<\/script/gi, '<\\/script') +
  '</script>'
html = html.replace('</body>', () => inlineScript + '</body>')
await mkdir('dist', { recursive: true })
await writeFile('dist/Casa-Errada.html', html)
console.log(
  'Casa-Errada.html  ' +
    Object.keys(res).length +
    ' recursos · ' +
    (Buffer.byteLength(html) / 1048576).toFixed(2) +
    ' MiB',
)
