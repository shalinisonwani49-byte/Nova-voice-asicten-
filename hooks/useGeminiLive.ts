import { useState, useRef, useCallback, useEffect, RefObject } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob, Tool, ToolConfig, FunctionDeclaration, Type } from '@google/genai';
import { AssistantState, Transcript, Source, Personality, LightState, Timer } from '../types';
import { encode, decode, decodeAudioData } from '../utils/audioUtils';
import { blobToBase64 } from '../utils/imageUtils';

const getInitialState = <T,>(key: string, defaultValue: T): T => {
  try {
    const storedValue = localStorage.getItem(key);
    if (storedValue) {
      return JSON.parse(storedValue);
    }
  } catch (error) {
    console.error(`Error reading ${key} from localStorage`, error);
  }
  return defaultValue;
};


export const useGeminiLive = (videoRef: RefObject<HTMLVideoElement>, { t }: { t: (key: string, replacements?: Record<string, string>) => string }) => {
  const [assistantState, setAssistantState] = useState<AssistantState>(AssistantState.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<Transcript[]>(() => getInitialState('gemini-transcripts', []));
  const [currentInput, setCurrentInput] = useState('');
  const [currentOutput, setCurrentOutput] = useState('');
  const [personality, setPersonality] = useState<Personality>(() => {
    const saved = getInitialState<Personality>('gemini-personality', Personality.NOVA);
    if (Object.values(Personality).includes(saved)) {
      return saved;
    }
    return Personality.NOVA;
  });
  const [notes, setNotes] = useState<string[]>(() => getInitialState('gemini-notes', []));
  const [lightState, setLightState] = useState<LightState>({ on: false, color: '#ffffff', brightness: 100 });
  const [timers, setTimers] = useState<Timer[]>([]);
  const [phoneState, setPhoneState] = useState({ battery: 98, network: 'strong' as 'strong' | 'medium' | 'weak' });

  
  const assistantStateRef = useRef(assistantState);
  useEffect(() => {
    assistantStateRef.current = assistantState;
  }, [assistantState]);
  
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextsRef = useRef<{
    input: AudioContext | null;
    output: AudioContext | null;
    scriptProcessor: ScriptProcessorNode | null;
    mediaStreamSource: MediaStreamAudioSourceNode | null;
  }>({ input: null, output: null, scriptProcessor: null, mediaStreamSource: null });
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  
  const nextStartTimeRef = useRef(0);
  const outputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const currentSourcesRef = useRef<Source[]>([]);
  const currentActionRef = useRef<string | undefined>(undefined);
  const errorOccurredRef = useRef(false);
  const frameIntervalRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const userLocationRef = useRef<{latitude: number, longitude: number} | null>(null);


  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem('gemini-transcripts', JSON.stringify(transcripts));
  }, [transcripts]);

  useEffect(() => {
    localStorage.setItem('gemini-personality', JSON.stringify(personality));
  }, [personality]);

  useEffect(() => {
    localStorage.setItem('gemini-notes', JSON.stringify(notes));
  }, [notes]);
  
  // Simulated battery drain
  useEffect(() => {
    const drainInterval = setInterval(() => {
      setPhoneState(prev => ({ ...prev, battery: Math.max(0, prev.battery - 1) }));
    }, 1000 * 60 * 2); // Drain 1% every 2 minutes

    return () => clearInterval(drainInterval);
  }, []);

  // Timer management
  useEffect(() => {
    const interval = setInterval(() => {
        setTimers(prevTimers => {
            const now = Date.now();
            const activeTimers: Timer[] = [];
            const completedTimers: Timer[] = [];

            prevTimers.forEach(timer => {
                if (now >= timer.endTime) {
                    completedTimers.push(timer);
                } else {
                    activeTimers.push(timer);
                }
            });

            if (completedTimers.length > 0) {
                setTranscripts(prev => [
                    ...prev,
                    ...completedTimers.map(timer => ({
                        id: timer.id,
                        user: '',
                        model: '',
                        action: t('timerComplete', { name: timer.name })
                    }))
                ]);
            }

            return activeTimers;
        });
    }, 1000);

    return () => clearInterval(interval);
  }, [t]);


  const cleanupSession = useCallback(() => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => session.close()).catch(console.error);
      sessionPromiseRef.current = null;
    }
    
    if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
        frameIntervalRef.current = null;
    }

    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = null;

    const { input, output, scriptProcessor, mediaStreamSource } = audioContextsRef.current;
     if (scriptProcessor) {
      scriptProcessor.onaudioprocess = null;
      scriptProcessor.disconnect();
    }
    mediaStreamSource?.disconnect();
    analyserNodeRef.current?.disconnect();
    
    input?.close().catch(console.error);
    output?.close().catch(console.error);
    
    audioContextsRef.current = { input: null, output: null, scriptProcessor: null, mediaStreamSource: null };
    analyserNodeRef.current = null;


    outputSourcesRef.current.forEach(source => {
      try {
        source.stop();
      } catch (e) {}
    });
    outputSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const setCameraStreaming = useCallback((enabled: boolean) => {
    if (enabled) {
        if (frameIntervalRef.current) {
            clearInterval(frameIntervalRef.current);
        }

        if (!canvasRef.current) {
            canvasRef.current = document.createElement('canvas');
        }

        const videoEl = videoRef.current;
        const canvasEl = canvasRef.current;
        if (!videoEl || !canvasEl) {
            console.warn("Video or canvas element not available for streaming.");
            return;
        }
        
        const ctx = canvasEl.getContext('2d');
        if (!ctx) {
            console.error("Could not get canvas context.");
            return;
        }

        frameIntervalRef.current = window.setInterval(() => {
            if (videoEl.readyState < 2) {
                return;
            }
            canvasEl.width = videoEl.videoWidth;
            canvasEl.height = videoEl.videoHeight;
            ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight);
            canvasEl.toBlob(
                async (blob) => {
                    if (blob) {
                        const base64Data = await blobToBase64(blob);
                        if (sessionPromiseRef.current) {
                          sessionPromiseRef.current.then((session) => {
                            session.sendRealtimeInput({
                              media: { data: base64Data, mimeType: 'image/jpeg' }
                            });
                          });
                        }
                    }
                },
                'image/jpeg',
                0.8
            );
        }, 500);
    } else {
        if (frameIntervalRef.current) {
            clearInterval(frameIntervalRef.current);
            frameIntervalRef.current = null;
        }
    }
  }, [videoRef]);

  const startSession = useCallback(async () => {
    setAssistantState(AssistantState.CONNECTING);
    setErrorMessage(null);
    errorOccurredRef.current = false;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const source = inputAudioContext.createMediaStreamSource(stream);
      const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
      
      const analyser = inputAudioContext.createAnalyser();
      analyser.fftSize = 2048;
      analyserNodeRef.current = analyser;
      source.connect(analyser);
      analyser.connect(scriptProcessor);
      scriptProcessor.connect(inputAudioContext.destination);

      audioContextsRef.current = {
        input: inputAudioContext,
        output: outputAudioContext,
        scriptProcessor,
        mediaStreamSource: source,
      };
      
      const systemInstructions: Record<Personality, string> = {
        [Personality.NOVA]: t('novaSystemInstruction'),
        [Personality.HUMOROUS]: t('humorousSystemInstruction'),
      };
      
      const getPhoneStatusFunctionDeclaration: FunctionDeclaration = {
        name: 'getPhoneStatus',
        description: t('getPhoneStatusDescription'),
        parameters: { type: Type.OBJECT, properties: {}, required: [] },
      };

      const saveNoteFunctionDeclaration: FunctionDeclaration = {
        name: 'saveNote',
        description: t('saveNoteDescription'),
        parameters: {
          type: Type.OBJECT,
          properties: {
            note: {
              type: Type.STRING,
              description: t('noteToSave'),
            },
          },
          required: ['note'],
        },
      };

      const getNotesFunctionDeclaration: FunctionDeclaration = {
        name: 'getNotes',
        description: t('getNotesDescription'),
        parameters: {
          type: Type.OBJECT,
          properties: {
              query: {
                  type: Type.STRING,
                  description: t('getNotesQuery')
              }
          },
          required: [],
        },
      };

      const controlLightFunctionDeclaration: FunctionDeclaration = {
        name: 'controlLight',
        description: t('controlLightDescription'),
        parameters: {
            type: Type.OBJECT,
            properties: {
                on: { type: Type.BOOLEAN, description: t('controlLightOnDescription') },
                color: { type: Type.STRING, description: t('controlLightColorDescription') },
                brightness: { type: Type.NUMBER, description: t('controlLightBrightnessDescription') },
            },
            required: [],
        },
      };

      const setTimerFunctionDeclaration: FunctionDeclaration = {
        name: 'setTimer',
        description: t('setTimerDescription'),
        parameters: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: t('timerName') },
            durationInSeconds: { type: Type.NUMBER, description: t('timerDurationInSeconds') },
          },
          required: ['name', 'durationInSeconds'],
        },
      };

      const checkTimerFunctionDeclaration: FunctionDeclaration = {
        name: 'checkTimer',
        description: t('checkTimerDescription'),
        parameters: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: t('checkTimerName') },
          },
          required: ['name'],
        },
      };

      const cancelTimerFunctionDeclaration: FunctionDeclaration = {
        name: 'cancelTimer',
        description: t('cancelTimerDescription'),
        parameters: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: t('cancelTimerName') },
          },
          required: ['name'],
        },
      };

      const tools: Tool[] = [
          { functionDeclarations: [
            getPhoneStatusFunctionDeclaration,
            saveNoteFunctionDeclaration, 
            getNotesFunctionDeclaration, 
            controlLightFunctionDeclaration,
            setTimerFunctionDeclaration,
            checkTimerFunctionDeclaration,
            cancelTimerFunctionDeclaration,
          ] }
      ];

      let toolConfig: ToolConfig | undefined = undefined;
      if (userLocationRef.current) {
        toolConfig = { retrievalConfig: { latLng: userLocationRef.current } };
      }

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } },
          },
          systemInstruction: systemInstructions[personality],
          tools,
          toolConfig,
        },
        callbacks: {
          onopen: () => {
            setAssistantState(AssistantState.LISTENING);
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                const s = Math.max(-1, Math.min(1, inputData[i]));
                int16[i] = s * 32767;
              }

              const pcmBlob: Blob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };

              sessionPromiseRef.current?.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const newText = currentInputTranscriptionRef.current + message.serverContent.inputTranscription.text;
              currentInputTranscriptionRef.current = newText;
              setCurrentInput(newText);
            }
            if (message.serverContent?.outputTranscription) {
              if (assistantStateRef.current !== AssistantState.SPEAKING) {
                setAssistantState(AssistantState.SPEAKING);
              }
              const newText = currentOutputTranscriptionRef.current + message.serverContent.outputTranscription.text;
              currentOutputTranscriptionRef.current = newText;
              setCurrentOutput(newText);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextsRef.current.output!.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), audioContextsRef.current.output!, 24000, 1);
              const sourceNode = audioContextsRef.current.output!.createBufferSource();
              sourceNode.buffer = audioBuffer;
              sourceNode.connect(audioContextsRef.current.output!.destination);
              sourceNode.addEventListener('ended', () => outputSourcesRef.current.delete(sourceNode));
              sourceNode.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              outputSourcesRef.current.add(sourceNode);
            }

            if(message.serverContent?.groundingMetadata?.groundingChunks) {
                message.serverContent.groundingMetadata.groundingChunks.forEach(chunk => {
                    if (chunk.web) {
                        currentSourcesRef.current.push({ uri: chunk.web.uri, title: chunk.web.title, type: 'web' });
                    } else if (chunk.maps) {
                        currentSourcesRef.current.push({ uri: chunk.maps.uri, title: chunk.maps.title, type: 'map'});
                    }
                });
            }
            
            if (message.toolCall) {
                for (const fc of message.toolCall.functionCalls) {
                  let toolResult: any;
                  switch (fc.name) {
                    case 'getPhoneStatus': {
                        toolResult = { ...phoneState };
                        currentActionRef.current = t('phoneStatusChecked');
                        break;
                    }
                    case 'saveNote': {
                        const { note } = fc.args;
                        if (typeof note === 'string' && note.trim()) {
                            setNotes(prev => [...prev, note.trim()]);
                            toolResult = { status: 'OK' };
                            currentActionRef.current = t('noteSaved');
                        } else {
                            toolResult = { error: t('noNoteProvided') };
                        }
                        break;
                    }
                    case 'getNotes': {
                        const { query } = fc.args;
                        let retrievedNotes = notes;
                        if (typeof query === 'string' && query.trim()) {
                            retrievedNotes = notes.filter(n => n.toLowerCase().includes(query.toLowerCase()));
                        }
                        toolResult = { notes: retrievedNotes };
                        currentActionRef.current = t('notesRetrieved');
                        break;
                    }
                    case 'controlLight': {
                        const { on, color, brightness } = fc.args;
                        const updates: Partial<LightState> = {};
                        if (typeof on === 'boolean') updates.on = on;
                        if (typeof color === 'string') updates.color = color;
                        if (typeof brightness === 'number') updates.brightness = Math.max(0, Math.min(100, brightness));
                        
                        setLightState(prev => ({ ...prev, ...updates }));
                        
                        toolResult = { status: 'OK' };
                        currentActionRef.current = t('lightStateChanged');
                        break;
                    }
                    case 'setTimer': {
                        const { name, durationInSeconds } = fc.args;
                        if (typeof name === 'string' && typeof durationInSeconds === 'number' && durationInSeconds > 0) {
                            const newTimer: Timer = {
                                id: Date.now(),
                                name,
                                endTime: Date.now() + durationInSeconds * 1000,
                            };
                            setTimers(prev => [...prev, newTimer]);
                            toolResult = { status: 'OK', name, durationInSeconds };
                            currentActionRef.current = t('timerSet', { name, duration: String(durationInSeconds) });
                        } else {
                            toolResult = { error: 'Invalid timer parameters' };
                        }
                        break;
                    }
                    case 'checkTimer': {
                        const { name } = fc.args;
                        const timer = timers.find(t => t.name.toLowerCase() === (name as string)?.toLowerCase());
                        if (timer) {
                            const remainingSeconds = Math.round((timer.endTime - Date.now()) / 1000);
                            toolResult = { name, remainingSeconds: Math.max(0, remainingSeconds) };
                            currentActionRef.current = t('timerChecked', { name: name as string });
                        } else {
                            toolResult = { error: 'Timer not found' };
                            currentActionRef.current = t('timerNotFound', { name: name as string });
                        }
                        break;
                    }
                    case 'cancelTimer': {
                        const { name } = fc.args;
                        let found = false;
                        setTimers(prev => prev.filter(t => {
                            if (t.name.toLowerCase() === (name as string)?.toLowerCase()) {
                                found = true;
                                return false; // remove
                            }
                            return true; // keep
                        }));
                        if (found) {
                            toolResult = { status: 'OK' };
                            currentActionRef.current = t('timerCancelled', { name: name as string });
                        } else {
                            toolResult = { error: 'Timer not found' };
                            currentActionRef.current = t('timerNotFound', { name: name as string });
                        }
                        break;
                    }
                  }
                  sessionPromiseRef.current?.then((session) => {
                    session.sendToolResponse({
                        functionResponses: { id: fc.id, name: fc.name, response: { result: toolResult } },
                    });
                  });
                }
            }

            if (message.serverContent?.interrupted) {
              outputSourcesRef.current.forEach(source => source.stop());
              outputSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.turnComplete) {
              const finalInput = currentInputTranscriptionRef.current + (message.serverContent.inputTranscription?.text || '');
              const finalOutput = currentOutputTranscriptionRef.current + (message.serverContent.outputTranscription?.text || '');
              
              if (finalInput.trim() || finalOutput.trim() || currentSourcesRef.current.length > 0 || currentActionRef.current) {
                  setTranscripts(prev => [...prev, {
                    id: Date.now(),
                    user: finalInput.trim(),
                    model: finalOutput.trim(),
                    sources: [...currentSourcesRef.current],
                    action: currentActionRef.current,
                  }]);
              }

              currentInputTranscriptionRef.current = '';
              currentOutputTranscriptionRef.current = '';
              setCurrentInput('');
              setCurrentOutput('');
              currentSourcesRef.current = [];
              currentActionRef.current = undefined;
              setAssistantState(AssistantState.LISTENING);
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error("Session error:", e);
            setErrorMessage(e.message || t('unknownError'));
            setAssistantState(AssistantState.ERROR);
            errorOccurredRef.current = true;
            cleanupSession();
          },
          onclose: () => {
            if (!errorOccurredRef.current) {
              setAssistantState(AssistantState.IDLE);
            }
            cleanupSession();
          },
        },
      });
    } catch (err) {
      console.error("Failed to start session:", err);
      const message = err instanceof Error ? err.message : t('unknownError');
      setErrorMessage(t('micPermissionFailed', { message }));
      setAssistantState(AssistantState.ERROR);
      cleanupSession();
    }
  }, [cleanupSession, personality, notes, t, timers, phoneState]);

  const stopSession = useCallback(() => {
    cleanupSession();
    setAssistantState(AssistantState.IDLE);
  }, [cleanupSession]);

  const clearHistory = useCallback(() => {
    setTranscripts([]);
    localStorage.removeItem('gemini-transcripts');
    localStorage.removeItem('gemini-personality');
    localStorage.removeItem('gemini-notes');
    setPersonality(Personality.NOVA);
    setNotes([]);
    setLightState({ on: false, color: '#ffffff', brightness: 100 });
    setTimers([]);
  }, []);

  useEffect(() => {
     navigator.geolocation.getCurrentPosition(
        (position) => {
            userLocationRef.current = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };
        },
        (error) => { console.warn("Could not get user location:", error.message); }
    );
  }, []);

  return { 
    startSession,
    stopSession,
    assistantState,
    transcripts,
    currentInput,
    currentOutput,
    errorMessage,
    clearHistory,
    setCameraStreaming,
    analyserNode: analyserNodeRef.current,
    personality,
    setPersonality,
    notes,
    lightState,
    timers,
    phoneState,
  };
};