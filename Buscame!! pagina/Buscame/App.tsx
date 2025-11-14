

import React, { useState, useCallback, useEffect } from 'react';
import { GameState, Location, Guess, GameMode, ScoreEntry, Language, Theme } from './types';
import StartMenu from './components/StartMenu';
import GameUI from './components/GameUI';
import { calculateDistance, calculatePoints } from './utils/geo';
import { findRandomLocation } from './services/locationService';
import { LoadingIcon } from './components/icons';
import EndGameScreen from './components/EndGameScreen';
import PlayerNameModal from './components/PlayerNameModal';
import { translations } from './utils/translations';

const getTodayDateString = () => new Date().toISOString().split('T')[0];
const HIGH_SCORES_KEY = 'geoGuesserHighScores';
const LANGUAGE_KEY = 'geoGuesserLanguage';
const THEME_KEY = 'geoGuesserTheme';
const MAX_HIGH_SCORES = 10;
const LIVES_PER_GAME = 3;
const REROLLS_PER_GAME = 3;
const DISTANCE_PENALTY_THRESHOLD = 2000; // km
const ROUND_TIME_LIMIT = 300; // 5 minutes in seconds

const LoadingScreen: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex flex-col items-center justify-center h-screen w-full">
    <LoadingIcon className="h-16 w-16 mb-4" />
    <p className="text-xl text-gray-600 dark:text-gray-300">{text}</p>
  </div>
);

const RankingScreen: React.FC<{ onBackToMenu: () => void; scores: ScoreEntry[]; t: any }> = ({ onBackToMenu, scores, t }) => {
  const classicScores = scores.filter(s => s.mode === GameMode.CLASSIC);
  const randomScores = scores.filter(s => s.mode === GameMode.RANDOM);

  const renderScoreList = (title: string, scoreList: ScoreEntry[]) => (
    <div className='w-full'>
      <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-3">{title}</h3>
      {scoreList.length > 0 ? (
        <ol className="space-y-2 text-left">
          {scoreList.map((entry, index) => (
            <li key={index} className="flex justify-between items-center bg-gray-200/50 dark:bg-gray-700/50 p-3 rounded-md text-lg">
              <span className="font-bold">
                <span className="text-gray-500 dark:text-gray-400 w-8 inline-block">#{index + 1}</span> 
                {entry.name}
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{new Intl.NumberFormat().format(entry.score)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-gray-500 dark:text-gray-400">{t.noScores}</p>
      )}
    </div>
  );
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4">
      <div className="bg-white/60 dark:bg-gray-800/50 backdrop-blur-md rounded-lg shadow-xl w-full max-w-4xl text-center p-8 border-2 border-amber-500">
        <h2 className="text-4xl font-bold text-amber-600 dark:text-amber-400 mb-8">{t.ranking}</h2>
        
        <div className="flex flex-col md:flex-row justify-around gap-8 mb-8">
          {renderScoreList(t.dailyChallenge, classicScores)}
          {renderScoreList(t.randomWorld, randomScores)}
        </div>

        <button onClick={onBackToMenu} className="px-8 py-3 text-lg font-bold text-white uppercase rounded-md transition-all duration-300 bg-gray-600 hover:bg-gray-500 focus:outline-none focus:ring-4 focus:ring-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600">
          {t.back}
        </button>
      </div>
    </div>
  );
};


export default function App() {
  const [language, setLanguage] = useState<Language>('es');
  const [theme, setTheme] = useState<Theme>('dark');
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [playerName, setPlayerName] = useState<string>('');
  const [isNameModalVisible, setIsNameModalVisible] = useState<boolean>(false);
  const [selectedGameMode, setSelectedGameMode] = useState<GameMode | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES_PER_GAME);
  const [rerollsLeft, setRerollsLeft] = useState(REROLLS_PER_GAME);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_LIMIT);
  const [lastGuess, setLastGuess] = useState<Guess | null>(null);
  const [isDailyChallengeCompleted, setIsDailyChallengeCompleted] = useState(false);
  const [highScores, setHighScores] = useState<ScoreEntry[]>([]);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const MAX_ROUNDS = 5;

  const t = translations[language];
  
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_KEY) as Theme;
    if (storedTheme) {
      setTheme(storedTheme);
    }
    
    const completedDate = localStorage.getItem('dailyChallengeCompletedDate');
    if (completedDate === getTodayDateString()) {
      setIsDailyChallengeCompleted(true);
    }
    
    const storedScores = localStorage.getItem(HIGH_SCORES_KEY);
    if (storedScores) {
      setHighScores(JSON.parse(storedScores));
    }

    const storedLang = localStorage.getItem(LANGUAGE_KEY);
    if (storedLang && ['es', 'en', 'fr', 'pt'].includes(storedLang)) {
      setLanguage(storedLang as Language);
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('theme-dark');
      document.body.classList.remove('theme-light');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
    }
  }, [theme]);


  const handleTimeUp = useCallback(() => {
    if (gameState !== GameState.PLAYING) return;
    
    let livesLost = 0;
    if (gameMode === GameMode.RANDOM) {
      livesLost = 1;
      setLives(l => Math.max(0, l - 1));
    }

    const timeUpGuess: Guess = {
      lat: 0,
      lng: 0,
      distance: Infinity,
      points: 0,
      livesLost,
      isTimeUp: true,
    };

    setLastGuess(timeUpGuess);
    setGameState(GameState.RESULT);
  }, [gameMode, gameState]);


  useEffect(() => {
    if (gameState !== GameState.PLAYING) {
      return;
    }

    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [gameState, timeLeft, handleTimeUp]);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem(LANGUAGE_KEY, lang);
  };
  
  const saveHighScore = useCallback(() => {
    if (gameMode === null || !playerName) return;
    const newScore: ScoreEntry = { name: playerName, score, mode: gameMode, date: new Date().toISOString() };
    const updatedScores = [...highScores, newScore]
      .sort((a, b) => b.score - a.score);
      
    const classicTop = updatedScores.filter(s => s.mode === GameMode.CLASSIC).slice(0, MAX_HIGH_SCORES);
    const randomTop = updatedScores.filter(s => s.mode === GameMode.RANDOM).slice(0, MAX_HIGH_SCORES);
    
    const finalScores = [...classicTop, ...randomTop].sort((a,b) => b.score - a.score);

    setHighScores(finalScores);
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(finalScores));
    setIsNewHighScore(true);
  }, [gameMode, playerName, score, highScores]);


  const startNewRound = useCallback(async (mode: GameMode) => {
    setGameState(GameState.LOADING);
    setTimeLeft(ROUND_TIME_LIMIT);

    try {
        const newLocation = await findRandomLocation();
        setCurrentLocation(newLocation);
        setGameState(GameState.PLAYING);
    } catch (error) {
        console.error(error);
        alert(t.errorGeneric);
        setGameState(GameState.MENU);
        return;
    }
  }, [t.errorGeneric]);

  const handleStartGame = useCallback((mode: GameMode) => {
    setGameMode(mode);
    setRound(1);
    setScore(0);
    setLastGuess(null);
    setIsNewHighScore(false);
    setRerollsLeft(REROLLS_PER_GAME);
    if (mode === GameMode.RANDOM) {
      setLives(LIVES_PER_GAME);
    }
    startNewRound(mode);
  }, [startNewRound]);

  const handleModeSelection = (mode: GameMode) => {
    if (playerName) {
      handleStartGame(mode);
    } else {
      setSelectedGameMode(mode);
      setIsNameModalVisible(true);
    }
  };

  const handleNameSubmitAndStart = (name: string) => {
    setPlayerName(name);
    setIsNameModalVisible(false);
    if (selectedGameMode !== null) {
      handleStartGame(selectedGameMode);
    }
  };

  const handleReroll = useCallback(() => {
    if (rerollsLeft > 0 && gameMode !== null && gameState === GameState.PLAYING) {
      setRerollsLeft(r => r - 1);
      startNewRound(gameMode);
    }
  }, [rerollsLeft, gameMode, startNewRound, gameState]);


  const handleGuess = useCallback((guessCoords: { lat: number, lng: number }) => {
    if (!currentLocation) return;
    
    const distance = calculateDistance(
        guessCoords.lat,
        guessCoords.lng,
        currentLocation.lat,
        currentLocation.lng
    );
    const points = calculatePoints(distance);
    
    let livesLost = 0;
    if (gameMode === GameMode.RANDOM) {
      if (distance > DISTANCE_PENALTY_THRESHOLD) {
        livesLost = 1;
        setLives(l => l - 1);
      }
    }

    const guessResult: Guess = {
        lat: guessCoords.lat,
        lng: guessCoords.lng,
        distance,
        points,
        livesLost,
        isTimeUp: false,
    };
    
    setLastGuess(guessResult);
    setScore(s => s + points);
    setGameState(GameState.RESULT);

  }, [currentLocation, gameMode]);

  const handleNextRound = useCallback(() => {
    setLastGuess(null);
    const livesLeft = lastGuess?.isTimeUp ? lives : lives - (lastGuess?.livesLost || 0);
    const isGameOver = 
      (gameMode === GameMode.CLASSIC && round >= MAX_ROUNDS) ||
      (gameMode === GameMode.RANDOM && livesLeft <= 0);

    if (!isGameOver) {
      setRound(prev => prev + 1);
      if (gameMode !== null) {
        startNewRound(gameMode);
      }
    } else {
      if (gameMode === GameMode.CLASSIC) {
        const today = getTodayDateString();
        localStorage.setItem('dailyChallengeCompletedDate', today);
        setIsDailyChallengeCompleted(true);
      }

      const finalScore = score + (lastGuess?.points || 0);
      const relevantHighScores = highScores.filter(s => s.mode === gameMode);
      const isHighScore = finalScore > 0 && (relevantHighScores.length < MAX_HIGH_SCORES || finalScore > relevantHighScores[relevantHighScores.length - 1]?.score);

      if (isHighScore) {
         saveHighScore();
      }

      setGameState(GameState.GAME_OVER);
    }
  }, [round, lives, startNewRound, gameMode, lastGuess, score, highScores, saveHighScore]);

  const backToMenu = () => {
    setGameState(GameState.MENU);
    setCurrentLocation(null);
    setGameMode(null);
  }

  const renderContent = () => {
    switch (gameState) {
      case GameState.MENU:
        return <StartMenu 
                  onStart={handleModeSelection} 
                  isDailyChallengeCompleted={isDailyChallengeCompleted} 
                  onShowRanking={() => setGameState(GameState.RANKING)}
                  currentLanguage={language}
                  onLanguageChange={changeLanguage}
                  t={t}
                />;
      case GameState.LOADING:
        return <LoadingScreen text={t.loading} />;
      case GameState.PLAYING:
      case GameState.RESULT:
        if (currentLocation) {
          return (
            <GameUI
              location={currentLocation}
              round={round}
              score={score}
              lives={lives}
              gameMode={gameMode}
              timeLeft={timeLeft}
              rerollsLeft={rerollsLeft}
              onBackToMenu={backToMenu}
              onNextRound={handleNextRound}
              onGuess={handleGuess}
              onReroll={handleReroll}
              gameState={gameState}
              lastGuess={lastGuess}
              maxRounds={MAX_ROUNDS}
              theme={theme}
              t={t}
            />
          );
        }
        return <LoadingScreen text={t.loading} />;
      case GameState.GAME_OVER:
        return <EndGameScreen 
                  score={score} 
                  gameMode={gameMode}
                  onPlayAgain={() => gameMode !== null && handleStartGame(gameMode)} 
                  onBackToMenu={backToMenu} 
                  isPlayAgainDisabled={gameMode === GameMode.CLASSIC && isDailyChallengeCompleted}
                  isNewHighScore={isNewHighScore}
                  t={t}
                />;
      case GameState.RANKING:
        return <RankingScreen onBackToMenu={backToMenu} scores={highScores} t={t} />;
    }
  };

  return (
    <main className="min-h-screen font-sans text-gray-800 dark:text-white">
      {renderContent()}
      <PlayerNameModal
        isOpen={isNameModalVisible}
        onClose={() => setIsNameModalVisible(false)}
        onSubmit={handleNameSubmitAndStart}
        t={t}
      />
    </main>
  );
}