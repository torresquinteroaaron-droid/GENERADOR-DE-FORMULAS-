import React, { useState } from 'react';
import { CollabState, CollabUser } from '../types';
import { 
  Users, 
  X, 
  Copy, 
  Check, 
  Radio, 
  Send, 
  Sparkles, 
  ShieldCheck, 
  Video, 
  Eye,
  MessageSquare
} from 'lucide-react';

interface CollaborationRoomModalProps {
  collabState: CollabState;
  onJoinRoom: (roomId: string, userName: string, isPresenter: boolean) => void;
  onLeaveRoom: () => void;
  onTogglePresenter: (isPresenter: boolean) => void;
  onSendMessage: (text: string) => void;
  onClose: () => void;
}

export const CollaborationRoomModal: React.FC<CollaborationRoomModalProps> = ({
  collabState,
  onJoinRoom,
  onLeaveRoom,
  onTogglePresenter,
  onSendMessage,
  onClose,
}) => {
  const [roomInput, setRoomInput] = useState(collabState.roomId || 'CHEM-LAB-101');
  const [nameInput, setNameInput] = useState(collabState.currentUser.name || 'Scientist');
  const [isPresenterInput, setIsPresenterInput] = useState(collabState.currentUser.isPresenter || false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  const handleCopyInvite = () => {
    const invite = `${window.location.origin}?room=${collabState.roomId || roomInput}`;
    navigator.clipboard.writeText(invite);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomInput.trim() || !nameInput.trim()) return;
    onJoinRoom(roomInput.trim().toUpperCase(), nameInput.trim(), isPresenterInput);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    onSendMessage(chatMessage.trim());
    setChatMessage('');
  };

  return (
    <div
      id="collab-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        id="collab-modal-card"
        className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100">Live Multi-User Collaborative Lab</h3>
              <p className="text-xs text-slate-400">
                Synchronize 3D molecular views, laser pointer coordinates, and research notes in real time.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {!collabState.isConnected ? (
            /* Join Room Form */
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Lab Room Identifier</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                    placeholder="e.g. LAB-401 or QUANTUM-1"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 font-mono focus:border-cyan-400 focus:outline-none uppercase"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setRoomInput(`LAB-${Math.floor(1000 + Math.random() * 9000)}`)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-xl text-slate-300 transition-colors"
                  >
                    Generate Random
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Your Researcher / Student Name</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Dr. Rosalind Franklin"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  required
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <label className="text-xs font-semibold text-slate-300 block">Session Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPresenterInput(false)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      !isPresenterInput
                        ? 'bg-cyan-950/40 border-cyan-500 text-slate-100 font-semibold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold text-cyan-300">Student / Explorer</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Explore 3D coordinates & interact freely</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPresenterInput(true)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isPresenterInput
                        ? 'bg-indigo-950/40 border-indigo-500 text-slate-100 font-semibold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold text-indigo-300">Lab Presenter / Lead</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Broadcast camera angles to all members</div>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-lg shadow-cyan-500/25 active:scale-98"
              >
                Join Collaborative Lab Session
              </button>
            </form>
          ) : (
            /* Active Connected Room */
            <div className="space-y-4">
              {/* Room Stats Bar */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Active Room</span>
                  <span className="text-base font-mono font-bold text-cyan-400">{collabState.roomId}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyInvite}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Invite Copied' : 'Copy Invite Link'}</span>
                  </button>
                  <button
                    onClick={onLeaveRoom}
                    className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/60 text-xs font-medium rounded-lg transition-colors"
                  >
                    Leave
                  </button>
                </div>
              </div>

              {/* Presenter Mode Switch */}
              <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
                  <div>
                    <div className="text-xs font-bold text-indigo-200">Presenter Broadcasting</div>
                    <div className="text-[11px] text-slate-400">
                      {collabState.currentUser.isPresenter
                        ? 'You are broadcasting your 3D camera angle to all members.'
                        : 'Following session presenter.'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onTogglePresenter(!collabState.currentUser.isPresenter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    collabState.currentUser.isPresenter
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {collabState.currentUser.isPresenter ? 'Broadcasting ON' : 'Take Presenter'}
                </button>
              </div>

              {/* Active User Roster */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 block">
                  Connected Researchers ({collabState.users.length + 1})
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {/* Current User */}
                  <div className="p-2 rounded-xl bg-slate-950 border border-cyan-500/50 flex items-center gap-2 text-xs">
                    <div
                      className="w-3 h-3 rounded-full shadow-sm"
                      style={{ backgroundColor: collabState.currentUser.color || '#38BDF8' }}
                    />
                    <div className="truncate">
                      <span className="font-semibold text-slate-100">{collabState.currentUser.name}</span>
                      <span className="text-[10px] text-cyan-400 block font-mono">
                        (You {collabState.currentUser.isPresenter ? '• Host' : ''})
                      </span>
                    </div>
                  </div>

                  {/* Remote Users */}
                  {collabState.users.map((u) => (
                    <div
                      key={u.id}
                      className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs"
                    >
                      <div
                        className="w-3 h-3 rounded-full shadow-sm"
                        style={{ backgroundColor: u.color || '#F43F5E' }}
                      />
                      <div className="truncate">
                        <span className="font-semibold text-slate-200">{u.name}</span>
                        {u.isPresenter && (
                          <span className="text-[10px] text-indigo-400 block font-mono">Presenter</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Collaborative Chat & Observation Notes */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" /> Lab Discussion Stream
                </span>
                <div className="h-32 overflow-y-auto p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs">
                  {collabState.messages.length === 0 ? (
                    <div className="text-slate-500 text-center py-6 italic text-[11px]">
                      No messages yet. Send an observation or note!
                    </div>
                  ) : (
                    collabState.messages.map((msg) => (
                      <div key={msg.id} className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <span className="font-bold" style={{ color: msg.userColor }}>
                            {msg.userName}
                          </span>
                          <span className="text-slate-500">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-slate-200 pl-1">{msg.text}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendChat} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Type an observation or bond note..."
                    className="flex-1 bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
