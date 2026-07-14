import { CGFobject } from "../../lib/CGF.js";

export class Pentagon extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.5, -0.5,  0.5,  
             0.5, -0.5,  0.5,  
             0.4,  0.2,  0.5,  
             0.0,  0.5,  0.5,  
            -0.4,  0.2,  0.5,  
            -0.5, -0.5, -0.5,  
             0.5, -0.5, -0.5,  
             0.4,  0.2, -0.5,  
             0.0,  0.5, -0.5,  
            -0.4,  0.2, -0.5,  
        ];

        this.indices = [
            0, 1, 2,
            0, 2, 4,
            4, 2, 3,
            5, 7, 6,
            5, 9, 7,
            9, 8, 7,
            0, 5, 1,
            1, 5, 6,
            1, 6, 2,
            2, 6, 7,
            2, 7, 3,
            3, 7, 8,
            0, 4, 5,
            4, 9, 5,
            4, 3, 9,
            3, 8, 9,
        ];

        this.normals = [
            0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
            0, 0,-1,  0, 0,-1,  0, 0,-1,  0, 0,-1,  0, 0,-1,
        ];

        this.texCoords = [
            0.0, 1.0,  
            1.0, 1.0,  
            1.0, 0.5,  
            0.5, 0.0,  
            0.0, 0.5,  
            0.0, 1.0,  
            1.0, 1.0,  
            1.0, 0.5,  
            0.5, 0.0,  
            0.0, 0.5, 
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}