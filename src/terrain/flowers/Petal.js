import { CGFobject } from "../../../lib/CGF.js";

export class Petal extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            0, 0, 0,
            -0.5, 1, 0.2,
            0.5, 1, 0.2,
            0, 2, 0
        ];

        this.indices = [
            0, 2, 1,
            1, 2, 3,
            0, 1, 2,
            1, 3, 2
        ];

        this.normals = [
            0, 0, -1,
            0, 0, -1,
            0, 0, -1,
            0, 0, -1
        ];

        this.texCoords = [
            0.5, 1,
            0, 0.5,
            1, 0.5,
            0.5, 0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}