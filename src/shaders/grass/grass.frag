#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;

void main() {
    float t = 1.0 - vTextureCoord.y; 
    float side = vTextureCoord.x;    

    vec3 base = vec3(0.18, 0.38, 0.07);
    vec3 tip  = vec3(0.25, 0.50, 0.10);
    vec3 col  = mix(base, tip, t);

    float edge = 1.0 - abs(side - 0.5) * 2.0; 
    col *= 0.7 + 0.4 * edge;

    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.3));
    float diff = max(dot(vNormal, lightDir), 0.0);
    col *= 0.6 + 0.5 * diff;

    gl_FragColor = vec4(col, 1.0);
}