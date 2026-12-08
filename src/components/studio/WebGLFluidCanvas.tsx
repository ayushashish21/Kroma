import { useEffect, useRef } from 'react'
import { hexToRgb } from '../../utils/colorMath'

interface WebGLFluidCanvasProps {
  colors: [string, string, string, string, string]
  speed: number
  warp: number
  withGrain: boolean
  canvasRef?: React.RefObject<HTMLCanvasElement | null>
}

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`

const FRAG_SRC = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform float u_warp;
  uniform float u_grain;
  uniform vec3 u_c0;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;
  uniform vec3 u_c4;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    float t = u_time;
    float w = u_warp;

    vec2 q = vec2(
      noise(p * 2.2 + vec2(t * 0.25, t * 0.18)),
      noise(p * 2.2 + vec2(-t * 0.20, t * 0.30) + 4.1)
    );

    vec2 r = vec2(
      noise(p * 2.6 + w * q + vec2(1.7, 9.2) + t * 0.15),
      noise(p * 2.6 + w * q + vec2(8.3, 2.8) - t * 0.12)
    );

    float f = noise(p * 2.0 + w * r);

    vec3 col = mix(u_c0, u_c1, smoothstep(0.15, 0.75, f));
    col = mix(col, u_c3, smoothstep(0.32, 0.85, q.x) * 0.85);
    col = mix(col, u_c4, smoothstep(0.35, 0.90, r.y) * 0.78);
    col = mix(col, u_c2, pow(smoothstep(0.62, 0.98, f * r.x), 2.0) * 0.35);

    if (u_grain > 0.5) {
      float g = (hash(uv * u_res + fract(t)) - 0.5) * 0.055;
      col += g;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`

function toVec3(hex: string): [number, number, number] {
  const { r, g, b } = hexToRgb(hex)
  return [r / 255, g / 255, b / 255]
}

export function WebGLFluidCanvas({
  colors,
  speed,
  warp,
  withGrain,
  canvasRef,
}: WebGLFluidCanvasProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null)
  const activeRef = canvasRef ?? internalRef
  const paramsRef = useRef({ colors, speed, warp, withGrain })
  paramsRef.current = { colors, speed, warp, withGrain }

  useEffect(() => {
    const canvas = activeRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: true })
    if (!gl) return

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return shader
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )

    const posLoc = gl.getAttribLocation(program, 'a_pos')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(program, 'u_time')
    const uRes = gl.getUniformLocation(program, 'u_res')
    const uWarp = gl.getUniformLocation(program, 'u_warp')
    const uGrain = gl.getUniformLocation(program, 'u_grain')
    const uC = [
      gl.getUniformLocation(program, 'u_c0'),
      gl.getUniformLocation(program, 'u_c1'),
      gl.getUniformLocation(program, 'u_c2'),
      gl.getUniformLocation(program, 'u_c3'),
      gl.getUniformLocation(program, 'u_c4'),
    ]

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(2, Math.floor(rect.width * dpr))
      const h = Math.max(2, Math.floor(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let elapsed = 0
    let lastTs = performance.now()

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      const { colors: curColors, speed: curSpeed, warp: curWarp, withGrain: curGrain } =
        paramsRef.current

      if (!reducedMotion) {
        elapsed += dt * curSpeed
      }

      gl.uniform1f(uTime, elapsed)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uWarp, curWarp)
      gl.uniform1f(uGrain, curGrain ? 1.0 : 0.0)

      curColors.forEach((hex, idx) => {
        const [r, g, b] = toVec3(hex)
        gl.uniform3f(uC[idx], r, g, b)
      })

      gl.drawArrays(gl.TRIANGLES, 0, 6)
      rafId = window.requestAnimationFrame(frame)
    }

    rafId = window.requestAnimationFrame(frame)

    return () => {
      window.cancelAnimationFrame(rafId)
      observer.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [activeRef])

  return <canvas ref={activeRef} className="h-full w-full block" />
}
