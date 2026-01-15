import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Shield, Globe, Activity, Terminal } from 'lucide-react';
import './HomePage.scss';

export default function HomePage() {
  const navigate = useNavigate();
  const threeHostRef = useRef<HTMLDivElement | null>(null);

  const headlinePhrases = useMemo(
    () => [
      'Catching Hackers Before They Catch You',
      'Real-time Threat Visibility',
      'From Logs to Intelligence',
      'Detect • Correlate • Respond',
      'Defending Your Digital Hive'
    ],
    []
  );

  const [headlineText, setHeadlineText] = useState('');

  // Hardcoded Business Plan Services
  const services = [
    {
      id: 1,
      name: 'Honeypot-as-a-Service',
      description: 'Deploy undetectable cloud decoys in seconds. Our polymorphic traps mimic your stack to catch attackers before they breach your real network.',
      icon: <Shield size={40} color="var(--neon-green)" />
    },
    {
      id: 2,
      name: 'Threat Intelligence',
      description: 'Automated IP reputation streams and blocklists derived from our global sensor network. Vaccinate your firewall against active threats.',
      icon: <Activity size={40} color="var(--neon-blue)" />
    },
    {
      id: 3,
      name: 'Active Defense',
      description: 'High-interaction environments that record every keystroke. Turn the tables on hackers with "Queen Bee" level surveillance.',
      icon: <Globe size={40} color="var(--neon-red)" />
    },
    {
      id: 4,
      name: 'Vulnerability Recon',
      description: ' Continuous external footprint scanning. We find your exposed ports and leaked credentials before the enemy does.',
      icon: <Terminal size={40} color="#f0f" />
    }
  ];

  // Mock live stats
  const [attacksBlocked, setAttacksBlocked] = useState(14205);
  const [activeHives, setActiveHives] = useState(42);

  // Live Stats Ticker Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setAttacksBlocked(prev => prev + Math.floor(Math.random() * 3));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Typewriter
  useEffect(() => {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer: number | null = null;
    const step = () => {
      const phrase = headlinePhrases[phraseIndex] ?? '';
      const typingSpeed = 55;
      const deletingSpeed = 35;
      const pauseAfterTyped = 900;
      const pauseAfterDeleted = 320;

      if (!deleting) {
        charIndex = Math.min(phrase.length, charIndex + 1);
        setHeadlineText(phrase.slice(0, charIndex));
        if (charIndex >= phrase.length) {
          deleting = true;
          timer = window.setTimeout(step, pauseAfterTyped);
          return;
        }
        timer = window.setTimeout(step, typingSpeed);
        return;
      }
      charIndex = Math.max(0, charIndex - 1);
      setHeadlineText(phrase.slice(0, charIndex));
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % headlinePhrases.length;
        timer = window.setTimeout(step, pauseAfterDeleted);
        return;
      }
      timer = window.setTimeout(step, deletingSpeed);
    };
    step();
    return () => { if (timer != null) window.clearTimeout(timer); };
  }, [headlinePhrases]);

  // Three.js Background Logic
  useEffect(() => {
    const host = threeHostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer | undefined;
    let scene: THREE.Scene | undefined;
    let camera: THREE.PerspectiveCamera | undefined;
    let hat: THREE.Object3D | undefined;
    let rafId: number | null = null;

    const destroyThree = () => {
      try {
        if (hat) hat.traverse((o: any) => { if (o.isMesh) { o.geometry?.dispose(); o.material?.dispose(); } });
        renderer?.dispose();
        host.replaceChildren();
      } catch { }
    };

    const initThree = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 1000);
      camera.position.z = 10;
      scene = new THREE.Scene();

      // Lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambient);
      const key = new THREE.DirectionalLight(0x00ff00, 1.5); // Neon green tint
      key.position.set(5, 5, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x00ffff, 1.0); // Cyan rim
      rim.position.set(-5, 5, -5);
      scene.add(rim);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0); // Transparent
      host.appendChild(renderer.domElement);

      const loader = new GLTFLoader();
      loader.load('/assets/3dmodels/hackerhat.glb', (gltf: any) => {
        const rawHat = gltf.scene;
        // Center it
        const box = new THREE.Box3().setFromObject(rawHat);
        const center = box.getCenter(new THREE.Vector3());
        rawHat.position.sub(center);

        const pivot = new THREE.Group();
        pivot.add(rawHat);
        // Resizing hat to be smaller as requested
        pivot.scale.setScalar(1.5);
        scene?.add(pivot);
        hat = pivot;

        // Initial rotation
        pivot.rotation.x = 0.4;
        pivot.rotation.y = -0.5;
        pivot.position.y = -0.5; // Shift down slightly
      });
    };

    const handleResize = () => {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!scene || !camera || !renderer) return;
      const t = performance.now() * 0.0005;

      if (hat) {
        // Slow rotation
        hat.rotation.y = t * 0.5;
        // Subtle floating
        hat.position.y = -0.5 + Math.sin(t) * 0.1;
      }
      renderer.render(scene, camera);
    };

    destroyThree();
    initThree();
    tick();
    window.addEventListener('resize', handleResize);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      destroyThree();
    };
  }, []);

  return (
    <div className="container" style={{ position: 'relative', overflowX: 'hidden' }}>
      {/* 3D Background */}
      <div
        ref={threeHostRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.3
        }}
        aria-hidden="true"
      />

      {/* Content wrapper */}
      <div style={{ position: 'relative', zIndex: 10 }}>

        <div className="hero" style={{ minHeight: '90vh', display: 'flex', alignItems: 'center' }}>
          <div className="hero-content" style={{ maxWidth: '800px', padding: '2rem' }}>
            <h1 className="hero-title glitch-text" data-text={headlineText || "BeeHive"} style={{ fontSize: '4rem', marginBottom: '1rem' }}>
              <span className="typewriter">{headlineText}</span>
              <span className="cursor">|</span>
            </h1>
            <p className="hero-subtitle" style={{ fontSize: '1.5rem', color: 'var(--neon-green)', letterSpacing: '3px' }}>
              ACTIVE DEFENSE ECOSYSTEM v2.0
            </p>

            <div className="live-stats" style={{ display: 'flex', gap: '2rem', margin: '2rem 0' }}>
              <div className="stat-item glass-panel" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Shield color="var(--neon-green)" size={24} />
                  <span className="stat-label">Attacks Blocked</span>
                </div>
                <div className="stat-value text-neon-green" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                  {attacksBlocked.toLocaleString()}
                </div>
              </div>
              <div className="stat-item glass-panel" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Globe color="var(--neon-blue)" size={24} />
                  <span className="stat-label">Active Hives</span>
                </div>
                <div className="stat-value text-neon-blue" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                  {activeHives}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="cyber-btn" onClick={() => navigate('/services')}>
                <Terminal size={18} style={{ marginRight: '8px' }} />
                Deploy Defense
              </button>
              <button className="cyber-btn" style={{ borderColor: 'var(--neon-blue)', color: 'var(--neon-blue)' }} onClick={() => navigate('/threat-map')}>
                <Activity size={18} style={{ marginRight: '8px' }} />
                View Intel
              </button>
            </div>
          </div>
        </div>

        <div className="services-section" style={{ padding: '4rem 2rem' }}>
          <h2 className="glitch-text" data-text="Core Services" style={{ fontSize: '3rem', marginBottom: '3rem', textAlign: 'center' }}>
            Core Services
          </h2>
          <div className="services-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            {services.map((service) => (
              <div
                key={service.id}
                className="service-card glass-panel"
                style={{
                  padding: '2.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  border: '1px solid rgba(0, 255, 65, 0.1)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-10px)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 255, 65, 0.15)';
                  e.currentTarget.style.borderColor = 'var(--neon-green)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = 'rgba(0, 255, 65, 0.1)';
                }}
              >
                <div style={{ marginBottom: '1.5rem' }}>{service.icon}</div>
                <h3 className="service-title" style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '1rem', fontFamily: 'var(--font-header)' }}>
                  {service.name}
                </h3>
                <p className="service-desc" style={{ marginBottom: '2rem', flexGrow: 1, color: '#aaa', lineHeight: '1.6', fontFamily: 'var(--font-body)' }}>
                  {service.description}
                </p>
                <button className="cyber-btn" onClick={() => navigate('/services')}>
                  Initialize Protocol
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '4rem 0', textAlign: 'center' }}>
          <button className="cyber-btn" style={{ padding: '1rem 3rem', fontSize: '1.2rem' }} onClick={() => navigate('/team')}>
            Meet The Team
          </button>
        </div>
      </div>
    </div>
  );
}
