
import { useEffect, useRef } from 'react'

const layers = [
  [.12, .17, [47, 35, 181], -.15, .045, 1],
  [.15, .17, [13, 76, 230], 0, .065, 1.13],
  [.19, .19, [0, 184, 191], .25, .06, 1],
  [.23, .16, [28, 198, 103], .4, .055, 1.13],
  [.27, .15, [194, 161, 46], .55, .029, 1],
  [.76, .13, [49, 40, 172], 1.8, .035, 1],
  [.78, .13, [12, 83, 213], 2, .05, 1.13],
  [.83, .15, [0, 169, 157], 2.3, .055, 1],
  [.86, .12, [72, 177, 49], 2.6, .045, 1.13],
  [.89, .12, [201, 148, 46], 2.75, .025, 1],
]

function saturate(rgb, factor) {
  const luminance =
    .2126 * rgb[0] +
    .7152 * rgb[1] +
    .0722 * rgb[2]

  return rgb.map(value =>
    Math.round(
      Math.max(
        0,
        Math.min(
          255,
          luminance + (value - luminance) * factor
        )
      )
    )
  )
}

const colours = layers.map(
  ([base, amplitude, rgb, phase, opacity, saturation]) => ({
    base,
    amplitude,
    colour: saturate(rgb, saturation).join(','),
    phase,
    opacity,
  })
)

export default function AuroraBackground({ pointerRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    if (!ctx) return

    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    let width = 0
    let height = 0
    let frameId
    let px = 0
    let py = 0
    let startTime = null

    function draw(timestamp = 0) {
      if (!width || !height) return

      if (startTime === null) startTime = timestamp

      const reduced = motionPreference.matches

      const t = reduced
        ? 0
        : (timestamp - startTime) * .00017

      const pointer = pointerRef.current

      px += ((reduced ? 0 : pointer.x) - px) * .025
      py += ((reduced ? 0 : pointer.y) - py) * .025

      ctx.globalCompositeOperation = 'source-over'

      ctx.fillStyle = '#01040b'
      ctx.fillRect(0, 0, width, height)

      const background = ctx.createRadialGradient(
        width * .5,
        height * .45,
        0,
        width * .5,
        height * .45,
        Math.max(width, height) * .8
      )

      background.addColorStop(0, '#050e19')
      background.addColorStop(1, '#010309')

      ctx.fillStyle = background
      ctx.fillRect(0, 0, width, height)

      ctx.globalCompositeOperation = 'screen'

      colours.forEach((layer, index) => {
        for (let k = 0; k < 65; k++) {
          const s = k / 65
          const offset = (s - .5) * height * .18

          ctx.beginPath()

          for (let x = -20; x <= width + 20; x += 5) {
            const u = x / width

            const y =
              height * (
                layer.base +
                layer.amplitude *
                  Math.sin(u * 4.4 + t + layer.phase) +
                .035 *
                  Math.sin(u * 9 - t * .7 + layer.phase)
              ) +
              offset +
              py * 35 +
              px * 20 * Math.sin(u * 3 + index)

            if (x === -20) {
              ctx.moveTo(x, y)
            } else {
              ctx.lineTo(x, y)
            }
          }

          const alpha =
            layer.opacity *
            .82 *
            Math.pow(Math.sin(s * Math.PI), 2)

          ctx.strokeStyle =
            `rgba(${layer.colour},${alpha})`

          ctx.lineWidth = 2.8
          ctx.stroke()
        }
      })

      ctx.globalCompositeOperation = 'source-over'
    }

    function animate(timestamp) {
      draw(timestamp)
      frameId = requestAnimationFrame(animate)
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect()

      width = bounds.width
      height = bounds.height

      const ratio = Math.min(
        window.devicePixelRatio || 1,
        1.5
      )

      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

      if (motionPreference.matches) draw()
    }

    function restart() {
      cancelAnimationFrame(frameId)

      if (motionPreference.matches) {
        px = 0
        py = 0
        draw()
      } else {
        frameId = requestAnimationFrame(animate)
      }
    }

    const observer = new ResizeObserver(resize)

    observer.observe(canvas)

    resize()
    restart()

    motionPreference.addEventListener('change', restart)

    return () => {
      cancelAnimationFrame(frameId)
      observer.disconnect()

      motionPreference.removeEventListener(
        'change',
        restart
      )
    }
  }, [pointerRef])

  return (
    <canvas
      ref={canvasRef}
      className="aurora-background"
      aria-hidden="true"
    />
  )
}
