import { chapter, chapterLabels, householdTime, type State } from '../simulation/progress'
import { decodeSave, fileLimit, temporaryProgress } from '../simulation/save'
import { icon } from './icon'

export function description(s: State) {
  const time = new Date(s.date).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const photos = s.album.length
  return `<div class="copy-summary">
  <h3>${s.stage === 'end' ? 'Campanha concluída' : chapterLabels[chapter(s)]}</h3>
  <p>${householdTime(s).label} &nbsp; · &nbsp; ${photos} ${photos === 1 ? 'foto' : 'fotos'} no álbum</p>
  <small>Salvo em ${time}</small>
 </div>`
}
export function transferPage(s: State | null, paused: boolean) {
  const saved = s !== null
  const sessionOnly = saved && temporaryProgress()
  const intro =
    s?.stage === 'end'
      ? 'Guarde uma cópia para levar o álbum e a mesa de luz para outra edição do jogo.'
      : paused
        ? 'A cópia inclui as pistas e o álbum até a última ação concluída. Para abrir uma cópia, volte ao menu principal.'
        : 'Abra uma partida de Casa Errada salva em outro navegador ou computador. As pistas e o álbum viajam com a cópia.'
  return `<div class="transfer"><h2>Partidas</h2>
  ${saved ? description(s) : ''}
  <p class="smallprint">${intro}</p><div class="transfer-actions">
  ${saved ? `<button type="button" data-action="export">${icon('download')} Salvar cópia</button>` : ''}
  ${
    !paused
      ? `<button type="button" data-action="import">${icon('save')} Abrir arquivo</button>
    <input hidden type="file" accept=".json,application/json">`
      : ''
  }</div>
   <p class="file-status" role="status">${sessionOnly ? 'O navegador bloqueou o salvamento. Guarde uma cópia antes de sair.' : ''}</p></div>`
}
export async function importGame(file: File) {
  if (file.size > fileLimit || !file.size) return null
  return decodeSave(await file.text())
}
export function exportGame(s: State) {
  const blob = new Blob([JSON.stringify(s)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download =
    'Casa-Errada-' + new Date(s.date).toISOString().slice(0, 19).replace(/[T:]/g, '-') + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
