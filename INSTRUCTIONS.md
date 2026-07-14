# Installation & Execution Instructions

This guide provides step-by-step instructions on how to set up, run, and play the **3D Interactive Wagon Game** on your local machine.

---

## Prerequisites

To run this project, make sure you have:
* **Operating System:** Linux, macOS, or Windows.
* **Web Browser:** Any modern browser supporting WebGL (Chrome, Firefox, Safari, Edge).
* **Local Web Server:** Because this project utilizes ES6 modules and dynamically fetches assets (OBJ models, shaders, textures), the browser will block requests if the HTML files are opened directly via the filesystem (`file://` protocol) due to CORS security policies. You **must** serve it using a local HTTP server.

---

## Project Structure

Key paths in this repository:
* [src/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src) — The main source directory.
  * [src/index.html](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/index.html) — Entry point of the web application.
  * [src/main.js](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/main.js) — Application bootstrap and setup.
  * [src/MyScene.js](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/MyScene.js) — Main WebWebGL rendering scene loop.
  * [src/barn/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/barn), [src/wagon/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/wagon), [src/hud/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/hud), [src/sky/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/sky) — Component subfolders.
  * [src/textures/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/textures), [src/shaders/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/shaders), [src/models/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/models) — Asset directories used directly by the code.
* [lib/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/lib) — WebCGF library dependencies, including the core rendering framework and external OBJ model loader.
* [screenshots/](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/screenshots) — Screenshots and video demonstration for project showcase.

---

## Serving & Running the Project

You can use any of the following methods to spin up a local development server at the root of the project:

### Method A: VS Code "Live Server" Extension (Recommended)
1. Open the repository folder `/home/vasco/faculdade/3y-feup/CG/cg-t06-g01` in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if you haven't already.
3. Open [src/index.html](file:///home/vasco/faculdade/3y-feup/CG/cg-t06-g01/src/index.html) in the editor.
4. Click the **"Go Live"** button in the bottom status bar, or right-click `index.html` and select **"Open with Live Server"**.
5. Your default browser will launch and navigate to the game automatically.

### Method B: Python (Terminal)
If you have Python installed, you can launch a simple HTTP server instantly.
Run the following command in your terminal from the project's root folder:
```bash
python3 -m http.server 8080
```
Then, open your browser and navigate to:
[http://localhost:8080/src/](http://localhost:8080/src/)

### Method C: Node.js (Terminal)
If you have Node.js installed, you can use `npx serve`:
```bash
npx serve .
```
Then, open your browser and navigate to the URL printed in the console (usually `http://localhost:3000`), and click the `src/` folder.

---

## Gameplay Controls

| Key | Action |
| :---: | :--- |
| **W** | Accelerate wagon forward |
| **S** | Brake / Reverse wagon |
| **A** | Steer wagon Left |
| **D** | Steer wagon Right |
| **P** | Pick up a nearby Hay Bale |
| **L** | Deliver Hay Bales to the Barn Drop Zone |
| **F** | Toggle Camera Mode (Follow Camera / Free Camera) |
