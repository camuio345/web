import React, { useEffect, useRef, useState } from 'react';
import { GameMode, Language } from '../types';
import { playSound } from '../utils/audio';
import { GlobeIcon } from './icons';

// --- FONDO DEFINITIVO ---
const PERMANENT_BACKGROUND_IMAGE = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/World_map_blank_without_borders.svg/2000px-World_map_blank_without_borders.svg.png"; 
// ------------------------

interface StartMenuProps {
  onStart: (mode: GameMode) => void;
  isDailyChallengeCompleted: boolean;
  onShowRanking: () => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  t: any;
}

const StartMenu: React.FC<StartMenuProps> = ({ onStart, isDailyChallengeCompleted, onShowRanking, currentLanguage, onLanguageChange, t }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  
  // Secret Easter Egg States
  const [titleClicks, setTitleClicks] = useState(0);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { clientX, clientY } = e;
      const { offsetWidth, offsetHeight } = document.body;
      const x = (clientX - offsetWidth / 2) / (offsetWidth / 2);
      const y = (clientY - offsetHeight / 2) / (offsetHeight / 2);

      const title = containerRef.current.querySelector('h1');
      const mainButtons = containerRef.current.querySelectorAll('.main-btn');

      if (title) {
        title.style.transform = `translate(${x * -10}px, ${y * -10}px)`;
      }
      mainButtons.forEach((button, index) => {
        const factor = 5 + index * 2;
        (button as HTMLElement).style.transform = `translate(${x * factor}px, ${y * factor}px) scale(1)`;
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleTitleClick = () => {
    const newCount = titleClicks + 1;
    setTitleClicks(newCount);
    
    if (newCount === 7) { // 7 clicks to unlock secret
        playSound('success');
        setShowSecret(true);
        setTitleClicks(0);
    } else {
        // Subtle feedback
        playSound('click');
    }
  };

  const buttonClasses = "main-btn w-48 h-24 flex items-center justify-center p-4 text-center text-white font-bold text-xl uppercase rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4";

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
  ];

  return (
    <div ref={containerRef} className="flex flex-col items-center justify-center h-screen w-full overflow-hidden relative bg-black/10 dark:bg-black">
      
      {/* FONDO */}
      <div 
        className="absolute top-0 left-0 w-full h-full opacity-10 dark:opacity-20 z-0 background-container" 
        style={{ backgroundImage: `url(${PERMANENT_BACKGROUND_IMAGE})` }} 
      />
      <div className="absolute top-0 left-0 w-full h-full stars-bg z-10 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-black/5 to-black/20 dark:via-black/10 dark:to-black/40 z-10 pointer-events-none" />

      {/* CONTROLS */}
      <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
        <div className="relative">
            <button 
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className="flex items-center gap-2 bg-gray-300/50 dark:bg-gray-800/50 hover:bg-gray-400/50 dark:hover:bg-gray-700/50 backdrop-blur-md text-gray-800 dark:text-white px-4 py-2 rounded-full border border-black/10 dark:border-white/10 transition-all"
            >
                <GlobeIcon className="w-5 h-5" />
                <span className="uppercase font-bold text-sm">{currentLanguage}</span>
            </button>
            
            {isLangMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg shadow-xl overflow-hidden animate-fade-in-fast">
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => {
                                playSound('click');
                                onLanguageChange(lang.code);
                                setIsLangMenuOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors ${currentLanguage === lang.code ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-gray-600 dark:text-gray-300'}`}
                        >
                            <span>{lang.label}</span>
                            <span>{lang.flag}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="relative z-20 text-center px-4">
        {/* SECRET TRIGGER: Title */}
        <h1 
            onClick={handleTitleClick}
            className="text-6xl md:text-8xl font-black text-gray-900 dark:text-white uppercase tracking-wider cursor-pointer select-none" 
            style={{ transition: 'transform 0.1s linear' }}
        >
          {t.title}
        </h1>

        <div className="mt-8 flex flex-col items-center justify-center gap-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <button
              onClick={() => { playSound('click'); onStart(GameMode.CLASSIC); }}
              disabled={isDailyChallengeCompleted}
              className={`${buttonClasses} anim-button-1 bg-emerald-500 hover:bg-emerald-400 focus:ring-emerald-300 disabled:bg-gray-500 disabled:dark:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-gray-500 disabled:dark:hover:bg-gray-600`}
              style={{ transition: 'transform 0.1s linear, background-color 0.3s, box-shadow 0.3s' }}
              title={isDailyChallengeCompleted ? t.dailyCompleted : ""}
            >
              {t.dailyChallenge}
            </button>
            <button
              onClick={() => { playSound('click'); onStart(GameMode.RANDOM); }}
              className={`${buttonClasses} anim-button-2 bg-indigo-500 hover:bg-indigo-400 focus:ring-indigo-300`}
               style={{ transition: 'transform 0.1s linear, background-color 0.3s, box-shadow 0.3s' }}
            >
              {t.randomWorld}
            </button>
          </div>
          <button
            onClick={() => { playSound('click'); onShowRanking(); }}
            className={`${buttonClasses} anim-button-3 bg-amber-500 hover:bg-amber-400 focus:ring-amber-300`}
             style={{ transition: 'transform 0.1s linear, background-color 0.3s, box-shadow 0.3s' }}
          >
            {t.ranking}
          </button>
        </div>
      </div>

      {/* COPYRIGHT FOOTER (VISIBLE) */}
      <div className="absolute bottom-6 w-full text-center z-20 pointer-events-none animate-fade-in">
        <p className="text-black/30 dark:text-white/30 text-xs font-medium tracking-widest uppercase">
          {t.copyright}
        </p>
      </div>

      {/* SECRET MODAL (HIDDEN) */}
      {showSecret && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-lg animate-fade-in" onClick={() => setShowSecret(false)}>
            <div className="relative bg-white dark:bg-gray-900 text-gray-800 dark:text-white p-10 rounded-xl border-2 border-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.3)] text-center max-w-lg mx-4 transform hover:scale-105 transition-transform">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-2 rounded-full font-bold uppercase tracking-widest shadow-lg">
                    SECRET UNLOCKED
                </div>
                <h2 className="text-4xl font-bold mb-4 mt-4">{t.secretTitle}</h2>
                <div className="w-20 h-1 bg-emerald-500 mx-auto mb-6"></div>
                <p className="text-xl font-light leading-relaxed text-gray-600 dark:text-gray-300">
                    {t.secretDesc}
                </p>
                <p className="mt-8 text-emerald-600 dark:text-emerald-500 font-mono text-sm">ID: CAMILO-PM-DEV-001</p>
            </div>
        </div>
      )}

      <style>{`
        .background-container {
          /* Desktop-first: Static by default */
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          animation: none;
        }

        @keyframes scroll-background {
          from { background-position-x: 0; }
          to { background-position-x: -2000px; }
        }

        /* Mobile/Tablet override: Animate */
        @media (max-width: 1024px) {
          .background-container {
            background-size: auto 100%;
            background-repeat: repeat-x;
            animation: scroll-background 60s linear infinite;
          }
        }

        @keyframes move-stars {
          from { background-position: 0 0; }
          to { background-position: -10000px 5000px; }
        }
        .stars-bg {
          background-image: url('data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHZpZXdCb3g9IjAgMCAxMDAwIDEwMDAiPgo8Y2lyY2xlIGZpbGw9IiNmZmYiIGcxPSIxMDAiIGN5PSIxMDAiIHI9IjIiLz4KPGNpcmNsZSBmaWxsPSIjZmZmIiBjeD0iMjUwIiBjeT0iNjAwIiByPSIxIi8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjgwMCIgY3k9IjQwMCIgcj0iMS41Ii8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjUwMCIgY3k9IjIwMCIgcj0iMSIvPgo8Y2lyY2xlIGZpbGw9IiNmZmYiIGcxPSIxNTAiIGN5PSI4MDAiIHI9IjEiLz4KPGNpcmNsZSBmaWxsPSIjZmZmIiBjeD0iOTAwIiBjeT0iNzAwIiByPSIxLjUiLz4KPGNpcmNsZSBmaWxsPSIjZmZmIiBjeD0iMzAwIiBjeT0iOTAwIiByPSIyIi8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjY1MCIgY3k9IjEwMCIgcj0iMS4yIi8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjQwMCIgY3k9IjUwMCIgcj0iMi41Ii8+Cjwvc3ZnPg==');
          background-size: 1000px 1000px;
          animation: move-stars 200s linear infinite;
          opacity: 0.5;
        }
        .dark .stars-bg {
          opacity: 1;
        }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes fade-in-fast {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        h1 {
          animation: fade-in-up 1s ease-out forwards;
        }
        
        .main-btn {
          opacity: 0;
          animation: fade-in-up 1s 0.3s ease-out forwards;
        }

        .dark .anim-button-1:not(:disabled) {
            animation-name: fade-in-up, button-pulse-emerald;
            animation-duration: 1s, 2.5s;
            animation-delay: 0.3s, 1.5s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
            animation-fill-mode: forwards, none;
        }
        .dark .anim-button-2 {
            animation-name: fade-in-up, button-pulse-indigo;
            animation-duration: 1s, 2.5s;
            animation-delay: 0.5s, 1.7s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
            animation-fill-mode: forwards, none;
        }
        .dark .anim-button-3 {
            animation-name: fade-in-up, button-pulse-amber;
            animation-duration: 1s, 2.5s;
            animation-delay: 0.7s, 1.9s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
            animation-fill-mode: forwards, none;
        }
        
        .dark h1 {
            animation-name: fade-in-up, title-glow;
            animation-duration: 1s, 4s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
        }
        
        @keyframes title-glow {
          0%, 100% { 
            text-shadow: 0 0 20px rgba(255,255,255,0.3), 0 0 40px rgba(105, 255, 213, 0.2); 
            -webkit-text-stroke: 1px transparent;
          }
          50% { 
            text-shadow: 0 0 30px rgba(255,255,255,0.5), 0 0 60px rgba(16, 185, 129, 0.4);
            -webkit-text-stroke: 1px rgba(255, 255, 255, 0.05);
          }
        }
        
        html:not(.dark) h1 {
            text-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        @keyframes button-pulse-emerald {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
          70% { box-shadow: 0 0 0 20px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }

        @keyframes button-pulse-indigo {
          0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.7); }
          70% { box-shadow: 0 0 0 20px rgba(99, 102, 241, 0); }
          100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
        }
        @keyframes button-pulse-amber {
          0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7); }
          70% { box-shadow: 0 0 0 20px rgba(245, 158, 11, 0); }
          100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
        }
      `}</style>
    </div>
  );
};

export default StartMenu;