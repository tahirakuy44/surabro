import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import AudioResult from './components/AudioResult';
import { generateSpeech } from './services/geminiService';
import { FEMALE_VOICES, MALE_VOICES, LANGUAGES, STYLES, SPEEDS, AUDIO_EFFECTS, DEFAULT_EFFECT_CONFIGS, SAMPLE_RATE, NUM_CHANNELS } from './constants';
import { Gender, GenerationConfig, AudioEffectType, EffectConfig } from './types';
import { createWavBlob, decodeBase64, applyAudioEffect } from './utils/audioUtils';

const App: React.FC = () => {
  // Mode State
  const [mode, setMode] = useState<'single' | 'multi'>('single');

  // Speaker 1 State
  const [gender, setGender] = useState<Gender>('Female');
  const [voice, setVoice] = useState<string>(FEMALE_VOICES[0].name);
  
  // Speaker 2 State (Dialog Mode)
  const [gender2, setGender2] = useState<Gender>('Male');
  const [voice2, setVoice2] = useState<string>(MALE_VOICES[0].name);

  const [language, setLanguage] = useState<string>('Bahasa Indonesia');
  const [customLanguage, setCustomLanguage] = useState<string>('');
  
  const [style, setStyle] = useState<string>('');
  const [customStyle, setCustomStyle] = useState<string>('');
  
  const [speed, setSpeed] = useState<string>('speaking at a medium pace');
  
  const [effect, setEffect] = useState<AudioEffectType>('none');
  const [effectConfig, setEffectConfig] = useState<EffectConfig>(DEFAULT_EFFECT_CONFIGS['none']);

  const [text, setText] = useState<string>('Halo! Ubah teks ini menjadi suara untuk iklan video Anda.');
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Update voice selection when gender changes to ensure consistency
  useEffect(() => {
    const voices = gender === 'Female' ? FEMALE_VOICES : MALE_VOICES;
    // Only reset if current voice is not in the new list
    if (!voices.find(v => v.name === voice)) {
        setVoice(voices[0].name);
    }
  }, [gender]);

  useEffect(() => {
    const voices = gender2 === 'Female' ? FEMALE_VOICES : MALE_VOICES;
    if (!voices.find(v => v.name === voice2)) {
        setVoice2(voices[0].name);
    }
  }, [gender2]);

  // Update effect config when effect type changes
  useEffect(() => {
    setEffectConfig(DEFAULT_EFFECT_CONFIGS[effect]);
  }, [effect]);

  // Insert sample dialog template when switching to multi mode
  useEffect(() => {
    if (mode === 'multi' && !text.includes('Speaker 1:')) {
      setText(
`Speaker 1: Halo, apa kabar hari ini?
Speaker 2: Kabar baik! Kamu sendiri bagaimana?
Speaker 1: Luar biasa. Saya baru saja mencoba fitur suara AI baru ini.
Speaker 2: Wah, terdengar sangat canggih ya!`
      );
    } else if (mode === 'single' && text.includes('Speaker 1:')) {
      setText('Halo! Ubah teks ini menjadi suara untuk iklan video Anda.');
    }
  }, [mode]);

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Text cannot be empty.');
      return;
    }

    setLoading(true);
    setError(null);
    setAudioUrl(null); // Clear previous audio

    try {
      const config: GenerationConfig = {
        text: text.trim(),
        voiceName: voice,
        language: language === 'custom' ? customLanguage : language,
        style: style === 'custom' ? customStyle : style,
        speed: speed,
        mode: mode,
        secondVoiceName: mode === 'multi' ? voice2 : undefined
      };

      // 1. Generate speech via Gemini
      const base64Audio = await generateSpeech(config);
      const pcmData = decodeBase64(base64Audio);

      // 2. Apply Audio Effects (Client-side)
      const processedPcmData = await applyAudioEffect(pcmData, effect, effectConfig, SAMPLE_RATE);

      // 3. Create WAV Blob
      const wavBlob = createWavBlob(processedPcmData, SAMPLE_RATE, NUM_CHANNELS);
      const url = URL.createObjectURL(wavBlob);
      
      setAudioUrl(url);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = (key: keyof EffectConfig, value: number) => {
    setEffectConfig(prev => ({ ...prev, [key]: value }));
  };

  const voices1 = gender === 'Female' ? FEMALE_VOICES : MALE_VOICES;
  const voices2 = gender2 === 'Female' ? FEMALE_VOICES : MALE_VOICES;

  const renderVoiceSelector = (
    label: string, 
    selectedGender: Gender, 
    setGenderFn: (g: Gender) => void,
    selectedVoice: string, 
    setVoiceFn: (v: string) => void,
    voiceList: typeof FEMALE_VOICES
  ) => (
    <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 space-y-4">
      <h3 className="text-indigo-400 font-semibold text-sm uppercase tracking-wider border-b border-gray-700 pb-2">{label}</h3>
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-2">Gender</label>
        <div className="flex gap-2">
          <button
             onClick={() => setGenderFn('Female')}
             className={`flex-1 py-1.5 rounded text-sm font-medium transition-colors ${selectedGender === 'Female' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            Female
          </button>
          <button
             onClick={() => setGenderFn('Male')}
             className={`flex-1 py-1.5 rounded text-sm font-medium transition-colors ${selectedGender === 'Male' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            Male
          </button>
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-400 mb-2">Voice Model</label>
        <div className="relative">
          <select 
            value={selectedVoice}
            onChange={(e) => setVoiceFn(e.target.value)}
            className="w-full bg-gray-800 border border-gray-600 rounded-lg py-2 px-3 text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
          >
            {voiceList.map(v => (
              <option key={v.name} value={v.name}>
                {v.name} - {v.description}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
            <svg className="fill-current h-3 w-3" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEffectControls = () => {
    if (effect === 'none') return null;

    return (
      <div className="mt-4 p-4 bg-gray-900/80 rounded-lg border border-gray-700 animate-fade-in">
        <h3 className="text-sm font-semibold text-indigo-400 mb-3 uppercase tracking-wider">{effect} Settings</h3>
        <div className="space-y-4">
          
          {/* Common Control: Mix */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs text-gray-400">Effect Mix</label>
              <span className="text-xs text-gray-300">{(effectConfig.mix * 100).toFixed(0)}%</span>
            </div>
            <input 
              type="range" min="0" max="1" step="0.05"
              value={effectConfig.mix}
              onChange={(e) => updateConfig('mix', parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Reverb Controls */}
          {effect === 'reverb' && (
             <div>
               <div className="flex justify-between mb-1">
                 <label className="text-xs text-gray-400">Decay Time</label>
                 <span className="text-xs text-gray-300">{effectConfig.decay?.toFixed(1)}s</span>
               </div>
               <input 
                 type="range" min="0.1" max="5.0" step="0.1"
                 value={effectConfig.decay || 2.0}
                 onChange={(e) => updateConfig('decay', parseFloat(e.target.value))}
                 className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
               />
             </div>
          )}

          {/* Echo Controls */}
          {effect === 'echo' && (
            <>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-gray-400">Delay Time</label>
                  <span className="text-xs text-gray-300">{effectConfig.delay?.toFixed(2)}s</span>
                </div>
                <input 
                  type="range" min="0.05" max="1.0" step="0.05"
                  value={effectConfig.delay || 0.3}
                  onChange={(e) => updateConfig('delay', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-gray-400">Feedback</label>
                  <span className="text-xs text-gray-300">{((effectConfig.feedback || 0) * 100).toFixed(0)}%</span>
                </div>
                <input 
                  type="range" min="0" max="0.9" step="0.05"
                  value={effectConfig.feedback || 0.4}
                  onChange={(e) => updateConfig('feedback', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </>
          )}

          {/* Chorus Controls */}
          {effect === 'chorus' && (
             <>
               <div>
                 <div className="flex justify-between mb-1">
                   <label className="text-xs text-gray-400">Speed</label>
                   <span className="text-xs text-gray-300">{effectConfig.speed?.toFixed(1)} Hz</span>
                 </div>
                 <input 
                   type="range" min="0.1" max="5.0" step="0.1"
                   value={effectConfig.speed || 1.5}
                   onChange={(e) => updateConfig('speed', parseFloat(e.target.value))}
                   className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                 />
               </div>
               <div>
                 <div className="flex justify-between mb-1">
                   <label className="text-xs text-gray-400">Depth</label>
                   <span className="text-xs text-gray-300">{(effectConfig.depth! * 1000).toFixed(1)} ms</span>
                 </div>
                 <input 
                   type="range" min="0.0005" max="0.005" step="0.0001"
                   value={effectConfig.depth || 0.002}
                   onChange={(e) => updateConfig('depth', parseFloat(e.target.value))}
                   className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                 />
               </div>
             </>
          )}

        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 p-4 sm:p-8 font-sans selection:bg-indigo-500 selection:text-white">
      <div className="max-w-4xl mx-auto space-y-8">
        <Header />

        <div className="bg-gray-800 border border-gray-700 p-6 md:p-8 rounded-xl shadow-2xl space-y-8">
          
          {/* Mode Switcher */}
          <div className="flex justify-center">
            <div className="bg-gray-900 p-1 rounded-lg inline-flex border border-gray-700">
                <button
                    onClick={() => setMode('single')}
                    className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${mode === 'single' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    Single Speaker
                </button>
                <button
                    onClick={() => setMode('multi')}
                    className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${mode === 'multi' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    Dialog (2 Speakers)
                </button>
            </div>
          </div>

          {/* Voices Section */}
          <div className={`grid grid-cols-1 ${mode === 'multi' ? 'md:grid-cols-2' : 'md:grid-cols-1 max-w-lg mx-auto'} gap-6 transition-all duration-500`}>
             {/* Speaker 1 */}
             {renderVoiceSelector(
                 mode === 'multi' ? 'Speaker 1' : 'Select Voice', 
                 gender, setGender, voice, setVoice, voices1
             )}

             {/* Speaker 2 (Only in Multi mode) */}
             {mode === 'multi' && (
                 renderVoiceSelector(
                     'Speaker 2', 
                     gender2, setGender2, voice2, setVoice2, voices2
                 )
             )}
          </div>


          {/* Row 2: Language & Style */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
              <div className="relative">
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                >
                  {LANGUAGES.map(l => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
              {language === 'custom' && (
                <input 
                  type="text" 
                  placeholder="e.g., Sunda, Betawi"
                  value={customLanguage}
                  onChange={(e) => setCustomLanguage(e.target.value)}
                  className="mt-3 w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-500 animate-fade-in"
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Speaking Style</label>
              <div className="relative">
                <select 
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                >
                   {STYLES.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
              {style === 'custom' && (
                <input 
                  type="text" 
                  placeholder="e.g., mysterious, angry"
                  value={customStyle}
                  onChange={(e) => setCustomStyle(e.target.value)}
                  className="mt-3 w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-500 animate-fade-in"
                />
              )}
            </div>
          </div>

          {/* Row 3: Speed & Effects */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Speaking Speed</label>
              <div className="relative">
                  <select 
                    value={speed}
                    onChange={(e) => setSpeed(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                  >
                    {SPEEDS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Voice Effect</label>
              <div className="relative">
                  <select 
                    value={effect}
                    onChange={(e) => setEffect(e.target.value as AudioEffectType)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                  >
                    {AUDIO_EFFECTS.map(e => (
                      <option key={e.value} value={e.value}>{e.label}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
              </div>
              
              {/* Effect Controls Panel */}
              {renderEffectControls()}
            </div>
          </div>

          {/* Row 4: Text Input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="tts-text" className="block text-sm font-medium text-gray-300">Script</label>
              {mode === 'multi' && (
                <span className="text-xs text-indigo-400 bg-indigo-400/10 px-2 py-1 rounded border border-indigo-400/20">
                  Tip: Use <strong>Speaker 1:</strong> and <strong>Speaker 2:</strong> to assign lines.
                </span>
              )}
            </div>
            <textarea
              id="tts-text"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-600 leading-relaxed font-mono text-sm"
              placeholder={mode === 'multi' ? "Speaker 1: Hello!\nSpeaker 2: Hi there!" : "Enter your text here..."}
            />
          </div>

          {/* Generate Button */}
          <div className="text-center pt-2">
            <button 
              onClick={handleGenerate}
              disabled={loading}
              className={`
                relative overflow-hidden font-bold py-4 px-12 rounded-full shadow-lg text-lg text-white transition-all transform
                ${loading 
                  ? 'bg-gray-600 cursor-not-allowed opacity-75' 
                  : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:scale-105 hover:shadow-indigo-500/50'
                }
              `}
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Generating Audio...</span>
                </div>
              ) : (
                'Generate Audio'
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/40 border border-red-700/50 text-red-200 p-4 rounded-lg text-center animate-fade-in">
            <p className="font-medium">Error encountered:</p>
            <p className="text-sm opacity-90">{error}</p>
          </div>
        )}

        {/* Audio Result */}
        {audioUrl && <AudioResult audioUrl={audioUrl} />}

      </div>
    </div>
  );
};

export default App;