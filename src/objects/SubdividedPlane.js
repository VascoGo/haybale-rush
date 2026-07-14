import { CGFobject } from "../../lib/CGF.js";

export class SubdividedPlane extends CGFobject {
    constructor(scene, divisions) {
        super(scene);
        this.divisions = divisions;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const divisionSize = 1.0 / this.divisions;

        for (let y = 0; y <= this.divisions; y++) {
            for (let x = 0; x <= this.divisions; x++) {
                const xPos = (x * divisionSize) - 0.5;
                const yPos = (y * divisionSize) - 0.5;

                this.vertices.push(xPos, yPos, 0);
                this.normals.push(0, 0, 1);
                this.texCoords.push(x * divisionSize, y * divisionSize);
            }
        }

        for (let y = 0; y < this.divisions; y++) {
            for (let x = 0; x < this.divisions; x++) {
                const current = y * (this.divisions + 1) + x;
                const next = current + (this.divisions + 1);

                this.indices.push(current, current + 1, next);
                this.indices.push(next, current + 1, next + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}