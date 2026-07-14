import { CGFobject, CGFshader, CGFtexture } from "../../lib/CGF.js";
import { HudQuad } from "./HUDQuad.js";

export class HeartHUD extends CGFobject {
    constructor(scene) {
        super(scene);
        this.quad = new HudQuad(scene);
        this.shader = new CGFshader(scene.gl, "shaders/hud/hud.vert", "shaders/hud/hud.frag");
        this.texture = new CGFtexture(scene, "textures/hud/heart.png");
    }

    display(hp) {
        this.scene.gl.disable(this.scene.gl.DEPTH_TEST);
        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);

        this.scene.setActiveShaderSimple(this.shader);
        this.texture.bind(0);

        const hpPerHeart = 20;

        for (let i = 0; i < 5; i++) {
            const heartMinHP = i * hpPerHeart;
            const heartMaxHP = (i + 1) * hpPerHeart;
            
            let fill = 0.0;
            if (hp >= heartMaxHP) {
                fill = 1.0;
            } else if (hp > heartMinHP) {
                fill = (hp - heartMinHP) / hpPerHeart;
            }

            const scaleX = 0.08;
            const scaleY = 0.08 * (this.scene.gl.canvas.width / this.scene.gl.canvas.height);
            
            const offsetX = -0.9 + (i * 0.09);
            const offsetY = 0.85;

            this.shader.setUniformsValues({
                uScale: [scaleX, scaleY],
                uOffset: [offsetX, offsetY],
                uFill: fill,
                uSampler: 0
            });

            this.quad.display();
        }

        this.scene.gl.disable(this.scene.gl.BLEND);
        this.scene.gl.enable(this.scene.gl.DEPTH_TEST);
    }
}