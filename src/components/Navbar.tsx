import React, { useState } from 'react';
import { MoleculeData, CollabState } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { 
  Atom, 
  Search, 
  Download, 
  Users, 
  Sliders, 
  Sparkles, 
  Glasses, 
  ChevronDown, 
  FlaskConical,
  Menu,
  X,
  Globe,
  FileSpreadsheet,
  Table as TableIcon
} from 'lucide-react';

interface NavbarProps {
  molecules: MoleculeData[];
  currentMolecule: MoleculeData;
  onSelectMolecule: (mol: MoleculeData) => void;
  collabState: CollabState;
  onOpenCollabModal: () => void;
  onOpenExportModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenARMode: () => void;
  onOpenFormulaModal: () => void;
  isFormulaTableOpen: boolean;
  onToggleFormulaTable: () => void;
  isAiDrawerOpen: boolean;
  onToggleAiDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  molecules,
  currentMolecule,
  onSelectMolecule,
  collabState,
  onOpenCollabModal,
  onOpenExportModal,
  onOpenSettingsModal,
  onOpenARMode,
  onOpenFormulaModal,
  isFormulaTableOpen,
  onToggleFormulaTable,
  isAiDrawerOpen,
  onToggleAiDrawer,
}) => {
  const { t, lang, setLang } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Pharmaceutical', 'Biomolecule', 'Nanotechnology', 'Inorganic', 'Organic'];

  const getCategoryLabel = (cat: string) => {
    if (cat === 'All') return t('common.all');
    const translated = t(`categories.${cat}`, cat);
    return translated || cat;
  };

  const filteredMolecules = molecules.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.formula.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <header
      id="main-app-header"
      className="w-full bg-slate-900/95 backdrop-blur-xl border-b border-slate-800/80 px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4 z-40 relative select-none"
    >
      {/* Brand & Logo */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/30 shrink-0">
          <Atom className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950 animate-[spin_12s_linear_infinite]" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <h1 className="font-extrabold text-sm sm:text-base lg:text-lg tracking-tight bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 bg-clip-text text-transparent">
              {t('common.appTitle')}
            </h1>
            <span className="text-[9px] sm:text-[10px] uppercase font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60">
              Lab 3D
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono hidden md:block">
            {t('common.appSubtitle')}
          </p>
        </div>
      </div>

      {/* Molecule Selector Dropdown with Search */}
      <div className="relative flex-1 max-w-sm hidden sm:block">
        <button
          id="molecule-selector-dropdown-btn"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full bg-slate-950/80 hover:bg-slate-950 border border-slate-700/80 hover:border-cyan-500/60 rounded-xl px-3 py-1.5 text-xs flex items-center justify-between text-slate-200 transition-all shadow-inner"
        >
          <div className="flex items-center gap-2 truncate">
            <FlaskConical className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="font-bold text-slate-100 truncate">{currentMolecule.name}</span>
            <span className="font-mono text-cyan-300 text-[10px] px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800 shrink-0">
              {currentMolecule.formula}
            </span>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div
            id="molecule-dropdown-list"
            className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Search Input */}
            <div className="p-3 border-b border-slate-800 bg-slate-950/60 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={t('nav.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
                autoFocus
              />
            </div>

            {/* Category Filter Pills */}
            <div className="p-2 bg-slate-950/40 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-colors shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>

            {/* Molecule Items List */}
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {searchQuery.trim() && (
                <button
                  id="dropdown-generate-custom-formula-btn"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    onOpenFormulaModal();
                  }}
                  className="w-full p-2.5 rounded-xl text-left flex items-center justify-between text-xs bg-indigo-950/60 hover:bg-indigo-900/80 border border-indigo-500/50 text-indigo-200 transition-all mb-1.5"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-100">{t('nav.generateForQuery')}</span>
                      <span className="text-[11px] text-indigo-300 block font-mono">
                        "{searchQuery.trim()}"
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded-full bg-indigo-900 text-indigo-300 border border-indigo-700 shrink-0">
                    {t('nav.formulaTo3d')}
                  </span>
                </button>
              )}

              {filteredMolecules.length === 0 && !searchQuery.trim() ? (
                <div className="text-center py-6 text-slate-500 text-xs italic">
                  {t('nav.noResults')}
                </div>
              ) : (
                filteredMolecules.map((mol) => (
                  <button
                    key={mol.id}
                    onClick={() => {
                      onSelectMolecule(mol);
                      setIsDropdownOpen(false);
                      setSearchQuery('');
                    }}
                    className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between text-xs transition-all ${
                      mol.id === currentMolecule.id
                        ? 'bg-cyan-950/60 border border-cyan-500 text-cyan-300 font-bold'
                        : 'text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-cyan-400" />
                      <div>
                        <div className="font-semibold text-slate-100">{mol.name}</div>
                        <div className="text-[11px] text-slate-400">{mol.iupacName}</div>
                      </div>
                    </div>
                    <div className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                      {mol.formula}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons Hub */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Chemical Formula Table Toggle Button */}
        <button
          id="nav-formula-table-btn"
          onClick={onToggleFormulaTable}
          className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border shrink-0 ${
            isFormulaTableOpen
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/25 ring-2 ring-cyan-400/40'
              : 'bg-slate-950/80 hover:bg-slate-850 border-slate-800 hover:border-cyan-500/50 text-cyan-300 hover:text-white'
          }`}
          title={t('formulaTable.toggleButtonTooltip')}
        >
          <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden md:inline font-bold">{t('formulaTable.toggleButton')}</span>
          <span className="md:hidden font-bold">{lang === 'es' ? 'Tabla' : 'Table'}</span>
        </button>

        {/* Chemical Formula to 3D Button */}
        <button
          id="nav-formula-to-3d-btn"
          onClick={onOpenFormulaModal}
          className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-gradient-to-r from-indigo-500 via-sky-500 to-cyan-400 hover:from-indigo-400 hover:to-cyan-300 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 sm:gap-2 shadow-lg shadow-cyan-500/20 transition-all active:scale-95 shrink-0"
          title={t('nav.formulaTo3dTooltip')}
        >
          <Sparkles className="w-3.5 h-3.5 text-slate-950 shrink-0" />
          <span className="font-extrabold">{t('nav.formulaTo3d')}</span>
        </button>

        {/* Language Switcher Pill (ES / EN) */}
        <button
          id="nav-language-switcher-btn"
          onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
          className="px-2.5 py-1.5 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-mono font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shrink-0"
          title="Cambiar idioma / Switch language"
        >
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span className="uppercase">{lang}</span>
        </button>

        {/* AR Virtual Lab Button */}
        <button
          id="nav-ar-lab-mode-btn"
          onClick={onOpenARMode}
          className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all hidden md:flex shrink-0"
          title={t('nav.arModeTooltip')}
        >
          <Glasses className="w-4 h-4 text-cyan-400" />
          <span className="hidden xl:inline">{t('common.arLab')}</span>
        </button>

        {/* Real-Time Multi-User Collaboration Pill */}
        <button
          id="nav-collab-room-btn"
          onClick={onOpenCollabModal}
          className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold items-center gap-2 transition-all border hidden sm:flex shrink-0 ${
            collabState.isConnected
              ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/10'
              : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
          title={t('nav.collabTooltip')}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              collabState.isConnected ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
            }`}
          />
          <Users className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">
            {collabState.isConnected ? `${collabState.users.length + 1}` : t('common.collab')}
          </span>
        </button>

        {/* Gemini AI Chemist Toggle */}
        <button
          id="nav-gemini-ai-btn"
          onClick={onToggleAiDrawer}
          className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border shrink-0 ${
            isAiDrawerOpen
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
              : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
          title={t('nav.aiAssistantTooltip')}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden lg:inline">{t('common.aiAssistant')}</span>
        </button>

        {/* 3D Industrial Export Button (Desktop) */}
        <button
          id="nav-export-btn"
          onClick={onOpenExportModal}
          className="p-2 sm:p-2.5 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-colors hidden sm:block shrink-0"
          title={t('nav.exportTooltip')}
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Settings Button (Desktop) */}
        <button
          id="nav-settings-btn"
          onClick={onOpenSettingsModal}
          className="p-2 sm:p-2.5 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-colors hidden sm:block shrink-0"
          title={t('nav.settingsTooltip')}
        >
          <Sliders className="w-4 h-4" />
        </button>

        {/* Mobile Burger Menu Button */}
        <button
          id="nav-mobile-menu-toggle-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl transition-colors sm:hidden shrink-0"
          aria-label={t('nav.mobileMenu')}
        >
          {isMobileMenuOpen ? <X className="w-4 h-4 text-rose-400" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer Dropdown Menu */}
      {isMobileMenuOpen && (
        <div
          id="nav-mobile-drawer"
          className="absolute top-full left-0 right-0 bg-slate-900/98 border-b border-slate-800 p-4 shadow-2xl backdrop-blur-2xl z-50 flex flex-col gap-3 animate-in slide-in-from-top duration-200 sm:hidden"
        >
          {/* Search bar inside mobile drawer */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <Search className="w-4 h-4 text-cyan-400" />
              <input
                type="text"
                placeholder={t('nav.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
            </div>
            {searchQuery.trim() && (
              <div className="max-h-48 overflow-y-auto space-y-1 p-1 bg-slate-950/50 rounded-xl border border-slate-800">
                {filteredMolecules.map((mol) => (
                  <button
                    key={mol.id}
                    onClick={() => {
                      onSelectMolecule(mol);
                      setIsMobileMenuOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full p-2 rounded-lg text-left text-xs flex items-center justify-between text-slate-200 hover:bg-slate-800"
                  >
                    <span className="font-semibold">{mol.name}</span>
                    <span className="font-mono text-[10px] text-cyan-400">{mol.formula}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Action Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onToggleFormulaTable();
              }}
              className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                isFormulaTableOpen
                  ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300'
                  : 'bg-slate-950/80 border-slate-800 hover:border-cyan-500/50 text-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
              <span>{t('formulaTable.toggleButton')}</span>
            </button>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenFormulaModal();
              }}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-indigo-500/50 flex items-center gap-2.5 text-slate-200"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>{t('nav.formulaTo3d')}</span>
            </button>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenARMode();
              }}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/50 flex items-center gap-2.5 text-slate-200"
            >
              <Glasses className="w-4 h-4 text-cyan-400" />
              <span>{t('common.arLab')}</span>
            </button>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenCollabModal();
              }}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 flex items-center gap-2.5 text-slate-200"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>{t('common.collab')}</span>
            </button>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenExportModal();
              }}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-sky-500/50 flex items-center gap-2.5 text-slate-200"
            >
              <Download className="w-4 h-4 text-sky-400" />
              <span>{t('common.export')}</span>
            </button>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenSettingsModal();
              }}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 flex items-center gap-2.5 text-slate-200"
            >
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>{t('common.settings')}</span>
            </button>
          </div>

          {/* Language Selector in Mobile Menu */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>{t('common.language')}:</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setLang('es')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  lang === 'es'
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                Español
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  lang === 'en'
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

