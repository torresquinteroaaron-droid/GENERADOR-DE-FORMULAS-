import React, { useState, useEffect } from 'react';
import { MoleculeData } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { 
  Sparkles, 
  Send, 
  Bot, 
  FlaskConical, 
  Loader2,
  Plus
} from 'lucide-react';

interface GeminiChemistAssistantProps {
  molecule: MoleculeData;
  onCustomMoleculeCreated?: (newMolecule: MoleculeData) => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export const GeminiChemistAssistant: React.FC<GeminiChemistAssistantProps> = ({
  molecule,
  onCustomMoleculeCreated,
}) => {
  const { t, lang } = useI18n();
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [moleculePrompt, setMoleculePrompt] = useState('');
  const [isGeneratingMolecule, setIsGeneratingMolecule] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Initialize initial message when molecule or language changes
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: lang === 'es'
          ? `¡Hola! Soy tu Químico Molecular con Inteligencia Artificial. Pregúntame sobre **${molecule.name}** (${molecule.formula}), sus firmas espectroscópicas (RMN, IR, UV-Vis), mecanismos de reacción, propiedades VSEPR o solicítame generar nuevas moléculas 3D.`
          : `Hello! I am your AI Molecular Chemist & Quantum Science Tutor. Ask me anything regarding **${molecule.name}** (${molecule.formula}), its spectroscopic signatures (NMR, IR, UV-Vis), reaction mechanisms, or generate new 3D molecules!`,
        timestamp: Date.now(),
      },
    ]);
  }, [molecule.name, molecule.formula, lang]);

  const quickPrompts = lang === 'es' ? [
    `Explica los desplazamientos químicos de RMN de ${molecule.name}`,
    `¿Cuáles son las vías metabólicas o de degradación para ${molecule.formula}?`,
    `¿Cómo interactúa ${molecule.name} con enzimas o receptores biológicos?`,
    `Describe la hibridación VSEPR y cálculo del momento dipolar`,
  ] : [
    `Explain the spectroscopic NMR chemical shifts of ${molecule.name}`,
    `What are the major metabolic or degradation pathways for ${molecule.formula}?`,
    `How does ${molecule.name} interact with biological enzymes/receptors?`,
    `Describe the VSEPR hybridization and dipole moment calculations`,
  ];

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || prompt;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: textToSend, timestamp: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moleculeName: molecule.name,
          formula: molecule.formula,
          smiles: molecule.smiles,
          iupacName: molecule.iupacName,
          prompt: textToSend,
          language: lang,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      const assistantMsg: Message = {
        role: 'assistant',
        content: data.analysis || (lang === 'es' ? 'Análisis generado con éxito.' : 'Analysis successfully generated.'),
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error('Gemini Chemist error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: lang === 'es'
            ? `⚠️ No se pudo completar el análisis de IA: ${err.message || 'Error de conexión'}.`
            : `⚠️ Could not complete AI analysis: ${err.message || 'Connection timeout'}.`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate3DMolecule = async () => {
    if (!moleculePrompt.trim() || isGeneratingMolecule) return;
    setIsGeneratingMolecule(true);
    setGenError(null);

    try {
      const response = await fetch('/api/gemini/generate-molecule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: moleculePrompt,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate 3D molecule: ${response.status}`);
      }

      const data = await response.json();
      if (data.molecule && onCustomMoleculeCreated) {
        onCustomMoleculeCreated(data.molecule);
        setMoleculePrompt('');
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: lang === 'es'
              ? `✨ Estructura 3D generada con éxito para **${data.molecule.name}** (${data.molecule.formula}) con ${data.molecule.atoms.length} átomos y ${data.molecule.bonds.length} enlaces covalentes.`
              : `✨ Successfully generated and rendered 3D structure for **${data.molecule.name}** (${data.molecule.formula}) with ${data.molecule.atoms.length} atoms and ${data.molecule.bonds.length} covalent bonds!`,
            timestamp: Date.now(),
          },
        ]);
      }
    } catch (err: any) {
      console.error('Molecule Generation error:', err);
      setGenError(err.message || (lang === 'es' ? 'No se pudo construir la molécula 3D' : 'Failed to construct 3D molecule'));
    } finally {
      setIsGeneratingMolecule(false);
    }
  };

  return (
    <div
      id="gemini-chemist-assistant-card"
      className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full text-slate-100"
    >
      {/* Assistant Header */}
      <div className="p-4 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <span>{lang === 'es' ? 'Científico Molecular Gemini AI' : 'Gemini AI Molecular Scientist'}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 font-mono border border-cyan-800/50">
                Gemini 2.5
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'es' ? 'Química Computacional & Tutoría Espectroscópica' : 'Computational Chemistry & Spectroscopic Tutor'}
            </p>
          </div>
        </div>
      </div>

      {/* Synthesis / 3D Molecule Creator Mini Bar */}
      <div className="p-3 bg-slate-950/60 border-b border-slate-800">
        <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1 mb-1.5">
          <Plus className="w-3 h-3" /> {lang === 'es' ? 'Sintetizar / Crear Molécula 3D con IA' : 'Synthesize / Build Custom 3D Molecule'}
        </span>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder={lang === 'es' ? 'ej. Ibuprofeno, Derivado de Serotonina, Metano, Penicilina...' : 'e.g. Ibuprofen, Serotonin derivative, Methane...'}
            value={moleculePrompt}
            onChange={(e) => setMoleculePrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate3DMolecule()}
            className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
          />
          <button
            onClick={handleGenerate3DMolecule}
            disabled={isGeneratingMolecule || !moleculePrompt.trim()}
            className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20 shrink-0"
          >
            {isGeneratingMolecule ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FlaskConical className="w-3.5 h-3.5" />}
            <span>{lang === 'es' ? 'Crear 3D' : 'Build 3D'}</span>
          </button>
        </div>
        {genError && <p className="text-[10px] text-rose-400 mt-1 font-mono">{genError}</p>}
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs leading-relaxed">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-lg bg-indigo-600/80 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div
              className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-cyan-600 text-white rounded-tr-none shadow-md shadow-cyan-600/20'
                  : 'bg-slate-950/80 text-slate-200 border border-slate-800 rounded-tl-none'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs italic p-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            <span>{lang === 'es' ? 'Gemini está calculando orbitales cuánticos y espectroscopía...' : 'Gemini is computing quantum orbitals & properties...'}</span>
          </div>
        )}
      </div>

      {/* Quick Prompts Carousel */}
      <div className="px-4 py-2 bg-slate-950/40 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/60 hover:border-cyan-400/60 text-[11px] text-slate-300 whitespace-nowrap transition-all shrink-0"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Message Box */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2">
        <input
          type="text"
          placeholder={lang === 'es' ? `Pregunta cualquier duda sobre ${molecule.name}...` : `Ask anything about ${molecule.name}...`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !prompt.trim()}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-all shadow-md shadow-indigo-600/30 shrink-0"
          title={lang === 'es' ? 'Enviar pregunta' : 'Send query'}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
