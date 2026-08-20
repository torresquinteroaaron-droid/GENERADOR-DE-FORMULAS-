import React, { useState } from 'react';
import { MoleculeData, ViewerSettings } from '../types';
import { 
  exportToOBJ, 
  exportToSTL, 
  exportToXYZ, 
  exportToPDB, 
  exportToMOL, 
  downloadFile 
} from '../utils/chemistry';
import { useI18n } from '../i18n/I18nContext';
import { 
  Download, 
  X, 
  FileCode, 
  Box, 
  Cpu, 
  Check, 
  Printer, 
  Layers
} from 'lucide-react';

interface ExportModalProps {
  molecule: MoleculeData;
  settings: ViewerSettings;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  molecule,
  settings,
  onClose,
}) => {
  const { t, lang } = useI18n();
  const [selectedFormat, setSelectedFormat] = useState<'obj' | 'stl' | 'xyz' | 'pdb' | 'mol'>('obj');
  const [copiedPreview, setCopiedPreview] = useState(false);

  const getExportContent = (fmt: string): string => {
    switch (fmt) {
      case 'obj':
        return exportToOBJ(molecule);
      case 'stl':
        return exportToSTL(molecule);
      case 'xyz':
        return exportToXYZ(molecule);
      case 'pdb':
        return exportToPDB(molecule);
      case 'mol':
      default:
        return exportToMOL(molecule);
    }
  };

  const handleDownload = () => {
    const content = getExportContent(selectedFormat);
    const filename = `${molecule.name.toLowerCase().replace(/\s+/g, '_')}.${selectedFormat}`;
    const mimeTypes: Record<string, string> = {
      obj: 'model/obj',
      stl: 'model/stl',
      xyz: 'chemical/x-xyz',
      pdb: 'chemical/x-pdb',
      mol: 'chemical/x-mdl-molfile',
    };
    downloadFile(content, filename, mimeTypes[selectedFormat] || 'text/plain');
  };

  const handleCopyPreview = () => {
    const content = getExportContent(selectedFormat);
    navigator.clipboard.writeText(content);
    setCopiedPreview(true);
    setTimeout(() => setCopiedPreview(false), 2000);
  };

  const formatList = [
    {
      id: 'obj',
      name: 'Wavefront 3D (.OBJ)',
      category: lang === 'es' ? 'Modelado CAD & Animación 3D' : 'CAD / Industrial Modeling',
      desc: lang === 'es' ? 'Compatible con Maya, Blender, Rhino, SolidWorks, Cinema 4D.' : 'Compatible with Autodesk Maya, Blender, Rhino, SolidWorks, Cinema 4D.',
      icon: Box,
    },
    {
      id: 'stl',
      name: 'Stereolithography (.STL)',
      category: lang === 'es' ? 'Impresión 3D Aditiva' : 'Additive 3D Printing',
      desc: lang === 'es' ? 'Malla superficial triangulada optimizada para impresoras FDM/SLA.' : 'Tessellated surface mesh optimized for SLA, SLS, and FDM 3D printers.',
      icon: Printer,
    },
    {
      id: 'pdb',
      name: 'Protein Data Bank (.PDB)',
      category: lang === 'es' ? 'Biología Estructural & Farmacología' : 'Macromolecular Structural Biology',
      desc: lang === 'es' ? 'Estándar para PyMOL, UCSF ChimeraX, VMD, AutoDock.' : 'Standard for PyMOL, UCSF ChimeraX, VMD, AutoDock molecular docking.',
      icon: FileCode,
    },
    {
      id: 'xyz',
      name: 'Cartesian XYZ (.XYZ)',
      category: lang === 'es' ? 'Química Cuántica & Computacional' : 'Quantum / Computational Chemistry',
      desc: lang === 'es' ? 'Matriz de coordenadas cartesianas para Gaussian, ORCA, Q-Chem, VASP.' : 'Direct coordinate matrix for Gaussian, ORCA, Q-Chem, GAMESS, VASP calculations.',
      icon: Cpu,
    },
    {
      id: 'mol',
      name: 'MDL Molfile (.MOL)',
      category: lang === 'es' ? 'Quimioinformática & ChemDraw' : 'Chemoinformatics & 2D/3D ChemDraw',
      desc: lang === 'es' ? 'Tabla de conectividad de enlaces estándar para ChemDraw, MarvinSketch.' : 'Standard connection table format for ChemDraw, MarvinSketch, PubChem.',
      icon: Layers,
    },
  ] as const;

  const currentPreview = getExportContent(selectedFormat);

  return (
    <div
      id="export-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
    >
      <div
        id="export-modal-container"
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-100">
                {lang === 'es' ? 'Exportar Modelo 3D y Datos Químicos' : 'Industrial 3D Model & Data Export'}
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'es' 
                  ? <>Exporta <span className="text-cyan-300 font-semibold">{molecule.name}</span> en formatos estándar de impresión 3D, CAD y cálculo científico.</>
                  : <>Export <span className="text-cyan-300 font-semibold">{molecule.name}</span> in industry-standard CAD, 3D printing & scientific formats.</>}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* Format Selector List */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-300 block">
              {lang === 'es' ? 'Seleccionar Formato de Exportación:' : 'Select Target File Format:'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {formatList.map((fmt) => {
                const Icon = fmt.icon;
                const isSelected = selectedFormat === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    onClick={() => setSelectedFormat(fmt.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-cyan-950/50 border-cyan-400 text-cyan-200 shadow-md shadow-cyan-500/10'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <div className="min-w-0">
                      <div className="font-bold text-slate-100 flex items-center gap-1.5">
                        <span>{fmt.name}</span>
                      </div>
                      <span className="text-[10px] text-cyan-400 font-mono block">{fmt.category}</span>
                      <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-tight">{fmt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Raw Text File Preview */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-mono text-[11px]">
                {lang === 'es' ? 'Vista Previa del Archivo Generado:' : 'Generated File Stream Preview:'}
              </span>
              <button
                onClick={handleCopyPreview}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 hover:underline"
              >
                {copiedPreview ? <Check className="w-3.5 h-3.5" /> : null}
                <span>{copiedPreview ? t('common.copied') : t('common.copy')}</span>
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[10px] text-slate-300 max-h-36 overflow-y-auto leading-relaxed select-all">
              {currentPreview}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-slate-400 text-xs font-mono hidden sm:inline">
            {molecule.name} • {molecule.formula}
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={handleDownload}
              className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'es' ? `Descargar (.${selectedFormat.toUpperCase()})` : `Download .${selectedFormat.toUpperCase()}`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
