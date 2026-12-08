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
 * HOW: WebGL on a <canvas>. The crumpled paper is drawn ONCE into a texture; each frame only draws
 *      the fire on top (burn edge, flames, embers, sparks, the flash when it catches).
 *      The <html> tag gets data-intro = "playing" → "revealed" → "done" so other parts can react
 *      (the hero waits to animate in, the countdown does its fast "flaming" count).
 */
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { INTRO_KEY } from "@/lib/intro";

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}`;

/* Pass 1, drawn ONCE into a texture: the crumpled paper (heavy maths, so never per frame). */
const PAPER = `precision highp float;
uniform vec2 uRes;
${NOISE}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
/* Crumpled paper = many small flat facets, each tilted its own way, with sharp creases between them. */
vec2 rnd2(vec2 c){return vec2(hash(c),hash(c+19.7));}
vec4 facets(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 r=g+rnd2(i+g)-f;float d=dot(r,r);
    if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2){d2=d;}}
  return vec4(rnd2(id*1.37)*2.-1.,sqrt(d2)-sqrt(d1),0.);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp,uv.y);
  vec2 w=p+(vec2(fbm(p*2.),fbm(p*2.+7.))-.5)*.25;
  vec4 fa=facets(w*5.); vec4 fb=facets(mat2(.8,.6,-.6,.8)*w*11.+3.);
  vec2 tilt=fa.xy*.55+fb.xy*.3+(vec2(fbm(p*3.),fbm(p*3.+5.))-.5)*.6;
  vec3 n=normalize(vec3(tilt,1.));
  float light=clamp(dot(n,normalize(vec3(-.5,.6,.65))),0.,1.);
  float crease=(1.-smoothstep(0.,.05,fa.z))*.8+(1.-smoothstep(0.,.05,fb.z))*.45;
  vec3 paper=vec3(.12,.105,.093)*(.3+1.25*light*light);
  paper+=vec3(.05,.045,.04)*crease*(light-.45);
  paper+=(fbm(p*60.)-.5)*.035;
  paper*=1.-.45*length(uv-.5);
  gl_FragColor=vec4(paper,1.);
}`;

/* Pass 2, every frame: the fire. Burn front from the middle, flames licking up over the site,
   glowing embers in the charred edge, flying sparks, and a flash when it catches. */
const FIRE = `precision highp float;
uniform sampler2D uPaper; uniform vec2 uRes; uniform float uBurn; uniform float uTime; uniform float uFlash;
${NOISE}
float fbm3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
vec3 ramp(float t){return mix(mix(vec3(1.,.96,.8),vec3(1.,.55,.1),smoothstep(0.,.35,t)),vec3(.7,.1,.02),smoothstep(.35,1.,t));}
float sparks(vec2 p,float scale,float speed){
  vec2 q=p*scale; q.y-=uTime*speed; q.x+=sin(q.y*.4+uTime*2.)*.5;
  vec2 id=floor(q); vec2 f=fract(q)-.5; float h=hash(id);
  vec2 off=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6;
  return step(.84,h)*smoothstep(.16,0.,length(f-off))*(.55+.45*sin(uTime*25.+h*60.));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp,uv.y);
  vec3 paper=texture2D(uPaper,uv).rgb;
  vec2 o=vec2(.5*asp,.5);
  float field=length(p-o)+(fbm3(p*3.2+3.)-.5)*.5+(noise(p*13.)-.5)*.06;
  float x=field-uBurn; /* > 0 paper still there, < 0 burnt away */
  float flick=.6+.4*noise(p*22.+vec2(0.,-uTime*11.));
  /* paper side: blackened edge, hot glowing spots, orange light thrown ahead of the fire */
  float pa=smoothstep(0.,.008,x);
  float charZone=1.-smoothstep(0.,.1,x);
  vec3 col=mix(paper,vec3(.03,.012,.006),charZone*.95);
  col+=vec3(1.,.32,.05)*exp(-max(x,0.)*24.)*.35*flick;
  col+=vec3(1.,.45,.1)*smoothstep(.58,.82,noise(p*40.+uTime*.7))*(1.-smoothstep(0.,.08,x))*1.6*flick;
  vec3 rgb=col*pa; float a=pa;
  /* flames: tongues along the edge, stretched tall and scrolling up so they lick upward */
  float k=clamp(asp,.55,1.); /* tall phone screens: thinner, finer flames */
  float n1=fbm3(vec2(p.x*7.,p.y*2.6-uTime*3.8)/k);
  float n2=noise(vec2(p.x*19.,p.y*6.-uTime*7.5)/k);
  float band=1.-abs(x+.03*k)/(.11*k); /* centred a little inside the hole */
  float shape=band*1.45-n1*1.25-n2*.4+.12;
  float fl=clamp(shape,0.,1.);
  float fa=smoothstep(0.,.22,fl);
  vec3 fc=ramp(1.-smoothstep(.05,1.,fl));
  rgb=rgb*(1.-fa*.6)+fc*fa; a=max(a,fa*.88);
  /* the burning rim itself, white-hot in the middle */
  float rim=exp(-abs(x)*110.);
  rgb+=ramp(clamp(abs(x)*25.,0.,1.))*rim*2.*flick; a=max(a,min(rim*1.3,1.));
  /* sparks flying up around the front */
  float s=(sparks(p,34.,2.6)+sparks(p,62.,4.2)*.8)*exp(-abs(x+.06)*9.);
  rgb+=vec3(1.,.72,.35)*s*1.6; a=max(a,min(s,1.));
  /* the flash when it catches */
  float fla=uFlash*exp(-length(p-o)*5.5);
  rgb+=vec3(1.,.66,.3)*fla*1.4; a=max(a,min(fla,1.));
  gl_FragColor=vec4(min(rgb,vec3(1.)),min(a,1.));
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
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const link = (frag: string) => {
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (process.env.NODE_ENV !== "production") console.warn("IntroBurn shader:", gl.getProgramInfoLog(prog));
        return null;
      }
      return prog;
    };
    const paperProg = link(PAPER);
    const fireProg = link(FIRE);
    if (!paperProg || !fireProg) {
      reveal();
      finish();
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const bindQuad = (prog: WebGLProgram) => {
      gl.useProgram(prog);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    };
    const u = (prog: WebGLProgram, name: string) => gl.getUniformLocation(prog, name);
    const uPaperRes = u(paperProg, "uRes");
    const uRes = u(fireProg, "uRes");
    const uBurn = u(fireProg, "uBurn");
    const uTime = u(fireProg, "uTime");
    const uFlash = u(fireProg, "uFlash");

    // The paper never changes, so it is drawn once into a texture; each frame only draws the fire.
    const texture = gl.createTexture();
    const fbo = gl.createFramebuffer();
    const drawPaper = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      bindQuad(paperProg);
      gl.uniform2f(uPaperRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      bindQuad(fireProg);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };

    // Drawn at ~60% of the screen's pixels: the paper is soft, nobody sees the difference, phones stay smooth.
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.6;
      canvas.width = Math.round(window.innerWidth * scale);
      canvas.height = Math.round(window.innerHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      drawPaper();
    };
    resize();
    window.addEventListener("resize", resize);

    const HOLD = 500; // ms of paper + logo before the spark
    const BURN = 1700; // ms for the fire to cross the screen
    // Far enough that the paper AND the flames behind the edge are gone at the end.
    const MAX = Math.hypot(window.innerWidth / window.innerHeight, 1) * 0.5 + 0.47;
    const start = performance.now();
    let last = start;
    let held = 0; // ms spent waiting before the spark
    let progress = 0; // 0 → 1 = burn done
    let speed = 1; // a tap makes it 3x faster
    let frame = 0;
    let lit = false;
    let litAt = 0;
    // Dev only: /?introAt=0.4 freezes the fire at 40% so each stage can be checked on a screenshot.
    const freeze = process.env.NODE_ENV !== "production" ? new URLSearchParams(location.search).get("introAt") : null;

    const draw = (now: number) => {
      const dt = Math.min(now - last, 34);
      last = now;
      if (held < HOLD) held += dt * speed;
      else progress = Math.min(1, progress + (dt * speed) / BURN);
      if (freeze !== null) {
        held = HOLD;
        progress = Number(freeze);
      }
      // It catches with a jump (a hole opens at once), then the fire runs faster and faster.
      const radius = held < HOLD ? -0.1 : 0.13 * Math.min(progress / 0.08, 1) + Math.pow(progress, 1.6) * (MAX - 0.13);
      gl.uniform1f(uBurn, radius);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform1f(uFlash, lit ? Math.exp(-(now - litAt) / 260) : 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // The plain dark background was only there until the first frame is drawn.
      if (canvas.parentElement) canvas.parentElement.style.background = "transparent";
      if (!lit && held >= HOLD) {
        lit = true;
        litAt = now;
        setPhase("lit");
      }
      if (progress > 0.38) reveal();
      if (progress >= 1 && freeze === null) {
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
    <div className={`intro fixed inset-0 z-[100] ${phase === "lit" ? "intro-shake" : ""}`} aria-hidden="true">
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
