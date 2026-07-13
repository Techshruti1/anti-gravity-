/* ==========================================================================
   ANTI-GRAVITY MAIN JAVASCRIPT
   Lenis + GSAP + ScrollTrigger + Three.js Engine + Physics Sandbox
   ========================================================================== */

// Global State
const state = {
    scrollPercent: 0,
    mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
    gravityMode: 'normal', // normal, zero, reverse
    physicsResetTrigger: false
};

// ==========================================================================
// 1. PRELOADER & LOADING LOGIC
// ==========================================================================
function initPreloader() {
    const loader = document.getElementById('loader');
    const progressFill = document.getElementById('loader-progress');
    const percentageText = document.getElementById('loader-percentage');
    
    let progress = 0;
    const interval = setInterval(() => {
        // Accelerating load simulation
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // Fade out preloader
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
                
                // Trigger entry animations after loading
                triggerEntryAnimations();
            }, 600);
        }
        
        progressFill.style.width = `${progress}%`;
        percentageText.textContent = `${Math.floor(progress)}%`;
    }, 100);
}

// Entry animations for Hero elements
function triggerEntryAnimations() {
    gsap.timeline()
        .fromTo('.hud-header', { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power4.out' })
        .fromTo('.hud-left, .hud-right', { opacity: 0 }, { opacity: 1, duration: 1.5, ease: 'power2.out' }, '-=0.8')
        .fromTo('#main-title span', { y: 100, rotateX: -60, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1, duration: 1.8, ease: 'power4.out', stagger: 0.1 }, '-=1.0')
        .fromTo('.subtitle', { letterSpacing: '0.5em', opacity: 0, y: 30 }, { letterSpacing: '0.25em', opacity: 1, y: 0, duration: 1.5, ease: 'power3.out' }, '-=1.2')
        .fromTo('.hero-cta-group', { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: 'back.out(1.7)' }, '-=1.0')
        .fromTo('.mouse-indicator-container', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, '-=0.5');
}

// ==========================================================================
// 2. SMOOTH SCROLL (LENIS)
// ==========================================================================
let lenis;
function initSmoothScroll() {
    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    // Connect Lenis to ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
    
    // Begin Journey button click handler
    document.getElementById('btn-journey').addEventListener('click', () => {
        lenis.scrollTo('#leaving-earth');
    });

    // Navigation links clicking
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            lenis.scrollTo(targetId);
        });
    });
}

// ==========================================================================
// 3. CUSTOM CURSOR & MICRO-INTERACTIONS
// ==========================================================================
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const glow = document.getElementById('custom-cursor-glow');

    window.addEventListener('mousemove', (e) => {
        state.mouse.targetX = e.clientX;
        state.mouse.targetY = e.clientY;
    });

    // Custom cursor physics trail loop
    function updateCursor() {
        // Linear interpolation for smooth trailing
        state.mouse.x += (state.mouse.targetX - state.mouse.x) * 0.25;
        state.mouse.y += (state.mouse.targetY - state.mouse.y) * 0.25;

        cursor.style.left = `${state.mouse.targetX}px`;
        cursor.style.top = `${state.mouse.targetY}px`;

        glow.style.left = `${state.mouse.x}px`;
        glow.style.top = `${state.mouse.y}px`;

        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Hover effects on interactive elements
    const interactiveSelectors = 'a, button, .glass-card, input, textarea, #btn-physics-reset, .hud-nav li';
    document.querySelectorAll(interactiveSelectors).forEach(elem => {
        elem.addEventListener('mouseenter', () => {
            cursor.style.width = '20px';
            cursor.style.height = '20px';
            cursor.style.background = 'var(--secondary)';
            cursor.style.mixBlendMode = 'normal';
            glow.style.width = '60px';
            glow.style.height = '60px';
            glow.style.borderColor = 'var(--secondary)';
            glow.style.background = 'rgba(6, 182, 212, 0.05)';
        });
        elem.addEventListener('mouseleave', () => {
            cursor.style.width = '10px';
            cursor.style.height = '10px';
            cursor.style.background = 'var(--white)';
            cursor.style.mixBlendMode = 'difference';
            glow.style.width = '40px';
            glow.style.height = '40px';
            glow.style.borderColor = 'rgba(124, 58, 237, 0.5)';
            glow.style.background = 'transparent';
        });
    });

    // Magnetic Button Hover
    document.querySelectorAll('.btn-magnetic').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Pull button slightly towards cursor
            gsap.to(btn, {
                x: x * 0.35,
                y: y * 0.35,
                duration: 0.3,
                ease: 'power2.out'
            });
            // Pull inner content slightly more for parallax depth
            const btnSpan = btn.querySelector('span');
            if (btnSpan) {
                gsap.to(btnSpan, {
                    x: x * 0.15,
                    y: y * 0.15,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });
        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: 'elastic.out(1, 0.3)'
            });
            const btnSpan = btn.querySelector('span');
            if (btnSpan) {
                gsap.to(btnSpan, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: 'elastic.out(1, 0.3)'
                });
            }
        });
    });

    // Glass Card 3D tilt interaction
    document.querySelectorAll('.hover-tilt').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const xc = rect.width / 2;
            const yc = rect.height / 2;
            const angleX = (yc - y) / 15; // rotate on X
            const angleY = (x - xc) / 15; // rotate on Y

            gsap.to(card, {
                rotateX: angleX,
                rotateY: angleY,
                transformPerspective: 800,
                ease: 'power1.out',
                duration: 0.3
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                ease: 'power3.out',
                duration: 0.5
            });
        });
    });
}

// ==========================================================================
// 4. MAIN THREE.JS COSMIC SCENE
// ==========================================================================
let scene, camera, renderer;
let starField, astronautGroup, earthGroup, moonMesh, satelliteMesh, orbitLine;
let floatingObjectsGroup = [];
let blackHoleGroup, wormholeTunnel, cityGroup;

// Scene setup
function initWebGLScene() {
    const canvas = document.getElementById('webgl-canvas');
    scene = new THREE.Scene();
    
    // Add atmospheric background fog
    scene.fog = new THREE.FogExp2(0x050816, 0.0015);

    // Camera setup
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 15);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x06B6D4, 1.8);
    dirLight.position.set(10, 15, 10);
    scene.add(dirLight);

    const primaryLight = new THREE.PointLight(0x7C3AED, 3.5, 60);
    primaryLight.position.set(-10, -5, 15);
    scene.add(primaryLight);

    // Create Subsystems
    createStarfield();
    createHeroAstronaut();
    createEarthAndMoon();
    createZeroGravityDebris();
    createBlackHole();
    createWormholeTunnel();
    createFutureCity();

    // Setup viewport resize
    window.addEventListener('resize', onWindowResize);
    
    // Run Main Animation Loop
    animateWebGL();
}

// Viewport resizing
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Particle Starfield Creation
function createStarfield() {
    const starCount = 6000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    const colorPalette = [
        new THREE.Color(0x7C3AED), // Purple
        new THREE.Color(0x06B6D4), // Cyan
        new THREE.Color(0x60A5FA), // Blue
        new THREE.Color(0xffffff)  // White
    ];

    for (let i = 0; i < starCount * 3; i += 3) {
        // Disperse stars in spherical volume
        const radius = 180 + Math.random() * 200;
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        
        positions[i] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = radius * Math.cos(phi);

        // Random colors from the theme palette
        const selectedColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i] = selectedColor.r;
        colors[i + 1] = selectedColor.g;
        colors[i + 2] = selectedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Star material using particle textures (procedural circular star)
    const material = new THREE.PointsMaterial({
        size: 1.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    starField = new THREE.Points(geometry, material);
    scene.add(starField);
}

// Hero Object: High-Tech Procedural Astronaut / Gravitational Core
function createHeroAstronaut() {
    astronautGroup = new THREE.Group();
    astronautGroup.position.set(2.5, 0, 0); // Positioned to the right of the Hero header

    // 1. Central Core Sphere (glowing energy field)
    const coreGeom = new THREE.IcosahedronGeometry(1.2, 3);
    const coreMat = new THREE.MeshStandardMaterial({
        color: 0x7C3AED,
        emissive: 0xA855F7,
        emissiveIntensity: 1.5,
        roughness: 0.1,
        metalness: 0.9,
        flatShading: true,
        wireframe: false
    });
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    astronautGroup.add(coreMesh);

    // 2. Nested Gyroscopic Rings (Defying gravity concept)
    const outerRingGeom = new THREE.TorusGeometry(2.0, 0.05, 16, 100);
    const outerRingMat = new THREE.MeshStandardMaterial({
        color: 0x06B6D4,
        roughness: 0.2,
        metalness: 0.8
    });
    const outerRing = new THREE.Mesh(outerRingGeom, outerRingMat);
    outerRing.rotation.x = Math.PI / 4;
    astronautGroup.add(outerRing);

    const innerRingGeom = new THREE.TorusGeometry(1.6, 0.04, 16, 100);
    const innerRingMat = new THREE.MeshStandardMaterial({
        color: 0x60A5FA,
        roughness: 0.1,
        metalness: 0.9
    });
    const innerRing = new THREE.Mesh(innerRingGeom, innerRingMat);
    innerRing.rotation.y = Math.PI / 3;
    astronautGroup.add(innerRing);

    // 3. Orbital micro-satellite particle ring
    const orbitPointsCount = 60;
    const orbitPointsGeom = new THREE.BufferGeometry();
    const orbitPositions = new Float32Array(orbitPointsCount * 3);
    for (let i = 0; i < orbitPointsCount * 3; i += 3) {
        const angle = (i / 3) / orbitPointsCount * Math.PI * 2;
        orbitPositions[i] = Math.cos(angle) * 2.8;
        orbitPositions[i + 1] = 0;
        orbitPositions[i + 2] = Math.sin(angle) * 2.8;
    }
    orbitPointsGeom.setAttribute('position', new THREE.BufferAttribute(orbitPositions, 3));
    const orbitPointsMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.15,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    const ringParticles = new THREE.Points(orbitPointsGeom, orbitPointsMat);
    ringParticles.rotation.z = Math.PI / 6;
    astronautGroup.add(ringParticles);

    scene.add(astronautGroup);
}

// 3D Earth, Orbiting Moon, and Satellite Network
function createEarthAndMoon() {
    earthGroup = new THREE.Group();
    earthGroup.position.set(0, -6, -20); // Floats behind astronaut in Section 1

    // Earth Sphere with procedural cyan grid continent style
    const earthGeom = new THREE.SphereGeometry(7, 48, 48);
    
    // Holographic grid style Earth material
    const earthMat = new THREE.MeshStandardMaterial({
        color: 0x050b24,
        roughness: 0.8,
        metalness: 0.5,
        bumpScale: 0.15,
        wireframe: true
    });
    const earthMesh = new THREE.Mesh(earthGeom, earthMat);
    earthGroup.add(earthMesh);

    // Glowing Inner atmospheric solid core
    const solidCoreGeom = new THREE.SphereGeometry(6.9, 32, 32);
    const solidCoreMat = new THREE.MeshBasicMaterial({
        color: 0x091c3d,
        transparent: true,
        opacity: 0.85
    });
    const solidCore = new THREE.Mesh(solidCoreGeom, solidCoreMat);
    earthGroup.add(solidCore);

    // Glowing Atmospheric Halo
    const haloGeom = new THREE.SphereGeometry(7.4, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
        color: 0x06B6D4,
        wireframe: true,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending
    });
    const haloMesh = new THREE.Mesh(haloGeom, haloMat);
    earthGroup.add(haloMesh);

    // Rotating Moon
    const moonGeom = new THREE.SphereGeometry(1.2, 16, 16);
    const moonMat = new THREE.MeshStandardMaterial({
        color: 0x60A5FA,
        wireframe: true,
        roughness: 0.9
    });
    moonMesh = new THREE.Mesh(moonGeom, moonMat);
    moonMesh.position.set(13, 0, -2);
    earthGroup.add(moonMesh);

    // Orbital path wire
    const orbitGeom = new THREE.RingGeometry(13.0, 13.05, 64);
    const orbitMat = new THREE.MeshBasicMaterial({
        color: 0x06B6D4,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide
    });
    orbitLine = new THREE.Mesh(orbitGeom, orbitMat);
    orbitLine.rotation.x = Math.PI / 2;
    earthGroup.add(orbitLine);

    // Rotating Satellite Probe
    const satGeom = new THREE.BoxGeometry(0.3, 0.3, 0.6);
    const satMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9 });
    satelliteMesh = new THREE.Mesh(satGeom, satMat);
    satelliteMesh.position.set(-13, 2, 0);
    earthGroup.add(satelliteMesh);

    scene.add(earthGroup);
}

// Section 3: Floating Debris / Zero Gravity Items
function createZeroGravityDebris() {
    const objectCount = 35;
    const colors = [0x7C3AED, 0x06B6D4, 0x60A5FA, 0xA855F7, 0xffffff];
    
    // Distribute objects throughout Section 2 and 3 space heights
    for (let i = 0; i < objectCount; i++) {
        let geom;
        const randType = Math.random();
        
        if (randType < 0.25) {
            geom = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        } else if (randType < 0.5) {
            geom = new THREE.IcosahedronGeometry(0.6, 1);
        } else if (randType < 0.75) {
            geom = new THREE.TorusGeometry(0.5, 0.15, 8, 24);
        } else {
            // Water droplets / teardrops (Cone + Sphere hybrid approximation)
            geom = new THREE.OctahedronGeometry(0.7, 2);
        }

        const material = new THREE.MeshPhysicalMaterial({
            color: colors[Math.floor(Math.random() * colors.length)],
            roughness: 0.1,
            metalness: 0.8,
            transmission: 0.65, // Glass effect
            thickness: 1.2,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geom, material);
        
        // Disperse floating objects vertically down the scrolling timeline
        mesh.position.set(
            (Math.random() - 0.5) * 22,
            -25 - Math.random() * 25, // Placed lower to scroll into view
            (Math.random() - 0.5) * 15
        );
        
        // Random initial rotations & float parameters
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        mesh.userData = {
            rotSpeedX: (Math.random() - 0.5) * 0.015,
            rotSpeedY: (Math.random() - 0.5) * 0.015,
            floatSpeed: 0.005 + Math.random() * 0.01,
            floatOffset: Math.random() * Math.PI * 2,
            initialY: mesh.position.y
        };

        scene.add(mesh);
        floatingObjectsGroup.push(mesh);
    }
}

// Section 5: Procedural Black Hole (Event Horizon + Accretion Disk Particles)
function createBlackHole() {
    blackHoleGroup = new THREE.Group();
    blackHoleGroup.position.set(0, -90, -10); // Far down

    // 1. Central Event Horizon Sphere
    const singularityGeom = new THREE.SphereGeometry(3.5, 32, 32);
    const singularityMat = new THREE.MeshBasicMaterial({
        color: 0x000000,
        side: THREE.FrontSide
    });
    const singularity = new THREE.Mesh(singularityGeom, singularityMat);
    blackHoleGroup.add(singularity);

    // 2. Glowing Accretion Disk (Spiral particles)
    const diskParticleCount = 2000;
    const diskGeom = new THREE.BufferGeometry();
    const diskPositions = new Float32Array(diskParticleCount * 3);
    const diskColors = new Float32Array(diskParticleCount * 3);
    const diskSpeeds = [];

    const innerColor = new THREE.Color(0xA855F7); // Hot inner glow
    const outerColor = new THREE.Color(0x06B6D4); // Cold cyan tail

    for (let i = 0; i < diskParticleCount; i++) {
        // Spiral equations
        const r = 4.2 + Math.random() * 12.0; // Distance from center
        const theta = Math.random() * Math.PI * 2.0;

        diskPositions[i * 3] = Math.cos(theta) * r;
        diskPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.4; // flat disk height
        diskPositions[i * 3 + 2] = Math.sin(theta) * r;

        // Mix colors according to radius
        const mixRatio = (r - 4.2) / 12.0;
        const mixedColor = innerColor.clone().lerp(outerColor, mixRatio);
        diskColors[i * 3] = mixedColor.r;
        diskColors[i * 3 + 1] = mixedColor.g;
        diskColors[i * 3 + 2] = mixedColor.b;

        // Velocity inverse to distance (Keplerian physics approximation)
        diskSpeeds.push((1.8 / Math.pow(r, 0.5)) * 0.05);
    }

    diskGeom.setAttribute('position', new THREE.BufferAttribute(diskPositions, 3));
    diskGeom.setAttribute('color', new THREE.BufferAttribute(diskColors, 3));

    const diskMat = new THREE.PointsMaterial({
        size: 0.18,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });

    const accretionDisk = new THREE.Points(diskGeom, diskMat);
    accretionDisk.userData = {
        speeds: diskSpeeds,
        positions: diskPositions
    };
    
    blackHoleGroup.add(accretionDisk);
    scene.add(blackHoleGroup);
}

// Section 6: Wormhole Infinite Wireframe Tunnel
function createWormholeTunnel() {
    // Generate curved path for tube
    const points = [];
    for (let i = 0; i < 20; i++) {
        points.push(new THREE.Vector3(
            Math.sin(i * 0.8) * 2.5,
            -130 - (i * 10), // Scrolling height
            Math.cos(i * 0.8) * 2.5
        ));
    }
    const path = new THREE.CatmullRomCurve3(points);
    const tunnelGeom = new THREE.TubeGeometry(path, 80, 4.5, 18, false);

    // High tech wireframe double sided material
    const tunnelMat = new THREE.MeshBasicMaterial({
        color: 0x06B6D4,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
    });

    wormholeTunnel = new THREE.Mesh(tunnelGeom, tunnelMat);
    scene.add(wormholeTunnel);
}

// Section 7: Future City Holographic Skyscraper Array
function createFutureCity() {
    cityGroup = new THREE.Group();
    cityGroup.position.set(0, -325, 0); // Reached by scrolling way down

    const towerCount = 60;
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    // Create matrix of skyscrapers
    for (let i = 0; i < towerCount; i++) {
        const height = 4.0 + Math.random() * 15.0;
        const width = 1.0 + Math.random() * 2.2;
        const depth = 1.0 + Math.random() * 2.2;

        const material = new THREE.MeshStandardMaterial({
            color: 0x7C3AED,
            emissive: 0x06B6D4,
            emissiveIntensity: 0.1,
            roughness: 0.2,
            metalness: 0.9,
            wireframe: true,
            transparent: true,
            opacity: 0.25
        });

        const tower = new THREE.Mesh(geometry, material);
        tower.scale.set(width, height, depth);
        
        // Position on horizontal plane
        const angle = Math.random() * Math.PI * 2;
        const radius = 6 + Math.random() * 18;
        tower.position.set(
            Math.cos(angle) * radius,
            height / 2, // sitting on ground plane
            Math.sin(angle) * radius
        );

        cityGroup.add(tower);
    }

    // Grid Floor
    const gridHelper = new THREE.GridHelper(50, 50, 0x06B6D4, 0x7C3AED);
    gridHelper.position.y = 0;
    gridHelper.material.opacity = 0.25;
    gridHelper.material.transparent = true;
    cityGroup.add(gridHelper);

    scene.add(cityGroup);
}

// Main Frame Rendering Loop
function animateWebGL() {
    requestAnimationFrame(animateWebGL);

    const time = Date.now() * 0.001;

    // 1. Hover/Rotate Hero Astronaut core
    if (astronautGroup) {
        astronautGroup.rotation.y = time * 0.15;
        astronautGroup.rotation.x = Math.sin(time * 0.5) * 0.08;
        // Float movement
        astronautGroup.position.y = Math.sin(time * 1.5) * 0.25;

        // Spin gyroscopic rings
        astronautGroup.children[1].rotation.x += 0.005;
        astronautGroup.children[2].rotation.y -= 0.008;
    }

    // 2. Rotate Earth & Moon
    if (earthGroup) {
        earthGroup.children[0].rotation.y = time * 0.02; // Rotate Earth grid
        earthGroup.children[2].rotation.y = -time * 0.01; // Halo counter-rotate
        
        // Orbital Math
        moonMesh.position.x = Math.cos(time * 0.1) * 13;
        moonMesh.position.z = Math.sin(time * 0.1) * 13;
        moonMesh.rotation.y += 0.005;

        satelliteMesh.position.x = Math.cos(-time * 0.3) * 13;
        satelliteMesh.position.z = Math.sin(-time * 0.3) * 13;
    }

    // 3. Float zero gravity particles (interacting with scrolling state)
    floatingObjectsGroup.forEach(obj => {
        obj.rotation.x += obj.userData.rotSpeedX;
        obj.rotation.y += obj.userData.rotSpeedY;

        // Apply constant floating hover offset
        const yOffset = Math.sin(time * 2.0 + obj.userData.floatOffset) * 0.05;
        
        if (state.gravityMode === 'zero') {
            // drifting slowly upward in full weightlessness
            obj.position.y += 0.012;
            if (obj.position.y > 15) obj.position.y = -40; // loop back
        } else if (state.gravityMode === 'reverse') {
            // Accelerating skyward
            obj.position.y += 0.085;
            if (obj.position.y > 20) obj.position.y = -45;
        } else {
            // Parallax scroll responsive hovering height
            obj.position.y += yOffset;
        }
    });

    // 4. Spin Black Hole accretion disk
    if (blackHoleGroup) {
        const disk = blackHoleGroup.children[1];
        const positions = disk.geometry.attributes.position.array;
        const speeds = disk.userData.speeds;
        
        for (let i = 0; i < speeds.length; i++) {
            const idx = i * 3;
            // Current polar coordinates
            let px = positions[idx];
            let pz = positions[idx + 2];
            let r = Math.sqrt(px * px + pz * pz);
            let theta = Math.atan2(pz, px);

            // Orbit speed delta
            theta += speeds[i];

            // Write back updated coordinates
            positions[idx] = Math.cos(theta) * r;
            positions[idx + 2] = Math.sin(theta) * r;
        }
        disk.geometry.attributes.position.needsUpdate = true;
        blackHoleGroup.children[0].rotation.y += 0.002;
    }

    // 5. Animate Wormhole texture scroll
    if (wormholeTunnel) {
        wormholeTunnel.rotation.z = time * 0.05;
    }

    // 6. Slow hover of Future City
    if (cityGroup) {
        cityGroup.rotation.y = time * 0.005;
    }

    // Render Scene
    renderer.render(scene, camera);
}

// ==========================================================================
// 5. GSAP SCROLLTRIGGER ENGINE
// ==========================================================================
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Setup master scroll-triggered camera path
    const cameraTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: ".scroll-container",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.0,
            onUpdate: (self) => {
                state.scrollPercent = self.progress;
                
                // HUD updates based on scroll progress
                document.getElementById('scroll-progress-line').style.width = `${self.progress * 100}%`;
                
                // Dynamic G-Force HUD telemetry mock
                let gForce = 1.0 - (self.progress * 1.5);
                if (self.progress > 0.4) {
                    // nearing black hole singularity gravity goes crazy
                    gForce = Math.min(100, Math.pow((self.progress - 0.4) * 8, 3.5));
                }
                document.getElementById('hud-gforce').textContent = gForce.toFixed(2);
                
                // Update section indicator and titles based on active scroll trigger indices
                updateHUDTelemetry(self.progress);
            }
        }
    });

    // 3D CAMERA PATH LINKED TO SCROLL
    cameraTimeline
        // 0% -> 15% Scroll (Leaving Earth)
        .to(camera.position, { x: 0, y: -8, z: 12, ease: 'none' })
        .to(earthGroup.position, { y: 2, z: -10, ease: 'none' }, 0)
        // 15% -> 30% Scroll (Zero Gravity field)
        .to(camera.position, { x: 2, y: -25, z: 14, ease: 'none' })
        .to(astronautGroup.position, { y: 8, opacity: 0, ease: 'none' }, 0.1)
        // 30% -> 45% Scroll (Gravity Inversion)
        .to(camera.position, { x: -3, y: -45, z: 12, ease: 'none' })
        // 45% -> 60% Scroll (Black Hole event horizon approach)
        .to(camera.position, { x: 0, y: -88, z: 9, ease: 'none' })
        // 60% -> 75% Scroll (Wormhole Fly-through)
        .to(camera.position, { x: 0, y: -160, z: 2, ease: 'none' })
        // 75% -> 90% Scroll (Future City reveal)
        .to(camera.position, { x: 0, y: -320, z: 22, ease: 'none' })
        // 90% -> 100% Scroll (Ending coordinates telemetry)
        .to(camera.position, { x: 0, y: -332, z: 15, ease: 'none' });

    // HTML Text Fades & reveals
    document.querySelectorAll('.content-section').forEach((section, index) => {
        if (index === 0) return; // Skip Hero trigger

        // Text content parallax translate & fade-in-up
        gsap.fromTo(section.querySelector('.text-content'), 
            { opacity: 0, y: 80 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 1.5, 
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: section,
                    start: "top 70%",
                    end: "top 30%",
                    scrub: 1.2
                }
            }
        );

        // Visual cards parallax reveal
        const cards = section.querySelectorAll('.glass-card, .visual-placeholder');
        if (cards.length > 0) {
            gsap.fromTo(cards, 
                { opacity: 0, scale: 0.9, y: 100 },
                { 
                    opacity: 1, 
                    scale: 1, 
                    y: 0, 
                    duration: 1.5, 
                    ease: 'power4.out',
                    scrollTrigger: {
                        trigger: section,
                        start: "top 80%",
                        end: "top 40%",
                        scrub: 1.5
                    }
                }
            );
        }
    });

    // Special Transition Section 5: Black Hole time dilation & screen vibrating
    const blackHoleScroll = {
        trigger: "#black-hole",
        start: "top 80%",
        end: "bottom 20%",
        scrub: true,
        onUpdate: (self) => {
            // Fill dilation meter
            const fill = document.getElementById('distortion-fill');
            const dilationVal = document.getElementById('dilation-val');
            if (fill && dilationVal) {
                const percent = self.progress * 100;
                fill.style.width = `${percent}%`;
                // exponential growth of dilation ratio
                const dilation = (1.0 + Math.pow(self.progress * 8, 4)).toFixed(2);
                dilationVal.textContent = dilation;
            }

            // Screen vibrate offset applied directly to Three.js camera position
            if (self.progress > 0.1 && self.progress < 0.9) {
                const shakeIntensity = self.progress * 0.25;
                camera.position.x += (Math.random() - 0.5) * shakeIntensity;
                camera.position.y += (Math.random() - 0.5) * shakeIntensity;
            }
        }
    };
    ScrollTrigger.create(blackHoleScroll);

    // Section 9: Telemetry Stat counters incrementing
    ScrollTrigger.create({
        trigger: "#statistics",
        start: "top 60%",
        onEnter: () => {
            document.querySelectorAll('.stat-number').forEach(stat => {
                const target = parseFloat(stat.getAttribute('data-target'));
                const duration = 2.5;
                const obj = { value: 0 };
                
                gsap.to(obj, {
                    value: target,
                    duration: duration,
                    ease: 'power3.out',
                    onUpdate: () => {
                        if (target % 1 === 0) {
                            stat.textContent = Math.floor(obj.value);
                        } else {
                            stat.textContent = obj.value.toFixed(2);
                        }
                    }
                });
            });
        }
    });
}

// Telemetry Updates mapping progress to HUD copy & telemetry UI
function updateHUDTelemetry(progress) {
    const sectionHud = document.querySelector('.current-section-hud');
    const sections = [
        { limit: 0.1, label: "SEC_01 // HERO LAUNCH", alt: "12,400 KM", press: "0.024 kPa" },
        { limit: 0.25, label: "SEC_02 // LEAVING EARTH", alt: "112,800 KM", press: "0.000 kPa" },
        { limit: 0.4, label: "SEC_03 // ZERO GRAVITY", alt: "DEEP SPACE", press: "0.000 kPa" },
        { limit: 0.55, label: "SEC_04 // VECTOR INVERT", alt: "DEEP SPACE", press: "0.000 kPa" },
        { limit: 0.7, label: "SEC_05 // SINGULARITY HORIZON", alt: "EVENT HORIZON", press: "CRITICAL" },
        { limit: 0.8, label: "SEC_06 // WORMHOLE DRIFT", alt: "WORMHOLE TUBE", press: "NULLIFIED" },
        { limit: 0.9, label: "SEC_07 // NEON METROPOLIS", alt: "METROPOLIS CLOUD", press: "N/A" },
        { limit: 0.95, label: "SEC_08 // PHYSICS SANDBOX", alt: "LAB ENVIRONMENT", press: "CONTROLLED" },
        { limit: 0.98, label: "SEC_09 // METRICS TELEMETRY", alt: "CORE SYSTEM", press: "STABLE" },
        { limit: 1.0, label: "SEC_10 // TRANSMISSION NODE", alt: "SOL STATION", press: "STABLE" }
    ];

    let currentSec = sections[0];
    for (let i = 0; i < sections.length; i++) {
        if (progress <= sections[i].limit) {
            currentSec = sections[i];
            
            // Sync active HUD navigation highlight indicator
            document.querySelectorAll('.nav-link').forEach((link, idx) => {
                if (idx === i) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
            break;
        }
    }

    if (sectionHud) sectionHud.textContent = currentSec.label;

    // Update telemetry display items in Leaving Earth section
    const altEl = document.getElementById('tel-alt');
    const pressEl = document.getElementById('tel-press');
    if (altEl) altEl.textContent = currentSec.alt;
    if (pressEl) pressEl.textContent = currentSec.press;
}

// ==========================================================================
// 6. INTERACTIVE PHYSICS SANDBOX (SECTION 8)
// ==========================================================================
function initPhysicsSandbox() {
    const container = document.getElementById('physics-container');
    const canvas = document.createElement('canvas');
    canvas.id = 'physics-canvas';
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'auto';
    container.insertBefore(canvas, container.firstChild);

    const ctx = canvas.getContext('2d');
    
    // Physical parameters
    let particles = [];
    let isDragging = false;
    let selectedParticle = null;
    let gravity = 0.35; // normal vertical downward acceleration
    let damping = 0.78;  // wall bounce velocity dissipation
    let friction = 0.99; // drag friction through space
    let dragOffset = { x: 0, y: 0 };
    let mouseVelocity = { x: 0, y: 0 };
    let lastMousePos = { x: 0, y: 0 };

    // Set pixel density responsive sizes
    function resizeCanvas() {
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height - 80; // offset control buttons area height
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class PhysicsParticle {
        constructor(x, y, radius, color, type) {
            this.x = x;
            this.y = y;
            this.vx = (Math.random() - 0.5) * 8;
            this.vy = (Math.random() - 0.5) * 8;
            this.radius = radius;
            this.color = color;
            this.type = type; // 'planet', 'cube', 'core'
            this.mass = radius * 1.5;
            this.angle = Math.random() * Math.PI;
            this.spinSpeed = (Math.random() - 0.5) * 0.05;
        }

        update() {
            if (this === selectedParticle) return; // Managed by drag inputs

            // Apply gravity constant
            this.vy += gravity;

            // Apply drag friction
            this.vx *= friction;
            this.vy *= friction;

            this.x += this.vx;
            this.y += this.vy;
            
            this.angle += this.spinSpeed;

            // Collision check with Canvas wall boundaries
            // Bottom floor
            if (this.y + this.radius > canvas.height) {
                this.y = canvas.height - this.radius;
                this.vy = -this.vy * damping;
                this.vx *= damping; // add friction
            }
            // Top ceiling
            else if (this.y - this.radius < 0) {
                this.y = this.radius;
                this.vy = -this.vy * damping;
            }
            // Right wall
            if (this.x + this.radius > canvas.width) {
                this.x = canvas.width - this.radius;
                this.vx = -this.vx * damping;
            }
            // Left wall
            else if (this.x - this.radius < 0) {
                this.x = this.radius;
                this.vx = -this.vx * damping;
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);

            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;

            if (this.type === 'planet') {
                // Sphere Gradient
                const gradient = ctx.createRadialGradient(-this.radius*0.2, -this.radius*0.2, this.radius*0.1, 0, 0, this.radius);
                gradient.addColorStop(0, '#ffffff');
                gradient.addColorStop(0.3, this.color);
                gradient.addColorStop(1, '#050816');

                ctx.beginPath();
                ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Draw orbital satellite rings
                ctx.beginPath();
                ctx.ellipse(0, 0, this.radius * 1.4, this.radius * 0.3, Math.PI / 6, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
                ctx.lineWidth = 1;
                ctx.stroke();
            } else if (this.type === 'cube') {
                // Futuristic Glowing Cyber Cube
                ctx.fillStyle = 'rgba(124, 58, 237, 0.15)';
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.rect(-this.radius, -this.radius, this.radius * 2, this.radius * 2);
                ctx.fill();
                ctx.stroke();
                
                // Tech interior square
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
                ctx.beginPath();
                ctx.rect(-this.radius*0.5, -this.radius*0.5, this.radius, this.radius);
                ctx.stroke();
            } else {
                // Core Engine node (clocks/satellites style)
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(0, 0, this.radius, 0, Math.PI*2);
                ctx.stroke();
                
                // crosshairs lines
                ctx.beginPath();
                ctx.moveTo(-this.radius*1.2, 0);
                ctx.lineTo(this.radius*1.2, 0);
                ctx.moveTo(0, -this.radius*1.2);
                ctx.lineTo(0, this.radius*1.2);
                ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    // Populate Initial Particles
    function populateParticles() {
        particles = [
            new PhysicsParticle(120, 100, 32, '#06B6D4', 'planet'), // Planet
            new PhysicsParticle(250, 180, 26, '#7C3AED', 'cube'),   // Cube
            new PhysicsParticle(400, 120, 22, '#60A5FA', 'core'),   // Core clock node
            new PhysicsParticle(550, 220, 35, '#A855F7', 'planet'), // Giant Purple planet
            new PhysicsParticle(150, 280, 20, '#ffffff', 'cube')    // Smaller white cube
        ];
    }
    populateParticles();

    // Click/Drag Interaction Handling
    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Check if mouse touches any particle (starting with highest layer)
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            const dist = Math.hypot(p.x - mouseX, p.y - mouseY);
            
            if (dist < p.radius) {
                isDragging = true;
                selectedParticle = p;
                dragOffset.x = mouseX - p.x;
                dragOffset.y = mouseY - p.y;
                lastMousePos.x = mouseX;
                lastMousePos.y = mouseY;
                break;
            }
        }
    });

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        if (isDragging && selectedParticle) {
            selectedParticle.x = mouseX - dragOffset.x;
            selectedParticle.y = mouseY - dragOffset.y;

            // Track instant mouse velocity to throw objects
            mouseVelocity.x = mouseX - lastMousePos.x;
            mouseVelocity.y = mouseY - lastMousePos.y;
            
            lastMousePos.x = mouseX;
            lastMousePos.y = mouseY;
        }
    });

    window.addEventListener('mouseup', () => {
        if (isDragging && selectedParticle) {
            // Apply throwing velocity
            selectedParticle.vx = mouseVelocity.x * 0.9;
            selectedParticle.vy = mouseVelocity.y * 0.9;
        }
        isDragging = false;
        selectedParticle = null;
    });

    // Mobile touch support
    canvas.addEventListener('touchstart', (e) => {
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const mouseX = touch.clientX - rect.left;
        const mouseY = touch.clientY - rect.top;

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            const dist = Math.hypot(p.x - mouseX, p.y - mouseY);
            
            if (dist < p.radius) {
                isDragging = true;
                selectedParticle = p;
                dragOffset.x = mouseX - p.x;
                dragOffset.y = mouseY - p.y;
                lastMousePos.x = mouseX;
                lastMousePos.y = mouseY;
                break;
            }
        }
    });

    canvas.addEventListener('touchmove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const mouseX = touch.clientX - rect.left;
        const mouseY = touch.clientY - rect.top;

        if (isDragging && selectedParticle) {
            selectedParticle.x = mouseX - dragOffset.x;
            selectedParticle.y = mouseY - dragOffset.y;
            
            mouseVelocity.x = mouseX - lastMousePos.x;
            mouseVelocity.y = mouseY - lastMousePos.y;
            
            lastMousePos.x = mouseX;
            lastMousePos.y = mouseY;
        }
    });

    canvas.addEventListener('touchend', () => {
        if (isDragging && selectedParticle) {
            selectedParticle.vx = mouseVelocity.x * 0.9;
            selectedParticle.vy = mouseVelocity.y * 0.9;
        }
        isDragging = false;
        selectedParticle = null;
    });

    // Control Buttons Handlers (changing state of physical constants)
    const btnNormal = document.getElementById('btn-gravity-normal');
    const btnZero = document.getElementById('btn-gravity-zero');
    const btnReverse = document.getElementById('btn-gravity-reverse');
    const btnReset = document.getElementById('btn-physics-reset');

    function selectButton(selectedBtn) {
        [btnNormal, btnZero, btnReverse].forEach(btn => btn.classList.remove('active'));
        selectedBtn.classList.add('active');
    }

    btnNormal.addEventListener('click', () => {
        gravity = 0.35;
        friction = 0.99;
        state.gravityMode = 'normal';
        selectButton(btnNormal);
    });

    btnZero.addEventListener('click', () => {
        gravity = 0;
        friction = 1.0; // absolute friction-free drift
        state.gravityMode = 'zero';
        selectButton(btnZero);
    });

    btnReverse.addEventListener('click', () => {
        gravity = -0.2;
        friction = 0.99;
        state.gravityMode = 'reverse';
        selectButton(btnReverse);
    });

    btnReset.addEventListener('click', () => {
        populateParticles();
    });

    // Particle collision (momentum rebound equations)
    function handleParticleCollisions() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const p1 = particles[i];
                const p2 = particles[j];

                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const dist = Math.hypot(dx, dy);

                // Overlap collision detected
                if (dist < p1.radius + p2.radius) {
                    const overlap = (p1.radius + p2.radius) - dist;
                    const nx = dx / dist;
                    const ny = dy / dist;

                    // Displace particles so they don't stick
                    if (p1 !== selectedParticle) {
                        p1.x -= nx * overlap * 0.5;
                        p1.y -= ny * overlap * 0.5;
                    }
                    if (p2 !== selectedParticle) {
                        p2.x += nx * overlap * 0.5;
                        p2.y += ny * overlap * 0.5;
                    }

                    // Vector velocity math (elastic momentum equations)
                    const kx = p1.vx - p2.vx;
                    const ky = p1.vy - p2.vy;
                    const p = 2 * (nx * kx + ny * ky) / (p1.mass + p2.mass);

                    if (p1 !== selectedParticle) {
                        p1.vx -= p * p2.mass * nx;
                        p1.vy -= p * p2.mass * ny;
                    }
                    if (p2 !== selectedParticle) {
                        p2.vx += p * p1.mass * nx;
                        p2.vy += p * p1.mass * ny;
                    }
                }
            }
        }
    }

    // Engine ticking loop
    function loopPhysics() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // draw spatial grid helper
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.04)';
        ctx.lineWidth = 1;
        const gridSize = 30;
        for (let x = 0; x < canvas.width; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }

        // tick updates
        handleParticleCollisions();
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(loopPhysics);
    }
    loopPhysics();
}

// ==========================================================================
// 7. INITIALIZE EVERYTHING
// ==========================================================================
window.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initSmoothScroll();
    initCustomCursor();
    initWebGLScene();
    initScrollAnimations();
    initPhysicsSandbox();
    
    // Initialize Lucide Icons if available
    if (window.lucide) {
        window.lucide.createIcons();
    }
});
