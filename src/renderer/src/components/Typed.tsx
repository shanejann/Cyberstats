import { useEffect, useState } from 'react'

const reducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  text: string
  /** type the text in character by character (otherwise render instantly) */
  animate?: boolean
  /** ms per character */
  speed?: number
  className?: string
}

/** Text that appears as if typed. Un-typed characters stay in layout (invisible) so wrapping never jumps. */
export function Typed({ text, animate = true, speed = 26, className }: Props): React.JSX.Element {
  const skip = !animate || reducedMotion()
  const [n, setN] = useState(skip ? text.length : 0)

  useEffect(() => {
    if (skip) {
      setN(text.length)
      return
    }
    // delay the first tick slightly so a re-typed phrase visibly restarts
    setN(0)
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= text.length) window.clearInterval(id)
    }, speed)
    return () => window.clearInterval(id)
  }, [text, skip, speed])

  const typing = n < text.length
  return (
    <span className={className}>
      <span>{text.slice(0, n)}</span>
      {typing && <span className="caret" aria-hidden="true" />}
      <span className="ghost" aria-hidden="true">
        {text.slice(n)}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
