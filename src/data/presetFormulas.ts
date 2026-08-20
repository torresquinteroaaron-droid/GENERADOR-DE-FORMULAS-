import { FormulaTableRow } from '../types';
import { parseChemicalFormula } from '../utils/formulaParser';
import { autoFormatChemicalFormula } from '../utils/formulaFormatter';

export interface PresetPack {
  id: string;
  nameEs: string;
  nameEn: string;
  category: string;
  formulas: {
    formula: string;
    nameEs: string;
    nameEn: string;
    category: FormulaTableRow['category'];
    state: FormulaTableRow['state'];
    notesEs?: string;
    notesEn?: string;
  }[];
}

export const PRESET_PACKS: PresetPack[] = [
  {
    id: 'fundamentals',
    nameEs: 'Moléculas Fundamentales',
    nameEn: 'Fundamental Molecules',
    category: 'Fundamentales',
    formulas: [
      { formula: 'H2O', nameEs: 'Agua', nameEn: 'Water', category: 'Inorganic', state: 'l', notesEs: 'Solvente universal polar' },
      { formula: 'CO2', nameEs: 'Dióxido de carbono', nameEn: 'Carbon Dioxide', category: 'Gas', state: 'g', notesEs: 'Gas de efecto invernadero lineal' },
      { formula: 'CH4', nameEs: 'Metano', nameEn: 'Methane', category: 'Organic', state: 'g', notesEs: 'Hidrocarburo tetraédrico sp³' },
      { formula: 'NH3', nameEs: 'Amoníaco', nameEn: 'Ammonia', category: 'Base', state: 'g', notesEs: 'Piramidal trigonal con par libre' },
      { formula: 'O2', nameEs: 'Oxígeno molecular', nameEn: 'Molecular Oxygen', category: 'Gas', state: 'g', notesEs: 'Gas diatómico paramagnético' },
      { formula: 'N2', nameEs: 'Nitrógeno molecular', nameEn: 'Molecular Nitrogen', category: 'Gas', state: 'g', notesEs: 'Enlace triple covalente fuerte' },
    ],
  },
  {
    id: 'acids_bases',
    nameEs: 'Ácidos y Bases',
    nameEn: 'Acids & Bases',
    category: 'Ácidos & Bases',
    formulas: [
      { formula: 'HCl', nameEs: 'Ácido clorhídrico', nameEn: 'Hydrochloric Acid', category: 'Acid', state: 'aq', notesEs: 'Ácido fuerte monoprótico' },
      { formula: 'H2SO4', nameEs: 'Ácido sulfúrico', nameEn: 'Sulfuric Acid', category: 'Acid', state: 'l', notesEs: 'Ácido fuerte diprótico industrial' },
      { formula: 'HNO3', nameEs: 'Ácido nítrico', nameEn: 'Nitric Acid', category: 'Acid', state: 'l', notesEs: 'Agente oxidante fuerte planar' },
      { formula: 'H3PO4', nameEs: 'Ácido fosfórico', nameEn: 'Phosphoric Acid', category: 'Acid', state: 's', notesEs: 'Ácido triprótico en ADN/ATP' },
      { formula: 'NaOH', nameEs: 'Hidróxido de sodio', nameEn: 'Sodium Hydroxide', category: 'Base', state: 's', notesEs: 'Sosa cáustica fuerte' },
      { formula: 'Ca(OH)2', nameEs: 'Hidróxido de calcio', nameEn: 'Calcium Hydroxide', category: 'Base', state: 's', notesEs: 'Cal apagada' },
      { formula: 'CH3COOH', nameEs: 'Ácido acético', nameEn: 'Acetic Acid', category: 'Acid', state: 'l', notesEs: 'Ácido débil en vinagre' },
    ],
  },
  {
    id: 'organics',
    nameEs: 'Hidrocarburos y Orgánicos',
    nameEn: 'Hydrocarbons & Organics',
    category: 'Orgánicos',
    formulas: [
      { formula: 'C2H5OH', nameEs: 'Etanol', nameEn: 'Ethanol', category: 'Organic', state: 'l', notesEs: 'Alcohol etílico biocombustible' },
      { formula: 'CH3COCH3', nameEs: 'Acetona', nameEn: 'Acetone', category: 'Organic', state: 'l', notesEs: 'Solvente cetónico polar' },
      { formula: 'C6H6', nameEs: 'Benceno', nameEn: 'Benzene', category: 'Organic', state: 'l', notesEs: 'Anillo aromático resonante' },
      { formula: 'C2H4', nameEs: 'Etileno', nameEn: 'Ethylene', category: 'Organic', state: 'g', notesEs: 'Alqueno planar hormonal vegetal' },
      { formula: 'C2H2', nameEs: 'Acetileno', nameEn: 'Acetylene', category: 'Organic', state: 'g', notesEs: 'Alquino lineal con enlace triple' },
      { formula: 'CH3OH', nameEs: 'Metanol', nameEn: 'Methanol', category: 'Organic', state: 'l', notesEs: 'Alcohol de madera' },
    ],
  },
  {
    id: 'salts_minerals',
    nameEs: 'Sales y Minerales',
    nameEn: 'Salts & Minerals',
    category: 'Sales',
    formulas: [
      { formula: 'NaCl', nameEs: 'Cloruro de sodio', nameEn: 'Sodium Chloride', category: 'Salt', state: 's', notesEs: 'Sal común de mesa' },
      { formula: 'CaCO3', nameEs: 'Carbonato de calcio', nameEn: 'Calcium Carbonate', category: 'Salt', state: 's', notesEs: 'Caliza, mármol y conchas' },
      { formula: 'NaHCO3', nameEs: 'Bicarbonato de sodio', nameEn: 'Sodium Bicarbonate', category: 'Salt', state: 's', notesEs: 'Antiácido y leudante' },
      { formula: 'CuSO4·5H2O', nameEs: 'Sulfato de cobre(II) pentahidratado', nameEn: 'Copper(II) Sulfate Pentahydrate', category: 'Salt', state: 's', notesEs: 'Cristales azules hidratados' },
      { formula: 'KMnO4', nameEs: 'Permanganato de potasio', nameEn: 'Potassium Permanganate', category: 'Salt', state: 's', notesEs: 'Oxidante violeta intenso' },
      { formula: 'Fe2O3', nameEs: 'Óxido de hierro(III)', nameEn: 'Iron(III) Oxide', category: 'Inorganic', state: 's', notesEs: 'Hematita / Herrumbre' },
    ],
  },
  {
    id: 'biomolecules',
    nameEs: 'Biomoléculas y Azúcares',
    nameEn: 'Biomolecules & Sugars',
    category: 'Biomoléculas',
    formulas: [
      { formula: 'C6H12O6', nameEs: 'D-Glucosa', nameEn: 'D-Glucose', category: 'Biomolecule', state: 's', notesEs: 'Combustible celular primario' },
      { formula: 'C8H10N4O2', nameEs: 'Cafeína', nameEn: 'Caffeine', category: 'Biomolecule', state: 's', notesEs: 'Alcaloide psicoactivo estimulante' },
      { formula: 'C9H8O4', nameEs: 'Aspirina (Ácido acetilsalicílico)', nameEn: 'Aspirin', category: 'Biomolecule', state: 's', notesEs: 'Analgésico y antiinflamatorio' },
      { formula: 'C12H22O11', nameEs: 'Sacarosa', nameEn: 'Sucrose', category: 'Biomolecule', state: 's', notesEs: 'Azúcar común disacárido' },
      { formula: 'C3H7NO2', nameEs: 'Alanina', nameEn: 'Alanine', category: 'Biomolecule', state: 's', notesEs: 'Aminoácido esencial alifático' },
    ],
  },
  {
    id: 'complexes',
    nameEs: 'Complejos y Especies Iónicas',
    nameEn: 'Coordination & Ions',
    category: 'Complejos',
    formulas: [
      { formula: '[Cu(NH3)4]2+', nameEs: 'Ion tetraamincobre(II)', nameEn: 'Tetraamminecopper(II) ion', category: 'Coordination Complex', state: 'aq', notesEs: 'Complejo cuadrado planar azul profundo' },
      { formula: 'SF6', nameEs: 'Hexafluoruro de azufre', nameEn: 'Sulfur Hexafluoride', category: 'Inorganic', state: 'g', notesEs: 'Gas dieléctrico octaédrico sp³d²' },
      { formula: 'PCl5', nameEs: 'Pentacloruro de fósforo', nameEn: 'Phosphorus Pentachloride', category: 'Inorganic', state: 's', notesEs: 'Bipiramidal trigonal sp³d' },
      { formula: 'XeF4', nameEs: 'Tetrafluoruro de xenón', nameEn: 'Xenon Tetrafluoride', category: 'Inorganic', state: 's', notesEs: 'Gas noble cuadrado planar' },
    ],
  },
];

/**
 * Creates a fully validated and parsed FormulaTableRow from raw or formatted formula string
 */
export function createFormulaRow(
  formula: string,
  name?: string,
  category: FormulaTableRow['category'] = 'Inorganic',
  state: FormulaTableRow['state'] = 'l',
  notes?: string,
  id?: string
): FormulaTableRow {
  const formatted = autoFormatChemicalFormula(formula);
  const parsed = parseChemicalFormula(formula);

  const composition = parsed.isValid
    ? parsed.elements.map((e) => ({
        symbol: e.symbol,
        count: e.count,
        color: e.cpkColor || '#64748b',
      }))
    : [];

  return {
    id: id || `row_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    formula: formula.trim(),
    formattedFormula: formatted,
    name: name?.trim() || (parsed.isValid ? `${parsed.cleanFormula} (${parsed.predictedGeometry})` : 'Compuesto'),
    category,
    state,
    molarMass: parsed.molecularWeight || 0,
    totalAtoms: parsed.totalAtoms || 0,
    composition,
    vseprGeometry: parsed.predictedGeometry || 'N/A',
    notes: notes || '',
    isValid: parsed.isValid,
    validationError: parsed.errorMessage,
  };
}

export const INITIAL_TABLE_ROWS: FormulaTableRow[] = [
  createFormulaRow('H2O', 'Agua (Water)', 'Inorganic', 'l', 'Molécula dipolar con enlace de hidrógeno (104.5°)', 'row_init_1'),
  createFormulaRow('CO2', 'Dióxido de carbono (Carbon Dioxide)', 'Gas', 'g', 'Geometría lineal sp con enlaces dobles (180.0°)', 'row_init_2'),
  createFormulaRow('C2H5OH', 'Etanol (Ethanol)', 'Organic', 'l', 'Alcohol alifático combustible y desinfectante', 'row_init_3'),
  createFormulaRow('H2SO4', 'Ácido sulfúrico (Sulfuric Acid)', 'Acid', 'l', 'Ácido mineral diprótico fuerte industrial', 'row_init_4'),
  createFormulaRow('CH4', 'Metano (Methane)', 'Organic', 'g', 'Hidrocarburo tetraédrico perfecto sp³ (109.5°)', 'row_init_5'),
  createFormulaRow('NaCl', 'Cloruro de sodio (Sodium Chloride)', 'Salt', 's', 'Compuesto iónico reticular fundamental', 'row_init_6'),
  createFormulaRow('C6H12O6', 'D-Glucosa (D-Glucose)', 'Biomolecule', 's', 'Monosacárido hexosa fuente de energía', 'row_init_7'),
  createFormulaRow('NH3', 'Amoníaco (Ammonia)', 'Base', 'g', 'Base de Lewis piramidal trigonal (107.3°)', 'row_init_8'),
  createFormulaRow('[Cu(NH3)4]2+', 'Ion Tetraamincobre(II)', 'Coordination Complex', 'aq', 'Complejo de coordinación azul profundo', 'row_init_9'),
  createFormulaRow('CuSO4·5H2O', 'Sulfato de Cobre Pentahidratado', 'Salt', 's', 'Sal cristalina hidratada', 'row_init_10'),
];
