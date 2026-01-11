import React from 'react';

interface AudioResultProps {
  audioUrl: string;
}

const AudioResult: React.FC<AudioResultProps> = ({ audioUrl }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `tts_audio_${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-2xl animate-fade-in mt-8">
      <h2 className="text-xl font-semibold mb-4 text-center text-indigo-400">Generated Audio</h2>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
        <audio 
            controls 
            className="w-full h-12 rounded-lg"
            src={audioUrl}
        >
          Your browser does not support the audio element.
        </audio>
        
        <button 
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 w-full sm:w-auto shrink-0 shadow-lg hover:shadow-green-900/50"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
          </svg>
          Download WAV
        </button>
      </div>
    </div>
  );
};

export default AudioResult;