import type { ReactNode } from 'react'
import { Sprout } from 'lucide-react'

export function DecisionHint({children}: {children:ReactNode}) {
  return <div className="soft-note decision-hint">
    <Sprout size={18} aria-hidden="true"/>
    <div><strong>新手指引</strong><p>{children}</p></div>
  </div>
}

export function Recommended() {
  return <span className="recommendation" aria-hidden="true">推荐</span>
}
