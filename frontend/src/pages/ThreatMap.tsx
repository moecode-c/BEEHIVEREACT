import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import '../App.css';

export default function ThreatMap() {
    const mountRef = useRef<HTMLDivElement>(null);
    const [attackCount, setAttackCount] = useState(0);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        // SCENE
        const scene = new THREE.Scene();
        // Reduce fog aggressively so globe is always visible
        scene.fog = new THREE.FogExp2(0x000000, 0.02);

        // CAMERA
        const width = mount.clientWidth;
        const height = mount.clientHeight;
        // FOV 45 for a more cinematic view
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.z = 14;

        // RENDERER
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        mount.appendChild(renderer.domElement);

        // CONTROLS
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.8;
        controls.enableZoom = false;

        // --- DIGITAL GLOBE IMPLEMENTATION ---
        const globeGroup = new THREE.Group();
        scene.add(globeGroup);

        // 1. Point Cloud Sphere (The "Hologram")
        const particleCount = 2500;
        const particles = new THREE.BufferGeometry();
        const pMaterial = new THREE.PointsMaterial({
            color: 0x00ff41, // Neon Green
            size: 0.08,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        const positions = [];
        for (let i = 0; i < particleCount; i++) {
            // Random point on sphere surface
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            const radius = 4;
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);
            positions.push(x, y, z);
        }
        particles.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const pointSystem = new THREE.Points(particles, pMaterial);
        globeGroup.add(pointSystem);

        // 2. Inner Dark Core (Blocks background stars/lines)
        const coreGeo = new THREE.SphereGeometry(3.9, 32, 32);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0x000500 }); // Pitch black/green
        const core = new THREE.Mesh(coreGeo, coreMat);
        globeGroup.add(core);

        // 3. Faint Wireframe Overlay (Grid)
        const wireGeo = new THREE.SphereGeometry(4.05, 24, 24); // Slightly larger
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0x004400, // Darker green grid
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        globeGroup.add(wireMesh);


        // --- ATTACK LINES ---
        const attacksGroup = new THREE.Group();
        globeGroup.add(attacksGroup); // Rotate attacks with globe

        const getRandomPointOnSphere = (radius: number) => {
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);
            return new THREE.Vector3(x, y, z);
        };

        const createAttack = () => {
            const start = getRandomPointOnSphere(4);
            const end = getRandomPointOnSphere(4);
            // Make arc go outward
            const mid = start.clone().add(end).multiplyScalar(1.5).normalize().multiplyScalar(6);

            const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
            const points = curve.getPoints(30);
            const geometry = new THREE.BufferGeometry().setFromPoints(points);

            const material = new THREE.LineBasicMaterial({
                color: Math.random() > 0.5 ? 0x00ffff : 0xff003c, // Cyan or Red
                transparent: true,
                opacity: 0.9,
                linewidth: 2
            });

            const line = new THREE.Line(geometry, material);
            attacksGroup.add(line);

            setTimeout(() => {
                attacksGroup.remove(line);
                geometry.dispose();
            }, 1500 + Math.random() * 1000);
        };

        const interval = setInterval(() => {
            createAttack();
            createAttack();
            setAttackCount(c => c + 2);
        }, 600);


        // RESIZE
        const handleResize = () => {
            if (!mount) return;
            const w = mount.clientWidth;
            const h = mount.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', handleResize);

        // ANIMATE
        const animate = () => {
            requestAnimationFrame(animate);
            controls.update();
            // Rotate point system slightly independent of wireframe for effect? 
            // Nah, keep group rotation
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', handleResize);
            mount.removeChild(renderer.domElement);
            renderer.dispose();
            pMaterial.dispose();
            particles.dispose();
        };
    }, []);

    return (
        <div className="container" style={{ paddingTop: '70px', height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ position: 'absolute', top: 100, left: 40, zIndex: 10 }}>
                <h1 className="glitch-text" data-text="GLOBAL THREAT MAP">GLOBAL THREAT MAP</h1>
                <div className="glass-panel" style={{ marginTop: '1rem', width: '300px' }}>
                    <div style={{ color: 'var(--neon-green)', marginBottom: '0.5rem' }}>// SYSTEM ACTIVE</div>
                    <div style={{ fontSize: '2rem', fontFamily: 'var(--font-header)' }}>{attackCount.toLocaleString()}</div>
                    <div style={{ fontSize: '0.8rem', color: '#aaa' }}>VECTORS INTERCEPTED</div>

                    <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '1rem 0' }} />

                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ color: 'var(--neon-red)' }}>●</span>
                        <span>SSH Brute Force [CN -&gt; US]</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        <span style={{ color: 'var(--neon-blue)' }}>●</span>
                        <span>Port Scan [RU -&gt; DE]</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--neon-green)' }}>●</span>
                        <span>SQL Injection Blocked [BR -&gt; UK]</span>
                    </div>
                </div>
            </div>

            <div ref={mountRef} style={{ width: '100%', flex: 1, zIndex: 1 }} />
        </div>
    );
}
