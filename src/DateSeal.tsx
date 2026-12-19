import { useLayoutEffect, useRef, type PointerEvent } from 'react'

const width = 480
const height = 104

/** The foil is drawn once so the erased paths survive resizes and language changes. */
export function DateSeal({onReveal}: {onReveal: () => void}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<{id: number; x: number; y: number} | null>(null)
  const lastSample = useRef(0)

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d', {willReadFrequently: true})
    if (!ctx) return
    ctx.globalCompositeOperation = 'source-over'
    const gold = ctx.createLinearGradient(0, height, width, 0)
    for (const [offset, color] of [[0, '#ae813f'], [.29, '#ebcd90'], [.5, '#c9a161'], [.75, '#efd59e'], [1, '#b68b4e']] as const) {
      gold.addColorStop(offset, color)
    }
    ctx.fillStyle = gold
    ctx.fillRect(0, 0, width, height)
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(102,65,32,.19)'
    for (let y = -12; y < height + 18; y += 16) {
      for (let x = -16; x < width + 16; x += 32) {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(x + 8, y - 13, x + 16, y)
        ctx.quadraticCurveTo(x + 24, y + 13, x + 32, y)
        ctx.stroke()
      }
    }
    ctx.strokeStyle = '#956f37'
    ctx.strokeRect(5.5, 5.5, width - 11, height - 11)
    ctx.strokeStyle = '#f6dfaf'
    ctx.strokeRect(8.5, 8.5, width - 17, height - 17)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = 44
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
  }, [])

  function checkCoverage(force = false) {
    const now = performance.now()
    if (!force && now - lastSample.current < 80) return
    lastSample.current = now
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const pixels = ctx.getImageData(0, 0, width, height).data
    let cleared = 0
    let sampled = 0
    for (let y = 4; y < height; y += 8) {
      for (let x = 4; x < width; x += 8) {
        sampled++
        if (pixels[(y * width + x) * 4 + 3] < 64) cleared++
      }
    }
    if (cleared / sampled >= .3) onReveal()
  }

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    const active = stroke.current
    if (active?.id !== event.pointerId) return
    const ctx = event.currentTarget.getContext('2d')
    if (!ctx) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) * width / box.width
    const y = (event.clientY - box.top) * height / box.height
    ctx.beginPath()
    ctx.moveTo(active.x, active.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    stroke.current = {id: event.pointerId, x, y}
    checkCoverage()
  }

  return <canvas ref={canvas} className="date-foil" width={width} height={height} aria-hidden="true"
    onPointerDown={event => {
      if (event.button !== 0 || stroke.current) return
      const box = event.currentTarget.getBoundingClientRect()
      const x = (event.clientX - box.left) * width / box.width
      const y = (event.clientY - box.top) * height / box.height
      stroke.current = {id: event.pointerId, x, y}
      event.currentTarget.setPointerCapture(event.pointerId)
      const ctx = event.currentTarget.getContext('2d')
      if (ctx) {
        ctx.beginPath()
        ctx.arc(x, y, 22, 0, Math.PI * 2)
        ctx.fill()
      }
    }}
    onPointerMove={scratch}
    onLostPointerCapture={event => {
      if (stroke.current?.id !== event.pointerId) return
      stroke.current = null
      checkCoverage(true)
    }}/>
}
