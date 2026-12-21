/* eslint-disable */
// Wake Slider — Originkit

// Delivered by Originkit · stack: nextjs
"use client";

// Delivered by Originkit · stack: framer
// Paste into a Framer code component. Property controls included.
import * as React from "react"
import { useEffect, useRef, useState } from "react"
/**
 * Wake Slider: a range with no thumb. A row of thin bars, solid up to the
 * value and faint after it, with the reading beside them. Drag anywhere along
 * it. Drag slowly and the bars simply fill; drag fast and every bar the value
 * sweeps past springs up, taller the faster you went, and settles back: a wake
 * left behind the hand. Arrow keys step (Shift for ten), Home and End jump.
 *
 * Each bar holds a little energy. When the value crosses a bar, that bar takes
 * energy from the speed of the drag; every frame all of it decays at the same
 * rate, so the bars crossed longest ago have fallen furthest. That falloff is
 * the wake; nothing draws it. Heights go straight onto each bar's transform
 * from a ref, and the loop runs only while some bar still has energy.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1100
 * @framerIntrinsicHeight 600
 */

interface FontValue {
    fontFamily?: string
    fontWeight?: number | string
    fontStyle?: string
    fontSize?: number | string
    letterSpacing?: string | number
}

interface WakeSliderProps {
    id?: string
    disabled?: boolean
    label?: string
    value: number
    min: number
    max: number
    step: number
    bars: number
    wake: number
    showValue: boolean
    /** Typeface of the reading. Size is the reading's size at Scale 100%. */
    font?: FontValue
    /** Colour of the reading. */
    textColor: string
    /** Fills the whole frame behind the slider. */
    background: string
    activeColor: string
    inactiveColor: string
    scale: number
    onChange: (value: number) => void
    style?: React.CSSProperties
}

const H = 20 // a bar at rest, px
const GAP = 4 // bar pitch minus its width
const BAR = 3
const RISE = 1.6 // extra height at full energy: up to 2.6 times as tall
const READING_GAP = 16
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

const ACTIVE_DEFAULT = "#f7f7f7"
const INACTIVE_DEFAULT = "rgba(255,255,255,0.16)"
// Solid, not transparent: a transparent default keeps the picker at alpha 0, so no pick shows.
const BACKGROUND_DEFAULT = "#0e0e0f"
const TEXT_DEFAULT = "#f7f7f7"

// The default face comes from Google Fonts; Framer loads any other itself.
const WEB_FONT = "Inter"
const WEB_FONT_CSS = "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap"
const SYSTEM_SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
// The reading as it always was: 15 px, medium.
const DEFAULT_FONT: FontValue = { fontFamily: WEB_FONT, fontWeight: 500, fontSize: 15, letterSpacing: "0em" }

function __OriginkitBase_WakeSlider(props: WakeSliderProps) {
    const {
        value, min, max, step, bars, wake, showValue, font,
        textColor = "#f7f7f7",
        background: bgColor = BACKGROUND_DEFAULT,
        activeColor: onColor = ACTIVE_DEFAULT,
        inactiveColor: offColor = INACTIVE_DEFAULT,
        scale = 213, onChange, style,
    } = props
    const zoom = clamp(scale, 25, 300) / 100
    const n = Math.round(clamp(bars, 12, 64))
    const span = max > min ? max - min : 1
    const toFrac = (v: number) => clamp((v - min) / span, 0, 1)
    const snap = (f: number) => {
        const raw = min + clamp(f, 0, 1) * span
        const s = step > 0 ? step : 1
        return clamp(Math.round((raw - min) / s) * s + min, min, max)
    }
    const f = { ...DEFAULT_FONT, ...font }
    const family = f.fontFamily ? String(f.fontFamily) : WEB_FONT
    const decimals = Math.max(0, (String(step).split(".")[1] || "").length)

    const [current, setCurrent] = useState(() => snap(toFrac(value)))
    // Bars sized in whole device pixels, so a 1.25x or 1.5x screen does not
    // round some of them a pixel thinner than their neighbours.
    const [dpr, setDpr] = useState(1)
    useEffect(() => {
        const read = () => setDpr(clamp(window.devicePixelRatio || 1, 1, 4))
        read()
        window.addEventListener("resize", read)
        return () => window.removeEventListener("resize", read)
    }, [])
    const track = useRef<HTMLDivElement | null>(null)

    // Into the document the slider lives in: the builder renders some stages in iframes.
    useEffect(() => {
        const doc = track.current?.ownerDocument
        if (!doc || family !== WEB_FONT || doc.querySelector("link[data-wake-slider-font]")) return
        const l = doc.createElement("link")
        l.rel = "stylesheet"
        l.href = WEB_FONT_CSS
        l.dataset.wakeSliderFont = "1"
        doc.head.appendChild(l)
    }, [family])
    const els = useRef<(HTMLSpanElement | null)[]>([])
    const st = useRef({
        energy: new Float32Array(n),
        down: false,
        lastX: 0,
        lastT: 0,
        speed: 0,
        raf: 0,
        at: toFrac(value), // the value as a fraction, without React in the way
        value: snap(toFrac(value)),
    })
    const live = useRef({ wake, onChange })
    live.current = { wake, onChange }

    // A new bar count is a new row.
    useEffect(() => {
        st.current.energy = new Float32Array(n)
    }, [n])

    // The value control is the source of truth whenever it changes.
    useEffect(() => {
        const v = snap(toFrac(value))
        st.current.at = toFrac(v)
        st.current.value = v
        setCurrent(v)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, min, max, step])

    const loop = () => {
        const s = st.current
        if (s.raf) return
        let prev = performance.now()
        const run = (now: number) => {
            const dt = Math.min(0.05, (now - prev) / 1000)
            prev = now
            let alive = false
            const fall = Math.exp(-dt * 6.5)
            for (let i = 0; i < s.energy.length; i++) {
                s.energy[i] *= fall
                if (s.energy[i] < 0.002) s.energy[i] = 0
                else alive = true
                const b = els.current[i]
                // At rest the transform is cleared, so the bar paints on the
                // pixel grid again instead of as a blurred, scaled copy.
                if (b) b.style.transform = s.energy[i] ? `scaleY(${(1 + s.energy[i] * RISE).toFixed(3)})` : ""
            }
            s.raf = alive || s.down ? requestAnimationFrame(run) : 0
        }
        s.raf = requestAnimationFrame(run)
    }

    useEffect(() => () => cancelAnimationFrame(st.current.raf), [])

    // Move the value to a fraction, waking every bar it passes.
    const to = (f: number, speed: number) => {
        const s = st.current
        const knob = live.current.wake
        const next = snap(f)
        f = toFrac(next)
        const from = s.at
        s.at = f
        const a = Math.round(from * (n - 1))
        const b = Math.round(f * (n - 1))
        // How hard: the drag's speed through a curve that saturates, scaled by the knob.
        const push = (1 - Math.exp(-speed / 900)) * (knob / 60)
        const lo = Math.min(a, b)
        const hi = Math.max(a, b)
        for (let i = lo; i <= hi; i++) s.energy[i] = Math.max(s.energy[i], push)
        if (next !== s.value) {
            s.value = next
            setCurrent(next)
            live.current.onChange?.(next)
        }
        loop()
    }

    // Screen px over track px, so speed reads the same inside a scaled frame.
    const geometry = (clientX: number) => {
        const r = track.current!.getBoundingClientRect()
        const k = track.current!.offsetWidth ? r.width / track.current!.offsetWidth : 1
        return { f: (clientX - r.left) / r.width, k }
    }

    const lit = Math.round(toFrac(current) * (n - 1))
    // Screen pixels per CSS px, Scale included, so bars stay even at any size.
    const px = dpr * zoom
    const dev = (v: number) => Math.round(v * px) / px
    const barW = Math.max(1 / px, dev(BAR))
    const barH = Math.max(1 / px, dev(H))
    const pitch = dev(BAR + GAP)
    const trackH = H * (1 + RISE)
    const barTop = dev((trackH - barH) / 2)
    const trackW = (n - 1) * pitch + barW
    // Wide enough for the longest reading, so the row never shifts as the number changes.
    const readingCh = Math.max(String(min.toFixed(decimals)).length, String(max.toFixed(decimals)).length)

    return (
        // The frame: fills it edge to edge with the Background and centres the slider in it.
        <div style={{ width: "100%", height: "100%", ...style, display: "flex", alignItems: "center", justifyContent: "flex-start", background: bgColor }}>
        <div
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: READING_GAP,
                // Side padding matches the air above and below the bars.
                boxSizing: "border-box",
                padding: `0 ${(H * RISE) / 2}px`,
                userSelect: "none",
                WebkitUserSelect: "none",
                // zoom, not transform: the layout box grows with it, so
                // the auto-sized Framer frame fits the scaled slider.
                zoom,
            }}
        >
            <style>{`.wks-track:focus-visible { box-shadow: 0 0 0 2px ${onColor}; }`}</style>
            <div
                ref={track}
                className="wks-track"
                id={props.id}
                role="slider"
                tabIndex={props.disabled ? -1 : 0}
                aria-disabled={props.disabled || undefined}
                aria-label={props.label || "Value"}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={current}
                onPointerDown={(e) => {
                    if (props.disabled) return
                    const s = st.current
                    try {
                        e.currentTarget.setPointerCapture(e.pointerId)
                    } catch {
                        /* a scripted pointer */
                    }
                    s.down = true
                    s.lastX = e.clientX
                    s.lastT = performance.now()
                    s.speed = 0
                    to(geometry(e.clientX).f, 0)
                }}
                onPointerMove={(e) => {
                    const s = st.current
                    if (!s.down) return
                    const now = performance.now()
                    const dt = Math.max(0.008, (now - s.lastT) / 1000)
                    const { f, k } = geometry(e.clientX)
                    // Speed in track px per second, smoothed so one jittery frame cannot fake a fling.
                    const v = Math.abs(e.clientX - s.lastX) / k / dt
                    s.speed = s.speed * 0.5 + v * 0.5
                    s.lastX = e.clientX
                    s.lastT = now
                    to(f, s.speed)
                }}
                onPointerUp={(e) => {
                    st.current.down = false
                    try {
                        e.currentTarget.releasePointerCapture(e.pointerId)
                    } catch {
                        /* never captured */
                    }
                }}
                onPointerCancel={() => (st.current.down = false)}
                onKeyDown={(e) => {
                    if (props.disabled) return
                    const s = step > 0 ? step : 1
                    const big = e.shiftKey ? 10 : 1
                    let next: number | null = null
                    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = current + s * big
                    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = current - s * big
                    if (e.key === "PageUp") next = current + s * 10
                    if (e.key === "PageDown") next = current - s * 10
                    if (e.key === "Home") next = min
                    if (e.key === "End") next = max
                    if (next === null) return
                    e.preventDefault()
                    // A key press is a small, quick step: a little wake.
                    to(toFrac(clamp(next, min, max)), 600)
                }}
                style={{
                    position: "relative",
                    width: trackW,
                    height: trackH,
                    borderRadius: 6,
                    outline: "none",
                    cursor: "ew-resize",
                    touchAction: "none",
                }}
            >
                {Array.from({ length: n }, (_, i) => {
                    const on = current > min && i <= lit
                    return (
                        <span
                            key={i}
                            ref={(b) => {
                                els.current[i] = b
                            }}
                            style={{
                                // Each bar placed from the track edge on its own, not by flex
                                // spacing, so rounding never accumulates along the row.
                                position: "absolute",
                                left: i * pitch,
                                top: barTop,
                                width: barW,
                                height: barH,
                                borderRadius: barW / 2,
                                background: on ? onColor : offColor,
                                transformOrigin: "50% 50%",
                                transition: "background-color .12s",
                                pointerEvents: "none",
                            }}
                        />
                    )
                })}
            </div>
            {showValue && (
                <span
                    aria-hidden
                    style={{
                        minWidth: `${readingCh}ch`,
                        fontFamily: `"${family}", ${SYSTEM_SANS}`,
                        fontWeight: f.fontWeight,
                        fontStyle: f.fontStyle,
                        fontSize: f.fontSize,
                        letterSpacing: f.letterSpacing,
                        lineHeight: 1,
                        whiteSpace: "nowrap",
                        color: textColor,
                        fontVariantNumeric: "tabular-nums",
                        textAlign: "right",
                    }}
                >
                    {current.toFixed(decimals)}
                </span>
            )}
        </div>
        </div>
    )
}

WakeSlider.defaultProps = {
    value: 50,
    min: 0,
    max: 100,
    step: 1,
    bars: 39,
    wake: 56,
    showValue: true,
    font: DEFAULT_FONT,
    textColor: "#F7F7F7",
    background: "#0E0E0F00",
    activeColor: ACTIVE_DEFAULT,
    inactiveColor: INACTIVE_DEFAULT,
    scale: 112,
}

// Control order arranged in the builder.

const __originkitPresetProps = {
  "background": "#0E0E0F00",
  "textColor": "#F7F7F7",
  "bars": 39,
  "wake": 56,
  "scale": 112
};

export default function WakeSlider(props: Record<string, unknown>) {
  return <__OriginkitBase_WakeSlider {...({ ...__originkitPresetProps, ...props } as unknown as import("react").ComponentProps<typeof __OriginkitBase_WakeSlider>)} />;
}
