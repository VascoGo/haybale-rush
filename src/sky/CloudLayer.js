import { CGFobject, CGFshader, CGFtexture, CGFappearance } from "../../lib/CGF.js";
import { Sphere } from "./Sphere.js";

export class CloudLayer extends CGFobject {
    constructor(scene, texturePath, skyScale = 100) {
        super(scene);
        
        const DEFAULT_SPEED = 0.001;
        const SPHERE_COMPLEXITY = 20;

        this.sphere = new Sphere(scene, SPHERE_COMPLEXITY);
        this.displayScale = skyScale; 

        this.texture = new CGFtexture(scene, texturePath);
        this.appearance = new CGFappearance(scene);
        this.appearance.setTexture(this.texture);
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');

        this.shader = new CGFshader(scene.gl, "shaders/sky/clouds.vert", "shaders/sky/clouds.frag");
        this.shader.setUniformsValues({ 
            uSampler: 0,
            timeFactor: 0,
            speed: DEFAULT_SPEED 
        });
    }

    display() {
        const SKY_HEIGHT_OFFSET = -25;

        this.scene.pushMatrix();

        this.scene.translate(0, SKY_HEIGHT_OFFSET, 0);
        
        this.scene.scale(this.displayScale, this.displayScale, this.displayScale);
        
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        this.appearance.apply();
        this.scene.setActiveShaderSimple(this.shader);
        
        this.sphere.display();
        
        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        
        this.scene.popMatrix();
    }

    update(t) {
        this.shader.setUniformsValues({ timeFactor: (t / 1000) % 1000 });
    }
}