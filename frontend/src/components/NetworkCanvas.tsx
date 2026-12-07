import { useEffect, useRef } from 'react'
import { useTheme } from '../theme/ThemeContext'

interface NodePoint {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  accent: boolean
}

export function NetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let animationId = 0
    const pointer = { x: -9999, y: -9999 }
    const nodes: NodePoint[] = []

    const initNodes = () => {
      nodes.length = 0
      const count = Math.min(44, Math.max(18, Math.floor((width * height) / 22000)))
      for (let i = 0; i < count; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 1.8 + 1.4,
          accent: i % 5 === 0,
        })
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initNodes()
    }

    resize()

    const isLight = theme === 'light'
    const nodeColor = isLight ? 'rgba(2, 132, 199, 0.52)' : 'rgba(56, 189, 248, 0.65)'
    const accentColor = isLight ? 'rgba(5, 150, 105, 0.72)' : 'rgba(52, 211, 153, 0.85)'
    const lineRgb = isLight ? '2, 132, 199' : '56, 189, 248'
    const maxDist = 148

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]
        if (!reducedMotion) {
          a.x += a.vx
          a.y += a.vy
          if (a.x < 0 || a.x > width) a.vx *= -1
          if (a.y < 0 || a.y > height) a.vy *= -1
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.16 : 0.22)
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y)
        if (pd < 170) {
          const alpha = (1 - pd / 170) * (isLight ? 0.28 : 0.36)
          ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`
          ctx.lineWidth = 1.15
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }

        ctx.fillStyle = a.accent ? accentColor : nodeColor
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reducedMotion) {
        animationId = window.requestAnimationFrame(drawFrame)
      }
    }

    drawFrame()

    const handleMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
    }

    const handleLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMove, { passive: true })
    window.addEventListener('mouseleave', handleLeave)

    return () => {
      window.cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseleave', handleLeave)
    }
  }, [theme])

  return <canvas ref={canvasRef} className="network-canvas" aria-hidden="true" />
}
