import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// --- Scene & Core ---
let scene, camera, renderer, controls, composer;
let raycaster = new THREE.Raycaster();
let moveRaycaster = new THREE.Raycaster(); // For floor collision
let mouse = new THREE.Vector2();

// --- State & Objects ---
let interactiveObjects = [];
let collidableMeshes = [];
const worldLabels = []; // Array of { element: HTML, object: 3D_Mesh }
let isPointerLocked = false;
let isAnimatingCamera = true; // Block controls during cinematic/fly-to anims

// --- Movement & Physics ---
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
const speed = 400.0; // Acceleration (Increased for huge/slow model)
const mass = 10.0; // Damping factor (Less damping = faster max speed)
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let moveUp = false;
let moveDown = false;
let prevTime = performance.now();


// --- DOM Elements ---
const loaderEl = document.getElementById('loader');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const enterBtn = document.getElementById('enter-btn');
const uiLayer = document.getElementById('ui-layer');
const labelsLayer = document.getElementById('labels-layer');
const crosshair = document.querySelector('.crosshair');
const backBtn = document.getElementById('back-btn');

// Popups
const popupLayer = document.getElementById('popup-layer');
const closePopupBtn = document.getElementById('close-popup-btn');
const videoContainer = document.getElementById('video-container');
const infoContainer = document.getElementById('info-container');
const videoPlayer = document.getElementById('video-player');
const infoTitle = document.getElementById('info-title');
const infoDesc = document.getElementById('info-desc');
const infoLink = document.getElementById('info-link');

// --- Initialization ---
init();
animate();

function init() {
    // 1. Setup Scene & Camera
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);
    scene.fog = new THREE.Fog(0x050505, 10, 50);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    // Start camera far away for cinematic entrance
    camera.position.set(0, 10, 20);

    // 2. Setup Renderer (Premium Settings)
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2 for perf
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // --- Post-Processing Details ---
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
    bloomPass.threshold = 0.2; // Lower threshold to make more items glow
    bloomPass.strength = 1.8; // Increased for extra highlight glow
    bloomPass.radius = 0.8;


    composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // 3. Lighting (Cinematic)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 3.0); // Increased intensity
    dirLight.position.set(20, 30, 20); // Moved higher and further for better coverage
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 150; // Increased far plane
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    dirLight.shadow.bias = -0.0001;
    scene.add(dirLight);

    const spotLight = new THREE.SpotLight(0x00ffff, 5);
    spotLight.position.set(0, 5, 0);
    spotLight.angle = Math.PI / 4;
    spotLight.penumbra = 0.5;
    scene.add(spotLight);

    // 4. Controls Setup (PointerLock)
    controls = new PointerLockControls(camera, document.body);
    scene.add(controls.getObject());

    controls.addEventListener('lock', function () {
        isPointerLocked = true;
        if (!isAnimatingCamera) uiLayer.classList.remove('hidden');
    });

    controls.addEventListener('unlock', function () {
        isPointerLocked = false;
        uiLayer.classList.add('hidden');
        if (!isAnimatingCamera && popupLayer.classList.contains('hidden')) {
            // Show enter button again if user hit escape outside of cinematic
            enterBtn.classList.remove('hidden');
            enterBtn.innerText = "Resume Experience";
            loaderEl.classList.remove('hidden');
            loaderEl.style.opacity = 1;
            loaderEl.style.background = "rgba(5,5,5,0.8)";
        }
    });

    // 5. Load Model
    loadModel();

    // 6. Event Listeners
    window.addEventListener('resize', onWindowResize);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('click', onClick);
    enterBtn.addEventListener('click', startExperience);
    backBtn.addEventListener('click', exitFocusMode);
    closePopupBtn.addEventListener('click', closePopup);
}

function loadModel() {
    const loadingManager = new THREE.LoadingManager();
    loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
        const progress = (itemsLoaded / itemsTotal) * 100;
        progressBar.style.width = progress + '%';
        progressText.innerText = Math.round(progress) + '%';
    };

    loadingManager.onLoad = () => {
        setTimeout(() => {
            enterBtn.classList.remove('hidden');
            gsap.to(enterBtn, { opacity: 1, y: 0, duration: 1, ease: "power3.out" });
        }, 500);
    };

    const loader = new GLTFLoader(loadingManager);

    // Optional Draco Compression if available in model


    // Optional Draco Compression if available in model
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    loader.setDRACOLoader(dracoLoader);

    loader.load('models/vision_2036_exhibition_booth/scene.gltf', (gltf) => {
        const booth = gltf.scene;

        // --- 1. Fix Huge Scale ---
        // Many imported Sketchfab/Blender models are 10x-100x bigger than standard Three.js units (meters).
        booth.scale.set(0.05, 0.05, 0.05);

        scene.add(booth);

        booth.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                // Fix material for ACESFilmic & Colors
                if (child.material) {

                    // --- 3. Fix Black & White Models ---
                    // Sometimes GLTFs load pure white/black if the encoding or material properties are wrong
                    // Force the base color to be visible:
                    child.material.color = new THREE.Color(0xffffff);

                    if (child.material.map) {
                        child.material.map.encoding = THREE.sRGBEncoding;
                        child.material.needsUpdate = true;
                    } else if (child.material.name && child.material.name.toLowerCase().includes('glass')) {
                        child.material.transparent = true;
                        child.material.opacity = 0.5;
                    }

                    // Slight emissive boost for screens/posters based on name
                    const name = child.name.toLowerCase();
                    if (name.includes('screen') || name.includes('poster') || name.includes('panel') || name.includes('laptop') || name.includes('macbook')) {
                        interactiveObjects.push(child);
                        
                        if (name.includes('laptop') || name.includes('macbook')) {
                            child.userData.isLaptop = true;
                        }

                        // Save original emissive color for hover effect
                        child.userData.originalEmissive = child.material.emissive ? child.material.emissive.clone() : new THREE.Color(0x000000);

                        // Add permanent pulsating glow to base material to signify it's interactive
                        gsap.to(child.material.emissive, {
                            r: 0.15, g: 0.35, b: 0.35,
                            duration: 1.5,
                            yoyo: true,
                            repeat: -1,
                            ease: "sine.inOut"
                        });

                        // Create HTML Label
                        const labelEl = document.createElement('div');
                        labelEl.className = 'world-label';
                        labelEl.innerText = 'i';
                        labelsLayer.appendChild(labelEl);

                        // Store reference for animate loop
                        worldLabels.push({ element: labelEl, object: child });
                    }

                    // Add floor/walls to collidable
                    if (name.includes('floor') || name.includes('wall') || name.includes('collider')) {
                        collidableMeshes.push(child);
                    }
                }
            }
        });

        if (collidableMeshes.length === 0) {
            booth.traverse(c => { if (c.isMesh) collidableMeshes.push(c); });
        }

        // --- 4. Add Interactive "Visit Website" Button Mesh ---
        const btnGeo = new THREE.BoxGeometry(1.5, 0.4, 0.1);
        const btnMat = new THREE.MeshStandardMaterial({ 
            color: 0x00ffff, 
            emissive: 0x008888, 
            transparent: true, 
            opacity: 0.8 
        });
        const siteBtn = new THREE.Mesh(btnGeo, btnMat);
        siteBtn.position.set(0, 1.3, -2); // Near floor in front
        siteBtn.name = "website_button";
        interactiveObjects.push(siteBtn);
        scene.add(siteBtn);

        // Label for the button
        const labelEl = document.createElement('div');
        labelEl.className = 'world-label clickable-link';
        labelEl.innerText = 'Visit Website';
        labelsLayer.appendChild(labelEl);
        worldLabels.push({ element: labelEl, object: siteBtn });

    }, undefined, (error) => {

        console.error("Error loading model:", error);
        progressText.innerText = "Error Loading Model";
        progressText.style.color = "red";
    });
}

function startExperience() {
    // Hide loader
    gsap.to(loaderEl, {
        opacity: 0,
        duration: 1,
        onComplete: () => {
            loaderEl.classList.add('hidden');
        }
    });

    // Request pointer lock
    controls.lock();

    // Cinematic Camera Entrance Animation
    isAnimatingCamera = true;

    // Reset controls position slightly behind desired start
    controls.getObject().position.set(0, 10, 15);

    // Animate to main floor position
    gsap.to(controls.getObject().position, {
        x: 0,
        y: 1.7, // Eye level
        z: 3,   // Inside booth
        duration: 3,
        ease: "power3.inOut",
        onComplete: () => {
            isAnimatingCamera = false;
            uiLayer.classList.remove('hidden');
        }
    });
}

// --- Interaction Logic ---
let hoveredObject = null;

function onMouseMove(event) {
    if (!isPointerLocked || isAnimatingCamera) return;

    // Raycast from center of screen (crosshair)
    mouse.x = 0;
    mouse.y = 0;
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(interactiveObjects, false);

    if (intersects.length > 0) {
        const object = intersects[0].object;

        if (hoveredObject !== object) {
            // Reset previous
            if (hoveredObject) resetHover(hoveredObject);

            // Set new hover
            hoveredObject = object;
            applyHover(hoveredObject);
        }
    } else {
        if (hoveredObject) {
            resetHover(hoveredObject);
            hoveredObject = null;
        }
    }
}

function applyHover(object) {
    crosshair.classList.add('interactive');

    // Animate Emissive Glow STRONGER
    if (object.material && object.material.emissive) {
        gsap.to(object.material.emissive, {
            r: 0.4, g: 0.8, b: 0.8, // Brighter Cyan tint glow
            duration: 0.3
        });
    }
}


function resetHover(object) {
    crosshair.classList.remove('interactive');

    // Reset Emissive
    if (object.material && object.material.emissive && object.userData.originalEmissive) {
        gsap.to(object.material.emissive, {
            r: object.userData.originalEmissive.r,
            g: object.userData.originalEmissive.g,
            b: object.userData.originalEmissive.b,
            duration: 0.3
        });
    }
}

let originalCamState = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() };

function onClick() {
    if (!isPointerLocked || isAnimatingCamera || !hoveredObject) return;

    const name = hoveredObject.name.toLowerCase();

    if (name.includes("website_button")) {
        window.open('https://hitanshparikh.tech', '_blank');
        return;
    }
    if (hoveredObject.userData.isLaptop) {
        window.open('https://hitanshparikh.github.io', '_blank');
        return;
    }


    // Mock Analytics Tracking
    trackInteraction(name, "click");

    // Save current state to return later
    originalCamState.position.copy(controls.getObject().position);
    originalCamState.quaternion.copy(camera.quaternion);

    isAnimatingCamera = true;
    controls.unlock(); // Unlock to show cursor for UI interaction
    uiLayer.classList.add('hidden'); // Hide crosshair

    // Calculate a point slightly in front of the object
    const box = new THREE.Box3().setFromObject(hoveredObject);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    // Simple lookAt target
    const targetPos = center.clone();
    targetPos.z += (size.z > 0.5 ? size.z * 1.5 : 2); // Stand in front
    targetPos.y = center.y; // Match height

    // Animate Camera to object
    gsap.to(controls.getObject().position, {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
            camera.lookAt(center);
        },
        onComplete: () => {
            showPopupUI(name);
        }
    });
}

function showPopupUI(objName) {
    popupLayer.classList.remove('hidden');
    backBtn.classList.remove('hidden');

    // Reset contents
    videoContainer.classList.add('hidden');
    infoContainer.classList.add('hidden');

    if (objName.includes("screen")) {
        videoContainer.classList.remove('hidden');
        videoPlayer.play().catch(e => console.log("Auto-play prevented", e));
    } else if (objName.includes("poster") || objName.includes("panel")) {
        infoContainer.classList.remove('hidden');
        infoTitle.innerText = "Vision 2036 Feature";
        infoDesc.innerText = "Explore the cutting-edge innovations presented at this futuristic panel. Experience the next level of immersive technology.";
        infoLink.href = "https://example.com";
    }
}

function closePopup() {
    popupLayer.classList.add('hidden');
    videoPlayer.pause();
    // Don't fly back automatically, wait for user to hit Back
}

// --- Analytics Mock ---
function trackInteraction(objectName, interactionType) {
    const timestamp = new Date().toISOString();
    console.log(`[Analytics] ${timestamp} | User ${interactionType} on: ${objectName}`);
    // Here you would normally send to a backend:
    // fetch('/api/track', { method: 'POST', body: JSON.stringify({ event: interactionType, object: objectName }) });
}

function exitFocusMode() {
    closePopup();
    backBtn.classList.add('hidden');

    // Fly back to original position
    gsap.to(controls.getObject().position, {
        x: originalCamState.position.x,
        y: originalCamState.position.y,
        z: originalCamState.position.z,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
            // Smoothly interpolate rotation back
            // Simplest way is let lookAt transition to original quaternion, but complex with GSAP.
            // We'll just snap rotation on lock for now, or use slerp in render loop.
        },
        onComplete: () => {
            camera.quaternion.copy(originalCamState.quaternion);
            isAnimatingCamera = false;
            // Relock pointer to resume play
            controls.lock();
        }
    });
}

// --- Input Handling ---
function onKeyDown(event) {
    if (isAnimatingCamera) return;
    switch (event.code) {
        case 'ArrowUp':
        case 'KeyW': moveForward = true; break;
        case 'ArrowLeft':
        case 'KeyA': moveLeft = true; break;
        case 'ArrowDown':
        case 'KeyS': moveBackward = true; break;
        case 'ArrowRight':
        case 'KeyD': moveRight = true; break;
        case 'KeyE': moveUp = true; break;
        case 'KeyQ': moveDown = true; break;
    }
}


function onKeyUp(event) {
    switch (event.code) {
        case 'ArrowUp':
        case 'KeyW': moveForward = false; break;
        case 'ArrowLeft':
        case 'KeyA': moveLeft = false; break;
        case 'ArrowDown':
        case 'KeyS': moveBackward = false; break;
        case 'ArrowRight':
        case 'KeyD': moveRight = false; break;
        case 'KeyE': moveUp = false; break;
        case 'KeyQ': moveDown = false; break;
    }
}


function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

// --- Render Loop ---
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - prevTime) / 1000;

    if (isPointerLocked && !isAnimatingCamera) {

        // Physics / Velocity Damping
        velocity.x -= velocity.x * mass * delta;
        velocity.z -= velocity.z * mass * delta;

        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize(); // consistent diagonal movement

        if (moveForward || moveBackward) velocity.z -= direction.z * speed * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * speed * delta;

        // Apply movement
        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);

        // Vertical Movement
        if (moveUp) controls.getObject().position.y += 20.0 * delta;
        if (moveDown) controls.getObject().position.y -= 20.0 * delta;

        // Floor collision basic prevention (prevent sinking below ground)
        if (controls.getObject().position.y < 0.5) {
            velocity.y = 0;
            controls.getObject().position.y = 0.5;
        }
    }


    // Update 3D World HTML Labels
    worldLabels.forEach(label => {
        // Get world position of the object's center point
        const vec = new THREE.Vector3();
        label.object.geometry.computeBoundingBox();
        label.object.geometry.boundingBox.getCenter(vec);
        label.object.localToWorld(vec); // Convert local center to world space

        // Project 3D vector to 2D screen space
        vec.project(camera);

        // Check if object is behind camera
        if (vec.z > 1) {
            label.element.style.display = 'none';
        } else {
            label.element.style.display = 'flex';

            // Map to Screen Coordinates
            const x = (vec.x * 0.5 + 0.5) * window.innerWidth;
            const y = -(vec.y * 0.5 - 0.5) * window.innerHeight;

            label.element.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;

            // Fade out when close or when camera animating
            if (isAnimatingCamera) {
                label.element.style.opacity = '0';
            } else {
                label.element.style.opacity = '0.8';
            }
        }
    });

    prevTime = time;
    // renderer.render(scene, camera); // Replace with composer
    composer.render();
}
