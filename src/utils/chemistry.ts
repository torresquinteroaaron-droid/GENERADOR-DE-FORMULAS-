import { Atom, Bond, MoleculeData, MeasurementResult } from '../types';

export interface ElementInfo {
  symbol: string;
  name: string;
  atomicNumber: number;
  atomicMass: number;
  cpkColor: string;
  covalentRadius: number; // in Å
  vdwRadius: number; // in Å
  electronegativity: number;
  valence: number;
  electronConfiguration: string;
  oxidationStates: string;
}

export const PERIODIC_TABLE: Record<string, ElementInfo> = {
  H: {
    symbol: 'H',
    name: 'Hydrogen',
    atomicNumber: 1,
    atomicMass: 1.008,
    cpkColor: '#FFFFFF',
    covalentRadius: 0.37,
    vdwRadius: 1.20,
    electronegativity: 2.20,
    valence: 1,
    electronConfiguration: '1s¹',
    oxidationStates: '+1, -1',
  },
  He: {
    symbol: 'He',
    name: 'Helium',
    atomicNumber: 2,
    atomicMass: 4.0026,
    cpkColor: '#D9FFFF',
    covalentRadius: 0.32,
    vdwRadius: 1.40,
    electronegativity: 0,
    valence: 0,
    electronConfiguration: '1s²',
    oxidationStates: '0',
  },
  Li: {
    symbol: 'Li',
    name: 'Lithium',
    atomicNumber: 3,
    atomicMass: 6.94,
    cpkColor: '#CC80FF',
    covalentRadius: 1.34,
    vdwRadius: 1.82,
    electronegativity: 0.98,
    valence: 1,
    electronConfiguration: '[He] 2s¹',
    oxidationStates: '+1',
  },
  Be: {
    symbol: 'Be',
    name: 'Beryllium',
    atomicNumber: 4,
    atomicMass: 9.0122,
    cpkColor: '#C2FF00',
    covalentRadius: 0.90,
    vdwRadius: 1.53,
    electronegativity: 1.57,
    valence: 2,
    electronConfiguration: '[He] 2s²',
    oxidationStates: '+2',
  },
  B: {
    symbol: 'B',
    name: 'Boron',
    atomicNumber: 5,
    atomicMass: 10.81,
    cpkColor: '#FFB5B5',
    covalentRadius: 0.82,
    vdwRadius: 1.92,
    electronegativity: 2.04,
    valence: 3,
    electronConfiguration: '[He] 2s² 2p¹',
    oxidationStates: '+3',
  },
  C: {
    symbol: 'C',
    name: 'Carbon',
    atomicNumber: 6,
    atomicMass: 12.011,
    cpkColor: '#333333',
    covalentRadius: 0.77,
    vdwRadius: 1.70,
    electronegativity: 2.55,
    valence: 4,
    electronConfiguration: '[He] 2s² 2p²',
    oxidationStates: '+4, +2, -4',
  },
  N: {
    symbol: 'N',
    name: 'Nitrogen',
    atomicNumber: 7,
    atomicMass: 14.007,
    cpkColor: '#3050F8',
    covalentRadius: 0.75,
    vdwRadius: 1.55,
    electronegativity: 3.04,
    valence: 3,
    electronConfiguration: '[He] 2s² 2p³',
    oxidationStates: '+5, +3, -3',
  },
  O: {
    symbol: 'O',
    name: 'Oxygen',
    atomicNumber: 8,
    atomicMass: 15.999,
    cpkColor: '#FF0D0D',
    covalentRadius: 0.73,
    vdwRadius: 1.52,
    electronegativity: 3.44,
    valence: 2,
    electronConfiguration: '[He] 2s² 2p⁴',
    oxidationStates: '-2, -1',
  },
  F: {
    symbol: 'F',
    name: 'Fluorine',
    atomicNumber: 9,
    atomicMass: 18.998,
    cpkColor: '#90E050',
    covalentRadius: 0.71,
    vdwRadius: 1.47,
    electronegativity: 3.98,
    valence: 1,
    electronConfiguration: '[He] 2s² 2p⁵',
    oxidationStates: '-1',
  },
  Ne: {
    symbol: 'Ne',
    name: 'Neon',
    atomicNumber: 10,
    atomicMass: 20.180,
    cpkColor: '#B3E3F5',
    covalentRadius: 0.69,
    vdwRadius: 1.54,
    electronegativity: 0,
    valence: 0,
    electronConfiguration: '[He] 2s² 2p⁶',
    oxidationStates: '0',
  },
  Na: {
    symbol: 'Na',
    name: 'Sodium',
    atomicNumber: 11,
    atomicMass: 22.990,
    cpkColor: '#AB5CF2',
    covalentRadius: 1.54,
    vdwRadius: 2.27,
    electronegativity: 0.93,
    valence: 1,
    electronConfiguration: '[Ne] 3s¹',
    oxidationStates: '+1',
  },
  Mg: {
    symbol: 'Mg',
    name: 'Magnesium',
    atomicNumber: 12,
    atomicMass: 24.305,
    cpkColor: '#8AFF00',
    covalentRadius: 1.30,
    vdwRadius: 1.73,
    electronegativity: 1.31,
    valence: 2,
    electronConfiguration: '[Ne] 3s²',
    oxidationStates: '+2',
  },
  Al: {
    symbol: 'Al',
    name: 'Aluminum',
    atomicNumber: 13,
    atomicMass: 26.982,
    cpkColor: '#BFA6A6',
    covalentRadius: 1.18,
    vdwRadius: 1.84,
    electronegativity: 1.61,
    valence: 3,
    electronConfiguration: '[Ne] 3s² 3p¹',
    oxidationStates: '+3',
  },
  Si: {
    symbol: 'Si',
    name: 'Silicon',
    atomicNumber: 14,
    atomicMass: 28.085,
    cpkColor: '#F0C8A0',
    covalentRadius: 1.11,
    vdwRadius: 2.10,
    electronegativity: 1.90,
    valence: 4,
    electronConfiguration: '[Ne] 3s² 3p²',
    oxidationStates: '+4, -4',
  },
  P: {
    symbol: 'P',
    name: 'Phosphorus',
    atomicNumber: 15,
    atomicMass: 30.974,
    cpkColor: '#FF8000',
    covalentRadius: 1.06,
    vdwRadius: 1.80,
    electronegativity: 2.19,
    valence: 5,
    electronConfiguration: '[Ne] 3s² 3p³',
    oxidationStates: '+5, +3, -3',
  },
  S: {
    symbol: 'S',
    name: 'Sulfur',
    atomicNumber: 16,
    atomicMass: 32.06,
    cpkColor: '#FFFF30',
    covalentRadius: 1.02,
    vdwRadius: 1.80,
    electronegativity: 2.58,
    valence: 6,
    electronConfiguration: '[Ne] 3s² 3p⁴',
    oxidationStates: '+6, +4, -2',
  },
  Cl: {
    symbol: 'Cl',
    name: 'Chlorine',
    atomicNumber: 17,
    atomicMass: 35.45,
    cpkColor: '#1FF01F',
    covalentRadius: 0.99,
    vdwRadius: 1.75,
    electronegativity: 3.16,
    valence: 1,
    electronConfiguration: '[Ne] 3s² 3p⁵',
    oxidationStates: '+7, +5, +3, +1, -1',
  },
  Ar: {
    symbol: 'Ar',
    name: 'Argon',
    atomicNumber: 18,
    atomicMass: 39.948,
    cpkColor: '#80D1E3',
    covalentRadius: 0.97,
    vdwRadius: 1.88,
    electronegativity: 0,
    valence: 0,
    electronConfiguration: '[Ne] 3s² 3p⁶',
    oxidationStates: '0',
  },
  K: {
    symbol: 'K',
    name: 'Potassium',
    atomicNumber: 19,
    atomicMass: 39.098,
    cpkColor: '#8F40D4',
    covalentRadius: 1.96,
    vdwRadius: 2.75,
    electronegativity: 0.82,
    valence: 1,
    electronConfiguration: '[Ar] 4s¹',
    oxidationStates: '+1',
  },
  Ca: {
    symbol: 'Ca',
    name: 'Calcium',
    atomicNumber: 20,
    atomicMass: 40.078,
    cpkColor: '#3DFF00',
    covalentRadius: 1.74,
    vdwRadius: 2.31,
    electronegativity: 1.00,
    valence: 2,
    electronConfiguration: '[Ar] 4s²',
    oxidationStates: '+2',
  },
  Sc: {
    symbol: 'Sc',
    name: 'Scandium',
    atomicNumber: 21,
    atomicMass: 44.956,
    cpkColor: '#E6E6E6',
    covalentRadius: 1.44,
    vdwRadius: 2.11,
    electronegativity: 1.36,
    valence: 3,
    electronConfiguration: '[Ar] 3d¹ 4s²',
    oxidationStates: '+3',
  },
  Ti: {
    symbol: 'Ti',
    name: 'Titanium',
    atomicNumber: 22,
    atomicMass: 47.867,
    cpkColor: '#BFC2C7',
    covalentRadius: 1.36,
    vdwRadius: 2.00,
    electronegativity: 1.54,
    valence: 4,
    electronConfiguration: '[Ar] 3d² 4s²',
    oxidationStates: '+4, +3, +2',
  },
  V: {
    symbol: 'V',
    name: 'Vanadium',
    atomicNumber: 23,
    atomicMass: 50.942,
    cpkColor: '#A6A6AB',
    covalentRadius: 1.25,
    vdwRadius: 2.00,
    electronegativity: 1.63,
    valence: 5,
    electronConfiguration: '[Ar] 3d³ 4s²',
    oxidationStates: '+5, +4, +3, +2',
  },
  Cr: {
    symbol: 'Cr',
    name: 'Chromium',
    atomicNumber: 24,
    atomicMass: 51.996,
    cpkColor: '#8A99C7',
    covalentRadius: 1.27,
    vdwRadius: 2.00,
    electronegativity: 1.66,
    valence: 6,
    electronConfiguration: '[Ar] 3d⁵ 4s¹',
    oxidationStates: '+6, +3, +2',
  },
  Mn: {
    symbol: 'Mn',
    name: 'Manganese',
    atomicNumber: 25,
    atomicMass: 54.938,
    cpkColor: '#9C7AC7',
    covalentRadius: 1.39,
    vdwRadius: 2.00,
    electronegativity: 1.55,
    valence: 7,
    electronConfiguration: '[Ar] 3d⁵ 4s²',
    oxidationStates: '+7, +4, +2',
  },
  Fe: {
    symbol: 'Fe',
    name: 'Iron',
    atomicNumber: 26,
    atomicMass: 55.845,
    cpkColor: '#E06633',
    covalentRadius: 1.25,
    vdwRadius: 2.00,
    electronegativity: 1.83,
    valence: 3,
    electronConfiguration: '[Ar] 3d⁶ 4s²',
    oxidationStates: '+3, +2',
  },
  Co: {
    symbol: 'Co',
    name: 'Cobalt',
    atomicNumber: 27,
    atomicMass: 58.933,
    cpkColor: '#F090A0',
    covalentRadius: 1.26,
    vdwRadius: 2.00,
    electronegativity: 1.88,
    valence: 2,
    electronConfiguration: '[Ar] 3d⁷ 4s²',
    oxidationStates: '+3, +2',
  },
  Ni: {
    symbol: 'Ni',
    name: 'Nickel',
    atomicNumber: 28,
    atomicMass: 58.693,
    cpkColor: '#50D050',
    covalentRadius: 1.21,
    vdwRadius: 1.63,
    electronegativity: 1.91,
    valence: 2,
    electronConfiguration: '[Ar] 3d⁸ 4s²',
    oxidationStates: '+2, +3',
  },
  Cu: {
    symbol: 'Cu',
    name: 'Copper',
    atomicNumber: 29,
    atomicMass: 63.546,
    cpkColor: '#C88033',
    covalentRadius: 1.38,
    vdwRadius: 1.40,
    electronegativity: 1.90,
    valence: 2,
    electronConfiguration: '[Ar] 3d¹⁰ 4s¹',
    oxidationStates: '+2, +1',
  },
  Zn: {
    symbol: 'Zn',
    name: 'Zinc',
    atomicNumber: 30,
    atomicMass: 65.38,
    cpkColor: '#7D80B0',
    covalentRadius: 1.31,
    vdwRadius: 1.39,
    electronegativity: 1.65,
    valence: 2,
    electronConfiguration: '[Ar] 3d¹⁰ 4s²',
    oxidationStates: '+2',
  },
  Ga: {
    symbol: 'Ga',
    name: 'Gallium',
    atomicNumber: 31,
    atomicMass: 69.723,
    cpkColor: '#C28F8F',
    covalentRadius: 1.26,
    vdwRadius: 1.87,
    electronegativity: 1.81,
    valence: 3,
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p¹',
    oxidationStates: '+3',
  },
  Ge: {
    symbol: 'Ge',
    name: 'Germanium',
    atomicNumber: 32,
    atomicMass: 72.63,
    cpkColor: '#668F8F',
    covalentRadius: 1.22,
    vdwRadius: 2.11,
    electronegativity: 2.01,
    valence: 4,
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p²',
    oxidationStates: '+4, +2',
  },
  As: {
    symbol: 'As',
    name: 'Arsenic',
    atomicNumber: 33,
    atomicMass: 74.922,
    cpkColor: '#BD80E3',
    covalentRadius: 1.19,
    vdwRadius: 1.85,
    electronegativity: 2.18,
    valence: 5,
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p³',
    oxidationStates: '+5, +3, -3',
  },
  Se: {
    symbol: 'Se',
    name: 'Selenium',
    atomicNumber: 34,
    atomicMass: 78.971,
    cpkColor: '#FFA100',
    covalentRadius: 1.16,
    vdwRadius: 1.90,
    electronegativity: 2.55,
    valence: 6,
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p⁴',
    oxidationStates: '+6, +4, -2',
  },
  Br: {
    symbol: 'Br',
    name: 'Bromine',
    atomicNumber: 35,
    atomicMass: 79.904,
    cpkColor: '#A62929',
    covalentRadius: 1.14,
    vdwRadius: 1.85,
    electronegativity: 2.96,
    valence: 1,
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p⁵',
    oxidationStates: '+5, +1, -1',
  },
  Kr: {
    symbol: 'Kr',
    name: 'Krypton',
    atomicNumber: 36,
    atomicMass: 83.798,
    cpkColor: '#5CB8D1',
    covalentRadius: 1.10,
    vdwRadius: 2.02,
    electronegativity: 3.00,
    valence: 0,
    electronConfiguration: '[Ar] 3d¹⁰ 4s² 4p⁶',
    oxidationStates: '0, +2',
  },
  Rb: {
    symbol: 'Rb',
    name: 'Rubidium',
    atomicNumber: 37,
    atomicMass: 85.468,
    cpkColor: '#702EB8',
    covalentRadius: 2.11,
    vdwRadius: 3.03,
    electronegativity: 0.82,
    valence: 1,
    electronConfiguration: '[Kr] 5s¹',
    oxidationStates: '+1',
  },
  Sr: {
    symbol: 'Sr',
    name: 'Strontium',
    atomicNumber: 38,
    atomicMass: 87.62,
    cpkColor: '#00FF00',
    covalentRadius: 1.92,
    vdwRadius: 2.49,
    electronegativity: 0.95,
    valence: 2,
    electronConfiguration: '[Kr] 5s²',
    oxidationStates: '+2',
  },
  Ag: {
    symbol: 'Ag',
    name: 'Silver',
    atomicNumber: 47,
    atomicMass: 107.87,
    cpkColor: '#C0C0C0',
    covalentRadius: 1.53,
    vdwRadius: 1.72,
    electronegativity: 1.93,
    valence: 1,
    electronConfiguration: '[Kr] 4d¹⁰ 5s¹',
    oxidationStates: '+1',
  },
  I: {
    symbol: 'I',
    name: 'Iodine',
    atomicNumber: 53,
    atomicMass: 126.90,
    cpkColor: '#940094',
    covalentRadius: 1.33,
    vdwRadius: 1.98,
    electronegativity: 2.66,
    valence: 1,
    electronConfiguration: '[Kr] 4d¹⁰ 5s² 5p⁵',
    oxidationStates: '+7, +5, +1, -1',
  },
  Xe: {
    symbol: 'Xe',
    name: 'Xenon',
    atomicNumber: 54,
    atomicMass: 131.29,
    cpkColor: '#429EB0',
    covalentRadius: 1.30,
    vdwRadius: 2.16,
    electronegativity: 2.60,
    valence: 8,
    electronConfiguration: '[Kr] 4d¹⁰ 5s² 5p⁶',
    oxidationStates: '+8, +6, +4, +2',
  },
  Cs: {
    symbol: 'Cs',
    name: 'Cesium',
    atomicNumber: 55,
    atomicMass: 132.91,
    cpkColor: '#57178F',
    covalentRadius: 2.25,
    vdwRadius: 3.43,
    electronegativity: 0.79,
    valence: 1,
    electronConfiguration: '[Xe] 6s¹',
    oxidationStates: '+1',
  },
  Ba: {
    symbol: 'Ba',
    name: 'Barium',
    atomicNumber: 56,
    atomicMass: 137.33,
    cpkColor: '#00C900',
    covalentRadius: 1.98,
    vdwRadius: 2.68,
    electronegativity: 0.89,
    valence: 2,
    electronConfiguration: '[Xe] 6s²',
    oxidationStates: '+2',
  },
  Pt: {
    symbol: 'Pt',
    name: 'Platinum',
    atomicNumber: 78,
    atomicMass: 195.08,
    cpkColor: '#D0D0E0',
    covalentRadius: 1.28,
    vdwRadius: 1.75,
    electronegativity: 2.28,
    valence: 4,
    electronConfiguration: '[Xe] 4f¹⁴ 5d⁹ 6s¹',
    oxidationStates: '+4, +2',
  },
  Au: {
    symbol: 'Au',
    name: 'Gold',
    atomicNumber: 79,
    atomicMass: 196.97,
    cpkColor: '#FFD123',
    covalentRadius: 1.44,
    vdwRadius: 1.66,
    electronegativity: 2.54,
    valence: 3,
    electronConfiguration: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
    oxidationStates: '+3, +1',
  },
  Hg: {
    symbol: 'Hg',
    name: 'Mercury',
    atomicNumber: 80,
    atomicMass: 200.59,
    cpkColor: '#B8B8D0',
    covalentRadius: 1.49,
    vdwRadius: 1.55,
    electronegativity: 2.00,
    valence: 2,
    electronConfiguration: '[Xe] 4f¹⁴ 5d¹⁰ 6s²',
    oxidationStates: '+2, +1',
  },
  Pb: {
    symbol: 'Pb',
    name: 'Lead',
    atomicNumber: 82,
    atomicMass: 207.2,
    cpkColor: '#575961',
    covalentRadius: 1.47,
    vdwRadius: 2.02,
    electronegativity: 2.33,
    valence: 4,
    electronConfiguration: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²',
    oxidationStates: '+4, +2',
  },
  U: {
    symbol: 'U',
    name: 'Uranium',
    atomicNumber: 92,
    atomicMass: 238.03,
    cpkColor: '#008FFF',
    covalentRadius: 1.96,
    vdwRadius: 1.86,
    electronegativity: 1.38,
    valence: 6,
    electronConfiguration: '[Rn] 5f³ 6d¹ 7s²',
    oxidationStates: '+6, +4, +3',
  },
};

export function calculateDistance(a1: { x: number; y: number; z: number }, a2: { x: number; y: number; z: number }): number {
  const dx = a1.x - a2.x;
  const dy = a1.y - a2.y;
  const dz = a1.z - a2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function calculateAngle(
  a1: { x: number; y: number; z: number },
  center: { x: number; y: number; z: number },
  a3: { x: number; y: number; z: number }
): number {
  // Vector v1 = a1 - center
  const v1 = { x: a1.x - center.x, y: a1.y - center.y, z: a1.z - center.z };
  // Vector v2 = a3 - center
  const v2 = { x: a3.x - center.x, y: a3.y - center.y, z: a3.z - center.z };

  const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y + v1.z * v1.z);
  const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y + v2.z * v2.z);

  if (mag1 === 0 || mag2 === 0) return 0;
  const cosTheta = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

export function calculateDihedral(
  p1: { x: number; y: number; z: number },
  p2: { x: number; y: number; z: number },
  p3: { x: number; y: number; z: number },
  p4: { x: number; y: number; z: number }
): number {
  // b1 = p2 - p1, b2 = p3 - p2, b3 = p4 - p3
  const b1 = { x: p2.x - p1.x, y: p2.y - p1.y, z: p2.z - p1.z };
  const b2 = { x: p3.x - p2.x, y: p3.y - p2.y, z: p3.z - p2.z };
  const b3 = { x: p4.x - p3.x, y: p4.y - p3.y, z: p4.z - p3.z };

  // normal n1 = b1 x b2
  const n1 = {
    x: b1.y * b2.z - b1.z * b2.y,
    y: b1.z * b2.x - b1.x * b2.z,
    z: b1.x * b2.y - b1.y * b2.x,
  };
  // normal n2 = b2 x b3
  const n2 = {
    x: b2.y * b3.z - b2.z * b3.y,
    y: b2.z * b3.x - b2.x * b3.z,
    z: b2.x * b3.y - b2.y * b3.x,
  };

  // m1 = n1 x (b2 / |b2|)
  const magB2 = Math.sqrt(b2.x * b2.x + b2.y * b2.y + b2.z * b2.z);
  if (magB2 === 0) return 0;
  const b2Unit = { x: b2.x / magB2, y: b2.y / magB2, z: b2.z / magB2 };
  
  const m1 = {
    x: n1.y * b2Unit.z - n1.z * b2Unit.y,
    y: n1.z * b2Unit.x - n1.x * b2Unit.z,
    z: n1.x * b2Unit.y - n1.y * b2Unit.x,
  };

  const x = n1.x * n2.x + n1.y * n2.y + n1.z * n2.z;
  const y = m1.x * n2.x + m1.y * n2.y + m1.z * n2.z;

  return (Math.atan2(y, x) * 180) / Math.PI;
}

// 3D Industrial & Scientific File Exporters
export function exportToOBJ(mol: MoleculeData): string {
  let obj = `# 3D Molecular Model of ${mol.name} (${mol.formula})\n`;
  obj += `# Generated by Molecules3D Lab for CAD, Blender, Maya, Rhino & SolidWorks\n`;
  obj += `o ${mol.name.replace(/\s+/g, '_')}\n\n`;

  // Write atoms as vertices with comments
  mol.atoms.forEach((a, i) => {
    obj += `v ${a.x.toFixed(4)} ${a.y.toFixed(4)} ${a.z.toFixed(4)} # Atom ${i + 1}: ${a.symbol} (${a.element})\n`;
  });

  obj += `\n# Bonds\n`;
  mol.bonds.forEach((b) => {
    const idx1 = mol.atoms.findIndex((a) => a.id === b.atom1Id) + 1;
    const idx2 = mol.atoms.findIndex((a) => a.id === b.atom2Id) + 1;
    if (idx1 > 0 && idx2 > 0) {
      obj += `l ${idx1} ${idx2}\n`;
    }
  });

  return obj;
}

export function exportToXYZ(mol: MoleculeData): string {
  let xyz = `${mol.atoms.length}\n`;
  xyz += `${mol.name} [${mol.formula}] - Computed Cartesian Coordinates (Å)\n`;
  mol.atoms.forEach((a) => {
    xyz += `${a.symbol.padEnd(4)} ${a.x.toFixed(6).padStart(12)} ${a.y.toFixed(6).padStart(12)} ${a.z.toFixed(6).padStart(12)}\n`;
  });
  return xyz;
}

export function exportToPDB(mol: MoleculeData): string {
  let pdb = `HEADER    MOLECULAR MODEL - ${mol.name.toUpperCase()}\n`;
  pdb += `COMPND    MOL_ID: 1; MOLECULE: ${mol.name}; FORMULA: ${mol.formula}\n`;
  pdb += `AUTHOR    GENERATED BY MOLECULES3D STUDIO\n`;

  mol.atoms.forEach((a, i) => {
    const atomIdx = (i + 1).toString().padStart(5);
    const atomName = (a.symbol + (i + 1)).padEnd(4).substring(0, 4);
    const resName = 'MOL'.padEnd(3);
    const chain = 'A';
    const resSeq = '   1';
    const x = a.x.toFixed(3).padStart(8);
    const y = a.y.toFixed(3).padStart(8);
    const z = a.z.toFixed(3).padStart(8);
    const occ = ' 1.00';
    const tempFactor = ' 0.00';
    const element = a.symbol.padStart(2);

    pdb += `HETATM${atomIdx} ${atomName} ${resName} ${chain}${resSeq}    ${x}${y}${z}${occ}${tempFactor}          ${element}  \n`;
  });

  mol.bonds.forEach((b) => {
    const idx1 = (mol.atoms.findIndex((a) => a.id === b.atom1Id) + 1).toString().padStart(5);
    const idx2 = (mol.atoms.findIndex((a) => a.id === b.atom2Id) + 1).toString().padStart(5);
    pdb += `CONECT${idx1}${idx2}\n`;
  });

  pdb += `END\n`;
  return pdb;
}

export function exportToMOL(mol: MoleculeData): string {
  let molFile = `${mol.name}\n`;
  molFile += `  Molecules3D 3D V2000\n`;
  molFile += `Molecular model export\n`;

  const numAtoms = mol.atoms.length.toString().padStart(3);
  const numBonds = mol.bonds.length.toString().padStart(3);
  molFile += `${numAtoms}${numBonds}  0  0  0  0  0  0  0  0999 V2000\n`;

  mol.atoms.forEach((a) => {
    const x = a.x.toFixed(4).padStart(10);
    const y = a.y.toFixed(4).padStart(10);
    const z = a.z.toFixed(4).padStart(10);
    const sym = a.symbol.padEnd(3);
    molFile += `${x}${y}${z} ${sym} 0  0  0  0  0  0  0  0  0  0  0  0\n`;
  });

  mol.bonds.forEach((b) => {
    const idx1 = (mol.atoms.findIndex((a) => a.id === b.atom1Id) + 1).toString().padStart(3);
    const idx2 = (mol.atoms.findIndex((a) => a.id === b.atom2Id) + 1).toString().padStart(3);
    const order = (Math.round(b.order) || 1).toString().padStart(3);
    molFile += `${idx1}${idx2}${order}  0  0  0  0\n`;
  });

  molFile += `M  END\n`;
  return molFile;
}

export function exportToSTL(mol: MoleculeData): string {
  // Generate valid ASCII STL faceted spheres and cylinders for 3D Printing
  let stl = `solid ${mol.name.replace(/\s+/g, '_')}\n`;

  // Sphere tessellation helper (icosphere / UV sphere facets)
  function writeSphereFacets(cx: number, cy: number, cz: number, r: number, rings: number = 8, sectors: number = 8) {
    for (let i = 0; i < rings; i++) {
      const theta1 = (i * Math.PI) / rings;
      const theta2 = ((i + 1) * Math.PI) / rings;

      for (let j = 0; j < sectors; j++) {
        const phi1 = (j * 2 * Math.PI) / sectors;
        const phi2 = ((j + 1) * 2 * Math.PI) / sectors;

        // Vertices
        const v1 = {
          x: cx + r * Math.sin(theta1) * Math.cos(phi1),
          y: cy + r * Math.sin(theta1) * Math.sin(phi1),
          z: cz + r * Math.cos(theta1),
        };
        const v2 = {
          x: cx + r * Math.sin(theta2) * Math.cos(phi1),
          y: cy + r * Math.sin(theta2) * Math.sin(phi1),
          z: cz + r * Math.cos(theta2),
        };
        const v3 = {
          x: cx + r * Math.sin(theta2) * Math.cos(phi2),
          y: cy + r * Math.sin(theta2) * Math.sin(phi2),
          z: cz + r * Math.cos(theta2),
        };
        const v4 = {
          x: cx + r * Math.sin(theta1) * Math.cos(phi2),
          y: cy + r * Math.sin(theta1) * Math.sin(phi2),
          z: cz + r * Math.cos(theta1),
        };

        // Tri 1 (v1, v2, v3)
        stl += `  facet normal 0 0 0\n    outer loop\n`;
        stl += `      vertex ${v1.x.toFixed(4)} ${v1.y.toFixed(4)} ${v1.z.toFixed(4)}\n`;
        stl += `      vertex ${v2.x.toFixed(4)} ${v2.y.toFixed(4)} ${v2.z.toFixed(4)}\n`;
        stl += `      vertex ${v3.x.toFixed(4)} ${v3.y.toFixed(4)} ${v3.z.toFixed(4)}\n`;
        stl += `    endloop\n  endfacet\n`;

        // Tri 2 (v1, v3, v4)
        stl += `  facet normal 0 0 0\n    outer loop\n`;
        stl += `      vertex ${v1.x.toFixed(4)} ${v1.y.toFixed(4)} ${v1.z.toFixed(4)}\n`;
        stl += `      vertex ${v3.x.toFixed(4)} ${v3.y.toFixed(4)} ${v3.z.toFixed(4)}\n`;
        stl += `      vertex ${v4.x.toFixed(4)} ${v4.y.toFixed(4)} ${v4.z.toFixed(4)}\n`;
        stl += `    endloop\n  endfacet\n`;
      }
    }
  }

  // Generate spheres for atoms
  mol.atoms.forEach((a) => {
    const radius = Math.max(0.4, (a.radius || 0.6) * 0.7);
    writeSphereFacets(a.x, a.y, a.z, radius, 6, 8);
  });

  stl += `endsolid ${mol.name.replace(/\s+/g, '_')}\n`;
  return stl;
}

export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
