/** Local transitive notices for the downloadable build. No network I/O. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const read = (path) => readFileSync(path, 'utf8').trim()
const title = (s) => '\n\n' + '─'.repeat(40) + '\n' + s + '\n\n'
let notices = 'CASA ERRADA   /   SOFTWARE, VOZES E TIPOGRAFIA\n'
notices += '\nOs termos a seguir se aplicam a cada componente indicado.'
notices += title('Three.js · MIT') + read('node_modules/three/LICENSE')
notices +=
  title('meshoptimizer · MIT') +
  'Decodificador incorporado no Three.js\nCopyright (C) 2016-2025, by Arseny Kapoulkine (arseny.kapoulkine@gmail.com)\n\n' +
  read('node_modules/meshoptimizer/LICENSE.md')
notices +=
  title('Voz gravada com Piper') +
  'Faber, português do Brasil · versão medium.\nhttps://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/faber/medium\nAs falas foram sintetizadas previamente e processadas para o jogo. Os pesos da voz e o mecanismo de síntese não são distribuídos com ele.'
notices +=
  title('Rapier · Apache License 2.0') +
  'Dimforge · https://github.com/dimforge/rapier.js\n@dimforge/rapier3d-compat\nA licença de Rapier é a Apache License 2.0, reproduzida abaixo também para a fonte Special Elite.'
for (const path of readdirSync('public/fonts')
  .filter((s) => s.endsWith('-LICENSE.txt'))
  .sort()
  .reverse()) {
  const name = path.replace('-LICENSE.txt', '').replaceAll('-', ' ')
  notices += title('Fonte · ' + name) + read('public/fonts/' + path)
}
writeFileSync('src/third-party.txt', notices + '\n')
