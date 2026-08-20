import React, { useState, useRef, useEffect } from 'react';
import { MoleculeData, FormulaTableRow, TableDockMode } from '../types';
import { parseChemicalFormula, generateMoleculeFromFormula } from '../utils/formulaParser';
import { 
  autoFormatChemicalFormula, 
  toPlainAsciiFormula, 
  insertSymbolAtCursor, 
  SUBSCRIPT_DIGITS, 
  SUPERSCRIPT_CHARS, 
  COMMON_FUNCTIONAL_GROUPS, 
  COMMON_SYMBOLS 
} from '../utils/formulaFormatter';
import { PRESET_PACKS, createFormulaRow, INITIAL_TABLE_ROWS } from '../data/presetFormulas';
import { useI18n } from '../i18n/I18nContext';
import {
  Table as TableIcon,
  Plus,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Box,
  Eye,
  Download,
  Upload,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Search,
  SlidersHorizontal,
  FlaskConical,
  Edit3,
  Type,
  X,
  RefreshCw,
  Layers,
  FileSpreadsheet,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

interface ChemicalFormulaTableProps {
  isOpen: boolean;
  onClose: () => void;
  currentMolecule: MoleculeData;
  onSelectMolecule: (molecule: MoleculeData, source?: string) => void;
  onOpenFormulaModal: () => void;
  dockMode: TableDockMode;
  setDockMode: (mode: TableDockMode) => void;
}

export const ChemicalFormulaTable: React.FC<ChemicalFormulaTableProps> = ({
  isOpen,
  onClose,
  currentMolecule,
  onSelectMolecule,
  onOpenFormulaModal,
  dockMode,
  setDockMode,
}) => {
  const { t, lang, formatNumber } = useI18n();

  // Table state with local persistence in localStorage
  const [rows, setRows] = useState<FormulaTableRow[]>(() => {
    try {
      const saved = localStorage.getItem('molecules3d_formula_table');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load formula table from localStorage:', e);
    }
    return INITIAL_TABLE_ROWS;
  });

  // Save to localStorage when rows change
  useEffect(() => {
    try {
      localStorage.setItem('molecules3d_formula_table', JSON.stringify(rows));
    } catch (e) {
      console.warn('Failed to save formula table to localStorage:', e);
    }
  }, [rows]);

  // Selected row & editing active cell
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [editingFormulaId, setEditingFormulaId] = useState<string | null>(null);
  const [editingFormulaValue, setEditingFormulaValue] = useState<string>('');
  
  // Search query & Category filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  
  // UI states
  const [loadingRowId, setLoadingRowId] = useState<string | null>(null);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [isPresetsOpen, setIsPresetsOpen] = useState<boolean>(false);
  const [showToolbar, setShowToolbar] = useState<boolean>(true);
  const [autoSubscriptEnabled, setAutoSubscriptEnabled] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active input ref for inserting symbols at cursor
  const formulaInputRef = useRef<HTMLInputElement | null>(null);

  // Trigger brief toast notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Add a new editable row
  const handleAddNewRow = (initialFormula: string = 'H2O') => {
    const newRow = createFormulaRow(initialFormula, '', 'Inorganic', 'l', 'Nueva fórmula añadida');
    setRows((prev) => [newRow, ...prev]);
    setSelectedRowId(newRow.id);
    setEditingFormulaId(newRow.id);
    setEditingFormulaValue(newRow.formula);
    showToast(lang === 'es' ? 'Fila añadida a la tabla' : 'Row added to table');
  };

  // Add current active 3D molecule to table
  const handleAddCurrentMolecule = () => {
    // Check if already in table
    const existing = rows.find((r) => r.formula.toLowerCase() === currentMolecule.formula.toLowerCase() || r.name.toLowerCase() === currentMolecule.name.toLowerCase());
    if (existing) {
      setSelectedRowId(existing.id);
      showToast(lang === 'es' ? 'La molécula ya está en la tabla' : 'Molecule already in table');
      return;
    }

    const newRow = createFormulaRow(
      currentMolecule.formula,
      currentMolecule.name,
      (currentMolecule.category as any) || 'Inorganic',
      'l',
      currentMolecule.description.slice(0, 80)
    );
    setRows((prev) => [newRow, ...prev]);
    setSelectedRowId(newRow.id);
    showToast(lang === 'es' ? `"${currentMolecule.name}" guardada en la tabla` : `"${currentMolecule.name}" saved to table`);
  };

  // Update a row's formula with real-time recalculation
  const handleFormulaChange = (id: string, newRawValue: string) => {
    const formatted = autoSubscriptEnabled ? autoFormatChemicalFormula(newRawValue) : newRawValue;
    const parsed = parseChemicalFormula(newRawValue);

    const composition = parsed.isValid
      ? parsed.elements.map((e) => ({
          symbol: e.symbol,
          count: e.count,
          color: e.cpkColor || '#64748b',
        }))
      : [];

    setRows((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          return {
            ...row,
            formula: newRawValue,
            formattedFormula: formatted,
            molarMass: parsed.molecularWeight || 0,
            totalAtoms: parsed.totalAtoms || 0,
            composition,
            vseprGeometry: parsed.predictedGeometry || 'N/A',
            isValid: parsed.isValid,
            validationError: parsed.errorMessage,
          };
        }
        return row;
      })
    );
  };

  // Update text fields like Name, Category, State, Notes
  const handleRowFieldChange = (id: string, field: keyof FormulaTableRow, value: any) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };

  // Insert symbol or functional group into the active formula input at cursor position
  const handleInsertSymbol = (symbol: string) => {
    if (!editingFormulaId) {
      // If no row is currently focused, focus the selected row or first row
      const targetId = selectedRowId || rows[0]?.id;
      if (targetId) {
        const row = rows.find((r) => r.id === targetId);
        if (row) {
          const updated = row.formula + symbol;
          setEditingFormulaId(targetId);
          setEditingFormulaValue(updated);
          handleFormulaChange(targetId, updated);
        }
      }
      return;
    }

    const input = formulaInputRef.current;
    if (input) {
      const start = input.selectionStart || editingFormulaValue.length;
      const end = input.selectionEnd || editingFormulaValue.length;
      const { newText, newCursorPos } = insertSymbolAtCursor(editingFormulaValue, symbol, start, end);
      setEditingFormulaValue(newText);
      handleFormulaChange(editingFormulaId, newText);

      // Restore cursor position
      setTimeout(() => {
        if (formulaInputRef.current) {
          formulaInputRef.current.focus();
          formulaInputRef.current.setSelectionRange(newCursorPos, newCursorPos);
        }
      }, 10);
    } else {
      const updated = editingFormulaValue + symbol;
      setEditingFormulaValue(updated);
      handleFormulaChange(editingFormulaId, updated);
    }
  };

  // Quick auto-subscript format active row
  const handleFormatActiveRow = (id: string) => {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    const formatted = autoFormatChemicalFormula(row.formula);
    handleFormulaChange(id, formatted);
    setEditingFormulaValue(formatted);
    showToast(lang === 'es' ? 'Formato químico aplicado' : 'Chemical formatting applied');
  };

  // Duplicate a row
  const handleDuplicateRow = (id: string) => {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    const newRow: FormulaTableRow = {
      ...row,
      id: `row_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: `${row.name} (${lang === 'es' ? 'Copia' : 'Copy'})`,
    };
    setRows((prev) => {
      const index = prev.findIndex((r) => r.id === id);
      const copy = [...prev];
      copy.splice(index + 1, 0, newRow);
      return copy;
    });
    setSelectedRowId(newRow.id);
    showToast(lang === 'es' ? 'Fila duplicada' : 'Row duplicated');
  };

  // Delete a row
  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (selectedRowId === id) setSelectedRowId(null);
    if (editingFormulaId === id) setEditingFormulaId(null);
    showToast(lang === 'es' ? 'Fila eliminada' : 'Row deleted');
  };

  // Copy row formula to clipboard
  const handleCopyFormula = (row: FormulaTableRow) => {
    navigator.clipboard.writeText(row.formattedFormula || row.formula);
    setCopiedRowId(row.id);
    showToast(lang === 'es' ? `Copiado: ${row.formattedFormula}` : `Copied: ${row.formattedFormula}`);
    setTimeout(() => setCopiedRowId(null), 2000);
  };

  // Load a preset pack (append or replace)
  const handleLoadPresetPack = (pack: typeof PRESET_PACKS[0], replace: boolean = false) => {
    const newRows = pack.formulas.map((item) =>
      createFormulaRow(
        item.formula,
        lang === 'es' ? item.nameEs : item.nameEn,
        item.category,
        item.state,
        lang === 'es' ? item.notesEs : item.notesEn
      )
    );

    if (replace) {
      setRows(newRows);
    } else {
      setRows((prev) => [...newRows, ...prev]);
    }
    setIsPresetsOpen(false);
    showToast(
      lang === 'es'
        ? `Colección "${pack.nameEs}" cargada (${pack.formulas.length} fórmulas)`
        : `Collection "${pack.nameEn}" loaded (${pack.formulas.length} formulas)`
    );
  };

  // Load formula directly into 3D WebGL Canvas
  const handleLoadIn3D = async (row: FormulaTableRow) => {
    if (!row.isValid && !row.formula.trim()) {
      showToast(lang === 'es' ? 'Fórmula química inválida' : 'Invalid chemical formula');
      return;
    }

    setLoadingRowId(row.id);
    setSelectedRowId(row.id);

    try {
      const result = await generateMoleculeFromFormula(row.formula, { allowPubChem: true });
      if (result && result.molecule) {
        // If user gave a custom title, retain it
        if (row.name && !row.name.startsWith('Compuesto') && row.name !== row.formula) {
          result.molecule.name = row.name;
        }
        onSelectMolecule(result.molecule, result.source);
        showToast(
          lang === 'es'
            ? `✓ ${row.formattedFormula || row.formula} visualizada en 3D`
            : `✓ ${row.formattedFormula || row.formula} rendered in 3D`
        );
      }
    } catch (e: any) {
      console.error('Error generating 3D molecule from table row:', e);
      showToast(lang === 'es' ? 'Error al construir estructura 3D' : 'Error building 3D structure');
    } finally {
      setLoadingRowId(null);
    }
  };

  // Export to CSV
  const handleExportCsv = () => {
    const headers = ['#', 'Formula', 'Formatted Formula', 'Compound Name', 'Category', 'State', 'Molar Mass (g/mol)', 'Total Atoms', 'VSEPR Geometry', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...rows.map((r, i) =>
        [
          i + 1,
          `"${r.formula}"`,
          `"${r.formattedFormula}"`,
          `"${r.name}"`,
          `"${r.category}"`,
          `"${r.state}"`,
          r.molarMass,
          r.totalAtoms,
          `"${r.vseprGeometry}"`,
          `"${(r.notes || '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `molecules3d_formulas_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(lang === 'es' ? 'Tabla exportada como CSV' : 'Table exported as CSV');
  };

  // Export to JSON
  const handleExportJson = () => {
    const jsonStr = JSON.stringify(rows, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `molecules3d_formulas_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(lang === 'es' ? 'Tabla exportada como JSON' : 'Table exported as JSON');
  };

  // Filtered rows
  const filteredRows = rows.filter((row) => {
    const matchesSearch =
      searchQuery === '' ||
      row.formula.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.formattedFormula.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.vseprGeometry.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.composition.some((c) => c.symbol.toLowerCase() === searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategoryFilter === 'all' || row.category.toLowerCase() === selectedCategoryFilter.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  // If table is closed, return null
  if (!isOpen) return null;

  const isCurrentMoleculeActive = (row: FormulaTableRow) => {
    return (
      currentMolecule &&
      (toPlainAsciiFormula(row.formula).toLowerCase() === toPlainAsciiFormula(currentMolecule.formula).toLowerCase() ||
        row.name.toLowerCase() === currentMolecule.name.toLowerCase())
    );
  };

  return (
    <div
      id="chemical-formula-table-container"
      className={`fixed z-30 transition-all duration-300 flex flex-col bg-slate-950/95 backdrop-blur-xl border border-slate-800/90 shadow-2xl ${
        dockMode === 'bottom_dock'
          ? 'bottom-0 left-0 right-0 h-[48vh] min-h-[320px] max-h-[75vh] border-t-2 border-t-cyan-500/50 rounded-t-2xl'
          : dockMode === 'side_dock'
          ? 'top-14 bottom-0 right-0 w-full sm:w-[580px] lg:w-[680px] border-l border-slate-800'
          : 'inset-4 sm:inset-10 rounded-2xl border border-slate-700'
      }`}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/30 flex items-center gap-2 animate-bounce">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/60 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-slate-950 shadow-md shadow-cyan-500/20 shrink-0">
            <FileSpreadsheet className="w-4 h-4 font-bold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5">
                {t('formulaTable.title')}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 text-[10px] font-mono font-bold">
                {rows.length} {lang === 'es' ? 'fórmulas' : 'formulas'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              {t('formulaTable.subtitle')}
            </p>
          </div>
        </div>

        {/* Action Controls in Header */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* New Formula Button */}
          <button
            id="formula-table-add-row-btn"
            onClick={() => handleAddNewRow('H2O')}
            className="px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>{t('formulaTable.addRow')}</span>
          </button>

          {/* Add Current 3D Molecule */}
          <button
            id="formula-table-add-current-btn"
            onClick={handleAddCurrentMolecule}
            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/60 text-slate-200 hover:text-cyan-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all hidden md:flex shrink-0"
            title={t('formulaTable.saveCurrentMolecule')}
          >
            <Box className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t('formulaTable.saveCurrentMolecule')}</span>
          </button>

          {/* Preset Collections Dropdown */}
          <div className="relative">
            <button
              id="formula-table-presets-btn"
              onClick={() => setIsPresetsOpen(!isPresetsOpen)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0"
            >
              <FlaskConical className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">{t('formulaTable.presets.title')}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isPresetsOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-64 p-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 flex flex-col gap-1 text-xs animate-in fade-in zoom-in-95">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 mb-1">
                  {lang === 'es' ? 'Cargar Colecciones Temáticas' : 'Load Curated Packs'}
                </div>
                {PRESET_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    onClick={() => handleLoadPresetPack(pack, false)}
                    className="w-full px-2.5 py-2 rounded-lg text-left hover:bg-slate-800 flex items-center justify-between text-slate-200 hover:text-cyan-300 transition-colors"
                  >
                    <div>
                      <div className="font-semibold">{lang === 'es' ? pack.nameEs : pack.nameEn}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {pack.formulas.map((f) => f.formula).slice(0, 3).join(', ')}...
                      </div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold">
                      +{pack.formulas.length}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export Dropdown / Buttons */}
          <button
            id="formula-table-export-csv-btn"
            onClick={handleExportCsv}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all"
            title={t('formulaTable.exportCsv')}
          >
            <Download className="w-4 h-4 text-slate-300" />
          </button>

          {/* Dock / View Layout Toggles */}
          <div className="flex items-center bg-slate-900 p-0.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setDockMode(dockMode === 'bottom_dock' ? 'modal' : 'bottom_dock')}
              className={`p-1.5 rounded-lg transition-all ${
                dockMode === 'bottom_dock' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-slate-200'
              }`}
              title={t('formulaTable.dockModes.dockBottom')}
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDockMode(dockMode === 'modal' ? 'bottom_dock' : 'modal')}
              className={`p-1.5 rounded-lg transition-all ${
                dockMode === 'modal' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-slate-200'
              }`}
              title={t('formulaTable.dockModes.expand')}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Close Table Button */}
          <button
            id="formula-table-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title={t('common.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Formatting Keyboard & Chemistry Toolbar */}
      {showToolbar && (
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-slate-900/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
          {/* Left: Chemical Subscripts & Superscripts Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1 flex items-center gap-1">
              <Type className="w-3 h-3 text-cyan-400" />
              {lang === 'es' ? 'Teclado Químico:' : 'Chem Keyboard:'}
            </span>

            {/* Subscript Digits */}
            <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
              <span className="text-[9px] font-mono font-bold text-cyan-500 px-1">Sub:</span>
              {['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => handleInsertSymbol(sub)}
                  className="px-1.5 py-0.5 hover:bg-cyan-950 hover:text-cyan-300 text-slate-300 font-mono font-bold text-xs rounded transition-colors"
                  title={`Insertar subíndice ${sub}`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Superscript & Ionic Charges */}
            <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
              <span className="text-[9px] font-mono font-bold text-amber-400 px-1">Carga:</span>
              {['⁺', '⁻', '²⁺', '³⁺', '²⁻', '³⁻'].map((sup) => (
                <button
                  key={sup}
                  onClick={() => handleInsertSymbol(sup)}
                  className="px-1.5 py-0.5 hover:bg-amber-950 hover:text-amber-300 text-slate-300 font-mono font-bold text-xs rounded transition-colors"
                  title={`Insertar carga ${sup}`}
                >
                  {sup}
                </button>
              ))}
            </div>

            {/* Brackets & Dot */}
            <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
              {['(', ')', '[', ']', '·'].map((sym) => (
                <button
                  key={sym}
                  onClick={() => handleInsertSymbol(sym)}
                  className="px-1.5 py-0.5 hover:bg-slate-800 text-slate-300 font-mono font-bold text-xs rounded transition-colors"
                >
                  {sym}
                </button>
              ))}
            </div>

            {/* Common Functional Groups */}
            <div className="hidden lg:flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800 gap-0.5">
              {COMMON_FUNCTIONAL_GROUPS.slice(0, 5).map((grp) => (
                <button
                  key={grp.label}
                  onClick={() => handleInsertSymbol(grp.value)}
                  className="px-1.5 py-0.5 hover:bg-indigo-950 hover:text-indigo-300 text-slate-400 hover:text-slate-200 font-mono text-[11px] rounded transition-colors"
                  title={grp.name}
                >
                  {grp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Auto-subscript mode toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoSubscriptEnabled(!autoSubscriptEnabled)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                autoSubscriptEnabled
                  ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
              title="Convierte números automáticamente a subíndices químicos mientras escribes"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>{t('formulaTable.formatToolbar.autoSubscript')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Table Search & Filter Bar */}
      <div className="px-4 py-2 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 shrink-0">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('formulaTable.searchPlaceholder')}
              className="w-full pl-8 pr-4 py-1.5 bg-slate-900/90 border border-slate-800 focus:border-cyan-500 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 text-xs">
          {[
            { id: 'all', label: t('formulaTable.presets.all') },
            { id: 'inorganic', label: t('formulaTable.categories.inorganic') },
            { id: 'organic', label: t('formulaTable.categories.organic') },
            { id: 'acid', label: t('formulaTable.categories.acid') },
            { id: 'base', label: t('formulaTable.categories.base') },
            { id: 'salt', label: t('formulaTable.categories.salt') },
            { id: 'biomolecule', label: t('formulaTable.categories.biomolecule') },
            { id: 'coordination complex', label: t('formulaTable.categories.complex') },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryFilter(cat.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                selectedCategoryFilter === cat.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Grid Area */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs">
          {/* Table Header */}
          <thead className="sticky top-0 z-10 bg-slate-900/95 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider backdrop-blur-md">
            <tr>
              <th className="py-2.5 px-3 w-10 text-center">{t('formulaTable.columns.index')}</th>
              <th className="py-2.5 px-3 min-w-[180px] text-cyan-400">{t('formulaTable.columns.formula')}</th>
              <th className="py-2.5 px-3 min-w-[180px]">{t('formulaTable.columns.name')}</th>
              <th className="py-2.5 px-3 w-28">{t('formulaTable.columns.category')}</th>
              <th className="py-2.5 px-3 w-20">{t('formulaTable.columns.state')}</th>
              <th className="py-2.5 px-3 w-28 text-right">{t('formulaTable.columns.molarMass')}</th>
              <th className="py-2.5 px-3 min-w-[140px]">{t('formulaTable.columns.composition')}</th>
              <th className="py-2.5 px-3 w-32">{t('formulaTable.columns.geometry')}</th>
              <th className="py-2.5 px-3 w-36 text-center">{t('formulaTable.columns.actions')}</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-900">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <FlaskConical className="w-8 h-8 text-slate-600" />
                    <p className="text-xs">{t('formulaTable.emptyState')}</p>
                    <button
                      onClick={() => handleAddNewRow('H2O')}
                      className="mt-2 px-3 py-1.5 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 rounded-xl text-xs font-bold"
                    >
                      {t('formulaTable.emptyStateAction')}
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredRows.map((row, index) => {
                const isSelected = selectedRowId === row.id;
                const isEditing = editingFormulaId === row.id;
                const isIn3D = isCurrentMoleculeActive(row);
                const isLoading = loadingRowId === row.id;

                return (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedRowId(row.id)}
                    className={`group transition-colors ${
                      isIn3D
                        ? 'bg-cyan-950/30 hover:bg-cyan-950/50'
                        : isSelected
                        ? 'bg-slate-900/80'
                        : 'hover:bg-slate-900/40'
                    }`}
                  >
                    {/* Index */}
                    <td className="py-2.5 px-3 text-center text-slate-500 font-mono text-[11px]">
                      {isIn3D ? (
                        <div className="w-2 h-2 rounded-full bg-cyan-400 mx-auto animate-ping" />
                      ) : (
                        index + 1
                      )}
                    </td>

                    {/* Chemical Formula (Rich Formatted & Editable) */}
                    <td className="py-2 px-3">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            ref={formulaInputRef}
                            type="text"
                            value={editingFormulaValue}
                            onChange={(e) => {
                              setEditingFormulaValue(e.target.value);
                              handleFormulaChange(row.id, e.target.value);
                            }}
                            onBlur={() => setEditingFormulaId(null)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                setEditingFormulaId(null);
                                handleLoadIn3D(row);
                              }
                            }}
                            autoFocus
                            className="w-full px-2 py-1 bg-slate-950 border-2 border-cyan-400 rounded-lg text-sm font-mono font-bold text-cyan-300 focus:outline-none"
                            placeholder="ej. H2SO4"
                          />
                          <button
                            onClick={() => handleFormatActiveRow(row.id)}
                            className="p-1 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-400 border border-cyan-700"
                            title="Auto-formatear subíndices"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => {
                            setEditingFormulaId(row.id);
                            setEditingFormulaValue(row.formula);
                          }}
                          className="cursor-pointer flex items-center justify-between gap-2 group-hover:text-cyan-300 font-mono font-bold text-sm tracking-wide text-slate-100"
                        >
                          <span className="font-extrabold text-cyan-300">
                            {row.formattedFormula || row.formula}
                          </span>
                          {!row.isValid && (
                            <span
                              className="text-rose-400 text-[10px] flex items-center gap-1"
                              title={row.validationError || 'Sintaxis química'}
                            >
                              <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                            </span>
                          )}
                          <Edit3 className="w-3 h-3 text-slate-600 group-hover:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      )}
                    </td>

                    {/* Compound Name */}
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => handleRowFieldChange(row.id, 'name', e.target.value)}
                        placeholder="Nombre..."
                        className="w-full bg-transparent hover:bg-slate-900/80 focus:bg-slate-950 px-1.5 py-1 rounded-lg border border-transparent hover:border-slate-800 focus:border-slate-700 text-xs text-slate-200 focus:outline-none transition-colors"
                      />
                    </td>

                    {/* Category Dropdown */}
                    <td className="py-2 px-3">
                      <select
                        value={row.category}
                        onChange={(e) => handleRowFieldChange(row.id, 'category', e.target.value)}
                        className="bg-slate-900/90 border border-slate-800 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300 focus:outline-none focus:border-cyan-500"
                      >
                        <option value="Inorganic">{t('formulaTable.categories.inorganic')}</option>
                        <option value="Organic">{t('formulaTable.categories.organic')}</option>
                        <option value="Acid">{t('formulaTable.categories.acid')}</option>
                        <option value="Base">{t('formulaTable.categories.base')}</option>
                        <option value="Salt">{t('formulaTable.categories.salt')}</option>
                        <option value="Biomolecule">{t('formulaTable.categories.biomolecule')}</option>
                        <option value="Coordination Complex">{t('formulaTable.categories.complex')}</option>
                        <option value="Gas">{t('formulaTable.categories.gas')}</option>
                        <option value="Other">{t('formulaTable.categories.other')}</option>
                      </select>
                    </td>

                    {/* Physical State */}
                    <td className="py-2 px-3">
                      <select
                        value={row.state}
                        onChange={(e) => handleRowFieldChange(row.id, 'state', e.target.value)}
                        className="bg-slate-900/90 border border-slate-800 rounded-lg px-1.5 py-1 text-[11px] font-mono text-slate-300 focus:outline-none"
                      >
                        <option value="s">(s)</option>
                        <option value="l">(l)</option>
                        <option value="g">(g)</option>
                        <option value="aq">(aq)</option>
                      </select>
                    </td>

                    {/* Molar Mass */}
                    <td className="py-2 px-3 text-right font-mono font-semibold text-slate-200">
                      {row.molarMass > 0 ? (
                        <span>{formatNumber(row.molarMass)} <span className="text-[10px] text-slate-500 font-normal">g/mol</span></span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>

                    {/* Elemental Composition Badges */}
                    <td className="py-2 px-3">
                      <div className="flex flex-wrap items-center gap-1">
                        {row.composition && row.composition.length > 0 ? (
                          row.composition.map((c) => (
                            <span
                              key={c.symbol}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border flex items-center gap-1"
                              style={{
                                backgroundColor: `${c.color}15`,
                                borderColor: `${c.color}40`,
                                color: c.color === '#FFFFFF' ? '#cbd5e1' : c.color,
                              }}
                            >
                              <span>{c.symbol}</span>
                              <span className="text-[9px] text-slate-400 opacity-90">{c.count}</span>
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-600 text-[10px] italic">N/A</span>
                        )}
                      </div>
                    </td>

                    {/* VSEPR Geometry */}
                    <td className="py-2 px-3 text-[11px] text-slate-300">
                      <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                        {row.vseprGeometry}
                      </span>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-2 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {/* Render in 3D WebGL Viewport */}
                        <button
                          id={`row-load-3d-btn-${row.id}`}
                          onClick={() => handleLoadIn3D(row)}
                          disabled={isLoading}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            isIn3D
                              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30 ring-2 ring-cyan-400/50'
                              : 'bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/50 text-indigo-200 hover:text-white'
                          }`}
                          title={isIn3D ? t('formulaTable.actions.currentlyIn3D') : t('formulaTable.actions.loadIn3D')}
                        >
                          {isLoading ? (
                            <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" />
                          ) : (
                            <Box className="w-3 h-3" />
                          )}
                          <span className="text-[11px]">
                            {isIn3D ? t('formulaTable.actions.currentlyIn3D') : t('formulaTable.actions.loadIn3D')}
                          </span>
                        </button>

                        {/* Copy Formula */}
                        <button
                          onClick={() => handleCopyFormula(row)}
                          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                          title={t('formulaTable.actions.copyFormula')}
                        >
                          {copiedRowId === row.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Duplicate */}
                        <button
                          onClick={() => handleDuplicateRow(row.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                          title={t('formulaTable.actions.duplicate')}
                        >
                          <Layers className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDeleteRow(row.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-950/80 text-slate-500 hover:text-rose-400 transition-colors"
                          title={t('formulaTable.actions.delete')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info & Quick Stats Bar */}
      <div className="px-4 py-2.5 border-t border-slate-800/80 bg-slate-900/60 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-mono text-[11px]">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>
              {lang === 'es' ? 'Molécula activa en 3D:' : 'Active in 3D:'}{' '}
              <strong className="text-cyan-300 font-mono font-bold">{currentMolecule.name}</strong> ({currentMolecule.formula})
            </span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="text-slate-500">
            {lang === 'es'
              ? 'Consejo: Haz doble clic o pulsa "Cargar en 3D" en cualquier fila para renderizar su geometría'
              : 'Tip: Click "Load in 3D" on any row to render its molecular geometry'}
          </span>
        </div>
      </div>
    </div>
  );
};
