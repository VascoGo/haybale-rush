#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

uniform float uPartType;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(hash(i + vec2(0,0)), hash(i + vec2(1,0)), u.x),
        mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x),
        u.y
    );
}

vec3 woodColor(vec2 uv, vec3 baseColor, vec3 grainColor) {
    float grain = noise(vec2(uv.x * 0.5, uv.y * 8.0));
    grain += noise(vec2(uv.x * 1.0, uv.y * 16.0)) * 0.5;
    float plank = abs(sin(uv.x * 6.28318 * 3.0)) * 0.04;
    return mix(baseColor, grainColor, clamp(grain * 0.6 + plank, 0.0, 1.0));
}

vec3 roofColor(vec2 uv) {
    vec3 shingleDark = vec3(0.25, 0.08, 0.05);
    vec3 shingleLight = vec3(0.38, 0.14, 0.08);
    float row = floor(uv.y * 12.0);
    float offset = mod(row, 2.0) * 0.5;
    float col = floor((uv.x + offset) * 10.0);
    float n = noise(vec2(col, row) * 0.3);
    float edge = smoothstep(0.85, 1.0, fract((uv.x + offset) * 10.0));
    edge += smoothstep(0.85, 1.0, fract(uv.y * 12.0));
    return mix(mix(shingleDark, shingleLight, n), vec3(0.1, 0.04, 0.02), edge);
}

vec3 doorColor(vec2 uv) {
    vec3 darkWood = vec3(0.22, 0.12, 0.05);
    vec3 lightWood = vec3(0.35, 0.2, 0.08);
    float plank = step(0.5, mod(uv.x * 4.0, 1.0));
    float grain = noise(vec2(uv.x * 4.0, uv.y * 10.0)) * 0.3;
    float centerX = abs(uv.x - 0.5);
    float splitLine = smoothstep(0.02, 0.0, centerX);
    return mix(darkWood, lightWood, clamp(grain + plank * 0.2, 0.0, 1.0)) 
           + vec3(splitLine * 0.08);
}

vec3 windowColor(vec2 uv) {
    vec3 frameColor = vec3(0.55, 0.45, 0.25);
    vec3 glassColor = vec3(0.4, 0.6, 0.75);
    float frameX = step(uv.x, 0.12) + step(0.88, uv.x);
    float frameY = step(uv.y, 0.12) + step(0.88, uv.y);
    float crossX = smoothstep(0.02, 0.0, abs(uv.x - 0.5));
    float crossY = smoothstep(0.02, 0.0, abs(uv.y - 0.5));
    float isFrame = clamp(frameX + frameY + crossX + crossY, 0.0, 1.0);
    float glassFresnel = 0.3 + 0.4 * pow(1.0 - abs(dot(normalize(vNormal), vec3(0,0,1))), 2.0);
    return mix(glassColor * glassFresnel, frameColor, isFrame);
}

vec3 siloColor(vec2 uv) {
    vec3 base = vec3(0.72, 0.68, 0.58);
    vec3 dark = vec3(0.52, 0.48, 0.38);
    float band = smoothstep(0.02, 0.0, mod(uv.y * 8.0, 1.0) - 0.94);
    float n = noise(uv * vec2(3.0, 6.0)) * 0.08;
    return mix(base, dark, band) + n;
}

void main() {
    vec2 uv = vTextureCoord;
    vec3 color;

    if (uPartType < 0.5) {
        vec3 barnRed = vec3(0.6, 0.1, 0.08);
        vec3 barnDark = vec3(0.42, 0.07, 0.05);
        color = woodColor(uv, barnRed, barnDark);
    } else if (uPartType < 1.5) {
        color = roofColor(uv);
    } else if (uPartType < 2.5) {
        color = doorColor(uv);
    } else if (uPartType < 3.5) {
        color = windowColor(uv);
    } else {
        color = siloColor(uv);
    }

    float lighting = 0.6 + 0.4 * abs(dot(normalize(vNormal), normalize(vec3(1.0, 2.0, 1.0))));
    color *= lighting;
    gl_FragColor = vec4(color, 1.0);
}