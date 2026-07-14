import { CGFscene, CGFcamera, CGFaxis, CGFtexture, CGFappearance, CGFshader } from "../lib/CGF.js";
import { SunLayer } from "./sky/SunLayer.js";
import { CloudLayer } from "./sky/CloudLayer.js";
import { Sphere } from "./sky/Sphere.js";
import { Terrain } from "./terrain/Terrain.js";
import { Flora } from "./terrain/flowers/Flora.js";
import { Wagon } from "./wagon/Wagon.js";
import { Fence } from "./objects/Fence.js";
import { RockField } from "./terrain/rocks/RockField.js";
import { HayBale } from "./barn/HayBale.js";
import { Box } from "./objects/Box.js";
import { Cylinder } from "./objects/Cylinder.js";
import { Cone } from "./objects/Cone.js";
import { Barn } from "./barn/Barn.js";
import { GrassField } from "./terrain/grass/GrassField.js";
import { DropZone } from "./barn/DropZone.js";
import { HeartHUD } from "./hud/HeartHUD.js";

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {
    super.init(application);
    
    this.initCameras();
    this.initLights();

    this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);
    this.enableTextures(true);

    this.sphere = new Sphere(this, 25);
    this.terrain = new Terrain(this);
    this.grass = null;
    this.terrain.noiseMapData = this.terrain._loadNoiseMapData("textures/noise1.jpg", 256, () => { this.grass = new GrassField(this, this.terrain, 1000000, 250); this.flora = new Flora(this, 500, this.terrain);});
    this.terrain.noiseMapDataRocks = this.terrain._loadNoiseMapData("textures/noise2.jpg", 256, () => { this.rocks = new RockField(this, this.terrain, 200);});
    this.wagon = new Wagon(this, this.terrain);
    this.barn = new Barn(this);
    this.dropZone = new DropZone(this);
    this.fence = new Fence(this);

    this.barnX = -60;
    this.barnZ = 60;

    this.NOHAYBALE_ZONES = [
      { minX: 70, maxX: 250, minZ: -225, maxZ: -110 },
    ];
  
    this.inForbiddenZone = (x, z) => {
      for (const zone of this.NOHAYBALE_ZONES) {
          if (x > zone.minX && x < zone.maxX && z > zone.minZ && z < zone.maxZ) {
              return true;
          }
      }
      return false;
    };

    this.barnHitboxes = [
      { x: 197, z: -201, radius: 50 }, // barn
      { x: 220, z: -135, radius: 15 }, // silo
  ];

    this.followCam = true;
    this.fKeyLatch = true;

    this.wagonX = 0.0;
    this.wagonZ = 0.0;

    this.axis = new CGFaxis(this);

    this.displayAxis = false;

    const SKY_LIMIT = 45;
    this.sun = new SunLayer(this, SKY_LIMIT);
    this.clouds = new CloudLayer(this, 'textures/sky/6da3c4228b17b9357ce6c3bd42a4c665.jpg', SKY_LIMIT); 
    this.setUpdatePeriod(50);

    this.pKeyLatch = false;

    this.hayBales = [];
    this.MAX_ACTIVE_BALES = 5;
    this.SPAWN_INTERVAL_MS = 5 * 1000; 
    
    this.lastSpawnTime = 0;
    this.globalTime = 0;

    this.hayBaleAssets = {
      box: new Box(this),
      shaft: new Cylinder(this, 8),
      tip: new Cone(this, 8),
      baleMaterial: new CGFappearance(this),
      arrowShader: new CGFshader(this.gl, "shaders/barn/arrow.vert", "shaders/barn/arrow.frag")
    };

    this.hayBaleAssets.baleMaterial.setAmbient(0.8, 0.7, 0.2, 1.0);
    this.hayBaleAssets.baleMaterial.setDiffuse(0.8, 0.7, 0.2, 1.0);
    const baleTexture = new CGFtexture(this, "textures/barn/haybale.jpg");
    this.hayBaleAssets.baleMaterial.setTexture(baleTexture);
    this.hayBaleAssets.baleMaterial.setTextureWrap('REPEAT', 'REPEAT');
    this.fps = 0;

    this.heartHUD = new HeartHUD(this);

    this.pickupUI = document.createElement('div');
    this.pickupUI.id = 'pickup-hud';
    this.pickupUI.innerHTML = 'Click P to pickup haybale';
    this.pickupUI.style.position = 'absolute';
    this.pickupUI.style.bottom = '40px';
    this.pickupUI.style.left = '50%';
    this.pickupUI.style.transform = 'translateX(-50%)';
    this.pickupUI.style.color = '#ffffff';
    this.pickupUI.style.fontFamily = 'sans-serif';
    this.pickupUI.style.fontSize = '20px';
    this.pickupUI.style.display = 'none';
    this.pickupUI.style.zIndex = '9999';
    document.body.appendChild(this.pickupUI);
  }
  checkKeys() {
    const keys = { W: false, A: false, S: false, D: false, P: false, L: false, F: false };

    if (this.gui.isKeyPressed("KeyW")) {
      keys.W = true;
    }
    if (this.gui.isKeyPressed("KeyA")) {
      keys.A = true;
    }
    if (this.gui.isKeyPressed("KeyS")) {
      keys.S = true;
    }
    if (this.gui.isKeyPressed("KeyD")) {
      keys.D = true;
    }
    if (this.gui.isKeyPressed("KeyP")) {
      keys.P = true;
    }
    if (this.gui.isKeyPressed("KeyL")) {
      keys.L = true;
    }
    if (this.gui.isKeyPressed("KeyF")) {
      keys.F = true;
    }

    return keys;
  }

  getBaleInRangeIndex() {
    const PICKUP_RADIUS = 15.0;
    for (let i = 0; i < this.hayBales.length; i++) {
      const bale = this.hayBales[i];
      const dx = this.wagon.x - bale.x + 150;
      const dz = this.wagon.z - bale.z - 150;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < PICKUP_RADIUS) {
        return i;
      }
    }
    return -1;
  }
  initLights() {
    this.lights[0].setPosition(15, 2, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      0.4,
      0.1,
      2000,
      vec3.fromValues(80, 40, 100),
      vec3.fromValues(0, 0, 0)
    );
  }
  setDefaultAppearance() {
    this.setAmbient(0.2, 0.4, 0.8, 1.0);
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }

  update(t) {
    this.clouds.update(t);
    this.sun.update(t);
    this.dropZone.update(t);
    this.barn.update(t);

    if (this.lastTime === undefined || this.lastTime === 0) {
      this.lastTime = t;
    }
    
    const deltaTime = t - this.lastTime;
    this.lastTime = t;

    if (this.shaderTime === undefined) {
      this.shaderTime = 0;
    }
    this.shaderTime += deltaTime / 1000.0;
    this.globalTime = this.shaderTime;

    if (this.lastSpawnTime === 0) {
      this.lastSpawnTime = t;
    }

    if (t - this.lastSpawnTime > this.SPAWN_INTERVAL_MS && this.hayBales.length < this.MAX_ACTIVE_BALES) {
      const SPAWN_RADIUS = 400;
      const MIN_ROCK_DIST = 30.0;
      
      let x, z, tooClose;
      let attempts = 0;
      
      do {
        x = (Math.random() - 0.5) * SPAWN_RADIUS;
        z = (Math.random() - 0.5) * SPAWN_RADIUS;
        tooClose = false;

        if (this.inForbiddenZone(x, z)) {
            tooClose = true;
            attempts++;
            continue;
        }
    
        if (this.rocks) {
            for (const hitbox of this.rocks.hitboxes) {
                const dx = x - hitbox.x;
                const dz = z - hitbox.z;
                const dist = Math.sqrt(dx * dx + dz * dz);
                if (dist < MIN_ROCK_DIST + hitbox.radius) {
                    tooClose = true;
                    break;
                }
            }
        }
        attempts++;
    } while (tooClose && attempts < 20);
  
      if (!tooClose) {
          this.hayBales.push(new HayBale(this, x, z, this.hayBaleAssets));
          this.lastSpawnTime = t;
      } else {
          this.lastSpawnTime = t; 
      }
  }

    const activeKeys = this.checkKeys();

    if (activeKeys.F && !this.fKeyLatch) {
      this.followCam = !this.followCam;
      this.fKeyLatch = true;
    } else if (!activeKeys.F) {
      this.fKeyLatch = false;
    }

    if (this.followCam) {
      const CAM_HEIGHT = 25;
      const HEIGHT_SHIFT = 10;

      const wagonWorldX = this.wagon.x + 150;
      const wagonWorldZ = this.wagon.z - 150;

      const visualRotation = - (this.wagon.heading + Math.PI);

      const dirX = -Math.cos(visualRotation);
      const dirZ = -Math.sin(visualRotation);

      let d = 85;
      while (d > 15) {
        const cx = wagonWorldX + dirX * d;
        const cz = wagonWorldZ + dirZ * d;
        const wallLimit = 225;
        if (cx >= -wallLimit && cx <= wallLimit && cz >= -wallLimit && cz <= wallLimit) {
          const bdx = cx - 195;
          const bdz = cz + 202.5;
          if (Math.sqrt(bdx * bdx + bdz * bdz) >= 55.0) {
            break;
          }
        }
        d -= 2.0;
      }

      const behindX = wagonWorldX + dirX * d;
      const behindZ = wagonWorldZ + dirZ * d;
      
      this.camera.setPosition(vec3.fromValues(behindX, CAM_HEIGHT + HEIGHT_SHIFT, behindZ));
      this.camera.setTarget(vec3.fromValues(wagonWorldX, 10 + HEIGHT_SHIFT, wagonWorldZ));
  }

    if (activeKeys.P && !this.pKeyLatch) {
      const index = this.getBaleInRangeIndex();
      if (index !== -1) {
        this.wagon.hayBaleCount++;
        this.hayBales.splice(index, 1);
      }
      this.pKeyLatch = true;
      
    } else if (!activeKeys.P) {
      this.pKeyLatch = false;
    }

    if (this.getBaleInRangeIndex() !== -1) {
      this.pickupUI.innerHTML = 'Click P to pickup haybale';
      this.pickupUI.style.display = 'block';
    } else if (this.dropZone.isActive) {
      this.pickupUI.innerHTML = 'Click L to leave haybale';
      this.pickupUI.style.display = 'block';
    } else this.pickupUI.style.display = 'none';

    this.dropZone.update(t);

    const dropX = -15;
    const dropZ = -52.5;

    const dxDrop = this.wagon.x - dropX;
    const dzDrop = this.wagon.z - dropZ;
    this.distDrop = Math.sqrt(dxDrop * dxDrop + dzDrop * dzDrop);

    this.DROPZONE_RADIUS = 40.0;

    if (this.distDrop < this.DROPZONE_RADIUS) {
      this.dropZone.isActive = true;

      if (activeKeys.L && this.wagon.hayBaleCount > 0 && !this.wagon.lKeyLatch) {
        this.wagon.deliverHayBales();
        this.wagon.lKeyLatch = true;
      }
    } else {
      this.dropZone.isActive = false;
    }

    if (!activeKeys.L) {
      this.wagon.lKeyLatch = false;
    }

    const WAGON_RADIUS = 25.0;
    const FRONT_CONE_THRESHOLD = 0.93;

    const fwdX = -Math.sin(this.wagon.heading + Math.PI / 2);
    const fwdZ = -Math.cos(this.wagon.heading + Math.PI / 2);

    for (let i = 0; i < this.rocks.hitboxes.length; i++) {
      const rock = this.rocks.hitboxes[i];
      
      const wagonWorldX = this.wagon.x + 150;
      const wagonWorldZ = this.wagon.z - 150;

      const toRockX = rock.x - wagonWorldX;
      const toRockZ = rock.z - wagonWorldZ;
      const distRock = Math.sqrt(toRockX * toRockX + toRockZ * toRockZ);
      
      if (distRock < (rock.radius + WAGON_RADIUS)) {
        
        const dirToRockX = toRockX / distRock;
        const dirToRockZ = toRockZ / distRock;
        
        const dotProduct = (fwdX * dirToRockX) + (fwdZ * dirToRockZ);

        if (dotProduct > FRONT_CONE_THRESHOLD) {
          if (this.wagon.damageCooldown <= 0) {
            this.wagon.hp -= 20.0;
            this.wagon.damageCooldown = 2000;
            
            const overlap = (rock.radius + WAGON_RADIUS) - distRock;
            const bounceForce = overlap + 10.0; 
            
            this.wagon.x += (-dirToRockX) * bounceForce;
            this.wagon.z += (-dirToRockZ) * bounceForce;
            
            this.wagon.speed = 0; 
          }
          break;
        }
      }
    }

    this.wagon.update(deltaTime, activeKeys);

    const WALL_LIMIT = 222;

    const wagonWorldX = this.wagon.x + 150;
    const wagonWorldZ = this.wagon.z - 150;

    if (wagonWorldX > WALL_LIMIT) {
        this.wagon.x = WALL_LIMIT - 150 - 8.0;
        this.wagon.speed = 0;
    }
    if (wagonWorldX < -WALL_LIMIT) {
        this.wagon.x = -WALL_LIMIT - 150 + 8.0;
        this.wagon.speed = 0;
    }
    if (wagonWorldZ > WALL_LIMIT) {
        this.wagon.z = WALL_LIMIT + 150 - 8.0;
        this.wagon.speed = 0;
    }
    if (wagonWorldZ < -WALL_LIMIT) {
        this.wagon.z = -WALL_LIMIT + 150 + 8.0;
        this.wagon.speed = 0;
    }

    console.log(`Wagon world pos: (${wagonWorldX.toFixed(2)}, ${wagonWorldZ.toFixed(2)})`);

    for (let i = 0; i < this.barnHitboxes.length; i++) {
      const barn = this.barnHitboxes[i];
  
      const wagonWorldX = this.wagon.x + 150;
      const wagonWorldZ = this.wagon.z - 150;
  
      const toWallX = barn.x - wagonWorldX;
      const toWallZ = barn.z - wagonWorldZ;
      const distWall = Math.sqrt(toWallX * toWallX + toWallZ * toWallZ);
  
      if (distWall < (barn.radius + WAGON_RADIUS)) {
          const dirToWallX = toWallX / distWall;
          const dirToWallZ = toWallZ / distWall;
  
          const dotProduct = (fwdX * dirToWallX) + (fwdZ * dirToWallZ);
  
          if (dotProduct > FRONT_CONE_THRESHOLD) {
              const overlap = (barn.radius + WAGON_RADIUS) - distWall;
              const bounceForce = overlap + 5.0;
  
              this.wagon.x += (-dirToWallX) * bounceForce;
              this.wagon.z += (-dirToWallZ) * bounceForce;
              this.wagon.speed = 0;
              break;
          }
      }
  }
  
    
    this.fps = Math.round(1000 / deltaTime);
    
    if (this.grass) this.grass.update(this.shaderTime);
  }

  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    if (this.displayAxis) this.axis.display();

    this.setDefaultAppearance();

    // ---- BEGIN Primitive drawing section

    // this.pushMatrix();
    // this.sphere.display();
    // this.popMatrix();

    // Things without shaders

    this.pushMatrix();
    this.flora.display();
    this.popMatrix();

    this.pushMatrix();
    const wagonWorldX = this.wagon.x + 150;
    const wagonWorldZ = this.wagon.z - 150;
    const centerGroundY = this.terrain.getElevation(wagonWorldX, wagonWorldZ);

    const fwdX = -Math.sin(this.wagon.heading + Math.PI / 2);
    const fwdZ = -Math.cos(this.wagon.heading + Math.PI / 2);
    
    const rightX = -fwdZ;
    const rightZ = fwdX;

    const SAMPLE_DIST = 5.0; 
    
    const frontY = this.terrain.getElevation(wagonWorldX + fwdX * SAMPLE_DIST, wagonWorldZ + fwdZ * SAMPLE_DIST);
    const backY = this.terrain.getElevation(wagonWorldX - fwdX * SAMPLE_DIST, wagonWorldZ - fwdZ * SAMPLE_DIST);
    const rightY = this.terrain.getElevation(wagonWorldX + rightX * (SAMPLE_DIST / 2), wagonWorldZ + rightZ * (SAMPLE_DIST / 2));
    const leftY = this.terrain.getElevation(wagonWorldX - rightX * (SAMPLE_DIST / 2), wagonWorldZ - rightZ * (SAMPLE_DIST / 2));

    const targetPitch = Math.atan2(frontY - backY, SAMPLE_DIST * 2);
    const targetRoll = Math.atan2(rightY - leftY, SAMPLE_DIST); 

    const targetY = (frontY + backY + centerGroundY) / 3.0; 

    if (this.wagon.currentPitch === undefined) this.wagon.currentPitch = 0;
    if (this.wagon.currentRoll === undefined) this.wagon.currentRoll = 0;
    if (this.wagon.currentY === undefined) this.wagon.currentY = targetY;

    this.wagon.currentPitch += (targetPitch - this.wagon.currentPitch) * 0.1;
    this.wagon.currentRoll += (targetRoll - this.wagon.currentRoll) * 0.1;
    this.wagon.currentY += (targetY - this.wagon.currentY) * 0.15;

    this.translate(wagonWorldX, this.wagon.currentY, wagonWorldZ);
    this.rotate(this.wagon.heading, 0, 1, 0);
    this.rotate(-this.wagon.currentPitch, 0, 0, 1);
    this.rotate(this.wagon.currentRoll, 1, 0, 0);
    this.rotate(-Math.PI / 2, 0, 1, 0);

    this.wagon.display();
    this.popMatrix();

    this.pushMatrix();
    this.translate(0, -0.5, 0);
    this.rocks.display();
    this.popMatrix();

    this.pushMatrix();
    this.translate(this.barnX, this.terrain.getElevation(this.barnX, this.barnZ) + 5, this.barnZ);
    const barnActive = this.distDrop < this.DROPZONE_RADIUS && this.wagon.hayBaleCount > 0;
    this.barn.display(barnActive);
    this.popMatrix();

    // Things with shaders
    this.pushMatrix();
    this.clouds.display();
    this.popMatrix();

    this.pushMatrix();
    this.sun.display();
    this.popMatrix();

    this.pushMatrix();
    this.terrain.display();
    this.popMatrix();

    this.pushMatrix();
    const FENCE_LIMIT = 251;
    const FENCE_STEP = 10;

    for (let x = -FENCE_LIMIT + 6; x <= FENCE_LIMIT -3; x += FENCE_STEP) {
        this.pushMatrix();
        const y = -15.0;
        this.translate(x, y, -FENCE_LIMIT);
        this.scale(1, 4, 1);
        this.fence.display();
        this.popMatrix();

        this.pushMatrix();
        const y2 = -15.0;
        this.translate(x, y2, FENCE_LIMIT);
        this.scale(1, 4, 1);
        this.fence.display();
        this.popMatrix();
    }

    for (let z = -FENCE_LIMIT + 6;z <= FENCE_LIMIT - 3; z += FENCE_STEP) {
        this.pushMatrix();
        const y = -15.0;
        this.translate(-FENCE_LIMIT, y, z);
        this.rotate(Math.PI / 2, 0, 1, 0);
        this.scale(1, 4, 1);
        this.fence.display();
        this.popMatrix();

        this.pushMatrix();
        const y2 = -15.0;
        this.translate(FENCE_LIMIT, y2, z);
        this.rotate(Math.PI / 2, 0, 1, 0);
        this.scale(1, 4, 1);
        this.fence.display();
        this.popMatrix();
    }
    this.popMatrix();

    this.pushMatrix();
    const renderDropX = 120;
    const renderDropZ = -202.5;
    const dropY = this.terrain.getElevation(renderDropX, renderDropZ);
    this.translate(renderDropX, dropY, renderDropZ);
    this.dropZone.display();
    this.popMatrix();

    this.pushMatrix();
    for (let i = 0; i < this.hayBales.length; i++) {
      this.hayBales[i].display(this.wagon.x + 150, this.wagon.z - 150, this.globalTime);
    }
    this.popMatrix();

    if (this.grass) {
      this.pushMatrix();
      this.grass.display();
      this.popMatrix();
    }

    this.heartHUD.display(this.wagon.hp);
    
    this.setActiveShader(this.defaultShader);

    // ---- END Primitive drawing section
  }
}
