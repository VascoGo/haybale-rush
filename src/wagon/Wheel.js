import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
import { Cylinder } from "../objects/Cylinder.js";

class Disc extends CGFobject {
    constructor(scene, slices) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [0, 0, 0]; 
        this.normals  = [0, 0, 1];
        this.texCoords = [0.5, 0.5];
        this.indices = [];

        for (let i = 0; i <= this.slices; i++) {
            const angle = (i / this.slices) * Math.PI * 2;
            const x = Math.cos(angle);
            const y = Math.sin(angle);
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0.5 + x * 0.5, 0.5 - y * 0.5);
        }

        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class Wheel extends CGFobject {
    constructor(scene) {
        super(scene);

        const WHEEL_SLICES = 35;
        this.cylinder = new Cylinder(scene, WHEEL_SLICES);
        this.disc = new Disc(scene, WHEEL_SLICES);

        this.sideMaterial = new CGFappearance(scene);
        this.sideMaterial.setAmbient(0.2, 0.1, 0.05, 1.0);
        this.sideMaterial.setDiffuse(0.2, 0.1, 0.05, 1.0);
        this.sideMaterial.setSpecular(0.05, 0.02, 0.01, 1.0);
        this.sideMaterial.setShininess(5.0);

        this.faceMaterial = null; 
    }

    setFaceMaterial(material) {
        this.faceMaterial = material;
    }

    display() {
        const SCALE_RADIUS = 0.65;
        const SCALE_WIDTH = 0.1;

        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(SCALE_RADIUS, SCALE_RADIUS, SCALE_WIDTH);
        this.scene.translate(0, 0, -0.5);

        this.sideMaterial.apply();
        this.cylinder.display();

        const faceMat = this.faceMaterial || this.sideMaterial;
        faceMat.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, 0, 1.03); 
        this.disc.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, 0, -0.03); 
        this.scene.rotate(Math.PI, 0, 1, 0); 
        this.disc.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}