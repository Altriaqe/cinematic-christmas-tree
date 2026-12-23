import{W as Tt,A as St,S as ot,a as Et,d as v,P as Rt,E as It,R as Lt,U as Gt,V as Bt,O as Ft,G as _t,j as W,k as m,c as z,i as S,l as H,o as $,n as K,C as mt,r as kt,F as Wt}from"./FestiveAudio-Dbr62v0_.js";const L=15,O=[{id:0,code:"01/04",name:"星海点亮",start:0,end:3.5},{id:1,code:"02/04",name:"流光环绕",start:3.5,end:8},{id:2,code:"03/04",name:"星冠微距",start:8,end:11.2},{id:3,code:"04/04",name:"全景星河",start:11.2,end:15}],zt=s=>Math.max(0,Math.min(1,s)),p=(s,e,t)=>s+(e-s)*t,Ht=s=>{const e=zt(s);return e*e*e*(e*(e*6-15)+10)},D=(s,e,t)=>Ht((t-s)/(e-s));function Dt(s,e=16/9){const t=(s%L+L)%L,a=e<.85,o=a?28.5:23,i=a?3.4:3.9,r=a?1.85:.65;let l=O[O.length-1];for(const f of O)if(t>=f.start&&t<f.end){l=f;break}let c=o,h=i,n=0,u=r,d=a?50:46,g=0;if(t<3.5){const f=D(0,3.5,t);c=p(o*.98,o*1,f),h=p(a?2.4:1.6,a?3.8:4.2,f),n=p(-.12,.55,f),u=p(r,r+.25,f),d=p(a?50:47,a?49:46,f)}else if(t<8){const f=D(3.5,8,t),j=Math.sin(f*Math.PI);c=p(o*1,o*.88,f),h=p(a?3.8:4.2,a?4.4:4.6,f)+j*1.8,n=p(.55,Math.PI*1.25,f),u=p(r+.25,r+.35,f),d=p(a?49:46,a?48:45,f),g=j*.022}else if(t<11.2){const f=D(8,11.2,t);c=p(o*.88,a?19.5:14.2,f),h=p(a?4.4:4.6,a?6.2:6.4,f),n=p(Math.PI*1.25,Math.PI*1.68,f),u=p(r+.35,a?4.8:3.9,f),d=p(a?48:45,a?46:42,f),g=Math.sin(f*Math.PI)*-.018}else{const f=D(11.2,15,t);c=p(a?19.5:14.2,o*.98,f),h=p(a?6.2:6.4,a?2.4:1.6,f),n=p(Math.PI*1.68,Math.PI*2-.12,f),u=p(a?4.8:3.9,r,f),d=p(a?46:42,a?50:47,f),g=0}const M=Math.sin(t*1.05)*.12,R=Math.sin(n)*c,T=Math.cos(n)*c,b=.45+.55*D(0,2.2,t),I=Math.sin(t*2.4)*.5+.5;return{t,shot:l,cameraPos:[R,h+M,T],target:[0,u,0],fov:d,roll:g,revealWave:b,pulse:I}}const q={"emerald-gold":{id:"emerald-gold",label:"翡翠鎏金",accent:"#ffe082",accentGlow:"rgba(255, 224, 130, 0.52)",gradTop:"#ffffff",gradMid:"#fff2c2",gradBot:"#c88f32",treeDeep:"#0d5e2e",treeMid:"#24bd5c",treeTip:"#b8f7be",treeGold:"#ffd978",garlandA:"#ffe599",garlandB:"#ffffff",seaGold:"#ffda7d",seaEmerald:"#33d17a",seaWhite:"#fff9ea",starCore:"#ffffff",starHalo:"#ffd466",fairy:["#ffe184","#ff5a5f","#ffffff","#72f2a2"]},"black-gold":{id:"black-gold",label:"黑金香槟",accent:"#f7d37c",accentGlow:"rgba(247, 211, 124, 0.52)",gradTop:"#ffffff",gradMid:"#fff1c8",gradBot:"#be842d",treeDeep:"#5c3c12",treeMid:"#d6a042",treeTip:"#fff2c2",treeGold:"#ffe9a6",garlandA:"#fff0be",garlandB:"#ffba52",seaGold:"#ffd878",seaEmerald:"#d99e3d",seaWhite:"#fffaf0",starCore:"#ffffff",starHalo:"#ffc957",fairy:["#ffe499","#ff9b54","#ffffff","#ffd06b"]},"ice-sapphire":{id:"ice-sapphire",label:"冰蓝星河",accent:"#7de4ff",accentGlow:"rgba(125, 228, 255, 0.52)",gradTop:"#ffffff",gradMid:"#e2f7ff",gradBot:"#46a4e6",treeDeep:"#0d3f75",treeMid:"#3bb5ff",treeTip:"#e0f8ff",treeGold:"#9ff0ff",garlandA:"#d4f7ff",garlandB:"#7ad8ff",seaGold:"#8ee6ff",seaEmerald:"#5c8cff",seaWhite:"#f4fcff",starCore:"#ffffff",starHalo:"#70dcff",fairy:["#a6f0ff","#ffffff","#94aaff","#68ffd8"]},"rose-nebula":{id:"rose-nebula",label:"玫瑰星云",accent:"#ffabd2",accentGlow:"rgba(255, 171, 210, 0.52)",gradTop:"#ffffff",gradMid:"#ffe6f2",gradBot:"#d972a6",treeDeep:"#6b2248",treeMid:"#eb6da6",treeTip:"#ffe6f2",treeGold:"#ffd8a8",garlandA:"#ffe0ee",garlandB:"#ffd08f",seaGold:"#ffc9e2",seaEmerald:"#ffd296",seaWhite:"#fff7fb",starCore:"#ffffff",starHalo:"#ff96c8",fairy:["#ffc4df","#ffe29e","#ffffff","#e09eff"]}};function B(s){let e=s>>>0;return function(){e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Yt(s=512){const e=document.createElement("canvas");e.width=s,e.height=s;const t=e.getContext("2d"),a=s/2;t.clearRect(0,0,s,s);const o=t.createRadialGradient(a,a,0,a,a,a*.62);o.addColorStop(0,"rgba(255,255,255,1)"),o.addColorStop(.1,"rgba(255,244,195,0.92)"),o.addColorStop(.28,"rgba(255,210,105,0.34)"),o.addColorStop(.65,"rgba(255,180,60,0.06)"),o.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=o,t.fillRect(0,0,s,s);const i=(l,c,h,n)=>{t.save(),t.translate(a,a),t.rotate(l);const u=t.createLinearGradient(-c,0,c,0);u.addColorStop(0,"rgba(255,220,120,0)"),u.addColorStop(.4,"rgba(255,235,165,0.5)"),u.addColorStop(.5,"rgba(255,255,255,1)"),u.addColorStop(.6,"rgba(255,235,165,0.5)"),u.addColorStop(1,"rgba(255,220,120,0)"),t.globalAlpha=n,t.fillStyle=u,t.beginPath(),t.moveTo(-c,0),t.quadraticCurveTo(0,-h,c,0),t.quadraticCurveTo(0,h,-c,0),t.closePath(),t.fill(),t.restore()};i(0,a*.96,10,.96),i(Math.PI/2,a*.96,10,.96),i(Math.PI/4,a*.66,6.5,.78),i(-Math.PI/4,a*.66,6.5,.78),i(Math.PI/8,a*.42,3.5,.42),i(-Math.PI/8,a*.42,3.5,.42),i(Math.PI*3/8,a*.42,3.5,.42),i(-(Math.PI*3)/8,a*.42,3.5,.42);const r=new mt(e);return r.colorSpace=ot,r}function Ut(s=256){const e=document.createElement("canvas");e.width=s,e.height=s;const t=e.getContext("2d"),a=s/2;t.clearRect(0,0,s,s),t.translate(a,a),t.shadowColor="rgba(205, 238, 255, 0.85)",t.shadowBlur=12,t.strokeStyle="rgba(244, 251, 255, 0.95)",t.lineCap="round";for(let i=0;i<6;i++){t.save(),t.rotate(i*Math.PI/3),t.lineWidth=6.5,t.beginPath(),t.moveTo(0,0),t.lineTo(0,-a*.82),t.stroke();const r=[[.34,.2],[.56,.24],[.74,.14]];t.lineWidth=4.5,r.forEach(([l,c])=>{const h=-a*l,n=a*c;t.beginPath(),t.moveTo(0,h),t.lineTo(-n*.78,h-n*.62),t.moveTo(0,h),t.lineTo(n*.78,h-n*.62),t.stroke()}),t.restore()}t.lineWidth=4,t.beginPath();for(let i=0;i<=6;i++){const r=i*Math.PI/3,l=Math.cos(r)*(a*.16),c=Math.sin(r)*(a*.16);i===0?t.moveTo(l,c):t.lineTo(l,c)}t.stroke();const o=new mt(e);return o.colorSpace=ot,o}class jt{constructor(e,t="emerald-gold"){this.canvas=e,this.themeKey=t in q?t:"emerald-gold",this.theme=q[this.themeKey],this.width=e.clientWidth||window.innerWidth,this.height=e.clientHeight||window.innerHeight,this.aspect=this.width/Math.max(1,this.height),this.pixelRatio=Math.min(window.devicePixelRatio||1,2),this.renderer=new Tt({canvas:e,antialias:!0,alpha:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(this.pixelRatio),this.renderer.setSize(this.width,this.height,!1),this.renderer.toneMapping=St,this.renderer.toneMappingExposure=1.02,this.renderer.outputColorSpace=ot,this.scene=new Et,this.scene.background=new v(66053),this.camera=new Rt(46,this.aspect,.1,200),this.camera.position.set(0,2.8,16.4),this.composer=new It(this.renderer),this.renderPass=new Lt(this.scene,this.camera),this.bloomPass=new Gt(new Bt(this.width,this.height),.56,.34,.46),this.outputPass=new Ft,this.composer.addPass(this.renderPass),this.composer.addPass(this.bloomPass),this.composer.addPass(this.outputPass),this.treeGroup=new _t,this.scene.add(this.treeGroup),this.starburstTex=Yt(512),this.snowflakeTex=Ut(256),this.buildGalaxyFloor(),this.buildEmeraldPineTree(),this.buildStardustGarland(),this.buildFairyLights(),this.buildCrownStarburst(),this.buildCrystalSnowflakes(),this.buildBackgroundStars(),this.applyTheme(this.themeKey)}buildGalaxyFloor(){const e=B(202601),t=42e3,a=new Float32Array(t*3),o=new Float32Array(t),i=new Float32Array(t),r=new Float32Array(t),l=new Float32Array(t),c=6;for(let n=0;n<t;n++){const d=e()<.28?Math.pow(e(),.72)*5.8:2.2+Math.pow(e(),.85)*26,M=n%c/c*Math.PI*2,R=d*.29,T=(e()-.5)*(.45+d*.09),b=e()<.7?M+R+T:e()*Math.PI*2,I=Math.sin(d*.72-b*1.5)*.14*Math.exp(-d*.06);a[n*3]=Math.cos(b)*d,a[n*3+1]=-5.45+I+(e()-.5)*.28,a[n*3+2]=Math.sin(b)*d;const f=e();o[n]=f>.72?1:f>.22?0:.5,i[n]=(f>.94?.34:.1+e()*.145)*(d<7?1.25:1.05),r[n]=e()*Math.PI*2,l[n]=d}const h=new W;h.setAttribute("position",new m(a,3)),h.setAttribute("aMix",new m(o,1)),h.setAttribute("aSize",new m(i,1)),h.setAttribute("aPhase",new m(r,1)),h.setAttribute("aRadius",new m(l,1)),this.seaMat=new z({transparent:!0,depthWrite:!1,blending:S,uniforms:{uTime:{value:0},uPR:{value:this.pixelRatio},uGold:{value:new v(this.theme.seaGold)},uEmerald:{value:new v(this.theme.seaEmerald)},uWhite:{value:new v(this.theme.seaWhite)}},vertexShader:`
        attribute float aMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aRadius;
        uniform float uTime;
        uniform float uPR;
        varying float vMix;
        varying float vAlpha;
        void main() {
          // Gentle continuous galaxy rotation (inner slightly faster than outer!)
          float speed = 0.045 + 0.09 / (1.0 + aRadius * 0.22);
          float ang = uTime * speed;
          float c = cos(ang);
          float s = sin(ang);
          vec3 p = vec3(
            position.x * c - position.z * s,
            position.y + sin(uTime * 1.1 + aRadius * 0.55) * 0.06,
            position.x * s + position.z * c
          );
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float tw = 0.45 + 0.55 * sin(uTime * 3.2 + aPhase * 5.0);
          float ripple = 0.72 + 0.28 * sin(aRadius * 1.15 - uTime * 1.8);
          float edgeFade = smoothstep(28.5, 4.5, aRadius);
          gl_PointSize = clamp(aSize * uPR * (260.0 / max(1.0, -mv.z)) * (0.8 + 0.55 * tw), 1.1, 8.5);
          vMix = aMix;
          vAlpha = edgeFade * (0.34 + 0.54 * tw) * ripple * (aRadius < 6.5 ? 0.78 : 0.92);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uGold;
        uniform vec3 uEmerald;
        uniform vec3 uWhite;
        varying float vMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = exp(-d * d * 28.0);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.5);
          vec3 col = vMix > 0.8 ? uWhite : (vMix > 0.25 ? uEmerald : uGold);
          gl_FragColor = vec4(col * (1.12 + core * 0.88), (core * 1.0 + halo * 0.28) * vAlpha);
        }
      `}),this.seaPoints=new H(h,this.seaMat),this.scene.add(this.seaPoints)}buildEmeraldPineTree(){const e=B(202602),t=36e3,a=new Float32Array(t*3),o=new Float32Array(t),i=new Float32Array(t),r=new Float32Array(t),l=new Float32Array(t),c=11,h=-5.35,n=6.6;for(let d=0;d<t;d++){const g=Math.pow(e(),.76),M=h+g*(n-h),R=Math.pow(1-g,1.01)*4.35,T=g*c%1,b=.56+.5*Math.pow(1-T,.7),I=e()*Math.PI*2,f=Math.max(5,Math.round(12-g*6)),j=.78+.26*Math.sin(I*f+Math.floor(g*c)*1.45),Z=e()<.3?.28+e()*.55:.7+Math.pow(e(),.55)*.32,ht=R*b*j*Z,At=-Math.pow(Z,2)*(1-g)*.46;a[d*3]=Math.cos(I)*ht,a[d*3+1]=M+At+(e()-.5)*.14,a[d*3+2]=Math.sin(I)*ht;const Ct=e();o[d]=Ct>.86?1:Math.min(.84,Z*.7+g*.16),i[d]=(o[d]>.9?.16:.085+e()*.095)*(1.06-g*.18),r[d]=e()*Math.PI*2,l[d]=g}const u=new W;u.setAttribute("position",new m(a,3)),u.setAttribute("aColorMix",new m(o,1)),u.setAttribute("aSize",new m(i,1)),u.setAttribute("aPhase",new m(r,1)),u.setAttribute("aHeight",new m(l,1)),this.treeMat=new z({transparent:!0,depthWrite:!1,blending:S,uniforms:{uTime:{value:0},uReveal:{value:1},uPR:{value:this.pixelRatio},uDeep:{value:new v(this.theme.treeDeep)},uMid:{value:new v(this.theme.treeMid)},uTip:{value:new v(this.theme.treeTip)},uGold:{value:new v(this.theme.treeGold)}},vertexShader:`
        attribute float aColorMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aHeight;
        uniform float uTime;
        uniform float uReveal;
        uniform float uPR;
        varying float vMix;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.85 + aPhase + aHeight * 3.0) * 0.025;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float tw = 0.58 + 0.42 * sin(uTime * 3.4 + aPhase * 4.2);
          float wave = 0.72 + 0.35 * smoothstep(0.18, 0.0, abs(aHeight - uReveal));
          float lit = mix(0.62, 1.0, smoothstep(aHeight - 0.15, aHeight + 0.05, uReveal + 0.12));
          gl_PointSize = clamp(aSize * uPR * (230.0 / max(1.0, -mv.z)) * (0.85 + 0.32 * tw), 1.0, 8.5);
          vMix = aColorMix;
          vAlpha = (0.34 + 0.36 * tw) * wave * lit;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uDeep;
        uniform vec3 uMid;
        uniform vec3 uTip;
        uniform vec3 uGold;
        varying float vMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = exp(-d * d * 26.0);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.3);
          vec3 col;
          if (vMix > 0.9) col = uGold;
          else if (vMix > 0.48) col = mix(uMid, uTip, (vMix - 0.48) / 0.38);
          else col = mix(uDeep, uMid, vMix / 0.48);
          gl_FragColor = vec4(col * (0.72 + core * 0.65), (core * 0.65 + halo * 0.15) * vAlpha);
        }
      `}),this.treePoints=new H(u,this.treeMat),this.treeGroup.add(this.treePoints)}buildStardustGarland(){const e=B(202603),t=1e4,a=new Float32Array(t*3),o=new Float32Array(t),i=new Float32Array(t),r=new Float32Array(t),l=new Float32Array(t),c=6.5,h=-5.25,n=6.65;for(let d=0;d<t;d++){const g=d%2,M=Math.pow(e(),.85),R=h+M*(n-h)+(e()-.5)*.24,T=Math.pow(1-M,1)*4.46+.16+(e()-.5)*.26,b=M*Math.PI*2*c+g*Math.PI+(e()-.5)*.12;a[d*3]=Math.cos(b)*T,a[d*3+1]=R,a[d*3+2]=Math.sin(b)*T,o[d]=e(),i[d]=.08+e()*.16,r[d]=e()*Math.PI*2,l[d]=M}const u=new W;u.setAttribute("position",new m(a,3)),u.setAttribute("aMix",new m(o,1)),u.setAttribute("aSize",new m(i,1)),u.setAttribute("aPhase",new m(r,1)),u.setAttribute("aU",new m(l,1)),this.garlandMat=new z({transparent:!0,depthWrite:!1,blending:S,uniforms:{uTime:{value:0},uPR:{value:this.pixelRatio},uA:{value:new v(this.theme.garlandA)},uB:{value:new v(this.theme.garlandB)}},vertexShader:`
        attribute float aMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aU;
        uniform float uTime;
        uniform float uPR;
        varying float vMix;
        varying float vAlpha;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.55 + 0.45 * sin(aU * 28.0 - uTime * 3.8 + aPhase * 0.6);
          float tw = 0.6 + 0.4 * sin(uTime * 4.5 + aPhase * 5.0);
          gl_PointSize = clamp(aSize * uPR * (250.0 / max(1.0, -mv.z)) * (0.75 + 0.55 * pulse), 1.0, 9.5);
          vMix = aMix;
          vAlpha = (0.38 + 0.52 * pulse) * tw;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uA;
        uniform vec3 uB;
        varying float vMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = exp(-d * d * 24.0);
          vec3 col = mix(uA, uB, vMix);
          gl_FragColor = vec4(col * (1.05 + core * 0.7), core * vAlpha);
        }
      `}),this.garlandPoints=new H(u,this.garlandMat),this.treeGroup.add(this.garlandPoints)}buildFairyLights(){const e=B(202604),t=1400,a=new Float32Array(t*3),o=new Float32Array(t),i=new Float32Array(t);for(let l=0;l<t;l++){const c=Math.pow(e(),.8),h=-5.1+c*11.4,n=Math.pow(1-c,1)*4.35*(.74+e()*.28),u=e()*Math.PI*2;a[l*3]=Math.cos(u)*n,a[l*3+1]=h,a[l*3+2]=Math.sin(u)*n,o[l]=Math.floor(e()*4),i[l]=e()*Math.PI*2}const r=new W;r.setAttribute("position",new m(a,3)),r.setAttribute("aColorIdx",new m(o,1)),r.setAttribute("aPhase",new m(i,1)),this.fairyMat=new z({transparent:!0,depthWrite:!1,blending:S,uniforms:{uTime:{value:0},uPR:{value:this.pixelRatio},uC0:{value:new v(this.theme.fairy[0])},uC1:{value:new v(this.theme.fairy[1])},uC2:{value:new v(this.theme.fairy[2])},uC3:{value:new v(this.theme.fairy[3])}},vertexShader:`
        attribute float aColorIdx;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPR;
        varying float vIdx;
        varying float vTw;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.45 + 0.55 * sin(uTime * 3.8 + aPhase * 5.0);
          gl_PointSize = clamp((0.18 + 0.18 * tw) * uPR * (250.0 / max(1.0, -mv.z)), 1.5, 11.0);
          vIdx = aColorIdx;
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
        varying float vIdx;
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 18.0);
          vec3 col = vIdx < 0.5 ? uC0 : (vIdx < 1.5 ? uC1 : (vIdx < 2.5 ? uC2 : uC3));
          gl_FragColor = vec4(col * 1.4, g * (0.45 + 0.55 * vTw));
        }
      `}),this.fairyPoints=new H(r,this.fairyMat),this.treeGroup.add(this.fairyPoints)}buildCrownStarburst(){this.starSpriteMat=new $({map:this.starburstTex,color:new v(this.theme.starHalo),transparent:!0,blending:S,depthWrite:!1}),this.starSprite=new K(this.starSpriteMat),this.starSprite.position.set(0,6.95,0),this.starSprite.scale.set(4.1,4.1,1),this.treeGroup.add(this.starSprite),this.starCoreMat=new $({map:this.starburstTex,color:new v(this.theme.starCore),transparent:!0,blending:S,depthWrite:!1}),this.starCore=new K(this.starCoreMat),this.starCore.position.set(0,6.95,0),this.starCore.scale.set(2.15,2.15,1),this.treeGroup.add(this.starCore)}buildCrystalSnowflakes(){const e=B(202605);this.snowflakes=[];const t=165;for(let a=0;a<t;a++){const o=new $({map:this.snowflakeTex,color:15661055,transparent:!0,opacity:.35+e()*.55,blending:S,depthWrite:!1}),i=new K(o),r=a<24,l=r?.42+e()*.36:.14+e()*.24;i.scale.set(l,l,1);const c=(e()-.5)*32,h=-5+e()*19,n=(e()-.5)*28,u=r&&Math.abs(c)<4.5?c>=0?c+5:c-5:c;i.position.set(u,h,n),this.snowflakes.push({sp:i,baseX:u,baseY:h,baseZ:n,speed:.28+e()*.65,rotSpeed:(e()-.5)*.65,phase:e()*Math.PI*2}),this.scene.add(i)}}buildBackgroundStars(){const e=B(202606),t=2500,a=new Float32Array(t*3),o=new Float32Array(t),i=new Float32Array(t);for(let l=0;l<t;l++){const c=e()*Math.PI*2,h=Math.acos(2*e()-1),n=36+e()*54;a[l*3]=Math.sin(h)*Math.cos(c)*n,a[l*3+1]=Math.cos(h)*n*.72+8,a[l*3+2]=Math.sin(h)*Math.sin(c)*n,o[l]=.08+e()*.22,i[l]=e()*Math.PI*2}const r=new W;r.setAttribute("position",new m(a,3)),r.setAttribute("aSize",new m(o,1)),r.setAttribute("aPhase",new m(i,1)),this.bgStarMat=new z({transparent:!0,depthWrite:!1,blending:S,uniforms:{uTime:{value:0},uPR:{value:this.pixelRatio}},vertexShader:`
        attribute float aSize; attribute float aPhase;
        uniform float uTime; uniform float uPR;
        varying float vTw;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.4 + 0.6 * sin(uTime * 1.8 + aPhase * 5.0);
          gl_PointSize = clamp(aSize * uPR * (320.0 / max(1.0, -mv.z)) * (0.7 + 0.5 * tw), 1.0, 5.0);
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(0.95, 0.96, 1.0, exp(-d * d * 24.0) * (0.28 + 0.72 * vTw));
        }
      `}),this.scene.add(new H(r,this.bgStarMat))}applyTheme(e){if(!(e in q))return;this.themeKey=e;const t=q[e];this.theme=t,document.documentElement.style.setProperty("--accent",t.accent),document.documentElement.style.setProperty("--accent-glow",t.accentGlow),document.documentElement.style.setProperty("--title-grad-top",t.gradTop),document.documentElement.style.setProperty("--title-grad-mid",t.gradMid),document.documentElement.style.setProperty("--title-grad-bot",t.gradBot),this.seaMat.uniforms.uGold.value.set(t.seaGold),this.seaMat.uniforms.uEmerald.value.set(t.seaEmerald),this.seaMat.uniforms.uWhite.value.set(t.seaWhite),this.treeMat.uniforms.uDeep.value.set(t.treeDeep),this.treeMat.uniforms.uMid.value.set(t.treeMid),this.treeMat.uniforms.uTip.value.set(t.treeTip),this.treeMat.uniforms.uGold.value.set(t.treeGold),this.garlandMat.uniforms.uA.value.set(t.garlandA),this.garlandMat.uniforms.uB.value.set(t.garlandB),this.fairyMat.uniforms.uC0.value.set(t.fairy[0]),this.fairyMat.uniforms.uC1.value.set(t.fairy[1]),this.fairyMat.uniforms.uC2.value.set(t.fairy[2]),this.fairyMat.uniforms.uC3.value.set(t.fairy[3]),this.starSpriteMat.color.set(t.starHalo),this.starCoreMat.color.set(t.starCore)}resize(e,t,a=null){this.width=Math.max(1,e),this.height=Math.max(1,t),this.aspect=this.width/this.height,this.pixelRatio=a??Math.min(window.devicePixelRatio||1,2),this.camera.aspect=this.aspect,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(this.pixelRatio),this.renderer.setSize(this.width,this.height,!1),this.composer.setPixelRatio(this.pixelRatio),this.composer.setSize(this.width,this.height),this.bloomPass.setSize(this.width,this.height),[this.seaMat,this.treeMat,this.garlandMat,this.fairyMat,this.bgStarMat].forEach(o=>{var i;(i=o==null?void 0:o.uniforms)!=null&&i.uPR&&(o.uniforms.uPR.value=this.pixelRatio)})}renderAt(e,{directorMode:t=!0}={}){const a=Dt(e,this.aspect);this.seaMat.uniforms.uTime.value=e,this.treeMat.uniforms.uTime.value=e,this.treeMat.uniforms.uReveal.value=a.revealWave,this.garlandMat.uniforms.uTime.value=e,this.fairyMat.uniforms.uTime.value=e,this.bgStarMat.uniforms.uTime.value=e,this.treeGroup.rotation.y=e*.16;const o=1+Math.sin(e*2.8)*.08;return this.starSprite.scale.set(4.1*o,4.1*o,1),this.starCore.scale.set(2.15*o,2.15*o,1),this.snowflakes.forEach(i=>{const r=((i.baseY-e*i.speed+5)%19+19)%19-5;i.sp.position.set(i.baseX+Math.sin(e*.38+i.phase)*.65,r,i.baseZ+Math.cos(e*.31+i.phase)*.65),i.sp.material.rotation=e*i.rotSpeed+i.phase}),t&&(this.camera.position.set(a.cameraPos[0],a.cameraPos[1],a.cameraPos[2]),Math.abs(this.camera.fov-a.fov)>.01&&(this.camera.fov=a.fov,this.camera.updateProjectionMatrix()),this.camera.lookAt(a.target[0],a.target[1],a.target[2]),Math.abs(a.roll)>1e-4&&this.camera.rotateZ(a.roll)),this.composer.render(),a}dispose(){this.composer.dispose(),this.renderer.dispose()}}const U=new URLSearchParams(window.location.search),A=U.get("render")==="1",pt=U.get("theme")||"emerald-gold",et=U.get("aspect")||"full",gt=U.get("title")||"Merry Christmas",qt=U.get("font")||"font-french",F=document.getElementById("app"),k=document.getElementById("stage-wrapper"),rt=document.getElementById("scene-canvas"),nt=document.getElementById("hud"),at=document.getElementById("title-overlay"),vt=document.getElementById("title-text"),st=document.getElementById("input-title"),ft=document.getElementById("btn-title-toggle"),Vt=document.getElementById("shot-index"),Ot=document.getElementById("shot-name"),X=document.getElementById("btn-play"),Xt=document.getElementById("btn-restart"),wt=document.getElementById("timeline-slider"),Nt=document.getElementById("timecode"),Zt=document.getElementById("chapters-bar"),J=document.getElementById("btn-camera"),Mt=document.getElementById("theme-group"),bt=document.getElementById("font-group"),yt=document.getElementById("aspect-group"),Q=document.getElementById("btn-audio"),Y=document.getElementById("btn-record"),$t=document.getElementById("btn-hide-hud"),N=document.getElementById("btn-show-hud"),ut=document.getElementById("rec-badge"),Kt=document.getElementById("rec-time");A&&(F.classList.add("render-mode"),et==="9:16"&&F.classList.add("portrait-render"));vt.textContent=gt;st.value=gt;const G=new jt(rt,pt),C=new kt(G.camera,rt);C.enableDamping=!0;C.dampingFactor=.06;C.minDistance=6;C.maxDistance=32;C.target.set(0,.2,0);C.enabled=!1;const Jt=new Wt;let x=!0,P=!0,w=0,it=performance.now(),_=!1,V=!0,y=null,tt=[],xt=0;function lt(s){F.classList.remove("aspect-full","aspect-16-9","aspect-9-16","portrait-render"),s==="16:9"?F.classList.add("aspect-16-9"):s==="9:16"?F.classList.add(A?"portrait-render":"aspect-9-16"):F.classList.add("aspect-full"),yt.querySelectorAll(".pill-btn").forEach(e=>{e.classList.toggle("active",e.dataset.aspect===s)}),requestAnimationFrame(()=>{G.resize(k.clientWidth,k.clientHeight,A?1:null),E(w)})}function ct(s){G.applyTheme(s),Mt.querySelectorAll(".pill-btn").forEach(e=>{e.classList.toggle("active",e.dataset.theme===s)}),E(w)}function dt(s){at.classList.remove("font-french","font-vivaldi","font-gabriola"),at.classList.add(s),bt.querySelectorAll(".pill-btn").forEach(e=>{e.classList.toggle("active",e.dataset.font===s)})}const Qt=O.map(s=>{const e=document.createElement("button");return e.className="chapter-chip",e.textContent=s.name,e.addEventListener("click",()=>{w=s.start+.05,E(w)}),Zt.appendChild(e),e});function E(s){P||C.update();const e=G.renderAt(s,{directorMode:P});return A||(Vt.textContent=e.shot.code,Ot.textContent=e.shot.name,wt.value=e.t.toFixed(2),Nt.textContent=`${e.t.toFixed(1).padStart(4,"0")} / ${L.toFixed(1)}s`,Qt.forEach((t,a)=>t.classList.toggle("active",a===e.shot.id))),e}X.addEventListener("click",()=>{x=!x,X.textContent=x?"⏸":"▶"});Xt.addEventListener("click",()=>{w=0,x=!0,X.textContent="⏸"});wt.addEventListener("input",s=>{w=parseFloat(s.target.value),E(w)});J.addEventListener("click",()=>{P=!P,C.enabled=!P,J.classList.toggle("active",P),J.textContent=P?"🎬 电影运镜":"🖐️ 自由环绕"});Mt.addEventListener("click",s=>{const e=s.target.closest(".pill-btn");e&&ct(e.dataset.theme)});bt.addEventListener("click",s=>{const e=s.target.closest(".pill-btn");e&&dt(e.dataset.font)});yt.addEventListener("click",s=>{const e=s.target.closest(".pill-btn");e&&lt(e.dataset.aspect)});st.addEventListener("input",()=>{vt.textContent=st.value||""});ft.addEventListener("click",()=>{V=!V,at.style.opacity=V?"1":"0",ft.classList.toggle("active",V)});Q.addEventListener("click",()=>{const s=Jt.toggle();Q.classList.toggle("active",s),Q.textContent=s?"🔊 音乐":"🎵 音乐"});$t.addEventListener("click",()=>{_=!0,nt.classList.add("hud-hidden"),N.classList.remove("hidden")});N.addEventListener("click",()=>{_=!1,nt.classList.remove("hud-hidden"),N.classList.add("hidden")});window.addEventListener("keydown",s=>{s.target.tagName!=="INPUT"&&(s.key==="h"||s.key==="H"?(_=!_,nt.classList.toggle("hud-hidden",_),N.classList.toggle("hidden",!_)):s.key===" "?(s.preventDefault(),x=!x,X.textContent=x?"⏸":"▶"):(s.key==="r"||s.key==="R")&&(w=0))});Y.addEventListener("click",()=>{if(y&&y.state==="recording"){y.stop();return}const s=rt.captureStream(30),e=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";tt=[],y=new MediaRecorder(s,{mimeType:e,videoBitsPerSecond:8e6}),y.ondataavailable=t=>{var a;return((a=t.data)==null?void 0:a.size)>0&&tt.push(t.data)},y.onstop=()=>{const t=URL.createObjectURL(new Blob(tt,{type:e})),a=document.createElement("a");a.href=t,a.download=`galaxy_christmas_tree_${G.themeKey}.webm`,a.click(),setTimeout(()=>URL.revokeObjectURL(t),1e4),Y.classList.remove("recording"),Y.textContent="🎥 录制视频",ut.classList.add("hidden")},w=0,x=!0,P=!0,C.enabled=!1,xt=performance.now(),y.start(),Y.classList.add("recording"),Y.textContent="⏹ 停止录制",ut.classList.remove("hidden")});window.addEventListener("resize",()=>{G.resize(k.clientWidth,k.clientHeight,A?1:null)});ct(pt);dt(qt);lt(A?et==="9:16"?"9:16":"full":et);window.__GALAXY_READY__=!1;window.__GALAXY_API__={getDuration:()=>L,setTheme:s=>ct(s),setFont:s=>dt(s),setAspect:s=>lt(s),renderAt:s=>(x=!1,P=!0,w=s,E(s),!0)};function Pt(s){if(A)return;const e=Math.min(.05,(s-it)/1e3);if(it=s,x&&(w=(w+e)%L),y&&y.state==="recording"){const t=(s-xt)/1e3;Kt.textContent=`REC 00:${String(Math.floor(t)).padStart(2,"0")}`,t>=L+.1&&y.stop()}E(w),requestAnimationFrame(Pt)}G.resize(k.clientWidth,k.clientHeight,A?1:null);E(0);requestAnimationFrame(()=>{E(0),window.__GALAXY_READY__=!0,A||(it=performance.now(),requestAnimationFrame(Pt))});
