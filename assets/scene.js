/* scene.js: a picture of a place, built from its measurements. Part of design-craft (Apache-2.0). No dependencies, draws once.

   const pic = scene([1200, 700], 'h = 2. * noise(p * .03);', { rocks: 'add(worn(p, rock(p, vec3(40, 0, 90), vec3(30, 32, 28))), #9a7352);', sun: [-75, 30] })

   Returns a canvas, or null without WebGL2. Meters everywhere: x right, y up, z away from you. Write numbers in code with a point: 2. not 2
   ground   code that sets h, the height of the ground at p.x (right) and p.y (away). noise(p) runs -1 to 1, rough(p, 5) is finer.
   rocks    code that adds things standing on the ground: add(shape, #color), or add(shape, #color, 3.) for something that shines.
     rock box house roof (p, at, size)   ball(p, at, r)   rod(p, from, to, r)   tree flame (p, at, height)   person(p, at)   boat(q, at, length)
     at is the foot: vec3(right, 0, away). size is width, height, depth. worn(p, shape) weathers stone, melt(a, b, 4.) joins two, turn(p, at, 30.) spins.
     p.y counts from the ground, so nothing floats, but on a slope things slant. Level the ground under a tall one, at its middle:
     h = mix(h, 15., smoothstep(45., 12., length(p - vec2(38, 95))));   q.y counts from zero: for boats. A row: for (int i = 0; i < many(12); i++) { float k = float(i); ... }
   paint    code that sets c, the color of the ground. Knows p, n (n.y is 1 on flat ground, 0 on a wall) and #colors.
   camera   eye: height above the ground, wide: angle of view from side to side, turn: degrees to the right, horizon: where it sits, 0 bottom, 1 top.
   light    sun: [degrees to the right, degrees up], sunColor, power, shade: light from the sky. power 0 is a night without a moon.
            0 to the right is straight ahead of you and leaves everything dark; 60 to 110 to either side brings out the shape of things.
            Beyond 90 it is behind you: 110 to 130 lights the walls that face you.
            lamps: up to 6, each [right, height, away, '#ffb060', power], for a fire, a window, a street light. Each shows as a small glow. With no lamps, flames and shining things are off.
   sky      [top, horizon], clouds 0 to 1, disc: width of a plain sun or moon in degrees, stars 0 to 1, band: [right, lean] for the Milky Way.
            Stars and band are invented: never call them a real sky. clear: true leaves the sky empty, to put your own behind the canvas.
   air      haze: meters until half is lost, air: its color, mist: [strength, height] lies low in valleys.   water: level of a sea, waves 0 to 1.
   steep    lower it to .3 when steps or walls in the ground look torn.   fine: 1 quick, 2 smooth.
   One call is one light. The same ground and rocks with another sun, sky and lamps is the same place at another hour, exactly on top.
   Time, on a fast desktop card: 3 to 9 s to get ready, under 1 s to draw, then 0.03 s to get ready for each other light of that place.
   So draw it while you work and ship the picture: pic.toDataURL('image/webp', .85). pic.times holds both numbers.                       */
function scene(sizes, ground, o = {}) {
  const { rocks = '', paint = '', eye = 2, wide = 70, turn = 0, horizon = .5, sun = [-50, 35], sunColor = '#fff0da', power = 3, shade = 1, sky = ['#4a82b8', '#cfdfe8'], clouds = 0, disc = 0, stars = 0, band = null,
    clear = false, haze = 900, air = sky[1], mist = [0, 10], water = null, waves = .4, lamps = [], steep = .6, far = 2500, fine = 1.5, ...odd } = o, [w, h] = Array.isArray(sizes) ? sizes : [], wrong = Object.keys(odd);
  if (!(w * h)) throw new Error('scene.js: start with the size, such as [1200, 700]. It gives back a canvas to place yourself');
  if (wrong[0] || lamps.length > 6) console.error('scene.js: ' + (wrong[0] ? 'there is no option called ' + wrong.join(', ') : 'only the first 6 lamps are used'));
  const t0 = performance.now(), W = Math.round(w * fine), H = Math.round(h * fine), glass = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const gl = glass.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }); if (!gl || gl.isContextLost()) return null;
  const rad = Math.PI / 180, hex = s => { if (!/^#([\da-f]{3}){1,2}$/i.test(s)) throw new Error('scene.js: write the color as #ffb060, not ' + s); return (s.length < 5 ? s.replace(/\w/g, '$&$&') : s).match(/\w\w/g).map(x => (parseInt(x, 16) / 255) ** 2.2); }, seen = s => hex(s).map(v => -Math.log(1 - Math.min(v, .985)));   // seen: comes out of the picture as written
  const own = [['ground', ground], ['rocks', rocks], ['paint', paint]], code = n => `\n#line 1 ${n + 1}\n${own[n][1].replace(/#([\da-f]{3}){1,2}\b/gi, c => `vec3(${hex(c).map(v => v.toFixed(5))})`)}\n`;

  const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
uniform sampler3D T; uniform vec4 K; uniform vec3 SD, SC, TOP, LOW, AIR; uniform vec4 F, G, M; uniform vec2 R, B; uniform ivec4 N; uniform ivec2 J;
float ramp(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }                          // works in both directions, unlike the built-in one
#define smoothstep ramp
float noise(vec3 p){ ivec3 i=ivec3(floor(p)); vec3 f=fract(p); f=f*f*(3.-2.*f); vec4 m=mix(texelFetch(T,i&63,0),texelFetch(T,(i+ivec3(0,0,1))&63,0),f.z); vec2 k=mix(m.xz,m.yw,f.x); return mix(k.x,k.y,f.y)*2.-1.; }
float noise(vec2 p){ return noise(vec3(p,.5)); }
float rough(vec3 p,int n){ float s=0.,a=.5; for(int i=0;i<n*N.w;i++){ s+=a*noise(p); p=vec3(.8*p.x+.6*p.z,p.y,.8*p.z-.6*p.x)*2.07+5.3; a*=.5; } return s; }
float rough(vec2 p,int n){ return rough(vec3(p.x,.5,p.y),n); }
float melt(float a,float b,float k){ return .5*(a+b-sqrt((a-b)*(a-b)+.25*k*k)); }
float D,E; vec3 C;
void add(float d,vec3 c,float shine){ if(d<D){ D=d; C=c; E=J.x<2?0.:shine; } }
void add(float d,vec3 c){ add(d,c,0.); }
float ball(vec3 p,vec3 at,float r){ return length(p-at)-r; }
float rod(vec3 p,vec3 a,vec3 b,float r){ p-=a; b-=a; return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.))-r; }
float box(vec3 p,vec3 at,vec3 s){ vec3 d=abs(p-at-vec3(0,s.y*.5,0))-s*.5; float most=max(d.x,max(d.y,d.z)); return most<0.?most:length(max(d,0.)); }
vec3 turn(vec3 p,vec3 at,float deg){ float a=radians(deg),s=sin(a),k=cos(a); p-=at; return vec3(k*p.x-s*p.z,p.y,s*p.x+k*p.z)+at; }
float house(vec3 p,vec3 at,vec3 s){ vec3 d=p-at; return max(box(p,at,vec3(s.x,s.y+s.x,s.z)),(d.y-s.y-(s.x*.5-abs(d.x))*.8)*.78); }
float roof(vec3 p,vec3 at,vec3 s){ vec3 d=p-at; return max(max(abs(d.y-s.y-.14-(s.x*.5-abs(d.x))*.8)*.78-.13,abs(d.x)-s.x*.5-.45),abs(d.z)-s.z*.5-.4); }
float boat(vec3 p,vec3 at,float s){ vec3 d=(p-at)/s; float x=d.x*2., w=.17*(1.-pow(abs(x),x>0.?2.2:5.))*(.62+2.6*clamp(d.y+.02,0.,.15)), top=.085+.07*x*x*step(0.,x)+.02*x*x; return max(max(abs(d.z)-w,d.y-top),-d.y-.05)*s*.6; }
int many(int n){ return n*N.w; }
float rock(vec3 p,vec3 at,vec3 s){ vec3 d=p-at; d.xz+=s.x*.09*sin(d.zx*vec2(3.1,2.7)/s.zx*2.+at.x)+s.x*.05*sin(d.zx*9./s.x+at.z); d.xz*=1.+.12*d.y/s.y; vec3 a=abs(d/vec3(s.x*.5,s.y,s.z*.5)); a=a*a*a; return (pow(a.x+a.y+a.z,1./3.)-1.)*min(s.x*.5,min(s.y,s.z*.5))*.75; }
float worn(vec3 p,float d){ if(d>8.) return d-2.; float up=smoothstep(0.,4.,p.y), v=1.-abs(noise(vec3(p.x*.3,p.y*.05,p.z*.3))), bed=smoothstep(-.4,.5,noise(vec3(p.x*.03,p.y*.7,p.z*.03)+9.));
  return (d+up*(1.2*v*v+.8*bed+.9*smoothstep(.0,.9,noise(p*vec3(.36,.4,.36)))+.16*noise(p*1.3)+.08*noise(p*3.1)))*.5; }
float tree(vec3 p,vec3 at,float s){ vec3 d=p-at; if(length(d.xz)>s) return length(d.xz)-s*.7; float crown=min(length((d-vec3(0,s*.66,0))*vec3(1.,1.1,1.))-s*.27,min(length(d-vec3(s*.17,s*.52,.05*s))-s*.2,length(d-vec3(-s*.18,s*.5,-.06*s))-s*.19));
  crown+=s*(.055*noise(d*9./s+at.x)+.035*noise(d*21./s)); return min(crown*.7,rod(d,vec3(0),vec3(0,s*.6,0),s*.022)); }
float person(vec3 p,vec3 at){ vec3 d=p-at; if(length(d.xz)>2.) return length(d.xz)-1.; float b=melt(rod(d,vec3(0,.95,0),vec3(0,1.36,0),.13),rod(d,vec3(-.15,1.38,0),vec3(.15,1.38,0),.07),.1); d.x=abs(d.x); b=melt(b,rod(d,vec3(.08,.9,0),vec3(.11,.05,0),.07),.1); b=min(b,rod(d,vec3(.2,1.36,0),vec3(.25,.85,.06),.045)); return min(b,length(d-vec3(0,1.64,0))-.11); }
float flame(vec3 p,vec3 at,float s){ if(J.x<2) return 1e5; vec3 d=(p-at)/s; d.x+=.12*noise(vec3(d.y*3.,at.xz))*d.y; float k=clamp(d.y,0.,1.); return max(length(d.xz)-.32*(1.-k)*(.45+k)-.02,abs(d.y-.5)-.5)*s*.6; }
float land(vec2 p){ float h=0.; ${code(0)}; return h; }
`;
  const VERT = COMMON + `in vec2 a; uniform vec4 LP[6]; flat out vec3 P[6]; flat out vec3 ro; void main(){ gl_Position=vec4(a,0,1); ro=vec3(0,K.x+max(land(vec2(0)),F.w),0); for(int i=0;i<6;i++) P[i]=vec3(LP[i].x,LP[i].y+max(land(LP[i].xz),F.w),LP[i].z); }`;
  const FRAG = COMMON + `flat in vec3 P[6]; flat in vec3 ro; uniform vec4 LC[6]; out vec4 o;
float map(vec3 q){ float g=land(q.xz); vec3 p=vec3(q.x,q.y-g,q.z); D=1e5; E=0.; C=vec3(0); { ${code(1)}; } float d=p.y*${steep.toFixed(3)}; if(d<D){ D=d; E=-1.; } return D; }
vec3 tint(vec3 p,vec3 n){ vec3 c=mix(vec3(.30,.24,.18),vec3(.40,.32,.21),smoothstep(.6,.9,n.y)); ${code(2)}; return c; }
vec3 dome(float k){ return -log(1.-min(pow(mix(LOW,TOP,k),vec3(2.2)),.985)); }                               // blends the sky colors as they look, then turns them into light
vec3 space(vec3 d,float px){ vec3 c=vec3(0); float m=0.;                                                   // stars, and the Milky Way with its dust
  if(B.y<900.){ float a=radians(B.x),l=radians(B.y); vec3 f=vec3(sin(a),0,cos(a)), r=vec3(cos(a),0,-sin(a)), u=r*sin(l)+vec3(0,cos(l),0), v=r*cos(l)-vec3(0,sin(l),0); float y=degrees(asin(dot(d,v))), x=degrees(atan(dot(d,u),dot(d,f)))-24.;
    float n1=rough(d*4.,4), n2=rough(d*17.+4.,6), core=exp(-x*x/700.), z=y+n1*4.+n2*2.; m=(.26+.44*core)*exp(-pow(abs(z)/(4.2+4.4*core),1.7))+.55*core*core*exp(-z*z/26.);
    float dust=(.7+1.1*smoothstep(-.3,.2,rough(d*9.+15.,5)))*exp(-pow((y-.6-n1*9.-n2*8.)/(1.1+1.7*core),2.))+1.1*smoothstep(.05,.45,rough(d*23.+6.,5))*exp(-abs(y)/6.); m*=max(0.,1.+1.6*n2)*exp(-dust*2.2);
    c=mix(vec3(.50,.66,1.),vec3(1.,.75,.48),clamp(core*.7+dust*.35,0.,1.))*(m*.66+.02*exp(-abs(y)/14.)); }
  for(int k=0;k<3*N.w;k++){ float s=k==0?26.:k==1?61.:233., j=k==2?.9:.4; vec3 g=floor(d*s); vec4 r=texelFetch(T,ivec3(g+float(k)*17.)&63,0), u=texelFetch(T,ivec3(g.zxy+41.)&63,0); float x=length(cross(d,normalize(g+.5-.5*j+j*r.xyw)))/px, b=pow(u.x,k==0?11.:24.);
    c+=mix(vec3(1.,.80,.60),vec3(.78,.88,1.),u.y)*(exp(-x*x*(3.2-2.1*b))*(.07+.5*m*float(k)+2.6*b)+.035*b*b*exp(-x*.5))*step(k==0?.45:.70-.35*m*float(k),u.w); }
  return c; }
vec3 heaven(vec3 d,float px){ float y=max(d.y,0.), s=max(dot(d,SD),0.); vec3 c=dome(1.-pow(1.-y,3.2)), glow=SC*(.016*pow(s,4.)+.05*pow(s,18.)+.14*pow(s,90.)); c+=glow*smoothstep(-.12,.05,SD.y+.1);
  if(G.x>0.) c+=space(d,px)*G.x*smoothstep(-.01,.14,d.y);
  if(G.y>0.){ vec2 u=d.xz/(y+.09); float k=rough(vec3(u.x*.55,3.,u.y*1.25),6), t=smoothstep(.40-.55*G.y,.85-.55*G.y,k+.14*noise(u*.35)+.1)*smoothstep(.0,.16,y); vec3 lit=dome(.14)*.9+SC*(.018+.20*pow(s,4.))*smoothstep(.55,.0,k); c=mix(c,lit,t*.85); }
  if(M.z>0.){ vec3 f=vec3(sin(radians(K.y)),0,cos(radians(K.y))); float a=length(d/max(dot(d,f),.01)-SD/dot(SD,f)), e=tan(radians(M.z*.5)); c+=normalize(SC+1e-4)*3.2*smoothstep(e+px,e,a); }
  return c; }
void main(){
  vec2 v=vec2(gl_FragCoord.x-.5*R.x,gl_FragCoord.y-K.w*R.y)/(.5*R.x)*K.z; float a=radians(K.y), px=2.*K.z/R.x*G.w; vec3 p0=ro, d=normalize(vec3(v.x*cos(a)+sin(a),v.y,cos(a)-v.x*sin(a))), sum=vec3(0), left=vec3(1); float solid=1.;
  for(int pass=0;pass<J.y;pass++){                                                                         // the second turn is the mirror image in the water
    float sea=d.y<0.&&F.w>-1e3?(F.w-p0.y)/d.y:1e9, end=min(sea,F.z), t=.2; for(int i=0;i<N.x;i++){ float s=map(p0+d*t); if(s<.0005*t+.001) break; t+=s; if(t>end) break; }
    bool hit=t<=end, wet=!hit&&sea<=F.z; t=min(t,end); vec3 p=p0+d*t, c=vec3(0), n=vec3(0,1,0); float f=0.;
    if(hit){ float shine=E; vec3 own=C; float e=.0012*t+.004; float open=1.; n=vec3(0);
      for(int i=0;i<N.y;i++){ if(i==4) n=normalize(n); float r=.12*float((i-3)*(i-3)); vec3 g=vec3(i&1,i>>1&1,(i^i>>1)&1)*2.-1.; float x=map(p+(i<4?g*e:n*r)); if(i<4) n+=g*x; else open-=max(0.,r-x)/r*.42/float(i-3); }
      if(shine<0.) own=tint(p,n); open=clamp(open,.08,1.);
      c=(dome(.4+.4*n.y)*(.62+.38*n.y)+AIR*.12)*M.w*open;
      for(int i=0;i<J.x;i++){ vec3 l=i==0?SD:P[i-1]-p; float far=i==0?260.:length(l); if(i>0) l/=far; float f=dot(n,l), s=1.; vec3 q=i==0?SC:LC[i-1].rgb*LC[i-1].w/(1.+far*far*.55); if(f<=0.||q.x+q.y+q.z<.0004) continue;
        float r=.03+.004*t; for(int m=0;m<N.x/4;m++){ float x=map(p+n*e*2.+l*r); if(E<=0.) s=min(s,11.*x/r); r+=clamp(x,.03+.002*t,9.)*(.65+.35*texelFetch(T,ivec3(gl_FragCoord.xy,m*5+i)&63,0).x); if(s<.01||r>far*.88-.2) break; } c+=q*f*clamp(s,0.,1.); }
      c*=own; if(shine>0.) c+=own*shine; }
    else if(wet){ float z=1./(1.+t*.004); n=normalize(vec3(noise(vec3(p.xz*vec2(.55,1.3),1.))+.7*noise(vec3(p.xz*vec2(1.7,3.9),7.)),0,noise(vec3(p.xz*vec2(.6,1.5),21.))+.7*noise(vec3(p.xz*vec2(1.9,4.3),30.)))*M.x*.085*z+vec3(0,1,0)); f=.03+.97*pow(1.-max(dot(-d,n),0.),5.); c=dome(1.)*.12*(1.-f); }
    else c=heaven(d,px);
    float gone=0.; if(hit||wet){ float s=pow(max(dot(d,SD),0.),6.), y=d.y/M.y, low=F.y*exp(-(p0.y-max(F.w,0.))/M.y)*(abs(y*t)<1e-3?t:(1.-exp(-clamp(y*t,-30.,30.)))/y)*(1.+.55*noise(p*vec3(.018,.05,.018))); gone=1.-exp(-t*.693/F.x-max(low,0.)); vec3 fog=AIR+SC*.10*s; c=mix(c,fog,gone); }
    for(int i=1;i<J.x;i++){ vec3 l=P[i-1]-p0; float s=dot(l,d); if(s>0.&&s<t+.6){ float r=length(l-d*s); c+=LC[i-1].rgb*LC[i-1].w*(.0035/(r*r+.012+s*s*2e-6)+.004*exp(-r*.8))*exp(-s*.5/F.x); } }
    if(wet&&pass==0){ sum+=left*c; left*=f*(1.-gone); p0=p+vec3(0,.02,0); d=reflect(d,n); d.y=abs(d.y)+.002; d=normalize(d); continue; }
    if(pass==0&&!hit&&G.z>0.&&d.y>0.) solid=0.; sum+=left*c; break; }
  vec3 c=pow(1.-exp(-sum),vec3(1./2.2))+(texelFetch(T,ivec3(gl_FragCoord.xy,7)&63,0).x-.5)/170.; o=vec4(c,solid);
}`;
  const prog = gl.createProgram();
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { const [, k, n, why] = gl.getShaderInfoLog(s).match(/(\d+):(\d+): (.*)/) || [, 0, 0, gl.getShaderInfoLog(s)], [name, text] = own[k - 1] || ['code', ''];
      throw new Error(`scene.js: ${why.trim()}. Line ${n} of ${name}: ${(text.split('\n')[n - 1] || 'its end, is a ; missing?').trim()}. Is every name right, and has every number a point (2. not 2)?`); } }
  gl.linkProgram(prog); if (gl.isContextLost()) return null; if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('scene.js: ' + gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  let seed = 20261222; const S = 64, one = new Uint8Array(S ** 3).map(() => (seed = Math.imul(seed ^ (seed >>> 15), 48271 * 5 + 2) + 77003 | 0) >>> 21 & 255), four = new Uint8Array(S ** 3 * 4), at = (x, y, z) => one[(x & 63) + S * ((y & 63) + S * (z & 63))];
  for (let z = 0, i = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { four[i++] = at(x, y, z); four[i++] = at(x + 1, y, z); four[i++] = at(x, y + 1, z); four[i++] = at(x + 1, y + 1, z); }
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, S, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, four); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const set = (name, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(prog, name), ...v), up = sun[1] * rad, right = (sun[0] + turn) * rad;
  set('R', W, H); set('K', eye, turn, Math.tan(wide / 2 * rad), horizon); set('SD', Math.sin(right) * Math.cos(up), Math.sin(up), Math.cos(right) * Math.cos(up)); set('SC', ...hex(sunColor).map(v => v * power)); set('TOP', ...hex(sky[0]).map(v => v ** (1 / 2.2))); set('LOW', ...hex(sky[1]).map(v => v ** (1 / 2.2))); set('AIR', ...seen(air));
  set('F', haze, mist[0] / 100, far, water ?? -1e4); set('G', stars, clouds, clear ? 1 : 0, fine); set('M', waves, mist[1], disc, shade); set('B', ...(band || [0, 999])); lamps.slice(0, 6).forEach(([x, y, z, c, p], i) => { set(`LP[${i}]`, x, y, z, 0); set(`LC[${i}]`, ...hex(c), p); });
  // Loop lengths come from outside, so the compiler cannot unroll them: seconds instead of a minute
  gl.uniform4i(gl.getUniformLocation(prog, 'N'), 260, 9, 0, 1); gl.uniform2i(gl.getUniformLocation(prog, 'J'), Math.min(lamps.length, 6) + 1, water === null ? 1 : 2);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); const px = new Uint8Array(4), strip = (y, tall) => { gl.scissor(0, y, W, tall); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  strip(0, 1); const t1 = performance.now(), tall = Math.max(8, Math.round(48000 / W)); for (let y = 0; y < H; y += tall) strip(y, tall);                      // thin strips: no single step is long enough to be cut off
  const out = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = out.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(glass, 0, 0, w, h);
  out.times = { ready: Math.round(t1 - t0), draw: Math.round(performance.now() - t1) }; gl.getExtension('WEBGL_lose_context')?.loseContext(); return out;
}
