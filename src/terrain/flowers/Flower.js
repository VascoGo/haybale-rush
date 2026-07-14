import { CGFobject } from "../../../lib/CGF.js";

export class Flower extends CGFobject {
    constructor(scene, stemHeight, petalCount, leafCount, assets, petalMaterial) {
        super(scene);
        
        this.stemHeight = stemHeight;
        this.petalCount = petalCount;
        this.leafCount = leafCount;
        
        this.assets = assets;
        this.petalMaterial = petalMaterial;
    }

    display() {
        const STEM_RADIUS = 0.1;
        const LEAF_START_HEIGHT = 0.3;
        const LEAF_SPACING = 0.2;
        const LEAF_SCALE = 0.3;
        
        const PETAL_OFFSET_Z = 0.3;
        const PETAL_SCALE = 0.5;

        this.scene.pushMatrix();
        this.assets.stemMaterial.apply();
        this.scene.scale(STEM_RADIUS, this.stemHeight, STEM_RADIUS);
        this.assets.stemGeom.display();
        this.scene.popMatrix();

        const leafAngleStep = (Math.PI * 2) / this.leafCount;
        for (let i = 0; i < this.leafCount; i++) {
            this.scene.pushMatrix();
            this.scene.translate(0, this.stemHeight * LEAF_START_HEIGHT + (i * LEAF_SPACING), 0);
            this.scene.rotate(leafAngleStep * i, 0, 1, 0);
            this.scene.rotate(Math.PI / 4, 1, 0, 0);
            this.scene.scale(LEAF_SCALE, LEAF_SCALE, LEAF_SCALE);
            this.assets.stemMaterial.apply();
            this.assets.petalGeom.display();
            this.scene.popMatrix();
        }

        this.scene.pushMatrix();
        this.scene.translate(0, this.stemHeight, 0);

        this.scene.pushMatrix();
        this.assets.centerMaterial.apply();
        this.assets.centerGeom.display();
        this.scene.popMatrix();

        const petalAngleStep = (Math.PI * 2) / this.petalCount;
        const PETAL_TILT = Math.PI / 2.5; 
        const PETAL_TWIST = 0.25; 

        for (let i = 0; i < this.petalCount; i++) {
            this.scene.pushMatrix();
            this.scene.rotate(petalAngleStep * i, 0, 1, 0);
            this.scene.translate(0, 0, PETAL_OFFSET_Z);
            this.scene.rotate(PETAL_TILT, 1, 0, 0);
            this.scene.rotate(PETAL_TWIST, 0, 0, 1);
            this.scene.scale(PETAL_SCALE, PETAL_SCALE, PETAL_SCALE);
            this.petalMaterial.apply();
            this.assets.petalGeom.display();
            this.scene.popMatrix();
        }

        this.scene.popMatrix();
    }
}