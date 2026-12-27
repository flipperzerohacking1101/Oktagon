
import * as THREE from "three";

// =====================================
// GAME VARIABLES
// =====================================

let scene;
let camera;
let renderer;
let animationId;

let fighter1;
let fighter2;

let gameRunning = false;
let gamePaused = false;

let clock;

// =====================================
// CREATE ARENA
// =====================================

function createArena() {

    const floorGeometry = new THREE.CylinderGeometry(
        8, 8, 0.3, 8
    );

    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x252a35,
        roughness: 0.8
    });

    const floor = new THREE.Mesh(
        floorGeometry,
        floorMaterial
    );

    floor.position.y = -0.15;
    scene.add(floor);

    // Octagon canvas

    const canvasGeometry = new THREE.CircleGeometry(
        7.7, 8
    );

    const canvasMaterial = new THREE.MeshStandardMaterial({
        color: 0x343c4c,
        roughness: 0.9
    });

    const canvas = new THREE.Mesh(
        canvasGeometry,
        canvasMaterial
    );

    canvas.rotation.x = -Math.PI / 2;
    canvas.position.y = 0.02;

    scene.add(canvas);

    // Center logo

    const centerGeometry = new THREE.RingGeometry(
        1.5, 1.65, 64
    );

    const centerMaterial = new THREE.MeshBasicMaterial({
        color: 0xd8a52c,
        side: THREE.DoubleSide
    });

    const center = new THREE.Mesh(
        centerGeometry,
        centerMaterial
    );

    center.rotation.x = -Math.PI / 2;
    center.position.y = 0.04;

    scene.add(center);

    // Arena boundary

    const boundaryGeometry = new THREE.RingGeometry(
        7.5, 7.65, 8
    );

    const boundaryMaterial = new THREE.MeshBasicMaterial({
        color: 0xc99b37,
        side: THREE.DoubleSide
    });

    const boundary = new THREE.Mesh(
        boundaryGeometry,
        boundaryMaterial
    );

    boundary.rotation.x = -Math.PI / 2;
    boundary.position.y = 0.05;

    scene.add(boundary);

    // Fence posts

    for (let i = 0; i < 8; i++) {

        const angle = (i / 8) * Math.PI * 2;

        const post = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.09, 0.09, 3.5, 12
            ),
            new THREE.MeshStandardMaterial({
                color: 0x171b24
            })
        );

        post.position.set(
            Math.cos(angle) * 7.8,
            1.75,
            Math.sin(angle) * 7.8
        );

        scene.add(post);

    }

    // Fence panels

    for (let i = 0; i < 8; i++) {

        const angle = (i / 8) * Math.PI * 2;

        const panel = new THREE.Mesh(
            new THREE.BoxGeometry(5.9, 3.5, 0.035),
            new THREE.MeshStandardMaterial({
                color: 0x293343,
                transparent: true,
                opacity: 0.65
            })
        );

        panel.position.set(
            Math.cos(angle + Math.PI / 8) * 7.8,
            1.75,
            Math.sin(angle + Math.PI / 8) * 7.8
        );

        panel.rotation.y = -angle;

        scene.add(panel);

    }

}


// =====================================
// LIGHTING
// =====================================

function createLighting() {

    const ambient = new THREE.AmbientLight(
        0xffffff,
        1.5
    );

    scene.add(ambient);

    const mainLight = new THREE.DirectionalLight(
        0xffffff,
        2
    );

    mainLight.position.set(5, 12, 8);
    scene.add(mainLight);

    const backLight = new THREE.PointLight(
        0x477bff,
        25,
        25
    );

    backLight.position.set(-7, 7, -6);
    scene.add(backLight);

}


// =====================================
// CREATE FIGHTER MODEL
// =====================================

function createFighter(fighter, position) {

    const group = new THREE.Group();

    const skinMaterial = new THREE.MeshStandardMaterial({
        color: fighter.skin
    });

    const kitMaterial = new THREE.MeshStandardMaterial({
        color: fighter.kit
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
        color: 0x202027
    });

    // Body

    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.75, 5, 12),
        skinMaterial
    );

    body.position.y = 1.45;
    group.add(body);

    // Head

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 24, 24),
        skinMaterial
    );

    head.position.y = 2.3;
    group.add(head);

    // Hair

    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.305, 20, 16),
        new THREE.MeshStandardMaterial({
            color: fighter.hair
        })
    );

    hair.scale.set(1, 0.45, 1);
    hair.position.y = 2.48;
    group.add(hair);

    // Shorts

    const shorts = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.42, 0.55),
        kitMaterial
    );

    shorts.position.y = 0.88;
    group.add(shorts);

    // Arms

    const armGeometry = new THREE.CapsuleGeometry(
        0.13, 0.55, 4, 8
    );

    const leftArm = new THREE.Mesh(
        armGeometry,
        skinMaterial
    );

    leftArm.position.set(-0.52, 1.55, 0);
    leftArm.rotation.z = -0.25;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(
        armGeometry,
        skinMaterial
    );

    rightArm.position.set(0.52, 1.55, 0);
    rightArm.rotation.z = 0.25;
    group.add(rightArm);

    // Gloves

    const gloveGeometry = new THREE.SphereGeometry(
        0.17, 16, 16
    );

    const leftGlove = new THREE.Mesh(
        gloveGeometry,
        darkMaterial
    );

    leftGlove.position.set(-0.57, 1.2, 0.05);
    group.add(leftGlove);

    const rightGlove = new THREE.Mesh(
        gloveGeometry,
        darkMaterial
    );

    rightGlove.position.set(0.57, 1.2, 0.05);
    group.add(rightGlove);

    // Legs

    const legGeometry = new THREE.CapsuleGeometry(
        0.17, 0.65, 4, 8
    );

    const leftLeg = new THREE.Mesh(
        legGeometry,
        skinMaterial
    );

    leftLeg.position.set(-0.22, 0.4, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(
        legGeometry,
        skinMaterial
    );

    rightLeg.position.set(0.22, 0.4, 0);
    group.add(rightLeg);

    // Feet

    const footGeometry = new THREE.BoxGeometry(
        0.28, 0.14, 0.48
    );

    const leftFoot = new THREE.Mesh(
        footGeometry,
        darkMaterial
    );

    leftFoot.position.set(-0.22, 0.08, 0.1);
    group.add(leftFoot);

    const rightFoot = new THREE.Mesh(
        footGeometry,
        darkMaterial
    );

    rightFoot.position.set(0.22, 0.08, 0.1);
    group.add(rightFoot);

    group.position.copy(position);

    group.userData.fighter = fighter;

    scene.add(group);

    return group;

}


// =====================================
// CREATE CAMERA
// =====================================

function createCamera() {

    camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    camera.position.set(0, 7, 13);

    camera.lookAt(0, 1, 0);

}


// =====================================
// CREATE GAME
// =====================================

function createScene() {

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0x10131c);

    scene.fog = new THREE.Fog(
        0x10131c,
        18,
        40
    );

    createCamera();
    createLighting();
    createArena();

}


// =====================================
// RESIZE
// =====================================

function handleResize() {

    if (!camera || !renderer) return;

    const container = document.getElementById(
        "game-container"
    );

    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

}


// =====================================
// ANIMATION LOOP
// =====================================

function animate() {

    if (!gameRunning) return;

    animationId = requestAnimationFrame(animate);

    if (gamePaused) return;

    const elapsed = clock.getElapsedTime();

    // Subtle idle movement

    if (fighter1) {
        fighter1.position.y =
            Math.abs(Math.sin(elapsed * 2)) * 0.035;

        fighter1.rotation.y =
            Math.sin(elapsed) * 0.04;
    }

    if (fighter2) {
        fighter2.position.y =
            Math.abs(Math.sin(elapsed * 2 + 1)) * 0.035;

        fighter2.rotation.y =
            Math.PI + Math.sin(elapsed) * 0.04;
    }

    renderer.render(scene, camera);

}


// =====================================
// START GAME
// =====================================

export function startGame(config) {

    stopGame();

    const container = document.getElementById(
        "game-container"
    );

    if (!container) {
        console.error("Game container not found.");
        return null;
    }

    container.innerHTML = "";

    createScene();

    renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;

    renderer.setSize(
        container.clientWidth,
        container.clientHeight || 500
    );

    container.appendChild(renderer.domElement);

    // Fighter starting positions

    fighter1 = createFighter(
        config.player1,
        new THREE.Vector3(-2, 0, 0)
    );

    fighter2 = createFighter(
        config.player2,
        new THREE.Vector3(2, 0, 0)
    );

    fighter1.rotation.y = Math.PI / 2;
    fighter2.rotation.y = -Math.PI / 2;

    clock = new THREE.Clock();

    gameRunning = true;
    gamePaused = false;

    window.addEventListener(
        "resize",
        handleResize
    );

    animate();

    console.log(
        `${config.player1.name} vs ${config.player2.name}`
    );

    return {
        pauseGame,
        resumeGame,
        stopGame
    };

}


// =====================================
// PAUSE
// =====================================

export function pauseGame() {

    gamePaused = true;

}

export function resumeGame() {

    gamePaused = false;

}


// =====================================
// STOP GAME
// =====================================

export function stopGame() {

    gameRunning = false;
    gamePaused = false;

    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    window.removeEventListener(
        "resize",
        handleResize
    );

    if (renderer) {

        renderer.dispose();

        if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(
                renderer.domElement
            );
        }

        renderer = null;

    }

    if (scene) {

        scene.traverse(object => {

            if (object.geometry) {
                object.geometry.dispose();
            }

            if (object.material) {

                const materials = Array.isArray(
                    object.material
                )
                    ? object.material
                    : [object.material];

                materials.forEach(material => {
                    material.dispose();
                });

            }

        });

        scene = null;

    }

    fighter1 = null;
    fighter2 = null;

}
