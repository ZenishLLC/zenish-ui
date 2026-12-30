"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const fragment = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size;uniform float time;uniform vec3 a,b,c,d;uniform float grain;uniform sampler2D paper;
void main(){
  vec2 uv=gl_FragCoord.xy/size;float ratio=size.x/size.y;vec2 q=vec2(uv.x*ratio,uv.y);
  for(float i=1.;i<4.;i++){q.x+=.32/i*sin(i*1.7*q.y+time*.35+i);q.y+=.28/i*cos(i*1.5*q.x+time*.28);}
  float m=.5+.5*sin(q.x*1.6+q.y),n=.5+.5*cos(q.y*1.9-q.x*.7+time*.2);
  vec3 color=mix(mix(a,b,smoothstep(.1,.9,m)),mix(c,d,m),smoothstep(.25,.95,n));
  color+=(texture2D(paper,gl_FragCoord.xy/128.).r-.5)*grain;
  gl_FragColor=vec4(color,1.);
}`;

export type ShaderGradientProps = {
  /** Four CSS colors, blended from calm to accent. */
  colors?: [string, string, string, string];
  speed?: number;
  /** 0 for smooth, about 0.08 for paper. */
  grain?: number;
  className?: string;
};

/** Slow ribbons of color drawn on the GPU. Stops while off screen, and holds still under reduced motion. */
export function ShaderGradient({ colors = ["var(--card)", "var(--chart-1)", "var(--card)", "var(--chart-2)"], speed = 1, grain = 0.05, className }: ShaderGradientProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const key = colors.join("|");
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    // Grain is a small tile of random dots, repeated across the canvas.
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 128, 128, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, crypto.getRandomValues(new Uint8Array(128 * 128)));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const swatch = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const paint = () => {
      key.split("|").forEach((color, i) => {
        // The canvas resolves variables and any color space down to plain RGB.
        canvas.style.color = color;
        swatch.fillStyle = getComputedStyle(canvas).color;
        swatch.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = swatch.getImageData(0, 0, 1, 1).data;
        gl.uniform3f(at("abcd"[i]!), r / 255, g / 255, b / 255);
      });
      gl.uniform1f(at("grain"), grain);
    };
    let frame = 0;
    let clock = 12;
    let last = 0;
    const draw = (now: number) => {
      clock += last ? Math.min(0.1, (now - last) / 1000) * speed : 0;
      last = now;
      gl.uniform1f(at("time"), clock);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      // Half resolution is enough for soft color, and keeps phones cool.
      canvas.width = Math.max(1, canvas.clientWidth * 0.75);
      canvas.height = Math.max(1, canvas.clientHeight * 0.75);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at("size"), canvas.width, canvas.height);
      restart();
    });
    const theme = new MutationObserver(() => {
      paint();
      restart();
    });
    const seen = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? restart() : cancelAnimationFrame(frame)));
    paint();
    resize.observe(canvas);
    seen.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
      gl.deleteProgram(program);
    };
  }, [key, speed, grain, reduce]);
  return <canvas ref={ref} aria-hidden data-slot="shader-gradient" className={cn("absolute inset-0 size-full bg-tray", className)} />;
}
