import{W as qt,A as Nt,S as K,a as Yt,s as Xt,P as Zt,E as Kt,R as Jt,U as Qt,V as te,O as ee,G as Y,e as oe,f as dt,b as ae,c as T,d as w,B as se,M as k,g as ie,j as O,k as b,i as C,l as W,t as Ct,u as re,T as ne,I as le,q as At,v as ce,w as Et,x as he,o as de,n as ue,y as fe,m as Q,D as me,h as ut,z as pe,C as wt,H as ge,J as be,r as ve,F as we}from"./FestiveAudio-Dbr62v0_.js";const tt={"black-gold":{id:"black-gold",label:"黑金奢华",bgTop:"#04050c",bgMid:"#0b0a18",bgBottom:"#15100c",foliageCore:"#7a5219",foliageMid:"#e8b554",foliageTip:"#fff2be",foliageSparkle:"#ffffff",ribbonA:"#ffd876",ribbonB:"#ffab4c",ribbonTrail:"#ffe9a8",baubles:["#ffd873","#e8a238","#fff4d4","#b84232"],fairyLight:"#ffe9ad",crownStar:"#fff2b0",crownHalo:"#ffb946",floorCore:"#d8a64d",floorEdge:"#1a1524",snow:"#fff5de",fireworks:["#ffd76e","#ff9d52","#fff4cc","#ff6f61"],accent:"#f6d37b",accentGlow:"rgba(246, 211, 123, 0.5)",bloom:{strength:.56,radius:.42,threshold:.56}},"rose-dream":{id:"rose-dream",label:"梦幻粉金",bgTop:"#090412",bgMid:"#180c24",bgBottom:"#201026",foliageCore:"#7a2f5b",foliageMid:"#f28eb5",foliageTip:"#ffe8f1",foliageSparkle:"#fff7e6",ribbonA:"#ff9ec8",ribbonB:"#ffd4a0",ribbonTrail:"#ffdced",baubles:["#ffb4d4","#ffd9a3","#ffffff","#d85c94"],fairyLight:"#ffe0ee",crownStar:"#fff0f6",crownHalo:"#ff8bc0",floorCore:"#e88bb4",floorEdge:"#1e1028",snow:"#fff2f7",fireworks:["#ff9bc7","#ffd19c","#f5c7ff","#ffffff"],accent:"#ffa8cf",accentGlow:"rgba(255, 168, 207, 0.5)",bloom:{strength:.58,radius:.44,threshold:.55}},"aurora-ice":{id:"aurora-ice",label:"极光冰蓝",bgTop:"#020713",bgMid:"#07172d",bgBottom:"#0b2238",foliageCore:"#175480",foliageMid:"#59c7ff",foliageTip:"#e4fbff",foliageSparkle:"#ffffff",ribbonA:"#70e8ff",ribbonB:"#899dff",ribbonTrail:"#d2f8ff",baubles:["#98eaff","#d8f6ff","#8ea8ff","#5ef2d6"],fairyLight:"#d8f8ff",crownStar:"#eefcff",crownHalo:"#62dcff",floorCore:"#58cfff",floorEdge:"#07162a",snow:"#e6f9ff",fireworks:["#6fe6ff","#9c9bff","#72ffd8","#ffffff"],accent:"#7ce2ff",accentGlow:"rgba(124, 226, 255, 0.5)",bloom:{strength:.58,radius:.42,threshold:.58}},"classic-warm":{id:"classic-warm",label:"经典暖冬",bgTop:"#040909",bgMid:"#0a1816",bgBottom:"#1c120d",foliageCore:"#134d2c",foliageMid:"#2fa85e",foliageTip:"#c8ffbb",foliageSparkle:"#ffe9a8",ribbonA:"#ffcf6e",ribbonB:"#ff5f57",ribbonTrail:"#ffebb0",baubles:["#e03c3c","#ffd166","#f7f3e3","#36b56b"],fairyLight:"#ffe49e",crownStar:"#fff0ad",crownHalo:"#ffb845",floorCore:"#d9a44a",floorEdge:"#10211c",snow:"#fff9ed",fireworks:["#ffcf61","#ff595e","#8ac926","#fff6dc"],accent:"#ffd166",accentGlow:"rgba(255, 209, 102, 0.48)",bloom:{strength:.52,radius:.4,threshold:.58}}},j=18,ot=[{id:0,code:"01/06",name:"星尘唤醒",start:0,end:3.5},{id:1,code:"02/06",name:"螺旋攀升",start:3.5,end:7},{id:2,code:"03/06",name:"微距穿行",start:7,end:9.8},{id:3,code:"04/06",name:"树顶星芒",start:9.8,end:12.2},{id:4,code:"05/06",name:"全景定格",start:12.2,end:15.2},{id:5,code:"06/06",name:"星海绽放",start:15.2,end:18}],Mt=s=>Math.max(0,Math.min(1,s)),g=(s,e,t)=>s+(e-s)*t,et=(s,e,t)=>{const a=Mt((t-s)/(e-s));return a*a*(3-2*a)},Lt=s=>{const e=Mt(s);return e*e*e*(e*(e*6-15)+10)},G=(s,e,t)=>Lt((t-s)/(e-s));function Me(s,e=16/9){const t=(s%j+j)%j,a=e<.85,o=a?1.24:1;let r=ot[ot.length-1];for(const u of ot)if(t>=u.start&&t<u.end){r=u;break}let n=15.5,d=1,h=0,m=1,c=0,f=0,l=46,i=0;if(t<3.5){const u=G(0,3.5,t);n=g(12.2,13.8,u),d=g(-4.4,-1.2,u),h=g(0,Math.PI*.55,u),m=g(-1.5,1.2,u),l=g(50,46,u),i=Math.sin(u*Math.PI)*.03}else if(t<7){const u=G(3.5,7,t);n=g(13.8,9.4,u),d=g(-1.2,4.6,u),h=g(Math.PI*.55,Math.PI*1.85,u),m=g(1.2,2.8,u),l=g(46,42,u),i=Math.sin(u*Math.PI)*.06}else if(t<9.8){const u=(t-7)/2.8,y=Lt(u),V=Math.sin(u*Math.PI);n=g(9.4,8,y)-V*2.1,d=g(4.6,5,y)-V*2.3,h=g(Math.PI*1.85,Math.PI*2.45,y),m=g(2.8,3.6,y),l=g(42,38,y),i=-Math.sin(u*Math.PI)*.055}else if(t<12.2){const u=G(9.8,12.2,t);n=g(8,6.2,u),d=g(5,7.6,u),h=g(Math.PI*2.45,Math.PI*2.95,u),m=g(3.6,7.1,u),l=g(38,40,u),i=Math.sin(u*Math.PI)*.025}else if(t<15.2){const u=G(12.2,15.2,t),y=a?21.8/o:16;n=g(6.2,y,u),d=g(7.6,a?.65:1,u),h=g(Math.PI*2.95,Math.PI*3.65,u),m=g(7.1,a?.55:.45,u),l=g(40,a?52:47,u),i=0}else{const u=G(15.2,18,t),y=a?21.8/o:16;n=g(y,12.2,u),d=g(a?.65:1,-4.4,u),h=g(Math.PI*3.65,Math.PI*4,u),m=g(a?.55:.45,-1.5,u),l=g(a?52:47,50,u),i=Math.sin(u*Math.PI)*-.035}const p=Math.sin(t*1.15)*.14,v=n*o,M=Math.sin(h)*v,x=Math.cos(h)*v,A=d+p*.55,S=G(.05,3.25,t),E=G(.1,3.4,t),F=et(9.9,10.6,t)*(1-.32*et(11.6,13,t)),J=Mt((t-10.25)/2.2),D=t>=10.35&&t<=15.4?t-10.35:-1;let L=0;t>=15.25&&t<16.5?L=G(15.25,16.4,t)*.88:t>=16.5&&(L=(1-G(16.5,17.92,t))*.88);const nt=et(12.6,13.85,t),lt=1-et(15.25,15.9,t),ct=nt*lt;return{t,shot:r,cameraPos:[M,A,x],target:[c,m,f],fov:l,roll:i,assemble:S,ribbonProgress:E,starIgnition:F,shockwave:J,fireworksTime:D,explode:L,titleOpacity:ct}}function $(s){let e=s>>>0;return function(){e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function xe(s=128,e="rgba(255,255,255,1)",t="rgba(255,245,220,0.45)"){const a=document.createElement("canvas");a.width=s,a.height=s;const o=a.getContext("2d"),r=o.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,e),r.addColorStop(.28,t),r.addColorStop(1,"rgba(0,0,0,0)"),o.fillStyle=r,o.fillRect(0,0,s,s);const n=new wt(a);return n.colorSpace=K,n}function Pe(s=256){const e=document.createElement("canvas");e.width=s,e.height=s;const t=e.getContext("2d"),a=s/2;t.clearRect(0,0,s,s);const o=t.createRadialGradient(a,a,0,a,a,a*.58);o.addColorStop(0,"rgba(255,255,255,1)"),o.addColorStop(.12,"rgba(255,248,225,0.82)"),o.addColorStop(.32,"rgba(255,220,165,0.22)"),o.addColorStop(.75,"rgba(255,200,120,0.04)"),o.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=o,t.fillRect(0,0,s,s);const r=(d,h,m,c)=>{t.save(),t.translate(a,a),t.rotate(d);const f=t.createLinearGradient(-h,0,h,0);f.addColorStop(0,"rgba(255,255,255,0)"),f.addColorStop(.38,`rgba(255,248,228,${(c*.4).toFixed(2)})`),f.addColorStop(.5,`rgba(255,255,255,${c.toFixed(2)})`),f.addColorStop(.62,`rgba(255,248,228,${(c*.4).toFixed(2)})`),f.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=f,t.beginPath(),t.moveTo(-h,0),t.quadraticCurveTo(0,-m,h,0),t.quadraticCurveTo(0,m,-h,0),t.closePath(),t.fill(),t.restore()};r(0,a*.96,4.5,.92),r(Math.PI/2,a*.92,4,.88),r(Math.PI/4,a*.56,2.8,.55),r(-Math.PI/4,a*.56,2.8,.55);const n=new wt(e);return n.colorSpace=K,n}function ft(s,e,t){const a=document.createElement("canvas");a.width=360,a.height=540;const o=a.getContext("2d"),r=o.createLinearGradient(0,0,0,a.height);r.addColorStop(0,e),r.addColorStop(1,t),o.fillStyle=r,o.fillRect(0,0,a.width,a.height),o.strokeStyle="rgba(255,240,200,0.85)",o.lineWidth=3,o.beginPath(),o.moveTo(180,120),o.lineTo(90,410),o.lineTo(270,410),o.closePath(),o.stroke(),o.fillStyle="#fff3c4",o.beginPath(),o.arc(180,112,10,0,Math.PI*2),o.fill(),o.fillStyle="rgba(255,250,235,0.82)",o.font="italic 22px Georgia",o.textAlign="center",o.fillText(s,180,470);const n=new wt(a);return n.colorSpace=K,n}function Tt(s=.58,e=.22,t=.04){const a=new ge,o=5;for(let n=0;n<o*2;n++){const d=n%2===0?s:e,h=n/(o*2)*Math.PI*2+Math.PI/2,m=Math.cos(h)*d,c=Math.sin(h)*d;n===0?a.moveTo(m,c):a.lineTo(m,c)}a.closePath();const r=new be(a,{depth:t,bevelEnabled:!0,bevelThickness:.03,bevelSize:.02,bevelSegments:1});return r.center(),r}const ye=["./posters/poster_black_gold.png","./posters/poster_rose_dream.png","./posters/poster_aurora_ice.png"];class Se{constructor(e,t="black-gold"){this.canvas=e,this.themeKey=t in tt?t:"black-gold",this.theme=tt[this.themeKey],this.width=e.clientWidth||window.innerWidth,this.height=e.clientHeight||window.innerHeight,this.aspect=this.width/Math.max(1,this.height),this.pixelRatio=Math.min(window.devicePixelRatio||1,2),this.renderer=new qt({canvas:e,antialias:!0,alpha:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(this.pixelRatio),this.renderer.setSize(this.width,this.height,!1),this.renderer.toneMapping=Nt,this.renderer.toneMappingExposure=.94,this.renderer.outputColorSpace=K,this.scene=new Yt,this.scene.fog=new Xt(this.theme.bgMid,.012),this.camera=new Zt(46,this.aspect,.1,180),this.camera.position.set(0,1,15.5),this.composer=new Kt(this.renderer),this.renderPass=new Jt(this.scene,this.camera),this.bloomPass=new Qt(new te(this.width,this.height),this.theme.bloom.strength,this.theme.bloom.radius,this.theme.bloom.threshold),this.outputPass=new ee,this.composer.addPass(this.renderPass),this.composer.addPass(this.bloomPass),this.composer.addPass(this.outputPass),this.rootGroup=new Y,this.scene.add(this.rootGroup),this.sharedGlowTex=xe(128),this.crossFlareTex=Pe(256),this.buildBackdrop(),this.buildFloorAndReflection(),this.buildFoliageParticles(),this.buildDualRibbons(),this.buildBaublesAndFairyLights(),this.buildCrownStar(),this.buildPolaroids(),this.buildSnowAndStars(),this.buildFireworks(),this.ambientLight=new oe(16777215,.35),this.scene.add(this.ambientLight),this.topLight=new dt(this.theme.crownHalo,22,26,1.4),this.topLight.position.set(0,7.6,0),this.scene.add(this.topLight),this.warmLight=new dt(this.theme.foliageMid,16,28,1.5),this.warmLight.position.set(4,1,5),this.scene.add(this.warmLight),this.rimLight=new dt(this.theme.ribbonB,14,28,1.5),this.rimLight.position.set(-5,2.5,-5),this.scene.add(this.rimLight),this.applyTheme(this.themeKey),this.textureReadyPromise=this.loadDefaultPosters()}buildBackdrop(){const e=new ae(95,32,24);this.bgMaterial=new T({side:se,depthWrite:!1,uniforms:{uTop:{value:new w(this.theme.bgTop)},uMid:{value:new w(this.theme.bgMid)},uBottom:{value:new w(this.theme.bgBottom)},uGlow:{value:new w(this.theme.floorCore)}},vertexShader:`
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        uniform vec3 uGlow;
        varying vec3 vPos;
        void main() {
          float h = clamp(vPos.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(uBottom, uMid, smoothstep(0.0, 0.48, h));
          col = mix(col, uTop, smoothstep(0.45, 1.0, h));
          // Subtle horizon atmospheric glow
          float band = exp(-pow((vPos.y + 0.08) * 5.2, 2.0));
          col += uGlow * band * 0.075;
          gl_FragColor = vec4(col, 1.0);
        }
      `}),this.bgMesh=new k(e,this.bgMaterial),this.scene.add(this.bgMesh)}buildFloorAndReflection(){const e=new ie(32,96);e.rotateX(-Math.PI/2),this.floorMaterial=new T({transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uCore:{value:new w(this.theme.floorCore)},uEdge:{value:new w(this.theme.floorEdge)},uShockwave:{value:0}},vertexShader:`
        varying vec2 vUv;
        varying float vDist;
        void main() {
          vUv = uv;
          vDist = length(position.xz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uCore;
        uniform vec3 uEdge;
        uniform float uShockwave;
        varying float vDist;

        void main() {
          float fade = smoothstep(24.0, 2.0, vDist);
          float centerGlow = exp(-vDist * vDist * 0.065) * 0.65;

          // Concentric animated luminous ripples
          float r1 = smoothstep(0.08, 0.0, abs(fract(vDist * 0.36 - uTime * 0.14) - 0.5) - 0.02);
          float r2 = smoothstep(0.18, 0.0, abs(vDist - 4.85));
          float r3 = smoothstep(0.22, 0.0, abs(vDist - 6.9));
          float shock = uShockwave > 0.01 && uShockwave < 0.99
            ? smoothstep(0.85, 0.0, abs(vDist - (1.0 + uShockwave * 17.5))) * (1.0 - uShockwave) * 1.4
            : 0.0;

          // Fine polar starlight rays
          vec3 col = mix(uEdge, uCore, clamp(centerGlow + r1 * 0.25 + r2 * 0.45 + r3 * 0.3 + shock, 0.0, 1.0));
          float alpha = fade * (0.28 + centerGlow * 0.55 + r1 * 0.16 + r2 * 0.32 + r3 * 0.18 + shock * 0.55);
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
        }
      `}),this.floorMesh=new k(e,this.floorMaterial),this.floorMesh.position.y=-6.05,this.scene.add(this.floorMesh);const t=$(9901),a=2200,o=new Float32Array(a*3),r=new Float32Array(a);for(let d=0;d<a;d++){const h=t(),m=-6.2-h*5.2,c=(1-h*.72)*4.4*(.4+.6*t()),f=t()*Math.PI*2;o[d*3]=Math.cos(f)*c,o[d*3+1]=m,o[d*3+2]=Math.sin(f)*c,r[d]=.09+t()*.16}const n=new O;n.setAttribute("position",new b(o,3)),n.setAttribute("aSize",new b(r,1)),this.reflMat=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uColor:{value:new w(this.theme.foliageMid)},uOpacity:{value:.22},uPR:{value:this.pixelRatio}},vertexShader:`
        attribute float aSize;
        uniform float uPR;
        varying float vDepthFade;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPR * (210.0 / max(1.0, -mv.z));
          vDepthFade = smoothstep(-11.2, -6.2, position.y);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vDepthFade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(uColor, g * uOpacity * vDepthFade);
        }
      `}),this.reflPoints=new W(n,this.reflMat),this.scene.add(this.reflPoints)}buildFoliageParticles(){const e=$(20261225),t=18e3,a=new Float32Array(t*3),o=new Float32Array(t*3),r=new Float32Array(t),n=new Float32Array(t),d=new Float32Array(t),h=new Float32Array(t),m=9,c=-5.75,f=6.9;for(let i=0;i<t;i++){const p=Math.pow(e(),.78),v=c+p*(f-c),M=Math.pow(1-p,1.03)*4.55,x=p*m%1,A=.62+.44*Math.pow(1-x,.72),S=e()*Math.PI*2,E=Math.max(5,Math.round(11-p*5)),F=.8+.24*Math.sin(S*E+Math.floor(p*m)*1.3),D=e()<.22?.35+e()*.5:.72+Math.pow(e(),.6)*.32,L=M*A*F*D,nt=-Math.pow(D,2)*(1-p)*.42,lt=Math.cos(S)*L,ct=Math.sin(S)*L,u=v+nt+(e()-.5)*.16;a[i*3]=lt,a[i*3+1]=u,a[i*3+2]=ct;const y=e()*Math.PI*2,V=Math.acos(2*e()-1),ht=7.5+e()*14.5;o[i*3]=Math.sin(V)*Math.cos(y)*ht,o[i*3+1]=Math.cos(V)*ht*.7+.6,o[i*3+2]=Math.sin(V)*Math.sin(y)*ht;const St=e()>.94?.96:Math.min(.89,D*.72+p*.2);r[i]=St,n[i]=(St>.92?.25:.12+e()*.13)*(1.05-p*.16),d[i]=e()*Math.PI*2,h[i]=p}const l=new O;l.setAttribute("position",new b(a,3)),l.setAttribute("aExplode",new b(o,3)),l.setAttribute("aColorMix",new b(r,1)),l.setAttribute("aSize",new b(n,1)),l.setAttribute("aPhase",new b(d,1)),l.setAttribute("aHeight",new b(h,1)),this.foliageMat=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uAssemble:{value:1},uExplode:{value:0},uPR:{value:this.pixelRatio},uCore:{value:new w(this.theme.foliageCore)},uMid:{value:new w(this.theme.foliageMid)},uTip:{value:new w(this.theme.foliageTip)},uSparkle:{value:new w(this.theme.foliageSparkle)}},vertexShader:`
        attribute vec3 aExplode;
        attribute float aColorMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aHeight;

        uniform float uTime;
        uniform float uAssemble;
        uniform float uExplode;
        uniform float uPR;

        varying float vColorMix;
        varying float vTwinkle;
        varying float vAlpha;

        void main() {
          // Bottom-to-top spiral swirl assembly
          float revealStart = aHeight * 0.72;
          float localP = clamp((uAssemble - revealStart) / 0.28, 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localP, 3.0);

          float swirlAngle = (1.0 - ease) * (4.2 + aHeight * 3.0);
          float c = cos(swirlAngle);
          float s = sin(swirlAngle);

          vec3 baseP = position;
          // Gently pull unassembled particles outward & downward into incoming stardust stream
          float streamR = (1.0 - ease) * (2.6 + (1.0 - aHeight) * 2.0);
          vec3 assembledPos = vec3(
            baseP.x * c - baseP.z * s,
            baseP.y - (1.0 - ease) * 3.2,
            baseP.x * s + baseP.z * c
          );
          vec2 dirXZ = normalize(baseP.xz + vec2(0.0001));
          assembledPos.xz += dirXZ * streamR;

          // Subtle living breeze sway
          assembledPos.x += sin(uTime * 0.9 + aPhase + aHeight * 4.0) * 0.04 * ease;
          assembledPos.y += cos(uTime * 1.1 + aPhase) * 0.03 * ease;

          // Nebula explosion morph
          float expAngle = uExplode * 0.95;
          float ec = cos(expAngle);
          float es = sin(expAngle);
          vec3 swirledExp = vec3(
            aExplode.x * ec - aExplode.z * es,
            aExplode.y,
            aExplode.x * es + aExplode.z * ec
          );
          vec3 finalPos = mix(assembledPos, swirledExp, uExplode);

          vec4 mv = modelViewMatrix * vec4(finalPos, 1.0);
          float twinkle = 0.62 + 0.38 * sin(uTime * 3.2 + aPhase * 3.7);
          float sparkleBoost = aColorMix > 0.92 ? (1.15 + 0.5 * twinkle) : (0.85 + 0.25 * twinkle);
          gl_PointSize = aSize * sparkleBoost * uPR * (220.0 / max(1.0, -mv.z)) * (0.25 + 0.75 * ease);

          vColorMix = aColorMix;
          vTwinkle = twinkle;
          vAlpha = smoothstep(0.0, 0.2, localP) * (1.0 - uExplode * 0.16);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uCore;
        uniform vec3 uMid;
        uniform vec3 uTip;
        uniform vec3 uSparkle;

        varying float vColorMix;
        varying float vTwinkle;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;

          float core = exp(-d * d * 24.0);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.1);

          vec3 col;
          if (vColorMix > 0.92) {
            col = mix(uTip, uSparkle, 0.75);
          } else if (vColorMix > 0.52) {
            col = mix(uMid, uTip, (vColorMix - 0.52) / 0.38);
          } else {
            col = mix(uCore, uMid, vColorMix / 0.52);
          }

          float alpha = (core * 0.78 + halo * 0.2) * vAlpha * (0.66 + 0.34 * vTwinkle);
          float boost = vColorMix > 0.92 ? 1.65 : (0.9 + core * 0.62);
          gl_FragColor = vec4(col * boost, alpha);
        }
      `}),this.foliagePoints=new W(l,this.foliageMat),this.rootGroup.add(this.foliagePoints)}buildDualRibbons(){this.ribbonMats=[],this.ribbonMeshes=[];const e=4.6,t=-5.85,a=7.05;for(let l=0;l<2;l++){const i=l*Math.PI,p=[],v=220;for(let E=0;E<=v;E++){const F=E/v,J=t+F*(a-t),D=Math.pow(1-F,.95)*4.78+.16,L=F*Math.PI*2*e+i;p.push(new Ct(Math.cos(L)*D,J,Math.sin(L)*D))}const M=new re(p),x=new ne(M,260,l===0?.052:.036,8,!1),A=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uProgress:{value:1},uExplode:{value:0},uColor:{value:new w(l===0?this.theme.ribbonA:this.theme.ribbonB)}},vertexShader:`
          varying vec2 vUv;
          uniform float uExplode;
          void main() {
            vUv = uv;
            vec3 p = position * (1.0 + uExplode * 1.4);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,fragmentShader:`
          uniform float uTime;
          uniform float uProgress;
          uniform float uExplode;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            if (vUv.x > uProgress) discard;
            float headGlow = smoothstep(0.14, 0.0, abs(uProgress - vUv.x)) * (uProgress < 0.99 ? 2.2 : 0.0);
            float pulse = 0.6 + 0.4 * sin(vUv.x * 38.0 - uTime * 4.2);
            float tipFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
            float edge = sin(vUv.y * 3.1415926);
            vec3 col = uColor * (0.95 + pulse * 0.45 + headGlow) + vec3(headGlow * 0.35);
            float alpha = (0.42 + pulse * 0.28 + headGlow * 0.42) * tipFade * pow(edge, 0.85) * (1.0 - uExplode * 0.92);
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
          }
        `}),S=new k(x,A);this.ribbonMats.push(A),this.ribbonMeshes.push(S),this.rootGroup.add(S)}const o=$(445566),r=3e3,n=new Float32Array(r*3),d=new Float32Array(r*3),h=new Float32Array(r),m=new Float32Array(r),c=new Float32Array(r);for(let l=0;l<r;l++){const i=l%2,p=o(),v=t+p*(a-t)+(o()-.5)*.38,M=Math.pow(1-p,.95)*4.78+.16+(o()-.5)*.34,x=p*Math.PI*2*e+i*Math.PI+(o()-.5)*.14;n[l*3]=Math.cos(x)*M,n[l*3+1]=v,n[l*3+2]=Math.sin(x)*M,d[l*3]=n[l*3]*(2.2+o()*1.8),d[l*3+1]=n[l*3+1]+(o()-.5)*6,d[l*3+2]=n[l*3+2]*(2.2+o()*1.8),h[l]=p,m[l]=.09+o()*.18,c[l]=o()*Math.PI*2}const f=new O;f.setAttribute("position",new b(n,3)),f.setAttribute("aExplode",new b(d,3)),f.setAttribute("aU",new b(h,1)),f.setAttribute("aSize",new b(m,1)),f.setAttribute("aPhase",new b(c,1)),this.ribbonTrailMat=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uProgress:{value:1},uExplode:{value:0},uPR:{value:this.pixelRatio},uColor:{value:new w(this.theme.ribbonTrail)}},vertexShader:`
        attribute vec3 aExplode;
        attribute float aU;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uProgress;
        uniform float uExplode;
        uniform float uPR;
        varying float vAlpha;
        void main() {
          float visible = step(aU, uProgress + 0.01);
          vec3 p = mix(position, aExplode, uExplode);
          p.y += sin(uTime * 2.0 + aPhase) * 0.06;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float tw = 0.55 + 0.45 * sin(uTime * 4.5 + aPhase * 3.0);
          gl_PointSize = aSize * uPR * (215.0 / max(1.0, -mv.z)) * visible * (0.7 + 0.6 * tw);
          vAlpha = visible * tw * smoothstep(uProgress + 0.01, uProgress - 0.12, aU) * (1.0 - uExplode * 0.25) * 0.62;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 20.0);
          gl_FragColor = vec4(uColor * 1.35, g * vAlpha);
        }
      `}),this.ribbonTrailPoints=new W(f,this.ribbonTrailMat),this.rootGroup.add(this.ribbonTrailPoints)}buildBaublesAndFairyLights(){const e=$(778899),t=156,a=new le(.095,2);this.baubleMat=new At({metalness:.9,roughness:.14,emissive:new w(this.theme.foliageMid),emissiveIntensity:.4}),this.baubleInst=new ce(a,this.baubleMat,t),this.baubleData=[];const o=new Et,r=-5.4,n=6.2;for(let i=0;i<t;i++){const p=Math.pow(e(),.85),v=r+p*(n-r),M=Math.pow(1-p,1)*4.45*(.86+e()*.18),x=e()*Math.PI*2,A=new Ct(Math.cos(x)*M,v,Math.sin(x)*M),S=A.clone().multiplyScalar(2.4+e()*1.5);S.y+=(e()-.5)*4;const E=(.72+e()*.72)*(1-p*.3),F=Math.floor(e()*4);this.baubleData.push({basePos:A,expPos:S,scale:E,u:p,colorIdx:F,phase:e()*Math.PI*2}),o.position.copy(A),o.scale.setScalar(E),o.updateMatrix(),this.baubleInst.setMatrixAt(i,o.matrix)}this.baubleInst.instanceMatrix.needsUpdate=!0,this.rootGroup.add(this.baubleInst);const d=460,h=new Float32Array(d*3),m=new Float32Array(d*3),c=new Float32Array(d),f=new Float32Array(d);for(let i=0;i<d;i++){const p=Math.pow(e(),.82),v=r+p*(n-r),M=Math.pow(1-p,1)*4.42*(.78+e()*.25),x=e()*Math.PI*2;h[i*3]=Math.cos(x)*M,h[i*3+1]=v,h[i*3+2]=Math.sin(x)*M,m[i*3]=h[i*3]*2.7,m[i*3+1]=h[i*3+1]+(e()-.5)*5,m[i*3+2]=h[i*3+2]*2.7,c[i]=e()*Math.PI*2,f[i]=p}const l=new O;l.setAttribute("position",new b(h,3)),l.setAttribute("aExplode",new b(m,3)),l.setAttribute("aPhase",new b(c,1)),l.setAttribute("aHeight",new b(f,1)),this.fairyMat=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uAssemble:{value:1},uExplode:{value:0},uPR:{value:this.pixelRatio},uColor:{value:new w(this.theme.fairyLight)}},vertexShader:`
        attribute vec3 aExplode;
        attribute float aPhase;
        attribute float aHeight;
        uniform float uTime;
        uniform float uAssemble;
        uniform float uExplode;
        uniform float uPR;
        varying float vGlow;
        void main() {
          float rev = smoothstep(aHeight * 0.72, aHeight * 0.72 + 0.25, uAssemble);
          vec3 p = mix(position, aExplode, uExplode);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float pulse = 0.55 + 0.45 * sin(uTime * 3.8 + aPhase * 4.0);
          gl_PointSize = (0.24 + 0.14 * pulse) * uPR * (220.0 / max(1.0, -mv.z)) * rev;
          vGlow = rev * (0.48 + 0.48 * pulse);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uColor;
        varying float vGlow;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 14.0);
          gl_FragColor = vec4(uColor * 1.65, g * vGlow);
        }
      `}),this.fairyPoints=new W(l,this.fairyMat),this.rootGroup.add(this.fairyPoints)}buildCrownStar(){this.starGroup=new Y,this.starGroup.position.set(0,7.22,0),this.starMat=new At({color:this.theme.crownStar,emissive:new w(this.theme.crownHalo),emissiveIntensity:1,metalness:.8,roughness:.15}),this.starMesh=new Y;const e=new k(Tt(.56,.2,.04),this.starMat),t=new k(Tt(.56,.2,.04),this.starMat);t.rotation.y=Math.PI/2;const a=new k(new he(.26,0),this.starMat);a.scale.set(.85,1.35,.85),this.starMesh.add(e,t,a),this.starGroup.add(this.starMesh),this.flareMat=new de({map:this.crossFlareTex,color:new w(this.theme.crownStar),transparent:!0,blending:C,depthWrite:!1,opacity:.85}),this.flareSprite=new ue(this.flareMat),this.flareSprite.scale.set(3.2,3.2,1),this.starGroup.add(this.flareSprite);const o=new fe(.65,.92,64);o.rotateX(-Math.PI/2),this.shockMat=new Q({color:this.theme.crownHalo,transparent:!0,opacity:0,side:me,blending:C,depthWrite:!1}),this.shockRing=new k(o,this.shockMat),this.shockRing.position.set(0,7.38,0),this.rootGroup.add(this.shockRing),this.rootGroup.add(this.starGroup)}buildPolaroids(){this.polaroidGroup=new Y,this.polaroids=[],this.polaroidFrameMat=new Q({color:12367272,transparent:!0,opacity:.88}),this.polaroidBorderMat=new Q({color:this.theme.accent,transparent:!0,opacity:.22,blending:C});const e=[ft("Black Gold","#0d0c16","#422c10"),ft("Rose Dream","#1e0e28","#5e2348"),ft("Aurora Ice","#061529","#124a6b")],t=6;for(let a=0;a<t;a++){const o=new Y,r=new k(new ut(1.12,1.54),this.polaroidFrameMat);o.add(r);const n=new k(new ut(1.2,1.62),this.polaroidBorderMat);n.position.z=-.015,o.add(n);const d=new Q({map:e[a%e.length],color:13158600,transparent:!0,opacity:.96}),h=new k(new ut(.96,1.24),d);h.position.set(0,.08,.012),o.add(h);const m=a/t*Math.PI*2+.45,c=-2.4+a%3*2.25+(a>=3?.75:0),f=6.2-Math.max(0,c)*.24;this.polaroids.push({group:o,photoMat:d,baseAngle:m,baseY:c,baseR:f,phase:a*1.1}),this.polaroidGroup.add(o)}this.rootGroup.add(this.polaroidGroup)}loadTextureSafe(e){return new Promise(t=>{new pe().load(e,o=>{o.colorSpace=K,t(o)},void 0,()=>t(null))})}async loadDefaultPosters(){const e=(await Promise.all(ye.map(t=>this.loadTextureSafe(t)))).filter(Boolean);e.length>0&&this.polaroids.forEach((t,a)=>{t.photoMat.map=e[a%e.length],t.photoMat.needsUpdate=!0})}async setCustomPhotos(e){const t=(await Promise.all(e.map(a=>this.loadTextureSafe(a)))).filter(Boolean);t.length>0&&this.polaroids.forEach((a,o)=>{a.photoMat.map=t[o%t.length],a.photoMat.needsUpdate=!0})}buildSnowAndStars(){const e=$(314159),t=2200,a=new Float32Array(t*3),o=new Float32Array(t),r=new Float32Array(t),n=new Float32Array(t);for(let i=0;i<t;i++)a[i*3]=(e()-.5)*42,a[i*3+1]=-8+e()*30,a[i*3+2]=(e()-.5)*42,o[i]=.55+e()*1.1,r[i]=.1+Math.pow(e(),2.2)*.45,n[i]=e()*Math.PI*2;const d=new O;d.setAttribute("position",new b(a,3)),d.setAttribute("aSpeed",new b(o,1)),d.setAttribute("aSize",new b(r,1)),d.setAttribute("aPhase",new b(n,1)),this.snowMat=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uPR:{value:this.pixelRatio},uColor:{value:new w(this.theme.snow)}},vertexShader:`
        attribute float aSpeed;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPR;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          float hSpan = 30.0;
          p.y = mod(p.y - uTime * aSpeed + 8.0, hSpan) - 8.0;
          p.x += sin(uTime * 0.45 + aPhase) * 0.9;
          p.z += cos(uTime * 0.35 + aPhase * 1.3) * 0.9;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * uPR * (230.0 / max(1.0, -mv.z));
          vAlpha = smoothstep(-8.0, -5.0, p.y) * smoothstep(22.0, 14.0, p.y) * (0.28 + 0.38 * (1.0 - smoothstep(0.1, 0.45, aSize)));
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(uColor, g * vAlpha);
        }
      `}),this.snowPoints=new W(d,this.snowMat),this.scene.add(this.snowPoints);const h=1600,m=new Float32Array(h*3),c=new Float32Array(h),f=new Float32Array(h);for(let i=0;i<h;i++){const p=e()*Math.PI*2,v=Math.acos(2*e()-1),M=42+e()*38;m[i*3]=Math.sin(v)*Math.cos(p)*M,m[i*3+1]=Math.cos(v)*M*.7+8,m[i*3+2]=Math.sin(v)*Math.sin(p)*M,c[i]=.08+e()*.22,f[i]=e()*Math.PI*2}const l=new O;l.setAttribute("position",new b(m,3)),l.setAttribute("aSize",new b(c,1)),l.setAttribute("aPhase",new b(f,1)),this.starfieldMat=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uTime:{value:0},uPR:{value:this.pixelRatio}},vertexShader:`
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPR;
        varying float vTw;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.45 + 0.55 * sin(uTime * 1.9 + aPhase * 5.0);
          gl_PointSize = aSize * uPR * (340.0 / max(1.0, -mv.z)) * (0.7 + 0.5 * tw);
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 24.0);
          gl_FragColor = vec4(vec3(0.95, 0.96, 1.0), g * (0.35 + 0.65 * vTw));
        }
      `}),this.starfield=new W(l,this.starfieldMat),this.scene.add(this.starfield)}buildFireworks(){const e=$(808808);this.fireworkBursts=[];const t=[{pos:[-7.5,9.5,-13],delay:0},{pos:[8,10.2,-14],delay:.75},{pos:[-4.5,11.4,-18],delay:1.55},{pos:[6.2,8.8,-11],delay:2.35}],a=300;t.forEach((o,r)=>{const n=new Float32Array(a*3),d=new Float32Array(a),h=new Float32Array(a),m=new Float32Array(a*3);for(let i=0;i<a;i++){const p=e()*Math.PI*2,v=Math.acos(2*e()-1);n[i*3]=Math.sin(v)*Math.cos(p),n[i*3+1]=Math.cos(v),n[i*3+2]=Math.sin(v)*Math.sin(p),d[i]=2.6+e()*3.8,h[i]=.16+e()*.24,m[i*3]=o.pos[0],m[i*3+1]=o.pos[1],m[i*3+2]=o.pos[2]}const c=new O;c.setAttribute("position",new b(m,3)),c.setAttribute("aDir",new b(n,3)),c.setAttribute("aSpeed",new b(d,1)),c.setAttribute("aSize",new b(h,1));const f=new T({transparent:!0,depthWrite:!1,blending:C,uniforms:{uAge:{value:-1},uPR:{value:this.pixelRatio},uColor:{value:new w(this.theme.fireworks[r%this.theme.fireworks.length])}},vertexShader:`
          attribute vec3 aDir;
          attribute float aSpeed;
          attribute float aSize;
          uniform float uAge;
          uniform float uPR;
          varying float vAlpha;
          void main() {
            if (uAge < 0.0 || uAge > 2.6) {
              gl_PointSize = 0.0;
              vAlpha = 0.0;
              gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
              return;
            }
            float drag = 1.0 - exp(-uAge * 1.9);
            vec3 offset = aDir * aSpeed * drag * 1.65;
            offset.y -= uAge * uAge * 0.72; // gentle gravity droop
            vec4 mv = modelViewMatrix * vec4(position + offset, 1.0);
            float fade = (1.0 - smoothstep(1.1, 2.6, uAge)) * smoothstep(0.0, 0.12, uAge);
            gl_PointSize = aSize * uPR * (340.0 / max(1.0, -mv.z)) * (0.4 + 0.6 * fade);
            vAlpha = fade;
            gl_Position = projectionMatrix * mv;
          }
        `,fragmentShader:`
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float g = exp(-d * d * 18.0);
            gl_FragColor = vec4(uColor * 1.8, g * vAlpha);
          }
        `}),l=new W(c,f);this.fireworkBursts.push({pts:l,mat:f,delay:o.delay,idx:r}),this.scene.add(l)})}applyTheme(e){if(!(e in tt))return;this.themeKey=e;const t=tt[e];this.theme=t,document.documentElement.style.setProperty("--accent",t.accent),document.documentElement.style.setProperty("--accent-glow",t.accentGlow),this.scene.fog.color.set(t.bgMid),this.bgMaterial.uniforms.uTop.value.set(t.bgTop),this.bgMaterial.uniforms.uMid.value.set(t.bgMid),this.bgMaterial.uniforms.uBottom.value.set(t.bgBottom),this.bgMaterial.uniforms.uGlow.value.set(t.floorCore),this.floorMaterial.uniforms.uCore.value.set(t.floorCore),this.floorMaterial.uniforms.uEdge.value.set(t.floorEdge),this.reflMat.uniforms.uColor.value.set(t.foliageMid),this.foliageMat.uniforms.uCore.value.set(t.foliageCore),this.foliageMat.uniforms.uMid.value.set(t.foliageMid),this.foliageMat.uniforms.uTip.value.set(t.foliageTip),this.foliageMat.uniforms.uSparkle.value.set(t.foliageSparkle),this.ribbonMats[0].uniforms.uColor.value.set(t.ribbonA),this.ribbonMats[1].uniforms.uColor.value.set(t.ribbonB),this.ribbonTrailMat.uniforms.uColor.value.set(t.ribbonTrail),this.baubleMat.emissive.set(t.foliageMid);const a=new w;this.baubleData.forEach((o,r)=>{a.set(t.baubles[o.colorIdx%t.baubles.length]),this.baubleInst.setColorAt(r,a)}),this.baubleInst.instanceColor&&(this.baubleInst.instanceColor.needsUpdate=!0),this.fairyMat.uniforms.uColor.value.set(t.fairyLight),this.starMat.color.set(t.crownStar),this.starMat.emissive.set(t.crownHalo),this.flareMat.color.set(t.crownStar),this.shockMat.color.set(t.crownHalo),this.polaroidBorderMat.color.set(t.accent),this.snowMat.uniforms.uColor.value.set(t.snow),this.fireworkBursts.forEach(o=>{o.mat.uniforms.uColor.value.set(t.fireworks[o.idx%t.fireworks.length])}),this.topLight.color.set(t.crownHalo),this.warmLight.color.set(t.foliageMid),this.rimLight.color.set(t.ribbonB),this.bloomPass.strength=t.bloom.strength,this.bloomPass.radius=t.bloom.radius,this.bloomPass.threshold=t.bloom.threshold}resize(e,t){this.width=Math.max(1,e),this.height=Math.max(1,t),this.aspect=this.width/this.height,this.pixelRatio=Math.min(window.devicePixelRatio||1,2),this.camera.aspect=this.aspect,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(this.pixelRatio),this.renderer.setSize(this.width,this.height,!1),this.composer.setPixelRatio(this.pixelRatio),this.composer.setSize(this.width,this.height),this.bloomPass.setSize(this.width,this.height),[this.foliageMat,this.ribbonTrailMat,this.fairyMat,this.snowMat,this.starfieldMat,this.reflMat].forEach(a=>{var o;(o=a==null?void 0:a.uniforms)!=null&&o.uPR&&(a.uniforms.uPR.value=this.pixelRatio)}),this.fireworkBursts.forEach(a=>{a.mat.uniforms.uPR.value=this.pixelRatio})}renderAt(e,{directorMode:t=!0,manualExplode:a=0}={}){const o=Me(e,this.aspect),r=Math.max(o.explode,a);this.foliageMat.uniforms.uTime.value=e,this.foliageMat.uniforms.uAssemble.value=o.assemble,this.foliageMat.uniforms.uExplode.value=r,this.ribbonMats.forEach(c=>{c.uniforms.uTime.value=e,c.uniforms.uProgress.value=o.ribbonProgress,c.uniforms.uExplode.value=r}),this.ribbonTrailMat.uniforms.uTime.value=e,this.ribbonTrailMat.uniforms.uProgress.value=o.ribbonProgress,this.ribbonTrailMat.uniforms.uExplode.value=r,this.fairyMat.uniforms.uTime.value=e,this.fairyMat.uniforms.uAssemble.value=o.assemble,this.fairyMat.uniforms.uExplode.value=r,this.floorMaterial.uniforms.uTime.value=e,this.floorMaterial.uniforms.uShockwave.value=o.shockwave,this.reflMat.uniforms.uOpacity.value=.22*o.assemble*(1-r*.7),this.snowMat.uniforms.uTime.value=e,this.starfieldMat.uniforms.uTime.value=e,this.rootGroup.rotation.y=e*.14;const n=new Et;for(let c=0;c<this.baubleData.length;c++){const f=this.baubleData[c],l=Math.max(0,Math.min(1,(o.assemble-f.u*.72)/.28));n.position.lerpVectors(f.basePos,f.expPos,r),n.position.y+=Math.sin(e*1.4+f.phase)*.04,n.scale.setScalar(f.scale*l*(1-r*.35)),n.updateMatrix(),this.baubleInst.setMatrixAt(c,n.matrix)}this.baubleInst.instanceMatrix.needsUpdate=!0;const d=Math.max(0,Math.min(1,(o.assemble-.68)/.32)),h=o.starIgnition;this.starGroup.scale.setScalar(Math.max(.001,d*(.95+h*.25))),this.starMesh.rotation.y=e*.75,this.starMat.emissiveIntensity=.95+h*.85+Math.sin(e*4)*.12,this.flareSprite.scale.setScalar(2.6+h*1.85+Math.sin(e*3)*.2),this.flareMat.opacity=d*(.68+h*.22),this.topLight.intensity=8+h*16,o.shockwave>.01&&o.shockwave<.99?(this.shockRing.visible=!0,this.shockRing.scale.setScalar(.8+o.shockwave*15),this.shockMat.opacity=(1-o.shockwave)*.85):this.shockRing.visible=!1,this.fireworkBursts.forEach(c=>{const f=o.fireworksTime>=0?o.fireworksTime-c.delay:-1;c.mat.uniforms.uAge.value=f}),t&&(this.camera.position.set(o.cameraPos[0],o.cameraPos[1],o.cameraPos[2]),Math.abs(this.camera.fov-o.fov)>.01&&(this.camera.fov=o.fov,this.camera.updateProjectionMatrix()),this.camera.lookAt(o.target[0],o.target[1],o.target[2]),Math.abs(o.roll)>1e-4&&this.camera.rotateZ(o.roll));const m=Math.max(0,Math.min(1,(o.assemble-.52)/.45));return this.polaroids.forEach(c=>{const f=c.baseAngle+e*.1,l=c.baseR+r*6.5;c.group.position.set(Math.cos(f)*l,c.baseY+Math.sin(e*1.15+c.phase)*.25+r*Math.sin(c.phase)*2,Math.sin(f)*l),c.group.scale.setScalar(Math.max(.001,m*(1-r*.25))),c.group.lookAt(this.camera.position)}),this.composer.render(),o}dispose(){this.composer.dispose(),this.renderer.dispose()}}const it=new URLSearchParams(window.location.search),H=it.get("render")==="1",Ce=it.get("aspect")||"full",Gt=it.get("theme")||"black-gold",_t=it.get("hud")==="0",X=document.getElementById("app"),N=document.getElementById("stage-wrapper"),xt=document.getElementById("scene-canvas"),Ae=document.getElementById("hud"),kt=document.getElementById("hero-overlay"),Ee=document.getElementById("hero-title"),Te=document.getElementById("hero-subtitle"),ke=document.getElementById("shot-index"),Ie=document.getElementById("shot-name"),at=document.getElementById("btn-play"),Re=document.getElementById("btn-restart"),zt=document.getElementById("timeline-slider"),Be=document.getElementById("timecode"),Fe=document.getElementById("chapters-bar"),mt=document.getElementById("btn-mode"),pt=document.getElementById("btn-explode"),Dt=document.getElementById("theme-group"),Ht=document.getElementById("aspect-group"),Le=document.getElementById("input-photos"),Ge=document.getElementById("btn-text"),Ut=document.getElementById("text-popover"),It=document.getElementById("input-title"),Rt=document.getElementById("input-subtitle"),Bt=document.getElementById("input-always-title"),gt=document.getElementById("btn-audio"),Z=document.getElementById("btn-record"),_e=document.getElementById("btn-hide-hud"),Ot=document.getElementById("btn-show-hud"),Ft=document.getElementById("rec-badge"),ze=document.getElementById("rec-time");H&&X.classList.add("render-mode");const B=new Se(xt,Gt),z=new ve(B.camera,xt);z.enableDamping=!0;z.dampingFactor=.06;z.minDistance=4.2;z.maxDistance=30;z.target.set(0,1,0);z.enabled=!1;const De=new we;let R=!0,_=!0,P=0,vt=performance.now(),q=0,st=0,Wt=!1,jt=_t,I=null,bt=[],Vt=0;function Pt(s){X.classList.remove("aspect-full","aspect-9-16","aspect-16-9"),s==="9:16"?X.classList.add("aspect-9-16"):s==="16:9"?X.classList.add("aspect-16-9"):X.classList.add("aspect-full"),Ht.querySelectorAll(".pill-btn").forEach(e=>{e.classList.toggle("active",e.dataset.aspect===s)}),requestAnimationFrame(()=>{B.resize(N.clientWidth,N.clientHeight),U(P)})}function yt(s){B.applyTheme(s),Dt.querySelectorAll(".pill-btn").forEach(e=>{e.classList.toggle("active",e.dataset.theme===s)})}function rt(s){jt=s,Ae.classList.toggle("hud-hidden",s),Ot.classList.toggle("hidden",!s),s&&Ut.classList.add("hidden")}const He=ot.map(s=>{const e=document.createElement("button");return e.className="chapter-chip",e.textContent=s.name,e.title=`${s.code} ${s.name} (${s.start.toFixed(1)}s)`,e.addEventListener("click",()=>{P=s.start+.05,U(P)}),Fe.appendChild(e),e});function Ue(s){const e=Wt?1:s.titleOpacity;kt.style.opacity=e.toFixed(3);const t=(1-e)*18;kt.style.transform=`translateY(${t.toFixed(2)}px)`}function U(s){_||z.update();const e=B.renderAt(s,{directorMode:_,manualExplode:st});return Ue(e),H||(ke.textContent=e.shot.code,Ie.textContent=e.shot.name,zt.value=e.t.toFixed(2),Be.textContent=`${e.t.toFixed(1).padStart(4,"0")} / ${j.toFixed(1)}s`,He.forEach((t,a)=>t.classList.toggle("active",a===e.shot.id))),e}at.addEventListener("click",()=>{R=!R,at.textContent=R?"⏸":"▶"});Re.addEventListener("click",()=>{P=0,q=0,R=!0,at.textContent="⏸"});zt.addEventListener("input",s=>{P=parseFloat(s.target.value),U(P)});mt.addEventListener("click",()=>{_=!_,z.enabled=!_,mt.classList.toggle("active",_),mt.textContent=_?"🎬 导演运镜":"🖐️ 自由拖拽"});pt.addEventListener("click",()=>{q=q>.5?0:.92,pt.classList.toggle("active",q>.5),pt.textContent=q>.5?"✨ 聚合还原":"💥 星海炸裂"});Dt.addEventListener("click",s=>{const e=s.target.closest(".pill-btn");e&&yt(e.dataset.theme)});Ht.addEventListener("click",s=>{const e=s.target.closest(".pill-btn");e&&Pt(e.dataset.aspect)});Le.addEventListener("change",async s=>{const e=Array.from(s.target.files||[]);if(e.length===0)return;const t=e.map(a=>URL.createObjectURL(a));await B.setCustomPhotos(t)});Ge.addEventListener("click",()=>{Ut.classList.toggle("hidden")});It.addEventListener("input",()=>{Ee.textContent=It.value||"Merry Christmas"});Rt.addEventListener("input",()=>{Te.textContent=Rt.value||""});Bt.addEventListener("change",()=>{Wt=Bt.checked});gt.addEventListener("click",()=>{const s=De.toggle();gt.classList.toggle("active",s),gt.textContent=s?"🔊 音乐盒":"🎵 音乐盒"});_e.addEventListener("click",()=>rt(!0));Ot.addEventListener("click",()=>rt(!1));window.addEventListener("keydown",s=>{s.target.tagName!=="INPUT"&&(s.key==="h"||s.key==="H"?rt(!jt):s.key===" "?(s.preventDefault(),R=!R,at.textContent=R?"⏸":"▶"):(s.key==="r"||s.key==="R")&&(P=0))});function Oe(){if(I&&I.state==="recording"){I.stop();return}const s=xt.captureStream(30),e=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";bt=[],I=new MediaRecorder(s,{mimeType:e,videoBitsPerSecond:6e6}),I.ondataavailable=t=>{t.data&&t.data.size>0&&bt.push(t.data)},I.onstop=()=>{const t=new Blob(bt,{type:e}),a=URL.createObjectURL(t),o=document.createElement("a");o.href=a,o.download=`christmas_tree_${B.themeKey}.webm`,o.click(),setTimeout(()=>URL.revokeObjectURL(a),1e4),Z.classList.remove("recording"),Z.textContent="🎥 录制视频",Ft.classList.add("hidden")},P=0,R=!0,_=!0,z.enabled=!1,Vt=performance.now(),I.start(),Z.classList.add("recording"),Z.textContent="⏹ 停止录制",Ft.classList.remove("hidden")}Z.addEventListener("click",Oe);window.addEventListener("resize",()=>{B.resize(N.clientWidth,N.clientHeight)});yt(Gt);Pt(H?"full":Ce);_t&&!H&&rt(!0);window.__CINEMA_READY__=!1;window.__CINEMA_API__={getDuration:()=>j,setTheme:s=>{yt(s),U(P)},setPolaroidsVisible:s=>{B.polaroidGroup.visible=!!s},setAspect:s=>Pt(s),renderAt:s=>(R=!1,_=!0,st=0,P=s,U(s),!0)};function $t(s){if(H)return;const e=Math.min(.05,(s-vt)/1e3);if(vt=s,st+=(q-st)*Math.min(1,e*4.5),R&&(P=(P+e)%j),I&&I.state==="recording"){const t=(s-Vt)/1e3,a=Math.floor(t);ze.textContent=`REC 00:${String(a).padStart(2,"0")}`,t>=j+.1&&I.stop()}U(P),requestAnimationFrame($t)}B.textureReadyPromise.finally(()=>{B.resize(N.clientWidth,N.clientHeight),U(H?0:.6),requestAnimationFrame(()=>{U(H?0:.6),window.__CINEMA_READY__=!0,H||(vt=performance.now(),requestAnimationFrame($t))})});
