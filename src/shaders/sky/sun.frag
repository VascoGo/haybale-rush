#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
uniform float timeFactor;

void main() {
    float speed = 0.003;
    float sunU = mod(timeFactor * speed, 1.0);
    float sunV = 0.25;

    vec2 sunCenter = vec2(sunU, sunV);

    float du = abs(vTextureCoord.x - sunCenter.x);
    du = min(du, 1.0 - du);
    float aspectCorrection = 2.5;
    du = du * aspectCorrection;
    float dv = (vTextureCoord.y - sunCenter.y);
    float dist = sqrt(du * du + dv * dv);

    float radius = 0.012;
    float edgeSoftness = 0.005;
    float disc = 1.0 - smoothstep(radius - edgeSoftness, radius + edgeSoftness, dist);

    float coreRadius = 0.005;
    float core = 1.0 - smoothstep(0.0, coreRadius, dist);

    float haloRadius = 0.03;
    float halo = (1.0 - smoothstep(radius, haloRadius, dist)) * 0.3;

    vec3 coreColor = vec3(1.0, 1.0, 0.9);
    vec3 discColor = vec3(1.0, 0.85, 0.2);
    vec3 haloColor = vec3(1.0, 0.5, 0.05);

    vec3 color = haloColor * halo + discColor * disc + coreColor * core;
    float alpha = clamp(disc + halo, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
}