# 🌟 Vision 2036 | 3D Virtual Exhibition Booth

[![Three.js](https://img.shields.io/badge/Three.js-r149-black?style=for-the-badge&logo=threedotjs)](https://threejs.org/)
[![GSAP](https://img.shields.io/badge/Animations-GSAP-green?style=for-the-badge&logo=greensock)](https://gsap.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

An immersive, interactive **3D Virtual Exhibition Booth** experience built using **Three.js** and **GSAP**. Step into the future with smooth cinematic transitions, dynamic lighting, and real-time interactive nodes.

---

## ✨ Features

*   **🚶‍♂️ First-Person Navigation**: Walk through the space naturally with standard **WASD** and **Mouse Look** controls.
*   **🎥 Cinematic Entrance**: High-end smooth camera animations that draw users deep into the booth immediately on launch.
*   **🌟 Interactive Nodes (GLTF Display)**: Dynamic 3D labels overlayed into HTML screen space highlighting interactable pan                                 els.
*   **📺 Multimedia Popups**: Click screens to trigger automated zoom animations and view rich content or stream video instantly.
*   **✨ Advanced Post-Processing**: Enabled with **UnrealBloomPass** for realistic ambient particle glowing & futuristic dark-mode aesthetics.
*   **⚡ Optimized Assets**: Configured with capping frame pixel ratios + optional **Draco mesh compression** support.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Core 3D Engine** | [Three.js](https://threejs.org/) | Renders the immersive environment, lighting, and materials. |
| **Animation System** | [GSAP](https://gsap.com/) | Smooth cameras, UI transitions, and lighting pulses. |
| **Styling** | Vanilla CSS3 | Glassmorphism dashboard panel interfaces & glow headers. |
| **Asset Loading** | GLTFLoader + Draco | Highly optimized memory usage for complex geometric meshes. |

---

## 🚀 Getting Started

Since this project utilizes **ES6 Modules**, you must serve it via a local web server to bypass CORS policy restrictions.

### 🔌 Option 1: VS Code Live Server (Easiest)
1. Open this folder in **VS Code**.
2. Install the **Live Server** extension.
3. Click **"Go Live"** in the bottom right corner.

### 🔌 Option 2: Python (Instant)
```bash
# Python 3.x
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your browser.

---

## 🎮 Controls

| Keys | Action |
| :---: | :--- |
| **W A S D** | Move Forward / Left / Backward / Right |
| **Mouse Drag / Look** | Look Around |
| **Left Click** | Interact with Glowing Displays / Links |
| **ESC** | Unlock Mouse Control |

---

## 📁 Repository Structure
```text
virtual-booth/
├── css/             # Glassmorphic themes & loaders
├── js/              # Core Three.js render loops & controls
├── models/          # 3D .gltf & GLB mesh archives
└── index.html       # Experience landing layout
```

---

<p align="center">
  <sub>Developed by HiVizStudios for pure interactive 3D spaces.</sub>
</p>
