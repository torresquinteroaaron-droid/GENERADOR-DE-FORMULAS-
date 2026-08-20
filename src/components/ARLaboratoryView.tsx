import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { MoleculeData, ViewerSettings } from '../types';
import { 
  Camera, 
  X, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  Compass, 
  Zap, 
  Maximize, 
  Layers, 
  ShieldCheck,
  Video,
  VideoOff,
  Crosshair,
  Sparkles
} from 'lucide-react';
import { PERIODIC_TABLE } from '../utils/chemistry';

interface ARLaboratoryViewProps {
  molecule: MoleculeData;
  settings: ViewerSettings;
  onClose: () => void;
}

export const ARLaboratoryView: React.FC<ARLaboratoryViewProps> = ({
  molecule,
  settings,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [arScale, setArScale] = useState<number>(1.2);
  const [arRotationY, setArRotationY] = useState<number>(0);
  const [hologramMode, setHologramMode] = useState<'hologram' | 'realistic' | 'wireframe'>('hologram');
  const [environmentPreset, setEnvironmentPreset] = useState<'camera' | 'cleanroom' | 'darklab'>('camera');
  const [isCapturing, setIsCapturing] = useState(false);

  // Three.js instances for AR overlay
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const molGroupRef = useRef<THREE.Group | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Initialize Camera Stream
  useEffect(() => {
    let isMounted = true;
    let stream: MediaStream | null = null;
    const currentVideo = videoRef.current;

    if (environmentPreset === 'camera') {
      if (!navigator.mediaDevices?.getUserMedia) {
        setHasCameraPermission(false);
        setCameraError('Camera access not supported in this browser. Using virtual cleanroom environment.');
        setEnvironmentPreset('cleanroom');
        return;
      }

      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } })
        .then((s) => {
          if (!isMounted) {
            s.getTracks().forEach((track) => track.stop());
            return;
          }
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            const handleLoadedMetadata = () => {
              if (!isMounted || !videoRef.current) return;
              const playPromise = videoRef.current.play();
              if (playPromise !== undefined) {
                playPromise.catch((err) => {
                  // Ignore AbortError caused by rapid reload or unmount
                  if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
                    console.warn('Camera video play warning:', err);
                  }
                });
              }
            };

            videoRef.current.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });
          }
          setHasCameraPermission(true);
        })
        .catch((err) => {
          if (!isMounted) return;
          console.warn('Camera access error in AR mode:', err);
          setHasCameraPermission(false);
          setCameraError('Camera access not granted or unavailable. Using virtual cleanroom environment.');
          setEnvironmentPreset('cleanroom');
        });
    }

    return () => {
      isMounted = false;
      if (currentVideo) {
        currentVideo.pause();
        currentVideo.srcObject = null;
      }
      if (stream) {
        (stream as MediaStream).getTracks().forEach((track) => track.stop());
      }
    };
  }, [environmentPreset]);

  // Initialize Three.js AR Scene
  useEffect(() => {
    if (!canvasRef.current) return;

    const width = canvasRef.current.clientWidth || window.innerWidth;
    const height = canvasRef.current.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 10);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38BDF8, 2.0);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const group = new THREE.Group();
    scene.add(group);
    molGroupRef.current = group;

    // Build AR Hologram Geometry
    let sumX = 0, sumY = 0, sumZ = 0;
    molecule.atoms.forEach((a) => {
      sumX += a.x;
      sumY += a.y;
      sumZ += a.z;
    });
    const cx = sumX / molecule.atoms.length;
    const cy = sumY / molecule.atoms.length;
    const cz = sumZ / molecule.atoms.length;

    const sphereGeo = new THREE.SphereGeometry(1, 24, 24);
    const cylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 16);

    molecule.atoms.forEach((atom) => {
      const elementInfo = PERIODIC_TABLE[atom.element] || PERIODIC_TABLE[atom.symbol];
      const atomColor = hologramMode === 'hologram' 
        ? new THREE.Color('#38BDF8') 
        : new THREE.Color(elementInfo?.cpkColor || '#FFFFFF');

      const mat = new THREE.MeshPhysicalMaterial({
        color: atomColor,
        roughness: hologramMode === 'hologram' ? 0.1 : 0.3,
        metalness: hologramMode === 'hologram' ? 0.8 : 0.1,
        transparent: hologramMode === 'hologram',
        opacity: hologramMode === 'hologram' ? 0.85 : 1.0,
        wireframe: hologramMode === 'wireframe',
        emissive: hologramMode === 'hologram' ? 0x0284C7 : 0x000000,
        emissiveIntensity: hologramMode === 'hologram' ? 0.4 : 0.0,
      });

      const mesh = new THREE.Mesh(sphereGeo, mat);
      const r = (atom.radius || 0.7) * 0.75;
      mesh.scale.set(r, r, r);
      mesh.position.set(atom.x - cx, atom.y - cy, atom.z - cz);
      group.add(mesh);
    });

    // Add Bonds
    molecule.bonds.forEach((bond) => {
      const a1 = molecule.atoms.find((a) => a.id === bond.atom1Id);
      const a2 = molecule.atoms.find((a) => a.id === bond.atom2Id);
      if (!a1 || !a2) return;

      const p1 = new THREE.Vector3(a1.x - cx, a1.y - cy, a1.z - cz);
      const p2 = new THREE.Vector3(a2.x - cx, a2.y - cy, a2.z - cz);
      const distance = p1.distanceTo(p2);
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(p2, p1).normalize();

      const bondMat = new THREE.MeshStandardMaterial({
        color: hologramMode === 'hologram' ? 0x0284C7 : 0x64748B,
        transparent: hologramMode === 'hologram',
        opacity: hologramMode === 'hologram' ? 0.7 : 0.95,
        wireframe: hologramMode === 'wireframe',
      });

      const mesh = new THREE.Mesh(cylinderGeo, bondMat);
      mesh.scale.set(0.12, distance, 0.12);
      mesh.position.copy(mid);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(mesh);
    });

    // Holographic targeting ring on floor
    const ringGeo = new THREE.RingGeometry(2.5, 2.7, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -2.5;
    group.add(ring);

    // Animation Loop
    let rot = 0;
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      if (molGroupRef.current) {
        rot += 0.008;
        molGroupRef.current.rotation.y = arRotationY + rot;
        molGroupRef.current.scale.set(arScale, arScale, arScale);
      }
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
    };
  }, [molecule, hologramMode, arScale, arRotationY]);

  const handleARSnapshot = () => {
    if (!rendererRef.current) return;
    setIsCapturing(true);

    const snapshotCanvas = document.createElement('canvas');
    snapshotCanvas.width = 1920;
    snapshotCanvas.height = 1080;
    const ctx = snapshotCanvas.getContext('2d');
    if (!ctx) return;

    // If video active, draw video frame
    if (videoRef.current && videoRef.current.readyState >= 2) {
      ctx.drawImage(videoRef.current, 0, 0, 1920, 1080);
    } else {
      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 1080);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1920, 1080);
    }

    // Draw Three.js WebGL canvas overlay
    if (canvasRef.current) {
      ctx.drawImage(canvasRef.current, 0, 0, 1920, 1080);
    }

    // Watermark & scale bar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(30, 980, 480, 70);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 980, 480, 70);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`${molecule.name.toUpperCase()} AR LAB PROJECTION`, 50, 1015);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '16px monospace';
    ctx.fillText(`Formula: ${molecule.formula} | Scale: ${arScale.toFixed(2)}x | 3D Hologram`, 50, 1040);

    const dataUrl = snapshotCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `AR_${molecule.name.replace(/\s+/g, '_')}_Lab_Capture.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => setIsCapturing(false), 500);
  };

  return (
    <div
      id="ar-laboratory-overlay"
      className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-between overflow-hidden"
    >
      {/* Background Feed: Live Camera or Virtual Cleanroom */}
      <div className="absolute inset-0 z-0">
        {environmentPreset === 'camera' ? (
          <video
            ref={videoRef}
            playsInline
            autoPlay
            muted
            className="w-full h-full object-cover"
          />
        ) : environmentPreset === 'cleanroom' ? (
          <div className="w-full h-full bg-gradient-to-b from-slate-900 via-slate-950 to-cyan-950/40 relative overflow-hidden flex items-center justify-center">
            {/* Grid overlay for spatial perception */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0284c715_1px,transparent_1px),linear-gradient(to_bottom,#0284c715_1px,transparent_1px)] bg-[size:40px_40px]" />
            <div className="absolute bottom-10 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          </div>
        ) : (
          <div className="w-full h-full bg-slate-950 flex items-center justify-center" />
        )}
      </div>

      {/* 3D Holographic WebGL Canvas Overlay */}
      <canvas
        ref={canvasRef}
        id="ar-webgl-canvas"
        className="absolute inset-0 z-10 w-full h-full pointer-events-none"
      />

      {/* AR HUD Targeting & Telemetry Overlay */}
      <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-6">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-cyan-500/50 shadow-2xl text-slate-100">
            <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
            <div>
              <div className="text-xs text-cyan-400 font-mono font-bold tracking-wider uppercase">
                AR Virtual Lab HUD
              </div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>{molecule.name}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono">
                  {molecule.formula}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Environment Preset Toggle */}
            <div className="bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-700 flex items-center gap-1">
              <button
                onClick={() => setEnvironmentPreset('camera')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                  environmentPreset === 'camera' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                }`}
              >
                <Video className="w-3.5 h-3.5" /> Camera
              </button>
              <button
                onClick={() => setEnvironmentPreset('cleanroom')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                  environmentPreset === 'cleanroom' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Virtual Room
              </button>
            </div>

            {/* Exit AR */}
            <button
              id="exit-ar-mode-btn"
              onClick={onClose}
              className="p-3 bg-slate-900/90 hover:bg-rose-900/80 text-white rounded-2xl border border-slate-700 hover:border-rose-500/50 backdrop-blur-md transition-all shadow-xl"
              title="Close AR Mode"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center Target Reticle */}
        <div className="self-center flex flex-col items-center justify-center">
          <div className="w-48 h-48 border border-cyan-500/30 rounded-full flex items-center justify-center animate-pulse">
            <Crosshair className="w-8 h-8 text-cyan-400/70" />
          </div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-300/80 mt-2 bg-slate-900/80 px-3 py-1 rounded-full border border-cyan-500/30">
            Spatial Anchor Locked
          </span>
        </div>

        {/* Bottom AR Control Dock */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl border border-cyan-500/40 shadow-2xl">
          {/* Hologram Shader Mode */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Shader:</span>
            {(['hologram', 'realistic', 'wireframe'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setHologramMode(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  hologramMode === mode
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Scale Slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-400">Scale:</span>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.1"
              value={arScale}
              onChange={(e) => setArScale(parseFloat(e.target.value))}
              className="w-32 accent-cyan-400 cursor-pointer"
            />
            <span className="text-xs font-mono text-cyan-300">{arScale.toFixed(1)}x</span>
          </div>

          {/* Snapshot Button */}
          <button
            id="ar-take-snapshot-btn"
            onClick={handleARSnapshot}
            disabled={isCapturing}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/30 flex items-center gap-2 transition-all active:scale-95"
          >
            <Camera className="w-4 h-4 text-slate-950" />
            <span>Capture Lab Photo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
