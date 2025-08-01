import React, { useState, useEffect, useRef } from 'react';
import { Clock, CheckCircle, XCircle, Droplets, Sparkles } from 'lucide-react';

type Step = 'washing-ready' | 'timer' | 'rinsing-ready' | 'completed' | 'cancelled';

function App() {
  const [currentStep, setCurrentStep] = useState<Step>('washing-ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Fonction pour créer et jouer un son de sonnerie
  const playAlarmSound = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const audioContext = audioContextRef.current;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5);
    
    // Répéter le son 3 fois
    setTimeout(() => {
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      osc2.frequency.setValueAtTime(800, audioContext.currentTime);
      gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
      osc2.start();
      osc2.stop(audioContext.currentTime + 0.5);
    }, 600);
    
    setTimeout(() => {
      const osc3 = audioContext.createOscillator();
      const gain3 = audioContext.createGain();
      osc3.connect(gain3);
      gain3.connect(audioContext.destination);
      osc3.frequency.setValueAtTime(800, audioContext.currentTime);
      gain3.gain.setValueAtTime(0.3, audioContext.currentTime);
      osc3.start();
      osc3.stop(audioContext.currentTime + 0.5);
    }, 1200);
  };

  // Gestion du minuteur
  useEffect(() => {
    let interval: number;
    
    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerActive) {
      setIsTimerActive(false);
      playAlarmSound();
      setTimeout(() => {
        setCurrentStep('rinsing-ready');
      }, 1500);
    }
    
    return () => clearInterval(interval);
  }, [isTimerActive, timeLeft]);

  const handleWashingOk = () => {
    setCurrentStep('timer');
    setIsTimerActive(true);
    setTimeLeft(30);
  };

  const handleCancel = () => {
    setCurrentStep('cancelled');
    setIsTimerActive(false);
  };

  const handleRinsingOk = () => {
    setCurrentStep('completed');
  };

  const handleRestart = () => {
    setCurrentStep('washing-ready');
    setTimeLeft(30);
    setIsTimerActive(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return ((30 - timeLeft) / 30) * 100;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full mx-auto border border-blue-100">
        
        {/* Étape 1: Prêt pour le lavage */}
        {currentStep === 'washing-ready' && (
          <div className="text-center space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                <Droplets className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Êtes-vous prêt pour le lavage ?
              </h1>
              <p className="text-gray-600">
                Le cycle de lavage va commencer automatiquement
              </p>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={handleWashingOk}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                OK - Commencer
              </button>
              
              <button
                onClick={handleCancel}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Étape 2: Minuteur */}
        {currentStep === 'timer' && (
          <div className="text-center space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center animate-pulse">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Lavage en cours...
              </h1>
            </div>
            
            <div className="space-y-6">
              <div className="relative w-40 h-40 mx-auto">
                <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 144 144">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={377}
                    strokeDashoffset={377 - (377 * getProgressPercentage()) / 100}
                    className="transition-all duration-1000 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-800">
                      {formatTime(timeLeft)}
                    </div>
                    <div className="text-sm text-gray-500">restant</div>
                  </div>
                </div>
              </div>
              
              <div className="text-gray-600">
                Veuillez patienter pendant le cycle de lavage
              </div>
              
              <button
                onClick={handleCancel}
                className="w-full bg-red-100 hover:bg-red-200 text-red-700 font-medium py-3 px-6 rounded-xl transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                Arrêter
              </button>
            </div>
          </div>
        )}

        {/* Étape 3: Prêt pour le rinçage */}
        {currentStep === 'rinsing-ready' && (
          <div className="text-center space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-cyan-500 rounded-full flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Êtes-vous prêt pour le rinçage ?
              </h1>
              <p className="text-gray-600">
                Le lavage est terminé, place au rinçage
              </p>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={handleRinsingOk}
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-medium py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                OK - Rincer
              </button>
              
              <button
                onClick={handleCancel}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Étape finale: Terminé */}
        {currentStep === 'completed' && (
          <div className="text-center space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Processus terminé !
              </h1>
              <p className="text-gray-600">
                Le lavage et le rinçage sont maintenant terminés
              </p>
            </div>
            
            <button
              onClick={handleRestart}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg"
            >
              Recommencer
            </button>
          </div>
        )}

        {/* Étape annulée */}
        {currentStep === 'cancelled' && (
          <div className="text-center space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-red-500 rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                Processus annulé
              </h1>
              <p className="text-gray-600">
                Le cycle de lavage a été interrompu
              </p>
            </div>
            
            <button
              onClick={handleRestart}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-4 px-6 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg"
            >
              Recommencer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;