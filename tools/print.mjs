// Small printed materials used by physical props.
import sharp from 'sharp'
const make = (name, markup, bg = '#f1e4c7', width = 512, height = 512) =>
  sharp(
    Buffer.from(
      `<svg width="512" height="512" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${bg}"/><g font-family="DejaVu Serif" fill="#312719" text-anchor="middle">${markup}</g></svg>`,
    ),
  )
    .webp({ quality: 94 })
    .toFile('public/mats/' + name + '.webp')
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const line = (s, x, y, size = 23, c = '#332419', family = 'DejaVu Serif') =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" fill="${c}">${s}</text>`
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const stroke = (x, y, w, h, c = '#433725', t = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="${t}"/>`
await make(
  'clock',
  rep(12, (i) =>
    line(
      ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i],
      256 + 206 * Math.sin((Math.PI * i) / 6),
      272 - 207 * Math.cos((Math.PI * i) / 6),
      47,
    ),
  ) +
    line('HARLOW', 256, 163, 16) +
    line('1898', 256, 186, 13),
  '#efe3c8',
)
await make(
  'paper',
  line('ASHFORD  ELECTRIC', 256, 56, 28) +
    line('COUNTY OF CUMBERLAND     •     MAINE', 256, 83, 13) +
    rect(34, 104, 444, 4, '#4c6057') +
    line('MONTHLY STATEMENT', 256, 144, 22) +
    rep(17, (i) => rect(42, 187 + i * 16, 267 + Math.cos(i * 3) * 109, 4, '#65594c')) +
    stroke(359, 331, 116, 64) +
    line('$ 58.32', 417, 374, 19),
  '#efe2c5',
)
await make(
  'mail',
  rect(412, 16, 78, 71, '#7f342c') +
    stroke(419, 23, 64, 57, '#faeecc') +
    line('USA', 451, 50, 20, '#ffedce') +
    line('32', 451, 72, 14, 'white') +
    line('Ashford Light Co.', 98, 32, 18) +
    line('P.O. Box 231 · ME', 99, 62, 17) +
    line('Henry Mercer', 251, 161, 28) +
    line('16 Laurel Lane', 251, 196, 24) +
    line('Ashford, Maine', 251, 229, 21) +
    rep(50, (i) => rect(36 + 3 * i, 251, 1.4, 9 + ((i * i) % 7), '#3f3230')),
  '#eedebf',
  512,
  285,
)
await make(
  'label',
  stroke(14, 12, 480, 159) +
    line('FENWICK PHOTO', 256, 72, 37) +
    line('PROCESSING  &amp;  SUPPLIES', 256, 119, 25) +
    line('ASHFORD   •   ME', 256, 151, 18),
  '#e1cc9f',
  512,
  180,
)
await make(
  'calendar',
  rect(0, 0, 512, 91, '#812f27') +
    line('OCTOBER   1996', 256, 62, 44, '#fff2da') +
    rep(7, (i) => line('SMTWTFS'[i], 47 + 70 * i, 139, 32)) +
    rep(31, (i) => line(i + 1, 47 + 70 * ((i + 2) % 7), 205 + Math.floor((i + 2) / 7) * 66, 37)) +
    '<circle cx="467" cy="258" r="29" fill="none" stroke="#953534" stroke-width="5"/>',
)
await make(
  'newspaper',
  line('The Ashford Mail', 256, 57, 48) +
    rect(19, 72, 474, 4, '#212121') +
    line('Storm warning for southern coast', 256, 116, 26) +
    rep(3, (x) =>
      rep(26, (i) => rect(22 + x * 158, 142 + i * 13, 131 + Math.cos(i * 2.1) * 13, 4.5, '#3f3c3a')),
    ),
  '#d2cbb7',
)
await make(
  'radio',
  rep(40, (i) => rect(26 + i * 11.8, 44, 1, i % 4 ? 14 : 25, '#efdfaa')) +
    rep(10, (i) => line(88 + i * 2, 28 + i * 47.2, 33, 18, '#fff2d2')) +
    line('F M       S T E R E O        M H z', 256, 91, 14, '#ffe7c6'),
  '#292927',
  512,
  110,
)
for (const [name, bg, title, t2] of [
  ['soup', '#a23e29', 'TOMATO', 'CONDENSED SOUP'],
  ['milk', '#578897', 'MILK', 'GRADE A'],
  ['flour', '#e1cf9f', 'FLOUR', 'ALL PURPOSE'],
  ['soap', '#436168', 'SUDS', 'WASH POWDER'],
  ['coffee', '#703b28', 'MORNING', 'ROASTED COFFEE'],
  ['tape', '#ede2c9', 'JUL    89', 'LADO B     /     60'],
]) {
  await make(
    name,
    rect(0, 64, 512, 152, '#f3ecd3') +
      line(title, 256, 167, 62, '#552e27') +
      line(t2, 256, 264, 27, name === 'tape' || name === 'flour' ? '#442921' : '#efebda') +
      rect(28, 327, 448, 7, '#d9a752') +
      rep(4, (i) => rect(42, 356 + i * 19, 342 + Math.cos(i) * 55, 5, '#ded3b3')),
    bg,
  )
}
