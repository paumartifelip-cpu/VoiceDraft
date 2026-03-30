/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AudioRecorder } from './components/AudioRecorder';
import { DocumentEditor } from './components/DocumentEditor';
import { DocumentData, AppState } from './types';
import { processVoiceNote } from './services/geminiService';
import { Mic, FileText, History, Settings, LogOut, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [state, setState] = useState<AppState>({
    isRecording: false,
    isProcessing: false,
    transcription: '',
    extractedData: null,
    error: null,
  });

  const handleAudioCaptured = async (base64: string, mimeType: string) => {
    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    try {
      const data = await processVoiceNote(base64, mimeType);
      setState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        extractedData: data 
      }));
    } catch (err) {
      console.error("Error processing audio:", err);
      setState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        error: "No pudimos procesar tu audio. Intenta hablar más claro o subir un archivo diferente." 
      }));
    }
  };

  const handleReset = () => {
    setState({
      isRecording: false,
      isProcessing: false,
      transcription: '',
      extractedData: null,
      error: null,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar Navigation (Desktop) */}
      <aside className="fixed left-0 top-0 h-full w-20 bg-white border-r border-slate-200 hidden lg:flex flex-col items-center py-8 space-y-8 z-50">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <Sparkles className="w-6 h-6" />
        </div>
        <nav className="flex-1 flex flex-col space-y-6">
          <button className="p-3 bg-indigo-50 text-indigo-600 rounded-xl transition-all">
            <Mic className="w-6 h-6" />
          </button>
          <button className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
            <History className="w-6 h-6" />
          </button>
          <button className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
            <Settings className="w-6 h-6" />
          </button>
        </nav>
        <button className="p-3 text-slate-400 hover:text-red-500 transition-all">
          <LogOut className="w-6 h-6" />
        </button>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-20 p-4 md:p-8 lg:p-12 max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-slate-900">VoiceDraft AI</h1>
            <p className="text-slate-500 font-medium">Tu asistente de documentos inteligente</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-bold text-slate-900">Pau Martí</p>
              <p className="text-xs text-slate-500">Plan Pro</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-white shadow-sm" />
          </div>
        </header>

        <AnimatePresence mode="wait">
          {!state.extractedData ? (
            <motion.div
              key="recording-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center space-y-12 py-12"
            >
              <div className="max-w-md w-full">
                <AudioRecorder 
                  onAudioCaptured={handleAudioCaptured} 
                  isProcessing={state.isProcessing} 
                />
              </div>

              {state.error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-3 bg-red-50 text-red-600 p-4 rounded-2xl border border-red-100 max-w-md"
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm font-medium">{state.error}</p>
                </motion.div>
              )}

              {/* Tips Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-12">
                {[
                  { title: "Sé específico", desc: "Menciona cantidades, precios y nombres claramente.", icon: CheckCircle2 },
                  { title: "Sin guiones", desc: "Habla con naturalidad, la IA entiende el contexto.", icon: CheckCircle2 },
                  { title: "Revisa al final", desc: "Podrás editar todo antes de generar el PDF.", icon: CheckCircle2 },
                ].map((tip, idx) => (
                  <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-4">
                    <tip.icon className="w-5 h-5 text-indigo-500 mt-1" />
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-800">{tip.title}</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{tip.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="editor-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex justify-center"
            >
              <DocumentEditor 
                data={state.extractedData} 
                onUpdate={(data) => setState(prev => ({ ...prev, extractedData: data }))}
                onReset={handleReset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 flex justify-around py-4 lg:hidden z-50">
        <button className="p-2 text-indigo-600">
          <Mic className="w-6 h-6" />
        </button>
        <button className="p-2 text-slate-400">
          <History className="w-6 h-6" />
        </button>
        <button className="p-2 text-slate-400">
          <Settings className="w-6 h-6" />
        </button>
      </nav>
    </div>
  );
}
