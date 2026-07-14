import { CGFobject, CGFshader, CGFtexture, CGFappearance } from "../../lib/CGF.js";
import { Box } from "../objects/Box.js";
import { Cylinder } from "../objects/Cylinder.js";
import { Cone } from "../objects/Cone.js";
import { Plane } from "../objects/Plane.js";
import { Pentagon } from "../objects/Pentagon.js";

export class Barn extends CGFobject {
    constructor(scene) {
        super(scene);
        this.box = new Box(scene);
        this.cylinder = new Cylinder(scene, 25);
        this.cone = new Cone(scene, 15);
        this.plane = new Plane(scene);
        this.pentagon = new Pentagon(scene);

        this.doorAnimStart = null;
        this.doorAnimDuration = 1000; 
        this.prevIsActive = false;
        this.currentTime = 0;
        this.animT = 0; 

        this.barnTexture = new CGFtexture(scene, "textures/barn/barn.jpg");
        this.barnMaterial = new CGFappearance(scene);
        this.barnMaterial.setAmbient(1.0, 0.2, 0.2, 1.0);
        this.barnMaterial.setDiffuse(1.0, 0.2, 0.2, 1.0);
        this.barnMaterial.setSpecular(0.3, 0.1, 0.1, 1.0);
        this.barnMaterial.setShininess(5.0);
        this.barnMaterial.setTexture(this.barnTexture);
        this.barnMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.windowMaterial = new CGFappearance(scene);
        this.windowMaterial.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.windowMaterial.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.windowTexture = new CGFtexture(scene, "textures/barn/window.png");
        this.windowMaterial.setTexture(this.windowTexture);
        this.windowMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.whiteMaterial = new CGFappearance(scene);
        this.whiteMaterial.setAmbient(1, 1, 1, 1);
        this.whiteMaterial.setDiffuse(1, 1, 1, 1);
        this.whiteMaterial.setSpecular(0, 0, 0, 1);

        this.blackMaterial = new CGFappearance(scene);
        this.blackMaterial.setAmbient(0, 0, 0, 1);
        this.blackMaterial.setDiffuse(0, 0, 0, 1);
        this.blackMaterial.setSpecular(0, 0, 0, 1);

        this.doorMaterial = new CGFappearance(scene);
        this.doorMaterial.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.doorMaterial.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.doorTexture = new CGFtexture(scene, "textures/barn/door.png");
        this.doorMaterial.setTexture(this.doorTexture);
        this.doorMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.roofMaterial = new CGFappearance(scene);
        this.roofMaterial.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.roofMaterial.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.roofTexture = new CGFtexture(scene, "textures/barn/roof.jpg");
        this.roofMaterial.setTexture(this.roofTexture);
        this.roofMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.siloMaterial = new CGFappearance(scene);
        this.siloMaterial.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.siloMaterial.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.siloTexture = new CGFtexture(scene, "textures/barn/silo.png");
        this.siloMaterial.setTexture(this.siloTexture);
        this.siloMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    update(t) {
        this.currentTime = t;
    }

    display(isActive = false) {


        if (isActive !== this.prevIsActive) {
            this.doorAnimStart = this.currentTime;
            this.prevIsActive = isActive;
        }

        if (this.doorAnimStart !== null) {
            const elapsed = this.currentTime - this.doorAnimStart;
            const raw = Math.min(elapsed / this.doorAnimDuration, 1);
            this.animT = isActive ? raw : 1 - raw;
        } else {
            this.animT = isActive ? 1 : 0;
        }

        const leftX  = -5  + this.animT * (-12.5 - (-5));  
        const rightX =  5  + this.animT * ( 12.5 -   5);   

        this.scene.gl.activeTexture(this.scene.gl.TEXTURE0);

        const W = 40, H = 20, D = 70;
        const roofHeight = 20;
        const roofAngle = Math.atan2(8, W / 2);
        const roofSlant = Math.sqrt(Math.pow((W - 5) / 2, 2) + Math.pow(6, 2));

        this.barnMaterial.apply();
        this.barnTexture.bind(0);
        this.scene.scale(1.5, 1.5, 1.5);
        this.scene.translate(170, -3, -175);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);

        this.scene.pushMatrix();
        this.scene.scale(1.4, 1.4, 1.4);
        this.scene.scale(1.0, 1.0, 0.58);

        this.scene.pushMatrix();
        this.scene.translate(0, H / 2, 0);
        this.scene.scale(W, H, D);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, H + roofHeight / 2, D / 2);
        this.scene.scale(W, roofHeight, 1);
        this.pentagon.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, H + roofHeight / 2, -D / 2);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.scale(W, roofHeight, 1);
        this.pentagon.display();
        this.scene.popMatrix();

        this.roofMaterial.apply();

        this.scene.pushMatrix();
        this.scene.translate(-8.35, H + 17, 0);
        this.scene.rotate(roofAngle, 0, 0, 1);
        this.scene.scale(roofSlant, 1, D + 2);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(8.35, H + 17, 0);
        this.scene.rotate(-roofAngle, 0, 0, 1);
        this.scene.scale(roofSlant, 1, D + 2);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-18.5, H + 7, 0);
        this.scene.rotate(roofAngle * 3.5 - 0.03, 0, 0, 1);
        this.scene.scale(roofSlant - 4.2, 1, D + 2);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(18.5, H + 7, 0);
        this.scene.rotate(-roofAngle * 3.5 + 0.03, 0, 0, 1);
        this.scene.scale(roofSlant - 4.2, 1, D + 2);
        this.box.display();
        this.scene.popMatrix();

        this.whiteMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(leftX, H / 2, D / 2 + 0.5);
        this.scene.scale(10, H, 1);
        this.box.display();
        this.scene.popMatrix();

        this.doorMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(leftX, H / 2, D / 2 + 1.4);
        this.scene.scale(10, H, 1);
        this.plane.display();
        this.scene.popMatrix();

        this.whiteMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(rightX, H / 2, D / 2 + 0.5);
        this.scene.scale(10, H, 1);
        this.box.display();
        this.scene.popMatrix();

        this.doorMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(rightX, H / 2, D / 2 + 1.4);
        this.scene.scale(10, H, 1);
        this.plane.display();
        this.scene.popMatrix();

        this.blackMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, H / 2, D / 2 + 0.5);
        this.scene.scale(15 * this.animT, H, 1);
        this.box.display();
        this.scene.popMatrix();

        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);

        const winPositions = [-D / 3, 0, D / 3];
        for (let i = 0; i < winPositions.length; i++) {
            this.whiteMaterial.apply();
            this.scene.pushMatrix();
            this.scene.translate(W / 2 + 0.5, H * 0.65, winPositions[i]);
            this.scene.scale(1, H * 0.35, 10);
            this.box.display();
            this.scene.popMatrix();

            this.windowMaterial.apply();
            this.scene.pushMatrix();
            this.scene.translate(W / 2 + 1.1, H * 0.65, winPositions[i]);
            this.scene.rotate(Math.PI / 2, 0, 1, 0);
            this.scene.scale(10, H * 0.35, 1);
            this.plane.display();
            this.scene.popMatrix();

            this.whiteMaterial.apply();
            this.scene.pushMatrix();
            this.scene.translate(-W / 2 - 0.5, H * 0.65, winPositions[i]);
            this.scene.scale(1, H * 0.35, 10);
            this.box.display();
            this.scene.popMatrix();

            this.windowMaterial.apply();
            this.scene.pushMatrix();
            this.scene.translate(-W / 2 - 1.1, H * 0.65, winPositions[i]);
            this.scene.rotate(-Math.PI / 2, 0, 1, 0);
            this.scene.scale(10, H * 0.35, 1);
            this.plane.display();
            this.scene.popMatrix();
        }

        this.whiteMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, H + 8, 36);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(10, H * 0.5, 1);
        this.box.display();
        this.scene.popMatrix();

        this.windowMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, H + 8, 37);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(9, H * 0.45, 1);
        this.plane.display();
        this.scene.popMatrix();

        this.scene.gl.disable(this.scene.gl.BLEND);

        this.scene.popMatrix();


        const siloX = W / 2 + 22;
        const siloRadius = 10;
        const siloHeight = 40;

        this.siloMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(siloX, 0, -20);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(siloRadius, siloRadius, siloHeight);
        this.cylinder.display();
        this.scene.popMatrix();

        this.whiteMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(siloX, siloHeight, -20);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(siloRadius, siloRadius, siloHeight * 0.2);
        this.cone.display();
        this.scene.popMatrix();
    }
}