#ifdef GL_ES
precision highp float;
#endif

uniform float uAlpha;

void main() {
    gl_FragColor = vec4(0.4, 0.0, 0.0, uAlpha); 
}