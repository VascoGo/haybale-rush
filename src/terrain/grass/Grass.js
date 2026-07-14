import { CGFobject, CGFappearance, CGFshader } from '../../../lib/CGF.js';

/**
 * Grass
 * @constructor
 * @param scene    - Reference to MyScene object
 * @param segments - Number of quad segments along the blade height (default 3)
 * @param height   - Total height of the blade (default 1.0)
 * @param baseWidth- Width at the base (default 0.12)
 * @param taper    - How much the blade narrows toward the tip, 0..1 (default 0.85)
 * @param bend     - Horizontal curvature at the tip (default 0.35)
 */
export class Grass extends CGFobject {
    constructor(scene, segments = 3, height = 1.0, baseWidth = 0.12, taper = 0.85, bend = 0.35) {
        super(scene);
        this.segments  = segments;
        this.height    = height;
        this.baseWidth = baseWidth;
        this.taper     = taper;
        this.bend      = bend;

        this.shader = new CGFshader(scene.gl, 'shaders/grass/grass.vert', 'shaders/grass/grass.frag');
        this.shader.setUniformsValues({
            uWindStrength: 0.15,
            uWindFreq:     2.0,
            uWindDir:      [1.0, 0.3],
            uTime:         0.0,
        });
        
        this.material = new CGFappearance(scene);

        this.initBuffers();
    }

    update(time) {
        this.shader.setUniformsValues({ uTime: time });
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        for (let i = 0; i <= this.segments; i++) {
            const t = i / this.segments;
            const w = this.baseWidth * (1 - this.taper * t);
            const offsetX = this.bend * t * t;
            const y = this.height * t;

            this.vertices.push(-w + offsetX, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0, 1 - t);

            this.vertices.push(w + offsetX, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(1, 1 - t);
        }

        for (let i = 0; i < this.segments; i++) {
            const bl = i * 2;
            const br = i * 2 + 1;
            const tl = (i + 1) * 2;
            const tr = (i + 1) * 2 + 1;

            this.indices.push(bl, br, tl);
            this.indices.push(br, tr, tl);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        this.material.apply();
        super.display();
    }
}