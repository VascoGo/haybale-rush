#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform float uTime;
uniform float uWindStrength;
uniform float uWindFreq;
uniform vec2  uWindDir;

varying vec2 vTextureCoord;
varying vec3 vNormal;

void main() {
    vec3 pos = aVertexPosition;

    float heightFactor = 1.0 - aTextureCoord.y; 
    
    float spatialOffset = pos.x * 0.2 + pos.z * 0.2;
    float wave = sin((uTime * uWindFreq) + spatialOffset) * uWindStrength;
    
    float bend = wave * (heightFactor * heightFactor * heightFactor);
    
    pos.x += uWindDir.x * bend;
    pos.z += uWindDir.y * bend;

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
    vTextureCoord = aTextureCoord;
    vNormal = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);
}