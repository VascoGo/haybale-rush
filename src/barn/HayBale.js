import { CGFobject } from "../../lib/CGF.js";

export class HayBale extends CGFobject {
    constructor(scene, x, z, assets) {
        super(scene);
        this.x = x;
        this.z = z;
        this.assets = assets; 
    }

    display(wagonX, wagonZ, t) {
        const dx = this.x - wagonX;
        const dz = this.z - wagonZ;
        const dist = Math.sqrt(dx * dx + dz * dz);
        
        const y = this.scene.terrain.getElevation(this.x, this.z);

        this.scene.pushMatrix();
        this.scene.translate(this.x, y, this.z);

        if (dist < 50.0) {
            this.scene.pushMatrix();
            this.assets.baleMaterial.apply();
            this.scene.translate(0, 1.5, 0); 
            this.scene.scale(4.0, 3.0, 4.0); 
            this.assets.box.display();
            this.scene.popMatrix();
        } else {
            this.scene.setActiveShaderSimple(this.assets.arrowShader);
            this.assets.arrowShader.setUniformsValues({ timeFactor: t });

            const spinning = t * 2.0;
            const bobbing = Math.sin(t * 4.0) * 1.5;

            this.scene.pushMatrix();
            this.scene.translate(0, 12.0 + bobbing, 0); 
            this.scene.rotate(spinning, 0, 1, 0); 

            this.scene.pushMatrix();
            this.scene.translate(0, 4.0, 0); 
            this.scene.rotate(Math.PI / 2, 1, 0, 0); 
            this.scene.scale(0.3, 0.3, 3.0); 
            this.assets.shaft.display();      
            this.scene.popMatrix();

            this.scene.pushMatrix();
            this.scene.translate(0, 1.0, 0); 
            this.scene.rotate(Math.PI / 2, 1, 0, 0); 
            this.scene.scale(1.0, 1.0, 1.5); 
            this.assets.tip.display();        
            this.scene.popMatrix();

            this.scene.popMatrix();
            this.scene.setActiveShaderSimple(this.scene.defaultShader);
        }

        this.scene.popMatrix();
    }
}