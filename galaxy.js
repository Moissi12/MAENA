let scene, camera, renderer, galaxy, maenaGroup, isZoomed = false;
const targetCameraPos = new THREE.Vector3();
let defaultCameraPos = new THREE.Vector3(0, 7, 12);
const planeteMeshes = [];
const glowMeshes = [];
const shootingStars = [];

// Fonction pour déclencher manuellement la pluie d'étoiles
function triggerMeteorShower() {
    if (typeof triggerHaptic === 'function') triggerHaptic(30);

    // Jouer le son de vent stellaire
    const windSfx = document.getElementById('sfx-wind');
    if (windSfx) {
        windSfx.currentTime = 0; // Recommencer au début si on clique plusieurs fois
        windSfx.play().catch(e => console.log("Audio SFX bloqué:", e));
    }

    // Active l'illumination intense du nom MAËNA
    if (maenaGroup) maenaGroup.userData.glowFactor = 1.0;
    shootingStars.forEach((star, i) => {
        // On utilise un petit délai pour chaque étoile pour un effet plus naturel
        setTimeout(() => {
            star.userData.active = true;
            star.userData.timer = 0;
            star.position.set(12 + Math.random() * 5, 4 + Math.random() * 4, (Math.random() - 0.5) * 15);
            star.material.color.set(Math.random() > 0.5 ? 0xff4081 : 0x00e5ff);
            star.material.opacity = 1;
        }, i * 250); 
    });
}

// Fonction pour créer une texture de texte élégante
function createTextTexture(text) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1024;
    canvas.height = 256;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 140px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 30;
    ctx.fillText(text, 512, 128);
    return new THREE.CanvasTexture(canvas);
}

const planeteData = [
    {
        titre: "Le Secret... 🤫",
        texte: "Bon... Puisque tu insistes tant et que tu veux vraiment savoir, je vais arrêter de me cacher et te dire toute la vérité. En fait, tu as vu juste depuis le début, même sans t'en rendre compte. 🎯",
        color: 0xff007f, x: -4, z: 4
    },
    {
        titre: "Ce que tu as changé 🌹",
        texte: "La fille qui a complètement bousculé ma vie et qui m'a changé à jamais, c'est toi, Maëna. 👑✨ Quand je repense à nos tout premiers messages, il y a des années, je me rappelle à quel point tout a commencé simplement. ⏳💭 Mais au fil du temps, nos discussions sont devenues de plus en plus profondes, et tu es devenue la toute première fille avec qui j'ai partagé des choses aussi sérieuses et vraies. 🔥❤️",
        color: 0x00ffff, x: 0, z: -5
    },
    {
        titre: "Mon Cœur... 🪨",
        texte: "C'est vrai qu'avant, j'avais peut-être ce côté un peu distant, ce 'cœur en pierre' dont tu parles. 🪨 Éléments par éléments, sans même forcer, tu as fait tomber toutes mes barrières. 🚪💥 Tu as apporté tellement de douceur dans ma vie que ma façon de voir le monde a totalement changé grâce à toi. 🌍💫",
        color: 0x70ff00, x: 4, z: 4
    }
];

// Fonction magique pour ajuster la distance de la caméra selon la taille de l'écran
function checkViewport() {
    if (window.innerWidth < window.innerHeight) {
        // Mode Portrait (Téléphone vertical) : On recule la caméra pour tout voir
        defaultCameraPos.set(0, 11, 17);
    } else {
        // Mode Paysage (PC ou Téléphone à l'horizontale)
        defaultCameraPos.set(0, 7, 12);
    }
}

function initGalaxyAnimation() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020208, 0.02);

    checkViewport();

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.copy(defaultCameraPos);

    renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        powerPreference: "high-performance",
        precision: window.innerWidth < window.innerHeight ? "mediump" : "highp"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Évite de faire ramer les téléphones
    document.body.appendChild(renderer.domElement);

    // --- LE NOM MAËNA ---
    maenaGroup = new THREE.Group();
    maenaGroup.userData = { glowFactor: 0 };
    const isMobile = window.innerWidth < window.innerHeight;

    const textTexture = createTextTexture("MAËNA");
    const textGeo = new THREE.PlaneGeometry(isMobile ? 4 : 6, isMobile ? 1 : 1.5);
    const textMat = new THREE.MeshBasicMaterial({ 
        map: textTexture, 
        transparent: true, 
        side: THREE.DoubleSide 
    });
    const textMesh = new THREE.Mesh(textGeo, textMat);
    textMesh.position.set(0, 1.5, 0);
    maenaGroup.add(textMesh);
    scene.add(maenaGroup);

    // --- LE VORTEX DE PARTICULES ---
    const particleCount = isMobile ? 2000 : 4000; // Légère baisse pour plus de fluidité sur mobile
    const galaxyGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const t = (i / particleCount) * Math.PI * 2 * 10; 
        const r = Math.pow(i / particleCount, 1.3) * (isMobile ? 7 : 10) + 0.5;
        positions[i * 3] = Math.cos(t) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.4; 
        positions[i * 3 + 2] = Math.sin(t) * r;
        const mix = i / particleCount;
        colors[i * 3] = 0.8; colors[i * 3 + 1] = mix * 0.2; colors[i * 3 + 2] = 0.5 + (1.0 - mix) * 0.5;  
    }
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const galaxyMat = new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
    galaxy = new THREE.Points(galaxyGeo, galaxyMat);
    scene.add(galaxy);

    // --- PLANÈTES INTERACTIVES ---
    planeteData.forEach((data, index) => {
        const pRadius = isMobile ? 0.35 : 0.4;
        // Réduction du nombre de segments sur mobile (16 au lieu de 32)
        const segments = isMobile ? 16 : 32;
        const pGeo = new THREE.SphereGeometry(pRadius, segments, segments);
        const pMat = new THREE.MeshBasicMaterial({ color: data.color });
        const mesh = new THREE.Mesh(pGeo, pMat);
        
        // Ajustement des positions sur mobile
        const factor = isMobile ? 0.8 : 1;
        mesh.position.set(data.x * factor, 0, data.z * factor);
        mesh.userData = { id: index, titre: data.titre };
        scene.add(mesh);
        planeteMeshes.push(mesh);

        const gGeo = new THREE.SphereGeometry(pRadius * 1.5, isMobile ? 12 : 16, isMobile ? 12 : 16);
        const gMat = new THREE.MeshBasicMaterial({ color: data.color, transparent: true, opacity: 0.2, wireframe: true });
        const glow = new THREE.Mesh(gGeo, gMat);
        glow.position.copy(mesh.position);
        scene.add(glow);
        glowMeshes.push(glow);
    });

    // --- ÉTOILES FILANTES ---
    const starCount = isMobile ? 2 : 4;
    for (let i = 0; i < starCount; i++) {
        const starGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(1.5, 0.3, 0.3) // Traînée un peu plus longue pour l'effet visuel
        ]);
        
        // On alterne entre rose (#ff4081) et bleu (#00e5ff) au départ
        const color = i % 2 === 0 ? 0xff4081 : 0x00e5ff;
        const starMat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0 });
        const star = new THREE.Line(starGeo, starMat);
        star.userData = { active: false, timer: Math.random() * 600 };
        scene.add(star);
        shootingStars.push(star);
    }

    // --- INTERACTIONS (SOURIS + TACTILE SMARTPHONE) ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const labelEl = document.getElementById('spatial-label');

    function checkInteraction(clientX, clientY, isClick) {
        mouse.x = (clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(planeteMeshes);
        
        if (intersects.length > 0) {
            const obj = intersects[0].object;
            const id = obj.userData.id;
            const data = planeteData[id];
            
            if (isClick && !isZoomed) {
                // Retour haptique lors du clic sur une planète
                if (typeof triggerHaptic === 'function') {
                    triggerHaptic(35);
                }

                targetCameraPos.set(obj.position.x, 1.5, obj.position.z + (isMobile ? 2.5 : 3));
                isZoomed = true;
                setTimeout(() => {
                    document.getElementById('modalTitle').innerText = data.titre;
                    document.getElementById('modalText').innerText = data.texte;
                    document.getElementById('infoModal').classList.add('active');
                }, 500);
            } else if (!isClick) {
                labelEl.style.display = 'block';
                labelEl.style.left = clientX + 'px';
                labelEl.style.top = clientY + 'px';
                labelEl.innerText = obj.userData.titre;
                obj.scale.set(1.2, 1.2, 1.2);
            }
        } else if (!isClick) {
            labelEl.style.display = 'none';
            planeteMeshes.forEach(p => p.scale.set(1, 1, 1));
        }
    }

    // Événements PC
    window.addEventListener('mousemove', (e) => checkInteraction(e.clientX, e.clientY, false));
    window.addEventListener('click', (e) => checkInteraction(e.clientX, e.clientY, true));

    // Événements Écran Tactile (Téléphone)
    window.addEventListener('touchstart', (e) => {
        if(e.touches.length > 0) {
            checkInteraction(e.touches[0].clientX, e.touches[0].clientY, true);
        }
    });
    window.addEventListener('touchmove', (e) => {
        if(e.touches.length > 0) {
            // Met à jour la position pour l'inclinaison sans déclencher de clic
            checkInteraction(e.touches[0].clientX, e.touches[0].clientY, false);
        }
    }, { passive: false });

    // --- BOUCLE DE RENDU ---
    const clock = new THREE.Clock();
    function renderLoop() {
        requestAnimationFrame(renderLoop);
        const elapsedTime = clock.getElapsedTime();

        // Inclinaison de la galaxie basée sur la position de la souris/doigt
        const targetRotX = -mouse.y * 0.15; // Inclinaison haut/bas
        const targetRotY = elapsedTime * 0.04 + (mouse.x * 0.4); // Rotation continue + décalage gauche/droite
        
        galaxy.rotation.x = THREE.MathUtils.lerp(galaxy.rotation.x, targetRotX, 0.05);
        galaxy.rotation.y = THREE.MathUtils.lerp(galaxy.rotation.y, targetRotY, 0.05);

        maenaGroup.position.y = Math.sin(elapsedTime * 1.2) * 0.15;
        
        // Gestion de l'effet de flash (illumination intense)
        if (maenaGroup.userData.glowFactor > 0) maenaGroup.userData.glowFactor -= 0.02;

        maenaGroup.children.forEach((child) => {
            // Animation de rotation douce pour le texte
            child.rotation.y = Math.sin(elapsedTime * 0.5) * 0.2;
            
            // Le nom s'incline aussi légèrement pour un effet 3D (parallaxe)
            child.rotation.x = THREE.MathUtils.lerp(child.rotation.x, -mouse.y * 0.1, 0.05);
            
            if (maenaGroup.userData.glowFactor > 0) {
                // État d'illumination intense : opacité max et agrandissement
                child.material.opacity = 1.0;
                const s = 1 + maenaGroup.userData.glowFactor * 0.5;
                child.scale.set(s, s, 1);
            } else {
                // État normal : scintillement étoilé
                child.material.opacity = 0.8 + Math.sin(elapsedTime * 15) * 0.15 + Math.random() * 0.05;
                child.scale.set(1, 1, 1);
            }
        });

        // Animation des étoiles filantes
        shootingStars.forEach(star => {
            if (!star.userData.active) {
                star.userData.timer--;
                if (star.userData.timer <= 0) {
                    star.userData.active = true;
                    // Position de départ aléatoire en haut à droite
                    star.position.set(12 + Math.random() * 5, 4 + Math.random() * 4, (Math.random() - 0.5) * 15);
                    
                    // On change la couleur aléatoirement à chaque passage pour plus de variété
                    star.material.color.set(Math.random() > 0.5 ? 0xff4081 : 0x00e5ff);
                    star.material.opacity = 1;
                }
            } else {
                // Déplacement vers le bas et la gauche
                star.position.x -= 0.6;
                star.position.y -= 0.15;
                star.material.opacity -= 0.015; // Disparition progressive
                if (star.material.opacity <= 0) {
                    star.userData.active = false;
                    star.userData.timer = 200 + Math.random() * 1000; // Attend avant la prochaine
                }
            }
        });

        planeteMeshes.forEach((mesh, i) => {
            if (!isZoomed) {
                // Effet de parallaxe : les planètes se décalent légèrement avec la souris/doigt
                const data = planeteData[i];
                const factor = isMobile ? 0.8 : 1;
                const targetX = (data.x * factor) + (mouse.x * 0.5);
                const targetZ = (data.z * factor) + (mouse.y * 0.5);

                // On utilise lerp pour que le mouvement soit fluide et non saccadé
                mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, 0.05);
                mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, targetZ, 0.05);
                mesh.position.y = Math.sin(elapsedTime * 1.5 + i) * 0.2;
                glowMeshes[i].position.copy(mesh.position);
            }
            const glowScale = 1 + Math.sin(elapsedTime * 3 + i) * 0.1;
            glowMeshes[i].scale.set(glowScale, glowScale, glowScale);
        });

        if (isZoomed) camera.position.lerp(targetCameraPos, 0.08);
        else camera.position.lerp(defaultCameraPos, 0.05);
        camera.lookAt(0, isZoomed ? 0.8 : 0, 0);

        renderer.render(scene, camera);
    }
    renderLoop();
}

window.addEventListener('resize', () => {
    if(camera && renderer) {
        checkViewport();
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});