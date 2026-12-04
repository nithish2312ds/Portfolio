import * as THREE from "three";

export const ROAD_WIDTH = 17; // plane width (m) – paint lines sit well inside
export const ROAD_AHEAD = 650;
export const ROAD_BEHIND = 110;
export const LAMP_X = 8.6;
export const RAIL_X = 7.3;

export const roadVertex = /* glsl */ `
  varying vec3 vWorldPos;
  #include <fog_pars_vertex>
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vec4 mvPosition = viewMatrix * worldPos;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

export const roadFragment = /* glsl */ `
  uniform float uDistance;
  uniform float uBikeX;
  uniform float uLampSpacing;
  uniform float uLampOffset;
  uniform float uLampX;
  uniform float uFinale;
  uniform float uHeadlight;
  varying vec3 vWorldPos;
  #include <fog_pars_fragment>

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // anti-aliased band: 1 inside |v| < halfWidth
  float band(float v, float halfWidth) {
    float aa = fwidth(v) * 0.9 + 0.004;
    return 1.0 - smoothstep(halfWidth - aa, halfWidth + aa, abs(v));
  }

  void main() {
    float along = uDistance - vWorldPos.z;      // metres along the road (ahead = larger)
    float x = vWorldPos.x;

    // --- asphalt --------------------------------------------------------
    float grain = hash(floor(vec2(x * 9.0, along * 9.0)));
    float coarse = hash(floor(vec2(x * 0.35, along * 0.35) + 0.5));
    vec3 asphalt = vec3(0.16, 0.17, 0.19) * (0.8 + 0.28 * grain) * (0.96 + 0.08 * coarse);
    // shoulder & verge tones
    float shoulder = smoothstep(5.95, 6.15, abs(x));
    asphalt = mix(asphalt, vec3(0.11, 0.115, 0.125), shoulder * 0.6);
    float verge = smoothstep(7.2, 7.5, abs(x));
    asphalt = mix(asphalt, vec3(0.05, 0.055, 0.06) * (0.8 + 0.4 * grain), verge);

    // --- paint ----------------------------------------------------------
    float edge = band(abs(x) - 5.7, 0.07) * (1.0 - verge);
    float dashCycle = mod(along, 12.0);
    float dash = step(dashCycle, 3.0) * band(x, 0.07);
    float paint = clamp(edge + dash, 0.0, 1.0) * (1.0 - 0.35 * uFinale);
    vec3 paintCol = vec3(0.85, 0.87, 0.9);

    // --- reflectors (red cat-eyes) ----------------------------
    float refCycle = mod(along + 4.0, 24.0);
    float reflector = band(abs(x) - 5.95, 0.09) * band(refCycle - 12.0, 0.11);

    // --- lighting -------------------------------------------------------
    float ambient = 0.42 + 0.12 * uFinale;
    // streetlight pools on both sides
    float lampAlong = mod(along + uLampOffset, uLampSpacing) - uLampSpacing * 0.5;
    float dl = lampAlong / 7.5;
    float dxR = (x - (uLampX - 3.2)) / 7.0;
    float dxL = (x + (uLampX - 3.2)) / 7.0;
    float pool = exp(-(dl * dl + dxR * dxR)) + exp(-(dl * dl + dxL * dxL));
    vec3 lampCol = vec3(1.0, 0.93, 0.82);

    // headlight cone ahead of the bike
    float dz = along - uDistance;
    float lateral = x - uBikeX;
    float cone = 0.7 + dz * 0.24;
    float head = exp(-pow(lateral / cone, 2.0)) * smoothstep(0.6, 5.0, dz) * exp(-dz / 24.0) * 1.1 * uHeadlight;
    vec3 headCol = vec3(0.82, 0.9, 1.0);

    // contact shadow under the bike
    float sx = lateral / 0.42;
    float sz = dz / 1.05;
    float shadow = 1.0 - 0.75 * exp(-(sx * sx + sz * sz) * 1.6);

    vec3 light = vec3(ambient) + pool * 1.5 * (1.0 - 0.5 * uFinale) * lampCol + head * 0.8 * headCol;
    light *= shadow;

    vec3 col = mix(asphalt, paintCol, paint) * light;
    col += reflector * vec3(1.0, 0.16, 0.22) * 2.4;

    // slight warm-grey sheen on the road toward the horizon (wet look)
    float sheen = smoothstep(60.0, 260.0, dz) * 0.05;
    col += sheen * vec3(0.6, 0.2, 0.24);

    gl_FragColor = vec4(col, 1.0);
    #include <fog_fragment>
  }
`;

export function createRoadMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: roadVertex,
    fragmentShader: roadFragment,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uDistance: { value: 0 },
        uBikeX: { value: 0 },
        uLampSpacing: { value: 42 },
        uLampOffset: { value: 10 },
        uLampX: { value: LAMP_X },
        uFinale: { value: 0 },
        uHeadlight: { value: 1 },
      },
    ]),
  });
}
