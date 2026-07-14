import { CGFobject } from "../../lib/CGF.js";

export class Cone extends CGFobject {
    constructor(scene, slices) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const alpha = (2 * Math.PI) / this.slices;

        for (let i = 0; i <= this.slices; i++) {
            const angle = i * alpha;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.vertices.push(0, 0, 1);

            const nz = Math.sin(Math.atan(1.0)); 
            this.normals.push(x, y, nz);
            this.normals.push(x, y, nz);

            this.texCoords.push(i / this.slices, 1);
            this.texCoords.push(i / this.slices, 0);
        }

        for (let i = 0; i < this.slices; i++) {
            const first = i * 2;
            const second = first + 1;
            const third = first + 2;

            this.indices.push(second, first, third);
        }

        const baseCenterIndex = this.vertices.length / 3;
        
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, -1);
        this.texCoords.push(0.5, 0.5);

        const capStartIndex = this.vertices.length / 3;

        for (let i = 0; i <= this.slices; i++) {
            const angle = i * alpha;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, -1);
            this.texCoords.push(x * 0.5 + 0.5, y * 0.5 + 0.5);
        }

        for (let i = 0; i < this.slices; i++) {
            const edge1 = capStartIndex + i;
            const edge2 = capStartIndex + i + 1;

            this.indices.push(baseCenterIndex, edge2, edge1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}