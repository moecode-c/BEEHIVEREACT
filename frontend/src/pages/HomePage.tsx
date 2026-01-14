import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { fetchHome, type HomeServiceItem } from '../api/homeApi';
import './HomePage.scss';

type TeamMember = {
  name: string;
  title: string;
  imageUrl: string;
};

export default function HomePage() {
  const navigate = useNavigate();
  const threeHostRef = useRef<HTMLDivElement | null>(null);

  const teamMembers: TeamMember[] = useMemo(
    () => [
      {
        name: 'Ahmed Mostafa',
        title: 'executive',
        imageUrl: '/assets/images/team/ahmedpic.jpeg'
      },
      {
        name: 'Michael',
        title: 'executive',
        imageUrl: '/assets/images/team/michealpic.jpeg'
      },
      {
        name: 'Mohamed Essam',
        title: 'executive',
        imageUrl: '/assets/images/team/mohamedpic.jpeg'
      },
      {
        name: 'Habiba',
        title: 'executive',
        imageUrl: '/assets/images/team/habibapic.jpeg'
      }
    ],
    []
  );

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
  const [services, setServices] = useState<HomeServiceItem[]>([]);

  // Data load (matches Angular HomeService.getHome -> GET /api/home)
  useEffect(() => {
    let cancelled = false;
    fetchHome()
      .then((data) => {
        if (!cancelled) setServices(data.services || []);
      })
      .catch((err) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, []);

  // Typewriter (ported from Angular)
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

    return () => {
      if (timer != null) window.clearTimeout(timer);
    };
  }, [headlinePhrases]);

  // Three.js overlay (ported from Angular Home component)
  useEffect(() => {
    const host = threeHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | undefined;
    let scene: THREE.Scene | undefined;
    let camera: THREE.PerspectiveCamera | undefined;
    let hat: THREE.Object3D | undefined;

    let rafId: number | null = null;

    let screenX = 0;
    let screenY = 0;
    let desiredScreenX = 0;
    let desiredScreenY = 0;

    const setHatTargetForViewport = (width: number, height: number) => {
      const yRatio = width < 700 ? 0.68 : 0.58;
      desiredScreenX = width * 0.5;
      desiredScreenY = height * yRatio;
    };

    const destroyThree = () => {
      try {
        if (hat) {
          hat.traverse((obj: any) => {
            const mesh = obj as THREE.Mesh;
            if (mesh?.isMesh) {
              const anyMesh = mesh as any;
              if (anyMesh.geometry?.dispose) anyMesh.geometry.dispose();
              const mat = anyMesh.material;
              if (Array.isArray(mat)) mat.forEach((m) => m?.dispose?.());
              else mat?.dispose?.();
            }
          });
        }
      } catch {
        // ignore
      }

      try {
        scene?.clear();
      } catch {
        // ignore
      }

      try {
        renderer?.renderLists?.dispose?.();
        renderer?.dispose();
        (renderer as any)?.forceContextLoss?.();
      } catch {
        // ignore
      }

      try {
        host.replaceChildren();
      } catch {
        // ignore
      }

      renderer = undefined;
      scene = undefined;
      camera = undefined;
      hat = undefined;
    };

    const initThree = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      camera = new THREE.PerspectiveCamera(10, width / height, 0.1, 1000);
      camera.position.z = 13;

      scene = new THREE.Scene();

      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambient);

      const key = new THREE.DirectionalLight(0xbff8ff, 1.1);
      key.position.set(2.5, 3.0, 6.0);
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x23f5ff, 0.6);
      rim.position.set(-3.0, 1.0, 2.0);
      scene.add(rim);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);

      host.replaceChildren(renderer.domElement);

      const loader = new GLTFLoader();
      loader.load(
        '/assets/3dmodels/hackerhat.glb',
        (gltf: { scene: THREE.Object3D }) => {
          const rawHat = gltf.scene as THREE.Object3D;
          rawHat.traverse((obj: any) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.castShadow = false;
              mesh.receiveShadow = false;
            }
          });

          const box = new THREE.Box3().setFromObject(rawHat);
          const center = box.getCenter(new THREE.Vector3());
          rawHat.position.sub(center);

          const pivot = new THREE.Group();
          pivot.add(rawHat);
          pivot.scale.setScalar(0.65);
          pivot.position.set(0, 0, 0);
          scene?.add(pivot);
          hat = pivot;
        },
        undefined,
        (err: unknown) => {
          console.error('Failed to load hackerhat.glb', err);
        }
      );

      setHatTargetForViewport(width, height);
      screenX = desiredScreenX;
      screenY = desiredScreenY;
    };

    const handleResize = () => {
      if (!renderer || !camera) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      setHatTargetForViewport(width, height);
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!renderer || !scene || !camera) return;

      const t = performance.now() * 0.001;

      const follow = 0.25;
      screenX += (desiredScreenX - screenX) * follow;
      screenY += (desiredScreenY - screenY) * follow;

      if (hat) {
        const width = window.innerWidth || 1;
        const height = window.innerHeight || 1;

        const scale = width < 480 ? 0.42 : width < 768 ? 0.52 : 0.65;
        hat.scale.setScalar(scale);

        const ndcX = (screenX / width) * 2 - 1;
        const ndcY = -((screenY / height) * 2 - 1);

        const dist = camera.position.z;
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const halfH = Math.tan(vFov / 2) * dist;
        const halfW = halfH * camera.aspect;

        const baseX = ndcX * halfW;
        const baseY = ndcY * halfH;

        const floatY = Math.sin(t * 1.25) * 0.08;
        const bobX = Math.sin(t * 0.65) * 0.03;

        hat.position.set(baseX + bobX, baseY + floatY, 0);
        hat.rotation.y = t * 0.9;
        hat.rotation.x = Math.sin(t * 0.35) * 0.08;
        hat.rotation.z = Math.sin(t * 0.55) * 0.06;
      }

      renderer.render(scene, camera);
    };

    destroyThree();
    initThree();
    tick();

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (rafId != null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      destroyThree();
    };
  }, []);

  return (
    <div className="container">
      <div ref={threeHostRef} className="three-host" aria-hidden="true" />

      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="typewriter">{headlineText}</span>
            <span className="cursor" aria-hidden="true">
              |
            </span>
          </h1>
        </div>
      </div>

      <div className="team">
        <h2>Our Team</h2>
        <div className="team-grid">
          {teamMembers.map((member) => (
            <div key={member.name} className="p-card team-card">
              <div className="team-card-inner">
                <img
                  className="team-avatar"
                  src={member.imageUrl}
                  alt={member.name}
                  loading="lazy"
                />
                <div className="team-name">{member.name}</div>
                <div className="team-title">{member.title}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2 style={{ paddingLeft: 20, position: 'relative', zIndex: 4 }}>Our Services</h2>

      <div className="services">
        {services.map((service) => (
          <div key={service.id} className="service-card">
            <img alt="Card" src="/assets/images/secure.jpg" />
            <div className="service-card-title">{service.name}</div>
            <div className="service-card-body">{service.description}</div>
            <div className="service-card-footer">
              <button className="gradient-btn" onClick={() => navigate('/security')}>
                view
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
