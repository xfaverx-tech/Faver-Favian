
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { APP_MODELS, SYSTEM_INSTRUCTION } from '../constants';

const LiveTutor: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [transcription, setTranscription] = useState<string[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decodeBase64 = (base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let ch = 0; ch < numChannels; ch++) {
      const channelData = buffer.getChannelData(ch);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + ch] / 32768.0;
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setStatus('idle');
    setIsActive(false);
  }, []);

  const startSession = async () => {
    try {
      setStatus('connecting');
      setIsActive(true);
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioCtx;
      const outputNode = audioCtx.createGain();
      outputNode.connect(audioCtx.destination);
      outputNodeRef.current = outputNode;

      const sessionPromise = ai.live.connect({
        model: APP_MODELS.LIVE,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: SYSTEM_INSTRUCTION + " Responde brevemente ya que es una sesión de voz.",
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setStatus('connected');
            // Audio streaming from mic
            const inputAudioCtx = new AudioContext({ sampleRate: 16000 });
            const source = inputAudioCtx.createMediaStreamSource(stream);
            const processor = inputAudioCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(processor);
            processor.connect(inputAudioCtx.destination);

            // Frame streaming for "Screen/Vision"
            const interval = setInterval(() => {
              if (!sessionRef.current || !videoRef.current || !canvasRef.current) return;
              const canvas = canvasRef.current;
              const video = videoRef.current;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                canvas.width = 320;
                canvas.height = 240;
                ctx.drawImage(video, 0, 0, 320, 240);
                canvas.toBlob(blob => {
                  if (blob) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const base64 = (reader.result as string).split(',')[1];
                      sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'image/jpeg' } }));
                    };
                    reader.readAsDataURL(blob);
                  }
                }, 'image/jpeg', 0.5);
              }
            }, 2000);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev.slice(-4), `AI: ${msg.serverContent?.outputTranscription?.text}`]);
            }
            if (msg.serverContent?.inputTranscription) {
               setTranscription(prev => [...prev.slice(-4), `Tú: ${msg.serverContent?.inputTranscription?.text}`]);
            }

            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextRef.current && outputNodeRef.current) {
              const ctx = audioContextRef.current;
              const buffer = await decodeAudioData(decodeBase64(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputNodeRef.current);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => { setStatus('error'); stopSession(); },
          onclose: () => { stopSession(); }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('error');
      setIsActive(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden relative">
      {/* Background/Video Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="relative w-full max-w-2xl aspect-video bg-black rounded-3xl border-4 border-slate-800 overflow-hidden shadow-2xl">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover mirror" />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Overlay Status */}
          <div className="absolute top-4 left-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur rounded-full text-white text-xs font-bold border border-white/20">
               <div className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
               {status === 'connected' ? 'SESIÓN ACTIVA' : status.toUpperCase()}
             </div>
          </div>

          {!isActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm transition-all">
              <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl mb-4 animate-bounce">
                <i className="fas fa-headset"></i>
              </div>
              <h3 className="text-white text-xl font-bold">Tutor Multimodal</h3>
              <p className="text-slate-400 text-sm max-w-xs text-center mt-2">
                Presiona el botón para iniciar una sesión de voz y video donde podré "ver" tus dudas y guiarte.
              </p>
            </div>
          )}
        </div>

        {/* Transcription Area */}
        <div className="w-full max-w-2xl bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 h-32 overflow-y-auto scroll-hide">
          {transcription.length === 0 ? (
            <p className="text-slate-500 text-xs italic text-center mt-6">La transcripción aparecerá aquí durante la conversación...</p>
          ) : (
            transcription.map((t, i) => (
              <p key={i} className={`text-sm mb-1 ${t.startsWith('AI') ? 'text-blue-400 font-medium' : 'text-slate-300'}`}>{t}</p>
            ))
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-6 bg-slate-800/80 backdrop-blur border-t border-slate-700 flex justify-center gap-6">
        {isActive ? (
          <button 
            onClick={stopSession}
            className="w-16 h-16 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white text-2xl shadow-lg shadow-red-900/40 transition-transform active:scale-95"
          >
            <i className="fas fa-phone-slash"></i>
          </button>
        ) : (
          <button 
            onClick={startSession}
            disabled={status === 'connecting'}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 rounded-full flex items-center gap-3 text-white font-bold shadow-lg shadow-blue-900/40 transition-all hover:-translate-y-1 active:scale-95"
          >
            <i className="fas fa-microphone-lines text-xl"></i>
            <span>{status === 'connecting' ? 'CONECTANDO...' : 'INICIAR TUTORÍA'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default LiveTutor;
