import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
import { Cylinder } from "./Cylinder.js";
import { Box } from "./Box.js";

export class Fence extends CGFobject {
    constructor(scene) {
        super(scene);
        this.post = new Cylinder(scene, 12);
        this.rail = new Box(scene);
        
        this.woodTexture = new CGFtexture(scene, "textures/wagon/wood.jpg");
        this.material = new CGFappearance(scene);
        this.woodTexture.bind(0);
        this.material.setAmbient(0.4, 0.3, 0.2, 1.0);
        this.material.setDiffuse(0.7, 0.5, 0.3, 1.0);
        this.material.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.material.setShininess(5.0);
        this.material.setTexture(this.woodTexture);
    }

    display() {
        this.material.apply();

        this.scene.pushMatrix();
        this.scene.translate(-5.0, 0.0, 0.0);
        this.scene.scale(0.6, 7.0, 0.6);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.post.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(5.0, 0.0, 0.0);
        this.scene.scale(0.6, 7.0, 0.6);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.post.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.0, 6.0, 0.0);
        this.scene.scale(10.0, 0.6, 0.25);
        this.rail.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.0, 4.5, 0.0);
        this.scene.scale(10.0, 0.6, 0.25);
        this.rail.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.0, 3.0, 0.0);
        this.scene.scale(10.0, 0.6, 0.25);
        this.rail.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.0, 1.5, 0.0);
        this.scene.scale(10.0, 0.6, 0.25);
        this.rail.display();
        this.scene.popMatrix();
    }
}
