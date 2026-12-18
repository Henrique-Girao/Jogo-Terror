import { CanvasTexture, LinearFilter } from 'three'

/** An original 4:3 cable weather bulletin. Its clock and forecast follow
 * Henry's evening, even when the television was left on in another room. */
export class WeatherChannel {
  private canvas = document.createElement('canvas')
  private ctx: CanvasRenderingContext2D
  readonly texture: CanvasTexture
  private lastTick = -1
  private previousTime = ''
  constructor() {
    this.canvas.width = 416
    this.canvas.height = 312
    this.ctx = this.canvas.getContext('2d', { alpha: false })!
    this.texture = new CanvasTexture(this.canvas)
    this.texture.flipY = false
    this.texture.minFilter = LinearFilter
    this.texture.generateMipmaps = false
  }
  private lettering(
    text: string,
    x: number,
    y: number,
    size: number,
    color = '#fbfcff',
    align: CanvasTextAlign = 'left',
    bold = true,
  ) {
    const c = this.ctx
    c.textAlign = align
    c.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif'
    c.fillStyle = '#031238'
    c.fillText(text, x + 2, y + 2)
    c.fillStyle = color
    c.fillText(text, x, y)
  }
  private symbol(x: number, y: number, rain: boolean, night: boolean, seconds: number) {
    const c = this.ctx
    c.save()
    c.translate(x, y)
    const orb = c.createRadialGradient(4, -44, 0, 3, -47, 41)
    orb.addColorStop(0, '#fffdd0')
    orb.addColorStop(0.87, night ? '#d4ebff' : '#ffe65b')
    orb.addColorStop(1, night ? '#9ca8c7' : '#f8871c')
    c.beginPath()
    if (night) {
      c.arc(8, -22, 32, -1.25, 3.32)
      c.bezierCurveTo(-1, 1, 44, -23, 18, -52)
    } else c.arc(8, -22, 32, 0, 2 * Math.PI)
    c.fillStyle = orb
    c.fill()
    if (rain) {
      c.fillStyle = '#8cd5ff'
      for (let k = 0; k < 12; k++) {
        const d = (k * 7.6 + seconds * 50) % 26
        const dx = ((k % 6) - 2.5) * 12 - d * 0.22
        c.beginPath()
        c.moveTo(dx, 18 + d)
        c.lineTo(dx - 1.9, 24 + d)
        c.lineTo(dx - 5, 24 + d)
        c.closePath()
        c.fill()
      }
    }
    c.translate(3 * Math.sin(0.55 * seconds), 0)
    const shade = c.createLinearGradient(0, -29, 0, 24)
    shade.addColorStop(0, '#ffffff')
    shade.addColorStop(0.57, '#dce0e8')
    shade.addColorStop(1, rain ? '#626985' : '#a1b2d5')
    for (let i = 0; i < 2; i++) {
      c.fillStyle = i ? shade : '#13203e'
      c.beginPath()
      c.moveTo(-36, 22)
      c.bezierCurveTo(-65, 18, -52, -14, -30, -10)
      c.bezierCurveTo(-28, -43, 12, -42, 15, -19)
      c.bezierCurveTo(31, -30, 44, -17, 44, -7)
      c.bezierCurveTo(69, -4, 61, 24, 38, 22)
      c.closePath()
      c.fill()
      c.translate(-1, -3)
    }
    c.restore()
  }
  update(elapsed: number, hour: number, minutes: number, cleared: boolean) {
    const tick = Math.floor(elapsed * 8)
    const label =
      String(hour % 12 || 12) + ':' + String(minutes).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM')
    if (tick === this.lastTick && label === this.previousTime) return
    this.previousTime = label
    this.lastTick = tick
    const c = this.ctx
    const blue = c.createLinearGradient(0, 12, 0, 280)
    blue.addColorStop(0, '#233c8c')
    blue.addColorStop(0.48, '#135cae')
    blue.addColorStop(1, '#102273')
    c.fillStyle = blue
    c.fillRect(0, 0, 416, 312)
    c.fillStyle = '#09194c'
    c.fillRect(0, 0, 416, 44)
    c.fillRect(0, 264, 416, 48)
    c.fillStyle = '#e8a72b'
    c.fillRect(0, 44, 416, 4)
    c.fillRect(0, 261, 416, 3)
    c.fillStyle = '#2c64a7'
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(129, 0)
    c.lineTo(107, 43)
    c.lineTo(0, 43)
    c.fill()
    this.lettering('WSTN', 17, 31, 22)
    this.lettering('6', 86, 35, 32, '#ffe35f')
    this.lettering('ASHFORD', 144, 32, 23, '#ffe693')
    this.lettering(label, 395, 32, 21, '#fbfcff', 'right')
    const rain = hour >= 19 && !cleared
    const tonight = hour >= 19
    const phase = elapsed % 21
    const sky = rain ? 'Rain' : cleared ? 'Clearing' : 'Cloudy'
    const temp = cleared ? 47 : hour >= 19 ? 50 : hour >= 18 ? 52 : 56
    if (phase < 8) {
      this.lettering('Current Conditions', 24, 83, 27, '#ffdd62')
      this.symbol(93, 157, rain, tonight, elapsed)
      this.lettering(sky, 95, 230, 23, '#ffffff', 'center')
      this.lettering(temp + '°F', 314, 167, 62, '#ffffe6', 'center')
      this.lettering(
        'Wind ' + (cleared ? 'NW  6' : rain ? 'E  23' : 'SE  14') + ' mph',
        315,
        219,
        19,
        '#f7fcff',
        'center',
      )
    } else if (phase < 14) {
      this.lettering('Coastal Forecast', 24, 83, 27, '#ffdd62')
      const labels = cleared ? ['Tonight', 'Sun', 'Mon'] : ['Now', 'Tonight', 'Sun']
      for (const [j, day] of labels.entries()) {
        const x = 82 + j * 126
        c.fillStyle = '#132f73'
        c.fillRect(x - 59, 101, 118, 145)
        this.lettering(day, x, 126, 19, '#ecf3ff', 'center')
        c.save()
        c.translate(x, 173)
        c.scale(0.69, 0.69)
        this.symbol(
          0,
          0,
          !cleared && (j === 1 || (j === 0 && rain)),
          j === 0 ? tonight : !cleared && j === 1,
          elapsed,
        )
        c.restore()
        const temps = cleared ? [43, 59, 57] : [temp, 43, 59]
        this.lettering(temps[j] + '°', x, 234, 24, '#ffe561', 'center')
      }
    } else {
      this.lettering('Local Advisory', 24, 83, 27, '#ffdd62')
      const board = cleared
        ? ['Winds easing overnight', 'Old Bridge remains closed', 'West route via Mill Road']
        : ['Coastal wind advisory', 'Old Bridge closes at 8 PM', 'West route via Mill Road']
      board.forEach((line, n) => this.lettering(line, 208, 134 + n * 44, 22, '#f8f8efff', 'center'))
    }
    const bulletin = cleared
      ? 'ASHFORD    •    SUNDAY OUTLOOK    •    PARTLY CLOUDY    •    HIGH 59 F    •    '
      : 'SAT  OCT 12    •    COASTAL WIND ADVISORY    •    OLD BRIDGE CLOSED AT 8 PM    •    '
    c.font = 'bold 18px Arial, sans-serif'
    const width = c.measureText(bulletin).width
    const x = -((elapsed * 54) % width)
    this.lettering(bulletin + bulletin, x, 291, 18)
    this.texture.needsUpdate = true
  }
}
