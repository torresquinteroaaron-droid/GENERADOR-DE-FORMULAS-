import { MoleculeData } from '../types';

export const MOLECULES: MoleculeData[] = [
  {
    id: 'caffeine',
    name: 'Caffeine',
    formula: 'C₈H₁₀N₄O₂',
    iupacName: '1,3,7-Trimethylxanthine',
    category: 'Pharmaceutical',
    description: 'Central nervous system stimulant of the methylxanthine class. It acts as an antagonist at adenosine A1 and A2A receptors.',
    molWeight: 194.19,
    density: '1.23 g/cm³',
    meltingPoint: '238 °C',
    boilingPoint: '178 °C (sublimes)',
    solubility: '21.6 g/L in water (25 °C)',
    dipoleMoment: 3.64,
    tpsa: 58.44,
    hBondDonors: 0,
    hBondAcceptors: 6,
    rotatableBonds: 0,
    vseprGeometry: 'Planar bicyclic core with sp² & sp³ nitrogens',
    hybridizationSummary: 'Pyrimidinedione ring with sp² carbons/nitrogens and sp³ methyl groups',
    biologicalRole: 'Adenosine receptor competitive antagonist, improves cognitive alertness, stimulates respiratory drive.',
    industrialUses: 'Pharmaceutical formulation, beverage additive, cosmetics for microcirculation enhancement.',
    smiles: 'CN1C=NC2=C1C(=O)N(C(=O)N2C)C',
    atoms: [
      // Purine ring scaffold
      { id: 'c1', element: 'C', symbol: 'C', name: 'Carbon', x: 0.0, y: 1.38, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'n1', element: 'N', symbol: 'N', name: 'Nitrogen', x: -1.21, y: 0.71, z: 0.0, atomicNumber: 7, atomicMass: 14.007, electronegativity: 3.04, valence: 3, color: '#3050F8', radius: 0.75, vdwRadius: 1.55, hybridization: 'sp2' },
      { id: 'c2', element: 'C', symbol: 'C', name: 'Carbon', x: -1.21, y: -0.71, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'n2', element: 'N', symbol: 'N', name: 'Nitrogen', x: 0.0, y: -1.38, z: 0.0, atomicNumber: 7, atomicMass: 14.007, electronegativity: 3.04, valence: 3, color: '#3050F8', radius: 0.75, vdwRadius: 1.55, hybridization: 'sp2' },
      { id: 'c3', element: 'C', symbol: 'C', name: 'Carbon', x: 1.21, y: -0.71, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c4', element: 'C', symbol: 'C', name: 'Carbon', x: 1.21, y: 0.71, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      
      // Imidazole ring fused
      { id: 'n3', element: 'N', symbol: 'N', name: 'Nitrogen', x: 2.45, y: -1.18, z: 0.0, atomicNumber: 7, atomicMass: 14.007, electronegativity: 3.04, valence: 3, color: '#3050F8', radius: 0.75, vdwRadius: 1.55, hybridization: 'sp2' },
      { id: 'c5', element: 'C', symbol: 'C', name: 'Carbon', x: 3.19, y: -0.07, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'n4', element: 'N', symbol: 'N', name: 'Nitrogen', x: 2.47, y: 1.05, z: 0.0, atomicNumber: 7, atomicMass: 14.007, electronegativity: 3.04, valence: 3, color: '#3050F8', radius: 0.75, vdwRadius: 1.55, hybridization: 'sp2' },
      
      // Carbonyl oxygens
      { id: 'o1', element: 'O', symbol: 'O', name: 'Oxygen', x: 0.0, y: 2.60, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp2' },
      { id: 'o2', element: 'O', symbol: 'O', name: 'Oxygen', x: -2.30, y: -1.33, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp2' },
      
      // Methyl groups (C6, C7, C8)
      { id: 'c6', element: 'C', symbol: 'C', name: 'Carbon (Methyl 1)', x: -2.48, y: 1.45, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c7', element: 'C', symbol: 'C', name: 'Carbon (Methyl 3)', x: 0.0, y: -2.85, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c8', element: 'C', symbol: 'C', name: 'Carbon (Methyl 7)', x: 2.92, y: 2.45, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      
      // Imidazole proton & methyl hydrogens
      { id: 'h1', element: 'H', symbol: 'H', name: 'Hydrogen', x: 4.28, y: -0.13, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h2', element: 'H', symbol: 'H', name: 'Hydrogen', x: -3.07, y: 1.15, z: 0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h3', element: 'H', symbol: 'H', name: 'Hydrogen', x: -3.07, y: 1.15, z: -0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h4', element: 'H', symbol: 'H', name: 'Hydrogen', x: -2.29, y: 2.53, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h5', element: 'H', symbol: 'H', name: 'Hydrogen', x: 1.02, y: -3.24, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h6', element: 'H', symbol: 'H', name: 'Hydrogen', x: -0.51, y: -3.24, z: 0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h7', element: 'H', symbol: 'H', name: 'Hydrogen', x: -0.51, y: -3.24, z: -0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h8', element: 'H', symbol: 'H', name: 'Hydrogen', x: 2.45, y: 2.97, z: 0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h9', element: 'H', symbol: 'H', name: 'Hydrogen', x: 2.45, y: 2.97, z: -0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h10', element: 'H', symbol: 'H', name: 'Hydrogen', x: 4.01, y: 2.50, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 'c1', atom2Id: 'n1', order: 1, length: 1.38 },
      { id: 'b2', atom1Id: 'n1', atom2Id: 'c2', order: 1, length: 1.42 },
      { id: 'b3', atom1Id: 'c2', atom2Id: 'n2', order: 1, length: 1.39 },
      { id: 'b4', atom1Id: 'n2', atom2Id: 'c3', order: 1, length: 1.37 },
      { id: 'b5', atom1Id: 'c3', atom2Id: 'c4', order: 1.5, length: 1.39 },
      { id: 'b6', atom1Id: 'c4', atom2Id: 'c1', order: 1, length: 1.44 },
      { id: 'b7', atom1Id: 'c1', atom2Id: 'o1', order: 2, length: 1.22 },
      { id: 'b8', atom1Id: 'c2', atom2Id: 'o2', order: 2, length: 1.22 },
      { id: 'b9', atom1Id: 'c3', atom2Id: 'n3', order: 1, length: 1.38 },
      { id: 'b10', atom1Id: 'n3', atom2Id: 'c5', order: 1.5, length: 1.34 },
      { id: 'b11', atom1Id: 'c5', atom2Id: 'n4', order: 1.5, length: 1.32 },
      { id: 'b12', atom1Id: 'n4', atom2Id: 'c4', order: 1, length: 1.38 },
      { id: 'b13', atom1Id: 'n1', atom2Id: 'c6', order: 1, length: 1.47 },
      { id: 'b14', atom1Id: 'n2', atom2Id: 'c7', order: 1, length: 1.47 },
      { id: 'b15', atom1Id: 'n4', atom2Id: 'c8', order: 1, length: 1.47 },
      { id: 'b16', atom1Id: 'c5', atom2Id: 'h1', order: 1, length: 1.08 },
      { id: 'b17', atom1Id: 'c6', atom2Id: 'h2', order: 1, length: 1.09 },
      { id: 'b18', atom1Id: 'c6', atom2Id: 'h3', order: 1, length: 1.09 },
      { id: 'b19', atom1Id: 'c6', atom2Id: 'h4', order: 1, length: 1.09 },
      { id: 'b20', atom1Id: 'c7', atom2Id: 'h5', order: 1, length: 1.09 },
      { id: 'b21', atom1Id: 'c7', atom2Id: 'h6', order: 1, length: 1.09 },
      { id: 'b22', atom1Id: 'c7', atom2Id: 'h7', order: 1, length: 1.09 },
      { id: 'b23', atom1Id: 'c8', atom2Id: 'h8', order: 1, length: 1.09 },
      { id: 'b24', atom1Id: 'c8', atom2Id: 'h9', order: 1, length: 1.09 },
      { id: 'b25', atom1Id: 'c8', atom2Id: 'h10', order: 1, length: 1.09 },
    ],
    vibrationalModes: [
      {
        name: 'Carbonyl C=O Symmetric Stretch',
        wavenumber: 1700,
        description: 'Strong IR absorption band corresponding to dual amide carbonyl vibrations.',
        atomVectors: { o1: [0, 0.4, 0], o2: [-0.35, -0.2, 0], c1: [0, -0.2, 0], c2: [0.2, 0.1, 0] }
      },
      {
        name: 'Purine Ring In-Plane Breathing',
        wavenumber: 1330,
        description: 'Symmetric expansion and contraction of the fused heterocyclic ring system.',
        atomVectors: { c1: [0, 0.2, 0], n1: [-0.2, 0.1, 0], c2: [-0.2, -0.1, 0], n2: [0, -0.2, 0], c3: [0.2, -0.1, 0], c4: [0.2, 0.1, 0] }
      }
    ]
  },
  {
    id: 'water',
    name: 'Water',
    formula: 'H₂O',
    iupacName: 'Oxidane',
    category: 'Inorganic',
    description: 'Essential polar solvent supporting all known biological life, exhibiting unique hydrogen bonding networks and anomalous density behavior.',
    molWeight: 18.015,
    density: '1.00 g/cm³',
    meltingPoint: '0.00 °C',
    boilingPoint: '100.00 °C',
    solubility: 'Miscible in all proportions',
    dipoleMoment: 1.85,
    tpsa: 9.23,
    hBondDonors: 2,
    hBondAcceptors: 1,
    rotatableBonds: 0,
    vseprGeometry: 'Bent / Angular (104.5° bond angle)',
    hybridizationSummary: 'sp³ hybridization with 2 bonding pairs and 2 lone pairs',
    biologicalRole: 'Universal biological medium for enzymatic reactions, cellular hydration, macromolecular folding.',
    industrialUses: 'Thermal coolant, industrial solvent, steam power generation, pharmaceutical sterile solvent.',
    smiles: 'O',
    atoms: [
      { id: 'o1', element: 'O', symbol: 'O', name: 'Oxygen', x: 0.0, y: 0.0, z: 0.117, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3', charge: -0.834 },
      { id: 'h1', element: 'H', symbol: 'H', name: 'Hydrogen 1', x: 0.0, y: 0.757, z: -0.469, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20, charge: +0.417 },
      { id: 'h2', element: 'H', symbol: 'H', name: 'Hydrogen 2', x: 0.0, y: -0.757, z: -0.469, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20, charge: +0.417 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 'o1', atom2Id: 'h1', order: 1, length: 0.96 },
      { id: 'b2', atom1Id: 'o1', atom2Id: 'h2', order: 1, length: 0.96 },
    ],
    vibrationalModes: [
      {
        name: 'Symmetric O-H Stretch (ν₁)',
        wavenumber: 3657,
        description: 'Both hydrogen atoms move simultaneously in and out along the bond axes.',
        atomVectors: { o1: [0, 0, 0.15], h1: [0, 0.45, -0.3], h2: [0, -0.45, -0.3] }
      },
      {
        name: 'H-O-H Bending / Scissoring (ν₂)',
        wavenumber: 1595,
        description: 'Angle modulation oscillating between narrower and wider H-O-H configurations.',
        atomVectors: { o1: [0, 0, -0.2], h1: [0, -0.5, 0], h2: [0, 0.5, 0] }
      },
      {
        name: 'Asymmetric O-H Stretch (ν₃)',
        wavenumber: 3756,
        description: 'One hydrogen stretches away while the other moves closer to oxygen.',
        atomVectors: { o1: [0, -0.15, 0], h1: [0, 0.5, -0.3], h2: [0, 0.5, 0.3] }
      }
    ]
  },
  {
    id: 'aspirin',
    name: 'Aspirin',
    formula: 'C₉H₈O₄',
    iupacName: '2-Acetyloxybenzoic acid',
    category: 'Pharmaceutical',
    description: 'Archetypal nonsteroidal anti-inflammatory drug (NSAID) that irreversibly acetylates cyclooxygenase (COX-1 & COX-2) enzymes.',
    molWeight: 180.16,
    density: '1.40 g/cm³',
    meltingPoint: '135 °C',
    boilingPoint: '140 °C (decomposes)',
    solubility: '3 mg/mL in water (20 °C)',
    dipoleMoment: 2.45,
    tpsa: 63.60,
    hBondDonors: 1,
    hBondAcceptors: 4,
    rotatableBonds: 3,
    vseprGeometry: 'Planar aromatic benzene ring with ester and carboxylic branches',
    hybridizationSummary: 'Aromatic core sp², carbonyls sp², acetyl methyl sp³',
    biologicalRole: 'Irreversible inhibition of prostaglandin and thromboxane A2 biosynthesis via active site serine acetylation.',
    industrialUses: 'Analgesic, antipyretic, antiplatelet cardiovascular prophylaxis agent.',
    smiles: 'CC(=O)OC1=CC=CC=C1C(=O)O',
    atoms: [
      // Benzene ring
      { id: 'c1', element: 'C', symbol: 'C', name: 'C1 (Carboxyl base)', x: 0.0, y: 1.39, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c2', element: 'C', symbol: 'C', name: 'C2 (Ester base)', x: 1.20, y: 0.69, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c3', element: 'C', symbol: 'C', name: 'C3', x: 1.20, y: -0.69, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c4', element: 'C', symbol: 'C', name: 'C4', x: 0.0, y: -1.39, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c5', element: 'C', symbol: 'C', name: 'C5', x: -1.20, y: -0.69, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c6', element: 'C', symbol: 'C', name: 'C6', x: -1.20, y: 0.69, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      
      // Carboxylic acid group on C1
      { id: 'c7', element: 'C', symbol: 'C', name: 'Carbon (Carboxyl)', x: 0.0, y: 2.89, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'o1', element: 'O', symbol: 'O', name: 'Oxygen (C=O Carboxyl)', x: -1.04, y: 3.51, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp2' },
      { id: 'o2', element: 'O', symbol: 'O', name: 'Oxygen (-OH Carboxyl)', x: 1.18, y: 3.56, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'h1', element: 'H', symbol: 'H', name: 'Hydrogen (Carboxyl)', x: 1.05, y: 4.52, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      
      // Acetoxy ester group on C2
      { id: 'o3', element: 'O', symbol: 'O', name: 'Oxygen (Ester bridge)', x: 2.41, y: 1.34, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'c8', element: 'C', symbol: 'C', name: 'Carbon (Acetyl C=O)', x: 3.55, y: 0.62, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'o4', element: 'O', symbol: 'O', name: 'Oxygen (Acetyl C=O)', x: 3.55, y: -0.60, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp2' },
      { id: 'c9', element: 'C', symbol: 'C', name: 'Carbon (Methyl)', x: 4.82, y: 1.45, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      
      // Ring hydrogens & methyl hydrogens
      { id: 'h2', element: 'H', symbol: 'H', name: 'Hydrogen (C3)', x: 2.14, y: -1.23, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h3', element: 'H', symbol: 'H', name: 'Hydrogen (C4)', x: 0.0, y: -2.48, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h4', element: 'H', symbol: 'H', name: 'Hydrogen (C5)', x: -2.14, y: -1.23, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h5', element: 'H', symbol: 'H', name: 'Hydrogen (C6)', x: -2.14, y: 1.23, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h6', element: 'H', symbol: 'H', name: 'Hydrogen (Methyl)', x: 5.67, y: 0.77, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h7', element: 'H', symbol: 'H', name: 'Hydrogen (Methyl)', x: 4.84, y: 2.08, z: 0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h8', element: 'H', symbol: 'H', name: 'Hydrogen (Methyl)', x: 4.84, y: 2.08, z: -0.89, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 'c1', atom2Id: 'c2', order: 1.5, length: 1.40 },
      { id: 'b2', atom1Id: 'c2', atom2Id: 'c3', order: 1.5, length: 1.39 },
      { id: 'b3', atom1Id: 'c3', atom2Id: 'c4', order: 1.5, length: 1.39 },
      { id: 'b4', atom1Id: 'c4', atom2Id: 'c5', order: 1.5, length: 1.39 },
      { id: 'b5', atom1Id: 'c5', atom2Id: 'c6', order: 1.5, length: 1.39 },
      { id: 'b6', atom1Id: 'c6', atom2Id: 'c1', order: 1.5, length: 1.39 },
      { id: 'b7', atom1Id: 'c1', atom2Id: 'c7', order: 1, length: 1.50 },
      { id: 'b8', atom1Id: 'c7', atom2Id: 'o1', order: 2, length: 1.23 },
      { id: 'b9', atom1Id: 'c7', atom2Id: 'o2', order: 1, length: 1.36 },
      { id: 'b10', atom1Id: 'o2', atom2Id: 'h1', order: 1, length: 0.97 },
      { id: 'b11', atom1Id: 'c2', atom2Id: 'o3', order: 1, length: 1.38 },
      { id: 'b12', atom1Id: 'o3', atom2Id: 'c8', order: 1, length: 1.36 },
      { id: 'b13', atom1Id: 'c8', atom2Id: 'o4', order: 2, length: 1.21 },
      { id: 'b14', atom1Id: 'c8', atom2Id: 'c9', order: 1, length: 1.51 },
      { id: 'b15', atom1Id: 'c3', atom2Id: 'h2', order: 1, length: 1.08 },
      { id: 'b16', atom1Id: 'c4', atom2Id: 'h3', order: 1, length: 1.08 },
      { id: 'b17', atom1Id: 'c5', atom2Id: 'h4', order: 1, length: 1.08 },
      { id: 'b18', atom1Id: 'c6', atom2Id: 'h5', order: 1, length: 1.08 },
      { id: 'b19', atom1Id: 'c9', atom2Id: 'h6', order: 1, length: 1.09 },
      { id: 'b20', atom1Id: 'c9', atom2Id: 'h7', order: 1, length: 1.09 },
      { id: 'b21', atom1Id: 'c9', atom2Id: 'h8', order: 1, length: 1.09 },
    ]
  },
  {
    id: 'glucose',
    name: 'D-Glucose (Chair Conformation)',
    formula: 'C₆H₁₂O₆',
    iupacName: '(2R,3S,4R,5R)-2,3,4,5,6-Pentahydroxyhexanal',
    category: 'Biomolecule',
    description: 'Primary monosaccharide energy source for cellular respiration in living organisms, adopting a stable 4C1 chair conformation.',
    molWeight: 180.16,
    density: '1.54 g/cm³',
    meltingPoint: '146 °C',
    boilingPoint: '527 °C',
    solubility: '909 g/L in water (25 °C)',
    dipoleMoment: 3.12,
    tpsa: 110.38,
    hBondDonors: 5,
    hBondAcceptors: 6,
    rotatableBonds: 1,
    vseprGeometry: 'Pyranose six-membered non-planar chair ring',
    hybridizationSummary: 'All carbon and oxygen atoms in sp³ tetrahedral hybridization',
    biologicalRole: 'Glycolysis substrate, ATP cellular generation precursor, glycogen and cellulose polymerization monomer.',
    industrialUses: 'Food industry sweetening agent, pharmaceutical IV solution, bio-ethanol fermentation feed.',
    smiles: 'OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O',
    atoms: [
      // Chair ring carbons and oxygen
      { id: 'o5', element: 'O', symbol: 'O', name: 'Ring Oxygen', x: 0.0, y: 1.45, z: 0.20, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'c1', element: 'C', symbol: 'C', name: 'C1 (Anomeric)', x: 1.22, y: 0.75, z: -0.15, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c2', element: 'C', symbol: 'C', name: 'C2', x: 1.25, y: -0.73, z: 0.25, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c3', element: 'C', symbol: 'C', name: 'C3', x: 0.0, y: -1.48, z: -0.22, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c4', element: 'C', symbol: 'C', name: 'C4', x: -1.25, y: -0.73, z: 0.25, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c5', element: 'C', symbol: 'C', name: 'C5', x: -1.22, y: 0.75, z: -0.15, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      
      // C6 Hydroxymethyl
      { id: 'c6', element: 'C', symbol: 'C', name: 'C6', x: -2.48, y: 1.52, z: 0.28, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'o6', element: 'O', symbol: 'O', name: 'O6 Hydroxyl', x: -3.65, y: 0.81, z: -0.05, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      
      // Hydroxyl groups on ring (O1, O2, O3, O4)
      { id: 'o1', element: 'O', symbol: 'O', name: 'O1 Hydroxyl', x: 2.36, y: 1.45, z: 0.28, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'o2', element: 'O', symbol: 'O', name: 'O2 Hydroxyl', x: 2.38, y: -1.38, z: -0.28, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'o3', element: 'O', symbol: 'O', name: 'O3 Hydroxyl', x: 0.0, y: -2.82, z: 0.28, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'o4', element: 'O', symbol: 'O', name: 'O4 Hydroxyl', x: -2.38, y: -1.38, z: -0.28, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },

      // Key Hydrogens
      { id: 'h1', element: 'H', symbol: 'H', name: 'H (C1)', x: 1.25, y: 0.81, z: -1.24, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h2', element: 'H', symbol: 'H', name: 'H (C2)', x: 1.28, y: -0.79, z: 1.34, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h3', element: 'H', symbol: 'H', name: 'H (C3)', x: 0.0, y: -1.45, z: -1.31, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h4', element: 'H', symbol: 'H', name: 'H (C4)', x: -1.28, y: -0.79, z: 1.34, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h5', element: 'H', symbol: 'H', name: 'H (C5)', x: -1.25, y: 0.81, z: -1.24, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 'o5', atom2Id: 'c1', order: 1, length: 1.43 },
      { id: 'b2', atom1Id: 'c1', atom2Id: 'c2', order: 1, length: 1.52 },
      { id: 'b3', atom1Id: 'c2', atom2Id: 'c3', order: 1, length: 1.52 },
      { id: 'b4', atom1Id: 'c3', atom2Id: 'c4', order: 1, length: 1.52 },
      { id: 'b5', atom1Id: 'c4', atom2Id: 'c5', order: 1, length: 1.52 },
      { id: 'b6', atom1Id: 'c5', atom2Id: 'o5', order: 1, length: 1.43 },
      { id: 'b7', atom1Id: 'c5', atom2Id: 'c6', order: 1, length: 1.52 },
      { id: 'b8', atom1Id: 'c6', atom2Id: 'o6', order: 1, length: 1.42 },
      { id: 'b9', atom1Id: 'c1', atom2Id: 'o1', order: 1, length: 1.42 },
      { id: 'b10', atom1Id: 'c2', atom2Id: 'o2', order: 1, length: 1.42 },
      { id: 'b11', atom1Id: 'c3', atom2Id: 'o3', order: 1, length: 1.42 },
      { id: 'b12', atom1Id: 'c4', atom2Id: 'o4', order: 1, length: 1.42 },
      { id: 'b13', atom1Id: 'c1', atom2Id: 'h1', order: 1, length: 1.09 },
      { id: 'b14', atom1Id: 'c2', atom2Id: 'h2', order: 1, length: 1.09 },
      { id: 'b15', atom1Id: 'c3', atom2Id: 'h3', order: 1, length: 1.09 },
      { id: 'b16', atom1Id: 'c4', atom2Id: 'h4', order: 1, length: 1.09 },
      { id: 'b17', atom1Id: 'c5', atom2Id: 'h5', order: 1, length: 1.09 },
    ]
  },
  {
    id: 'benzene',
    name: 'Benzene (Aromatic Ring)',
    formula: 'C₆H₆',
    iupacName: '1,3,5-Cyclohexatriene (Benzene)',
    category: 'Organic',
    description: 'Fundamental aromatic hydrocarbon consisting of a planar ring with delocalized pi-electron density complying with Hückel 4n+2 rule.',
    molWeight: 78.11,
    density: '0.876 g/cm³',
    meltingPoint: '5.5 °C',
    boilingPoint: '80.1 °C',
    solubility: '1.79 g/L in water (25 °C)',
    dipoleMoment: 0.00,
    tpsa: 0.00,
    hBondDonors: 0,
    hBondAcceptors: 0,
    rotatableBonds: 0,
    vseprGeometry: 'Planar Hexagonal (D6h symmetry, 120° bond angles)',
    hybridizationSummary: 'sp² hybridization with perpendicular p-orbitals forming continuous π-electron cloud',
    biologicalRole: 'Precursor in biosynthesized aromatic amino acids (phenylalanine, tyrosine, tryptophan).',
    industrialUses: 'Petrochemical building block for polystyrene, synthetic fibers, nylon, and detergents.',
    smiles: 'c1ccccc1',
    atoms: [
      { id: 'c1', element: 'C', symbol: 'C', name: 'Carbon 1', x: 0.0, y: 1.396, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c2', element: 'C', symbol: 'C', name: 'Carbon 2', x: 1.209, y: 0.698, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c3', element: 'C', symbol: 'C', name: 'Carbon 3', x: 1.209, y: -0.698, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c4', element: 'C', symbol: 'C', name: 'Carbon 4', x: 0.0, y: -1.396, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c5', element: 'C', symbol: 'C', name: 'Carbon 5', x: -1.209, y: -0.698, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c6', element: 'C', symbol: 'C', name: 'Carbon 6', x: -1.209, y: 0.698, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      
      { id: 'h1', element: 'H', symbol: 'H', name: 'Hydrogen 1', x: 0.0, y: 2.48, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h2', element: 'H', symbol: 'H', name: 'Hydrogen 2', x: 2.148, y: 1.24, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h3', element: 'H', symbol: 'H', name: 'Hydrogen 3', x: 2.148, y: -1.24, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h4', element: 'H', symbol: 'H', name: 'Hydrogen 4', x: 0.0, y: -2.48, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h5', element: 'H', symbol: 'H', name: 'Hydrogen 5', x: -2.148, y: -1.24, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h6', element: 'H', symbol: 'H', name: 'Hydrogen 6', x: -2.148, y: 1.24, z: 0.0, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 'c1', atom2Id: 'c2', order: 1.5, length: 1.396 },
      { id: 'b2', atom1Id: 'c2', atom2Id: 'c3', order: 1.5, length: 1.396 },
      { id: 'b3', atom1Id: 'c3', atom2Id: 'c4', order: 1.5, length: 1.396 },
      { id: 'b4', atom1Id: 'c4', atom2Id: 'c5', order: 1.5, length: 1.396 },
      { id: 'b5', atom1Id: 'c5', atom2Id: 'c6', order: 1.5, length: 1.396 },
      { id: 'b6', atom1Id: 'c6', atom2Id: 'c1', order: 1.5, length: 1.396 },
      { id: 'b7', atom1Id: 'c1', atom2Id: 'h1', order: 1, length: 1.08 },
      { id: 'b8', atom1Id: 'c2', atom2Id: 'h2', order: 1, length: 1.08 },
      { id: 'b9', atom1Id: 'c3', atom2Id: 'h3', order: 1, length: 1.08 },
      { id: 'b10', atom1Id: 'c4', atom2Id: 'h4', order: 1, length: 1.08 },
      { id: 'b11', atom1Id: 'c5', atom2Id: 'h5', order: 1, length: 1.08 },
      { id: 'b12', atom1Id: 'c6', atom2Id: 'h6', order: 1, length: 1.08 },
    ],
    vibrationalModes: [
      {
        name: 'Aromatic Ring Breathing (ν₁)',
        wavenumber: 992,
        description: 'Totally symmetric radial expansion/contraction of all 6 carbon atoms.',
        atomVectors: { c1: [0, 0.3, 0], c2: [0.26, 0.15, 0], c3: [0.26, -0.15, 0], c4: [0, -0.3, 0], c5: [-0.26, -0.15, 0], c6: [-0.26, 0.15, 0] }
      },
      {
        name: 'Out-of-Plane C-H Wag (ν₄)',
        wavenumber: 673,
        description: 'Collective motion of all hydrogen atoms perpendicular to the molecular plane.',
        atomVectors: { h1: [0, 0, 0.4], h2: [0, 0, -0.4], h3: [0, 0, 0.4], h4: [0, 0, -0.4], h5: [0, 0, 0.4], h6: [0, 0, -0.4] }
      }
    ]
  },
  {
    id: 'fullerene',
    name: 'Buckminsterfullerene (Buckyball C₆₀)',
    formula: 'C₆₀',
    iupacName: '(C60-Ih)[5,6]fullerene',
    category: 'Nanomaterial',
    description: 'Spherical cage molecule of 60 carbon atoms organized in 20 hexagons and 12 pentagons, resembling a soccer ball structure.',
    molWeight: 720.64,
    density: '1.65 g/cm³',
    meltingPoint: '> 280 °C (sublimes)',
    boilingPoint: 'Sublimes',
    solubility: 'Insoluble in water, soluble in toluene & o-dichlorobenzene',
    dipoleMoment: 0.00,
    tpsa: 0.00,
    hBondDonors: 0,
    hBondAcceptors: 0,
    rotatableBonds: 0,
    vseprGeometry: 'Truncated Icosahedron (Ih symmetry)',
    hybridizationSummary: 'Pyramidalized sp² hybridized carbon atoms',
    biologicalRole: 'Investigated for targeted drug delivery, radical scavenging, and antiviral HIV protease cage binding.',
    industrialUses: 'Organic photovoltaics (OPV electron acceptors like PCBM), nanotechnology lubricants, superconductors.',
    smiles: 'c12c3c4c5c1c6c7c8c2c9c1c3c2c3c4c4c%10c5c6c5c6c7c7c8c9c8c1c2c1c2c3c4c3c%10c5c4c6c7c5c8c1c1c2c3c4c51',
    atoms: generateFullereneAtoms(),
    bonds: generateFullereneBonds(),
  },
  {
    id: 'dopamine',
    name: 'Dopamine',
    formula: 'C₈H₁₁NO₂',
    iupacName: '4-(2-Aminoethyl)benzene-1,2-diol',
    category: 'Biomolecule',
    description: 'Monoamine neurotransmitter key to reward processing, motor control, motivation, executive functioning, and prolactin regulation.',
    molWeight: 153.18,
    density: '1.26 g/cm³',
    meltingPoint: '128 °C',
    boilingPoint: '337 °C',
    solubility: 'Soluble in water',
    dipoleMoment: 2.87,
    tpsa: 66.48,
    hBondDonors: 3,
    hBondAcceptors: 3,
    rotatableBonds: 2,
    vseprGeometry: 'Catechol ring with flexible ethylamine side chain',
    hybridizationSummary: 'Aromatic core sp², aliphatic chain and amine sp³',
    biologicalRole: 'D1-D5 G-protein coupled receptor agonist, Parkinson disease deficiency key marker.',
    industrialUses: 'Emergency inotrope/vasopressor medicine, precursor in neurochemical synthesis.',
    smiles: 'NCCC1=CC=C(O)C(O)=C1',
    atoms: [
      { id: 'c1', element: 'C', symbol: 'C', name: 'C1', x: 0.0, y: 1.4, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c2', element: 'C', symbol: 'C', name: 'C2', x: 1.21, y: 0.7, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c3', element: 'C', symbol: 'C', name: 'C3 (OH)', x: 1.21, y: -0.7, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c4', element: 'C', symbol: 'C', name: 'C4 (OH)', x: 0.0, y: -1.4, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c5', element: 'C', symbol: 'C', name: 'C5', x: -1.21, y: -0.7, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      { id: 'c6', element: 'C', symbol: 'C', name: 'C6', x: -1.21, y: 0.7, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp2' },
      
      { id: 'o1', element: 'O', symbol: 'O', name: 'O (3-OH)', x: 2.38, y: -1.39, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      { id: 'o2', element: 'O', symbol: 'O', name: 'O (4-OH)', x: 0.0, y: -2.76, z: 0.0, atomicNumber: 8, atomicMass: 15.999, electronegativity: 3.44, valence: 2, color: '#FF0D0D', radius: 0.73, vdwRadius: 1.52, hybridization: 'sp3' },
      
      { id: 'c7', element: 'C', symbol: 'C', name: 'Cα (Ethyl)', x: 0.0, y: 2.92, z: 0.0, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'c8', element: 'C', symbol: 'C', name: 'Cβ (Ethyl)', x: -1.33, y: 3.65, z: 0.28, atomicNumber: 6, atomicMass: 12.011, electronegativity: 2.55, valence: 4, color: '#333333', radius: 0.77, vdwRadius: 1.70, hybridization: 'sp3' },
      { id: 'n1', element: 'N', symbol: 'N', name: 'Amine Nitrogen', x: -1.32, y: 5.08, z: -0.05, atomicNumber: 7, atomicMass: 14.007, electronegativity: 3.04, valence: 3, color: '#3050F8', radius: 0.75, vdwRadius: 1.55, hybridization: 'sp3' },
      
      { id: 'h1', element: 'H', symbol: 'H', name: 'H (Amine 1)', x: -0.46, y: 5.52, z: 0.24, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
      { id: 'h2', element: 'H', symbol: 'H', name: 'H (Amine 2)', x: -2.13, y: 5.54, z: 0.33, atomicNumber: 1, atomicMass: 1.008, electronegativity: 2.20, valence: 1, color: '#F5F5F5', radius: 0.37, vdwRadius: 1.20 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 'c1', atom2Id: 'c2', order: 1.5, length: 1.39 },
      { id: 'b2', atom1Id: 'c2', atom2Id: 'c3', order: 1.5, length: 1.39 },
      { id: 'b3', atom1Id: 'c3', atom2Id: 'c4', order: 1.5, length: 1.39 },
      { id: 'b4', atom1Id: 'c4', atom2Id: 'c5', order: 1.5, length: 1.39 },
      { id: 'b5', atom1Id: 'c5', atom2Id: 'c6', order: 1.5, length: 1.39 },
      { id: 'b6', atom1Id: 'c6', atom2Id: 'c1', order: 1.5, length: 1.39 },
      { id: 'b7', atom1Id: 'c3', atom2Id: 'o1', order: 1, length: 1.36 },
      { id: 'b8', atom1Id: 'c4', atom2Id: 'o2', order: 1, length: 1.36 },
      { id: 'b9', atom1Id: 'c1', atom2Id: 'c7', order: 1, length: 1.51 },
      { id: 'b10', atom1Id: 'c7', atom2Id: 'c8', order: 1, length: 1.53 },
      { id: 'b11', atom1Id: 'c8', atom2Id: 'n1', order: 1, length: 1.47 },
      { id: 'b12', atom1Id: 'n1', atom2Id: 'h1', order: 1, length: 1.01 },
      { id: 'b13', atom1Id: 'n1', atom2Id: 'h2', order: 1, length: 1.01 },
    ]
  },
  {
    id: 'sf6',
    name: 'Sulfur Hexafluoride',
    formula: 'SF₆',
    iupacName: 'Hexafluoro-λ⁶-sulfane',
    category: 'Inorganic',
    description: 'Extremely stable inorganic gas with octahedral hypervalent geometry, renowned as an ultra-effective electrical insulator in high-voltage switchgear.',
    molWeight: 146.06,
    density: '6.17 g/L (gas)',
    meltingPoint: '-50.8 °C (sublimes)',
    boilingPoint: '-63.8 °C',
    solubility: 'Slightly soluble in water',
    dipoleMoment: 0.00,
    tpsa: 0.00,
    hBondDonors: 0,
    hBondAcceptors: 6,
    rotatableBonds: 0,
    vseprGeometry: 'Octahedral (Oh symmetry, 90° and 180° bond angles)',
    hybridizationSummary: 'sp³d² hypervalent expanded octet center on Sulfur',
    biologicalRole: 'Inert tracer gas used in ophthalmology for retinal detachment repair and ultrasound contrast.',
    industrialUses: 'High-voltage gas-insulated circuit breakers (GIS), magnesium casting cover gas, semiconductor etching.',
    smiles: 'FS(F)(F)(F)(F)F',
    atoms: [
      { id: 's1', element: 'S', symbol: 'S', name: 'Sulfur (Central)', x: 0.0, y: 0.0, z: 0.0, atomicNumber: 16, atomicMass: 32.06, electronegativity: 2.58, valence: 6, color: '#FFFF30', radius: 1.02, vdwRadius: 1.80, hybridization: 'sp3d2' },
      { id: 'f1', element: 'F', symbol: 'F', name: 'Fluorine (+X)', x: 1.56, y: 0.0, z: 0.0, atomicNumber: 9, atomicMass: 18.998, electronegativity: 3.98, valence: 1, color: '#90E050', radius: 0.71, vdwRadius: 1.47 },
      { id: 'f2', element: 'F', symbol: 'F', name: 'Fluorine (-X)', x: -1.56, y: 0.0, z: 0.0, atomicNumber: 9, atomicMass: 18.998, electronegativity: 3.98, valence: 1, color: '#90E050', radius: 0.71, vdwRadius: 1.47 },
      { id: 'f3', element: 'F', symbol: 'F', name: 'Fluorine (+Y)', x: 0.0, y: 1.56, z: 0.0, atomicNumber: 9, atomicMass: 18.998, electronegativity: 3.98, valence: 1, color: '#90E050', radius: 0.71, vdwRadius: 1.47 },
      { id: 'f4', element: 'F', symbol: 'F', name: 'Fluorine (-Y)', x: 0.0, y: -1.56, z: 0.0, atomicNumber: 9, atomicMass: 18.998, electronegativity: 3.98, valence: 1, color: '#90E050', radius: 0.71, vdwRadius: 1.47 },
      { id: 'f5', element: 'F', symbol: 'F', name: 'Fluorine (+Z)', x: 0.0, y: 0.0, z: 1.56, atomicNumber: 9, atomicMass: 18.998, electronegativity: 3.98, valence: 1, color: '#90E050', radius: 0.71, vdwRadius: 1.47 },
      { id: 'f6', element: 'F', symbol: 'F', name: 'Fluorine (-Z)', x: 0.0, y: 0.0, z: -1.56, atomicNumber: 9, atomicMass: 18.998, electronegativity: 3.98, valence: 1, color: '#90E050', radius: 0.71, vdwRadius: 1.47 },
    ],
    bonds: [
      { id: 'b1', atom1Id: 's1', atom2Id: 'f1', order: 1, length: 1.56 },
      { id: 'b2', atom1Id: 's1', atom2Id: 'f2', order: 1, length: 1.56 },
      { id: 'b3', atom1Id: 's1', atom2Id: 'f3', order: 1, length: 1.56 },
      { id: 'b4', atom1Id: 's1', atom2Id: 'f4', order: 1, length: 1.56 },
      { id: 'b5', atom1Id: 's1', atom2Id: 'f5', order: 1, length: 1.56 },
      { id: 'b6', atom1Id: 's1', atom2Id: 'f6', order: 1, length: 1.56 },
    ],
    vibrationalModes: [
      {
        name: 'Octahedral Breathing (A1g)',
        wavenumber: 775,
        description: 'All 6 S-F bonds expand and contract simultaneously maintaining perfect Oh symmetry.',
        atomVectors: { f1: [0.3, 0, 0], f2: [-0.3, 0, 0], f3: [0, 0.3, 0], f4: [0, -0.3, 0], f5: [0, 0, 0.3], f6: [0, 0, -0.3] }
      }
    ]
  },
  {
    id: 'diamond',
    name: 'Diamond Crystal Lattice Unit',
    formula: 'C₂₆ (Lattice)',
    iupacName: 'Carbon (Diamond Allotrope)',
    category: 'Crystal Lattice',
    description: 'Face-centered cubic covalent network where each carbon is tetrahedrally bonded to 4 neighbors, producing extreme hardness and thermal conductivity.',
    molWeight: 312.28,
    density: '3.51 g/cm³',
    meltingPoint: '4027 °C',
    boilingPoint: '4830 °C',
    solubility: 'Insoluble in all solvents',
    dipoleMoment: 0.00,
    tpsa: 0.00,
    hBondDonors: 0,
    hBondAcceptors: 0,
    rotatableBonds: 0,
    vseprGeometry: 'Giant Covalent Tetrahedral Network (Fd3m)',
    hybridizationSummary: 'Pure sp³ tetrahedral carbon network (1.54 Å C-C bond lengths, 109.5° angles)',
    biologicalRole: 'Biocompatible inert material used in surgical blades and nanodiamond drug carriers.',
    industrialUses: 'Abrasives, high-precision laser optics, semiconductor heat sinks, jewelry gemstones.',
    atoms: generateDiamondAtoms(),
    bonds: generateDiamondBonds(),
  }
];

// Helper to generate coordinates for C60 Buckyball
function generateFullereneAtoms(): MoleculeData['atoms'] {
  const phi = (1 + Math.sqrt(5)) / 2; // Golden ratio ~ 1.618
  const scale = 1.95; // Radius ~ 3.5 Å
  const rawCoords: [number, number, number][] = [];

  // Truncated icosahedron vertices generator
  // Cyclic permutations of (0, ±1, ±3phi)
  const signs = [1, -1];
  for (const s1 of signs) {
    for (const s2 of signs) {
      rawCoords.push([0, s1 * 1, s2 * 3 * phi]);
      rawCoords.push([s2 * 3 * phi, 0, s1 * 1]);
      rawCoords.push([s1 * 1, s2 * 3 * phi, 0]);

      // Permutations of (±2, ±(1+2phi), ±phi)
      rawCoords.push([s1 * 2, s2 * (1 + 2 * phi), 0 * phi + (s1 * s2 > 0 ? phi : -phi)]);
      rawCoords.push([0 * phi + (s1 * s2 > 0 ? phi : -phi), s1 * 2, s2 * (1 + 2 * phi)]);
      rawCoords.push([s2 * (1 + 2 * phi), 0 * phi + (s1 * s2 > 0 ? phi : -phi), s1 * 2]);

      // Permutations of (±1, ±(2+phi), ±2phi)
      rawCoords.push([s1 * 1, s2 * (2 + phi), (s1 * s2 > 0 ? 2 * phi : -2 * phi)]);
      rawCoords.push([(s1 * s2 > 0 ? 2 * phi : -2 * phi), s1 * 1, s2 * (2 + phi)]);
      rawCoords.push([s2 * (2 + phi), (s1 * s2 > 0 ? 2 * phi : -2 * phi), s1 * 1]);
    }
  }

  // Deduplicate and normalize to 60 vertices
  const uniqueCoords: [number, number, number][] = [];
  for (const c of rawCoords) {
    const len = Math.sqrt(c[0] * c[0] + c[1] * c[1] + c[2] * c[2]);
    const norm: [number, number, number] = [(c[0] / len) * 3.55, (c[1] / len) * 3.55, (c[2] / len) * 3.55];
    const exists = uniqueCoords.some((u) => {
      const d = Math.hypot(u[0] - norm[0], u[1] - norm[1], u[2] - norm[2]);
      return d < 0.2;
    });
    if (!exists && uniqueCoords.length < 60) {
      uniqueCoords.push(norm);
    }
  }

  return uniqueCoords.map((c, i) => ({
    id: `c60_${i + 1}`,
    element: 'C',
    symbol: 'C',
    name: `Carbon ${i + 1}`,
    x: c[0],
    y: c[1],
    z: c[2],
    atomicNumber: 6,
    atomicMass: 12.011,
    electronegativity: 2.55,
    valence: 4,
    color: '#333333',
    radius: 0.77,
    vdwRadius: 1.70,
    hybridization: 'sp2',
  }));
}

function generateFullereneBonds(): MoleculeData['bonds'] {
  const atoms = generateFullereneAtoms();
  const bonds: MoleculeData['bonds'] = [];
  let bondIdx = 1;

  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const d = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y, atoms[i].z - atoms[j].z);
      if (d > 1.25 && d < 1.6) {
        bonds.push({
          id: `b_c60_${bondIdx++}`,
          atom1Id: atoms[i].id,
          atom2Id: atoms[j].id,
          order: 1.5,
          length: Math.round(d * 100) / 100,
        });
      }
    }
  }
  return bonds;
}

function generateDiamondAtoms(): MoleculeData['atoms'] {
  const a = 1.78; // unit cell spacing step
  const raw: [number, number, number][] = [
    [0, 0, 0],
    [a, a, 0],
    [a, 0, a],
    [0, a, a],
    [-a, -a, 0],
    [-a, 0, -a],
    [0, -a, -a],
    [a/2, a/2, a/2],
    [-a/2, -a/2, -a/2],
    [a + a/2, a/2, a/2],
    [a/2, a + a/2, a/2],
    [a/2, a/2, a + a/2],
    [-a/2, -a - a/2, -a/2],
    [-a - a/2, -a/2, -a/2],
    [-a/2, -a/2, -a - a/2],
    [a, -a, 0],
    [-a, a, 0],
    [a, 0, -a],
    [-a, 0, a],
    [0, a, -a],
    [0, -a, a],
  ];

  return raw.map((c, i) => ({
    id: `dia_${i + 1}`,
    element: 'C',
    symbol: 'C',
    name: `Diamond C${i + 1}`,
    x: c[0],
    y: c[1],
    z: c[2],
    atomicNumber: 6,
    atomicMass: 12.011,
    electronegativity: 2.55,
    valence: 4,
    color: '#38BDF8', // Gemstone diamond cyan tint
    radius: 0.77,
    vdwRadius: 1.70,
    hybridization: 'sp3',
  }));
}

function generateDiamondBonds(): MoleculeData['bonds'] {
  const atoms = generateDiamondAtoms();
  const bonds: MoleculeData['bonds'] = [];
  let bondIdx = 1;

  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const d = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y, atoms[i].z - atoms[j].z);
      if (d > 1.3 && d < 1.75) {
        bonds.push({
          id: `b_dia_${bondIdx++}`,
          atom1Id: atoms[i].id,
          atom2Id: atoms[j].id,
          order: 1,
          length: 1.54,
        });
      }
    }
  }
  return bonds;
}

export const MOLECULES_DATABASE: MoleculeData[] = MOLECULES;
