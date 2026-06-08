// Initialize Lenis Smooth Scroll
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// GSAP Timelines (Loader and Reveal)
const tl = gsap.timeline();
tl.to('.loader-bar-fill', {
    width: '100%',
    duration: 1.2,
    ease: 'power3.inOut'
})
.to('.loader', {
    yPercent: -100,
    duration: 0.8,
    ease: 'expo.inOut',
    onComplete: () => {
        document.getElementById('loader').style.display = 'none';
    }
}, '+=0.2')
.from('.hud-header', {
    y: -40,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out'
}, '-=0.3')
.from('.hud-left-panel', {
    x: -30,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out'
}, '-=0.4')
.from('.hud-control-panel', {
    x: 30,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out'
}, '-=0.4')
.from('.scroll-indicator', {
    opacity: 0,
    y: 20,
    duration: 0.6
}, '-=0.2');

// Custom Cursor setup
const cursor = document.querySelector('.cursor');
window.addEventListener('mousemove', (e) => {
    gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.08,
        ease: 'power2.out'
    });
});

const interactiveElements = document.querySelectorAll('a, button, input[type="range"]');
interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
});

// Three.js Volumetric Glass Refraction Twin
class RefractionWorkstation {
    constructor() {
        this.canvas = document.querySelector('#canvas-webgl');
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight, false);
        
        // PBR tone mapping for physical glass refraction look
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, this.canvas.clientWidth / this.canvas.clientHeight, 0.1, 100);
        this.camera.position.z = 5.5;
        
        this.clock = new THREE.Clock();
        
        // Parameters for sliders
        this.params = {
            transmission: 0.9,
            ior: 1.50,
            glow: 2.0,
            twist: 1.0,
            colorSpeed: 0.15
        };
        
        this.init();
        this.addObjects();
        this.addLights();
        this.bindEvents();
        this.animate();
    }
    
    init() {
        window.addEventListener('resize', () => this.resize());
        this.resize();
    }
    
    resize() {
        const width = this.canvas.parentNode.clientWidth;
        const height = this.canvas.parentNode.clientHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height, false);
    }
    
    addObjects() {
        // High quality Torus Knot representing hand-blown neon glass sculpture
        this.geometry = new THREE.TorusKnotGeometry(1.0, 0.28, 240, 32, 3, 4);
        
        // Save original positions
        this.originalPositions = this.geometry.attributes.position.clone();
        
        // Physical glass shader material
        this.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(0x00f0ff),
            metalness: 0.05,
            roughness: 0.08,
            transmission: this.params.transmission, // Glass transparency
            ior: this.params.ior,                   // Index of refraction
            thickness: 1.2,                         // Glass thickness
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            transparent: true,
            opacity: 1.0,
            side: THREE.DoubleSide,
            emissive: new THREE.Color(0x0033ff),
            emissiveIntensity: 0.2
        });
        
        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.mesh);
        
        // Volumetric inner gas core (glowing particles)
        const coreGeo = new THREE.TorusKnotGeometry(1.0, 0.08, 160, 16, 3, 4);
        this.coreMat = new THREE.PointsMaterial({
            color: new THREE.Color(0x0033ff),
            size: 0.025,
            transparent: true,
            opacity: 0.6
        });
        this.corePoints = new THREE.Points(coreGeo, this.coreMat);
        this.scene.add(this.corePoints);
    }
    
    addLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.1);
        this.scene.add(ambient);
        
        // Strong key light for glass reflections
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
        keyLight.position.set(5, 8, 5);
        this.scene.add(keyLight);
        
        // Inner glowing light simulating xenon gas charge
        this.glowLight = new THREE.PointLight(0x00f0ff, this.params.glow, 10);
        this.glowLight.position.set(0, 0, 0);
        this.scene.add(this.glowLight);
        
        // Rim light
        const rimLight = new THREE.PointLight(0x0033ff, 1.5, 8);
        rimLight.position.set(0, 3, -4);
        this.scene.add(rimLight);
    }
    
    bindEvents() {
        const sliders = {
            trans: document.getElementById('param-trans'),
            ior: document.getElementById('param-ior'),
            glow: document.getElementById('param-glow'),
            twist: document.getElementById('param-twist')
        };
        
        const displays = {
            trans: document.getElementById('val-trans'),
            ior: document.getElementById('val-ior'),
            glow: document.getElementById('val-glow'),
            twist: document.getElementById('val-twist')
        };
        
        sliders.trans.addEventListener('input', (e) => {
            this.params.transmission = parseFloat(e.target.value);
            displays.trans.textContent = this.params.transmission.toFixed(2);
            this.material.transmission = this.params.transmission;
        });
        
        sliders.ior.addEventListener('input', (e) => {
            this.params.ior = parseFloat(e.target.value);
            displays.ior.textContent = this.params.ior.toFixed(2);
            this.material.ior = this.params.ior;
            
            // Update HUD display
            document.querySelector('.benchmark-ior').textContent = `GLASS // IOR: ${this.params.ior.toFixed(2)}`;
        });
        
        sliders.glow.addEventListener('input', (e) => {
            this.params.glow = parseFloat(e.target.value);
            displays.glow.textContent = this.params.glow.toFixed(1);
            this.glowLight.intensity = this.params.glow;
            this.material.emissiveIntensity = this.params.glow * 0.1;
            this.coreMat.opacity = Math.min(this.params.glow * 0.3, 1.0);
        });
        
        sliders.twist.addEventListener('input', (e) => {
            this.params.twist = parseFloat(e.target.value);
            displays.twist.textContent = this.params.twist.toFixed(1);
        });
        
        document.getElementById('btn-reset').addEventListener('click', () => {
            this.params = { transmission: 0.9, ior: 1.50, glow: 2.0, twist: 1.0, colorSpeed: 0.15 };
            
            sliders.trans.value = 0.9; displays.trans.textContent = "0.90";
            sliders.ior.value = 1.50; displays.ior.textContent = "1.50";
            sliders.glow.value = 2.0; displays.glow.textContent = "2.0";
            sliders.twist.value = 1.0; displays.twist.textContent = "1.0";
            
            this.material.transmission = 0.9;
            this.material.ior = 1.50;
            this.glowLight.intensity = 2.0;
            this.material.emissiveIntensity = 0.2;
            this.coreMat.opacity = 0.6;
            
            document.querySelector('.benchmark-ior').textContent = `GLASS // IOR: 1.50`;
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        const twistVal = this.params.twist;
        
        // 1. Slow iridescence/hue transition for spatial light feel
        const mainHue = (0.5 + Math.sin(time * this.params.colorSpeed) * 0.15) % 1.0;
        const color = new THREE.Color().setHSL(mainHue, 0.9, 0.5);
        
        this.material.color.copy(color);
        this.glowLight.color.copy(color);
        
        // Inner points neon blue contrast
        const secHue = (mainHue + 0.35) % 1.0;
        const secColor = new THREE.Color().setHSL(secHue, 1.0, 0.5);
        this.coreMat.color.copy(secColor);
        
        // 2. Slow physics-based wave twists to geometry
        const pos = this.geometry.attributes.position;
        const orig = this.originalPositions;
        
        for (let i = 0; i < pos.count; i++) {
            const x = orig.getX(i);
            const y = orig.getY(i);
            const z = orig.getZ(i);
            
            // Dynamic deformation equation
            const angle = Math.atan2(y, x);
            const wave = Math.sin(angle * 3 + time * (twistVal * 1.5)) * 0.05 * twistVal;
            
            pos.setXYZ(i, x + wave * Math.cos(angle), y + wave * Math.sin(angle), z);
        }
        pos.needsUpdate = true;
        this.geometry.computeVertexNormals();
        
        // 3. Rotations
        this.mesh.rotation.y = time * 0.12 * twistVal;
        this.mesh.rotation.x = time * 0.08 * twistVal;
        
        this.corePoints.rotation.y = time * 0.12 * twistVal;
        this.corePoints.rotation.x = time * 0.08 * twistVal;
        
        this.renderer.render(this.scene, this.camera);
        this.updateFPS();
    }
    
    updateFPS() {
        if (!this.lastTime) {
            this.lastTime = performance.now();
            this.frames = 0;
            return;
        }
        this.frames++;
        const now = performance.now();
        if (now >= this.lastTime + 1000) {
            const fpsVal = Math.round((this.frames * 1000) / (now - this.lastTime));
            document.querySelector('.render-fps').textContent = `FPS: ${fpsVal} // GLOW_STABLE`;
            this.frames = 0;
            this.lastTime = now;
        }
    }
}

// Boot
window.addEventListener('DOMContentLoaded', () => {
    new RefractionWorkstation();
    
    // GSAP ScrollTrigger reveals
    gsap.registerPlugin(ScrollTrigger);
    
    gsap.from('.content-header .category', {
        scrollTrigger: {
            trigger: '.project-content',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 15,
        duration: 0.5
    });

    gsap.from('.project-title', {
        scrollTrigger: {
            trigger: '.project-content',
            start: 'top 75%',
            toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: 'power3.out'
    });

    gsap.from('.meta-col', {
        scrollTrigger: {
            trigger: '.project-meta-grid',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power2.out'
    });

    gsap.from('.col-main p, .technical-spec-box', {
        scrollTrigger: {
            trigger: '.editorial-grid',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 35,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power2.out'
    });
});
