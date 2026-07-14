import { CGFobject, CGFshader } from "../../lib/CGF.js";
import { Sphere } from "./Sphere.js";

export class SunLayer extends CGFobject {
    constructor(scene, skyScale = 100) {
        super(scene);
        const SPHERE_COMPLEXITY = 20;

        this.sphere = new Sphere(scene, SPHERE_COMPLEXITY);
        
        this.displayScale = skyScale * 0.94; 

        this.shader = new CGFshader(
            scene.gl,
            "shaders/sky/sun.vert",
            "shaders/sky/sun.frag"
        );
        this.shader.setUniformsValues({
            timeFactor: 0,
        });
    }

    display() {
        const SKY_HEIGHT_OFFSET = -25; 

        this.scene.pushMatrix();
        this.scene.translate(0, SKY_HEIGHT_OFFSET, 0);
        this.scene.scale(this.displayScale, this.displayScale, this.displayScale);
        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);
        this.scene.gl.depthMask(false);
        this.scene.setActiveShaderSimple(this.shader); 
        this.sphere.display();
        this.scene.gl.depthMask(true);
        this.scene.gl.disable(this.scene.gl.BLEND);
        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        this.scene.popMatrix();
    }

    update(t) {
        this.shader.setUniformsValues({ timeFactor: (t / 1000) % 1000 });
    }
}