import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { Cylinder } from "../objects/Cylinder.js";

export class DropZone extends CGFobject {
    constructor(scene) {
        super(scene);
        this.disc = new Cylinder(scene, 32);
        this.time = 0;
        this.isActive = false;
        
        this.materialOuter = new CGFappearance(scene);
        this.materialOuter.setAmbient(1.0, 0.9, 0.0, 0.25);
        this.materialOuter.setDiffuse(1.0, 0.9, 0.0, 0.25);
        this.materialOuter.setSpecular(0.2, 0.2, 0.0, 0.25);
        this.materialOuter.setShininess(10.0);

        this.materialInner = new CGFappearance(scene);
        this.materialInner.setAmbient(1.0, 0.9, 0.0, 0.45);
        this.materialInner.setDiffuse(1.0, 0.9, 0.0, 0.45);
        this.materialInner.setSpecular(0.2, 0.2, 0.0, 0.45);
        this.materialInner.setShininess(10.0);
    }

    update(t) {
        this.time = t / 1000;
    }

    display() {
        if (this.scene.wagon.hayBaleCount > 0) {
            this.scene.gl.enable(this.scene.gl.BLEND);
            this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);
            this.scene.gl.depthMask(false);

            const scaleOuter = 6.0 + Math.sin(this.time * 2.5) * 0.5;
            const rotOuter = this.time * 0.5;

            this.scene.pushMatrix();
            this.scene.translate(0, 0.2, 0);
            this.scene.rotate(Math.PI / 2, 1, 0, 0);
            this.scene.rotate(rotOuter, 0, 0, 1);
            this.scene.scale(scaleOuter, scaleOuter, 0.05);
            this.materialOuter.apply();
            this.disc.display();
            this.scene.popMatrix();

            const scaleInner = 3.0 + Math.cos(this.time * 2.5) * 0.3;
            const rotInner = -this.time * 1.0;

            this.scene.pushMatrix();
            this.scene.translate(0, 0.25, 0);
            this.scene.rotate(Math.PI / 2, 1, 0, 0);
            this.scene.rotate(rotInner, 0, 0, 1);
            this.scene.scale(scaleInner, scaleInner, 0.05);
            this.materialInner.apply();
            this.disc.display();
            this.scene.popMatrix();

            this.scene.gl.depthMask(true);
            this.scene.gl.disable(this.scene.gl.BLEND);
        }
    }
}
