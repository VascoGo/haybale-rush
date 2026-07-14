import {CGFobject} from '../../lib/CGF.js';

export class Sphere extends CGFobject {
    constructor(scene, complexity, radius = 20) {
        super(scene);

        this.radius = radius;

        this.complexity = complexity;

        this.initBuffers();
    }

    initBuffers() {
        const n = this.complexity;
        
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const stacks = this.complexity;
        const slices = this.complexity;

        for (let i = 0; i <= stacks; i++) {
            const phi = (Math.PI / 2) * i / stacks;

            for (let j = 0; j <= slices; j++) {
                const alpha = (2 * Math.PI * j) / slices;

                const x = Math.sin(phi) * Math.cos(alpha);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(alpha);

                this.vertices.push(this.radius * x, this.radius * y, this.radius * z);

                this.normals.push(x, y, z);

                this.texCoords.push(j / slices, i / stacks);
            }
        }

        for (let i = 0; i < stacks; i++) {
            for (let j = 0; j < slices; j++) {
                const first = i * (slices + 1) + j;
                const second = first + slices + 1;

                this.indices.push(first, first + 1, second);
                this.indices.push(second, first + 1, second + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        
        this.initGLBuffers();
    }
}