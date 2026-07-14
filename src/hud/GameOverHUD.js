import { CGFobject, CGFshader } from "../../lib/CGF.js";
import { HudQuad } from "./HUDQuad.js";

export class GameOverHUD extends CGFobject {
    constructor(scene) {
        super(scene);
        this.quad = new HudQuad(scene);
        this.shader = new CGFshader(scene.gl, "shaders/hud/hud.vert", "shaders/hud/gameover.frag");
    }

    display(timer) {
        this.scene.gl.disable(this.scene.gl.DEPTH_TEST);
        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);

        this.scene.setActiveShaderSimple(this.shader);

        const alpha = Math.min(timer / 3000.0, 1.0) * 0.85;

        this.shader.setUniformsValues({
            uScale: [2.0, 2.0],
            uOffset: [0.0, 0.0],
            uAlpha: alpha
        });

        this.quad.display();

        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.gl.disable(this.scene.gl.BLEND);
        this.scene.gl.enable(this.scene.gl.DEPTH_TEST);
    }
}