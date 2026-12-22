// Nen anh that: parallax theo do sau (Depth Anything V2) + chuyen canh gl-transitions (MIT)
const GLC=document.getElementById('gl'),g=GLC.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});const GW=GLC.width,GH=GLC.height;
const VS=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
function prog(fs){const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o)+s.slice(0,300));g.attachShader(P,o)}g.bindAttribLocation(P,0,'p');g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));return P}
const vb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
const PPH=prog(`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D im,dp;uniform vec4 crop;uniform vec2 cam;uniform float dim,sat;
vec2 M(vec2 v){return 1.-abs(1.-mod(v,2.));}
void main(){vec2 q=crop.xy+vec2(uv.x,1.-uv.y)*crop.zw;vec2 r=q;for(int i=0;i<4;i++){float d=texture(dp,M(r)).r-.45;r=q+cam*d;}
vec3 c=texture(im,M(r)).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.28);o=vec4(c*dim*1.07,1);}`);
const PFX=prog(`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D a;uniform float t,vig;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture(a,uv).rgb;vec2 d=uv-.5;c*=1.-vig*dot(d,d);c+=(h(floor(uv*vec2(${GW}.,${GH}.)/2.)+t)-.5)*.022;o=vec4(c,1);}`);
const TRP={};for(const k in TRSRC){let s=TRSRC[k].replace(/uniform\s+(float|vec2|vec3|vec4|int|bool)\s+(\w+)\s*;\s*\/\/\s*=\s*([^\n]+)/g,(m,T,n,v)=>{v=(TROPT[k]||{})[n]||v.trim().replace(/;$/,'');if(T=='float'&&/^-?\d+$/.test(v))v+='.0';return n=='strength'&&k=='CrossZoom'?`#define strength_ ${v}`:`const ${T} ${n}=${v};`});
 if(k=='CrossZoom')s=s.replace('float strength = Sinusoidal_easeInOut(0.0, strength,','float strength = Sinusoidal_easeInOut(0.0, strength_,');
 TRP[k]=prog(`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D A,B;uniform float progress;const float ratio=${(GW/GH).toFixed(5)};
vec4 getFromColor(vec2 u){return texture(A,u);}vec4 getToColor(vec2 u){return texture(B,u);}
${s}
void main(){o=transition(uv);}`)}
const mk=(w,h,src)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(src){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}else{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
const FB=[0,1,2].map(()=>{const t=mk(GW,GH),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}});
const SH=SHOTS.map((s,i)=>({...s,T:ST[s.s]+(s.c?cue(s.s,s.c):0)})).sort((a,b)=>a.T-b.T);SH.forEach((s,i)=>s.E=SH[i+1]?SH[i+1].T:TL.total);window.CUTS=SH.slice(1).map(s=>s.T);
const TX={};window.BGREADY=(async()=>{for(const n of new Set(SH.map(s=>s.i))){const L=async u=>{const im=new Image;im.src=u;await im.decode();return im};const a=await L(IMG(n)),b=await L('dep/'+n+'.png');TX[n]={w:a.width,h:a.height,a:mk(0,0,a),b:mk(0,0,b)}}return 1})();
const U=(P,n)=>g.getUniformLocation(P,n),bind=(P,n,u,t)=>{g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(U(P,n),u)};
function photo(s,t,fb){const x=TX[s.i],D=s.E-s.T+.6,k=cl((t-s.T+.3)/D),z=L((s.z||[1.03,1.13])[0],(s.z||[1.03,1.13])[1],k),R=GW/GH,ir=x.w/x.h;let w=1,h=1;if(ir>R)w=R/ir;else h=ir/R;w/=z;h/=z;const[fx,fy]=s.f||[.5,.5];
 const cx=cl(fx,w/2,1-w/2),cy=cl(fy,h/2,1-h/2);const a=s.p??.022,dir=s.d||[1,.25];g.bindFramebuffer(g.FRAMEBUFFER,fb);g.useProgram(PPH);bind(PPH,'im',0,x.a);bind(PPH,'dp',1,x.b);g.uniform4f(U(PPH,'crop'),cx-w/2,cy-h/2,w,h);g.uniform2f(U(PPH,'cam'),dir[0]*a*(k*2-1),dir[1]*a*(k*2-1));
 let dm=s.dim??1;g.uniform1f(U(PPH,'dim'),dm);g.uniform1f(U(PPH,'sat'),s.sat??1.08);g.drawArrays(g.TRIANGLES,0,3)}
window.BG=t=>{g.viewport(0,0,GW,GH);let i=0;for(let j=0;j<SH.length;j++)if(t>=SH[j].T-.22)i=j;const s=SH[i],du=s.dur||.55,p=i?cl((t-s.T+.22)/du):1;
 if(p<1){photo(SH[i-1],t,FB[0].f);photo(s,t,FB[1].f);g.bindFramebuffer(g.FRAMEBUFFER,FB[2].f);const P=TRP[s.tr||DTR[i%DTR.length]];g.useProgram(P);bind(P,'A',0,FB[0].t);bind(P,'B',1,FB[1].t);g.uniform1f(U(P,'progress'),p);g.drawArrays(g.TRIANGLES,0,3)}else photo(s,t,FB[2].f);
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(PFX);bind(PFX,'a',0,FB[2].t);g.uniform1f(U(PFX,'t'),Math.floor(t*15)%97);g.uniform1f(U(PFX,'vig'),.32);g.drawArrays(g.TRIANGLES,0,3);g.finish()};
const _s=window.seek;window.seek=t=>{BG(t);_s(t)};
