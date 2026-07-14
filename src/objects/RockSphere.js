import {CGFobject} from '../../lib/CGF.js';

export class RockSphere extends CGFobject {
    constructor(scene, complexity) {
        super(scene);
        this.complexity = Math.max(4, Math.min(40, complexity));
        this.initBuffers();
    }

    initBuffers() { 
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const stacks = this.complexity;
        const slices = this.complexity;

        for (let i = 0; i <= stacks; i++) {
            const phi = Math.PI * i / stacks; 

            for (let j = 0; j <= slices; j++) {
                const alpha = (2 * Math.PI * j) / slices;

                const x = Math.sin(phi) * Math.cos(alpha);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(alpha);

                this.vertices.push(x, y, z);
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

    deform(amount = 0.08) {
        for (let i = 0; i < this.vertices.length; i += 3) {
            const f = 1 + (Math.random() - 0.5) * amount;
            this.vertices[i]     *= f;
            this.vertices[i + 1] *= f;
            this.vertices[i + 2] *= f;
        }

        this.normals = [];
        for (let i = 0; i < this.vertices.length; i += 3) {
            const x = this.vertices[i];
            const y = this.vertices[i + 1];
            const z = this.vertices[i + 2];
            const len = Math.sqrt(x*x + y*y + z*z);
            this.normals.push(x/len, y/len, z/len);
        }

        this.initGLBuffers();
    }
}