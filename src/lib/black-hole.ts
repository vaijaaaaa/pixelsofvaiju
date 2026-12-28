/** Draws a black hole over shallow water with WebGL. Light paths are traced once; frames only shade them. */
const WIDTH = 1380;
const HEIGHT = 460;
const SKY = 318;
const TOO_SLOW_MS = 40;

const NOISE = `#version 300 es
precision highp float;
const float R_IN = 2.7, R_OUT = 12.5;
float hash(vec2 p) {
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * 0.52 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.18;
}
`;

// Bends a ray per pixel and keeps where it crossed the disk, up to three times.
const TRACE = `${NOISE}
layout(location = 0) out vec4 hits;
layout(location = 1) out vec4 rest;
vec2 stars(vec3 d) {
  vec2 sky = vec2(atan(d.x, d.z), asin(clamp(d.y, -1.0, 1.0)));
  float light = 0.0;
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 230.0 : 110.0;
    vec2 cell = floor(sky * n) + 500.0;
    if (hash(cell + n) > (k == 0 ? 0.045 : 0.022)) continue;
    vec2 at = 0.3 + 0.4 * vec2(hash(cell + 3.0), hash(cell + 9.0));
    float size = k == 0 ? 0.1 : 0.06, off = length(fract(sky * n) - at) / size;
    light += exp(-off * off) * (k == 0 ? 0.55 : 1.5) * (0.06 + pow(hash(cell + 17.0), 3.0));
  }
  float band = (sky.y - 0.05 - sky.x * 0.35) / 0.16;
  float haze = exp(-band * band) * smoothstep(0.3, 0.8, fbm(vec2(sky.x * 3.0 + sky.y * 2.0 + 4.0, sky.y * 6.0 - sky.x + 9.0)));
  return vec2(light, haze);
}
void main() {
  vec2 s = (gl_FragCoord.xy - vec2(830.0, ${SKY - 158}.0)) / 760.0;
  s = mat2(0.99156, -0.12963, 0.12963, 0.99156) * s;
  vec3 d = normalize(vec3(s, 1.0));
  const float ci = 0.99719, si = 0.07493;
  vec3 p = vec3(0.0, 30.0 * si, -30.0 * ci);
  d = vec3(d.x, d.y * ci - d.z * si, d.y * si + d.z * ci);
  vec3 c = cross(p, d);
  float h2 = dot(c, c);
  vec2 hit[3] = vec2[3](vec2(0), vec2(0), vec2(0));
  int n = 0;
  bool caught = false;
  for (int i = 0; i < 420; i++) {
    float r2 = dot(p, p), r = sqrt(r2);
    if (r < 1.0) { caught = true; break; }
    if (r > 34.0 && dot(p, d) > 0.0) break;
    float dt = clamp((r - 0.9) * 0.06, 0.02, 0.6);
    d += p * (-1.5 * h2 / (r2 * r2 * r)) * dt;
    vec3 q = p + d * dt;
    if ((p.y > 0.0) != (q.y > 0.0) && n < 3) {
      vec2 at = mix(p, q, p.y / (p.y - q.y)).xz;
      float a = length(at);
      if (a > R_IN && a < R_OUT) hit[n++] = at;
    }
    p = q;
  }
  hits = vec4(hit[0], hit[1]);
  rest = vec4(caught ? vec2(0.0, -1.0) : stars(normalize(d)), hit[2]);
}`;

const SKY_FRAME = `${NOISE}
uniform sampler2D hits, rest;
uniform float time;
out vec4 color;
// Inner gas orbits faster. Two copies fade in and out so it never winds up.
float gas(vec2 p, float r) {
  float angle = atan(p.y, p.x) + 5.5 / r, speed = 4.2 * pow(r, -1.5), sum = 0.0;
  for (int i = 0; i < 2; i++) {
    float turn = time / 11.0 + float(i) * 0.5, phase = fract(turn);
    float a = angle + speed * (phase - 0.5) * 11.0;
    vec2 at = vec2(cos(a), sin(a)) * r * 1.15 + 40.0 + mod(floor(turn), 64.0) * 17.0 + float(i) * 31.0;
    sum += (1.0 - abs(2.0 * phase - 1.0)) * fbm(at);
  }
  return smoothstep(0.22, 0.78, sum);
}
void add(vec2 p, inout vec3 sum, inout float clear) {
  float r = length(p);
  if (r < R_IN || clear < 0.01) return;
  float k = (r - R_IN) / (R_OUT - R_IN);
  float rings = noise(vec2(r * 5.5, 3.5)) * 0.55 + noise(vec2(r * 15.0, 9.5)) * 0.3;
  float body = smoothstep(0.0, 0.05, k) * pow(1.0 - k, 1.5), dust = gas(p, r);
  float glow = body * pow(0.22 + rings * 1.05, 1.7) * (0.16 + dust * 1.5) * 2.1;
  float warm = smoothstep(0.0, 0.75, k);
  sum += glow * vec3(1.0, 0.80 - 0.34 * warm, 0.56 - 0.42 * warm) * clear;
  clear *= 1.0 - min(1.0, body * (0.5 + rings) * (0.4 + dust) * 2.2);
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 h = texelFetch(hits, at, 0), s = texelFetch(rest, at, 0);
  vec3 sum = vec3(0);
  float clear = 1.0;
  add(h.xy, sum, clear);
  add(h.zw, sum, clear);
  add(s.zw, sum, clear);
  if (s.y >= 0.0) {
    float twinkle = 0.65 + 0.5 * sin(time * 2.1 + noise(gl_FragCoord.xy / 9.0) * 40.0);
    sum += clear * (s.x * twinkle * vec3(0.95, 0.92, 0.95) + vec3(0.0022, 0.004, 0.0062) + s.y * vec3(0.012, 0.017, 0.023));
  }
  color = vec4(min(sum, 3.0), 1.0);
}`;

const FINAL = `${NOISE}
uniform sampler2D sky;
uniform float time;
out vec4 color;
const vec2 SIZE = vec2(${WIDTH}, ${SKY});
vec3 blur(vec2 at, float lod) {
  vec2 o = 0.5 * exp2(lod) / SIZE;
  vec2 uv = at / SIZE;
  return max(vec3(0), 0.25 * (textureLod(sky, uv + o, lod) + textureLod(sky, uv - o, lod)
    + textureLod(sky, uv + vec2(o.x, -o.y), lod) + textureLod(sky, uv + vec2(-o.x, o.y), lod)).rgb - 0.03);
}
vec3 glow(vec2 at) {
  return blur(at, 2.5) * 0.1 + blur(at, 4.5) * 0.08 + blur(at, 6.0) * 0.09;
}
// Height of the far wall of water, tallest on the left.
float crest(float x) {
  float swell = 0.8 + 0.2 * sin(x / 90.0 - time * 0.16) + 0.06 * sin(time * 0.23);
  return 4.0 + 34.0 * smoothstep(560.0, 40.0, x) * swell + 3.0 * noise(vec2(x / 60.0 - time * 0.05, 1.0))
    + 1.6 * noise(vec2(x / 9.0 - time * 0.3, 5.0)) * smoothstep(700.0, 100.0, x);
}
// Soft is how many pixels the top edge fades over; its reflection has no bright rim.
vec3 wall(vec3 behind, vec2 at, float soft) {
  float d = crest(at.x) - at.y;
  if (d < -0.5 * soft) return behind;
  float ridge = 0.5 + 0.5 * fbm(vec2(at.x / 26.0 - time * 0.08, at.y / 7.0));
  float edge = exp(-max(d, 0.0) / 1.6) * (0.35 + 0.65 * smoothstep(-200.0, 700.0, at.x)) * 0.2 / (soft * soft);
  vec3 wave = vec3(0.020, 0.031, 0.040) * ridge + edge * vec3(1.0, 0.82, 0.66);
  return mix(behind, wave, min(d / soft + 0.5, 1.0));
}
void main() {
  vec2 at = gl_FragCoord.xy - vec2(0, ${HEIGHT - SKY});
  vec3 c;
  if (at.y >= 0.0) c = wall(texelFetch(sky, ivec2(at), 0).rgb + glow(at), at, 1.0);
  else {
    float d = -at.y, z = 900.0 / (d + 5.0), near = d / ${HEIGHT - SKY}.0;
    float u = (at.x - ${WIDTH / 2}.0) * z / 300.0 + 200.0;
    // Ripples near the horizon are smaller than a pixel and would only flicker.
    float calm = smoothstep(1.0, 34.0, d);
    float swell = calm * (fbm(vec2(u * 1.6 + time * 0.10, z * 2.4 + time * 0.45)) - 0.5);
    float fine = calm * (noise(vec2(u * 7.0 - time * 0.5, z * 11.0 + time * 1.3)) - 0.5);
    float push = (swell + fine * 0.55) * (10.0 + d * 0.9);
    vec2 mirror = vec2(at.x + push * 0.22, max(1.0, d * 1.5 + 2.0 - push * 1.7));
    float spread = 1.5 + d * 0.05;
    c = glow(mirror);
    for (int i = -2; i <= 2; i++) c += textureLod(sky, (mirror + vec2(0, float(i) * spread * 1.5)) / SIZE, log2(spread)).rgb * 0.2;
    c = wall(c, mirror, 14.0);
    c = c * (0.62 - near * 0.2) + vec3(0.0075, 0.0125, 0.0165) * max(0.0, 0.6 + swell * 1.4 + fine * 0.5);
  }
  float side = abs(gl_FragCoord.x / ${WIDTH}.0 - 0.5) * 2.0;
  c *= (1.0 - 0.28 * side * side * side) * 1.25;
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)) + (hash(gl_FragCoord.xy) - 0.5) / 128.0, 1.0);
}`;

/** Returns a function that draws one moment, or null where the graphics chip can't keep up. */
export function createBlackHole(canvas: OffscreenCanvas) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (
    !gl ||
    !(
      gl.getExtension("EXT_color_buffer_float") ||
      gl.getExtension("EXT_color_buffer_half_float")
    )
  )
    return null;

  const program = (fragment: string) => {
    const made = gl.createProgram()!;
    const sources: [number, string][] = [
      [
        gl.VERTEX_SHADER,
        `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4.0 - 1.0, 0, 1); }`,
      ],
      [gl.FRAGMENT_SHADER, fragment],
    ];
    for (const [type, source] of sources) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return made;
  };
  const texture = (levels: number, filter: number) => {
    const made = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA16F, WIDTH, SKY);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
  };
  const target = (textures: WebGLTexture[]) => {
    const made = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, made);
    const slots = textures.map((item, i) => {
      const slot = gl.COLOR_ATTACHMENT0 + i;
      gl.framebufferTexture2D(gl.FRAMEBUFFER, slot, gl.TEXTURE_2D, item, 0);
      return slot;
    });
    gl.drawBuffers(slots);
    return made;
  };

  const programs = [TRACE, SKY_FRAME, FINAL].map(program);
  const [trace, skyFrame, final] = programs;
  const hits = texture(1, gl.NEAREST);
  const rest = texture(1, gl.NEAREST);
  const sky = texture(8, gl.LINEAR_MIPMAP_LINEAR);
  const traced = target([hits, rest]);
  const skyTarget = target([sky]);
  if (
    gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE ||
    programs.some((item) => !gl.getProgramParameter(item, gl.LINK_STATUS))
  )
    return null;

  gl.bindFramebuffer(gl.FRAMEBUFFER, traced);
  gl.viewport(0, 0, WIDTH, SKY);
  gl.useProgram(trace);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.useProgram(skyFrame);
  gl.uniform1i(gl.getUniformLocation(skyFrame, "rest"), 1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, rest);
  gl.activeTexture(gl.TEXTURE0);
  const skyTime = gl.getUniformLocation(skyFrame, "time");
  const finalTime = gl.getUniformLocation(final, "time");

  const draw = (seconds: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, skyTarget);
    gl.viewport(0, 0, WIDTH, SKY);
    gl.useProgram(skyFrame);
    gl.uniform1f(skyTime, seconds);
    gl.bindTexture(gl.TEXTURE_2D, hits);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, WIDTH, HEIGHT);
    gl.useProgram(final);
    gl.uniform1f(finalTime, seconds);
    gl.bindTexture(gl.TEXTURE_2D, sky);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Reading a pixel waits for the chip, so this times real frames. The first is warm-up.
  const pixel = new Uint8Array(4);
  let fastest = Infinity;
  for (let i = 0; i < 4; i++) {
    const start = performance.now();
    draw(0);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    if (i) fastest = Math.min(fastest, performance.now() - start);
  }
  return fastest > TOO_SLOW_MS ? null : draw;
}
