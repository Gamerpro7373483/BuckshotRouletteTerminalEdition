# Buckshot Roulette - API Contracts & Implementation Guide

## API Endpoints

### Game Management
- `POST /api/game/start` - Inizia nuova partita
- `GET /api/game/{game_id}` - Ottieni stato partita
- `POST /api/game/{game_id}/action` - Esegui azione (sparo/uso oggetto)
- `DELETE /api/game/{game_id}` - Termina partita

### Statistics
- `GET /api/stats/player` - Statistiche giocatore
- `POST /api/stats/game-result` - Salva risultato partita

## Data Models

### GameState
```json
{
  "id": "uuid",
  "currentRound": 1,
  "score": 0,
  "playerLives": 3,
  "aiLives": 3,
  "currentPlayer": "player|ai",
  "shellSequence": ["live", "blank", "live"],
  "currentShellIndex": 0,
  "items": {
    "magnifier": 2,
    "cigarettes": 1,
    "handcuffs": 1,
    "saw": 0,
    "beer": 0
  },
  "gameStatus": "active|completed|game_over",
  "logs": ["string array"],
  "createdAt": "timestamp"
}
```

### Action Request
```json
{
  "type": "shoot_self|shoot_opponent|use_item",
  "itemType": "magnifier|cigarettes|handcuffs|saw|beer",
  "sessionId": "uuid"
}
```

## Mock Data Replacement

### Current Mock Functions to Replace:
1. `mockGameData.startNewGame()` → API call to `/api/game/start`
2. `mockGameData.shootAction()` → API call to `/api/game/{id}/action`
3. `mockGameData.aiAction()` → Handled server-side with AI logic
4. `mockGameData.useItem()` → API call to `/api/game/{id}/action`
5. Shell sequence generation → Server-side deterministic logic

### Frontend Integration Changes:
1. Replace mock calls with axios API calls
2. Add error handling for network requests
3. Implement loading states during API calls
4. Add session persistence with localStorage
5. Real-time game state updates

## Backend Implementation Requirements

### Core Features:
1. **Game Logic Engine**: Deterministic shell sequences, round progression
2. **AI Player**: Strategic decision making based on known information
3. **Item System**: All 5 items with proper game mechanics
4. **Session Management**: Persistent game states
5. **Statistics Tracking**: Win/loss ratios, high scores

### Database Collections:
- `games`: Active and completed game states
- `player_stats`: Aggregated player statistics
- `game_sessions`: Session management

### Business Logic:
1. **Shell Sequence**: Pre-generated, shuffled deterministically
2. **AI Strategy**: Risk assessment based on known shells and items
3. **Item Effects**: Magnifier reveals next shell, cigarettes heal, etc.
4. **Round Progression**: Increasing difficulty and shell counts
5. **Scoring System**: Points based on round completion and efficiency

## Testing Strategy
1. Test each API endpoint individually
2. Test complete game flow from start to finish
3. Test AI decision making logic
4. Test item usage and effects
5. Test edge cases (empty shells, last round, etc.)

## Implementation Priority:
1. Basic game CRUD operations
2. Shell sequence and shooting logic
3. AI player implementation
4. Item system
5. Statistics and persistence