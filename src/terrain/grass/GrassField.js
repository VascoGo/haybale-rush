import { CGFobject, CGFappearance, CGFshader, CGFtexture } from "../../../lib/CGF.js";

class GrassChunk extends CGFobject {
    constructor(scene, vertices, indices, normals, texCoords) {
        super(scene);
        this.vertices = vertices;
        this.indices = indices;
        this.normals = normals;
        this.texCoords = texCoords;
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class GrassField extends CGFobject {
    constructor(scene, terrain, count = 15000, spread = 250) {
        super(scene);
        
        this.segments = 2;
        this.height = 1.0;
        this.baseWidth = 0.12;
        this.taper = 0.85;
        this.bend = 0.35;

        this.shader = new CGFshader(scene.gl, 'shaders/grass/grass.vert', 'shaders/grass/grass.frag');
        this.shader.setUniformsValues({
            uWindStrength: 0.25,
            uWindFreq: 2.0,
            uWindDir: [1.0, 0.3],
            uTime: 0.0,
        });
        
        this.material = new CGFappearance(scene);
        
        const grassTexture = new CGFtexture(scene, "textures/grass/blade.jpg");
        this.material.setTexture(grassTexture);
        
        this.chunks = [];
        this.buildMergedGeometry(terrain, count, spread);
    }

    buildMergedGeometry(terrain, count, spread) {
        let currentVertices = [];
        let currentIndices = [];
        let currentNormals = [];
        let currentTexCoords = [];
        let vertexOffset = 0;
    
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * spread * 2;
            const z = (Math.random() - 0.5) * spread * 2;
    
            const noiseVal = terrain.getNoiseMapValue(x, z);

            const t = Math.max(
                0,
                Math.min(1, (noiseVal - 0.1) / (0.7 - 0.1))
            );
            
            const blendFactor = t * t * (3 - 2 * t);
            
            if (blendFactor < 0.5) continue;
    
            const y = terrain.getElevation(x, z);
            const rotY = Math.random() * Math.PI * 2;
            const scale = 0.7 + Math.random() * 0.6;
            
            const cosR = Math.cos(rotY);
            const sinR = Math.sin(rotY);
    
            if (vertexOffset >= 60000) {
                this.chunks.push(new GrassChunk(this.scene, currentVertices, currentIndices, currentNormals, currentTexCoords));
                currentVertices = []; currentIndices = []; currentNormals = []; currentTexCoords = [];
                vertexOffset = 0;
            }

            const startIdx = vertexOffset;

            for (let s = 0; s <= this.segments; s++) {
                const t = s / this.segments;
                const w = this.baseWidth * (1 - this.taper * t);
                const offsetX = this.bend * t * t;
                const localY = this.height * t;

                const nx = -sinR;
                const ny = 0;
                const nz = cosR;

                let lx = (-w + offsetX) * scale;
                let ly = localY * scale;
                let lz = 0;

                currentVertices.push(
                    lx * cosR - lz * sinR + x,
                    ly + y,
                    lx * sinR + lz * cosR + z
                );
                currentNormals.push(nx, ny, nz);
                currentTexCoords.push(0, 1 - t);

                let rx = (w + offsetX) * scale;
                let ry = localY * scale;
                let rz = 0;

                currentVertices.push(
                    rx * cosR - rz * sinR + x,
                    ry + y,
                    rx * sinR + rz * cosR + z
                );
                currentNormals.push(nx, ny, nz);
                currentTexCoords.push(1, 1 - t);

                vertexOffset += 2;
            }

            for (let s = 0; s < this.segments; s++) {
                const bl = startIdx + s * 2;
                const br = startIdx + s * 2 + 1;
                const tl = startIdx + (s + 1) * 2;
                const tr = startIdx + (s + 1) * 2 + 1;

                currentIndices.push(bl, br, tl, br, tr, tl);
            }
        }

        if (vertexOffset > 0) {
            this.chunks.push(new GrassChunk(this.scene, currentVertices, currentIndices, currentNormals, currentTexCoords));
        }
    }

    update(time) {
        this.shader.setUniformsValues({ uTime: time });
    }

    display() {
        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        this.material.apply();
        this.scene.setActiveShaderSimple(this.shader);

        for (let chunk of this.chunks) {
            chunk.display(); 
        }

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
    }
}