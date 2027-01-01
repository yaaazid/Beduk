/* Langit hidup: warna, awan, bintang, matahari, dan fase bulan mengikuti jam yang sedang ditampilkan. */
const Langit = (() => {
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 R;uniform float T,alt,sore,fase;uniform vec2 S,B;uniform float lebar;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 q=vec2(uv.x*as,uv.y);
  float y=clamp((uv.y-.30)/.70,0.,1.);
  float siang=smoothstep(-2.,24.,alt),fajar=smoothstep(-17.,-3.,alt)*(1.-smoothstep(3.,22.,alt)),malam=1.-smoothstep(-15.,-4.,alt);
  vec3 atas=mix(vec3(.018,.032,.085),vec3(.075,.095,.24),smoothstep(-17.,-5.,alt));atas=mix(atas,vec3(.13,.36,.70),siang);
  vec3 bawah=mix(vec3(.045,.075,.155),vec3(.34,.24,.36),smoothstep(-17.,-6.,alt));bawah=mix(bawah,vec3(.68,.83,.92),siang);
  vec3 c=mix(bawah,atas,pow(y,mix(.62,.72,siang)));
  vec3 hw=mix(vec3(1.,.62,.46),vec3(1.,.47,.20),sore);
  float dk=exp(-pow(abs(q.x-S.x*as)/(.95),2.)*.8);
  c=mix(c,hw,fajar*exp(-y*2.7)*(.50+.50*dk));
  c=mix(c,mix(vec3(.62,.36,.55),vec3(.60,.25,.42),sore),fajar*exp(-pow((y-.42)*3.1,2.))*.36);
  // bintang
  if(malam>.01){vec2 g=q*R.y/lebar*52.;vec2 i=floor(g);float r=h(i);vec2 o=vec2(h(i+3.1),h(i+7.7))-.5;float d=length(fract(g)-.5-o*.7);
    float k=smoothstep(.905,1.,r);c+=vec3(.82,.90,1.)*k*smoothstep(.13*(.35+k),0.,d)*(.55+.45*sin(T*(1.+r*3.)+r*90.))*malam*smoothstep(.02,.3,y);
    float jl=fb(vec2(q.x*1.3+q.y*1.9,q.y*1.2-q.x*.9)*1.7);c+=vec3(.16,.19,.34)*pow(jl,3.)*malam*.55*y;}
  // matahari
  vec2 sp=vec2(S.x*as,S.y);float ds=length(q-sp),at=smoothstep(-5.,0.,alt);
  vec3 ws=mix(vec3(1.,.52,.24),vec3(1.,.97,.88),smoothstep(0.,22.,alt));
  c+=ws*at*(.20*exp(-ds*5.)+.30*exp(-ds*17.));c=mix(c,mix(ws,vec3(1.),.6),at*smoothstep(.0275,.0245,ds));
  // bulan dengan fase sebenarnya
  vec2 bp=vec2(B.x*as,B.y),d=(q-bp)/.036;float rb=length(d);
  if(rb<14.&&B.y>0.){float z=sqrt(max(0.,1.-rb*rb));float a=fase*6.28318;vec3 L=vec3(sin(a),0.,-cos(a));float tr=smoothstep(-.06,.12,dot(vec3(d.x,d.y,z),L));
    float kawah=.80+.24*fb(d*2.3+4.)-.20*smoothstep(.45,.62,fb(d*1.35+9.));float ada=1.-smoothstep(6.,26.,alt)*.72;float terang=.5-.5*cos(a);
    c+=vec3(.50,.60,.86)*exp(-max(rb-1.,0.)*.62)*.20*terang*ada*(1.-siang);
    vec3 bl=mix(c+vec3(.03,.035,.05)*(1.-siang),vec3(.98,.96,.88)*kawah,tr*ada);c=mix(c,bl,smoothstep(1.02,.97,rb));}
  // awan
  vec2 w=vec2(q.x*1.15,pow(1.-y,1.5)*3.1+q.y*1.2);float a1=fb(w*1.35+vec2(T*.011,0.)),a2=fb(w*2.7+vec2(T*.019,a1*1.7));
  float aw=smoothstep(.50,.80,a1*.68+a2*.40)*smoothstep(.03,.30,y)*(1.-.35*y);
  vec3 wa=mix(vec3(.07,.09,.17),vec3(.98,.98,.97),siang);wa=mix(wa,mix(vec3(.95,.62,.56),vec3(.98,.52,.34),sore),fajar*(.55+.4*dk));wa*=mix(1.,.86+.24*a2,siang);
  c=mix(c,wa,aw*mix(.55,.80,siang));
  c+=(h(gl_FragCoord.xy+fract(T))-.5)/200.;
  gl_FragColor=vec4(c,1.);
}`;
  let gl,
    U,
    cv,
    siap = false,
    hemat = 1,
    jarak = 80,
    akhir = 0,
    alt = null,
    tuju = { alt: 30, sore: 0, fase: 0.5, S: [0.3, 0.7], B: [-1, -1] },
    kini;
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ukur = () => {
    // langit itu lembut, jadi 0,6 juta titik sudah cukup di layar apa pun; kurang dari itu kalau kartu grafisnya lambat
    const s = Math.min(devicePixelRatio, 1.5, Math.sqrt((6e5 * hemat) / (innerWidth * innerHeight))) * (/[?&]tv\b/.test(location.search) ? 0.6 : 1);
    cv.width = Math.round(innerWidth * s);
    cv.height = Math.round(innerHeight * s);
    gl.viewport(0, 0, cv.width, cv.height);
    akhir = 0;
  };
  const gambar = (t) => {
    requestAnimationFrame(gambar);
    if (
      document.hidden ||
      document.documentElement.dataset.tutup == '1' ||
      document.documentElement.dataset.gulir == '1' ||
      // awannya berjalan pelan: 12 gambar per detik sudah halus. Lebih rapat hanya saat jamnya digeser
      t - akhir < (tenang ? 900 : document.documentElement.classList.contains('tv') ? 140 : Math.abs(tuju.alt - kini.alt) > 0.05 ? Math.max(32, jarak / 2.5) : jarak)
    )
      return;
    const dt = Math.min(0.2, (t - akhir) / 1000),
      k = tenang ? 1 : 1 - Math.exp(-dt * 5);
    akhir = t;
    for (const n of ['alt', 'sore', 'fase']) kini[n] += (tuju[n] - kini[n]) * k;
    for (const n of ['S', 'B']) for (const i of [0, 1]) kini[n][i] += (tuju[n][i] - kini[n][i]) * (kini[n][1] < 0 || tuju[n][1] < 0 ? 1 : k);
    gl.uniform2f(U.R, cv.width, cv.height);
    gl.uniform1f(U.T, tenang ? 20 : t / 1000);
    for (const n of ['alt', 'sore', 'fase']) gl.uniform1f(U[n], kini[n]);
    gl.uniform2f(U.S, ...kini.S);
    gl.uniform2f(U.B, ...kini.B);
    gl.uniform1f(U.lebar, cv.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const mulai = (kanvas) => {
    cv = kanvas;
    gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const p = gl.createProgram();
    for (const [j, s] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ]) {
      const x = gl.createShader(j);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) return (console.error(gl.getShaderInfoLog(x)), false);
      gl.attachShader(p, x);
    }
    gl.linkProgram(p);
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(p, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['R', 'T', 'alt', 'sore', 'fase', 'S', 'B', 'lebar'].map((n) => [n, gl.getUniformLocation(p, n)]));
    kini = JSON.parse(JSON.stringify(tuju));
    ukur();
    // berapa lama satu gambar? Kalau lambat, resolusi dan kerapatannya diturunkan supaya gulirannya tetap mulus
    const titik = new Uint8Array(4),
      coba = () => {
        const a = performance.now();
        gl.uniform2f(U.R, cv.width, cv.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, titik);
        return performance.now() - a;
      };
    coba();
    for (let n = 0; n < 3; n++) {
      const t = coba();
      jarak = Math.max(80, t * 30);
      if (t < 9) break;
      hemat *= t > 40 ? 0.15 : 0.45;
      ukur();
    }
    let lw = innerWidth,
      lh = innerHeight;
    addEventListener('resize', () => {
      if (innerWidth == lw && Math.abs(innerHeight - lh) < 120) return; // bilah alamat HP yang naik turun
      ((lw = innerWidth), (lh = innerHeight));
      ukur();
    });
    requestAnimationFrame(gambar);
    return (siap = true);
  };
  const atur = (o) => {
    Object.assign(tuju, o);
    if (alt === null && siap) ((kini = JSON.parse(JSON.stringify(tuju))), (alt = 1));
  };
  return { mulai, atur };
})();
