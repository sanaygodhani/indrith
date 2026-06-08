// Initialize Lenis Smooth Scroll
const lenis = new Lenis({
    duration: 1.2,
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

// Three.js Hero Animation
class HeroScene {
    constructor() {
        this.canvas = document.querySelector('#hero-canvas');
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        this.camera.position.z = 3;
        
        this.init();
        this.addObjects();
        this.addLights();
        this.animate();
        this.handleResize();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height, false);
    }

    addObjects() {
        // Abstract Geometric Object (Torus Knot)
        const geometry = new THREE.TorusKnotGeometry(1, 0.3, 200, 32);
        this.material = new THREE.MeshPhysicalMaterial({
            color: 0x0033ff,
            metalness: 0.9,
            roughness: 0.1,
            wireframe: true,
            emissive: 0x001144,
            transparent: true,
            opacity: 0.8,
        });
        
        this.mesh = new THREE.Mesh(geometry, this.material);
        this.scene.add(this.mesh);
        
        // Secondary outer wireframe for depth
        const outerGeo = new THREE.IcosahedronGeometry(2, 2);
        const outerMat = new THREE.MeshBasicMaterial({
            color: 0x0033ff,
            wireframe: true,
            transparent: true,
            opacity: 0.1
        });
        this.outerMesh = new THREE.Mesh(outerGeo, outerMat);
        this.scene.add(this.outerMesh);

        this.mouse = new THREE.Vector2();
        this.targetMouse = new THREE.Vector2();

        window.addEventListener('mousemove', (e) => {
            this.targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
            this.targetMouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        });
    }

    addLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        this.pointLight = new THREE.PointLight(0x0033ff, 2);
        this.pointLight.position.set(2, 3, 4);
        this.scene.add(this.pointLight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Lerp mouse
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

        this.mesh.rotation.x += 0.005 + (this.mouse.y * 0.01);
        this.mesh.rotation.y += 0.005 + (this.mouse.x * 0.01);
        
        this.outerMesh.rotation.y -= 0.002;
        this.outerMesh.rotation.x += 0.001;

        if (this.pointLight) {
            this.pointLight.position.x = this.mouse.x * 2;
            this.pointLight.position.y = this.mouse.y * 2;
        }
        
        this.renderer.render(this.scene, this.camera);
    }

    handleResize() {
        // Handled in init and resize
    }
}

// GSAP Animations
class MotionController {
    constructor() {
        this.initLoader();
        this.initHeroAnimations();
        this.initManifestoReveal();
        this.initHorizontalScroll();
        this.initServiceHover();
    }

    initLoader() {
        const tl = gsap.timeline();
        tl.to('.loader-progress', {
            width: '100%',
            duration: 1.5,
            ease: 'power4.inOut'
        })
        .to('.loader', {
            yPercent: -100,
            duration: 1,
            ease: 'expo.inOut',
            onComplete: () => {
                document.getElementById('loader').style.display = 'none';
            }
        }, '+=0.2')
        .from('.hero-title .line', {
            y: 100,
            duration: 1.2,
            stagger: 0.1,
            ease: 'expo.out'
        }, '-=0.5')
        .from('.hero-subline', {
            opacity: 0,
            y: 20,
            duration: 0.8
        }, '-=0.8')
        .from('.header', {
            y: -50,
            opacity: 0,
            duration: 0.8
        }, '-=0.8');
    }

    initHeroAnimations() {
        // Custom Cursor
        const cursor = document.querySelector('.cursor');
        window.addEventListener('mousemove', (e) => {
            gsap.to(cursor, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1,
                ease: 'power2.out'
            });
        });

        const generalHovers = document.querySelectorAll('a, .menu-toggle, .service-item');
        generalHovers.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('active'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
        });

        const showcaseHovers = document.querySelectorAll('.showcase-item');
        showcaseHovers.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('project-active'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('project-active'));
        });
        
        // Parallax for hero text
        window.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 40;
            const y = (e.clientY / window.innerHeight - 0.5) * 40;
            
            gsap.to('.hero-text', {
                x: x,
                y: y,
                duration: 1,
                ease: 'power2.out'
            });
        });
    }

    initManifestoReveal() {
        gsap.registerPlugin(ScrollTrigger);
        
        const revealText = document.querySelector('.reveal-text');
        if (!revealText) return;

        // Split text into words for a more "Elite" reveal
        const text = revealText.textContent;
        revealText.innerHTML = text.split(' ').map(word => `<span class="word-wrapper"><span class="word">${word}</span></span>`).join(' ');

        gsap.from('.word', {
            scrollTrigger: {
                trigger: revealText,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            y: '100%',
            opacity: 0,
            duration: 1,
            stagger: 0.02,
            ease: 'expo.out'
        });
    }

    initHorizontalScroll() {
        const track = document.querySelector('.showcase-track');
        if (!track) return;

        const getScrollAmount = () => {
            let trackWidth = track.offsetWidth;
            return -(trackWidth - window.innerWidth);
        };

        const fill = document.querySelector('.progress-bar-fill');
        const label = document.querySelector('.showcase-progress-label');

        const tween = gsap.to(track, {
            x: getScrollAmount,
            ease: 'none',
            scrollTrigger: {
                trigger: '.showcase',
                start: 'top top',
                end: () => `+=${track.offsetWidth}`,
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                    const progress = Math.round(self.progress * 100);
                    if (fill) fill.style.width = `${progress}%`;
                    if (label) label.textContent = `TRACK STATUS // ${progress}%`;
                }
            }
        });

        // Image Parallax and details stagger reveal within horizontal scroll
        const items = document.querySelectorAll('.showcase-item');
        items.forEach(item => {
            const img = item.querySelector('.showcase-img');
            if (img) {
                gsap.fromTo(img, {
                    x: -60
                }, {
                    x: 60,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: item,
                        containerAnimation: tween,
                        start: 'left right',
                        end: 'right left',
                        scrub: true
                    }
                });
            }

            // Stagger reveal title & metadata rows when card rolls into viewport
            const num = item.querySelector('.item-num');
            const title = item.querySelector('.item-title');
            const details = item.querySelectorAll('.detail-row');

            if (num || title) {
                gsap.from([num, title], {
                    opacity: 0,
                    y: 30,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: item,
                        containerAnimation: tween,
                        start: 'left 85%',
                        toggleActions: 'play none none reverse'
                    }
                });
            }

            if (details.length > 0) {
                gsap.from(details, {
                    opacity: 0,
                    y: 15,
                    duration: 0.6,
                    stagger: 0.05,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: item,
                        containerAnimation: tween,
                        start: 'left 80%',
                        toggleActions: 'play none none reverse'
                    }
                });
            }
        });
    }

    initServiceHover() {
        const items = document.querySelectorAll('.service-item');
        items.forEach(item => {
            item.addEventListener('mouseenter', () => {
                gsap.to(item.querySelector('.service-num'), {
                    x: 10,
                    color: '#0033ff',
                    duration: 0.3
                });
            });
            item.addEventListener('mouseleave', () => {
                gsap.to(item.querySelector('.service-num'), {
                    x: 0,
                    color: '#0033ff',
                    duration: 0.3
                });
            });
        });
    }
}

// Boot
window.addEventListener('DOMContentLoaded', () => {
    new HeroScene();
    new MotionController();
});
