# All Men Must Die (Valar Morghulis): a 2D arcade game in C/C++ and OpenGL

**What it is:** a small fan-made arcade game. You are a dragon: catch falling dragon eggs, dodge poison clouds, beat the Night King, then fight through the zombies. I first built it in 2018 as a first-year university project in C with the iGraphics library. In 2026 I rebuilt it into a properly packaged cross-platform release.

| | |
|---|---|
| Type | Solo project: 2018 original, 2026 rebuild |
| Stack | C/C++, OpenGL with freeglut, CMake/CPack, GitHub Actions CI, Windows installer, `.deb` |
| Code | github.com/tanim913/Valar_Morghulis |

## The 2026 rebuild
- A CMake build with tests, for **Windows and Linux**.
- **Release engineering that works on a clean machine:**
  - the Ubuntu package is built in an Ubuntu 20.04 container, so it runs on 20.04 and newer;
  - freeglut is linked into the game, and it links plain libGL, so a fresh Ubuntu needs nothing extra;
  - a Windows setup.exe and a ZIP.
- **CI install test:** a job installs the package and runs the game on a virtual screen with GLX, and reports why it failed if it doesn't start.

**Skills shown:** C/C++ game loop and rendering · OpenGL · CMake/CPack packaging · CI for native apps
