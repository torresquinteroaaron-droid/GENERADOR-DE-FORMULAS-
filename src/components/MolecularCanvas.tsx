import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { 
  Atom, 
  MoleculeData, 
  ViewerSettings, 
  MeasurementMode, 
  MeasurementResult, 
  CollabUser,
  Annotation
} from '../types';
import { calculateDistance, calculateAngle, calculateDihedral, PERIODIC_TABLE } from '../utils/chemistry';
import { useI18n } from '../i18n/I18nContext';
import { 
  Maximize2, 
  Minimize2, 
  RotateCcw, 
  Camera, 
  Ruler, 
  Compass, 
  Activity, 
  Layers, 
  Eye, 
  Sparkles,
  Zap,
  Info
} from 'lucide-react';

interface MolecularCanvasProps {
  molecule: MoleculeData;
  settings: ViewerSettings;
  onUpdateSettings: (newSettings: Partial<ViewerSettings>) => void;
  measurementMode: MeasurementMode;
  onSetMeasurementMode: (mode: MeasurementMode) => void;
  selectedAtom: Atom | null;
  onSelectAtom: (atom: Atom | null) => void;
  collabUsers: CollabUser[];
  onPointerMove?: (pos: { x: number; y: number; z: number } | null, hoveredAtomId: string | null) => void;
  onCameraChange?: (cameraState: { position: [number, number, number]; target: [number, number, number] }) => void;
  remoteCameraState?: { position: [number, number, number]; target: [number, number, number] } | null;
  annotations?: Annotation[];
  onAddAnnotation?: (atomId: string, text: string) => void;
}

export const MolecularCanvas: React.FC<MolecularCanvasProps> = ({
  molecule,
  settings,
  onUpdateSettings,
  measurementMode,
  onSetMeasurementMode,
  selectedAtom,
  onSelectAtom,
  collabUsers,
  onPointerMove,
  onCameraChange,
  remoteCameraState,
  annotations = [],
  onAddAnnotation,
}) => {
  const { t, lang, formatNumber } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js instances
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const moleculeGroupRef = useRef<THREE.Group | null>(null);
  const measurementGroupRef = useRef<THREE.Group | null>(null);
  const remotePointersGroupRef = useRef<THREE.Group | null>(null);
  const surfaceMeshRef = useRef<THREE.Mesh | null>(null);
  const clippingPlaneRef = useRef<THREE.Plane | null>(null);

  // Interactive state
  const [measurementPoints, setMeasurementPoints] = useState<Atom[]>([]);
  const [currentMeasurement, setCurrentMeasurement] = useState<MeasurementResult | null>(null);
  const [hoveredAtom, setHoveredAtom] = useState<Atom | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [showMeasureDialog, setShowMeasureDialog] = useState(false);

  // Gesture / Orbit interaction refs
  const isDraggingRef = useRef(false);
  const isRightDraggingRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });
  const touchStartDistRef = useRef(0);
  const targetRotationRef = useRef({ x: 0, y: 0 });
  const targetDistanceRef = useRef(14);
  const currentDistanceRef = useRef(14);
  const targetPanRef = useRef({ x: 0, y: 0 });
  const currentPanRef = useRef({ x: 0, y: 0 });
  const animFrameIdRef = useRef<number | null>(null);
  const clockRef = useRef(new THREE.Clock());

  // Atom Mesh Lookup for raycasting and position queries
  const atomMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());

  // Color generator based on settings
  const getAtomColor = useCallback((atom: Atom, colorScheme: ViewerSettings['colorScheme']): THREE.Color => {
    switch (colorScheme) {
      case 'polarity': {
        const en = atom.electronegativity || 2.5;
        // Low EN (electropositive ~ 0.9): Blue -> Medium (2.5): White -> High EN (electronegative ~ 4.0): Red
        const norm = Math.max(0, Math.min(1, (en - 0.9) / 3.1));
        const col = new THREE.Color();
        if (norm < 0.5) {
          col.lerpColors(new THREE.Color('#38BDF8'), new THREE.Color('#F8FAFC'), norm * 2);
        } else {
          col.lerpColors(new THREE.Color('#F8FAFC'), new THREE.Color('#EF4444'), (norm - 0.5) * 2);
        }
        return col;
      }
      case 'hybridization': {
        if (atom.hybridization === 'sp3') return new THREE.Color('#3B82F6'); // Blue
        if (atom.hybridization === 'sp2') return new THREE.Color('#10B981'); // Emerald
        if (atom.hybridization === 'sp') return new THREE.Color('#F59E0B'); // Amber
        if (atom.hybridization === 'sp3d2') return new THREE.Color('#8B5CF6'); // Purple
        return new THREE.Color('#94A3B8');
      }
      case 'elementalRainbow': {
        const num = atom.atomicNumber || 6;
        const hue = (num * 37) % 360;
        return new THREE.Color(`hsl(${hue}, 85%, 60%)`);
      }
      case 'temperature': {
        return new THREE.Color('#F97316');
      }
      case 'cpk':
      default: {
        const elementInfo = PERIODIC_TABLE[atom.element] || PERIODIC_TABLE[atom.symbol];
        return new THREE.Color(elementInfo?.cpkColor || atom.color || '#94A3B8');
      }
    }
  }, []);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Background based on theme
    const themeBg = settings.theme === 'light' ? 0xF8FAFC : settings.theme === 'academic' ? 0x0F172A : 0x090D16;
    scene.background = new THREE.Color(themeBg);
    scene.fog = new THREE.FogExp2(themeBg, 0.025);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, targetDistanceRef.current);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // required for snapshot export
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight1.position.set(15, 20, 20);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x93C5FD, 0.6);
    dirLight2.position.set(-15, -10, -15);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xF472B6, 0.4, 30);
    pointLight.position.set(0, 10, 5);
    scene.add(pointLight);

    // Molecular Group
    const molGroup = new THREE.Group();
    scene.add(molGroup);
    moleculeGroupRef.current = molGroup;

    // Measurement Visuals Group
    const measGroup = new THREE.Group();
    scene.add(measGroup);
    measurementGroupRef.current = measGroup;

    // Remote Collab Pointers Group
    const remotePointers = new THREE.Group();
    scene.add(remotePointers);
    remotePointersGroupRef.current = remotePointers;

    // Slicing Clipping plane
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), settings.clippingDistance);
    clippingPlaneRef.current = plane;

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = w / h;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(containerRef.current);

    // Animation Loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const delta = clockRef.current.getDelta();
      const elapsedTime = clockRef.current.getElapsedTime();

      // Smooth camera orbit & distance interpolation
      currentDistanceRef.current += (targetDistanceRef.current - currentDistanceRef.current) * 0.12;
      currentPanRef.current.x += (targetPanRef.current.x - currentPanRef.current.x) * 0.12;
      currentPanRef.current.y += (targetPanRef.current.y - currentPanRef.current.y) * 0.12;

      if (moleculeGroupRef.current) {
        if (settings.autoRotate && !isDraggingRef.current) {
          targetRotationRef.current.y += settings.rotateSpeed * 0.01;
        }

        // Apply smooth rotation
        moleculeGroupRef.current.rotation.x += (targetRotationRef.current.x - moleculeGroupRef.current.rotation.x) * 0.15;
        moleculeGroupRef.current.rotation.y += (targetRotationRef.current.y - moleculeGroupRef.current.rotation.y) * 0.15;
        moleculeGroupRef.current.position.set(currentPanRef.current.x, currentPanRef.current.y, 0);

        // Harmonic Vibrational normal mode simulation
        if (settings.vibrationActive && molecule.vibrationalModes && molecule.vibrationalModes.length > 0) {
          const mode = molecule.vibrationalModes[settings.vibrationModeIndex] || molecule.vibrationalModes[0];
          const freq = (mode.wavenumber / 1000) * settings.vibrationFrequency * 8;
          const amp = Math.sin(elapsedTime * freq) * settings.vibrationAmplitude * 0.45;

          molecule.atoms.forEach((atom) => {
            const mesh = atomMeshesRef.current.get(atom.id);
            if (mesh) {
              const vec = mode.atomVectors?.[atom.id] || [0, 0, 0];
              mesh.position.set(
                atom.x + vec[0] * amp,
                atom.y + vec[1] * amp,
                atom.z + vec[2] * amp
              );
            }
          });
        }
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = currentDistanceRef.current;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      resizeObserver.disconnect();
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      renderer.dispose();
    };
  }, [settings.theme]);

  // Update Scene when Molecule or Settings Change
  useEffect(() => {
    if (!moleculeGroupRef.current || !sceneRef.current) return;

    const group = moleculeGroupRef.current;
    // Clear old geometries
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    }
    atomMeshesRef.current.clear();

    // Center molecule around center of mass
    let sumX = 0, sumY = 0, sumZ = 0;
    molecule.atoms.forEach((a) => {
      sumX += a.x;
      sumY += a.y;
      sumZ += a.z;
    });
    const centerX = sumX / molecule.atoms.length;
    const centerY = sumY / molecule.atoms.length;
    const centerZ = sumZ / molecule.atoms.length;

    // Determine representation radii
    const isSpaceFill = settings.representation === 'spaceFill';
    const isWireframe = settings.representation === 'wireframe';
    const isSurface = settings.representation === 'surface';
    const isTubes = settings.representation === 'tubes';

    // Sphere geometry template
    const sphereGeo = new THREE.SphereGeometry(1, isSpaceFill ? 32 : 24, isSpaceFill ? 32 : 24);

    // 1. Build Atom Spheres
    molecule.atoms.forEach((atom) => {
      const baseRadius = isSpaceFill
        ? (atom.vdwRadius || 1.5) * 0.85
        : isWireframe
        ? 0.18
        : (atom.radius || 0.7) * 0.75;
      
      const finalRadius = baseRadius * settings.atomScale;
      const color = getAtomColor(atom, settings.colorScheme);

      const mat = new THREE.MeshPhysicalMaterial({
        color: color,
        metalness: 0.12,
        roughness: 0.28,
        clearcoat: 0.6,
        clearcoatRoughness: 0.15,
        clippingPlanes: settings.clippingPlane && clippingPlaneRef.current ? [clippingPlaneRef.current] : [],
        clipShadows: true,
        wireframe: isWireframe,
      });

      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.scale.set(finalRadius, finalRadius, finalRadius);
      mesh.position.set(atom.x - centerX, atom.y - centerY, atom.z - centerZ);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { atomId: atom.id, atom };

      group.add(mesh);
      atomMeshesRef.current.set(atom.id, mesh);
    });

    // 2. Build Bonds (Cylinders)
    if (settings.showBonds && !isSpaceFill) {
      const cylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 16);

      molecule.bonds.forEach((bond) => {
        const atom1 = molecule.atoms.find((a) => a.id === bond.atom1Id);
        const atom2 = molecule.atoms.find((a) => a.id === bond.atom2Id);
        if (!atom1 || !atom2) return;

        const p1 = new THREE.Vector3(atom1.x - centerX, atom1.y - centerY, atom1.z - centerZ);
        const p2 = new THREE.Vector3(atom2.x - centerX, atom2.y - centerY, atom2.z - centerZ);
        const distance = p1.distanceTo(p2);
        const bondRadius = (isWireframe ? 0.04 : isTubes ? 0.22 : 0.12) * settings.bondScale;

        // Double & Triple bond offsets
        const numLines = bond.order === 3 ? 3 : bond.order === 2 ? 2 : 1;
        const offsets = numLines === 3 ? [-0.14, 0, 0.14] : numLines === 2 ? [-0.1, 0.1] : [0];

        // Midpoint and orientation vector
        const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
        const perp = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
        if (perp.lengthSq() < 0.001) {
          perp.set(1, 0, 0).cross(dir).normalize();
        }

        offsets.forEach((offset) => {
          // Half 1 from atom1 to midpoint with atom1 color
          const midPoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
          const color1 = getAtomColor(atom1, settings.colorScheme);
          const color2 = getAtomColor(atom2, settings.colorScheme);

          const mat1 = new THREE.MeshStandardMaterial({
            color: color1,
            metalness: 0.1,
            roughness: 0.35,
            clippingPlanes: settings.clippingPlane && clippingPlaneRef.current ? [clippingPlaneRef.current] : [],
          });
          const mat2 = new THREE.MeshStandardMaterial({
            color: color2,
            metalness: 0.1,
            roughness: 0.35,
            clippingPlanes: settings.clippingPlane && clippingPlaneRef.current ? [clippingPlaneRef.current] : [],
          });

          // Half 1
          const h1 = new THREE.Mesh(cylinderGeo, mat1);
          h1.scale.set(bondRadius, distance * 0.5, bondRadius);
          const h1Pos = new THREE.Vector3().addVectors(p1, midPoint).multiplyScalar(0.5).add(perp.clone().multiplyScalar(offset));
          h1.position.copy(h1Pos);
          h1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          h1.castShadow = true;
          group.add(h1);

          // Half 2
          const h2 = new THREE.Mesh(cylinderGeo, mat2);
          h2.scale.set(bondRadius, distance * 0.5, bondRadius);
          const h2Pos = new THREE.Vector3().addVectors(midPoint, p2).multiplyScalar(0.5).add(perp.clone().multiplyScalar(offset));
          h2.position.copy(h2Pos);
          h2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          h2.castShadow = true;
          group.add(h2);
        });
      });
    }

    // 3. Electrostatic / Solvent Surface envelope if enabled
    if (isSurface) {
      const surfacePoints: THREE.Vector3[] = [];
      molecule.atoms.forEach((a) => {
        const center = new THREE.Vector3(a.x - centerX, a.y - centerY, a.z - centerZ);
        const r = (a.vdwRadius || 1.6) * 1.1;
        for (let i = 0; i < 16; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);
          surfacePoints.push(
            new THREE.Vector3(
              center.x + r * Math.sin(phi) * Math.cos(theta),
              center.y + r * Math.sin(phi) * Math.sin(theta),
              center.z + r * Math.cos(phi)
            )
          );
        }
      });

      const surfaceGeo = new THREE.BufferGeometry().setFromPoints(surfacePoints);
      const surfaceMat = new THREE.PointsMaterial({
        color: 0x38BDF8,
        size: 0.15,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      });
      const cloud = new THREE.Points(surfaceGeo, surfaceMat);
      group.add(cloud);
    }
  }, [molecule, settings, getAtomColor]);

  // Update Remote Collab Pointers
  useEffect(() => {
    if (!remotePointersGroupRef.current) return;
    const group = remotePointersGroupRef.current;
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    collabUsers.forEach((user) => {
      if (user.pointerPos && !user.isPresenter) {
        // Laser dot
        const dotGeo = new THREE.SphereGeometry(0.2, 16, 16);
        const dotMat = new THREE.MeshBasicMaterial({ color: user.color || '#EC4899' });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        dot.position.set(user.pointerPos.x, user.pointerPos.y, user.pointerPos.z);
        group.add(dot);
      }
    });
  }, [collabUsers]);

  // Update Distance / Angle Measurement Graphics
  useEffect(() => {
    if (!measurementGroupRef.current) return;
    const group = measurementGroupRef.current;
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    if (measurementPoints.length === 2 && measurementMode === 'distance') {
      const a1 = measurementPoints[0];
      const a2 = measurementPoints[1];
      const m1 = atomMeshesRef.current.get(a1.id);
      const m2 = atomMeshesRef.current.get(a2.id);

      if (m1 && m2) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([m1.position, m2.position]);
        const lineMat = new THREE.LineDashedMaterial({
          color: 0xFACC15,
          dashSize: 0.3,
          gapSize: 0.15,
          linewidth: 3,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        line.computeLineDistances();
        group.add(line);
      }
    } else if (measurementPoints.length === 3 && measurementMode === 'angle') {
      const a1 = measurementPoints[0];
      const a2 = measurementPoints[1]; // center
      const a3 = measurementPoints[2];
      const m1 = atomMeshesRef.current.get(a1.id);
      const m2 = atomMeshesRef.current.get(a2.id);
      const m3 = atomMeshesRef.current.get(a3.id);

      if (m1 && m2 && m3) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints([m1.position, m2.position, m3.position]);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x38BDF8, linewidth: 3 });
        const line = new THREE.Line(lineGeo, lineMat);
        group.add(line);
      }
    }
  }, [measurementPoints, measurementMode]);

  // Sync Remote Camera State if Presenter is broadcasting
  useEffect(() => {
    if (remoteCameraState && cameraRef.current) {
      cameraRef.current.position.set(...remoteCameraState.position);
      cameraRef.current.lookAt(new THREE.Vector3(...remoteCameraState.target));
    }
  }, [remoteCameraState]);

  // Raycasting / Pointer Interaction
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 2) {
      isRightDraggingRef.current = true;
    } else {
      isDraggingRef.current = true;
    }
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !cameraRef.current || !sceneRef.current || !moleculeGroupRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    // Handle Dragging
    if (isDraggingRef.current) {
      const dx = e.clientX - prevMousePosRef.current.x;
      const dy = e.clientY - prevMousePosRef.current.y;
      targetRotationRef.current.y += dx * 0.008;
      targetRotationRef.current.x += dy * 0.008;
      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    } else if (isRightDraggingRef.current) {
      const dx = e.clientX - prevMousePosRef.current.x;
      const dy = e.clientY - prevMousePosRef.current.y;
      targetPanRef.current.x += dx * 0.01;
      targetPanRef.current.y -= dy * 0.01;
      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    }

    // Raycast for atom picking
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);
    const intersects = raycaster.intersectObjects(moleculeGroupRef.current.children, true);

    if (intersects.length > 0) {
      let hitMesh: THREE.Object3D | null = intersects[0].object;
      while (hitMesh && !hitMesh.userData.atom) {
        hitMesh = hitMesh.parent;
      }
      if (hitMesh && hitMesh.userData.atom) {
        const atom = hitMesh.userData.atom as Atom;
        setHoveredAtom(atom);
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });

        if (onPointerMove) {
          const pt = intersects[0].point;
          onPointerMove({ x: pt.x, y: pt.y, z: pt.z }, atom.id);
        }
        return;
      }
    }

    setHoveredAtom(null);
    setTooltipPos(null);
    if (onPointerMove) {
      onPointerMove(null, null);
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    isRightDraggingRef.current = false;
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    targetDistanceRef.current = Math.max(4, Math.min(60, targetDistanceRef.current + e.deltaY * 0.015));
  };

  // Touch handlers for mobile pinch & rotate
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchStartDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1 && isDraggingRef.current) {
      const dx = e.touches[0].clientX - prevMousePosRef.current.x;
      const dy = e.touches[0].clientY - prevMousePosRef.current.y;
      targetRotationRef.current.y += dx * 0.008;
      targetRotationRef.current.x += dy * 0.008;
      prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const delta = touchStartDistRef.current - dist;
      targetDistanceRef.current = Math.max(4, Math.min(60, targetDistanceRef.current + delta * 0.05));
      touchStartDistRef.current = dist;
    }
  };

  // Atom Click Handler
  const handleClick = () => {
    if (hoveredAtom) {
      if (measurementMode === 'none') {
        onSelectAtom(hoveredAtom);
      } else {
        // Add to measurement points
        const newPoints = [...measurementPoints, hoveredAtom];
        if (measurementMode === 'distance') {
          if (newPoints.length >= 2) {
            const dist = calculateDistance(newPoints[0], newPoints[1]);
            setCurrentMeasurement({
              mode: 'distance',
              atomIds: [newPoints[0].id, newPoints[1].id],
              atomSymbols: [newPoints[0].symbol, newPoints[1].symbol],
              value: dist,
              unit: 'Å',
              formatted: `${dist.toFixed(3)} Å (${(dist * 100).toFixed(1)} pm)`,
            });
            setMeasurementPoints(newPoints.slice(0, 2));
            setShowMeasureDialog(true);
          } else {
            setMeasurementPoints(newPoints);
          }
        } else if (measurementMode === 'angle') {
          if (newPoints.length >= 3) {
            const angle = calculateAngle(newPoints[0], newPoints[1], newPoints[2]);
            setCurrentMeasurement({
              mode: 'angle',
              atomIds: [newPoints[0].id, newPoints[1].id, newPoints[2].id],
              atomSymbols: [newPoints[0].symbol, newPoints[1].symbol, newPoints[2].symbol],
              value: angle,
              unit: '°',
              formatted: `${angle.toFixed(2)}°`,
            });
            setMeasurementPoints(newPoints.slice(0, 3));
            setShowMeasureDialog(true);
          } else {
            setMeasurementPoints(newPoints);
          }
        } else if (measurementMode === 'dihedral') {
          if (newPoints.length >= 4) {
            const dihedral = calculateDihedral(newPoints[0], newPoints[1], newPoints[2], newPoints[3]);
            setCurrentMeasurement({
              mode: 'dihedral',
              atomIds: [newPoints[0].id, newPoints[1].id, newPoints[2].id, newPoints[3].id],
              atomSymbols: [newPoints[0].symbol, newPoints[1].symbol, newPoints[2].symbol, newPoints[3].symbol],
              value: dihedral,
              unit: '°',
              formatted: `${dihedral.toFixed(2)}°`,
            });
            setMeasurementPoints(newPoints.slice(0, 4));
            setShowMeasureDialog(true);
          } else {
            setMeasurementPoints(newPoints);
          }
        }
      }
    } else {
      if (measurementMode === 'none') {
        onSelectAtom(null);
      }
    }
  };

  // Reset Camera View
  const handleResetCamera = () => {
    targetRotationRef.current = { x: 0, y: 0 };
    targetPanRef.current = { x: 0, y: 0 };
    targetDistanceRef.current = 14;
  };

  // High Res Snapshot Generator
  const handleTakeSnapshot = () => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return;
    setIsCapturing(true);

    // Force high quality render
    rendererRef.current.render(sceneRef.current, cameraRef.current);
    const dataUrl = rendererRef.current.domElement.toDataURL('image/png', 1.0);

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${molecule.name.toLowerCase().replace(/\s+/g, '_')}_3d_render.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => setIsCapturing(false), 600);
  };

  // Fullscreen toggle
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  return (
    <div
      ref={containerRef}
      id="molecular-canvas-container"
      className="relative w-full h-full min-h-[480px] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800/80 select-none flex flex-col justify-between"
    >
      {/* 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        id="molecular-webgl-canvas"
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none block"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handlePointerUp}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* Top Floating HUD Toolbar */}
      <div
        id="canvas-top-hud"
        className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10"
      >
        {/* Molecule Quick Badge */}
        <div className="pointer-events-auto flex items-center gap-3 bg-slate-900/85 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-700/60 shadow-lg text-slate-100">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-sm shadow-cyan-500/50" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold tracking-wide text-sm">{molecule.name}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 font-mono text-cyan-300 font-medium border border-slate-700">
                {molecule.formula}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Tools & View Mode Toggle */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/60 shadow-lg">
          {/* Measurement Modes */}
          <button
            id="tool-distance-measure"
            onClick={() => {
              if (measurementMode === 'distance') {
                onSetMeasurementMode('none');
                setMeasurementPoints([]);
              } else {
                onSetMeasurementMode('distance');
                setMeasurementPoints([]);
              }
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              measurementMode === 'distance'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title={lang === 'es' ? 'Medir distancia de enlace (Selecciona 2 átomos)' : 'Measure atomic bond distance (Select 2 atoms)'}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'es' ? 'Distancia (Å)' : 'Distance (Å)'}</span>
          </button>

          <button
            id="tool-angle-measure"
            onClick={() => {
              if (measurementMode === 'angle') {
                onSetMeasurementMode('none');
                setMeasurementPoints([]);
              } else {
                onSetMeasurementMode('angle');
                setMeasurementPoints([]);
              }
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              measurementMode === 'angle'
                ? 'bg-cyan-400 text-slate-950 font-semibold shadow-md shadow-cyan-400/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title={lang === 'es' ? 'Medir ángulo de enlace (Selecciona 3 átomos)' : 'Measure bond angle in degrees (Select 3 atoms)'}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'es' ? 'Ángulo (°)' : 'Angle (°)'}</span>
          </button>

          <div className="h-4 w-px bg-slate-700 mx-0.5 sm:mx-1" />

          {/* Auto Rotate */}
          <button
            id="tool-auto-rotate"
            onClick={() => onUpdateSettings({ autoRotate: !settings.autoRotate })}
            className={`p-2 rounded-lg text-xs transition-all ${
              settings.autoRotate ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
            title={lang === 'es' ? 'Auto-rotación 3D' : 'Auto-rotate molecule'}
          >
            <Activity className="w-3.5 h-3.5" />
          </button>

          {/* Harmonic Vibration Toggle */}
          {molecule.vibrationalModes && molecule.vibrationalModes.length > 0 && (
            <button
              id="tool-vibration-toggle"
              onClick={() => onUpdateSettings({ vibrationActive: !settings.vibrationActive })}
              className={`p-2 rounded-lg text-xs transition-all ${
                settings.vibrationActive ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
              title={lang === 'es' ? 'Modos vibracionales armónicos (Frecuencia IR)' : 'Simulate normal vibrational modes (IR frequency harmonic oscillation)'}
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Reset Camera */}
          <button
            id="tool-reset-camera"
            onClick={handleResetCamera}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
            title={lang === 'es' ? 'Restablecer perspectiva' : 'Reset perspective'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Snapshot */}
          <button
            id="tool-snapshot"
            onClick={handleTakeSnapshot}
            disabled={isCapturing}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
            title={lang === 'es' ? 'Capturar imagen 3D HD' : 'Export high-resolution 3D render image'}
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen */}
          <button
            id="tool-fullscreen"
            onClick={handleToggleFullscreen}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
            title={lang === 'es' ? 'Pantalla completa' : 'Fullscreen view'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Measurement Active Guide Banner */}
      {measurementMode !== 'none' && (
        <div
          id="measurement-guide-banner"
          className="absolute top-20 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md px-4 sm:px-5 py-2 rounded-full border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2 shadow-xl animate-bounce max-w-[90%]"
        >
          <Info className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">
            {measurementMode === 'distance'
              ? (lang === 'es' ? `Modo Distancia: Selecciona 2 átomos (${measurementPoints.length}/2)` : `Distance mode active: Select 2 atoms (${measurementPoints.length}/2)`)
              : measurementMode === 'angle'
              ? (lang === 'es' ? `Modo Ángulo: Selecciona 3 átomos (vértice al centro) (${measurementPoints.length}/3)` : `Angle mode active: Select 3 atoms (${measurementPoints.length}/3)`)
              : (lang === 'es' ? `Modo Diedro: Selecciona 4 átomos (${measurementPoints.length}/4)` : `Dihedral mode: Select 4 atoms (${measurementPoints.length}/4)`)}
          </span>
          <button
            onClick={() => {
              onSetMeasurementMode('none');
              setMeasurementPoints([]);
            }}
            className="ml-1 sm:ml-2 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] shrink-0"
          >
            {t('common.cancel')}
          </button>
        </div>
      )}

      {/* Measurement Result Popup */}
      {showMeasureDialog && currentMeasurement && (
        <div
          id="measurement-result-card"
          className="absolute bottom-20 left-4 sm:left-6 bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-amber-500/50 shadow-2xl text-slate-100 max-w-xs animate-in fade-in zoom-in duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              {currentMeasurement.mode === 'distance' 
                ? (lang === 'es' ? 'Distancia de Enlace' : 'Bond Distance Measurement') 
                : (lang === 'es' ? 'Medición de Ángulo' : 'Angle Measurement')}
            </span>
            <button
              onClick={() => setShowMeasureDialog(false)}
              className="text-slate-400 hover:text-slate-200 text-xs px-1"
            >
              ✕
            </button>
          </div>
          <div className="text-2xl font-mono font-bold text-amber-300 mb-1">
            {currentMeasurement.formatted}
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-1 font-mono">
            <span>{lang === 'es' ? 'Átomos:' : 'Atoms:'}</span>
            <span className="text-slate-200 font-semibold">{currentMeasurement.atomSymbols.join(' — ')}</span>
          </div>
        </div>
      )}

      {/* Hovered Atom Interactive Tooltip */}
      {hoveredAtom && tooltipPos && (
        <div
          id="atom-hover-tooltip"
          style={{
            left: `${tooltipPos.x + 16}px`,
            top: `${tooltipPos.y + 16}px`,
          }}
          className="absolute pointer-events-none bg-slate-900/95 backdrop-blur-md px-3 py-2.5 rounded-xl border border-cyan-500/40 shadow-2xl text-slate-100 z-30 min-w-[140px]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1 mb-1.5">
            <span className="font-bold text-sm text-cyan-300">
              {hoveredAtom.symbol} ({hoveredAtom.name})
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
              Z = {hoveredAtom.atomicNumber}
            </span>
          </div>
          <div className="text-[11px] space-y-1 text-slate-300 font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'es' ? 'Masa:' : 'Mass:'}</span>
              <span>{formatNumber(hoveredAtom.atomicMass, 2)} u</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{lang === 'es' ? 'Electroneg:' : 'Electroneg:'}</span>
              <span>{hoveredAtom.electronegativity ? formatNumber(hoveredAtom.electronegativity, 2) : '—'}</span>
            </div>
            {hoveredAtom.hybridization && (
              <div className="flex justify-between">
                <span className="text-slate-400">{lang === 'es' ? 'Hibridación:' : 'Hybrid:'}</span>
                <span className="text-indigo-300 font-semibold">{hoveredAtom.hybridization}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Floating Control Ribbon: Representations & Color Schemes */}
      <div
        id="canvas-bottom-ribbon"
        className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3 pointer-events-none z-10"
      >
        {/* Representation Style Pills */}
        <div className="pointer-events-auto flex items-center gap-1 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/60 shadow-lg overflow-x-auto no-scrollbar max-w-full">
          <span className="text-[10px] uppercase font-bold text-slate-400 px-1 sm:px-2 flex items-center gap-1 shrink-0">
            <Layers className="w-3 h-3" /> {lang === 'es' ? 'Estilo:' : 'Style:'}
          </span>
          {(
            [
              { id: 'ballAndStick', label: lang === 'es' ? 'Esferas & Enlaces' : 'Ball & Stick' },
              { id: 'spaceFill', label: lang === 'es' ? 'Espacio Lleno (CPK)' : 'Space Fill (CPK)' },
              { id: 'wireframe', label: lang === 'es' ? 'Alambre' : 'Wireframe' },
              { id: 'tubes', label: lang === 'es' ? 'Tubos' : 'Tubes' },
              { id: 'surface', label: lang === 'es' ? 'Superficie' : 'Surface Density' },
            ] as const
          ).map((rep) => (
            <button
              key={rep.id}
              id={`style-btn-${rep.id}`}
              onClick={() => onUpdateSettings({ representation: rep.id })}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
                settings.representation === rep.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {rep.label}
            </button>
          ))}
        </div>

        {/* Color Palette Selector */}
        <div className="pointer-events-auto flex items-center gap-1 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/60 shadow-lg overflow-x-auto no-scrollbar max-w-full hidden md:flex">
          <span className="text-[10px] uppercase font-bold text-slate-400 px-1 sm:px-2 flex items-center gap-1 shrink-0">
            <Sparkles className="w-3 h-3" /> {lang === 'es' ? 'Color:' : 'Color:'}
          </span>
          {(
            [
              { id: 'cpk', label: lang === 'es' ? 'Elemento (CPK)' : 'Element (CPK)' },
              { id: 'polarity', label: lang === 'es' ? 'Polaridad (EN)' : 'Polarity (EN)' },
              { id: 'hybridization', label: lang === 'es' ? 'Hibridación' : 'Hybridization' },
              { id: 'elementalRainbow', label: lang === 'es' ? 'Arcoíris' : 'Rainbow' },
            ] as const
          ).map((scheme) => (
            <button
              key={scheme.id}
              id={`color-btn-${scheme.id}`}
              onClick={() => onUpdateSettings({ colorScheme: scheme.id })}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
                settings.colorScheme === scheme.id
                  ? 'bg-indigo-500 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {scheme.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
