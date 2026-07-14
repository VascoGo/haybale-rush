attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uHeightScale;
uniform sampler2D uNoiseMap;

varying vec2 vTextureCoord;
varying float vElevation;

void main() {
    float elevation = 0.0;

    elevation += sin(aVertexPosition.x * 18.0) * cos(aVertexPosition.y * 15.0) * 0.15;
    elevation += sin(aVertexPosition.x * 40.0) * cos(aVertexPosition.y * 35.0) * 0.07;
    elevation += sin(aVertexPosition.x * 90.0) * cos(aVertexPosition.y * 80.0) * 0.03;
    elevation += sin((aVertexPosition.x + aVertexPosition.y) * 25.0) * 0.05;
    elevation += cos((aVertexPosition.x * 70.0) - (aVertexPosition.y * 50.0)) * 0.02;

    float noiseMask = texture2D(uNoiseMap, aTextureCoord).r;

    float pathBlend = smoothstep(0.15, 0.25, noiseMask);
    elevation *= pathBlend;

    vec3 displacedPosition = aVertexPosition;
    displacedPosition.z += elevation * uHeightScale;

    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);
    vTextureCoord = aTextureCoord;
    vElevation = elevation;
}