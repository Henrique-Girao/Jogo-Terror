/** When magnified, photos start near the middle and text starts at the top.
 * Leave touch panning to the browser. Trackpads can scroll either axis. */
export function dragToRead(tray: HTMLElement, photo = false) {
  const center = () => {
    if (!tray.isConnected) return
    tray.scrollLeft = (tray.scrollWidth - tray.clientWidth) / 2
    if (photo)
      tray.scrollTop =
        (tray.scrollHeight - tray.clientHeight) * (tray.querySelector('.item-photo') ? 0.28 : 0.5)
  }
  center()
  const image = tray.querySelector('img')
  if (image && !image.complete) image.addEventListener('load', center, { once: true })
  let x = 0,
    y = 0
  tray.onpointerdown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return
    tray.setPointerCapture(e.pointerId)
    x = e.clientX
    y = e.clientY
  }
  tray.onpointermove = (e) => {
    if (!tray.hasPointerCapture(e.pointerId)) return
    tray.scrollBy(x - e.clientX, y - e.clientY)
    x = e.clientX
    y = e.clientY
  }
}

export function readingKey(tray: HTMLElement, code: string) {
  if (tray.scrollHeight > tray.clientHeight + 2) {
    const step = tray.clientHeight * 0.82
    const offset: Record<string, number> = {
      ArrowUp: -66,
      ArrowDown: 66,
      PageUp: -step,
      PageDown: step,
      Home: -tray.scrollHeight,
      End: tray.scrollHeight,
    }
    if (Object.hasOwn(offset, code)) {
      tray.scrollBy(0, offset[code])
      return true
    }
  }
  if (tray.scrollWidth > tray.clientWidth + 2 && (code === 'ArrowLeft' || code === 'ArrowRight')) {
    tray.scrollBy(code === 'ArrowLeft' ? -90 : 90, 0)
    return true
  }
  return false
}
