import { useState } from 'react'
import { motion } from 'motion/react'
import { registerComponent } from '../canvas/registry'

function CardComponent({ params: p }: { params: Record<string, unknown> }) {
  const [pressed, setPressed] = useState(false)

  return (
    <motion.div
      animate={{ scale: pressed ? (p.scale as number) * 0.95 : (p.scale as number) }}
      transition={p.spring as Record<string, unknown>}
      onTapStart={() => setPressed(true)}
      onTap={() => setPressed(false)}
      onTapCancel={() => setPressed(false)}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: p.borderRadius as number,
        background: p.background as string,
        opacity: p.opacity as number,
        filter: `blur(${p.blur}px)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 600,
        fontSize: 18,
        userSelect: 'none',
        cursor: 'pointer',
      }}
    >
      {p.label as string}
    </motion.div>
  )
}

registerComponent({
  type: 'card',
  label: 'Card',
  defaultWidth: 260,
  defaultHeight: 160,
  defaultParams: {
    background: '#6366f1',
    borderRadius: 16,
    opacity: 1,
    scale: 1,
    blur: 0,
    label: 'Card',
    spring: { type: 'spring' as const, visualDuration: 0.35, bounce: 0.25 },
  },
  dialConfig: {
    background: '#6366f1',
    borderRadius: [16, 0, 48],
    opacity: [1, 0, 1],
    scale: [1, 0.5, 2],
    blur: [0, 0, 24],
    label: 'Card',
    spring: { type: 'spring' as const, visualDuration: 0.35, bounce: 0.25 },
  },
  Component: CardComponent,
})

function ButtonComponent({ params: p }: { params: Record<string, unknown> }) {
  const [count, setCount] = useState(0)

  return (
    <motion.button
      animate={{ scale: p.scale as number }}
      transition={p.spring as Record<string, unknown>}
      whileHover={{ scale: (p.scale as number) * 1.05 }}
      whileTap={{ scale: (p.scale as number) * 0.95 }}
      onClick={() => setCount(c => c + 1)}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: p.borderRadius as number,
        background: p.background as string,
        color: p.color as string,
        border: 'none',
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: 15,
        boxShadow: `0 ${p.shadow}px ${(p.shadow as number) * 2}px rgba(0,0,0,0.15)`,
        userSelect: 'none',
      }}
    >
      {count === 0 ? (p.label as string) : `Clicked ${count}×`}
    </motion.button>
  )
}

registerComponent({
  type: 'button',
  label: 'Button',
  defaultWidth: 180,
  defaultHeight: 56,
  defaultParams: {
    background: '#ec4899',
    color: '#ffffff',
    borderRadius: 12,
    label: 'Click me',
    scale: 1,
    shadow: 8,
    spring: { type: 'spring' as const, visualDuration: 0.25, bounce: 0.3 },
  },
  dialConfig: {
    background: '#ec4899',
    color: '#ffffff',
    borderRadius: [12, 0, 32],
    label: 'Click me',
    scale: [1, 0.5, 1.5],
    shadow: [8, 0, 32],
    spring: { type: 'spring' as const, visualDuration: 0.25, bounce: 0.3 },
  },
  Component: ButtonComponent,
})

function BadgeComponent({ params: p }: { params: Record<string, unknown> }) {
  const [dismissed, setDismissed] = useState(false)

  return (
    <motion.div
      animate={{ opacity: dismissed ? 0 : (p.opacity as number), scale: dismissed ? 0.8 : 1 }}
      transition={{ type: 'spring', visualDuration: 0.2, bounce: 0.15 }}
      onClick={() => setDismissed(d => !d)}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: p.borderRadius as number,
        background: p.background as string,
        color: p.color as string,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 600,
        fontSize: 13,
        textTransform: 'uppercase',
        letterSpacing: 1,
        userSelect: 'none',
        cursor: 'pointer',
      }}
    >
      {p.label as string}
    </motion.div>
  )
}

registerComponent({
  type: 'badge',
  label: 'Badge',
  defaultWidth: 120,
  defaultHeight: 40,
  defaultParams: {
    background: '#10b981',
    color: '#ffffff',
    borderRadius: 999,
    label: 'New',
    opacity: 1,
  },
  dialConfig: {
    background: '#10b981',
    color: '#ffffff',
    borderRadius: [999, 0, 999],
    label: 'New',
    opacity: [1, 0, 1],
  },
  Component: BadgeComponent,
})

function AvatarComponent({ params: p }: { params: Record<string, unknown> }) {
  const [tapped, setTapped] = useState(false)

  return (
    <motion.div
      animate={{ scale: tapped ? (p.scale as number) * 1.2 : (p.scale as number) }}
      transition={p.spring as Record<string, unknown>}
      onClick={() => setTapped(t => !t)}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: p.borderRadius as number,
        background: p.background as string,
        border: `${p.borderWidth}px solid ${p.borderColor}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 700,
        fontSize: 20,
        userSelect: 'none',
        boxSizing: 'border-box',
        cursor: 'pointer',
      }}
    >
      {p.initials as string}
    </motion.div>
  )
}

registerComponent({
  type: 'avatar',
  label: 'Avatar',
  defaultWidth: 80,
  defaultHeight: 80,
  defaultParams: {
    background: '#f59e0b',
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#ffffff',
    initials: 'AB',
    scale: 1,
    spring: { type: 'spring' as const, visualDuration: 0.3, bounce: 0.2 },
  },
  dialConfig: {
    background: '#f59e0b',
    borderRadius: [40, 0, 40],
    borderWidth: [3, 0, 8],
    borderColor: '#ffffff',
    initials: 'AB',
    scale: [1, 0.5, 2],
    spring: { type: 'spring' as const, visualDuration: 0.3, bounce: 0.2 },
  },
  Component: AvatarComponent,
})

function ToggleSwitchComponent({ params: p }: { params: Record<string, unknown> }) {
  const [on, setOn] = useState(p.isOn as boolean)

  return (
    <div
      onClick={() => setOn(v => !v)}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: p.borderRadius as number,
        background: on ? (p.onColor as string) : (p.offColor as string),
        padding: 3,
        boxSizing: 'border-box',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        transition: 'background 0.2s',
      }}
    >
      <motion.div
        animate={{ x: on ? '100%' : '0%' }}
        transition={p.spring as Record<string, unknown>}
        style={{
          width: (p.knobSize as number) - 6,
          height: (p.knobSize as number) - 6,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </div>
  )
}

registerComponent({
  type: 'toggle-switch',
  label: 'Toggle Switch',
  defaultWidth: 64,
  defaultHeight: 36,
  defaultParams: {
    onColor: '#6366f1',
    offColor: '#d1d5db',
    isOn: true,
    knobSize: 28,
    borderRadius: 18,
    spring: { type: 'spring' as const, visualDuration: 0.25, bounce: 0.3 },
  },
  dialConfig: {
    onColor: '#6366f1',
    offColor: '#d1d5db',
    isOn: true,
    knobSize: [28, 16, 32],
    borderRadius: [18, 0, 24],
    spring: { type: 'spring' as const, visualDuration: 0.25, bounce: 0.3 },
  },
  Component: ToggleSwitchComponent,
})
