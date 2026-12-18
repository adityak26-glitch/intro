// A small, dependency free 3D illustration. The image remains as a fallback.
(() => {
  const art = document.querySelector(".hero-art");
  const canvas = document.querySelector("#knot-canvas");
  const toggle = document.querySelector(".motion-toggle");
  if (!art || !canvas || !toggle) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  let gl, program, position, normal, angle, aspect, count;
  let frame = 0, last = 0, time = 0;

  function updateControl() {
    art.classList.toggle("motion-paused", paused);
    toggle.textContent = paused ? "Play motion" : "Pause motion";
    toggle.hidden = false;
  }
  function unit(v) {
    const n = Math.hypot(...v) || 1;
    return v.map(x => x / n);
  }
  function cross(a, b) {
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  }
  function curve(t) {
    const r = 1.65 + .62 * Math.cos(3*t);
    return [r*Math.cos(2*t), r*Math.sin(2*t), .72*Math.sin(3*t)];
  }
  function mesh() {
    const vertices = [], normals = [], indices = [];
    const rows = 260, sides = 40;
    for (let i = 0; i < rows; i++) {
      const t = i * 2 * Math.PI / rows;
      const c = curve(t), before = curve(t-.001), after = curve(t+.001);
      const tangent = unit(after.map((x, k) => x-before[k]));
      const n = unit(cross(tangent, [0, 0, 1]));
      const b = unit(cross(tangent, n));
      for (let j = 0; j < sides; j++) {
        const a = j * 2 * Math.PI / sides;
        const dir = n.map((x, k) => x*Math.cos(a)+b[k]*Math.sin(a));
        const radius = .36 + .045 * Math.cos(3*t+2*a);
        vertices.push(...c.map((x, k) => x+radius*dir[k]));
        normals.push(...dir);
        const p = i*sides+j, q = ((i+1)%rows)*sides+j;
        const r = ((i+1)%rows)*sides+(j+1)%sides, s = i*sides+(j+1)%sides;
        indices.push(p,q,r,p,r,s);
      }
    }
    return { vertices: new Float32Array(vertices), normals: new Float32Array(normals), indices: new Uint16Array(indices) };
  }
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("Illustration shader unavailable");
    return s;
  }
  function init() {
    gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return false;
    const vertex = shader(gl.VERTEX_SHADER, `
      attribute vec3 aPosition;
      attribute vec3 aNormal;
      uniform float uTime;
      uniform vec2 uScale;
      varying vec3 vNormal;
      varying vec3 vPosition;
      mat3 rx(float a) { float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
      mat3 ry(float a) { float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
      mat3 rz(float a) { float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
      void main() {
        mat3 rotation = rz(-.38 + .12*sin(uTime*.43)) * ry(.45+uTime*.12) * rx(.65+.18*sin(uTime*.31));
        vec3 p = rotation*aPosition;
        vNormal = rotation*aNormal;
        vPosition = p;
        gl_Position = vec4(p.xy*uScale, -p.z*.14, 1.-p.z*.045);
      }`);
    const fragment = shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vec3 n=normalize(vNormal);
        vec3 light=normalize(vec3(-.45,.75,1.));
        vec3 light2=normalize(vec3(.8,-.3,.6));
        float d=max(dot(n,light),0.);
        float rim=pow(1.-max(n.z,0.),2.);
        float spec=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),30.);
        float spec2=pow(max(dot(n,normalize(light2+vec3(0.,0.,1.))),0.),22.);
        float band=.5+.5*sin(12.*n.x+7.*n.y+3.*n.z);
        vec3 col=mix(vec3(.31,.23,.57),vec3(.73,.65,.98),.27+.68*d);
        col += .045*band + rim*vec3(.10,.11,.15);
        col += spec*vec3(.38,.38,.34) + spec2*vec3(.18,.17,.23);
        gl_FragColor=vec4(min(col,vec3(1.)),1.);
      }`);
    program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const data = mesh();
    function attribute(name, values) {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
    }
    attribute("aPosition", data.vertices);
    attribute("aNormal", data.normals);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
    count = data.indices.length;
    angle = gl.getUniformLocation(program, "uTime");
    aspect = gl.getUniformLocation(program, "uScale");
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    art.classList.add("is-3d");
    return true;
  }
  function draw() {
    if (!gl || !art.classList.contains("is-3d")) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * ratio), h = Math.round(rect.height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(angle, time);
    const scale = .34;
    gl.uniform2f(aspect, scale*Math.min(1,h/w), scale*Math.min(1,w/h));
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  function tick(now) {
    frame = 0;
    if (last && !paused && !document.hidden) time += Math.min((now-last)/1000, .05);
    last = now;
    draw();
    if (!paused && !document.hidden && art.classList.contains("is-3d")) frame = requestAnimationFrame(tick);
  }
  function start() {
    if (!frame && !paused && !document.hidden && art.classList.contains("is-3d")) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  try { init(); } catch { art.classList.remove("is-3d"); }
  updateControl();
  draw();
  start();
  toggle.addEventListener("click", () => {
    paused = !paused;
    art.classList.toggle("motion-opt-in", !paused);
    updateControl();
    if (paused) stop();
    else start();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  reduced.addEventListener("change", event => {
    paused = event.matches;
    art.classList.remove("motion-opt-in");
    updateControl();
    stop();
    draw();
    start();
  });
  canvas.addEventListener("webglcontextlost", () => {
    stop();
    art.classList.remove("is-3d");
  });
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(art);
  else window.addEventListener("resize", draw);
})();
