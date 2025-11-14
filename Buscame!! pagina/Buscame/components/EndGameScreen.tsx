

import React, { useEffect } from 'react';
import { GameMode } from '../types';
import { playSound } from '../utils/audio';

interface EndGameScreenProps {
  score: number;
  gameMode: GameMode | null;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  isPlayAgainDisabled?: boolean;
  isNewHighScore: boolean;
  t: any;
}

const EndGameScreen: React.FC<EndGameScreenProps> = ({ score, gameMode, onPlayAgain, onBackToMenu, isPlayAgainDisabled, isNewHighScore, t }) => {
  const formattedScore = new Intl.NumberFormat().format(score);
  
  useEffect(() => {
    playSound('gameOver');
    if (isNewHighScore) {
      setTimeout(() => playSound('success'), 500);
    }
  }, [isNewHighScore]);

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full">
      <div className="bg-white/60 dark:bg-gray-800/50 backdrop-blur-md rounded-lg shadow-xl w-full max-w-md text-center p-8 border-2 border-emerald-500">
        <h2 className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mb-4">{t.finalScore}</h2>
        
        <div className="flex justify-center text-gray-800 dark:text-white text-lg mb-8">
          <div>
            <p className="text-gray-500 dark:text-gray-400">{t.totalScore}</p>
            <p className="text-4xl font-bold">{formattedScore}</p>
          </div>
        </div>

        {isNewHighScore && (
          <div className="mb-6 p-3 bg-amber-500/10 dark:bg-amber-600/20 border border-amber-500 rounded-lg animate-fade-in">
            <h3 className="text-lg font-bold text-amber-600 dark:text-amber-400">{t.newHighScore}</h3>
            <p className="text-amber-700 dark:text-amber-200">{t.highScoreSaved}</p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <button 
            onClick={() => { playSound('confirm'); onPlayAgain(); }} 
            disabled={isPlayAgainDisabled}
            className="w-full py-3 text-lg font-bold text-white uppercase rounded-md transition-all duration-300 bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-400 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-gray-600"
            title={isPlayAgainDisabled ? t.dailyCompleted : t.playAgain}
          >
            {t.playAgain}
          </button>
          <button onClick={() => { playSound('click'); onBackToMenu(); }} className="w-full py-3 text-lg font-bold text-white uppercase rounded-md transition-all duration-300 bg-gray-600 hover:bg-gray-500 focus:outline-none focus:ring-4 focus:ring-gray-400">
            {t.mainMenu}
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default EndGameScreen;