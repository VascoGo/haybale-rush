attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform vec2 uScale;
uniform vec2 uOffset;

varying vec2 vTextureCoord;

void main() {
    gl_Position = vec4(aVertexPosition.xy * uScale + uOffset, 0.0, 1.0);
    vTextureCoord = aTextureCoord;
}