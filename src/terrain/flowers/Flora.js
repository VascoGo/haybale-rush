import { CGFobject, CGFappearance } from "../../../lib/CGF.js";
import { Flower } from "./Flower.js";
import { Sphere } from "../../objects/Sphere.js";
import { Cylinder } from "../../objects/Cylinder.js";
import { Petal } from "./Petal.js";

export class Flora extends CGFobject {
    constructor(scene, flowerCount, terrain) {
        super(scene);
        this.flowers = [];
        this.terrain = terrain;

        const SPAWN_RADIUS = 500;
        const COLOR_MIN = 0.2;
        
        const STEM_MIN = 1.0;
        const STEM_VAR = 2.0;
        const PETAL_MIN = 5;
        const PETAL_VAR = 4;
        const LEAF_MIN = 2;
        const LEAF_VAR = 2;

        this.assets = {
            stemGeom: new Cylinder(scene, 6),
            centerGeom: new Sphere(scene, 6, 0.4, false),
            petalGeom: new Petal(scene),
            stemMaterial: new CGFappearance(scene),
            centerMaterial: new CGFappearance(scene),
            petalMaterials: []
        };

        this.assets.stemMaterial.setAmbient(0.1, 0.6, 0.1, 1.0);
        this.assets.stemMaterial.setDiffuse(0.1, 0.6, 0.1, 1.0);

        this.assets.centerMaterial.setAmbient(0.8, 0.8, 0.1, 1.0);
        this.assets.centerMaterial.setDiffuse(0.8, 0.8, 0.1, 1.0);

        for (let i = 0; i < 15; i++) {
            const r = Math.random() * (1 - COLOR_MIN) + COLOR_MIN;
            const g = Math.random() * (1 - COLOR_MIN) + COLOR_MIN;
            const b = Math.random() * (1 - COLOR_MIN) + COLOR_MIN;
            const mat = new CGFappearance(scene);
            mat.setAmbient(r, g, b, 1.0);
            mat.setDiffuse(r, g, b, 1.0);
            this.assets.petalMaterials.push(mat);
        }

        for (let i = 0; i < flowerCount; i++) {
            const x = (Math.random() - 0.5) * SPAWN_RADIUS;
            const z = (Math.random() - 0.5) * SPAWN_RADIUS;

            const noiseVal = terrain.getNoiseMapValue(x, z);
            
            if (noiseVal < 0.5) continue;
            
            const y = terrain.getElevation(x, z);

            const stemHeight = STEM_MIN + Math.random() * STEM_VAR;
            const petalCount = Math.floor(PETAL_MIN + Math.random() * PETAL_VAR);
            const leafCount = Math.floor(LEAF_MIN + Math.random() * LEAF_VAR);
            
            const randomPetalMat = this.assets.petalMaterials[Math.floor(Math.random() * this.assets.petalMaterials.length)];

            this.flowers.push({
                object: new Flower(scene, stemHeight, petalCount, leafCount, this.assets, randomPetalMat),
                x: x,
                y: y,
                z: z
            });
        }
    }

    display() {
        for (let i = 0; i < this.flowers.length; i++) {
            const flowerData = this.flowers[i];
            
            this.scene.pushMatrix();
            this.scene.translate(flowerData.x, flowerData.y, flowerData.z);
            flowerData.object.display();
            this.scene.popMatrix();
        }
    }
}