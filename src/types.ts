export interface Atom {
  id: string;
  element: string; // 'H', 'C', 'N', 'O', 'P', 'S', etc.
  symbol: string;
  name: string;
  x: number; // in Angstroms (Å)
  y: number;
  z: number;
  atomicNumber: number;
  atomicMass: number;
  electronegativity: number;
  valence: number;
  color: string;
  radius: number; // covalent radius in Å
  vdwRadius: number; // van der Waals radius in Å
  hybridization?: string; // 'sp3', 'sp2', 'sp', 'none'
  charge?: number; // partial charge
  description?: string;
}

export interface Bond {
  id: string;
  atom1Id: string;
  atom2Id: string;
  order: 1 | 2 | 3 | 1.5; // 1=single, 2=double, 3=triple, 1.5=aromatic
  length?: number; // in Å
}

export interface VibrationalMode {
  name: string;
  wavenumber: number; // cm^-1
  description: string;
  atomVectors: { [atomId: string]: [number, number, number] };
}

export interface MoleculeData {
  id: string;
  name: string;
  formula: string;
  iupacName: string;
  category: 'Organic' | 'Biomolecule' | 'Inorganic' | 'Nanomaterial' | 'Pharmaceutical' | 'Crystal Lattice';
  description: string;
  molWeight: number; // g/mol
  density?: string; // g/cm³
  meltingPoint?: string;
  boilingPoint?: string;
  solubility?: string;
  dipoleMoment?: number; // Debye (D)
  tpsa?: number; // Topological Polar Surface Area (Å²)
  hBondDonors: number;
  hBondAcceptors: number;
  rotatableBonds: number;
  vseprGeometry: string;
  hybridizationSummary: string;
  biologicalRole: string;
  industrialUses: string;
  atoms: Atom[];
  bonds: Bond[];
  smiles?: string;
  vibrationalModes?: VibrationalMode[];
}

export type RepresentationMode = 'ballAndStick' | 'spaceFill' | 'wireframe' | 'surface' | 'tubes';
export type ColorScheme = 'cpk' | 'polarity' | 'hybridization' | 'elementalRainbow' | 'temperature';

export interface ViewerSettings {
  representation: RepresentationMode;
  colorScheme: ColorScheme;
  showBonds: boolean;
  showLabels: boolean;
  showBondLengths: boolean;
  showElectronCloud: boolean;
  autoRotate: boolean;
  rotateSpeed: number;
  vibrationActive: boolean;
  vibrationModeIndex: number;
  vibrationFrequency: number;
  vibrationAmplitude: number;
  clippingPlane: boolean;
  clippingDistance: number;
  ambientLight: number;
  atomScale: number;
  bondScale: number;
  theme: 'dark' | 'light' | 'midnight' | 'academic';
  enableShadows: boolean;
}

export type MeasurementMode = 'none' | 'distance' | 'angle' | 'dihedral';

export interface MeasurementResult {
  mode: MeasurementMode;
  atomIds: string[];
  atomSymbols: string[];
  value: number; // Å for distance, degrees for angle
  unit: string;
  formatted: string;
}

export interface CollabUser {
  id: string;
  name: string;
  color: string;
  isPresenter: boolean;
  pointerPos?: { x: number; y: number; z: number } | null;
  hoveredAtomId?: string | null;
}

export interface CollabMessage {
  id: string;
  userId: string;
  userName: string;
  userColor: string;
  text: string;
  timestamp: number;
}

export interface CollabState {
  roomId: string;
  isConnected: boolean;
  currentUser: CollabUser;
  users: CollabUser[];
  syncCamera: boolean;
  messages: CollabMessage[];
}

export interface Annotation {
  id: string;
  atomId: string;
  text: string;
  author: string;
  color: string;
  createdAt: number;
}

export interface FormulaCompositionItem {
  symbol: string;
  count: number;
  color: string;
}

export interface FormulaTableRow {
  id: string;
  formula: string; // Raw input (e.g. "H2SO4" or "H₂SO₄")
  formattedFormula: string; // Formatted chemical notation (e.g. "H₂SO₄", "Ca(OH)₂")
  name: string; // Common or IUPAC name
  category: 'Inorganic' | 'Organic' | 'Acid' | 'Base' | 'Salt' | 'Biomolecule' | 'Coordination Complex' | 'Gas' | 'Other';
  state: 's' | 'l' | 'g' | 'aq'; // Physical state: solid, liquid, gas, aqueous
  molarMass: number; // Molar mass in g/mol
  totalAtoms: number;
  composition: FormulaCompositionItem[];
  vseprGeometry: string;
  notes?: string;
  isFavorite?: boolean;
  sourceMoleculeId?: string;
  isValid: boolean;
  validationError?: string;
}

export type TableDockMode = 'bottom_dock' | 'side_dock' | 'modal' | 'collapsed';


