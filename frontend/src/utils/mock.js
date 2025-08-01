// Mock data and game logic for Buckshot Roulette Terminal

export const mockGameData = {
  initialGameState: {
    currentRound: 1,
    score: 0,
    playerLives: 6,
    aiLives: 6,
    currentPlayer: 'player',
    totalShells: 0,
    liveShells: 0,
    blankShells: 0,
    remainingShells: 0,
    knownLiveShells: 0,
    knownBlankShells: 0,
    items: {
      magnifier: 0,
      cigarettes: 0,
      handcuffs: 0,
      saw: 0,
      beer: 0
    },
    logs: []
  },

  // ASCII Art and Animations
  getASCIITable: () => {
    return `
    ╔══════════════════════════════════════╗
    ║                                      ║
    ║        🕯️              🕯️              ║
    ║                                      ║
    ║              🔫                      ║
    ║        ________________              ║
    ║       |                |             ║
    ║       |   BUCKSHOT     |             ║
    ║       |   ROULETTE     |             ║
    ║       |________________|             ║
    ║                                      ║
    ║        🕯️              🕯️              ║
    ║                                      ║
    ╚══════════════════════════════════════╝`;
  },

  getDeathAnimation: () => {
    return `
    💀💀💀💀💀💀💀💀💀💀💀💀💀💀💀
    💀                           💀
    💀    ████████████████████   💀
    💀    ████████████████████   💀
    💀    ████████████████████   💀
    💀    ████████████████████   💀
    💀                           💀
    💀💀💀💀💀💀💀💀💀💀💀💀💀💀💀
    
         💀 GAME OVER 💀
         
      IL BUIO TI AVVOLGE...`;
  },

  getHitAnimation: () => {
    return `
    🎯💥🎯💥🎯💥🎯💥🎯💥🎯
    
         ████████████
         ████████████
         ████████████
         ████████████
         
      🎉 COLPO VINCENTE! 🎉`;
  },

  getAIThinking: () => {
    const thoughts = [
      "\n🤖 L'AI sta analizzando le probabilità...",
      "\n🤖 Calcolo in corso: rischio vs ricompensa...",
      "\n🤖 Valutazione strategica...",
      "\n🤖 Decisione presa..."
    ];
    return thoughts[Math.floor(Math.random() * thoughts.length)];
  },

  // Game Logic Functions
  startNewGame: () => {
    const round1 = mockGameData.generateRoundData(1);
    return {
      ...mockGameData.initialGameState,
      ...round1,
      logs: ["BENVENUTO AL BUCKSHOT ROULETTE TERMINAL!"]
    };
  },

  generateRoundData: (round) => {
    // Progressive difficulty
    const totalShells = Math.min(2 + round, 8);
    const liveShells = Math.ceil(totalShells * (0.3 + round * 0.1));
    const blankShells = totalShells - liveShells;
    
    // Distribute items based on round
    const items = {
      magnifier: Math.min(round, 2),
      cigarettes: round >= 2 ? 1 : 0,
      handcuffs: round >= 2 ? 1 : 0,
      saw: round >= 3 ? 1 : 0,
      beer: round >= 3 ? 1 : 0
    };

    return {
      currentRound: round,
      totalShells,
      liveShells,
      blankShells,
      remainingShells: totalShells,
      knownLiveShells: liveShells,
      knownBlankShells: blankShells,
      items,
      currentPlayer: 'player',
      shellSequence: mockGameData.generateShellSequence(liveShells, blankShells)
    };
  },

  generateShellSequence: (live, blank) => {
    const sequence = [];
    for (let i = 0; i < live; i++) sequence.push('live');
    for (let i = 0; i < blank; i++) sequence.push('blank');
    
    // Shuffle the sequence
    for (let i = sequence.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
    }
    
    return sequence;
  },

  startNewRound: (round, currentScore) => {
    const roundData = mockGameData.generateRoundData(round);
    return {
      ...mockGameData.initialGameState,
      ...roundData,
      currentRound: round,
      score: currentScore,
      logs: [`ROUND ${round} INIZIATO!`]
    };
  },

  shootAction: (target) => {
    // Simulate shell outcome (in real app, this would be deterministic based on sequence)
    const outcomes = ['live', 'blank'];
    const weights = target === 'self' ? [0.4, 0.6] : [0.5, 0.5]; // Slightly favor blanks for self-shots
    const outcome = outcomes[Math.random() < weights[0] ? 0 : 1];
    
    const scoreGained = outcome === 'live' && target === 'opponent' ? 100 * mockGameData.initialGameState.currentRound : 0;
    
    // Damage calculation: normal shot = 1 damage, saw active = 2 damage
    const damage = mockGameData.initialGameState.sawActive ? 2 : 1;
    
    let newPlayerLives = mockGameData.initialGameState.playerLives;
    let newAiLives = mockGameData.initialGameState.aiLives;
    
    if (outcome === 'live') {
      if (target === 'self') {
        newPlayerLives = Math.max(0, newPlayerLives - damage);
      } else {
        newAiLives = Math.max(0, newAiLives - damage);
      }
    }
    
    return {
      outcome,
      damage,
      scoreGained,
      newState: {
        remainingShells: Math.max(0, mockGameData.initialGameState.remainingShells - 1),
        score: mockGameData.initialGameState.score + scoreGained,
        playerLives: newPlayerLives,
        aiLives: newAiLives,
        currentPlayer: outcome === 'blank' && target === 'self' ? 'player' : 'ai',
        sawActive: false // Reset saw after use
      }
    };
  },

  aiAction: () => {
    // Simple AI logic - in real app this would be more sophisticated
    const actions = ['shoot_self', 'shoot_player'];
    const action = actions[Math.floor(Math.random() * actions.length)];
    
    const outcome = Math.random() < 0.5 ? 'live' : 'blank';
    const damage = mockGameData.initialGameState.sawActive ? 2 : 1;
    
    let newPlayerLives = mockGameData.initialGameState.playerLives;
    let newAiLives = mockGameData.initialGameState.aiLives;
    let scoreGained = 0;
    
    if (outcome === 'live') {
      if (action === 'shoot_self') {
        newAiLives = Math.max(0, newAiLives - damage);
        scoreGained = 100 * mockGameData.initialGameState.currentRound;
      } else {
        newPlayerLives = Math.max(0, newPlayerLives - damage);
      }
    }
    
    return {
      action,
      outcome,
      damage,
      scoreGained,
      newState: {
        remainingShells: Math.max(0, mockGameData.initialGameState.remainingShells - 1),
        playerLives: newPlayerLives,
        aiLives: newAiLives,
        currentPlayer: outcome === 'blank' ? 'player' : 'ai',
        sawActive: false // Reset saw after use
      }
    };
  },

  useItem: (itemType, gameState) => {
    const messages = {
      magnifier: "\n🔍 Hai usato la lente d'ingrandimento!\nVedi il prossimo colpo: " + (Math.random() < 0.5 ? "🔴 LETALE" : "⚪ SALVA"),
      cigarettes: "\n🚬 Hai fumato una sigaretta.\n+1 vita recuperata! Ti senti meglio...",
      handcuffs: "\n⛓️ Hai ammanettato l'avversario!\nSalterà il prossimo turno.",
      saw: "\n🪚 Hai segato il fucile!\nIl prossimo colpo farà DANNO DOPPIO (2 vite)!",
      beer: "\n🍺 Hai bevuto una birra.\nHai espulso il colpo attuale dal fucile!"
    };

    const newItems = { ...gameState.items };
    newItems[itemType] = Math.max(0, newItems[itemType] - 1);

    return {
      message: messages[itemType] || "Oggetto usato!",
      newState: {
        items: newItems,
        playerLives: itemType === 'cigarettes' ? Math.min(6, gameState.playerLives + 1) : gameState.playerLives,
        sawActive: itemType === 'saw' ? true : gameState.sawActive
      }
    };
  },

  // Item helpers
  getItemIcon: (item) => {
    const icons = {
      magnifier: '🔍',
      cigarettes: '🚬',
      handcuffs: '⛓️',
      saw: '🪚',
      beer: '🍺'
    };
    return icons[item] || '❓';
  },

  getItemName: (item) => {
    const names = {
      magnifier: 'Lente',
      cigarettes: 'Sigarette',
      handcuffs: 'Manette',
      saw: 'Sega',
      beer: 'Birra'
    };
    return names[item] || 'Sconosciuto';
  }
};