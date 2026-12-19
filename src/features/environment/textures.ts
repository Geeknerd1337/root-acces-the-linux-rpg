import { DataTexture, CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// Keep all surface variation deterministic across sessions.
function noise(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function finish(wood: boolean) {
  const n = wood ? 1024 : 512,
    r = noise(921)
  const tex = paint(n, n, (c) => {
    const data = c.createImageData(n, n),
      arr = data.data
    const grain = Array.from({ length: n }, () => r() - 0.5)
    for (let x = 0; x < n; x++) {
      const t = (x / n) * Math.PI * 2
      for (let y = 0; y < n; y++) {
        const u = (y / n) * Math.PI * 2
        const line =
          y + 6 * Math.sin(t + u * 6) + 3 * Math.cos(t * 2 - u * 3) + 2 * Math.sin(t * 3 + u * 9)
        const v = wood
          ? 202 +
            grain[Math.floor(line + n) % n] * 42 +
            Math.cos((line * Math.PI) / 16) * 11 +
            Math.sin((line * Math.PI) / 64) * 13 +
            r() * 22
          : 205 + r() * 49
        const i = (x + y * n) * 4
        arr[i] = arr[i + 1] = arr[i + 2] = v
        arr[i + 3] = 255
      }
    }
    c.putImageData(data, 0, 0)
    for (let i = 0; i < 180; i++) {
      c.fillStyle = r() > 0.55 ? '#fffbda40' : '#24191428'
      c.fillRect(r() * n, r() * n, r() * (wood ? 75 : 18), r() * 1.2)
    }
  })
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(wood ? 1 : 5, wood ? 1 : 5)
  const pixels = tex.image.getContext('2d')!.getImageData(0, 0, n, n).data
  const normal = new Uint8Array(pixels.length)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = 4 * (x + y * n)
      normal[i] = 128 + Math.round((pixels[i] - pixels[4 * (((x + 1) % n) + y * n)]) * 0.45)
      normal[i + 1] = 128 + Math.round((pixels[4 * (x + ((y + 1) % n) * n)] - pixels[i]) * 0.45)
      normal[i + 2] = normal[i + 3] = 255
    }
  const detail = new DataTexture(normal, n, n)
  detail.flipY = true
  detail.generateMipmaps = true
  detail.minFilter = tex.minFilter
  detail.magFilter = tex.magFilter
  detail.wrapS = detail.wrapT = RepeatWrapping
  detail.repeat.copy(tex.repeat)
  detail.needsUpdate = true
  return { tex, detail }
}
export function glow() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#ffe692d9')
    g.addColorStop(0.36, '#ffae4c59')
    g.addColorStop(1, '#ff7e1700')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
export function print() {
  return paint(512, 384, (c) => {
    c.fillStyle = '#c57648'
    c.fillRect(0, 0, 512, 384)
    c.fillStyle = '#ffe4aa'
    c.beginPath()
    c.arc(324, 144, 92, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 4; j++) {
      c.fillStyle = ['#b55334', '#844239', '#493942', '#16273b'][j]
      c.beginPath()
      c.moveTo(0, 384)
      for (let i = 0; i <= 512; i += 4)
        c.lineTo(
          i,
          166 +
            j * 41 +
            38 * Math.sin(0.016 * i + j * 2) +
            21 * Math.cos(0.037 * i + j) +
            5 * Math.sin(0.29 * i),
        )
      c.lineTo(512, 384)
      c.fill()
    }
    c.fillStyle = '#fff1c4'
    c.font = 'bold 29px monospace'
    c.fillText('C A S C A D E', 24, 349)
    c.font = '14px monospace'
    c.fillText('ATLAS  /  1997', 365, 347)
  })
}
export function night() {
  const r = noise(457)
  return paint(1024, 768, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 768)
    sky.addColorStop(0, '#030817')
    sky.addColorStop(0.59, '#255387')
    sky.addColorStop(1, '#081020')
    c.fillStyle = sky
    c.fillRect(0, 0, 1024, 768)
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < 1024;) {
        const w = 42 + r() * 95,
          y = 285 + layer * 112 + r() * 175
        c.fillStyle = ['#162f52', '#091c35', '#060f21'][layer]
        c.fillRect(x, y, w, 768 - y)
        c.fillRect(x + w * 0.14, y - 16, w * 0.31, 18)
        if (r() > 0.53) {
          c.fillRect(x + 12, y - 91, 2, 91)
          c.fillStyle = '#e76b50'
          c.fillRect(x + 10, y - 92, 5, 4)
        }
        for (let i = x + 8; i < x + w - 8; i += 11)
          for (let j = y + 13; j < 750; j += 18) {
            if (r() < 0.72) continue
            c.fillStyle = r() < 0.2 ? '#ffb265' : r() > 0.5 ? '#7ab7dd' : '#22446d'
            c.fillRect(i, j, 6, 8)
          }
        x += w + 2
      }
    }
    c.filter = 'blur(2px)'
    c.drawImage(c.canvas, 0, 0)
    c.filter = 'none'
    for (let i = 0; i < 4200; i++) {
      const x = r() * 1024,
        y = r() * 768,
        w = 0.4 + r() * 2.1
      c.fillStyle = '#00091f66'
      c.beginPath()
      c.ellipse(x, y, w, w * 1.5, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#99caff85'
      c.fillRect(x, y + w, w * 0.71, 1.7)
      if (i % 19 === 0) {
        c.fillStyle = '#8cbbf730'
        c.fillRect(x, y - 40, w * 0.63, 40)
      }
    }
  })
}
export function contact() {
  return paint(1024, 640, (c) => {
    c.scale(512, 512)
    c.translate(1, 0.67)
    function shade(x: number, z: number, w: number, h: number, alpha = 0.95) {
      c.save()
      c.translate(x, z)
      c.scale(w, h)
      const grad = c.createRadialGradient(0, 0, 0.24, 0, 0, 1)
      grad.addColorStop(0, 'rgba(3,1,0,' + alpha + ')')
      grad.addColorStop(1, 'rgba(3,1,0,0)')
      c.fillStyle = grad
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    shade(-0.04, -0.064, 0.504, 0.39)
    shade(0.51, -0.07, 0.262, 0.46)
    shade(-0.63, -0.115, 0.21, 0.19)
    shade(0.274, 0.018, 0.13, 0.122)
    shade(-0.36, 0.018, 0.13, 0.122)
    shade(-0.45, 0.29, 0.21, 0.224)
    shade(-0.71, 0.28, 0.123, 0.105)
    shade(0.581, 0.354, 0.122, 0.112)
    shade(0.33, 0.35, 0.143, 0.17)
    for (let i = 0; i < 5; i++) shade(-0.213 + i * 0.097, 0.344, 0.13, 0.141)
  })
}
export function phosphor(on: boolean, mail: boolean) {
  return paint(1024, 768, (c) => {
    c.fillStyle = '#060707'
    c.fillRect(0, 0, 1024, 768)
    c.fillStyle = '#ffd383'
    c.shadowColor = '#ff8200'
    c.shadowBlur = 17
    c.textAlign = 'center'
    for (let i = 0; i < 8; i++) {
      const w = 15 + i * 24
      c.fillRect(512 - w / 2, 164 + i * 19, w, 13)
    }
    c.font = 'bold 96px monospace'
    c.fillText('A T L A S', 512, 425)
    c.font = '28px monospace'
    c.fillText('UNIX WORKSTATION   /   4000', 512, 492)
    c.font = 'bold 32px monospace'
    c.fillText(
      on ? (mail ? '[  NEW TRANSMISSION  ]' : '[  SESSION ACTIVE  ]') : '[  STANDBY  ]',
      512,
      635,
    )
  })
}
