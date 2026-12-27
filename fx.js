/* NURA+ look: procedural noise, soft shadows, planar reflection, particles, volumetric light, colour grade.
   Everything you may want to tune is in LOOK. 0 switches a thing off. */
const LOOK = {
  grain: .012,        /* film grain over background and cans */
  surface: .08,       /* fine unevenness of the satin print */
  shadow: .40,        /* floor shadow density */
  lightSize: .085,    /* bigger light = softer shadow edge with distance */
  reflection: .72,    /* mirror strength at the contact line */
  blur: 1,            /* how quickly the reflection goes out of focus */
  dust: .55,          /* floating dust in the light */
  drops: .8,          /* droplets when a can flips */
  dustCount: 80, dropCount: 32,
  light: 1,           /* volumetric light */
  contrast: .20, saturation: 1.10, warm: .016, cool: .018, vignette: .10   /* grade */
};

const FX = (() => {
  const f = v => Number(v).toFixed(4);
  const NOISE = `
  float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float vn(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
  float fbm(vec2 p){return vn(p)*.6+vn(p*2.13+7.7)*.28+vn(p*4.7+3.1)*.12;}
  float shaft(float a,float t){return smoothstep(.22,.78,vn(vec2(a*11.,t*.05))*.65+vn(vec2(a*27.+4.,t*.08))*.35);}`;
  /* works on display values, 0..1 */
  const GRADE = `
  vec3 grade(vec3 c){
    float l=dot(c,vec3(.299,.587,.114));
    c=mix(vec3(l),c,${f(LOOK.saturation)});
    c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),${f(LOOK.contrast)});
    c+=vec3(-.35,.05,1.)*${f(LOOK.cool)}*(1.-smoothstep(0.,.6,l));
    c+=vec3(1.,.45,-.6)*${f(LOOK.warm)}*smoothstep(.55,1.,l);
    return clamp(c,0.,1.);}
  float grain(vec2 px,float s){return (h21(px+s*17.)+h21(px+s*29.+211.)-1.)*${f(LOOK.grain)};}`;

  /* ---------- background: light marched through fog, blocked by the can ---------- */
  function background(cv, lite) {
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const fs = `precision highp float;uniform vec2 R;uniform float T,S,K,F;uniform vec3 A,B;uniform vec4 C;uniform vec2 D;${NOISE}${GRADE}
    float cap(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/max(dot(e,e),1e-5),0.,1.));}
    void main(){
      vec2 p=gl_FragCoord.xy/R.y,L=vec2(-.32,1.42);float asp=R.x/R.y;
      vec2 ax=vec2(-sin(D.x),cos(D.x))*D.y,a=C.xy-ax,b=C.xy+ax;
      float j=${lite ? '.5' : 'h21(gl_FragCoord.xy+S)'},acc=0.;
      for(int i=0;i<16;i++){vec2 q=mix(p,L,(float(i)+j)/16.*.92);float d=cap(q,a,b)-C.z;
        float v=mix(1.,smoothstep(-.012,.05+distance(q,C.xy)*.10,d),C.w);
        acc+=v*(.55+.65*fbm(q*2.1+vec2(-T*.022,T*.011)));}
      acc/=16.;vec2 d=p-L;float ang=atan(d.y,d.x),len=length(d);
      float s=mix(.38,1.,shaft(ang,T))*exp(-len*.34)*1.75;
      float lit=clamp(acc*s*${f(LOOK.light)},0.,1.);
      vec3 lo=mix(A,B,.66),hi=mix(A,vec3(1.),.80);
      vec3 c=mix(lo,hi,smoothstep(.06,.92,lit));
      float fl=smoothstep(0.,.10,F-p.y);c=mix(c,mix(c,hi,.26),fl*C.w);
      c*=1.-${f(LOOK.vignette)}*smoothstep(.45,1.15,length((p-vec2(asp*.5,.5))/vec2(max(asp,1.)*.62,.72)));
      c=grade(c)+${lite ? '(h21(gl_FragCoord.xy)-.5)*.006' : 'grain(gl_FragCoord.xy,S)'};gl_FragColor=vec4(c,1.);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'v'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'v'), 2, gl.FLOAT, false, 0, 0);
    const u = {}; for (const n of 'RTSKFABCD') u[n] = gl.getUniformLocation(p, n);
    return { size(w, h) { cv.width = Math.round(w); cv.height = Math.round(h); gl.viewport(0, 0, cv.width, cv.height); },
      draw(o) { gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, o.t); gl.uniform1f(u.S, o.seed); gl.uniform1f(u.F, o.floor); gl.uniform3fv(u.A, o.a); gl.uniform3fv(u.B, o.b); gl.uniform4f(u.C, o.x, o.y, o.r, o.on); gl.uniform2f(u.D, o.ang, o.half); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  }

  /* ---------- foreground ---------- */
  /* lite = phones: same picture, cheaper way to get there */
  function create(r, scene, cam, cans, bgCanvas, lite, beat = 1 / 60) {
    const V = THREE.Vector3, bg = background(bgCanvas, lite), GROUND = -2.55;
    r.setClearColor(0x000000, 0); r.autoClear = true;

    /* satin print: noise in roughness and a breath of it in the ink */
    const satin = (m, extra) => {
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, extra || {});
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOp;varying float vWy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp=position;vWy=(modelMatrix*vec4(position,1.)).y;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vOp;varying float vWy;${extra ? 'uniform float uG,uF,uA;' : ''}${NOISE}`);
        if (m.map && !lite) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          vec2 nq=vec2(atan(vOp.x,vOp.z)*3.,vOp.y*3.);roughnessFactor=clamp(roughnessFactor+(fbm(nq*2.2)-.5)*${f(LOOK.surface * 1.6)}+(vn(nq*46.)-.5)*${f(LOOK.surface)},.2,1.);`)
          .replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb*=1.+(vn(vec2(atan(vOp.x,vOp.z),vOp.y)*150.)-.5)*${f(LOOK.surface * .3)};`);
        if (extra) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat dn=uG-vWy;if(dn<0.)discard;gl_FragColor.a*=uA*pow(clamp(1.-dn/uF,0.,1.),1.7);');
      };
      m.customProgramCacheKey = () => (extra ? 'mirror' : 'can') + (m.map ? 1 : 0); m.needsUpdate = true;
    };

    /* planar reflection: the same cans mirrored in the floor, drawn into their own picture */
    const mscene = new THREE.Scene(); mscene.environment = scene.environment; scene.children.filter(o => o.isLight).forEach(l => mscene.add(l.clone()));
    /* soft shadow: distance from the floor's light ray to the can, penumbra widening along the ray */
    const floorGeo = new THREE.PlaneGeometry(20, 13).rotateX(-Math.PI / 2).translate(6.5, 0, -2);
    for (const c of cans) {
      c.mats.forEach(m => satin(m));
      const u = c.mu = { uG: { value: 0 }, uF: { value: 1 }, uA: { value: 0 } }, map = new Map();
      c.mirror = new THREE.Group(); c.mirror.matrixAutoUpdate = false; const copy = c.model.clone(); copy.traverse(n => { if (!n.material) return; if (!map.has(n.material)) { const k = n.material.clone(); k.transparent = true; if (k.clearcoat) k.clearcoat = 0; satin(k, u); map.set(n.material, k); } n.material = map.get(n.material); });
      copy.position.set(0, 0, 0); copy.rotation.set(0, 0, 0); c.mirror.add(copy); mscene.add(c.mirror);
      c.fu = { a: { value: new V() }, b: { value: new V() }, o: { value: 0 }, col: { value: new THREE.Color() }, seed: { value: 0 } };
      c.floor = new THREE.Mesh(floorGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: c.fu,
        vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 p;uniform vec3 a,b,col;uniform float o;${NOISE}
        void main(){vec3 rd=normalize(vec3(-1.,.44,.62)),ba=b-a,oa=p-a;float oad=dot(oa,rd),bad=dot(ba,rd),bb=dot(ba,ba),ob=dot(oa,ba);
          float s=clamp((ob-oad*bad)/max(bb-bad*bad,1e-4),0.,1.),t=max(s*bad-oad,0.);float d=length(oa+rd*t-ba*s)-.97,w=.03+t*${f(LOOK.lightSize)};
          float sh=(1.-smoothstep(-w,w,d))*exp(-t*.17);
          float s0=clamp(ob/bb,0.,1.),d0=length(oa-ba*s0)-.97;float ao=pow(clamp(1.-d0/1.05,0.,1.),2.6);
          float k=1.-(1.-sh*.8)*(1.-ao*.85);k*=1.+(${lite ? 'vn' : 'fbm'}(p.xz*1.6)-.5)*.22;
          k*=smoothstep(16.,8.,p.x)*smoothstep(-8.3,-5.,p.z);
          gl_FragColor=vec4(col,clamp(k*o*${f(LOOK.shadow)},0.,1.));}` }));
      c.floor.position.y = GROUND; c.floor.renderOrder = -3; c.o.add(c.floor);
    }

    const RT = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }), rMirror = RT(), rMain = RT({ samples: 4 });
    const quad = new THREE.BufferGeometry(); quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const QV = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
    const mu = { m: { value: rMirror.texture }, g: { value: 0 }, px: { value: new THREE.Vector2() }, y: { value: new THREE.Vector2(0, 1) } }, TAPS = lite ? 9 : 18;
    /* only the strip of the screen where the reflection is */
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: mu, vertexShader: 'varying vec2 v;uniform vec2 y;void main(){v=vec2(position.x*.5+.5,mix(y.x,y.y,position.y*.5+.5));gl_Position=vec4(v*2.-1.,0.,1.);}', transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
      fragmentShader: `varying vec2 v;uniform sampler2D m;uniform float g;uniform vec2 px;${NOISE}
      void main(){float dn=clamp((g-v.y)*6.,0.,1.);vec2 w=vec2((fbm(vec2(v.x*26.,v.y*90.))-.5)*.010*dn,0.);float R=(1.+dn*15.)*${f(LOOK.blur)};vec4 c=vec4(0.);float W=0.,j=h21(gl_FragCoord.xy)*6.28;
        for(int i=0;i<${TAPS};i++){float k=(float(i)+.5)/${TAPS}.,an=float(i)*2.39996+j,q=1.-k*.6;c+=texture2D(m,v+w+vec2(cos(an),sin(an))*sqrt(k)*R*px)*q;W+=q;}
        gl_FragColor=c/W*${f(LOOK.reflection)};}` }));
    glass.frustumCulled = false; glass.renderOrder = -2; scene.add(glass);

    /* particles: dust that lights up inside the shafts, droplets thrown off by a flip */
    const pu = { t: { value: 0 }, H: { value: 1 }, amt: { value: 0 }, asp: { value: 1 }, col: { value: new THREE.Color() } };
    const pts = (n, fill, u, vs, fs) => { const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), Q = new Float32Array(n * 3); for (let i = 0; i < n; i++) fill(P, Q, i * 3, i); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('q', new THREE.BufferAttribute(Q, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; };
    const rnd = Math.random;
    pts(lite ? LOOK.dustCount >> 1 : LOOK.dustCount, (P, Q, k) => { P[k] = rnd(); P[k + 1] = rnd(); P[k + 2] = rnd() ** 1.4 * 13 - 5; Q[k] = rnd(); Q[k + 1] = rnd(); Q[k + 2] = rnd(); }, pu,
      `attribute vec3 q;uniform float t,H,asp;varying float al,hot,bl;${NOISE}
      void main(){vec3 p=position;float w=(18.-p.z)*.231;float y=fract(p.y+t*(.006+q.x*.012)),x=fract(p.x+t*.004*(q.y-.3)+sin(t*.23+q.z*6.3)*.012);
        vec3 s=vec3((x*2.-1.)*w*asp*1.1,(y*2.-1.)*w*1.1,p.z);vec4 mv=modelViewMatrix*vec4(s,1.);gl_Position=projectionMatrix*mv;
        vec2 sc=gl_Position.xy/gl_Position.w*.5+.5;sc.x*=asp;vec2 d=sc-vec2(-.32,1.42);hot=shaft(atan(d.y,d.x),t)*exp(-length(d)*.25);
        bl=smoothstep(1.5,8.,abs(p.z));float r=mix(.013,.034,q.x*q.x)*(1.+bl*1.2);gl_PointSize=max(1.5,r*H/(.4617*-mv.z)*2.);
        al=smoothstep(0.,.12,y)*smoothstep(1.,.88,y)*(.55+.45*sin(t*(.5+q.y)+q.z*6.3))/(1.+bl*6.);}`,
      `uniform float amt;uniform vec3 col;varying float al,hot,bl;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(mix(.15,.72,bl),1.,d))*al*amt*(.35+1.2*hot);if(a<.004)discard;gl_FragColor=vec4(mix(col,vec3(1.),.45+.55*smoothstep(.05,.35,hot+bl*.4)),min(a,1.)*${f(LOOK.dust)});}`);
    const bu = { b: { value: 9 }, H: pu.H, org: { value: new V() }, s: { value: 1 }, col: pu.col };
    const drops = pts(LOOK.dropCount, (P, Q, k) => { const a = rnd() * 6.283, y = rnd() * 2 - 1; P[k] = Math.cos(a) * (.8 + rnd() * .5); P[k + 1] = y * 1.9; P[k + 2] = Math.sin(a) * (.7 + rnd() * .7); Q[k] = rnd(); Q[k + 1] = rnd(); Q[k + 2] = rnd(); }, bu,
      `attribute vec3 q;uniform float b,H,s;uniform vec3 org;varying float al;void main(){float t=max(b-q.y*.22-.14,0.);vec3 d=normalize(vec3(position.x,position.y*.35+.45,position.z));
        vec3 p=position*.9+d*(1.6+q.x*3.4)*(1.-exp(-t*2.6));p.y-=2.1*t*t;vec4 mv=modelViewMatrix*vec4(org+p*s,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=mix(.022,.075,q.z*q.z*q.z)*s*H/(.4617*-mv.z)*2.;al=step(.001,t)*smoothstep(1.25+q.x*.35,.55,t);}`,
      `uniform vec3 col;varying float al;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float r=length(p);if(r>1.||al<.01)discard;
        float rim=smoothstep(.35,1.,r),hi=smoothstep(.42,.0,length(p-vec2(-.34,.40)));vec3 c=mix(vec3(1.),col,.20+rim*.55)+hi;gl_FragColor=vec4(c,al*(.30+rim*.5+hi)*smoothstep(1.,.86,r)*${f(LOOK.drops)});}`);

    /* last pass: soft shoulder for the highlights, grade, grain */
    const cu = { m: { value: rMain.texture }, s: { value: 0 } }, post = new THREE.Scene(), pc = new THREE.Camera();
    const pq = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: cu, vertexShader: QV, blending: THREE.NoBlending, depthTest: false, depthWrite: false,
      fragmentShader: `varying vec2 v;uniform sampler2D m;uniform float s;${NOISE}${GRADE}
      vec3 curve(vec3 c){return mix(c,.74+.26*(1.-exp(-(c-.74)/.30)),step(.74,c));}
      void main(){vec4 c=texture2D(m,v);if(c.a<.002){gl_FragColor=vec4(0.);return;}vec3 x=curve(max(c.rgb/c.a,0.));
        x=mix(x*12.92,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x));x=grade(x)+grain(gl_FragCoord.xy,s);float a=min(c.a,1.);gl_FragColor=vec4(clamp(x,0.,1.)*a,a);}` })); pq.frustumCulled = false; post.add(pq);

    const A = new THREE.Color('#e6f3f7'), B = new THREE.Color('#c6e5ec'), sA = A.clone(), sB = B.clone(), ink = new THREE.Color(), dark = new THREE.Color(), R = new THREE.Matrix4(), M = new THREE.Matrix4(), v = new V(), v2 = new V();
    /* colours for the background stay in display space */
    const raw = (c, h) => c.setRGB(...[1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), THREE.LinearSRGBColorSpace);
    raw(A, '#e6f3f7'); raw(B, '#c6e5ec'); sA.copy(A); sB.copy(B);
    let W = 1, H = 1, dpr = 1, q = 1, frame = 0, slow = 0, was = 0, limit = Math.max(.024, beat * 1.3), tick = 0; const bgScale = () => lite ? .42 : Math.min(1, dpr * .8) * q;
    const size = () => { r.setPixelRatio(dpr * q); r.setSize(W, H, false); const w = Math.max(2, Math.round(W * dpr * q)), h = Math.max(2, Math.round(H * dpr * q)); rMain.setSize(w, h); rMirror.setSize(w >> 1, h >> 1); mu.px.value.set(2 / w, 2 / h); pu.H.value = h; pu.asp.value = W / H; bg && bg.size(W * bgScale(), H * bgScale()); };
    /* Step the resolution down only if it really helps. A phone in low power mode is held at 30 frames
       whatever we draw; then the step brings nothing, so take it back and stay sharp. */
    const adapt = raw => {
      if (!raw || raw > .15) return; slow = frame++ ? slow * .95 + raw * .05 : raw; if (frame < 75) return;
      if (was) { if (slow > was * .88) { q = 1; limit = was * 1.25; size(); } was = 0; frame = 0; }
      else if (slow > limit && q === 1) { was = slow; q = .72; frame = 0; size(); }
    };
    return {
      ok: !!bg,
      resize(w, h, d) { W = w; H = h; dpr = d; size(); },
      ground(tint, soft, deep) { raw(sA, tint); raw(sB, soft); ink.set(deep); },
      /* everything once off screen, so the first flip doesn't wait for shaders and textures */
      warm() {
        const all = []; [scene, mscene].forEach(x => x.traverse(n => { all.push([n, n.visible, n.frustumCulled]); n.visible = true; n.frustumCulled = false; }));
        r.setRenderTarget(rMirror); r.render(mscene, cam); r.setRenderTarget(rMain); r.render(scene, cam); r.setRenderTarget(null);
        all.forEach(([n, a, b]) => { n.visible = a; n.frustumCulled = b; });
      },
      burst(t) { bu.b.value = t; },
      /* s: t, dt, U (px per unit), sh, fade (reflection length in radii), vis per can, main index, dust */
      render(s) {
        const e = s.dt >= 1 ? 1 : 1 - Math.exp(-s.dt * 5); A.lerp(sA, e); B.lerp(sB, e); pu.col.value.lerp(ink, e); dark.copy(ink).multiplyScalar(.10).lerp(new THREE.Color('#1a1626'), .55);
        adapt(s.raw); tick++;
        const seed = s.t ? Math.floor(s.t * 14) % 97 : 1; cu.s.value = seed; pu.t.value = s.t; pu.amt.value = s.dust;
        let main = null, lo = 1, hi = 0; scene.updateMatrixWorld();
        cans.forEach((c, i) => {
          const on = c.o.visible; c.mirror.visible = on && s.sh > .01; if (!on) return; const k = c.o.scale.x, gy = c.o.position.y + GROUND * k;
          c.floor.visible = s.sh > .01; c.floor.rotation.x = Math.max(0, .165 - Math.atan2(-gy, cam.position.z)); /* keep the floor readable when it sits near eye level */ c.fu.o.value = s.sh * s.vis[i]; c.fu.col.value.copy(dark);
          M.copy(c.o.matrixWorld).invert().multiply(c.tilt.matrixWorld); c.fu.a.value.set(0, -1.46, 0).applyMatrix4(M); c.fu.b.value.set(0, 1.72, 0).applyMatrix4(M); c.fu.a.value.y -= GROUND; c.fu.b.value.y -= GROUND;
          R.makeScale(1, -1, 1); R.setPosition(0, 2 * gy, 0); c.mirror.matrix.multiplyMatrices(R, c.model.matrixWorld); c.mu.uG.value = gy; c.mu.uF.value = s.fade * k; c.mu.uA.value = s.sh * s.vis[i];
          v.set(0, gy, 0).project(cam); const line = v.y * .5 + .5; hi = Math.max(hi, line); lo = Math.min(lo, line - s.fade * k * s.U / H);
          if (i === s.main) { main = c; mu.g.value = line; }
        });
        if (bg && s.back && (!lite || tick % 2)) {
          let o = { x: -3, y: -3, r: .1, on: 0, ang: 0, half: 0 }, fl = 0;
          if (main) { v.set(0, -1.5, 0).applyMatrix4(main.tilt.matrixWorld).project(cam); v2.set(0, 1.75, 0).applyMatrix4(main.tilt.matrixWorld).project(cam); const as = W / H, x1 = (v.x * .5 + .5) * as, y1 = v.y * .5 + .5, x2 = (v2.x * .5 + .5) * as, y2 = v2.y * .5 + .5; o = { x: (x1 + x2) / 2, y: (y1 + y2) / 2, r: main.o.scale.x * s.U / H, on: 1, ang: Math.atan2(x1 - x2, y2 - y1), half: Math.hypot(x2 - x1, y2 - y1) / 2 }; fl = mu.g.value * s.sh; v.copy(main.tilt.position).multiplyScalar(main.o.scale.x).add(main.o.position); bu.org.value.copy(v); bu.s.value = main.o.scale.x; }
          bg.draw({ ...o, t: s.t, seed, a: [A.r, A.g, A.b], b: [B.r, B.g, B.b], floor: fl });
        }
        drops.visible = bu.b.value < 2; lo = Math.max(0, lo - .07); hi = Math.min(1, hi + .05); glass.visible = s.sh > .01 && hi > lo; mu.y.value.set(lo, hi);
        if (glass.visible) { const mh = rMirror.height, a = Math.max(0, Math.floor((lo - .04) * mh)); rMirror.scissorTest = true; rMirror.scissor.set(0, a, rMirror.width, Math.ceil((hi + .04) * mh) - a); r.setRenderTarget(rMirror); r.render(mscene, cam); }
        r.setRenderTarget(rMain); r.render(scene, cam); r.setRenderTarget(null); r.render(post, pc);
      }
    };
  }
  return { create };
})();
