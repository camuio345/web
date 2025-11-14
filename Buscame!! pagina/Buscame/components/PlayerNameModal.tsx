

import React, { useState, useEffect } from 'react';
import { playSound } from '../utils/audio';

interface PlayerNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  t: any;
}

const PlayerNameModal: React.FC<PlayerNameModalProps> = ({ isOpen, onClose, onSubmit, t }) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setName('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      playSound('confirm');
      onSubmit(name.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm text-center p-8 border-2 border-indigo-500 animate-fade-in">
        <h2 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-4">{t.enterName}</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{t.nameForRanking}</p>
        
        <form onSubmit={handleSubmit}>
          <input 
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.placeholderName}
            maxLength={15}
            className="w-full bg-gray-100 text-gray-800 placeholder-gray-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-6"
            autoFocus
          />
          <div className="flex gap-4">
            <button 
              type="button"
              onClick={() => { playSound('click'); onClose(); }}
              className="w-full py-2 text-white bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 rounded-md font-bold transition-colors"
            >
              {t.cancel}
            </button>
            <button 
              type="submit"
              disabled={!name.trim()}
              className="w-full py-2 text-white bg-indigo-600 hover:bg-indigo-500 rounded-md font-bold transition-colors disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              {t.play}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default PlayerNameModal;