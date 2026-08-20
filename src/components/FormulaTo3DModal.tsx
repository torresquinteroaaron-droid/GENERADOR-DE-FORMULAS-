import React, { useState, useEffect } from 'react';
import { MoleculeData } from '../types';
import { 
  parseChemicalFormula, 
  generateMoleculeFromFormula, 
  ParsedFormulaInfo,
  toSubscript 
} from '../utils/formulaParser';
import { useI18n } from '../i18n/I18nContext';
import { 
  FlaskConical, 
  Sparkles, 
  Atom as AtomIcon, 
  AlertCircle, 
  Compass, 
  Layers, 
  Scale, 
  X, 
  ChevronRight, 
  RefreshCw, 
  Globe 
} from 'lucide-react';

interface FormulaTo3DModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMoleculeGenerated: (molecule: MoleculeData, source: string) => void;
}

interface PresetFormula {
  formula: string;
  name: string;
  nameEs: string;
  category: string;
  descriptionEs: string;
  descriptionEn: string;
}

const PRESET_FORMULAS: PresetFormula[] = [
  // Everyday / Fundamentals
  { formula: 'H2O', name: 'Water', nameEs: 'Agua', category: 'Fundamentales', descriptionEs: 'Molécula dipolar con geometría angular (104.5°).', descriptionEn: 'Bent dipolar molecule with 104.5° bond angle.' },
  { formula: 'CO2', name: 'Carbon Dioxide', nameEs: 'Dióxido de carbono', category: 'Fundamentales', descriptionEs: 'Gas inorgánico lineal (180.0°) con enlaces dobles C=O.', descriptionEn: 'Linear gas with double C=O bonds (180.0°).' },
  { formula: 'CH4', name: 'Methane', nameEs: 'Metano', category: 'Fundamentales', descriptionEs: 'Hidrocarburo tetraédrico perfecto (109.5°, hibridación sp³).', descriptionEn: 'Perfect tetrahedral hydrocarbon (109.5°, sp³).' },
  { formula: 'NH3', name: 'Ammonia', nameEs: 'Amoníaco', category: 'Fundamentales', descriptionEs: 'Base piramidal trigonal con un par solitario (107.3°).', descriptionEn: 'Trigonal pyramidal base with lone pair (107.3°).' },
  { formula: 'NaCl', name: 'Sodium Chloride', nameEs: 'Cloruro de sodio', category: 'Fundamentales', descriptionEs: 'Compuesto iónico reticular fundamental.', descriptionEn: 'Fundamental ionic lattice compound.' },
  { formula: 'O2', name: 'Molecular Oxygen', nameEs: 'Oxígeno diatómico', category: 'Fundamentales', descriptionEs: 'Molécula diatómica esencial con enlace doble.', descriptionEn: 'Essential diatomic molecule with double bond.' },

  // Organics & Solvents
  { formula: 'C2H5OH', name: 'Ethanol', nameEs: 'Etanol', category: 'Orgánicos', descriptionEs: 'Alcohol alifático con enlace de hidrógeno.', descriptionEn: 'Aliphatic alcohol with hydrogen bonding.' },
  { formula: 'CH3COOH', name: 'Acetic Acid', nameEs: 'Ácido acético', category: 'Orgánicos', descriptionEs: 'Ácido carboxílico monocarboxílico del vinagre.', descriptionEn: 'Monocarboxylic acid present in vinegar.' },
  { formula: 'CH3COCH3', name: 'Acetone', nameEs: 'Acetona', category: 'Orgánicos', descriptionEs: 'Cetona polar planar con grupo carbonilo reactivo.', descriptionEn: 'Polar planar ketone with reactive carbonyl.' },
  { formula: 'C6H6', name: 'Benzene', nameEs: 'Benceno', category: 'Orgánicos', descriptionEs: 'Anillo aromático planar con electrones π deslocalizados.', descriptionEn: 'Planar aromatic ring with delocalized electrons.' },
  { formula: 'CH3OH', name: 'Methanol', nameEs: 'Metanol', category: 'Orgánicos', descriptionEs: 'Alcohol más simple con geometría tetraédrica.', descriptionEn: 'Simplest alcohol with tetrahedral geometry.' },

  // Inorganic Acids & Minerals
  { formula: 'H2SO4', name: 'Sulfuric Acid', nameEs: 'Ácido sulfúrico', category: 'Ácidos y Minerales', descriptionEs: 'Ácido diprótico fuerte con centro tetraédrico.', descriptionEn: 'Strong diprotic acid with tetrahedral sulfur.' },
  { formula: 'HNO3', name: 'Nitric Acid', nameEs: 'Ácido nítrico', category: 'Ácidos y Minerales', descriptionEs: 'Oxoácido planar fuerte con resonancia N-O.', descriptionEn: 'Strong planar oxoacid with resonance.' },
  { formula: 'HCl', name: 'Hydrochloric Acid', nameEs: 'Ácido clorhídrico', category: 'Ácidos y Minerales', descriptionEs: 'Haluro de hidrógeno diatómico fuertemente polar.', descriptionEn: 'Strongly polar diatomic hydrogen halide.' },
  { formula: 'H3PO4', name: 'Phosphoric Acid', nameEs: 'Ácido fosfórico', category: 'Ácidos y Minerales', descriptionEs: 'Ácido triprótico vital en ADN y ATP.', descriptionEn: 'Triprotic acid vital in DNA and ATP.' },
  { formula: 'Ca(OH)2', name: 'Calcium Hydroxide', nameEs: 'Hidróxido de calcio', category: 'Ácidos y Minerales', descriptionEs: 'Base inorgánica poliatómica.', descriptionEn: 'Inorganic polyatomic base.' },

  // Advanced & Biomolecules
  { formula: 'C6H12O6', name: 'Glucose', nameEs: 'D-Glucosa', category: 'Avanzadas', descriptionEs: 'Monosacárido hexosa fuente primaria de energía.', descriptionEn: 'Hexose monosaccharide primary energy source.' },
  { formula: 'C8H10N4O2', name: 'Caffeine', nameEs: 'Cafeína', category: 'Avanzadas', descriptionEs: 'Alcaloide purínico estimulante del SNC.', descriptionEn: 'Purine alkaloid CNS stimulant.' },
  { formula: 'C9H8O4', name: 'Aspirin', nameEs: 'Aspirina', category: 'Avanzadas', descriptionEs: 'Ácido acetilsalicílico inhibidor COX.', descriptionEn: 'Acetylsalicylic acid anti-inflammatory.' },
  { formula: 'SF6', name: 'Sulfur Hexafluoride', nameEs: 'Hexafluoruro de azufre', category: 'Avanzadas', descriptionEs: 'Molécula octaédrica hipervalente (sp³d²).', descriptionEn: 'Hypervalent octahedral molecule (sp³d²).' },
  { formula: 'PCl5', name: 'Phosphorus Pentachloride', nameEs: 'Pentacloruro de fósforo', category: 'Avanzadas', descriptionEs: 'Geometría bipiramidal trigonal.', descriptionEn: 'Trigonal bipyramidal geometry.' },
];

export const FormulaTo3DModal: React.FC<FormulaTo3DModalProps> = ({
  isOpen,
  onClose,
  onMoleculeGenerated,
}) => {
  const { t, lang, formatNumber } = useI18n();
  const [formulaInput, setFormulaInput] = useState<string>('H2O');
  const [parsedInfo, setParsedInfo] = useState<ParsedFormulaInfo | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Fundamentales');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [allowPubChem, setAllowPubChem] = useState<boolean>(true);

  // Parse formula in real time whenever user types
  useEffect(() => {
    if (!formulaInput.trim()) {
      setParsedInfo(null);
      setGenerationError(null);
      return;
    }

    try {
      const parsed = parseChemicalFormula(formulaInput);
      setParsedInfo(parsed);
      if (!parsed.isValid) {
        setGenerationError(parsed.errorMessage || (lang === 'es' ? 'Fórmula química inválida.' : 'Invalid chemical formula.'));
      } else {
        setGenerationError(null);
      }
    } catch (e: any) {
      setGenerationError(e.message || (lang === 'es' ? 'Error analizando la fórmula.' : 'Error analyzing formula.'));
    }
  }, [formulaInput, lang]);

  if (!isOpen) return null;

  const categories = [
    { id: 'Fundamentales', label: lang === 'es' ? 'Fundamentales' : 'Basics' },
    { id: 'Orgánicos', label: lang === 'es' ? 'Orgánicos' : 'Organic' },
    { id: 'Ácidos y Minerales', label: lang === 'es' ? 'Ácidos / Sales' : 'Acids / Salts' },
    { id: 'Avanzadas', label: lang === 'es' ? 'Avanzadas' : 'Advanced' },
  ];

  const filteredPresets = PRESET_FORMULAS.filter((p) => p.category === selectedCategory);

  const handleGenerate = async () => {
    if (!parsedInfo || !parsedInfo.isValid) return;

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const result = await generateMoleculeFromFormula(formulaInput, { allowPubChem });
      onMoleculeGenerated(result.molecule, result.summary);
      onClose();
    } catch (err: any) {
      setGenerationError(err.message || (lang === 'es' ? 'No se pudo generar la estructura 3D.' : 'Could not generate 3D structure.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePresetClick = (preset: PresetFormula) => {
    setFormulaInput(preset.formula);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="formula-to-3d-modal-container"
        className="w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
              <FlaskConical className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent">
                  {t('formulaModal.title')}
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/60 hidden sm:inline-block">
                  Formula ➔ 3D
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {t('formulaModal.subtitle')}
              </p>
            </div>
          </div>

          <button
            id="close-formula-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Main Input Section */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between flex-wrap gap-1">
              <span>{t('formulaModal.inputLabel')}</span>
              <span className="text-[11px] font-normal text-slate-400 lowercase font-mono">
                ej. H2O, C6H12O6, CH3COOH, NH3, NaCl, Ca(OH)2, SF6, C6H6
              </span>
            </label>

            <div className="relative flex items-center">
              <input
                id="chemical-formula-text-input"
                type="text"
                value={formulaInput}
                onChange={(e) => setFormulaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && parsedInfo?.isValid && !isGenerating) {
                    handleGenerate();
                  }
                }}
                placeholder={t('formulaModal.placeholder')}
                className="w-full bg-slate-950 border-2 border-slate-700 hover:border-cyan-500/60 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 rounded-2xl px-4 py-3 sm:py-3.5 text-base lg:text-lg font-mono text-cyan-200 placeholder-slate-600 focus:outline-none transition-all shadow-inner"
                autoFocus
              />

              {formulaInput && (
                <button
                  onClick={() => setFormulaInput('')}
                  className="absolute right-3.5 p-1 text-slate-500 hover:text-slate-200 rounded-lg"
                  title="Limpiar"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Error callout if invalid */}
            {generationError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{generationError}</span>
              </div>
            )}
          </div>

          {/* Preset Formulas Chips */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                {t('formulaModal.presetTitle')}
              </span>
              {/* Category tabs */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chips grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {filteredPresets.map((preset) => (
                <button
                  key={preset.formula}
                  onClick={() => handlePresetClick(preset)}
                  className={`p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                    formulaInput.trim() === preset.formula
                      ? 'bg-cyan-950/60 border-cyan-400 text-cyan-200 shadow-md shadow-cyan-500/10'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-mono font-bold text-xs text-cyan-400">{preset.formula}</span>
                    <span className="text-[10px] text-slate-400">{lang === 'es' ? preset.nameEs : preset.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1 leading-tight">
                    {lang === 'es' ? preset.descriptionEs : preset.descriptionEn}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Live Analytical Breakdown (When valid parsed formula exists) */}
          {parsedInfo && parsedInfo.isValid && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {t('formulaModal.parsedDetails')}
                </span>
                <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-800/60">
                  {parsedInfo.formattedFormula}
                </span>
              </div>

              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
                    <Scale className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t('formulaModal.molarMass')}</span>
                  </div>
                  <div className="text-base font-bold font-mono text-slate-100">
                    {formatNumber(parsedInfo.molecularWeight, 2)}{' '}
                    <span className="text-xs font-normal text-slate-400">g/mol</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
                    <AtomIcon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{t('formulaModal.totalAtoms')}</span>
                  </div>
                  <div className="text-base font-bold font-mono text-slate-100">
                    {parsedInfo.totalAtoms}{' '}
                    <span className="text-xs font-normal text-slate-400">{t('common.atoms')}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
                    <Compass className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t('formulaModal.vseprGeometry')}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-200 truncate" title={parsedInfo.predictedGeometry}>
                    {parsedInfo.predictedGeometry}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t('formulaModal.empiricalFormula')}</span>
                  </div>
                  <div className="text-base font-bold font-mono text-amber-300">
                    {parsedInfo.empiricalFormula || parsedInfo.formattedFormula}
                  </div>
                </div>
              </div>

              {/* Elements Cards & Mass Distribution */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
                  <span>{t('formulaModal.compositionBreakdown')} ({parsedInfo.elements.length} {t('common.elements')})</span>
                  <span>{t('formulaModal.massPercentage')}</span>
                </div>

                {/* Progress Bar of Elements */}
                <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden flex border border-slate-800">
                  {parsedInfo.elements.map((elem) => (
                    <div
                      key={elem.symbol}
                      style={{
                        width: `${elem.massPercent}%`,
                        backgroundColor: elem.cpkColor,
                      }}
                      className="h-full transition-all duration-300"
                      title={`${elem.name} (${elem.symbol}): ${elem.massPercent}%`}
                    />
                  ))}
                </div>

                {/* Element Badges Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
                  {parsedInfo.elements.map((elem) => (
                    <div
                      key={elem.symbol}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-bold font-mono text-xs border shadow-inner text-slate-900 shrink-0"
                          style={{
                            backgroundColor: elem.cpkColor,
                            borderColor: `${elem.cpkColor}88`,
                          }}
                        >
                          {elem.symbol}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-200">{elem.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Z={elem.atomicNumber} • {formatNumber(elem.atomicMass, 2)} u
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div className="font-bold text-cyan-300">
                          {elem.count} {elem.count === 1 ? t('common.atom') : t('common.atoms')}
                        </div>
                        <div className="text-[10px] text-slate-400">{formatNumber(elem.massPercent, 1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Source Strategy Toggle */}
              <div className="p-3.5 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-200">
                      {lang === 'es' ? 'Integración con Base de Datos Química PubChem NCBI' : 'NCBI PubChem Database Integration'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {lang === 'es'
                        ? 'Consulta coordenadas cristalográficas 3D reales en PubChem cuando estén disponibles.'
                        : 'Query real crystallographic 3D coordinates from PubChem when available.'}
                    </div>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={allowPubChem}
                    onChange={(e) => setAllowPubChem(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-6 py-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2">
          <div className="text-xs text-slate-400 font-mono hidden sm:block truncate">
            {parsedInfo?.isValid
              ? `${lang === 'es' ? 'Estructura lista' : 'Structure ready'}: ${parsedInfo.formattedFormula} (${parsedInfo.totalAtoms} ${t('common.atoms')})`
              : (lang === 'es' ? 'Ingresa una fórmula válida' : 'Enter a valid chemical formula')}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {t('common.cancel')}
            </button>

            <button
              id="generate-3d-molecule-action-btn"
              onClick={handleGenerate}
              disabled={!parsedInfo?.isValid || isGenerating}
              className={`px-5 sm:px-6 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all ${
                parsedInfo?.isValid && !isGenerating
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 shadow-cyan-500/25 active:scale-95 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>{t('formulaModal.generating')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>{t('formulaModal.generateButton')}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-950" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
