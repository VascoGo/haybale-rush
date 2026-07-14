#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform float timeFactor;
uniform float speed;

void main() {
    vec2 offset = vec2(timeFactor * speed, 0.0);
    float tilingFactor = 1.0;
    vec4 color = texture2D(uSampler, (vTextureCoord * tilingFactor) + offset);

    gl_FragColor = color;
}