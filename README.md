# Interactive 3D WebGL Wagon Game

An interactive 3D WebGL game built using vanilla JavaScript and the WebCGF framework. The player controls a detailed horse-drawn wagon navigating a procedurally generated terrain. The objective is to collect hay bales and deliver them to a barn's drop zone while managing health, avoiding obstacles (like rocks), and battling time limits, all tracked by an integrated HUD and custom WebGL shaders.

> **Academic Context:** This project was developed in an academic environment at the Faculty of Engineering of the University of Porto (FEUP) for the **Computer Graphics** (*Computação Gráfica* - CG) course. Co-developed in a team of 3 students. Developed by Vasco Gonçalves, Catarina Bastos, and Martim Neves.

---

## Tech Stack

* **Programming Language:** Vanilla JavaScript (ES6 Modules)
* **Graphics Library:** WebCGF (Computer Graphics Framework for WebGL)
* **Styling & UI:** HTML5 Canvas, Vanilla CSS, dat.GUI
* **Shaders:** GLSL (OpenGL Shading Language) for custom vertex and fragment shaders
* **3D Assets:** Wavefront OBJ model loading and custom procedural geometries

---

## My Contributions & Key Features Developed

I designed and engineered the core rendering systems, procedural environment generation, physics/collision models, and user interface controls:

* **Sun Layer & Custom Shaders:**
  * Implemented the **Sun Shader** using GLSL fragment shaders to draw a dynamic, glowing sun on the sky dome.
  * Designed the **Grass Shader** to simulate wind-blown grass blades via vertex wave displacement based on time uniform variables.
  * Authored the vertical translation and color pulsing shader animation for the target markers indicating nearby hay bales.
* **Initial Terrain Generation:**
  * Developed the procedural height-map generation algorithm using noise-based displacement to create a natural, rolling hill terrain layout.
  * Mapped textures dynamically depending on height values to construct paths, dirt roads, and grassy fields.
* **Camera & View Control Matrix:**
  * Coded the dual-camera configuration: a standard **Follow Camera** mode that automatically computes the viewing matrix relative to the wagon's position and orientation, and a **Free Camera** mode for free scene navigation.
  * Handled look-at vector computations to maintain camera tracking lock during movement.
* **Hitboxes & Obstacle Collision:**
  * Created the collision detection engine for environment items (rocks and barns) using custom boundary spheres and bounding box hitboxes.
  * Utilized the vector dot product to evaluate immediate overlap and direction, preventing the wagon from passing through solid obstacles and applying damage on impact.
* **Fences & Horse Textures:**
  * Engineered procedural fence placement along paths.
  * Tailored horse models with custom coordinate texture mapping to align the wagon harness realistically.
* **UI & dat.GUI Integration:**
  * Designed the health/score dashboard using custom shaders to render health bars, and configured dat.GUI inputs to control lighting parameters, helper coordinates, and physics variables.
* **Bug Fixes & Code Optimization:**
  * Patched camera jitter bugs, optimized GPU memory allocations during grass field instantiation (rendering 100,000+ grass blades), and resolved git conflict regressions.

---

## System Architecture & Rendering Loop

The application follows a component-based rendering architecture managed by the WebCGF application run loop. The main `MyScene` controller manages the graphics pipeline, lighting variables, and camera configurations, dispatching model coordinates and shader bindings sequentially:

```text
               +-----------------------------+
               |      WebCGF Application     |
               +-----------------------------+
                              |
                              v
               +-----------------------------+
               |        MyScene Loop         |
               +-----------------------------+
                              |
         +--------------------+--------------------+
         |                    |                    |
         v                    v                    v
  +--------------+     +--------------+     +--------------+
  |    Update    |     |   Camera     |     |   Display    |
  | (every tick) |     |  Controller  |     | (every frame)|
  +--------------+     +--------------+     +--------------+
         |                    |                    |
         v                    v                    v
  * Wagon physics      * Follow camera      * Bind default shaders
  * Cloud offset       * Free camera        * Render terrain & grass
  * Health / Score     * Active camera      * Render Wagon & Horses
  * Animation clocks     matrix update      * Render Barn & Fences
                                            * Render Sky, Clouds & Sun
                                            * Render HUD & UI overlays
```

---

## Media Showcase

### 1. Scene Overview
A wide view of the procedurally generated terrain, dynamic sky, and scatter flora/rocks.
![Scene Overview](screenshots/project-t06g01-1.png)

### 2. Terrain & Flora Details
Close-up of flowers, rocks, and the pathway textured onto the height-mapped landscape.
![Flora Details](screenshots/project-t06g01-2.png)

### 3. Player Vehicle (Wagon Close-Up)
Highly detailed 3D wagon with texture mappings and structural details.
![Wagon Close-Up](screenshots/project-t06g01-3.png)

### 4. Custom Shader Animations
Demonstration of wind-blown grass and arrow pulsing animations using GLSL shaders.
![Shader Animations](screenshots/project-t06g01-4.gif)

### 5. Video Demonstration
Watch a full walkthrough of the gameplay, including wagon driving physics, picking up hay bales, and scoring systems:
* **[Watch Gameplay Demonstration (demo.mp4)](screenshots/demo.mp4)**

---

## Authors

* **Vasco Gonçalves** (up202305513) — Portfolio Author
* Catarina Bastos (up202307631)
* Martim Neves (up202305501)

---

## Getting Started

To serve and run this project locally, please refer to the execution guide:
* **[View Serving & Running Instructions](./INSTRUCTIONS.md)**
