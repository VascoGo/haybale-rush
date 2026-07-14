import { CGFobject } from "../../../lib/CGF.js";
import { RockSphere } from "../../objects/RockSphere.js";

export class Rock extends CGFobject {
    constructor(scene, material) {
        super(scene);
        this.sphere = new RockSphere(scene, 4);
        this.sphere.deform(0.4); 
        this.material = material;
    }

    display() {

        this.material.apply();
        this.scene.pushMatrix();
        this.scene.scale(2.7, 1.9, 2.2); 
        this.scene.rotate(0.2, 1, 0, 0);
        this.scene.rotate(-0.1, 0, 0, 1);
        this.sphere.display();
        this.scene.popMatrix();
    }
}