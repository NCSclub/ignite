/*
 * COMPONENT: IntroBurn
 * OWNER: Fadi
 * PURPOSE: The first-visit intro: a dark crumpled sheet of paper with the IGNITE logo catches fire
 *          in the middle and burns away fast, revealing the home page underneath.
 *
 * RULES (so it never annoys anyone):
 * - Plays once per visit (sessionStorage). Coming back to the home page = no intro.
 * - Any click, tap, key or scroll makes the fire finish right away.
 * - People who turned on "reduce motion" never see it.
 * - The page is already loaded underneath (good for Google and speed); the intro only covers it.
 * - If JavaScript fails, a CSS safety timer hides the paper after 4 s (app/globals.css: .intro).
 *
 * HOW: a small WebGL program draws the paper and the burning edge on a <canvas>, ~60 times a second.
 *      The <html> tag gets data-intro = "playing" → "revealed" → "done" so other parts can react
 *      (the hero waits to animate in, the countdown does its fast "flaming" count).
 */
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { INTRO_KEY } from "@/lib/intro";

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAGMENT = `precision highp float;
uniform vec2 uRes; uniform float uBurn; uniform float uTime;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
/* Crumpled paper = many small flat facets, each tilted its own way, with sharp creases between them. */
vec2 rnd2(vec2 c){return vec2(hash(c),hash(c+19.7));}
vec4 facets(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+rnd2(i+g)-f;float d=dot(r,r);
    if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2){d2=d;}}
  return vec4(rnd2(id*1.37)*2.-1.,sqrt(d2)-sqrt(d1),0.);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp,uv.y);
  vec2 w=p+(vec2(fbm(p*2.),fbm(p*2.+7.))-.5)*.25; /* bend the facets a little, folds are never perfect */
  vec4 fa=facets(w*5.); vec4 fb=facets(mat2(.8,.6,-.6,.8)*w*11.+3.);
  vec2 tilt=fa.xy*.55+fb.xy*.3+(vec2(fbm(p*3.),fbm(p*3.+5.))-.5)*.6;
  vec3 n=normalize(vec3(tilt,1.));
  float light=clamp(dot(n,normalize(vec3(-.5,.6,.65))),0.,1.);
  float crease=(1.-smoothstep(0.,.05,fa.z))*.8+(1.-smoothstep(0.,.05,fb.z))*.45;
  vec3 paper=vec3(.12,.105,.093)*(.3+1.25*light*light);
  paper+=vec3(.05,.045,.04)*crease*(light-.45); /* creases catch light on one side, shadow on the other */
  paper+=(fbm(p*60.)-.5)*.035;
  paper*=1.-.45*length(uv-.5);
  /* burn: starts in the middle, the edge is ragged (noise) */
  vec2 o=vec2(.5*asp,.5);
  float field=length(p-o)+(fbm(p*3.2+3.)-.5)*.5+(fbm(p*13.)-.5)*.07;
  float x=field-uBurn;
  float alpha=smoothstep(0.,.012,x);
  float charZone=1.-smoothstep(0.,.1,x);
  vec3 col=mix(paper,vec3(.035,.016,.008),charZone*.92);
  float flick=.7+.3*noise(p*28.+uTime*9.);
  float rim=exp(-abs(x)*95.)*(x>-.006?1.:.35);
  vec3 fire=mix(vec3(.95,.2,.02),vec3(1.,.78,.35),exp(-abs(x)*260.));
  col+=fire*rim*1.7*flick;
  float a=max(alpha,min(rim*1.2,1.));
  gl_FragColor=vec4(col*a,a);
}`;

export default function IntroBurn() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"idle" | "lit" | "gone">("idle");

  useEffect(() => {
    const root = document.documentElement;
    // Not playing (already seen / reduce motion): the CSS already hides the paper, nothing to do.
    if (root.dataset.intro !== "playing") return;
    const finish = () => {
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      root.dataset.intro = "done";
      document.body.style.overflow = "";
      setPhase("gone");
    };
    const reveal = () => {
      if (root.dataset.intro === "playing") {
        root.dataset.intro = "revealed";
        window.dispatchEvent(new Event("ignite:intro-reveal"));
      }
    };

    document.body.style.overflow = "hidden";
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!canvas || !gl) {
      // No WebGL: simple fade instead of the fire.
      const t = setTimeout(() => {
        reveal();
        finish();
      }, 900);
      return () => clearTimeout(t);
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (process.env.NODE_ENV !== "production") console.warn("IntroBurn shader:", gl.getProgramInfoLog(program));
      reveal();
      finish();
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uBurn = gl.getUniformLocation(program, "uBurn");
    const uTime = gl.getUniformLocation(program, "uTime");

    // Drawn at ~60% of the screen's pixels: the paper is soft, nobody sees the difference, phones stay smooth.
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.6;
      canvas.width = Math.round(window.innerWidth * scale);
      canvas.height = Math.round(window.innerHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const HOLD = 550; // ms of paper + logo before the spark
    const BURN = 1400; // ms for the fire to cross the screen
    const MAX = Math.hypot(window.innerWidth / window.innerHeight, 1) * 0.5 + 0.45;
    const start = performance.now();
    let last = start;
    let held = 0; // ms spent waiting before the spark
    let progress = 0; // 0 → 1 = burn done
    let speed = 1; // a tap makes it 3x faster
    let frame = 0;
    let lit = false;

    const draw = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (held < HOLD) held += dt * speed;
      else progress = Math.min(1, progress + (dt * speed) / BURN);
      // Slow first (the spark catches), then fast.
      const eased = progress * (0.35 + 0.65 * progress);
      gl.uniform1f(uBurn, -0.02 + eased * (MAX + 0.02));
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // The plain dark background was only there until the first frame is drawn.
      if (canvas.parentElement) canvas.parentElement.style.background = "transparent";
      if (!lit && held >= HOLD) {
        lit = true;
        setPhase("lit");
      }
      if (progress > 0.45) reveal();
      if (progress >= 1) {
        finish();
        return;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    // Impatient visitor (tap, key, scroll): light it now and burn 3x faster.
    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "wheel", "touchstart"];
    const onInput = () => {
      speed = 3;
    };
    events.forEach((ev) => window.addEventListener(ev, onInput, { passive: true }));

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      events.forEach((ev) => window.removeEventListener(ev, onInput));
      document.body.style.overflow = "";
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div className="intro fixed inset-0 z-[100]" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
        <Image
          src="/ignite-logo.svg"
          alt=""
          width={148}
          height={73}
          priority
          className={`intro-logo h-auto w-56 sm:w-80 ${phase === "lit" ? "is-lit" : ""}`}
        />
      </div>
      <p className="absolute inset-x-0 bottom-8 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-white/30">
        Tap to skip
      </p>
    </div>
  );
}
