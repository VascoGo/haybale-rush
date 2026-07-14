import { CGFobject } from "../../lib/CGF.js";

export class HalfCylinder extends CGFobject {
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

        const alpha = Math.PI / this.slices;

        for (let i = 0; i <= this.slices; i++) {
            const angle = i * alpha;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.vertices.push(x, y, 1);

            this.normals.push(x, y, 0);
            this.normals.push(x, y, 0);

            this.texCoords.push(1 - (i / this.slices), 1);
            this.texCoords.push(1 - (i / this.slices), 0);
        }

        for (let i = 0; i < this.slices; i++) {
            const first = i * 2;
            const second = first + 1;
            const third = first + 2;
            const fourth = first + 3;

            this.indices.push(first, third, second);
            this.indices.push(second, third, fourth);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}