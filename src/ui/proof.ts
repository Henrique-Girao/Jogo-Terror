// The print is a 3:2 frame. Every mark is expressed in the coordinate
// system of the paper, including the reticle used by touch and keyboard.
export const clues = [
  {
    id: 'sign',
    x: 144,
    y: 144,
    rx: 115,
    ry: 114,
    turn: -3,
    question: 'Onde foi?',
    answer: 'Blue Heron',
    note: 'A garça de néon. Blue Heron. Talvez ainda esteja na lista.',
  },
  {
    id: 'table',
    x: 793,
    y: 299,
    rx: 135,
    ry: 38,
    turn: -4,
    question: 'Qual era o jogo?',
    answer: 'Bilhar, nos fundos',
    note: 'Dá pra ver as bolas. É uma mesa de bilhar, lá no fundo.',
  },
  {
    id: 'drinks',
    x: 807,
    y: 452,
    rx: 112,
    ry: 55,
    turn: 10,
    question: 'Estava sozinho?',
    answer: 'Dois copos com gelo',
    note: 'O copo mais perto da câmera ainda tem gelo. Quem estava com ele?',
  },
]
function ink() {
  return clues
    .map(
      ({ id, x, y, rx, ry, turn }) =>
        `<g data-mark="${id}" transform="translate(${x} ${y}) rotate(${turn}) scale(${rx} ${ry})">
    <path d="M.56 -.89 C-.42 -1.33 -1.14 -.53 -.97 .24 S.28 1.28 .76 .6 S.97 -.72 .22 -.96"/>
    <path d="M.27 -1.04 Q-.55 -1.09 -.89 -.32 M-.61 .74 Q.1 1.22 .57 .73"/>
   </g>`,
    )
    .join('')
}

export const marks = () =>
  `<svg class="proof-ink" viewBox="0 0 1000 666.667" aria-hidden="true">${ink()}</svg>`
