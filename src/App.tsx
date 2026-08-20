import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MOLECULES_DATABASE } from './data/molecules';
import { 
  MoleculeData, 
  ViewerSettings, 
  MeasurementMode, 
  Atom, 
  CollabState, 
  CollabUser
} from './types';
import { Navbar } from './components/Navbar';
import { MolecularCanvas } from './components/MolecularCanvas';
import { MoleculeInspectorPanel } from './components/MoleculeInspectorPanel';
import { ARLaboratoryView } from './components/ARLaboratoryView';
import { ExportModal } from './components/ExportModal';
import { CollaborationRoomModal } from './components/CollaborationRoomModal';
import { SettingsModal } from './components/SettingsModal';
import { GeminiChemistAssistant } from './components/GeminiChemistAssistant';
import { FormulaTo3DModal } from './components/FormulaTo3DModal';
import { ChemicalFormulaTable } from './components/ChemicalFormulaTable';
import { TableDockMode } from './types';
import { useI18n } from './i18n/I18nContext';
import { 
  Sparkles, 
  X, 
  PanelRight,
  FileSpreadsheet
} from 'lucide-react';

export function App() {
  const { t, lang } = useI18n();

  // Molecular Explorer State
  const [molecules, setMolecules] = useState<MoleculeData[]>(MOLECULES_DATABASE);
  const [currentMolecule, setCurrentMolecule] = useState<MoleculeData>(MOLECULES_DATABASE[0]);
  const [selectedAtom, setSelectedAtom] = useState<Atom | null>(null);
  const [measurementMode, setMeasurementMode] = useState<MeasurementMode>('none');
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const [isMobileInspectorOpen, setIsMobileInspectorOpen] = useState(false);

  // Formula Table & Formula to 3D State
  const [isFormulaTableOpen, setIsFormulaTableOpen] = useState(true);
  const [formulaTableDockMode, setFormulaTableDockMode] = useState<TableDockMode>('bottom_dock');
  const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ title: string; desc: string } | null>(null);

  // Modals & Drawers state
  const [isArOpen, setIsArOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCollabOpen, setIsCollabOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

  // Viewer 3D & Physics settings
  const [settings, setSettings] = useState<ViewerSettings>({
    representation: 'ballAndStick',
    colorScheme: 'cpk',
    showBonds: true,
    atomScale: 1.0,
    bondScale: 1.0,
    autoRotate: true,
    rotateSpeed: 1.0,
    vibrationActive: false,
    vibrationFrequency: 1.0,
    vibrationAmplitude: 0.5,
    vibrationModeIndex: 0,
    clippingPlane: false,
    clippingDistance: 0,
    theme: 'dark',
    lighting: 'studio',
    bloom: true,
    ambientOcclusion: true,
  });

  const handleUpdateSettings = (newSettings: Partial<ViewerSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Real-time Multi-User Collaborative State & WebSocket Client
  const [collabState, setCollabState] = useState<CollabState>({
    roomId: null,
    currentUser: {
      id: `usr_${Math.random().toString(36).substring(2, 8)}`,
      name: 'Guest Scientist',
      color: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`,
      isPresenter: false,
    },
    users: [],
    messages: [],
    isConnected: false,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const [remoteCameraState, setRemoteCameraState] = useState<{
    position: [number, number, number];
    target: [number, number, number];
  } | null>(null);

  // Initialize or connect WebSocket for Room
  const handleJoinRoom = useCallback((roomId: string, userName: string, isPresenter: boolean) => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setCollabState((prev) => ({
          ...prev,
          roomId,
          currentUser: { ...prev.currentUser, name: userName, isPresenter },
          isConnected: true,
        }));

        ws.send(
          JSON.stringify({
            type: 'JOIN_ROOM',
            roomId,
            user: {
              id: collabState.currentUser.id,
              name: userName,
              color: collabState.currentUser.color,
              isPresenter,
            },
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          switch (data.type) {
            case 'ROOM_STATE': {
              const otherUsers = (data.users || []).filter(
                (u: CollabUser) => u.id !== collabState.currentUser.id
              );
              setCollabState((prev) => ({ ...prev, users: otherUsers }));
              if (data.activeMoleculeId) {
                const mol = molecules.find((m) => m.id === data.activeMoleculeId);
                if (mol) setCurrentMolecule(mol);
              }
              break;
            }
            case 'USER_JOINED': {
              if (data.user.id !== collabState.currentUser.id) {
                setCollabState((prev) => ({
                  ...prev,
                  users: [...prev.users.filter((u) => u.id !== data.user.id), data.user],
                }));
              }
              break;
            }
            case 'USER_LEFT': {
              setCollabState((prev) => ({
                ...prev,
                users: prev.users.filter((u) => u.id !== data.userId),
              }));
              break;
            }
            case 'POINTER_UPDATE': {
              setCollabState((prev) => ({
                ...prev,
                users: prev.users.map((u) =>
                  u.id === data.userId ? { ...u, pointerPos: data.pointerPos, hoveredAtomId: data.hoveredAtomId } : u
                ),
              }));
              break;
            }
            case 'CAMERA_BROADCAST': {
              setRemoteCameraState(data.cameraState);
              break;
            }
            case 'MOLECULE_SYNC': {
              const mol = molecules.find((m) => m.id === data.moleculeId);
              if (mol) setCurrentMolecule(mol);
              break;
            }
            case 'CHAT_MESSAGE': {
              setCollabState((prev) => ({
                ...prev,
                messages: [...prev.messages, data.message],
              }));
              break;
            }
          }
        } catch (e) {
          console.error('Error parsing collab WS message:', e);
        }
      };

      ws.onclose = () => {
        setCollabState((prev) => ({ ...prev, isConnected: false, users: [] }));
      };
    } catch (err) {
      console.warn('WebSocket connection not available in local mock fallback:', err);
      setCollabState((prev) => ({
        ...prev,
        roomId,
        currentUser: { ...prev.currentUser, name: userName, isPresenter },
        isConnected: true,
        users: [
          {
            id: 'sim_1',
            name: 'Dr. Turing (Cambridge)',
            color: '#38BDF8',
            isPresenter: false,
            pointerPos: { x: 1.2, y: 0.5, z: 0 },
          },
        ],
      }));
    }
  }, [collabState.currentUser, molecules]);

  const handleLeaveRoom = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setCollabState((prev) => ({
      ...prev,
      roomId: null,
      isConnected: false,
      users: [],
    }));
  };

  const handleTogglePresenter = (isPresenter: boolean) => {
    setCollabState((prev) => ({
      ...prev,
      currentUser: { ...prev.currentUser, isPresenter },
    }));
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'SET_PRESENTER',
          isPresenter,
        })
      );
    }
  };

  const handleSendChatMessage = (text: string) => {
    const msg = {
      id: `msg_${Date.now()}`,
      userId: collabState.currentUser.id,
      userName: collabState.currentUser.name,
      userColor: collabState.currentUser.color || '#38BDF8',
      text,
      timestamp: Date.now(),
    };

    setCollabState((prev) => ({
      ...prev,
      messages: [...prev.messages, msg],
    }));

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'CHAT_MESSAGE',
          message: msg,
        })
      );
    }
  };

  const handlePointerMove = (pos: { x: number; y: number; z: number } | null, hoveredAtomId: string | null) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && collabState.isConnected) {
      wsRef.current.send(
        JSON.stringify({
          type: 'POINTER_MOVE',
          pointerPos: pos,
          hoveredAtomId,
        })
      );
    }
  };

  const handleSelectMolecule = (mol: MoleculeData) => {
    setCurrentMolecule(mol);
    setSelectedAtom(null);
    setMeasurementMode('none');

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && collabState.isConnected) {
      wsRef.current.send(
        JSON.stringify({
          type: 'SELECT_MOLECULE',
          moleculeId: mol.id,
        })
      );
    }
  };

  const handleCustomMoleculeCreated = (newMol: MoleculeData) => {
    setMolecules((prev) => [newMol, ...prev]);
    setCurrentMolecule(newMol);
  };

  // Handle Molecule Generated from Chemical Formula
  const handleFormulaMoleculeGenerated = (mol: MoleculeData, summary: string) => {
    // Add to molecules database if not already in list
    if (!molecules.some((m) => m.id === mol.id || (m.formula === mol.formula && m.name === mol.name))) {
      setMolecules((prev) => [mol, ...prev]);
    }
    setCurrentMolecule(mol);
    setSelectedAtom(null);
    setToastMessage({
      title: `Estructura 3D Generada: ${mol.name} (${mol.formula})`,
      desc: summary,
    });
    setTimeout(() => {
      setToastMessage(null);
    }, 6000);
  };

  const handleSelectFromFormulaTable = (mol: MoleculeData, source?: string) => {
    if (!molecules.some((m) => m.id === mol.id || (m.formula === mol.formula && m.name === mol.name))) {
      setMolecules((prev) => [mol, ...prev]);
    }
    setCurrentMolecule(mol);
    setSelectedAtom(null);
    setToastMessage({
      title: `${lang === 'es' ? 'Molécula 3D Cargada' : '3D Molecule Loaded'}: ${mol.name} (${mol.formula})`,
      desc: source ? `Fuente: ${source}` : (lang === 'es' ? 'Geometría VSEPR y enlaces generados con éxito' : 'VSEPR geometry & bonds generated successfully'),
    });
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  return (
    <div
      id="app-root-container"
      className="w-full h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans select-none"
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          id="app-formula-toast-notification"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[90%] bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/90 border border-cyan-500/60 p-4 rounded-2xl shadow-2xl backdrop-blur-xl flex items-start justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="w-4 h-4 text-slate-950" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-cyan-300">{toastMessage.title}</h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{toastMessage.desc}</p>
            </div>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Main Navigation Header */}
      <Navbar
        molecules={molecules}
        currentMolecule={currentMolecule}
        onSelectMolecule={handleSelectMolecule}
        collabState={collabState}
        onOpenCollabModal={() => setIsCollabOpen(true)}
        onOpenExportModal={() => setIsExportOpen(true)}
        onOpenSettingsModal={() => setIsSettingsOpen(true)}
        onOpenARMode={() => setIsArOpen(true)}
        onOpenFormulaModal={() => setIsFormulaModalOpen(true)}
        isFormulaTableOpen={isFormulaTableOpen}
        onToggleFormulaTable={() => setIsFormulaTableOpen(!isFormulaTableOpen)}
        isAiDrawerOpen={isAiDrawerOpen}
        onToggleAiDrawer={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
      />

      {/* Main Workspace Stage: 3D MOLECULAR INSPECTOR & MODELING */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className={`w-full h-full flex p-2 sm:p-3 lg:p-4 gap-2 sm:gap-3 lg:gap-4 overflow-hidden relative ${
          isFormulaTableOpen && formulaTableDockMode === 'bottom_dock' ? 'pb-72 md:pb-80' : ''
        }`}>
          {/* Central 3D WebGL Canvas Viewport */}
          <section className="flex-1 h-full min-w-0 flex flex-col relative rounded-2xl overflow-hidden shadow-2xl">
            <MolecularCanvas
              molecule={currentMolecule}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              measurementMode={measurementMode}
              onSetMeasurementMode={setMeasurementMode}
              selectedAtom={selectedAtom}
              onSelectAtom={setSelectedAtom}
              collabUsers={collabState.users}
              onPointerMove={handlePointerMove}
              remoteCameraState={remoteCameraState}
            />

            {/* Quick Toggle Floating Button for Formula Table on Canvas */}
            {!isFormulaTableOpen && (
              <button
                id="floating-formula-table-btn"
                onClick={() => setIsFormulaTableOpen(true)}
                className="absolute bottom-4 left-4 z-20 px-3 py-2 bg-slate-900/90 hover:bg-slate-850 border border-cyan-500/50 hover:border-cyan-400 text-cyan-300 font-bold rounded-2xl text-xs flex items-center gap-2 shadow-xl shadow-cyan-500/10 backdrop-blur-md active:scale-95 transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                <span>{t('formulaTable.toggleButton')}</span>
              </button>
            )}

            {/* Mobile Floating Trigger for Inspector Panel */}
            <button
              id="mobile-inspector-toggle-btn"
              onClick={() => setIsMobileInspectorOpen(true)}
              className="md:hidden absolute bottom-4 right-4 z-20 px-3 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-bold rounded-2xl text-xs flex items-center gap-1.5 shadow-xl shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <PanelRight className="w-4 h-4" />
              <span>{lang === 'es' ? 'Propiedades' : 'Inspector'}</span>
            </button>
          </section>

          {/* Desktop Right Chemical Properties Inspector Side Panel */}
          {isInspectorOpen && (
            <section className="hidden md:flex shrink-0 h-full">
              <MoleculeInspectorPanel
                molecule={currentMolecule}
                selectedAtom={selectedAtom}
                onClearSelectedAtom={() => setSelectedAtom(null)}
                onOpenFormulaModal={() => setIsFormulaModalOpen(true)}
              />
            </section>
          )}

          {/* Mobile Bottom/Drawer Inspector Sheet */}
          {isMobileInspectorOpen && (
            <div className="md:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col justify-end animate-in fade-in duration-200">
              <div className="bg-slate-900 border-t border-slate-700/80 rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden text-slate-100">
                <div className="p-3 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                    <PanelRight className="w-4 h-4" />
                    {lang === 'es' ? 'Inspector de Propiedades Químicas' : 'Chemical Properties Inspector'}
                  </span>
                  <button
                    onClick={() => setIsMobileInspectorOpen(false)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  <MoleculeInspectorPanel
                    molecule={currentMolecule}
                    selectedAtom={selectedAtom}
                    onClearSelectedAtom={() => setSelectedAtom(null)}
                    onOpenFormulaModal={() => {
                      setIsMobileInspectorOpen(false);
                      setIsFormulaModalOpen(true);
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Chemical Formula Table Component */}
        <ChemicalFormulaTable
          isOpen={isFormulaTableOpen}
          onClose={() => setIsFormulaTableOpen(false)}
          currentMolecule={currentMolecule}
          onSelectMolecule={handleSelectFromFormulaTable}
          onOpenFormulaModal={() => setIsFormulaModalOpen(true)}
          dockMode={formulaTableDockMode}
          setDockMode={setFormulaTableDockMode}
        />

        {/* Gemini AI Chemist Assistant Drawer */}
        {isAiDrawerOpen && (
          <section className="absolute right-2 sm:right-4 top-2 sm:top-4 bottom-2 sm:bottom-4 w-[95%] sm:w-full max-w-md z-30 animate-in slide-in-from-right duration-200 shadow-2xl">
            <div className="h-full relative">
              <button
                onClick={() => setIsAiDrawerOpen(false)}
                className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-white bg-slate-950/60 rounded-xl z-10 sm:hidden"
              >
                <X className="w-4 h-4" />
              </button>
              <GeminiChemistAssistant
                molecule={currentMolecule}
                onCustomMoleculeCreated={handleCustomMoleculeCreated}
              />
            </div>
          </section>
        )}
      </main>

      {/* Chemical Formula to 3D Generation Modal */}
      <FormulaTo3DModal
        isOpen={isFormulaModalOpen}
        onClose={() => setIsFormulaModalOpen(false)}
        onMoleculeGenerated={handleFormulaMoleculeGenerated}
      />

      {/* Augmented Reality Virtual Lab Mode Overlay */}
      {isArOpen && (
        <ARLaboratoryView
          molecule={currentMolecule}
          settings={settings}
          onClose={() => setIsArOpen(false)}
        />
      )}

      {/* Industrial 3D Export Modal */}
      {isExportOpen && (
        <ExportModal
          molecule={currentMolecule}
          settings={settings}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      {/* Live Collaboration Room Modal */}
      {isCollabOpen && (
        <CollaborationRoomModal
          collabState={collabState}
          onJoinRoom={handleJoinRoom}
          onLeaveRoom={handleLeaveRoom}
          onTogglePresenter={handleTogglePresenter}
          onSendMessage={handleSendChatMessage}
          onClose={() => setIsCollabOpen(false)}
        />
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
