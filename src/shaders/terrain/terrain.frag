#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vElevation;

uniform sampler2D uTerrainTexture; 
uniform sampler2D uTerrainTexture2; 
uniform sampler2D uTrailTexture;

uniform sampler2D uNoiseMap;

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

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.0;
        a *= 0.5;
    }
    return v;
}

void main() {
    vec2 uv = vTextureCoord;

    float n2 = fbm(uv * 20.0 + vec2(3.7, 1.5));

    float noiseMapValue = texture2D(uNoiseMap, uv).r;
    
    float blendFactor = smoothstep(0.1, 0.7, noiseMapValue);

    vec3 tex1 = texture2D(uTerrainTexture, uv * 8.0).rgb;
    tex1 *= vec3(0.5, 0.6, 0.5);
    vec3 tex2 = texture2D(uTerrainTexture2, uv * 8.0).rgb;
    vec3 baseColor = mix(tex2, tex1, blendFactor);

    float microDetail = fbm(uv * 40.0) * 0.04;
    baseColor += microDetail;

    gl_FragColor = vec4(baseColor, 1.0);
}