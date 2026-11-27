import React, { useState, useEffect } from 'react';
import { X, Key, Cpu, Sparkles, Check, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { getAIConfig, saveAIConfig } from '../services/aiService';

export default function ApiKeyModal({ isOpen, onClose, onSave }) {
  const [provider, setProvider] = useState('local');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const current = getAIConfig();
      setProvider(current.provider);
      setApiKey(current.apiKey);
      setModel(current.model);
      setSavedBanner(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const updated = saveAIConfig({
      provider,
      apiKey,
      model,
    });
    setSavedBanner(true);
    if (onSave) onSave(updated);
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const defaultModelPlaceholder =
    provider === 'gemini'
      ? 'gemini-2.0-flash'
      : provider === 'openai'
        ? 'gpt-4o-mini'
        : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in-up">
      <div className="w-full max-w-lg rounded-2xl bg-[#14171d] border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100 font-display">
                Post-Test AI Reasoning Engine
              </h2>
              <p className="text-xs text-zinc-400">
                Single API call on submit — keys stay strictly in your browser&apos;s localStorage.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Mode Selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Evaluation Provider
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setProvider('local')}
                className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all ${
                  provider === 'local'
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300'
                    : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span className="text-xs font-semibold">Local Neural</span>
                <span className="text-[10px] opacity-75">Free • Instant</span>
              </button>

              <button
                type="button"
                onClick={() => setProvider('gemini')}
                className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all ${
                  provider === 'gemini'
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                    : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-semibold">Google Gemini</span>
                <span className="text-[10px] opacity-75">Live JSON AI</span>
              </button>

              <button
                type="button"
                onClick={() => setProvider('openai')}
                className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all ${
                  provider === 'openai'
                    ? 'bg-sky-500/10 border-sky-500/50 text-sky-300'
                    : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-semibold">OpenAI</span>
                <span className="text-[10px] opacity-75">GPT-4o Mini</span>
              </button>
            </div>
          </div>

          {provider === 'local' ? (
            <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-4 text-xs text-zinc-300 space-y-1.5">
              <div className="flex items-center gap-2 font-medium text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                Zero-Cost High-Fidelity Simulator Active
              </div>
              <p className="text-zinc-400 leading-relaxed">
                Uses local lexical diversity, logical-connector scoring, semantic prompt matching, and anti-spam telemetry to compute your Coherence Score, Relevance, and Thought Archetype with zero API key needed.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  {provider === 'gemini' ? 'Google Gemini API Key' : 'OpenAI API Key'}
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={
                      provider === 'gemini' ? 'AIzaSy...' : 'sk-proj-...'
                    }
                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2.5 pr-10 text-sm font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-zinc-500">
                  If blank or offline, MindType seamlessly falls back to the local simulator.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Model Override <span className="text-zinc-500 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={defaultModelPlaceholder}
                  className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-3.5 py-2 text-sm font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-amber-500/60"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
            <span className="text-xs text-emerald-400 flex items-center gap-1.5">
              {savedBanner && (
                <>
                  <Check className="w-3.5 h-3.5" /> Configuration saved
                </>
              )}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/15"
              >
                Save Engine
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
