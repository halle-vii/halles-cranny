import { useEffect, useRef, useState } from 'react'
import { assets } from '../assets'

const FOLLOW_DISTANCE = 135 // Keep Isabelle clear of the cursor so she doesn't obstruct clicks
const LAG_FACTOR = 0.04
const EDGE_PADDING = 70

export function IsabelleBalloon() {
  const [position, setPosition] = useState({ x: 140, y: 140 })
  const [isFlipped, setIsFlipped] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const balloonRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef({ x: 140, y: 140 })
  const currentRef = useRef({ x: 140, y: 140 })
  const hasMovedRef = useRef(false)
  const animationFrameRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    const section = document.getElementById('projects')
    if (!section) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect()
      const cursorX = e.clientX - rect.left
      const cursorY = e.clientY - rect.top

      cursorRef.current = { x: cursorX, y: cursorY }

      if (!hasMovedRef.current) {
        hasMovedRef.current = true
        // Start slightly offset from the initial cursor position
        currentRef.current = {
          x: Math.max(EDGE_PADDING, cursorX - FOLLOW_DISTANCE),
          y: Math.max(EDGE_PADDING, cursorY - 60),
        }
        setPosition({ ...currentRef.current })
        setIsVisible(true)
      }
    }

    section.addEventListener('mousemove', handleMouseMove)

    const animate = () => {
      if (hasMovedRef.current) {
        const dx = currentRef.current.x - cursorRef.current.x
        const dy = currentRef.current.y - cursorRef.current.y
        const dist = Math.hypot(dx, dy)

        // Direction from cursor toward Isabelle (fallback to upper-left if overlapping)
        const dirX = dist > 0.01 ? dx / dist : -0.85
        const dirY = dist > 0.01 ? dy / dist : -0.52

        // Target a resting point FOLLOW_DISTANCE away from the cursor
        const rawTargetX = cursorRef.current.x + dirX * FOLLOW_DISTANCE
        const rawTargetY = cursorRef.current.y + dirY * FOLLOW_DISTANCE

        // Keep Isabelle within the projects section bounds
        const maxX = Math.max(EDGE_PADDING, section.clientWidth - EDGE_PADDING)
        const maxY = Math.max(EDGE_PADDING, section.clientHeight - EDGE_PADDING)
        const targetX = Math.min(maxX, Math.max(EDGE_PADDING, rawTargetX))
        const targetY = Math.min(maxY, Math.max(EDGE_PADDING, rawTargetY))

        currentRef.current.x += (targetX - currentRef.current.x) * LAG_FACTOR
        currentRef.current.y += (targetY - currentRef.current.y) * LAG_FACTOR

        // Face toward the cursor (with a small deadzone to prevent jitter)
        const horizontalDiff = cursorRef.current.x - currentRef.current.x
        if (Math.abs(horizontalDiff) > 8) {
          setIsFlipped(horizontalDiff < 0)
        }

        setPosition({
          x: currentRef.current.x,
          y: currentRef.current.y,
        })
      }

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      section.removeEventListener('mousemove', handleMouseMove)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  return (
    <div
      ref={balloonRef}
      className="absolute pointer-events-none z-30 transition-opacity duration-300"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        opacity: isVisible ? 1 : 0,
        transform: `translate(-50%, -50%) scaleX(${isFlipped ? -1 : 1})`,
        willChange: 'transform',
      }}
    >
      <img
        src={assets.isabelleBalloon}
        alt=""
        className="drop-shadow-lg object-contain"
        style={{
          width: '120px',
          height: 'auto',
        }}
        draggable={false}
      />
    </div>
  )
}
