import { CGFobject } from "../../lib/CGF.js";

export class Cylinder extends CGFobject {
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
            this.vertices.push(x, y, 1);

            this.normals.push(x, y, 0);
            this.normals.push(x, y, 0);

            this.texCoords.push(i / this.slices, 1);
            this.texCoords.push(i / this.slices, 0);
        }

        for (let i = 0; i < this.slices; i++) {
            const first = i * 2;
            const second = first + 1;
            const third = first + 2;
            const fourth = first + 3;

            this.indices.push(second, first, third);
            this.indices.push(second, third, fourth);
        }

        const baseIndex = this.vertices.length / 3;

        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, -1);
        this.texCoords.push(0.5, 0.5);
        const backCenter = baseIndex;

        this.vertices.push(0, 0, 1);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);
        const frontCenter = baseIndex + 1;

        let capStartIndex = baseIndex + 2;

        for (let i = 0; i <= this.slices; i++) {
            const angle = i * alpha;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, -1);
            this.texCoords.push(x * 0.5 + 0.5, y * 0.5 + 0.5);

            this.vertices.push(x, y, 1);
            this.normals.push(0, 0, 1);
            this.texCoords.push(x * 0.5 + 0.5, y * 0.5 + 0.5);
        }

        for (let i = 0; i < this.slices; i++) {
            const backEdge1 = capStartIndex + i * 2;
            const frontEdge1 = capStartIndex + i * 2 + 1;
            const backEdge2 = capStartIndex + (i + 1) * 2;
            const frontEdge2 = capStartIndex + (i + 1) * 2 + 1;

            this.indices.push(backCenter, backEdge2, backEdge1);
            this.indices.push(frontCenter, frontEdge1, frontEdge2);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}