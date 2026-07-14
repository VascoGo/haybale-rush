import { CGFobject, CGFappearance, CGFtexture } from "../../../lib/CGF.js";
import { Rock } from "./Rock.js";

export class RockField extends CGFobject {
    constructor(scene, terrain, numRocks = 20) {
        super(scene);
        this.groups = []; 
        this.rockMaterials = [];
        this.hitboxes = [];
        
        const texturePaths = [
            "textures/rocks/rock1.jpg",
            "textures/rocks/rock2.jpg",
            "textures/rocks/rock3.jpg"
        ];

        for (let i = 0; i < texturePaths.length; i++) {
            const material = new CGFappearance(scene);
            material.setAmbient(0.55, 0.52, 0.42, 1.0);  
            material.setDiffuse(0.85, 0.80, 0.65, 1.0);  
            material.setSpecular(0.03, 0.03, 0.02, 1.0);
            material.setShininess(2);
            
            const tex = new CGFtexture(scene, texturePaths[i]);
            material.setTexture(tex);
            material.setTextureWrap('REPEAT', 'REPEAT');
            
            this.rockMaterials.push(material);
        }

        for (let i = 0; i < numRocks; i++) {
            const cx = (Math.random() - 0.5) * 480;
            const cz = (Math.random() - 0.5) * 480;

            const noiseVal = terrain.getNoiseMapValueRocks(cx, cz);
                if (noiseVal > 0.5) continue;

            const groupSize = Math.random() < 0.4 ? 1 : Math.floor(2 + Math.random() * 6);
            const members = [];

            const groupMaterial =
                this.rockMaterials[ Math.floor(Math.random() * this.rockMaterials.length)];
            
            for (let j = 0; j < groupSize; j++) {
                const baseScale = 1.0 + Math.random();
                let ox = 0;
                let oz = 0;
                
                if (j > 0) {
                    const prev = members[j - 1];
                    const angle = Math.random() * Math.PI * 2;

                    const dist = ((prev.scale * 1.1) + (baseScale * 1.1));

                    ox = prev.ox + Math.cos(angle) * dist;
                    oz = prev.oz + Math.sin(angle) * dist;
                }
                const wx = cx + ox;
                const wz = cz + oz;
                const wy = terrain.getElevation(wx, wz) + baseScale * 0.3;

                this.hitboxes.push({
                    x: wx,
                    z: wz,
                    radius: 1.0 * baseScale
                });

                members.push({
                    rock: new Rock(scene, groupMaterial),
                    ox, oy: wy, oz,  
                    scale: baseScale,
                    rotY: Math.random() * Math.PI * 2,
                });
            }
            this.groups.push({ cx, cz, members });
        }
    }

    display() {
        for (const g of this.groups) {
            for (const m of g.members) {
                this.scene.pushMatrix();
                this.scene.translate(g.cx + m.ox, m.oy, g.cz + m.oz);
                this.scene.rotate(m.rotY, 0, 1, 0);
                this.scene.scale(m.scale, m.scale, m.scale);
                m.rock.display();
                this.scene.popMatrix();
            }
        }
    }
}