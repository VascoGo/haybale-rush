#ifdef GL_ES
precision highp float;
#endif

uniform float timeFactor;

void main() {
    float pulse = 0.6 + 0.4 * sin(timeFactor * 4.0);
    gl_FragColor = vec4(pulse, 0.1, 0.1, 1.0);
}