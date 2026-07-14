import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
import { CGFobjModel } from "../../lib/extra/CGFobjModel.js";
import { Box } from "../objects/Box.js";
import { HalfCylinder } from "../objects/HalfCylinder.js";
import { Wheel } from "./Wheel.js";

export class Wagon extends CGFobject {
    constructor(scene, terrain) {
        super(scene);

        this.terrain = terrain;

        const COVER_SLICES = 8;

        this.box = new Box(scene);
        this.cover = new HalfCylinder(scene, COVER_SLICES);
        this.wheel = new Wheel(scene);
        this.connection = new Box(scene);
        
        this.horseModel = null;
        fetch("models/horse.obj")
            .then(response => response.text())
            .then(text => {
                const lines = text.split("\n");
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (line.startsWith("vt ")) {
                        const parts = line.split(/\s+/);
                        if (parts.length > 3) {
                            lines[i] = "vt " + parts[1] + " " + parts[2];
                        }
                    }
                }
                const cleanedText = lines.join("\n");
                const blob = new Blob([cleanedText], { type: 'text/plain' });
                const blobUrl = URL.createObjectURL(blob);
                this.horseModel = new CGFobjModel(scene, blobUrl);
            });

        const WOOD_R = 1.0;
        const WOOD_G = 1.0;
        const WOOD_B = 1.0;

        this.woodMaterial = new CGFappearance(scene);
        this.woodMaterial.setAmbient(WOOD_R - 0.6, WOOD_G - 0.7, WOOD_B - 0.8, 1.0);
        this.woodMaterial.setDiffuse(WOOD_R - 0.6, WOOD_G - 0.7 , WOOD_B - 0.8, 1.0);

        this.woodTexture = new CGFtexture(scene, "textures/wagon/wood.jpg");
        this.woodMaterial.setTexture(this.woodTexture);
        this.woodMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.woodMaterial1 = new CGFappearance(scene);
        this.woodMaterial1.setAmbient(WOOD_R, WOOD_G, WOOD_B, 1.0);
        this.woodMaterial1.setDiffuse(WOOD_R, WOOD_G, WOOD_B, 1.0);

        this.woodMaterial1.setTexture(this.woodTexture);
        this.woodMaterial1.setTextureWrap('REPEAT', 'REPEAT');

        const CLOTH_R = 0.9;
        const CLOTH_G = 0.9;
        const CLOTH_B = 0.8;

        this.clothMaterial = new CGFappearance(scene);
        this.clothMaterial.setAmbient(CLOTH_R, CLOTH_G, CLOTH_B, 1.0);
        this.clothMaterial.setDiffuse(CLOTH_R, CLOTH_G, CLOTH_B, 1.0);

        this.clothTexture = new CGFtexture(scene, "textures/wagon/cloth.jpg");
        this.clothMaterial.setTexture(this.clothTexture);
        this.clothMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.cloth1Material = new CGFappearance(scene);
        this.cloth1Material.setAmbient(CLOTH_R - 0.3, CLOTH_G - 0.3, CLOTH_B - 0.3, 1.0);
        this.cloth1Material.setDiffuse(CLOTH_R - 0.3, CLOTH_G - 0.3, CLOTH_B - 0.3, 1.0);

        this.cloth1Material.setTexture(this.clothTexture);
        this.cloth1Material.setTextureWrap('REPEAT', 'REPEAT');
        
        const HORSE_R = 0.588;
        const HORSE_G = 0.588;
        const HORSE_B = 0.588;

        this.horseMaterial = new CGFappearance(scene);
        this.horseMaterial.setAmbient(HORSE_R, HORSE_G, HORSE_B, 1.0);
        this.horseMaterial.setDiffuse(HORSE_R, HORSE_G, HORSE_B, 1.0);
        this.horseMaterial.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.horseMaterial.setShininess(10.0);

        this.horseTexture = new CGFtexture(scene, "models/Horse_v01.jpg");
        this.horseMaterial.setTexture(this.horseTexture);

        this.x = 0;
        this.z = 0;
        this.heading = 0;
        this.speed = 0;
        this.steeringAngle = 0;
        this.hasHay = false;
        this.wheelAngle = 0;

        this.hayMaterial = new CGFappearance(scene);
        this.hayMaterial.setAmbient(0.8, 0.7, 0.2, 1.0);
        this.hayMaterial.setDiffuse(0.8, 0.7, 0.2, 1.0);

        this.hayTexture = new CGFtexture(scene, "textures/barn/haybale.jpg");
        this.hayMaterial.setTexture(this.hayTexture);
        this.hayMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.hayBaleCount = 0;
        this.lKeyLatch = false;
        this.hp = 100;
        this.maxHp = 100;
        this.damageCooldown = 0;

        this.wheelMaterial = new CGFappearance(scene);
        this.wheelMaterial.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.wheelMaterial.setDiffuse(1.0, 1.0, 1.0, 1.0);

        this.wheelTexture = new CGFtexture(scene, "textures/wagon/wheel.png");
        this.wheelMaterial.setTexture(this.wheelTexture);
        this.wheelMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.wheel.setFaceMaterial(this.wheelMaterial);

        scene.gl.enable(scene.gl.BLEND);
        scene.gl.blendFunc(scene.gl.SRC_ALPHA, scene.gl.ONE_MINUS_SRC_ALPHA);

        this.score = 0;
        this.highScore = 0;
        this.totalBalesDelivered = 0;
        this.invincible = false;
        this.isGameOver = false;
        this.gameOverTimer = 0;
    }

    reset() {
        this.hp = this.maxHp;
        this.score = 0;
        this.hayBaleCount = 0;
        this.speed = 0;
        this.x = 0;
        this.z = 0;
        this.heading = 0;
        this.steeringAngle = 0;
        this.isGameOver = false;
        this.gameOverTimer = 0;
        this.totalBalesDelivered = 0;
    }

    update(deltaTime, keys) {
        if (this.isGameOver) {
            this.speed = 0;
            this.gameOverTimer += deltaTime;
            
            if (this.gameOverTimer > 3000) { 
                this.reset();
            }
            return;
        }

        const MAX_SPEED = 20.0;
        const ACCELERATION = 10.0;
        const BRAKING = 15.0;
        const FRICTION = 5.0;

        const MAX_STEER = Math.PI / 5; 
        const STEER_SPEED = 3.0; 

        const timeRatio = deltaTime / 1000;

        if (keys.W) {
            this.speed += ACCELERATION * timeRatio;
        } else if (keys.S) {
            this.speed -= BRAKING * timeRatio;
        } else {
            this.speed -= FRICTION * timeRatio;
        }

        if (this.speed < 0) {
            this.speed = 0;
        }
        if (this.speed > MAX_SPEED) {
            this.speed = MAX_SPEED;
        }

        if (keys.A) {
            this.steeringAngle += STEER_SPEED * timeRatio;
        } else if (keys.D) {
            this.steeringAngle -= STEER_SPEED * timeRatio;
        } else {
            const steerStep = STEER_SPEED * timeRatio;
            
            if (Math.abs(this.steeringAngle) <= steerStep) {
                this.steeringAngle = 0;
            } else if (this.steeringAngle > 0) {
                this.steeringAngle -= steerStep;
            } else if (this.steeringAngle < 0) {
                this.steeringAngle += steerStep;
            }
        }

        if (this.steeringAngle < -MAX_STEER) {
            this.steeringAngle = -MAX_STEER;
        }
        if (this.steeringAngle > MAX_STEER) {
            this.steeringAngle = MAX_STEER;
        }

        const WHEELBASE = 5.0; 
        if (this.speed > 0.1) {
            const angularVelocity = (this.speed / WHEELBASE) * Math.tan(this.steeringAngle);
            this.heading += angularVelocity * timeRatio;
        }

        this.x -= this.speed * Math.sin(this.heading + Math.PI / 2) * timeRatio;
        this.z -= this.speed * Math.cos(this.heading + Math.PI / 2) * timeRatio;


        const BASE_WHEEL_RADIUS = 0.5;
        const WAGON_SCALE = 10.0;
        const ACTUAL_WHEEL_RADIUS = BASE_WHEEL_RADIUS * WAGON_SCALE;

        this.wheelAngle += (this.speed / ACTUAL_WHEEL_RADIUS) * timeRatio;

        const MAX_WORLD_RADIUS = 550;
        const distFromOrigin = Math.sqrt(this.x * this.x + this.z * this.z);
        if (distFromOrigin > MAX_WORLD_RADIUS) {
            const scale = MAX_WORLD_RADIUS / distFromOrigin;
            this.x *= scale;
            this.z *= scale;
            this.speed = 0;
        }

        this.hp -= 1.0 * timeRatio;
        if (this.hp <= 0) {
            if (!this.invincible){
                this.isGameOver = true;
                if (this.score > this.highScore) {
                    this.highScore = this.score;
                }
            }
            this.hp = 0;
        } else {
            this.score += (deltaTime / 1000) * 100;
        }

        if (this.damageCooldown > 0) {
            this.damageCooldown -= deltaTime;
        }

        if (this.hp > 0) {
            this.score += (deltaTime / 1000) * 100;
        }
    }

    display() {
        const WAGON_SCALE = 8.0; 

        const BOX_SCALE_X = 1.5;
        const BOX_SCALE_Y = 0.5;
        const BOX_SCALE_Z = 3.0;
        const BOX_POS_Y = 0.85;

        const COVER_SCALE_X = 0.81;
        const COVER_SCALE_Y = 0.8;
        const COVER_POS_Y = 1.1;
        const COVER_POS_Z = -1.56;

        const CONNECTION_SCALE_X = 0.06;
        const CONNECTION_SCALE_Y = 0.06;
        const CONNECTION_SCALE_Z = 2.0;
        const CONNECTION_POS_Y = 0.8;
        const CONNECTION_POS_Z = 0.5;

        const WHEEL_OFFSET_X = 0.86;
        const WHEEL_OFFSET_Z = 0.9;
        const WHEEL_OFFSET_Y = 0.5;

        this.scene.pushMatrix();
        this.scene.scale(WAGON_SCALE, WAGON_SCALE, WAGON_SCALE);
        
        if (this.isGameOver) {
            const tipAngle = Math.min(this.gameOverTimer / 1500.0, 1.0) * (Math.PI / 2.5);
            
            this.scene.rotate(tipAngle, 0, 0, 1);
            
            this.scene.translate(0, -tipAngle * 0.4, 0); 
        }

        this.scene.pushMatrix();
        this.woodMaterial1.apply();
        this.scene.translate(0, BOX_POS_Y, 0);
        this.scene.scale(BOX_SCALE_X, BOX_SCALE_Y, BOX_SCALE_Z );
        this.box.display();
        this.scene.popMatrix(); 

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0, BOX_POS_Y + BOX_SCALE_Y - 0.15, 1.15);
        this.scene.scale( 1.5 * BOX_SCALE_X/3, BOX_SCALE_Y, BOX_SCALE_Z - 2.9);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0.78, 1.075, 0);
        this.scene.scale(0.06, 0.06, BOX_SCALE_Z);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0.78, 0.575, 0);
        this.scene.scale(0.06, 0.06, BOX_SCALE_Z);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(-0.78, 1.075, 0);
        this.scene.scale(0.06, 0.06, BOX_SCALE_Z);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(-0.78, 0.575, 0);
        this.scene.scale(0.06, 0.06, BOX_SCALE_Z);
        this.box.display();
        this.scene.popMatrix();

        for (let i = -1.44; i <= 1.5; i += 0.49) {
            this.scene.pushMatrix();
            this.woodMaterial.apply();
            this.scene.translate(0.78, 0.825, i - 0.03); 
            this.scene.scale(0.06, BOX_SCALE_Y, 0.06);
            this.box.display();
            this.scene.popMatrix();
        }

        for (let i = -1.44; i <= 1.5; i += 0.49) {
            this.scene.pushMatrix();
            this.woodMaterial.apply();
            this.scene.translate(-0.78, 0.825, i - 0.03); 
            this.scene.scale(0.06, BOX_SCALE_Y, 0.06);
            this.box.display();
            this.scene.popMatrix();
        }   

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0, 1.075, 1.53);
        this.scene.scale(BOX_SCALE_X + 0.12, 0.06, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0, 0.575, 1.53);
        this.scene.scale(BOX_SCALE_X + 0.12, 0.06, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0.78, 0.825, 1.53);
        this.scene.scale(0.06, BOX_SCALE_Y, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(-0.78, 0.825, 1.53);
        this.scene.scale(0.06, BOX_SCALE_Y, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0, 1.075, -1.53);
        this.scene.scale(BOX_SCALE_X + 0.12, 0.06, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0, 0.575, -1.53);
        this.scene.scale(BOX_SCALE_X + 0.12, 0.06, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0.78, 0.825, -1.53);
        this.scene.scale(0.06, BOX_SCALE_Y, 0.06);
        this.box.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(-0.78, 0.825, -1.53);
        this.scene.scale(0.06, BOX_SCALE_Y, 0.06);
        this.box.display();
        this.scene.popMatrix();

        const HAY_BASE_Y = 1.15; 
        const HAY_HEIGHT_OFFSET = 0.3;
        const MAX_HAY_BALES = 8;

        if (this.hayBaleCount > MAX_HAY_BALES) {
            this.hayBaleCount = MAX_HAY_BALES;
        }

        const positions = [
            { x: -0.25, y: 0, z:  -0.5 }, 
            { x: -0.25, y: HAY_HEIGHT_OFFSET, z:  -0.5 }, 
            { x: -0.25, y: 0, z: -1 }, 
            { x: -0.25, y: HAY_HEIGHT_OFFSET, z: -1 },
            { x:  0.25, y: 0, z:  -0.5 }, 
            { x:  0.25, y: HAY_HEIGHT_OFFSET, z:  -0.5 }, 
            { x:  0.25, y: 0, z: -1 }, 
            { x:  0.25, y: HAY_HEIGHT_OFFSET, z: -1 }, 
        ];
        
        for (let i = 0; i < this.hayBaleCount; i++) {
            const p = positions[i];
            this.scene.pushMatrix();
            this.hayMaterial.apply();
            this.scene.translate(p.x, HAY_BASE_Y + p.y, p.z);
            this.scene.scale(0.5, 0.4, 0.5);
            this.box.display();
            this.scene.popMatrix();
        }

        for (let i = -1.56; i <= BOX_SCALE_Z - 0.3 - 1.5; i += 0.89) {
            this.scene.pushMatrix();
            this.cloth1Material.apply();
            this.scene.translate(0, COVER_POS_Y, i);
            this.scene.scale(0.815, COVER_SCALE_Y + 0.31, 0.04);
            this.scene.gl.disable(this.scene.gl.CULL_FACE);
            this.cover.display();
            this.scene.gl.enable(this.scene.gl.CULL_FACE);
            this.scene.popMatrix();
        }

        this.scene.pushMatrix();
        this.clothMaterial.apply();
        this.scene.translate(0, COVER_POS_Y, COVER_POS_Z);
        this.scene.scale(COVER_SCALE_X, COVER_SCALE_Y + 0.3, BOX_SCALE_Z - 0.3);
        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        this.cover.display();
        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        this.scene.popMatrix();
        
        const STEERING_AXIS_X = 0;
        const STEERING_AXIS_Y = 1;
        const STEERING_AXIS_Z = 0;

        this.scene.pushMatrix();
        this.scene.translate(0, 0, WHEEL_OFFSET_Z);
        this.scene.rotate(this.steeringAngle, STEERING_AXIS_X, STEERING_AXIS_Y, STEERING_AXIS_Z); 

        this.scene.pushMatrix();
        this.woodMaterial.apply();
        this.scene.translate(0, CONNECTION_POS_Y, CONNECTION_POS_Z);
        this.scene.scale(CONNECTION_SCALE_X, CONNECTION_SCALE_Y, CONNECTION_SCALE_Z);
        this.connection.display();
        this.scene.popMatrix();

        const WHEEL_ROLL_AXIS_X = 1;
        const WHEEL_ROLL_AXIS_Y = 0;
        const WHEEL_ROLL_AXIS_Z = 0;

        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(this.scene.gl.SRC_ALPHA, this.scene.gl.ONE_MINUS_SRC_ALPHA);

        this.scene.pushMatrix();
        this.scene.translate(WHEEL_OFFSET_X, WHEEL_OFFSET_Y, 0);
        this.scene.rotate(this.wheelAngle, WHEEL_ROLL_AXIS_X, WHEEL_ROLL_AXIS_Y, WHEEL_ROLL_AXIS_Z);
        this.wheelMaterial.apply();
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-WHEEL_OFFSET_X, WHEEL_OFFSET_Y, 0); 
        this.scene.rotate(this.wheelAngle, WHEEL_ROLL_AXIS_X, WHEEL_ROLL_AXIS_Y, WHEEL_ROLL_AXIS_Z);
        this.wheelMaterial.apply();
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.popMatrix(); 

        this.scene.pushMatrix();
        this.scene.translate(WHEEL_OFFSET_X, WHEEL_OFFSET_Y, -WHEEL_OFFSET_Z);
        this.scene.rotate(this.wheelAngle, WHEEL_ROLL_AXIS_X, WHEEL_ROLL_AXIS_Y, WHEEL_ROLL_AXIS_Z);
        this.wheelMaterial.apply();
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-WHEEL_OFFSET_X, WHEEL_OFFSET_Y, -WHEEL_OFFSET_Z);
        this.scene.rotate(this.wheelAngle, WHEEL_ROLL_AXIS_X, WHEEL_ROLL_AXIS_Y, WHEEL_ROLL_AXIS_Z);
        this.wheelMaterial.apply();
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.gl.disable(this.scene.gl.BLEND);

        this.scene.popMatrix(); 

        const HORSE_OFFSET_X = 0.2 * WAGON_SCALE;
        const HORSE_OFFSET_Y = -0.1 * WAGON_SCALE;
        const HORSE_OFFSET_Z = 2.3 * WAGON_SCALE; 
        const HORSE_SCALE = 0.001 * WAGON_SCALE;
        const PIVOT_Z = WHEEL_OFFSET_Z * WAGON_SCALE;

        const GALLOP_FREQ = 2.0;
        const GALLOP_AMP = 0.5;
        const gallopHeight = Math.sin(this.wheelAngle * GALLOP_FREQ) * GALLOP_AMP;

        this.scene.pushMatrix();
        
        if (this.isGameOver) {
            const tipAngle = Math.min(this.gameOverTimer / 1500.0, 1.0) * (Math.PI / 2.5);
            this.scene.rotate(tipAngle, 0, 0, 1);
            this.scene.translate(0, -tipAngle * 0.4 * WAGON_SCALE, 0);
        }
        
        this.scene.translate(0, 0, PIVOT_Z);
        this.scene.rotate(this.steeringAngle, STEERING_AXIS_X, STEERING_AXIS_Y, STEERING_AXIS_Z);
        this.scene.translate(0, 0, -PIVOT_Z);

        this.scene.pushMatrix();
        this.horseMaterial.apply();
        this.scene.translate(HORSE_OFFSET_X * 2, HORSE_OFFSET_Y + gallopHeight, HORSE_OFFSET_Z);
        this.scene.scale(HORSE_SCALE, HORSE_SCALE, HORSE_SCALE);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        if (this.horseModel) this.horseModel.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.horseMaterial.apply();
        this.scene.translate(-HORSE_OFFSET_X * 2, HORSE_OFFSET_Y - gallopHeight, HORSE_OFFSET_Z);
        this.scene.scale(HORSE_SCALE, HORSE_SCALE, HORSE_SCALE);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        if (this.horseModel) this.horseModel.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }

    deliverHayBales() {
        if (this.hayBaleCount > 0) {
            const HP_PER_BALE = 50; 
            this.hp += this.hayBaleCount * HP_PER_BALE;
            if (this.hp > this.maxHp) {
                this.hp = this.maxHp;
            }
            this.totalBalesDelivered += this.hayBaleCount;
            this.hayBaleCount = 0;
        }
    }
}