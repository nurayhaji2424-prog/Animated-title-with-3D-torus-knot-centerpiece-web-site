// CyberVerse Explorer - Main JavaScript File
// Advanced 3D Adventure Website with Three.js

class CyberVerseExplorer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = [];
        this.meshes = [];
        this.mouse = { x: 0, y: 0 };
        this.scrollY = 0;
        this.currentSection = 'home';
        this.isLoading = true;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initThreeJS();
        this.createParticleSystem();
        this.createFloatingObjects();
        this.startAnimationLoop();
        this.setupScrollAnimations();
        this.setupLoadingScreen();
        this.setupCustomCursor();
        this.setupCounters();
        this.setupFormHandling();
        this.setupNavigation();
        this.setupWorldCards();
        this.setupMissionCards();
    }

    // Three.js Setup
    initThreeJS() {
        const canvas = document.getElementById('three-canvas');
        const sizes = {
            width: window.innerWidth,
            height: window.innerHeight
        };

        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0a0a0a, 1, 100);

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
        this.camera.position.set(0, 0, 5);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(sizes.width, sizes.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x00ffff, 0.3);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xff00ff, 0.8);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);

        const pointLight = new THREE.PointLight(0xffff00, 0.6, 10);
        pointLight.position.set(-5, 0, 3);
        this.scene.add(pointLight);

        // Handle resize
        window.addEventListener('resize', () => {
            sizes.width = window.innerWidth;
            sizes.height = window.innerHeight;

            this.camera.aspect = sizes.width / sizes.height;
            this.camera.updateProjectionMatrix();

            this.renderer.setSize(sizes.width, sizes.height);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        });
    }

    // Particle System
    createParticleSystem() {
        const particleCount = 1000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 20;     // x
            positions[i + 1] = (Math.random() - 0.5) * 20; // y
            positions[i + 2] = (Math.random() - 0.5) * 20; // z

            // Cycle through cyan, magenta, yellow
            const colorIndex = Math.floor((i / 3) % 3);
            if (colorIndex === 0) {
                colors[i] = 0;     // r
                colors[i + 1] = 1; // g
                colors[i + 2] = 1; // b
            } else if (colorIndex === 1) {
                colors[i] = 1;     // r
                colors[i + 1] = 0; // g
                colors[i + 2] = 1; // b
            } else {
                colors[i] = 1;     // r
                colors[i + 1] = 1; // g
                colors[i + 2] = 0; // b
            }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.02,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);
    }

    // Floating 3D Objects
    createFloatingObjects() {
        // Create various geometric shapes
        const geometries = [
            new THREE.OctahedronGeometry(0.5),
            new THREE.TetrahedronGeometry(0.6),
            new THREE.IcosahedronGeometry(0.4),
            new THREE.DodecahedronGeometry(0.5)
        ];

        const materials = [
            new THREE.MeshPhongMaterial({ 
                color: 0x00ffff, 
                wireframe: true, 
                transparent: true, 
                opacity: 0.6 
            }),
            new THREE.MeshPhongMaterial({ 
                color: 0xff00ff, 
                wireframe: true, 
                transparent: true, 
                opacity: 0.6 
            }),
            new THREE.MeshPhongMaterial({ 
                color: 0xffff00, 
                wireframe: true, 
                transparent: true, 
                opacity: 0.6 
            })
        ];

        for (let i = 0; i < 15; i++) {
            const geometry = geometries[Math.floor(Math.random() * geometries.length)];
            const material = materials[Math.floor(Math.random() * materials.length)];
            const mesh = new THREE.Mesh(geometry, material);

            mesh.position.set(
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 10
            );

            mesh.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );

            mesh.userData = {
                originalPosition: mesh.position.clone(),
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.02
                }
            };

            this.meshes.push(mesh);
            this.scene.add(mesh);
        }

        // Central hero object
        const heroGeometry = new THREE.TorusKnotGeometry(1, 0.3, 100, 16);
        const heroMaterial = new THREE.MeshPhongMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8,
            wireframe: false
        });
        this.heroMesh = new THREE.Mesh(heroGeometry, heroMaterial);
        this.heroMesh.position.set(3, 0, 0);
        this.scene.add(this.heroMesh);
    }

    // Animation Loop
    startAnimationLoop() {
        const animate = () => {
            requestAnimationFrame(animate);

            // Rotate particle system
            if (this.particleSystem) {
                this.particleSystem.rotation.y += 0.001;
                this.particleSystem.rotation.x += 0.0005;
            }

            // Animate floating objects
            this.meshes.forEach((mesh, index) => {
                mesh.rotation.x += mesh.userData.rotationSpeed.x;
                mesh.rotation.y += mesh.userData.rotationSpeed.y;
                mesh.rotation.z += mesh.userData.rotationSpeed.z;

                // Floating motion
                const time = Date.now() * 0.001;
                mesh.position.y = mesh.userData.originalPosition.y + Math.sin(time + index) * 0.5;
            });

            // Animate hero mesh
            if (this.heroMesh) {
                const time = Date.now() * 0.001;
                this.heroMesh.rotation.x = time * 0.5;
                this.heroMesh.rotation.y = time * 0.3;
                this.heroMesh.position.y = Math.sin(time) * 0.3;
            }

            // Mouse interaction
            const targetX = this.mouse.x * 0.001;
            const targetY = this.mouse.y * 0.001;
            
            this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
            this.camera.position.y += (-targetY - this.camera.position.y) * 0.05;
            this.camera.lookAt(this.scene.position);

            // Render
            this.renderer.render(this.scene, this.camera);
        };

        animate();
    }

    // Event Listeners
    setupEventListeners() {
        // Mouse movement
        window.addEventListener('mousemove', (event) => {
            this.mouse.x = event.clientX - window.innerWidth / 2;
            this.mouse.y = event.clientY - window.innerHeight / 2;
            
            // Update custom cursor
            this.updateCursor(event.clientX, event.clientY);
        });

        // Scroll handling
        window.addEventListener('scroll', () => {
            this.scrollY = window.scrollY;
            this.updateScrollAnimations();
            this.updateActiveSection();
        });

        // Loading progress
        window.addEventListener('load', () => {
            setTimeout(() => {
                this.hideLoadingScreen();
            }, 3000);
        });
    }

    // Loading Screen
    setupLoadingScreen() {
        const loadingProgress = document.querySelector('.loading-progress');
        let progress = 0;

        const updateProgress = () => {
            progress += Math.random() * 15;
            if (progress > 100) progress = 100;
            
            loadingProgress.style.width = `${progress}%`;
            
            if (progress < 100) {
                setTimeout(updateProgress, 100 + Math.random() * 200);
            }
        };

        updateProgress();
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('loading-hidden');
        this.isLoading = false;
        
        // Start animations after loading
        this.animateOnLoad();
    }

    animateOnLoad() {
        // Animate hero elements
        gsap.timeline()
            .from('.hero-title .title-line', {
                y: 100,
                opacity: 0,
                duration: 1,
                stagger: 0.2,
                ease: 'power3.out'
            })
            .from('.hero-subtitle', {
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: 'power2.out'
            }, '-=0.5')
            .from('.hero-buttons', {
                y: 30,
                opacity: 0,
                duration: 0.6,
                ease: 'power2.out'
            }, '-=0.3')
            .from('.hero-stats .stat', {
                y: 30,
                opacity: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power2.out'
            }, '-=0.3');
    }

    // Custom Cursor
    setupCustomCursor() {
        const cursor = document.getElementById('cursor-glow');
        
        document.addEventListener('mouseenter', () => {
            cursor.style.opacity = '1';
        });
        
        document.addEventListener('mouseleave', () => {
            cursor.style.opacity = '0';
        });
    }

    updateCursor(x, y) {
        const cursor = document.getElementById('cursor-glow');
        cursor.style.left = `${x}px`;
        cursor.style.top = `${y}px`;
    }

    // Scroll Animations
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Trigger specific animations based on element
                    this.triggerElementAnimation(entry.target);
                }
            });
        }, observerOptions);

        // Observe elements for scroll animations
        const animatedElements = document.querySelectorAll('.world-card, .mission-card, .feature, .contact-feature');
        animatedElements.forEach(el => {
            el.classList.add('fade-in-up');
            observer.observe(el);
        });
    }

    triggerElementAnimation(element) {
        if (element.classList.contains('world-card')) {
            gsap.from(element, {
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: 'power2.out'
            });
        }
    }

    updateScrollAnimations() {
        // Update 3D scene based on scroll
        if (this.camera) {
            const scrollProgress = this.scrollY / (document.body.scrollHeight - window.innerHeight);
            this.camera.position.z = 5 + scrollProgress * 2;
        }
    }

    // Counter Animation
    setupCounters() {
        const counters = document.querySelectorAll('.stat-number');
        
        const animateCounter = (counter) => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000;
            const start = performance.now();
            
            const updateCounter = (currentTime) => {
                const elapsed = currentTime - start;
                const progress = Math.min(elapsed / duration, 1);
                
                const currentValue = Math.floor(progress * target);
                counter.textContent = currentValue.toLocaleString();
                
                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                }
            };
            
            requestAnimationFrame(updateCounter);
        };

        // Trigger counter animation when hero section is visible
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    counters.forEach(counter => animateCounter(counter));
                    heroObserver.unobserve(entry.target);
                }
            });
        });

        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroObserver.observe(heroSection);
        }
    }

    // Navigation
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('section[id]');

        // Smooth scrolling for navigation links
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            });
        });

        // Mobile navigation toggle
        const navToggle = document.querySelector('.nav-toggle');
        const navLinksContainer = document.querySelector('.nav-links');
        
        if (navToggle && navLinksContainer) {
            navToggle.addEventListener('click', () => {
                navLinksContainer.style.display = 
                    navLinksContainer.style.display === 'flex' ? 'none' : 'flex';
            });
        }
    }

    updateActiveSection() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            
            if (this.scrollY >= sectionTop && this.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        if (currentSection !== this.currentSection) {
            this.currentSection = currentSection;
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSection}`) {
                    link.classList.add('active');
                }
            });
        }
    }

    // World Cards Interaction
    setupWorldCards() {
        const worldCards = document.querySelectorAll('.world-card');
        
        worldCards.forEach(card => {
            card.addEventListener('click', () => {
                const worldType = card.getAttribute('data-world');
                this.loadWorld(worldType);
            });
            
            card.addEventListener('mouseenter', () => {
                gsap.to(card, {
                    scale: 1.05,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
        });
    }

    loadWorld(worldType) {
        // Create overlay for world loading
        const overlay = document.createElement('div');
        overlay.className = 'world-loading-overlay';
        overlay.innerHTML = `
            <div class="world-loading-content">
                <h2>Loading ${worldType.replace('-', ' ').toUpperCase()}</h2>
                <div class="loading-spinner"></div>
                <p>Preparing your adventure...</p>
                <button class="close-overlay">×</button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Add styles for overlay
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.5s ease;
        `;
        
        setTimeout(() => overlay.style.opacity = '1', 10);
        
        // Close overlay functionality
        const closeBtn = overlay.querySelector('.close-overlay');
        closeBtn.addEventListener('click', () => {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 500);
        });
        
        // Simulate world loading
        setTimeout(() => {
            overlay.querySelector('p').textContent = 'Adventure ready! Click anywhere to begin.';
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.style.opacity = '0';
                    setTimeout(() => overlay.remove(), 500);
                }
            });
        }, 2000);
    }

    // Mission Cards
    setupMissionCards() {
        // Countdown timer for upcoming missions
        const countdownTimer = document.querySelector('.countdown-timer');
        if (countdownTimer) {
            this.startCountdown(countdownTimer);
        }
        
        // Progress bar animations
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%';
            
            // Animate on scroll into view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            bar.style.width = width;
                        }, 500);
                        observer.unobserve(entry.target);
                    }
                });
            });
            observer.observe(bar.parentElement);
        });
    }

    startCountdown(timerElement) {
        const timeUnits = timerElement.querySelectorAll('.time-unit');
        let hours = 5, minutes = 14, seconds = 32;
        
        const updateCountdown = () => {
            seconds--;
            if (seconds < 0) {
                seconds = 59;
                minutes--;
                if (minutes < 0) {
                    minutes = 59;
                    hours--;
                    if (hours < 0) {
                        hours = 0;
                        minutes = 0;
                        seconds = 0;
                    }
                }
            }
            
            timeUnits[0].textContent = hours.toString().padStart(2, '0');
            timeUnits[1].textContent = minutes.toString().padStart(2, '0');
            timeUnits[2].textContent = seconds.toString().padStart(2, '0');
        };
        
        setInterval(updateCountdown, 1000);
    }

    // Form Handling
    setupFormHandling() {
        const form = document.getElementById('newsletter-form');
        const startJourneyBtn = document.getElementById('start-journey');
        const exploreDemoBtn = document.getElementById('explore-demo');
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit(form);
            });
        }
        
        if (startJourneyBtn) {
            startJourneyBtn.addEventListener('click', () => {
                this.startJourney();
            });
        }
        
        if (exploreDemoBtn) {
            exploreDemoBtn.addEventListener('click', () => {
                this.exploreDemo();
            });
        }
    }

    handleFormSubmit(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Show success message
        const submitBtn = form.querySelector('.btn-submit');
        const originalText = submitBtn.querySelector('span').textContent;
        
        submitBtn.querySelector('span').textContent = 'Welcome, Explorer!';
        submitBtn.style.background = 'linear-gradient(135deg, #00ff00, #00aa00)';
        
        setTimeout(() => {
            submitBtn.querySelector('span').textContent = originalText;
            submitBtn.style.background = '';
            form.reset();
        }, 3000);
        
        // In a real application, you would send this data to your backend
        console.log('Form submitted:', data);
    }

    startJourney() {
        // Create immersive journey start experience
        const overlay = document.createElement('div');
        overlay.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                        background: linear-gradient(45deg, #000, #001122); z-index: 10000;
                        display: flex; align-items: center; justify-content: center; color: white;
                        text-align: center; font-family: 'Orbitron', monospace;">
                <div>
                    <h1 style="font-size: 4rem; margin-bottom: 2rem; 
                              background: linear-gradient(135deg, #00ffff, #ff00ff); 
                              -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                        INITIALIZING...
                    </h1>
                    <div style="width: 400px; height: 4px; background: rgba(255,255,255,0.2); 
                               margin: 0 auto; border-radius: 2px; overflow: hidden;">
                        <div style="height: 100%; background: linear-gradient(90deg, #00ffff, #ff00ff); 
                                   width: 0%; animation: loadBar 3s ease-out forwards;"></div>
                    </div>
                    <p style="margin-top: 2rem; font-size: 1.2rem; opacity: 0.8;">
                        Preparing your neural interface...
                    </p>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Add loading bar animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes loadBar {
                to { width: 100%; }
            }
        `;
        document.head.appendChild(style);
        
        setTimeout(() => {
            overlay.remove();
            style.remove();
            // Scroll to explore section
            document.getElementById('explore').scrollIntoView({ behavior: 'smooth' });
        }, 3500);
    }

    exploreDemo() {
        // Quick demo of 3D capabilities
        if (this.camera && this.heroMesh) {
            gsap.to(this.camera.position, {
                x: 2,
                y: 2,
                z: 3,
                duration: 2,
                ease: 'power2.inOut',
                onComplete: () => {
                    gsap.to(this.camera.position, {
                        x: 0,
                        y: 0,
                        z: 5,
                        duration: 2,
                        ease: 'power2.inOut'
                    });
                }
            });
            
            gsap.to(this.heroMesh.rotation, {
                x: this.heroMesh.rotation.x + Math.PI * 4,
                y: this.heroMesh.rotation.y + Math.PI * 4,
                duration: 4,
                ease: 'power2.inOut'
            });
        }
    }

    // Particle Effects for interactions
    createClickParticles(x, y) {
        const particlesContainer = document.getElementById('particles-container');
        
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'click-particle';
            particle.style.cssText = `
                position: fixed;
                left: ${x}px;
                top: ${y}px;
                width: 4px;
                height: 4px;
                background: #00ffff;
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
            `;
            
            const angle = (i / 10) * Math.PI * 2;
            const velocity = 100 + Math.random() * 50;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            
            particlesContainer.appendChild(particle);
            
            gsap.to(particle, {
                x: vx,
                y: vy,
                opacity: 0,
                duration: 1,
                ease: 'power2.out',
                onComplete: () => particle.remove()
            });
        }
    }

    // Add click particles to interactive elements
    addClickEffects() {
        const interactiveElements = document.querySelectorAll('button, .world-card, .mission-card, .nav-link');
        
        interactiveElements.forEach(element => {
            element.addEventListener('click', (e) => {
                this.createClickParticles(e.clientX, e.clientY);
            });
        });
    }
}

// Background particle system
function createBackgroundParticles() {
    const container = document.getElementById('particles-container');
    
    setInterval(() => {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particle.style.opacity = Math.random() * 0.5 + 0.2;
        
        container.appendChild(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.remove();
            }
        }, 20000);
    }, 500);
}

// Enhanced scroll behavior
function setupEnhancedScrolling() {
    let isScrolling = false;
    
    window.addEventListener('wheel', (e) => {
        if (isScrolling) return;
        
        isScrolling = true;
        
        // Add momentum-based scrolling feel
        const delta = e.deltaY;
        const scrollAmount = Math.abs(delta) > 100 ? delta * 0.8 : delta;
        
        window.scrollBy({
            top: scrollAmount,
            behavior: 'smooth'
        });
        
        setTimeout(() => {
            isScrolling = false;
        }, 50);
    }, { passive: true });
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const app = new CyberVerseExplorer();
    
    // Additional setup
    createBackgroundParticles();
    setupEnhancedScrolling();
    
    // Add click effects after a delay
    setTimeout(() => {
        app.addClickEffects();
    }, 1000);
    
    // Performance monitoring
    if (window.performance) {
        window.addEventListener('load', () => {
            const loadTime = window.performance.timing.loadEventEnd - 
                           window.performance.timing.navigationStart;
            console.log(`CyberVerse loaded in ${loadTime}ms`);
        });
    }
    
    // Console welcome message
    console.log(`
    🌌 Welcome to CyberVerse Explorer! 🌌
    
    Advanced 3D Adventure Platform
    Built with Three.js, GSAP, and modern web technologies
    
    Features:
    ✨ Real-time 3D rendering
    🎮 Interactive particle systems  
    🚀 Smooth scroll animations
    💫 Dynamic lighting effects
    🎯 Responsive design
    
    Enjoy your adventure!
    `);
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CyberVerseExplorer;
}