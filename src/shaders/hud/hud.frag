#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform float uFill;

void main() {
    vec4 color = texture2D(uSampler, vTextureCoord);
    
    if (color.a < 0.1) {
        discard;
    }
    
    if (vTextureCoord.x > uFill) {
        color.rgb = vec3(0.0);
    }
    
    gl_FragColor = color;
}