import React, { useState } from 'react';
import { MoleculeData, Atom } from '../types';
import { PERIODIC_TABLE } from '../utils/chemistry';
import { useI18n } from '../i18n/I18nContext';
import { 
  Atom as AtomIcon, 
  FlaskConical, 
  Dna, 
  Factory, 
  Layers, 
  Sparkles, 
  Copy, 
  Check, 
  Scale, 
  Thermometer, 
  Compass,
  GraduationCap,
  HelpCircle,
  X
} from 'lucide-react';

interface MoleculeInspectorPanelProps {
  molecule: MoleculeData;
  selectedAtom: Atom | null;
  onClearSelectedAtom: () => void;
  onFilterElement?: (element: string | null) => void;
  onOpenFormulaModal?: () => void;
  onCloseMobileDrawer?: () => void;
}

export const MoleculeInspectorPanel: React.FC<MoleculeInspectorPanelProps> = ({
  molecule,
  selectedAtom,
  onClearSelectedAtom,
  onOpenFormulaModal,
  onCloseMobileDrawer,
}) => {
  const { t, lang, formatNumber, formatMass } = useI18n();
  const [activeTab, setActiveTab] = useState<'overview' | 'quantum' | 'composition' | 'academic'>('overview');
  const [copied, setCopied] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [showQuizExplanation, setShowQuizExplanation] = useState(false);

  const handleCopyFormula = () => {
    navigator.clipboard.writeText(`${molecule.name} (${molecule.formula}) - SMILES: ${molecule.smiles || ''}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Count atoms by element
  const elementCounts: Record<string, number> = {};
  molecule.atoms.forEach((atom) => {
    elementCounts[atom.element] = (elementCounts[atom.element] || 0) + 1;
  });

  const getCategoryLabel = (cat: string) => {
    if (!cat) return '';
    const translated = t(`categories.${cat}`, cat);
    return translated || cat;
  };

  return (
    <aside
      id="molecule-inspector-panel"
      className="w-full flex flex-col bg-slate-900/95 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl h-full text-slate-100 max-h-[100%]"
    >
      {/* Panel Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/60 font-mono">
            {getCategoryLabel(molecule.category)}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopyFormula}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 px-2 py-1 hover:bg-slate-800 rounded-lg transition-colors border border-slate-800/80"
              title="Copiar fórmula y datos / Copy formula"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t('common.copied') : t('common.copy')}</span>
            </button>
            {onCloseMobileDrawer && (
              <button
                onClick={onCloseMobileDrawer}
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg sm:hidden"
                aria-label="Cerrar panel"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-slate-100 leading-snug">{molecule.name}</h2>
        <p className="text-xs text-slate-400 font-mono italic mt-0.5">{molecule.iupacName}</p>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center border-b border-slate-800 bg-slate-950/40 px-2 sm:px-3 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'overview', label: t('inspector.tabs.overview'), icon: FlaskConical },
            { id: 'quantum', label: t('inspector.tabs.quantum'), icon: Compass },
            { id: 'composition', label: t('inspector.tabs.composition'), icon: AtomIcon },
            { id: 'academic', label: t('inspector.tabs.academic'), icon: GraduationCap },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 sm:py-3 px-1.5 sm:px-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-all shrink-0 ${
                activeTab === tab.id
                  ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-sm">
        {/* Selected Atom Callout if active */}
        {selectedAtom && (
          <div
            id="selected-atom-inspector-card"
            className="p-3.5 sm:p-4 rounded-xl bg-gradient-to-br from-indigo-950/70 to-slate-900 border border-indigo-500/50 shadow-lg relative"
          >
            <button
              onClick={onClearSelectedAtom}
              className="absolute top-2.5 right-2.5 text-xs text-slate-400 hover:text-slate-200 p-1 hover:bg-slate-800 rounded"
              title={t('inspector.selectedAtom.clearSelection')}
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold font-mono text-sm border shadow-inner shrink-0"
                style={{
                  backgroundColor: selectedAtom.color || '#333333',
                  color: selectedAtom.element === 'H' ? '#000' : '#FFF',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
              >
                {selectedAtom.symbol}
              </div>
              <div>
                <div className="font-bold text-indigo-300 text-sm">
                  {selectedAtom.name} ({selectedAtom.element})
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {t('inspector.selectedAtom.atomicNumber')}: Z = {selectedAtom.atomicNumber}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono mt-3 text-slate-300">
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('inspector.selectedAtom.atomicMass')}:</span>
                <span className="font-semibold text-slate-100">{formatNumber(selectedAtom.atomicMass, 3)} g/mol</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('inspector.selectedAtom.electronegativity')}:</span>
                <span className="font-semibold text-amber-300">{selectedAtom.electronegativity ? formatNumber(selectedAtom.electronegativity, 2) : '—'}</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('inspector.selectedAtom.valence')}:</span>
                <span className="font-semibold text-slate-100">{selectedAtom.valence}</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block">{t('inspector.selectedAtom.hybridization')}:</span>
                <span className="font-semibold text-cyan-300">{selectedAtom.hybridization || 'sp³'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 1: Overview Properties */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Description */}
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-800">
              {molecule.description}
            </p>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 mb-1">
                  <Scale className="w-3 h-3 text-cyan-400 shrink-0" /> {t('inspector.quickMetrics.molWeight')}
                </span>
                <span className="text-base font-mono font-bold text-cyan-300">
                  {formatNumber(molecule.molWeight, 2)} <span className="text-xs font-normal text-slate-400">g/mol</span>
                </span>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 mb-1">
                  <Thermometer className="w-3 h-3 text-amber-400 shrink-0" /> {t('inspector.properties.meltingPoint')}
                </span>
                <span className="text-sm font-mono font-semibold text-slate-200">
                  {molecule.meltingPoint || '—'}
                </span>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 mb-1">
                  <Sparkles className="w-3 h-3 text-indigo-400 shrink-0" /> {t('inspector.properties.dipoleMoment')}
                </span>
                <span className="text-base font-mono font-bold text-indigo-300">
                  {molecule.dipoleMoment ? formatNumber(molecule.dipoleMoment, 2) : '0,00'} <span className="text-xs font-normal text-slate-400">Debye (D)</span>
                </span>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 mb-1">
                  <Layers className="w-3 h-3 text-emerald-400 shrink-0" /> {t('inspector.properties.tpsa')}
                </span>
                <span className="text-base font-mono font-bold text-emerald-300">
                  {molecule.tpsa ? formatNumber(molecule.tpsa, 1) : '0,0'} <span className="text-xs font-normal text-slate-400">Å²</span>
                </span>
              </div>
            </div>

            {/* Lipinski Rule of 5 Indicators */}
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                {lang === 'es' ? 'Química Médica / Regla de Lipinski' : 'Medicinal Chemistry / Druggability'}
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">{t('inspector.properties.hBondDonors')}</span>
                  <span className="font-bold text-slate-200">{molecule.hBondDonors}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">{t('inspector.properties.hBondAcceptors')}</span>
                  <span className="font-bold text-slate-200">{molecule.hBondAcceptors}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">{t('inspector.properties.rotatableBonds')}</span>
                  <span className="font-bold text-slate-200">{molecule.rotatableBonds}</span>
                </div>
              </div>
            </div>

            {/* Biological Role */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-400">
                <Dna className="w-3.5 h-3.5 shrink-0" /> {t('inspector.properties.biologicalRole')}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{molecule.biologicalRole}</p>
            </div>

            {/* Industrial Application */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                <Factory className="w-3.5 h-3.5 shrink-0" /> {t('inspector.properties.industrialUses')}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{molecule.industrialUses}</p>
            </div>
          </div>
        )}

        {/* Tab 2: Quantum & VSEPR Geometry */}
        {activeTab === 'quantum' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-cyan-500/30 space-y-2">
              <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 shrink-0" /> {t('inspector.quickMetrics.vseprGeometry')}
              </span>
              <h3 className="text-sm font-bold text-slate-100">{molecule.vseprGeometry}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{molecule.hybridizationSummary}</p>
            </div>

            {/* Total Atoms and Bonds Count */}
            <div className="grid grid-cols-2 gap-3 text-center font-mono">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-2xl font-bold text-cyan-400">{molecule.atoms.length}</span>
                <span className="text-xs text-slate-400 block mt-1">{t('inspector.quickMetrics.totalAtoms')}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-2xl font-bold text-indigo-400">{molecule.bonds.length}</span>
                <span className="text-xs text-slate-400 block mt-1">{t('inspector.quickMetrics.totalBonds')}</span>
              </div>
            </div>

            {/* Vibrational Modes Preview */}
            {molecule.vibrationalModes && molecule.vibrationalModes.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-amber-400 block">{t('inspector.vibrations.title')}</span>
                <div className="space-y-2">
                  {molecule.vibrationalModes.map((mode, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-slate-900 text-xs border border-slate-800">
                      <div className="flex justify-between font-mono font-semibold text-slate-200">
                        <span>{mode.name}</span>
                        <span className="text-amber-400">{mode.wavenumber} cm⁻¹</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{mode.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Atomic Breakdown */}
        {activeTab === 'composition' && (
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-300 block">{t('inspector.tabs.composition')}</span>
            <div className="space-y-2">
              {Object.entries(elementCounts).map(([elem, count]) => {
                const info = PERIODIC_TABLE[elem];
                const pct = ((count * (info?.atomicMass || 12)) / molecule.molWeight) * 100;
                return (
                  <div
                    key={elem}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0"
                        style={{
                          backgroundColor: info?.cpkColor || '#555',
                          color: elem === 'H' ? '#000' : '#FFF',
                        }}
                      >
                        {elem}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-200">{info?.name || elem}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {count} {count > 1 ? t('common.atoms') : t('common.atom')} (Z = {info?.atomicNumber})
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="font-bold text-cyan-300">{formatNumber(pct, 1)}%</div>
                      <div className="text-[10px] text-slate-500">{t('formulaModal.massPercentage')}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Academic Quiz & Learning */}
        {activeTab === 'academic' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-indigo-500/30 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{lang === 'es' ? 'Comprobación Conceptual Académica' : 'Academic Conceptual Check'}</span>
              </div>
              <p className="text-xs text-slate-200 font-medium leading-relaxed">
                {lang === 'es' 
                  ? `¿Cuál es la hibridación orbital dominante del átomo central en ${molecule.name}?`
                  : `What is the dominant hybridization of the core atoms in ${molecule.name}?`}
              </p>

              <div className="space-y-1.5 pt-1">
                {[
                  { id: 0, label: lang === 'es' ? 'sp³ Tetraédrica' : 'Pure sp³ tetrahedral' },
                  { id: 1, label: molecule.hybridizationSummary.includes('sp²') ? (lang === 'es' ? 'sp² Plana trigonal' : 'Delocalized sp² planar') : (lang === 'es' ? 'sp Lineal' : 'sp linear') },
                  { id: 2, label: lang === 'es' ? 'sp³d² Octaédrica' : 'Hypervalent sp³d²' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setQuizAnswer(opt.id);
                      setShowQuizExplanation(true);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg text-xs font-mono transition-all border ${
                      quizAnswer === opt.id
                        ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {showQuizExplanation && (
                <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-500/40 text-xs text-indigo-200 space-y-1 mt-2">
                  <span className="font-bold text-cyan-300 block">{lang === 'es' ? 'Explicación de Expertos:' : 'Expert Explanation:'}</span>
                  <p className="leading-relaxed text-[11px]">{molecule.hybridizationSummary}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
