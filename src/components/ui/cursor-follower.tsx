"use client"

import { useEffect, useRef } from "react"

export function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let x = 0, y = 0
    let mx = 0, my = 0
    let raf: number

    const onMouse = (e: MouseEvent) => {
      mx = e.clientX
      my = e.clientY
      el.classList.add("visible")
    }

    const onLeave = () => el.classList.remove("visible")
    const onEnter = () => {
      if (mx !== 0 || my !== 0) el.classList.add("visible")
    }

    const tick = () => {
      x += (mx - x) * 0.12
      y += (my - y) * 0.12
      el.style.left = `${x}px`
      el.style.top = `${y}px`
      raf = requestAnimationFrame(tick)
    }

    document.addEventListener("mousemove", onMouse)
    document.addEventListener("mouseleave", onLeave)
    document.addEventListener("mouseenter", onEnter)
    raf = requestAnimationFrame(tick)

    return () => {
      document.removeEventListener("mousemove", onMouse)
      document.removeEventListener("mouseleave", onLeave)
      document.removeEventListener("mouseenter", onEnter)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <div ref={ref} className="cursor-follower" />
}
