import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center mb-8">
      <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500">
        AI Text-to-Speech
      </h1>
      <p className="text-lg text-gray-400 max-w-2xl mx-auto">
        Create studio-quality voice-overs for your videos in seconds using the power of Gemini 2.5.
      </p>
    </header>
  );
};

export default Header;