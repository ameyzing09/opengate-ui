import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'motion/react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { snappy } from '@src/design-system/motion'
import { playSlidePuckNudge } from '@src/design-system/primitives/slideToSubmitNudge'

const INSET_PX = 4
const THRESHOLD = 0.7
const TAP_SLOP = 6

type UseSlideToSubmitButtonArgs = {
  loading: boolean
  disabled: boolean
  resetKey?: number
  requireSlide?: boolean
  onTrigger?: () => void
}

export function useSlideToSubmitButton({
  loading,
  disabled,
  resetKey,
  requireSlide = false,
  onTrigger,
}: UseSlideToSubmitButtonArgs) {
  const reduceMotion = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const puckRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)
  const triggeredRef = useRef(false)
  const dragMovedRef = useRef(false)
  const keyboardSubmitRef = useRef(false)
  const [maxX, setMaxX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [nudgeKey, setNudgeKey] = useState(0)
  const x = useMotionValue(0)
  const travel = maxX > 0 ? maxX : 1
  const labelOpacity = useTransform(x, [0, travel * 0.35], [1, 0])
  const chevronFade = useTransform(x, [0, travel * 0.25], [1, 0])
  const trailScale = useTransform(x, [0, travel], [0.04, 1])
  const locked = disabled || loading
  const idle = !dragging && !loading && !reduceMotion

  const snap = useCallback(
    (target: number, after?: () => void) => {
      if (reduceMotion) {
        x.set(target)
        after?.()
        return
      }
      void animate(x, target, { ...snappy, onComplete: after })
    },
    [reduceMotion, x],
  )

  const nudge = useCallback(() => {
    playSlidePuckNudge(x, reduceMotion)
    setNudgeKey((k) => k + 1)
  }, [reduceMotion, x])

  const fireSubmit = useCallback(() => {
    if (locked || triggeredRef.current) return
    triggeredRef.current = true
    onTrigger?.()
    dragMovedRef.current = false
    if (!requireSlide) submitRef.current?.click()
  }, [locked, onTrigger, requireSlide])

  useLayoutEffect(() => {
    const track = trackRef.current
    const puck = puckRef.current
    if (!track || !puck) return
    const measure = () => {
      setMaxX(Math.max(0, track.clientWidth - puck.offsetWidth - INSET_PX * 2))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (loading && maxX > 0 && !triggeredRef.current) snap(maxX)
  }, [loading, maxX, snap])

  useEffect(() => {
    if (!loading) {
      triggeredRef.current = false
      dragMovedRef.current = false
      keyboardSubmitRef.current = false
      snap(0)
    }
  }, [loading, resetKey, snap])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    setDragging(false)
    if (locked) return
    const slidEnough = Math.abs(info.offset.x) >= TAP_SLOP
    if (requireSlide) {
      if (!slidEnough) {
        nudge()
        return
      }
      if (x.get() >= maxX * THRESHOLD) {
        navigator.vibrate?.(15)
        snap(maxX, fireSubmit)
      } else snap(0)
      return
    }
    if (!slidEnough) {
      snap(maxX, fireSubmit)
      return
    }
    if (x.get() >= maxX * THRESHOLD) {
      navigator.vibrate?.(15)
      snap(maxX, fireSubmit)
    } else snap(0)
  }

  const onSubmitClick = (event: { preventDefault: () => void }) => {
    if (dragMovedRef.current) {
      event.preventDefault()
      dragMovedRef.current = false
      return
    }
    if (requireSlide) {
      event.preventDefault()
      if (keyboardSubmitRef.current) {
        keyboardSubmitRef.current = false
        snap(maxX, fireSubmit)
        return
      }
      nudge()
      return
    }
    if (maxX > 0) snap(maxX)
  }

  const onSubmitKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    if (!requireSlide) return
    event.preventDefault()
    keyboardSubmitRef.current = true
    submitRef.current?.click()
  }

  return {
    trackRef,
    puckRef,
    submitRef,
    x,
    maxX,
    locked,
    idle,
    dragging,
    labelOpacity,
    chevronFade,
    trailScale,
    nudgeKey,
    insetPx: INSET_PX,
    onDragEnd,
    onSubmitClick,
    onSubmitKeyDown,
    onDragStart: () => {
      setDragging(true)
      dragMovedRef.current = false
    },
    onDrag: (_: unknown, info: PanInfo) => {
      if (Math.abs(info.offset.x) >= TAP_SLOP) dragMovedRef.current = true
    },
  }
}
