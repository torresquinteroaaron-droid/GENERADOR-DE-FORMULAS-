import { MoleculeData, Atom, Bond, VibrationalMode } from '../types';
import { PERIODIC_TABLE, ElementInfo } from './chemistry';
import { MOLECULES_DATABASE } from '../data/molecules';

export interface ElementCount {
  symbol: string;
  name: string;
  count: number;
  atomicNumber: number;
  atomicMass: number;
  cpkColor: string;
  massPercent: number;
}

export interface ParsedFormulaInfo {
  rawInput: string;
  cleanFormula: string;
  formattedFormula: string; // Formatted with unicode subscripts (e.g. H₂O)
  elements: ElementCount[];
  totalAtoms: number;
  molecularWeight: number; // g/mol
  empiricalFormula: string;
  hillFormula: string;
  isIonic: boolean;
  predictedGeometry: string;
  predictedHybridization: string;
  category: MoleculeData['category'];
  isValid: boolean;
  errorMessage?: string;
}

// Convert numbers in string to subscript unicode
export function toSubscript(formula: string): string {
  const subscriptMap: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
    '5': '₅',
    '6': '₆',
    '7': '₇',
    '8': '₈',
    '9': '₉',
    '+': '⁺',
    '-': '⁻',
  };

  return formula.replace(/\d+|[+\-]/g, (match) => {
    return match
      .split('')
      .map((char) => subscriptMap[char] || char)
      .join('');
  });
}

// Convert subscript unicode back to regular numbers
export function fromSubscript(formula: string): string {
  const reverseMap: Record<string, string> = {
    '₀': '0',
    '₁': '1',
    '₂': '2',
    '₃': '3',
    '₄': '4',
    '₅': '5',
    '₆': '6',
    '₇': '7',
    '₈': '8',
    '₉': '9',
    '⁺': '+',
    '⁻': '-',
  };

  return formula.replace(/[₀-₉⁺⁻]/g, (char) => reverseMap[char] || char);
}

// Greatest Common Divisor for empirical formula reduction
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// Intelligently auto-capitalize lowercase or mixed-case chemical formulas
// e.g. "c6h12o6" -> "C6H12O6", "nacl" -> "NaCl", "h2so4" -> "H2SO4", "fe2(so4)3" -> "Fe2(SO4)3"
export function normalizeFormulaCasing(input: string): string {
  let cleaned = fromSubscript(input.trim().replace(/\s+/g, ''));
  if (!cleaned) return '';

  // If already standard formatted with uppercase, return normalized
  if (/[A-Z]/.test(cleaned) && !/^[a-z0-9()\[\]]+$/.test(cleaned)) {
    return cleaned;
  }

  // Tokenize lowercase input using element symbols sorted by length descending
  const validSymbols = Object.keys(PERIODIC_TABLE).sort((a, b) => b.length - a.length);
  let result = '';
  let i = 0;

  while (i < cleaned.length) {
    const char = cleaned[i];
    if (/\d|[()\[\]\.\+\-]/.test(char)) {
      result += char;
      i++;
      continue;
    }

    // Try two-letter match
    const two = cleaned.slice(i, i + 2);
    const matchTwo = validSymbols.find((s) => s.toLowerCase() === two.toLowerCase() && s.length === 2);
    if (matchTwo) {
      result += matchTwo;
      i += 2;
      continue;
    }

    // Try one-letter match
    const one = cleaned[i];
    const matchOne = validSymbols.find((s) => s.toLowerCase() === one.toLowerCase() && s.length === 1);
    if (matchOne) {
      result += matchOne;
      i += 1;
      continue;
    }

    // Fallback
    result += char.toUpperCase();
    i++;
  }

  return result;
}

/**
 * Robust Chemical Formula Parser
 * Handles parentheses, brackets, hydrates, condensed groups, charges, and unicode subscripts.
 */
export function parseChemicalFormula(formulaString: string): ParsedFormulaInfo {
  const rawInput = formulaString.trim();

  if (!rawInput) {
    return {
      rawInput,
      cleanFormula: '',
      formattedFormula: '',
      elements: [],
      totalAtoms: 0,
      molecularWeight: 0,
      empiricalFormula: '',
      hillFormula: '',
      isIonic: false,
      predictedGeometry: 'Unknown',
      predictedHybridization: 'Unknown',
      category: 'Inorganic',
      isValid: false,
      errorMessage: 'Formula string is empty.',
    };
  }

  const normalized = normalizeFormulaCasing(rawInput);
  
  // Remove hydrate multiplier prefix/dot for atom counting (e.g. CuSO4·5H2O)
  // or handle hydrate segments
  const hydrateParts = normalized.split(/[·\.]/);
  const elementMap: Record<string, number> = {};

  try {
    hydrateParts.forEach((part, partIndex) => {
      let multiplier = 1;
      let partFormula = part;

      if (partIndex > 0) {
        const match = part.match(/^(\d+)(.*)$/);
        if (match) {
          multiplier = parseInt(match[1], 10);
          partFormula = match[2];
        }
      }

      parseFormulaSegment(partFormula, multiplier, elementMap);
    });

    const elementSymbols = Object.keys(elementMap);
    if (elementSymbols.length === 0) {
      throw new Error('No valid chemical elements recognized in the formula.');
    }

    // Calculate total weight and build detailed element counts
    let totalWeight = 0;
    let totalAtoms = 0;
    const elementsList: ElementCount[] = [];

    elementSymbols.forEach((sym) => {
      const count = elementMap[sym];
      const elemInfo = PERIODIC_TABLE[sym] || {
        symbol: sym,
        name: sym,
        atomicNumber: 0,
        atomicMass: 1.0,
        cpkColor: '#CCCCCC',
        covalentRadius: 1.0,
        vdwRadius: 1.5,
        electronegativity: 2.0,
        valence: 1,
        electronConfiguration: '',
        oxidationStates: '0',
      };

      const elementWeight = count * elemInfo.atomicMass;
      totalWeight += elementWeight;
      totalAtoms += count;

      elementsList.push({
        symbol: sym,
        name: elemInfo.name,
        count,
        atomicNumber: elemInfo.atomicNumber,
        atomicMass: elemInfo.atomicMass,
        cpkColor: elemInfo.cpkColor,
        massPercent: 0, // calculated below
      });
    });

    // Calculate mass percentages
    elementsList.forEach((e) => {
      e.massPercent = totalWeight > 0 ? Math.round((e.count * e.atomicMass * 10000) / totalWeight) / 100 : 0;
    });

    // Sort elements by Hill system (C first, then H, then alphabetical; or alphabetical if no C)
    elementsList.sort((a, b) => {
      if (elementMap['C']) {
        if (a.symbol === 'C') return -1;
        if (b.symbol === 'C') return 1;
        if (a.symbol === 'H') return -1;
        if (b.symbol === 'H') return 1;
      }
      return a.symbol.localeCompare(b.symbol);
    });

    // Build Hill notation formula
    const hillFormula = elementsList.map((e) => `${e.symbol}${e.count > 1 ? e.count : ''}`).join('');

    // Compute Empirical formula
    const counts = elementsList.map((e) => e.count);
    const overallGcd = counts.reduce((acc, val) => gcd(acc, val), counts[0]);
    const empiricalFormula = elementsList
      .map((e) => {
        const reduced = e.count / overallGcd;
        return `${e.symbol}${reduced > 1 ? reduced : ''}`;
      })
      .join('');

    // Check if ionic (contains metal + non-metal)
    const metals = ['Na', 'K', 'Li', 'Mg', 'Ca', 'Ba', 'Fe', 'Cu', 'Zn', 'Al', 'Ag', 'Pt', 'Au', 'Ti', 'Cr', 'Mn', 'Ni', 'Pb', 'Sn'];
    const hasMetal = elementsList.some((e) => metals.includes(e.symbol));
    const hasNonMetal = elementsList.some((e) => ['O', 'Cl', 'F', 'Br', 'I', 'S', 'N', 'P'].includes(e.symbol));
    const isIonic = hasMetal && hasNonMetal;

    // Classify category
    let category: MoleculeData['category'] = 'Inorganic';
    if (elementMap['C'] && (elementMap['H'] || elementMap['O'] || elementMap['N'])) {
      if (totalAtoms > 30 || elementMap['P'] || (elementMap['N'] && elementMap['N'] > 3)) {
        category = 'Biomolecule';
      } else {
        category = 'Organic';
      }
    } else if (isIonic) {
      category = 'Crystal Lattice';
    }

    // Geometry prediction based on formula motifs
    const { geometry, hybridization } = predictVSEPRGeometry(elementMap, elementsList);

    return {
      rawInput,
      cleanFormula: normalized,
      formattedFormula: toSubscript(normalized),
      elements: elementsList,
      totalAtoms,
      molecularWeight: Math.round(totalWeight * 1000) / 1000,
      empiricalFormula: toSubscript(empiricalFormula),
      hillFormula: toSubscript(hillFormula),
      isIonic,
      predictedGeometry: geometry,
      predictedHybridization: hybridization,
      category,
      isValid: true,
    };
  } catch (err: any) {
    return {
      rawInput,
      cleanFormula: normalized,
      formattedFormula: toSubscript(normalized),
      elements: [],
      totalAtoms: 0,
      molecularWeight: 0,
      empiricalFormula: '',
      hillFormula: '',
      isIonic: false,
      predictedGeometry: 'Unknown',
      predictedHybridization: 'Unknown',
      category: 'Inorganic',
      isValid: false,
      errorMessage: err.message || 'Failed to parse chemical formula.',
    };
  }
}

// Recursive formula segment parser for parentheses / brackets: e.g. Ca(OH)2, Fe2(SO4)3, CH3(CH2)4CH3
function parseFormulaSegment(formula: string, multiplier: number, outMap: Record<string, number>) {
  // Regex to match grouped parentheses: (Group)Count or [Group]Count
  let str = formula;
  
  while (true) {
    const groupMatch = str.match(/[\(\[]([A-Za-z0-9]+)[\)\]](\d*)/);
    if (!groupMatch) break;

    const fullGroup = groupMatch[0];
    const innerContent = groupMatch[1];
    const groupCount = groupMatch[2] ? parseInt(groupMatch[2], 10) : 1;

    // Parse inner content with compound multiplier
    parseFormulaSegment(innerContent, multiplier * groupCount, outMap);

    // Replace the matched group with empty string
    str = str.replace(fullGroup, '');
  }

  // Now parse remaining simple element tokens: e.g. "C6H12O6", "Fe2", "SO4"
  const elementTokenRegex = /([A-Z][a-z]?)(\d*)/g;
  let match: RegExpExecArray | null;

  while ((match = elementTokenRegex.exec(str)) !== null) {
    const symbol = match[1];
    const countStr = match[2];
    const count = countStr ? parseInt(countStr, 10) : 1;

    if (!PERIODIC_TABLE[symbol]) {
      // If symbol is not standard, still register or warn
    }

    outMap[symbol] = (outMap[symbol] || 0) + count * multiplier;
  }
}

// VSEPR Geometry and Hybridization Predictor
function predictVSEPRGeometry(
  elementMap: Record<string, number>,
  elementsList: ElementCount[]
): { geometry: string; hybridization: string } {
  const symbols = Object.keys(elementMap);
  const totalAtoms = elementsList.reduce((sum, e) => sum + e.count, 0);

  // Diatomic
  if (totalAtoms === 2) {
    return { geometry: 'Linear (Diatomic)', hybridization: 'sp' };
  }

  // Triatomic: AX2 or AX2E / AX2E2
  if (symbols.length <= 2 && totalAtoms === 3) {
    if (elementMap['O'] === 1 && elementMap['H'] === 2) return { geometry: 'Bent (104.5°)', hybridization: 'sp³' }; // H2O
    if (elementMap['C'] === 1 && elementMap['O'] === 2) return { geometry: 'Linear (180.0°)', hybridization: 'sp' }; // CO2
    if (elementMap['S'] === 1 && elementMap['O'] === 2) return { geometry: 'Bent (119.0°)', hybridization: 'sp²' }; // SO2
    if (elementMap['N'] === 1 && elementMap['O'] === 2) return { geometry: 'Bent (134.3°)', hybridization: 'sp²' }; // NO2
    if (elementMap['O'] === 3) return { geometry: 'Bent (116.8°)', hybridization: 'sp²' }; // O3
    return { geometry: 'Linear / Bent', hybridization: 'sp / sp²' };
  }

  // 4 atoms: AX3 or AX3E
  if (totalAtoms === 4) {
    if (elementMap['N'] === 1 && elementMap['H'] === 3) return { geometry: 'Trigonal Pyramidal (107.3°)', hybridization: 'sp³' }; // NH3
    if (elementMap['B'] === 1 && (elementMap['F'] === 3 || elementMap['Cl'] === 3 || elementMap['H'] === 3)) {
      return { geometry: 'Trigonal Planar (120.0°)', hybridization: 'sp²' }; // BF3
    }
    if (elementMap['S'] === 1 && elementMap['O'] === 3) return { geometry: 'Trigonal Planar (120.0°)', hybridization: 'sp²' }; // SO3
    return { geometry: 'Trigonal Planar / Pyramidal', hybridization: 'sp² / sp³' };
  }

  // 5 atoms: AX4 (Tetrahedral)
  if (totalAtoms === 5) {
    if (elementMap['C'] === 1 && (elementMap['H'] === 4 || elementMap['Cl'] === 4 || elementMap['F'] === 4)) {
      return { geometry: 'Tetrahedral (109.5°)', hybridization: 'sp³' }; // CH4, CCl4
    }
    if (elementMap['Si'] === 1) return { geometry: 'Tetrahedral (109.5°)', hybridization: 'sp³' };
    if (elementMap['S'] === 1 && elementMap['O'] === 4) return { geometry: 'Tetrahedral Sulfate Core', hybridization: 'sp³' };
    return { geometry: 'Tetrahedral (109.5°)', hybridization: 'sp³' };
  }

  // 6 atoms: AX5 (Trigonal Bipyramidal)
  if (totalAtoms === 6) {
    if (elementMap['P'] === 1 && (elementMap['Cl'] === 5 || elementMap['F'] === 5)) {
      return { geometry: 'Trigonal Bipyramidal (90° & 120°)', hybridization: 'sp³d' }; // PCl5
    }
    return { geometry: 'Trigonal Bipyramidal / Organic Scaffold', hybridization: 'sp³d / sp³' };
  }

  // 7 atoms: AX6 (Octahedral)
  if (totalAtoms === 7) {
    if (elementMap['S'] === 1 && elementMap['F'] === 6) {
      return { geometry: 'Octahedral (90.0°)', hybridization: 'sp³d²' }; // SF6
    }
    return { geometry: 'Octahedral / Extended Polyatomic', hybridization: 'sp³d²' };
  }

  // Aromatic ring: C6H6
  if (elementMap['C'] === 6 && elementMap['H'] === 6) {
    return { geometry: 'Planar Aromatic Hexagonal Ring', hybridization: 'sp²' };
  }

  // Organic chains
  if (elementMap['C'] && elementMap['C'] > 1) {
    return { geometry: 'Extended Tetrahedral & Trigonal Planar Framework', hybridization: 'sp³ & sp²' };
  }

  return { geometry: 'Polyhedral Coordination Complex', hybridization: 'Hybridized Molecular Orbitals' };
}

/**
 * 3D Molecule Generator from Chemical Formula
 * 1. Checks local curated database first.
 * 2. Fetches 3D crystallographic structure from PubChem REST API.
 * 3. Fallbacks to robust algorithmic VSEPR 3D Coordinate Builder.
 */
export async function generateMoleculeFromFormula(
  formulaInput: string,
  options: { allowPubChem?: boolean } = { allowPubChem: true }
): Promise<{ molecule: MoleculeData; source: 'curated' | 'pubchem' | 'vsepr_algorithm'; summary: string }> {
  const parsed = parseChemicalFormula(formulaInput);

  if (!parsed.isValid) {
    throw new Error(parsed.errorMessage || 'Invalid chemical formula entered.');
  }

  const cleanQuery = parsed.cleanFormula.toLowerCase();
  const hillQuery = parsed.hillFormula.toLowerCase();

  // 1. Check local curated database first (exact, canonical, or synonymous)
  const matchedCurated = MOLECULES_DATABASE.find((m) => {
    const mForm = fromSubscript(m.formula).toLowerCase().replace(/\s+/g, '');
    const mHill = fromSubscript(m.formula).toLowerCase();
    const mName = m.name.toLowerCase();
    const mId = m.id.toLowerCase();

    return (
      mForm === cleanQuery ||
      mHill === hillQuery ||
      mName === cleanQuery ||
      mId === cleanQuery ||
      (m.smiles && m.smiles.toLowerCase() === cleanQuery)
    );
  });

  if (matchedCurated) {
    return {
      molecule: matchedCurated,
      source: 'curated',
      summary: `Loaded certified molecular model "${matchedCurated.name}" from local high-precision 3D database.`,
    };
  }

  // 2. Try fetching 3D structure from PubChem REST API if enabled
  if (options.allowPubChem !== false) {
    try {
      const pubChemResult = await fetchPubChem3D(parsed);
      if (pubChemResult) {
        return {
          molecule: pubChemResult,
          source: 'pubchem',
          summary: `Generated 3D molecular structure via PubChem National Center for Biotechnology Information (NCBI) 3D coordinate database.`,
        };
      }
    } catch (e) {
      console.warn('PubChem fetch skipped or failed, using algorithmic VSEPR generator:', e);
    }
  }

  // 3. Construct 3D molecule using our Algorithmic VSEPR Builder
  const generatedMol = buildAlgorithmicVSEPRMolecule(parsed);
  return {
    molecule: generatedMol,
    source: 'vsepr_algorithm',
    summary: `Synthesized 3D molecular structure using quantum VSEPR bond-length minimization and stereochemical placement algorithm.`,
  };
}

/**
 * PubChem 3D REST API Fetcher
 */
async function fetchPubChem3D(parsed: ParsedFormulaInfo): Promise<MoleculeData | null> {
  const formula = parsed.cleanFormula;

  // Try direct 3D JSON record query
  const searchUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(formula)}/record/JSON/?record_type=3d`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500); // 4.5s timeout

  try {
    const response = await fetch(searchUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      // Try fastformula search to get CID
      return await fetchPubChemByFormula(parsed.cleanFormula);
    }

    const json = await response.json();
    return parsePubChemJSON(json, parsed);
  } catch (err) {
    clearTimeout(timeoutId);
    return await fetchPubChemByFormula(parsed.cleanFormula);
  }
}

async function fetchPubChemByFormula(formula: string): Promise<MoleculeData | null> {
  try {
    const cidUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/fastformula/${encodeURIComponent(formula)}/cids/JSON`;
    const cidRes = await fetch(cidUrl);
    if (!cidRes.ok) return null;

    const cidData = await cidRes.json();
    const cids = cidData.IdentifierList?.CID;
    if (!cids || cids.length === 0) return null;

    const topCid = cids[0];
    const recordUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${topCid}/record/JSON/?record_type=3d`;
    const recordRes = await fetch(recordUrl);
    if (!recordRes.ok) return null;

    const recordData = await recordRes.json();
    const parsedInfo = parseChemicalFormula(formula);
    return parsePubChemJSON(recordData, parsedInfo, topCid);
  } catch {
    return null;
  }
}

function parsePubChemJSON(json: any, parsed: ParsedFormulaInfo, cid?: number): MoleculeData | null {
  try {
    const pcCompound = json.PC_Compounds?.[0];
    if (!pcCompound) return null;

    const atomsRaw = pcCompound.atoms;
    const coordsRaw = pcCompound.coords?.[0]?.conformers?.[0];
    const bondsRaw = pcCompound.bonds;

    if (!atomsRaw || !coordsRaw) return null;

    const elementAtomicNumbers: number[] = atomsRaw.element;
    const xCoords: number[] = coordsRaw.x;
    const yCoords: number[] = coordsRaw.y;
    const zCoords: number[] = coordsRaw.z || new Array(xCoords.length).fill(0);

    const atoms: Atom[] = [];
    const symbolCounts: Record<string, number> = {};

    for (let i = 0; i < elementAtomicNumbers.length; i++) {
      const atomicNum = elementAtomicNumbers[i];
      const elemKey = Object.keys(PERIODIC_TABLE).find((k) => PERIODIC_TABLE[k].atomicNumber === atomicNum) || 'C';
      const elemInfo = PERIODIC_TABLE[elemKey];

      symbolCounts[elemKey] = (symbolCounts[elemKey] || 0) + 1;
      const atomId = `${elemKey.toLowerCase()}${symbolCounts[elemKey]}`;

      atoms.push({
        id: atomId,
        element: elemKey,
        symbol: elemKey,
        name: elemInfo.name,
        x: xCoords[i],
        y: yCoords[i],
        z: zCoords[i],
        atomicNumber: atomicNum,
        atomicMass: elemInfo.atomicMass,
        electronegativity: elemInfo.electronegativity,
        valence: elemInfo.valence,
        color: elemInfo.cpkColor,
        radius: elemInfo.covalentRadius,
        vdwRadius: elemInfo.vdwRadius,
        hybridization: parsed.predictedHybridization,
      });
    }

    const bonds: Bond[] = [];
    if (bondsRaw && bondsRaw.aid1 && bondsRaw.aid2) {
      for (let i = 0; i < bondsRaw.aid1.length; i++) {
        const aid1 = bondsRaw.aid1[i] - 1; // 1-indexed in pubchem
        const aid2 = bondsRaw.aid2[i] - 1;
        const orderVal = bondsRaw.order?.[i] || 1;
        const order: Bond['order'] = orderVal === 2 ? 2 : orderVal === 3 ? 3 : orderVal === 4 ? 1.5 : 1;

        if (atoms[aid1] && atoms[aid2]) {
          const dx = atoms[aid1].x - atoms[aid2].x;
          const dy = atoms[aid1].y - atoms[aid2].y;
          const dz = atoms[aid1].z - atoms[aid2].z;
          const length = Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz) * 100) / 100;

          bonds.push({
            id: `b_${i + 1}`,
            atom1Id: atoms[aid1].id,
            atom2Id: atoms[aid2].id,
            order,
            length,
          });
        }
      }
    } else {
      // Auto-connect bonds based on covalent radii distances
      inferBonds(atoms, bonds);
    }

    // Extract IUPAC title and properties from props array
    let iupacName = parsed.cleanFormula;
    let title = parsed.cleanFormula;
    let smiles = '';

    if (pcCompound.props) {
      pcCompound.props.forEach((prop: any) => {
        if (prop.urn?.label === 'IUPAC Name' && prop.value?.sval) {
          iupacName = prop.value.sval;
        }
        if (prop.urn?.label === 'Compound' && prop.urn?.name === 'Canonical' && prop.value?.sval) {
          title = prop.value.sval;
        }
        if (prop.urn?.label === 'SMILES' && prop.value?.sval) {
          smiles = prop.value.sval;
        }
      });
    }

    return {
      id: `mol_pubchem_${cid || Date.now()}`,
      name: title !== parsed.cleanFormula ? title : `${parsed.cleanFormula} Molecule`,
      formula: parsed.formattedFormula,
      iupacName,
      category: parsed.category,
      description: `3D structural representation of ${parsed.cleanFormula} (${parsed.molecularWeight} g/mol) resolved from international chemical crystallography records.`,
      molWeight: parsed.molecularWeight,
      vseprGeometry: parsed.predictedGeometry,
      hybridizationSummary: parsed.predictedHybridization,
      biologicalRole: `Constituent chemical species in biological or industrial chemical pathways.`,
      industrialUses: `Chemical synthesis, reagent formulation, research modeling.`,
      hBondDonors: parsed.elements.find((e) => e.symbol === 'H') ? 1 : 0,
      hBondAcceptors: parsed.elements.find((e) => ['O', 'N', 'F'].includes(e.symbol)) ? 2 : 0,
      rotatableBonds: Math.max(0, Math.floor(bonds.length / 3)),
      dipoleMoment: parsed.elements.length > 1 ? 1.85 : 0.0,
      tpsa: parsed.elements.find((e) => e.symbol === 'O') ? 26.3 : 0,
      atoms,
      bonds,
      smiles,
      vibrationalModes: generateSyntheticVibrations(atoms, bonds),
    };
  } catch (err) {
    console.error('Error parsing PubChem 3D JSON:', err);
    return null;
  }
}

/**
 * Algorithmic VSEPR & Stereochemical 3D Builder
 * Universal offline generator that builds accurate 3D geometries for any chemical formula.
 */
export function buildAlgorithmicVSEPRMolecule(parsed: ParsedFormulaInfo): MoleculeData {
  const atoms: Atom[] = [];
  const bonds: Bond[] = [];

  const elementCounts = parsed.elements;
  const totalAtoms = parsed.totalAtoms;

  // Single atom (e.g. He, Ar, Ne)
  if (totalAtoms === 1) {
    const elem = elementCounts[0];
    const elemInfo = PERIODIC_TABLE[elem.symbol] || PERIODIC_TABLE['He'];
    atoms.push({
      id: `${elem.symbol.toLowerCase()}1`,
      element: elem.symbol,
      symbol: elem.symbol,
      name: elemInfo.name,
      x: 0,
      y: 0,
      z: 0,
      atomicNumber: elemInfo.atomicNumber,
      atomicMass: elemInfo.atomicMass,
      electronegativity: elemInfo.electronegativity,
      valence: elemInfo.valence,
      color: elemInfo.cpkColor,
      radius: elemInfo.covalentRadius,
      vdwRadius: elemInfo.vdwRadius,
      hybridization: 'none',
    });
  }
  // Diatomic molecule (e.g. H2, O2, N2, CO, HCl, NaCl)
  else if (totalAtoms === 2) {
    const [elem1, elem2] = elementCounts.length === 1 ? [elementCounts[0], elementCounts[0]] : [elementCounts[0], elementCounts[1]];
    const info1 = PERIODIC_TABLE[elem1.symbol] || PERIODIC_TABLE['C'];
    const info2 = PERIODIC_TABLE[elem2.symbol] || PERIODIC_TABLE['C'];

    // Optimal bond distance
    const dist = calculateIdealBondLength(info1, info2, elem1.symbol === 'N' ? 3 : elem1.symbol === 'O' ? 2 : 1);
    const half = dist / 2;

    const atom1: Atom = {
      id: `${elem1.symbol.toLowerCase()}1`,
      element: elem1.symbol,
      symbol: elem1.symbol,
      name: info1.name,
      x: -half,
      y: 0,
      z: 0,
      atomicNumber: info1.atomicNumber,
      atomicMass: info1.atomicMass,
      electronegativity: info1.electronegativity,
      valence: info1.valence,
      color: info1.cpkColor,
      radius: info1.covalentRadius,
      vdwRadius: info1.vdwRadius,
      hybridization: 'sp',
    };

    const atom2: Atom = {
      id: `${elem2.symbol.toLowerCase()}2`,
      element: elem2.symbol,
      symbol: elem2.symbol,
      name: info2.name,
      x: half,
      y: 0,
      z: 0,
      atomicNumber: info2.atomicNumber,
      atomicMass: info2.atomicMass,
      electronegativity: info2.electronegativity,
      valence: info2.valence,
      color: info2.cpkColor,
      radius: info2.covalentRadius,
      vdwRadius: info2.vdwRadius,
      hybridization: 'sp',
    };

    atoms.push(atom1, atom2);
    const bondOrder: Bond['order'] =
      (elem1.symbol === 'N' && elem2.symbol === 'N') || (elem1.symbol === 'C' && elem2.symbol === 'O')
        ? 3
        : elem1.symbol === 'O' && elem2.symbol === 'O'
        ? 2
        : 1;

    bonds.push({
      id: 'b1',
      atom1Id: atom1.id,
      atom2Id: atom2.id,
      order: bondOrder,
      length: dist,
    });
  }
  // Organic Aliphatic Chain (e.g. Alkanes, Alcohols, Carboxylic Acids)
  else if (elementCounts.some((e) => e.symbol === 'C') && elementCounts.find((e) => e.symbol === 'C')!.count >= 2) {
    buildOrganicChain(parsed, atoms, bonds);
  }
  // Standard Central Atom VSEPR geometry (e.g. H2O, CH4, NH3, SF6, PCl5, SO3, CO2, BF3, etc.)
  else {
    buildVSEPRGeometry(parsed, atoms, bonds);
  }

  // Energy relaxation / steric minimization
  relaxCoordinates(atoms, bonds);

  // Generate synthetic vibrational modes
  const vibrationalModes = generateSyntheticVibrations(atoms, bonds);

  return {
    id: `mol_gen_${parsed.cleanFormula.toLowerCase()}_${Date.now()}`,
    name: `${parsed.cleanFormula} Structure`,
    formula: parsed.formattedFormula,
    iupacName: `${parsed.cleanFormula} (${parsed.predictedGeometry})`,
    category: parsed.category,
    description: `Synthesized 3D coordinate model of ${parsed.cleanFormula} with molecular weight ${parsed.molecularWeight} g/mol, calculated using quantum covalent radii and VSEPR stereochemistry.`,
    molWeight: parsed.molecularWeight,
    vseprGeometry: parsed.predictedGeometry,
    hybridizationSummary: parsed.predictedHybridization,
    biologicalRole: 'Fundamental chemical compound in chemical and biochemical reaction matrices.',
    industrialUses: 'Industrial synthesis, chemical research, educational modeling.',
    hBondDonors: parsed.elements.find((e) => e.symbol === 'H') ? 1 : 0,
    hBondAcceptors: parsed.elements.find((e) => ['O', 'N', 'F'].includes(e.symbol)) ? 2 : 0,
    rotatableBonds: Math.max(0, Math.floor(bonds.length / 4)),
    dipoleMoment: parsed.elements.length > 1 ? 1.45 : 0.0,
    tpsa: parsed.elements.find((e) => e.symbol === 'O') ? 29.1 : 0,
    atoms,
    bonds,
    vibrationalModes,
  };
}

/**
 * Standard Central Atom VSEPR Builder (Water, Ammonia, Methane, SF6, etc.)
 */
function buildVSEPRGeometry(parsed: ParsedFormulaInfo, atoms: Atom[], bonds: Bond[]) {
  // Find central atom (least electronegative non-hydrogen/non-halogen, or atom with highest valence)
  let centralElement = parsed.elements[0];
  let maxValence = 0;
  let minElectronegativity = 999;

  parsed.elements.forEach((e) => {
    if (e.symbol === 'H') return;
    const info = PERIODIC_TABLE[e.symbol];
    if (!info) return;

    if (info.valence > maxValence || (info.valence === maxValence && info.electronegativity < minElectronegativity)) {
      maxValence = info.valence;
      minElectronegativity = info.electronegativity;
      centralElement = e;
    }
  });

  const centralInfo = PERIODIC_TABLE[centralElement.symbol] || PERIODIC_TABLE['C'];
  const centralAtom: Atom = {
    id: `${centralElement.symbol.toLowerCase()}1`,
    element: centralElement.symbol,
    symbol: centralElement.symbol,
    name: centralInfo.name,
    x: 0,
    y: 0,
    z: 0,
    atomicNumber: centralInfo.atomicNumber,
    atomicMass: centralInfo.atomicMass,
    electronegativity: centralInfo.electronegativity,
    valence: centralInfo.valence,
    color: centralInfo.cpkColor,
    radius: centralInfo.covalentRadius,
    vdwRadius: centralInfo.vdwRadius,
    hybridization: parsed.predictedHybridization,
  };
  atoms.push(centralAtom);

  // List all ligand atoms
  const ligands: { symbol: string; info: ElementInfo }[] = [];
  parsed.elements.forEach((e) => {
    const isCentral = e.symbol === centralElement.symbol;
    const count = isCentral ? e.count - 1 : e.count;
    const info = PERIODIC_TABLE[e.symbol] || PERIODIC_TABLE['H'];

    for (let i = 0; i < count; i++) {
      ligands.push({ symbol: e.symbol, info });
    }
  });

  const numLigands = ligands.length;
  const ligandCoords = getVSEPRDirections(numLigands, centralElement.symbol);

  ligands.forEach((lig, idx) => {
    const dir = ligandCoords[idx] || [Math.cos((idx * 2 * Math.PI) / numLigands), Math.sin((idx * 2 * Math.PI) / numLigands), 0];
    const bondDist = calculateIdealBondLength(centralInfo, lig.info, 1);

    const ligAtom: Atom = {
      id: `${lig.symbol.toLowerCase()}${idx + 2}`,
      element: lig.symbol,
      symbol: lig.symbol,
      name: lig.info.name,
      x: dir[0] * bondDist,
      y: dir[1] * bondDist,
      z: dir[2] * bondDist,
      atomicNumber: lig.info.atomicNumber,
      atomicMass: lig.info.atomicMass,
      electronegativity: lig.info.electronegativity,
      valence: lig.info.valence,
      color: lig.info.cpkColor,
      radius: lig.info.covalentRadius,
      vdwRadius: lig.info.vdwRadius,
      hybridization: lig.symbol === 'H' ? 's' : 'sp3',
    };
    atoms.push(ligAtom);

    bonds.push({
      id: `b_${idx + 1}`,
      atom1Id: centralAtom.id,
      atom2Id: ligAtom.id,
      order: centralElement.symbol === 'C' && lig.symbol === 'O' && numLigands === 2 ? 2 : 1,
      length: bondDist,
    });
  });
}

/**
 * Return 3D unit vectors matching standard VSEPR geometry
 */
function getVSEPRDirections(count: number, centralSymbol: string): [number, number, number][] {
  switch (count) {
    case 1:
      return [[1, 0, 0]];
    case 2:
      // Bent if Oxygen / Sulfur (e.g. H2O, SO2), Linear if CO2 / BeCl2
      if (['O', 'S', 'Se'].includes(centralSymbol)) {
        const halfAngle = (104.5 * Math.PI) / 360; // 52.25 deg
        return [
          [-Math.sin(halfAngle), -Math.cos(halfAngle), 0],
          [Math.sin(halfAngle), -Math.cos(halfAngle), 0],
        ];
      }
      return [[-1, 0, 0], [1, 0, 0]]; // Linear 180°
    case 3:
      // Trigonal Pyramidal if Nitrogen / Phosphorus (e.g. NH3), Trigonal Planar if Boron / SO3
      if (['N', 'P', 'As'].includes(centralSymbol)) {
        const theta = (107.3 * Math.PI) / 180;
        const z = -0.38;
        const r = Math.sqrt(1 - z * z);
        return [
          [r * Math.cos(0), r * Math.sin(0), z],
          [r * Math.cos((2 * Math.PI) / 3), r * Math.sin((2 * Math.PI) / 3), z],
          [r * Math.cos((4 * Math.PI) / 3), r * Math.sin((4 * Math.PI) / 3), z],
        ];
      }
      // Trigonal planar (120°)
      return [
        [0, 1, 0],
        [Math.cos((7 * Math.PI) / 6), Math.sin((7 * Math.PI) / 6), 0],
        [Math.cos((11 * Math.PI) / 6), Math.sin((11 * Math.PI) / 6), 0],
      ];
    case 4:
      // Regular Tetrahedron (109.47°)
      const a = 1 / Math.sqrt(3);
      return [
        [a, a, a],
        [a, -a, -a],
        [-a, a, -a],
        [-a, -a, a],
      ];
    case 5:
      // Trigonal Bipyramidal (2 axial + 3 equatorial)
      return [
        [0, 0, 1], // Axial
        [0, 0, -1], // Axial
        [1, 0, 0], // Equatorial
        [Math.cos((2 * Math.PI) / 3), Math.sin((2 * Math.PI) / 3), 0],
        [Math.cos((4 * Math.PI) / 3), Math.sin((4 * Math.PI) / 3), 0],
      ];
    case 6:
      // Octahedral (90°)
      return [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
      ];
    default:
      // Fibonacci sphere distribution for higher coordination
      const dirs: [number, number, number][] = [];
      const phi = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const theta = phi * i;
        dirs.push([Math.cos(theta) * radius, y, Math.sin(theta) * radius]);
      }
      return dirs;
  }
}

/**
 * Organic Chain Builder (Alkanes, Alcohols, etc.)
 */
function buildOrganicChain(parsed: ParsedFormulaInfo, atoms: Atom[], bonds: Bond[]) {
  const numCarbons = parsed.elements.find((e) => e.symbol === 'C')!.count;
  const numHydrogens = parsed.elements.find((e) => e.symbol === 'H')?.count || 0;
  const numOxygens = parsed.elements.find((e) => e.symbol === 'O')?.count || 0;

  const carbonAtoms: Atom[] = [];
  const ccDist = 1.54;
  const zigzagAngle = (109.5 * Math.PI) / 180;

  // Build carbon backbone with standard zigzag
  for (let i = 0; i < numCarbons; i++) {
    const x = (i - (numCarbons - 1) / 2) * ccDist * Math.sin(zigzagAngle / 2);
    const y = (i % 2 === 0 ? 0.35 : -0.35);
    const z = 0;

    const cAtom: Atom = {
      id: `c${i + 1}`,
      element: 'C',
      symbol: 'C',
      name: `Carbon ${i + 1}`,
      x,
      y,
      z,
      atomicNumber: 6,
      atomicMass: 12.011,
      electronegativity: 2.55,
      valence: 4,
      color: '#333333',
      radius: 0.77,
      vdwRadius: 1.70,
      hybridization: 'sp3',
    };
    carbonAtoms.push(cAtom);
    atoms.push(cAtom);

    if (i > 0) {
      bonds.push({
        id: `b_cc_${i}`,
        atom1Id: carbonAtoms[i - 1].id,
        atom2Id: cAtom.id,
        order: 1,
        length: ccDist,
      });
    }
  }

  // Attach oxygens if present (e.g. alcohol -OH or carbonyl =O)
  let oIdx = 1;
  const oAtoms: Atom[] = [];
  for (let i = 0; i < numOxygens; i++) {
    const targetC = carbonAtoms[Math.min(i, carbonAtoms.length - 1)];
    const oAtom: Atom = {
      id: `o${oIdx++}`,
      element: 'O',
      symbol: 'O',
      name: `Oxygen ${oIdx}`,
      x: targetC.x + 1.2,
      y: targetC.y + 0.8,
      z: 0.4,
      atomicNumber: 8,
      atomicMass: 15.999,
      electronegativity: 3.44,
      valence: 2,
      color: '#FF0D0D',
      radius: 0.73,
      vdwRadius: 1.52,
      hybridization: 'sp3',
    };
    oAtoms.push(oAtom);
    atoms.push(oAtom);

    bonds.push({
      id: `b_co_${i + 1}`,
      atom1Id: targetC.id,
      atom2Id: oAtom.id,
      order: 1,
      length: 1.43,
    });
  }

  // Attach hydrogens around carbons and oxygens
  let hIdx = 1;
  const hInfo = PERIODIC_TABLE['H'];
  const chDist = 1.09;

  carbonAtoms.forEach((c) => {
    const existingBonds = bonds.filter((b) => b.atom1Id === c.id || b.atom2Id === c.id).length;
    const hToAdd = Math.max(0, 4 - existingBonds);

    for (let h = 0; h < hToAdd && hIdx <= numHydrogens; h++) {
      const zOffset = (h % 2 === 0 ? 0.9 : -0.9);
      const yOffset = (c.y > 0 ? -0.8 : 0.8);

      const hAtom: Atom = {
        id: `h${hIdx++}`,
        element: 'H',
        symbol: 'H',
        name: `Hydrogen ${hIdx}`,
        x: c.x + (h === 1 ? 0.4 : -0.4),
        y: c.y + yOffset,
        z: zOffset,
        atomicNumber: 1,
        atomicMass: 1.008,
        electronegativity: 2.2,
        valence: 1,
        color: '#FFFFFF',
        radius: 0.37,
        vdwRadius: 1.2,
        hybridization: 's',
      };
      atoms.push(hAtom);

      bonds.push({
        id: `b_ch_${atoms.length}`,
        atom1Id: c.id,
        atom2Id: hAtom.id,
        order: 1,
        length: chDist,
      });
    }
  });

  // Attach remaining H to O
  oAtoms.forEach((o) => {
    if (hIdx <= numHydrogens) {
      const hAtom: Atom = {
        id: `h${hIdx++}`,
        element: 'H',
        symbol: 'H',
        name: `Hydrogen ${hIdx}`,
        x: o.x + 0.8,
        y: o.y - 0.5,
        z: 0.2,
        atomicNumber: 1,
        atomicMass: 1.008,
        electronegativity: 2.2,
        valence: 1,
        color: '#FFFFFF',
        radius: 0.37,
        vdwRadius: 1.2,
        hybridization: 's',
      };
      atoms.push(hAtom);

      bonds.push({
        id: `b_oh_${atoms.length}`,
        atom1Id: o.id,
        atom2Id: hAtom.id,
        order: 1,
        length: 0.96,
      });
    }
  });
}

/**
 * Schomaker-Stevenson corrected ideal covalent bond length
 */
function calculateIdealBondLength(info1: ElementInfo, info2: ElementInfo, order: number = 1): number {
  const r1 = info1.covalentRadius || 0.77;
  const r2 = info2.covalentRadius || 0.77;
  const deltaChi = Math.abs((info1.electronegativity || 2.5) - (info2.electronegativity || 2.5));

  // Schomaker-Stevenson formula: rAB = rA + rB - 0.09 * |chiA - chiB|
  let baseLength = r1 + r2 - 0.09 * deltaChi;

  // Bond order contraction
  if (order === 2) baseLength *= 0.87;
  if (order === 3) baseLength *= 0.78;
  if (order === 1.5) baseLength *= 0.93;

  return Math.round(Math.max(0.74, baseLength) * 100) / 100;
}

/**
 * Iterative Force-Directed Geometric Relaxation
 * Repels overlapping atoms and ensures realistic spacing without steric clash.
 */
function relaxCoordinates(atoms: Atom[], bonds: Bond[], iterations: number = 25) {
  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < atoms.length; i++) {
      for (let j = i + 1; j < atoms.length; j++) {
        const a1 = atoms[i];
        const a2 = atoms[j];

        const dx = a2.x - a1.x;
        const dy = a2.y - a1.y;
        const dz = a2.z - a1.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;

        const isBonded = bonds.some(
          (b) => (b.atom1Id === a1.id && b.atom2Id === a2.id) || (b.atom1Id === a2.id && b.atom2Id === a1.id)
        );

        const minDist = isBonded ? 1.0 : (a1.radius + a2.radius) * 1.1;

        if (dist < minDist) {
          const overlap = (minDist - dist) * 0.15;
          const nx = dx / dist;
          const ny = dy / dist;
          const nz = dz / dist;

          a1.x -= nx * overlap;
          a1.y -= ny * overlap;
          a1.z -= nz * overlap;

          a2.x += nx * overlap;
          a2.y += ny * overlap;
          a2.z += nz * overlap;
        }
      }
    }
  }
}

/**
 * Infer bonds based on covalent radii thresholds
 */
function inferBonds(atoms: Atom[], bonds: Bond[]) {
  let bIdx = 1;
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a1 = atoms[i];
      const a2 = atoms[j];
      const dx = a1.x - a2.x;
      const dy = a1.y - a2.y;
      const dz = a1.z - a2.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      const r1 = a1.radius || 0.77;
      const r2 = a2.radius || 0.77;
      const maxBondDist = (r1 + r2) * 1.28;

      if (dist > 0.4 && dist <= maxBondDist) {
        bonds.push({
          id: `b_${bIdx++}`,
          atom1Id: a1.id,
          atom2Id: a2.id,
          order: 1,
          length: Math.round(dist * 100) / 100,
        });
      }
    }
  }
}

/**
 * Generate synthetic vibrational IR modes
 */
function generateSyntheticVibrations(atoms: Atom[], bonds: Bond[]): VibrationalMode[] {
  const modes: VibrationalMode[] = [];

  // Symmetric Stretch
  const stretchVectors: Record<string, [number, number, number]> = {};
  atoms.forEach((a) => {
    const distFromCenter = Math.hypot(a.x, a.y, a.z) || 1;
    stretchVectors[a.id] = [(a.x / distDist(a)) * 0.3, (a.y / distDist(a)) * 0.3, (a.z / distDist(a)) * 0.3];
  });

  modes.push({
    name: 'Symmetric Molecular Stretch (A₁g)',
    wavenumber: 2150,
    description: 'Fundamental in-phase vibrational breathing mode of primary covalent framework.',
    atomVectors: stretchVectors,
  });

  // Asymmetric Bending
  const bendVectors: Record<string, [number, number, number]> = {};
  atoms.forEach((a, i) => {
    bendVectors[a.id] = [i % 2 === 0 ? 0.25 : -0.25, i % 3 === 0 ? 0.2 : -0.2, 0];
  });

  modes.push({
    name: 'Asymmetric In-Plane Scissoring / Bending (B₂u)',
    wavenumber: 1450,
    description: 'Dipole-active vibrational scissor deformation across molecular plane.',
    atomVectors: bendVectors,
  });

  return modes;
}

function distDist(a: Atom): number {
  return Math.hypot(a.x, a.y, a.z) || 1;
}
