import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { mockGameData } from '../utils/mock';
import { soundEngine } from '../utils/soundEngine';

const TerminalGame = () => {
  const [gameState, setGameState] = useState(mockGameData.initialGameState);
  const [currentText, setCurrentText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(true);
  const [animationQueue, setAnimationQueue] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const terminalRef = useRef(null);

  // Typing effect with sound
  const typeText = async (text, speed = 50) => {
    setIsTyping(true);
    setCurrentText('');
    
    for (let i = 0; i <= text.length; i++) {
      await new Promise(resolve => setTimeout(resolve, speed));
      setCurrentText(text.slice(0, i));
      
      // Add typing sound occasionally
      if (i < text.length && Math.random() < 0.3) {
        soundEngine.playType();
      }
    }
    setIsTyping(false);
  };

  // Scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [currentText, gameState.logs]);

  const startGame = async () => {
    setShowMenu(false);
    soundEngine.playRoundStart();
    await typeText("INIZIALIZZAZIONE BUCKSHOT ROULETTE...", 80);
    
    setTimeout(async () => {
      const newGameState = mockGameData.startNewGame();
      setGameState(newGameState);
      soundEngine.playAmbient(); // Start ambient terminal hum
      await typeText(`\n ROUND ${newGameState.currentRound} - PREPARAZIONE IN CORSO... \n\n${mockGameData.getASCIITable()}\n\nTI SIEDI AL TAVOLO. L'ARIA È PESANTE.\nIL FUCILE GIACE DAVANTI A TE, CARICATO CON ${newGameState.totalShells} COLPI:\n- ${newGameState.liveShells} LETALI 🔴\n- ${newGameState.blankShells} SALVE ⚪\n\nTOCCA A TE...`);
    }, 2000);
  };

  const shootSelf = async () => {
    if (gameState.currentPlayer !== 'player') return;
    
    const result = mockGameData.shootAction('self');
    setGameState(prev => ({ ...prev, ...result.newState }));
    
    if (result.outcome === 'blank') {
      soundEngine.playClick();
      await typeText(`\n*CLICK*\n\n💨 SALVA! HAI AVUTO FORTUNA.\nCONTINUI A GIOCARE...\n`);
    } else if (result.outcome === 'live') {
      soundEngine.playGunshot();
      const damageText = result.damage > 1 ? `\n🪚 LA SEGA HA FATTO DANNO DOPPIO! (-${result.damage} vite)` : `\n(-${result.damage} vita)`;
      if (result.newState.playerLives <= 0) {
        setTimeout(() => soundEngine.playDeath(), 500);
        await typeText(`\n💥 BOOM! 💀${damageText}\n\n${mockGameData.getDeathAnimation()}\n\nSEI MORTO! GAME OVER.\n\nPunteggio finale: ${result.newState.score}`);
        setTimeout(() => {
          setShowMenu(true);
          setGameState(mockGameData.initialGameState);
        }, 5000);
      } else {
        await typeText(`\n💥 BOOM! 🩸${damageText}\n\nSEI FERITO MA VIVO! Vite rimaste: ${'❤️'.repeat(result.newState.playerLives)}\nIl turno passa al nemico.\n`);
        setTimeout(() => aiTurn(), 2000);
      }
    }
  };

  const shootOpponent = async () => {
    if (gameState.currentPlayer !== 'player') return;
    
    const result = mockGameData.shootAction('opponent');
    setGameState(prev => ({ ...prev, ...result.newState }));
    
    if (result.outcome === 'blank') {
      soundEngine.playClick();
      await typeText(`\n*CLICK*\n\n💨 SALVA! Il nemico sorride...\nIl turno passa al nemico.\n`);
      setTimeout(() => aiTurn(), 2000);
    } else if (result.outcome === 'live') {
      soundEngine.playGunshot();
      const damageText = result.damage > 1 ? `\n🪚 LA SEGA HA FATTO DANNO DOPPIO! (-${result.damage} vite)` : `\n(-${result.damage} vita)`;
      if (result.newState.aiLives <= 0) {
        setTimeout(() => soundEngine.playVictory(), 500);
        await typeText(`\n💥 BOOM! 🎯${damageText}\n\nHAI UCCISO IL NEMICO!\n${mockGameData.getHitAnimation()}\n\nVittoria del round! +${result.scoreGained} punti`);
      } else {
        await typeText(`\n💥 BOOM! 🎯${damageText}\n\nHAI FERITO IL NEMICO! Vite nemico: ${'💙'.repeat(result.newState.aiLives)}\nContinui a giocare!\n`);
        return; // Continue playing
      }
      
      if (result.newState.currentRound > 3) {
        setTimeout(async () => {
          soundEngine.playVictory();
          await typeText(`\n🏆 VITTORIA TOTALE! 🏆\n\nHai completato tutti i round!\nPunteggio finale: ${result.newState.score}`);
          setTimeout(() => {
            setShowMenu(true);
            setGameState(mockGameData.initialGameState);
          }, 3000);
        }, 3000);
      } else {
        setTimeout(() => nextRound(), 3000);
      }
    }
  };

  const aiTurn = async () => {
    setGameState(prev => ({ ...prev, currentPlayer: 'ai' }));
    await typeText(`\nTURNO DEL NEMICO...\n${mockGameData.getAIThinking()}`);
    
    setTimeout(async () => {
      const result = mockGameData.aiAction();
      setGameState(prev => ({ ...prev, ...result.newState }));
      
      if (result.action === 'shoot_self') {
        if (result.outcome === 'blank') {
          soundEngine.playClick();
          await typeText(`\nIl nemico si spara... *CLICK* 💨\nSALVA! Continua a giocare...\n`);
        } else {
          soundEngine.playGunshot();
          const damageText = result.damage > 1 ? `\n🪚 IL NEMICO HA USATO LA SEGA! (-${result.damage} vite)` : `\n(-${result.damage} vita)`;
          if (result.newState.aiLives <= 0) {
            setTimeout(() => soundEngine.playVictory(), 500);
            await typeText(`\nIl nemico si spara... 💥${damageText}\n\n🎉 IL NEMICO È MORTO! 🎉\n\nVittoria del round! +${result.scoreGained} punti`);
            setTimeout(() => nextRound(), 3000);
          } else {
            await typeText(`\nIl nemico si spara... 💥🩸${damageText}\n\nIL NEMICO È FERITO! Vite nemico: ${'💙'.repeat(result.newState.aiLives)}\nContinua a giocare...\n`);
          }
        }
      } else if (result.action === 'shoot_player') {
        if (result.outcome === 'blank') {
          soundEngine.playClick();
          await typeText(`\nIl nemico ti spara... *CLICK* 💨\nSALVA! Tocca a te!\n`);
          setGameState(prev => ({ ...prev, currentPlayer: 'player' }));
        } else {
          soundEngine.playGunshot();
          const damageText = result.damage > 1 ? `\n🪚 IL NEMICO HA USATO LA SEGA! (-${result.damage} vite)` : `\n(-${result.damage} vita)`;
          if (result.newState.playerLives <= 0) {
            setTimeout(() => soundEngine.playDeath(), 500);
            await typeText(`\nIl nemico ti spara... 💥💀${damageText}\n\n${mockGameData.getDeathAnimation()}\n\nSEI MORTO! GAME OVER.\n\nPunteggio finale: ${result.newState.score}`);
            setTimeout(() => {
              setShowMenu(true);
              setGameState(mockGameData.initialGameState);
            }, 5000);
          } else {
            await typeText(`\nIl nemico ti spara... 💥🩸${damageText}\n\nSEI FERITO! Vite rimaste: ${'❤️'.repeat(result.newState.playerLives)}\nTocca a te!\n`);
            setGameState(prev => ({ ...prev, currentPlayer: 'player' }));
          }
        }
      }
    }, 3000);
  };

  const nextRound = async () => {
    const newRound = mockGameData.startNewRound(gameState.currentRound + 1, gameState.score);
    setGameState(newRound);
    soundEngine.playRoundStart();
    await typeText(`\n🔄 ROUND ${newRound.currentRound} 🔄\n\nIl fucile viene ricaricato...\n${newRound.totalShells} colpi: ${newRound.liveShells} letali 🔴, ${newRound.blankShells} salve ⚪\n\nNuovi oggetti disponibili!\nTocca a te...`);
  };

  const useItem = async (itemType) => {
    if (!gameState.items[itemType] || gameState.items[itemType] <= 0) return;
    
    // Play appropriate sound for each item
    if (itemType === 'saw') {
      soundEngine.playSaw();
    } else {
      soundEngine.playItemUse();
    }
    
    const result = mockGameData.useItem(itemType, gameState);
    setGameState(prev => ({ ...prev, ...result.newState }));
    await typeText(result.message);
  };

  if (showMenu) {
    return (
      <div className="min-h-screen bg-black text-green-400 p-8 font-mono">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <pre className="text-red-500 text-lg mb-4">
{`
██████╗ ██╗   ██╗ ██████╗██╗  ██╗███████╗██╗  ██╗ ██████╗ ████████╗
██╔══██╗██║   ██║██╔════╝██║ ██╔╝██╔════╝██║  ██║██╔═══██╗╚══██╔══╝
██████╔╝██║   ██║██║     █████╔╝ ███████╗███████║██║   ██║   ██║   
██╔══██╗██║   ██║██║     ██╔═██╗ ╚════██║██╔══██║██║   ██║   ██║   
██████╔╝╚██████╔╝╚██████╗██║  ██╗███████║██║  ██║╚██████╔╝   ██║   
╚═════╝  ╚═════╝  ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝    ╚═╝   

██████╗  ██████╗ ██╗   ██╗██╗     ███████╗████████╗████████╗███████╗
██╔══██╗██╔═══██╗██║   ██║██║     ██╔════╝╚══██╔══╝╚══██╔══╝██╔════╝
██████╔╝██║   ██║██║   ██║██║     █████╗     ██║      ██║   █████╗  
██╔══██╗██║   ██║██║   ██║██║     ██╔══╝     ██║      ██║   ██╔══╝  
██║  ██║╚██████╔╝╚██████╔╝███████╗███████╗   ██║      ██║   ███████╗
╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚══════╝╚══════╝   ╚═╝      ╚═╝   ╚══════╝
`}
            </pre>
            <div className="text-white text-xl mb-8">
              <div className="animate-pulse">VERSIONE TERMINALE</div>
              <div className="text-sm text-gray-400 mt-2">Gioco di sopravvivenza psicologica</div>
            </div>
          </div>
          
          <Card className="bg-gray-900 border-green-500 p-6">
            <div className="text-center">
              <h3 className="text-red-400 text-xl mb-4">⚠️ ATTENZIONE ⚠️</h3>
              <p className="mb-6 text-gray-300">
                Questo è un gioco di roulette russa con fucile a canna mozza.
                <br />Userai colpi letali e salve per sopravvivere contro un avversario AI.
                <br />La tensione è reale. Sei pronto?
              </p>
              
              <div className="space-y-4">
                <div className="text-left space-y-2 text-sm">
                  <div>🎯 <span className="text-yellow-400">OBIETTIVO:</span> Sopravvivi a 3 round contro l'AI</div>
                  <div>🔫 <span className="text-yellow-400">MECCANICHE:</span> Fucile con colpi letali (🔴) e salve (⚪)</div>
                  <div>🎒 <span className="text-yellow-400">OGGETTI:</span> Lente d'ingrandimento, sigarette, manette e altro</div>
                  <div>💀 <span className="text-yellow-400">RISCHIO:</span> Un colpo letale = morte istantanea</div>
                </div>
                
                <Button 
                  onClick={startGame}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
                >
                  INIZIA LA PARTITA
                </Button>
                
                <Button 
                  onClick={() => {
                    const newState = soundEngine.toggleSound();
                    setSoundEnabled(newState);
                  }}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 text-sm"
                >
                  🔊 AUDIO: {soundEnabled ? 'ON' : 'OFF'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-green-400 p-4 font-mono">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="text-red-500 text-lg">BUCKSHOT ROULETTE - TERMINAL</div>
          <div className="text-sm text-gray-400">Round {gameState.currentRound} | Score: {gameState.score} | Lives: {'❤️'.repeat(gameState.playerLives)} | AI: {'💙'.repeat(gameState.aiLives)}</div>
          <Button 
            onClick={() => {
              const newState = soundEngine.toggleSound();
              setSoundEnabled(newState);
            }}
            className="mt-2 bg-gray-800 hover:bg-gray-700 text-white px-3 py-1 text-xs"
          >
            🔊 {soundEnabled ? 'ON' : 'OFF'}
          </Button>
        </div>

        {/* Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Terminal Output */}
          <div className="lg:col-span-2">
            <Card className="bg-gray-900 border-green-500 h-96 overflow-hidden">
              <div 
                ref={terminalRef}
                className="h-full overflow-y-auto p-4 font-mono text-sm leading-relaxed"
              >
                <div className="whitespace-pre-wrap">
                  {gameState.logs.join('\n')}
                  {currentText && (
                    <div className="text-yellow-300">
                      {currentText}
                      {isTyping && <span className="animate-pulse">_</span>}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            {/* Action Buttons */}
            <Card className="bg-gray-900 border-green-500 p-4">
              <h3 className="text-yellow-400 mb-3">AZIONI</h3>
              <div className="space-y-2">
                <Button 
                  onClick={shootSelf}
                  disabled={gameState.currentPlayer !== 'player' || isTyping}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  🔫 SPARA A TE STESSO
                </Button>
                <Button 
                  onClick={shootOpponent}
                  disabled={gameState.currentPlayer !== 'player' || isTyping}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  🎯 SPARA AL NEMICO
                </Button>
              </div>
            </Card>

            {/* Items */}
            <Card className="bg-gray-900 border-green-500 p-4">
              <h3 className="text-yellow-400 mb-3">OGGETTI</h3>
              <div className="space-y-2 text-xs">
                {Object.entries(gameState.items).map(([item, count]) => (
                  <div key={item} className="flex justify-between items-center">
                    <span className="flex items-center">
                      {mockGameData.getItemIcon(item)} {mockGameData.getItemName(item)}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-white">x{count}</span>
                      <Button 
                        onClick={() => useItem(item)}
                        disabled={count <= 0 || gameState.currentPlayer !== 'player' || isTyping}
                        className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600"
                      >
                        USA
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Game Status */}
            <Card className="bg-gray-900 border-green-500 p-4">
              <h3 className="text-yellow-400 mb-3">STATUS</h3>
              <div className="space-y-2 text-xs">
                <div>Colpi rimasti: {gameState.remainingShells}</div>
                <div>Letali stimati: {gameState.knownLiveShells}</div>
                <div>Salve stimate: {gameState.knownBlankShells}</div>
                <div>Turno: {gameState.currentPlayer === 'player' ? 'TUO' : 'NEMICO'}</div>
                {gameState.sawActive && <div className="text-red-400 animate-pulse">🪚 SEGA ATTIVA! Prossimo colpo: DANNO DOPPIO</div>}
                <div className="text-yellow-300">
                  {gameState.currentPlayer === 'ai' && '🤖 AI sta pensando...'}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TerminalGame;