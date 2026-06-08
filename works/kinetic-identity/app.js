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

// GSAP Animations (Loader & Page Reveal)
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

// Custom Cursor logic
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

// Three.js Interactive WebGL Workstation
class InteractiveWorkstation {
    constructor() {
        this.canvas = document.querySelector('#canvas-webgl');
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight, false);
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, this.canvas.clientWidth / this.canvas.clientHeight, 0.1, 100);
        this.camera.position.z = 6;
        
        this.clock = new THREE.Clock();
        
        // Initial parameters matching UI slider defaults
        this.params = {
            speed: 1.0,
            noise: 1.5,
            wireframeOpacity: 1.0,
            hue: 220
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
        // High density sphere for vertex displacement
        this.geometry = new THREE.IcosahedronGeometry(1.6, 5);
        
        // Save original positions for reference during perturbation
        this.originalPositions = this.geometry.attributes.position.clone();
        
        // Premium HSL Material
        this.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color().setHSL(this.params.hue / 360, 0.85, 0.5),
            metalness: 0.9,
            roughness: 0.15,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            wireframe: true,
            transparent: true,
            opacity: this.params.wireframeOpacity
        });
        
        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.mesh);
        
        // Outer glow points
        const outerGeo = new THREE.IcosahedronGeometry(2.0, 3);
        const outerMat = new THREE.PointsMaterial({
            color: new THREE.Color().setHSL(this.params.hue / 360, 0.85, 0.5),
            size: 0.03,
            transparent: true,
            opacity: 0.3
        });
        this.outerPoints = new THREE.Points(outerGeo, outerMat);
        this.scene.add(this.outerPoints);
    }
    
    addLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambient);
        
        this.light1 = new THREE.PointLight(0xffffff, 1.5);
        this.light1.position.set(5, 5, 5);
        this.scene.add(this.light1);
        
        this.light2 = new THREE.PointLight(0x0033ff, 2);
        this.light2.position.set(-5, -5, 5);
        this.scene.add(this.light2);
    }
    
    bindEvents() {
        // Bind UI input elements
        const sliders = {
            speed: document.getElementById('param-speed'),
            noise: document.getElementById('param-noise'),
            wire: document.getElementById('param-wire'),
            hue: document.getElementById('param-hue')
        };
        
        const displays = {
            speed: document.getElementById('val-speed'),
            noise: document.getElementById('val-noise'),
            wire: document.getElementById('val-wire'),
            hue: document.getElementById('val-hue')
        };
        
        sliders.speed.addEventListener('input', (e) => {
            this.params.speed = parseFloat(e.target.value);
            displays.speed.textContent = this.params.speed.toFixed(1);
        });
        
        sliders.noise.addEventListener('input', (e) => {
            this.params.noise = parseFloat(e.target.value);
            displays.noise.textContent = this.params.noise.toFixed(1);
        });
        
        sliders.wire.addEventListener('input', (e) => {
            this.params.wireframeOpacity = parseFloat(e.target.value);
            displays.wire.textContent = this.params.wireframeOpacity.toFixed(1);
            this.material.opacity = this.params.wireframeOpacity;
            this.material.wireframe = this.params.wireframeOpacity > 0.05;
        });
        
        sliders.hue.addEventListener('input', (e) => {
            this.params.hue = parseInt(e.target.value);
            displays.hue.textContent = this.params.hue;
            
            const color = new THREE.Color().setHSL(this.params.hue / 360, 0.85, 0.5);
            this.material.color.copy(color);
            this.outerPoints.material.color.copy(color);
            this.light2.color.copy(color);
        });
        
        document.getElementById('btn-reset').addEventListener('click', () => {
            // Reset state
            this.params = { speed: 1.0, noise: 1.5, wireframeOpacity: 1.0, hue: 220 };
            
            // Sync sliders
            sliders.speed.value = 1.0; displays.speed.textContent = "1.0";
            sliders.noise.value = 1.5; displays.noise.textContent = "1.5";
            sliders.wire.value = 1.0; displays.wire.textContent = "1.0";
            sliders.hue.value = 220; displays.hue.textContent = "220";
            
            // Sync materials
            this.material.opacity = 1.0;
            this.material.wireframe = true;
            
            const color = new THREE.Color().setHSL(220 / 360, 0.85, 0.5);
            this.material.color.copy(color);
            this.outerPoints.material.color.copy(color);
            this.light2.color.copy(color);
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        const speedMultiplier = this.params.speed;
        
        // Morph Sphere Vertices based on parameter equations
        const pos = this.geometry.attributes.position;
        const orig = this.originalPositions;
        
        for (let i = 0; i < pos.count; i++) {
            const x = orig.getX(i);
            const y = orig.getY(i);
            const z = orig.getZ(i);
            
            const dist = Math.sqrt(x*x + y*y + z*z);
            const angle = Math.atan2(y, x);
            
            // Parametric displacement wave logic
            const wave = Math.sin(dist * this.params.noise - time * (speedMultiplier * 2.5)) * 
                         Math.cos(angle * 4 + time * speedMultiplier) * 0.22;
            
            const nx = x / dist;
            const ny = y / dist;
            const nz = z / dist;
            
            pos.setXYZ(i, x + nx * wave, y + ny * wave, z + nz * wave);
        }
        pos.needsUpdate = true;
        this.geometry.computeVertexNormals();
        
        // Slow rotates
        this.mesh.rotation.y += 0.003 * speedMultiplier;
        this.mesh.rotation.x += 0.002 * speedMultiplier;
        
        this.outerPoints.rotation.y -= 0.001 * speedMultiplier;
        this.outerPoints.rotation.z += 0.0005 * speedMultiplier;
        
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
            document.querySelector('.render-fps').textContent = `FPS: ${fpsVal} // GPU_ACTIVE`;
            this.frames = 0;
            this.lastTime = now;
        }
    }
}

// Start WebGL and scroll bindings
window.addEventListener('DOMContentLoaded', () => {
    new InteractiveWorkstation();
    
    // Register GSAP ScrollTrigger for editorial reveals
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
