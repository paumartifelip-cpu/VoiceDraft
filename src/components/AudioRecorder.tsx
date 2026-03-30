import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface AudioRecorderProps {
  onAudioCaptured: (base64: string, mimeType: string) => void;
  isProcessing: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onAudioCaptured, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          onAudioCaptured(base64, 'audio/webm');
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("No se pudo acceder al micrófono. Por favor, revisa los permisos.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        onAudioCaptured(base64, file.type);
      };
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6 bg-white rounded-3xl shadow-xl border border-slate-100">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-800">Dicta tu documento</h2>
        <p className="text-slate-500 text-sm">Explica lo que necesitas y la IA hará el resto</p>
      </div>

      <div className="relative flex items-center justify-center">
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center space-y-4"
            >
              <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              </div>
              <span className="text-indigo-600 font-medium animate-pulse">Procesando audio...</span>
            </motion.div>
          ) : isRecording ? (
            <motion.button
              key="recording"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={stopRecording}
              className="w-24 h-24 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-200 animate-pulse-slow"
            >
              <Square className="w-8 h-8 text-white fill-current" />
            </motion.button>
          ) : (
            <motion.button
              key="idle"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={startRecording}
              className="w-24 h-24 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors"
            >
              <Mic className="w-10 h-10 text-white" />
            </motion.button>
          )}
        </AnimatePresence>

        {isRecording && (
          <div className="absolute -bottom-8 text-red-500 font-mono font-bold text-lg">
            {formatTime(recordingTime)}
          </div>
        )}
      </div>

      {!isRecording && !isProcessing && (
        <label className="flex items-center space-x-2 text-slate-400 hover:text-indigo-600 cursor-pointer transition-colors text-sm">
          <Upload className="w-4 h-4" />
          <span>O sube un archivo de audio</span>
          <input type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
        </label>
      )}
    </div>
  );
};
