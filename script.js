// ===================================
// THREE.JS 3D BACKGROUND SCENE
// ===================================

let scene, camera, renderer, particles, spheres = [];
let mouseX = 0, mouseY = 0;
let scrollY = 0;

function initThreeJS() {
    const canvas = document.getElementById('webgl-canvas');
    
    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a0a, 10, 100);
    
    // Camera setup
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 15;
    
    // Renderer setup
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0a0a0a, 0);
    
    // Create floating candy spheres (matching your 3 products)
    createCandySpheres();
    
    // Create particle field
    createParticleField();
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0xFF0080, 2, 50);
    pointLight1.position.set(10, 10, 10);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0x00DFD8, 2, 50);
    pointLight2.position.set(-10, -10, 10);
    scene.add(pointLight2);
    
    const pointLight3 = new THREE.PointLight(0x7928CA, 2, 50);
    pointLight3.position.set(0, 10, -10);
    scene.add(pointLight3);
    
    // Mouse tracking
    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });
    
    // Window resize
    window.addEventListener('resize', onWindowResize, false);
    
    // Start animation
    animateThree();
}

function createCandySpheres() {
    const sphereConfigs = [
        { color: 0xFF0080, size: 1.5, posX: -8, posY: 3, posZ: -5 },  // Small - Pink
        { color: 0x00DFD8, size: 2, posX: 0, posY: -2, posZ: -8 },     // Medium - Cyan
        { color: 0x7928CA, size: 2.5, posX: 7, posY: 1, posZ: -6 }     // Large - Purple
    ];
    
    sphereConfigs.forEach(config => {
        // Main sphere
        const geometry = new THREE.SphereGeometry(config.size, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: config.color,
            emissive: config.color,
            emissiveIntensity: 0.3,
            shininess: 100,
            transparent: true,
            opacity: 0.8
        });
        
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(config.posX, config.posY, config.posZ);
        
        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(config.size * 1.3, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: config.color,
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        sphere.add(glow);
        
        scene.add(sphere);
        spheres.push({ 
            mesh: sphere, 
            initialY: config.posY, 
            initialX: config.posX,
            initialZ: config.posZ,
            speed: Math.random() * 0.5 + 0.3 
        });
    });
}

function createParticleField() {
    const particleCount = 1000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    const colorPalette = [
        new THREE.Color(0xFF0080),
        new THREE.Color(0x7928CA),
        new THREE.Color(0x00DFD8)
    ];
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 50;
        positions[i + 1] = (Math.random() - 0.5) * 50;
        positions[i + 2] = (Math.random() - 0.5) * 30;
        
        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
        size: 0.1,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });
    
    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

function animateThree() {
    requestAnimationFrame(animateThree);
    
    const time = Date.now() * 0.0005;
    
    // Calculate scroll progress (0 to 1)
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = Math.min(scrollY / maxScroll, 1);
    
    // Define scroll stages for the journey
    // Stage 1: 0-0.25 (Top left, far away → Move right and closer)
    // Stage 2: 0.25-0.5 (Continue right → Move left and even closer)
    // Stage 3: 0.5-0.75 (Move left → Move right and very close)
    // Stage 4: 0.75-1.0 (Final position, closest)
    
    // Animate spheres along the path
    spheres.forEach((sphereObj, index) => {
        const sphere = sphereObj.mesh;
        
        // Floating animation (subtle)
        const floatOffset = Math.sin(time * sphereObj.speed) * 0.5;
        
        // Z-axis (depth) - starts far away (-50) and comes closer (15)
        let targetZ;
        if (scrollProgress < 0.25) {
            // Stage 1: Far away
            targetZ = -50 + (scrollProgress / 0.25) * 35; // -50 to -15
        } else if (scrollProgress < 0.5) {
            // Stage 2: Coming closer
            targetZ = -15 + ((scrollProgress - 0.25) / 0.25) * 20; // -15 to 5
        } else if (scrollProgress < 0.75) {
            // Stage 3: Getting very close
            targetZ = 5 + ((scrollProgress - 0.5) / 0.25) * 8; // 5 to 13
        } else {
            // Stage 4: Final position (closest)
            targetZ = 13 + ((scrollProgress - 0.75) / 0.25) * 2; // 13 to 15
        }
        
        // X-axis (horizontal movement) - Bent arrow path: Left → Right → Left → Right
        let targetX;
        if (scrollProgress < 0.25) {
            // Stage 1: Start from far left, move right
            targetX = -25 + (scrollProgress / 0.25) * 35; // -25 to 10
        } else if (scrollProgress < 0.5) {
            // Stage 2: From right, curve strongly to LEFT
            const stageProgress = (scrollProgress - 0.25) / 0.25;
            targetX = 10 - (stageProgress * 35); // 10 to -25 (smooth transition to far left)
        } else if (scrollProgress < 0.75) {
            // Stage 3: From far left, move strongly to RIGHT
            targetX = -25 + ((scrollProgress - 0.5) / 0.25) * 40; // -25 to 15
        } else {
            // Stage 4: Final move and settle to original position
            const stageProgress = (scrollProgress - 0.75) / 0.25;
            targetX = 15 - (stageProgress * (15 - sphereObj.initialX));
        }
        
        // Y-axis (vertical movement) - Subtle wave
        let targetY;
        if (scrollProgress < 0.5) {
            targetY = 10 + Math.sin(scrollProgress * Math.PI * 2) * 5;
        } else {
            targetY = sphereObj.initialY + Math.sin((scrollProgress - 0.5) * Math.PI * 2) * 3;
        }
        
        // Apply positions with smooth interpolation
        sphere.position.x = THREE.MathUtils.lerp(sphere.position.x, targetX + (index * 2), 0.08);
        sphere.position.y = THREE.MathUtils.lerp(sphere.position.y, targetY + floatOffset, 0.08);
        sphere.position.z = THREE.MathUtils.lerp(sphere.position.z, targetZ + (index * -2), 0.08);
        
        // Rotation (speeds up as it gets closer)
        const rotationSpeed = 0.005 + (scrollProgress * 0.015);
        sphere.rotation.x += rotationSpeed;
        sphere.rotation.y += rotationSpeed * 1.5;
        
        // Subtle mouse interaction (reduced when scrolling)
        const mouseInfluence = 1 - (scrollProgress * 0.7);
        sphere.position.x += (mouseX * 2) * 0.01 * mouseInfluence;
    });
    
    // Animate particles
    if (particles) {
        particles.rotation.y += 0.0002;
        particles.rotation.x += 0.0001;
        
        // Mouse interaction for particles
        particles.position.x = mouseX * 0.5;
        particles.position.y = mouseY * 0.5;
        
        // Scroll interaction - particles move with scroll
        particles.position.z = -20 + (scrollProgress * 35);
    }
    
    // Camera movement - starts far back, moves closer
    const cameraZ = 30 - (scrollProgress * 15); // 30 to 15
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, cameraZ, 0.05);
    
    // Subtle mouse-based camera movement
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.02;
    camera.position.y += (mouseY * 1 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Initialize Three.js scene
if (typeof THREE !== 'undefined') {
    initThreeJS();
}

// ===================================
// LENIS SMOOTH SCROLLING
// ===================================

// Initialize Lenis smooth scrolling
const lenis = new Lenis({
    duration: 1.8,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Track scroll position for 3D scene
lenis.on('scroll', (e) => {
    scrollY = e.scroll;
});

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update);

// Custom Cursor
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

if (cursorDot && cursorOutline) {
    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;
        
        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;
        
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: 'forwards' });
    });
    
    // Hover effects for interactive elements
    document.querySelectorAll('a, button').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.style.transform = 'scale(2)';
            cursorOutline.style.transform = 'scale(1.5)';
        });
        el.addEventListener('mouseleave', () => {
            cursorDot.style.transform = 'scale(1)';
            cursorOutline.style.transform = 'scale(1)';
        });
    });
}

// Current Time Display
function updateTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeEl = document.getElementById('currentTime');
    if (timeEl) {
        timeEl.textContent = `${hours}:${minutes}`;
    }
}
updateTime();
setInterval(updateTime, 1000);

// Hero Title Animation
gsap.from('.hero-massive-title .word', {
    opacity: 0,
    y: 100,
    duration: 1.2,
    stagger: 0.2,
    ease: 'power4.out'
});

gsap.from('.hero-label', {
    opacity: 0,
    y: 30,
    duration: 1,
    delay: 0.3,
    ease: 'power3.out'
});

gsap.from('.hero-tagline', {
    opacity: 0,
    y: 30,
    duration: 1,
    delay: 0.8,
    ease: 'power3.out'
});

// Hero Layers Parallax
gsap.to('.layer-1', {
    y: -100,
    scrollTrigger: {
        trigger: '.immersive-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
    }
});

gsap.to('.layer-2', {
    y: -150,
    scrollTrigger: {
        trigger: '.immersive-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
    }
});

gsap.to('.layer-3', {
    y: -200,
    scrollTrigger: {
        trigger: '.immersive-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
    }
});

// Sticky Text Reveal
gsap.to('.reveal-title', {
    backgroundImage: 'linear-gradient(90deg, #FF0080 0%, #7928CA 50%, #00DFD8 100%)',
    webkitBackgroundClip: 'text',
    webkitTextFillColor: 'transparent',
    scrollTrigger: {
        trigger: '.sticky-reveal',
        start: 'top top',
        end: 'bottom center',
        scrub: 1,
        onUpdate: (self) => {
            const progress = self.progress;
            document.querySelector('.reveal-title').style.opacity = 0.3 + (progress * 0.7);
        }
    }
});

// Horizontal Scroll
const horizontalSection = document.querySelector('.horizontal-section');
const horizontalContent = document.querySelector('.horizontal-content');

if (horizontalSection && horizontalContent) {
    const getScrollAmount = () => {
        const scrollWidth = horizontalContent.scrollWidth;
        return -(scrollWidth - window.innerWidth);
    };
    
    const tween = gsap.to(horizontalContent, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
            trigger: horizontalSection,
            start: 'top top',
            end: () => `+=${horizontalContent.scrollWidth - window.innerWidth}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true
        }
    });
}

// Product Orbs Animation
gsap.utils.toArray('.product-orb').forEach((orb, index) => {
    gsap.from(orb, {
        scale: 0.5,
        rotation: -180,
        opacity: 0,
        duration: 1.5,
        scrollTrigger: {
            trigger: orb,
            start: 'left center',
            end: 'right center',
            containerAnimation: gsap.utils.toArray('.horizontal-content')[0] ? 
                gsap.getById(gsap.utils.toArray('.horizontal-content')[0].id) : null,
            toggleActions: 'play none none reverse'
        }
    });
});

// Parallax Image Section
gsap.to('.parallax-image', {
    y: -200,
    scrollTrigger: {
        trigger: '.parallax-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
    }
});

// Stats Counter Animation
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const counter = setInterval(() => {
                current += increment;
                if (current >= target) {
                    entry.target.textContent = target + (target === 100 ? '%' : '+');
                    clearInterval(counter);
                } else {
                    entry.target.textContent = Math.floor(current);
                }
            }, 16);
            
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(stat => {
    statsObserver.observe(stat);
});

// Magnetic Button Effect
const magneticButton = document.querySelector('.magnetic-button');
if (magneticButton) {
    magneticButton.addEventListener('mousemove', (e) => {
        const rect = magneticButton.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        gsap.to(magneticButton, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
    
    magneticButton.addEventListener('mouseleave', () => {
        gsap.to(magneticButton, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: 'elastic.out(1, 0.3)'
        });
    });
    
    magneticButton.addEventListener('click', () => {
        alert('Contact form coming soon! Email us at: hello@bellyjoy.com');
    });
}

// Smooth scroll to sections
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            lenis.scrollTo(target, {
                offset: 0,
                duration: 2.5
            });
        }
    });
});

// Performance optimization
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (prefersReducedMotion.matches) {
    gsap.globalTimeline.timeScale(0);
    lenis.options.duration = 0.1;
}

console.log('🍬 Belly Joy — Futuristic experience initialized');
console.log('✨ Lenis + GSAP + ScrollTrigger active');
