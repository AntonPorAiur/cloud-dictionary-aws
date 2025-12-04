import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const App = () => {
  const [currentTerm, setCurrentTerm] = useState(null);
  const [userGuess, setUserGuess] = useState('');
  const [message, setMessage] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Updated API URL for the new Lambda function that returns a random term
  const apiUrl = 'https://ne7ht5lqj7.execute-api.us-east-1.amazonaws.com/dev/guess-term';

  const startGame = () => {
    setIsLoading(true);
    setMessage('');
    axios
      .get(apiUrl)
      .then(response => {
        console.log('API Response:', response.data);
        setCurrentTerm(response.data);
        setAttemptsLeft(3);
        setGameOver(false);
        setUserGuess('');
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        setMessage('Error al cargar una nueva palabra. Inténtalo de nuevo.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleGuess = (e) => {
    e.preventDefault();
    if (!userGuess.trim() || gameOver) return;

    // Case-insensitive comparison
    if (userGuess.toLowerCase() === currentTerm.term.toLowerCase()) {
      setMessage(`¡Correcto! La palabra era "${currentTerm.term}".`);
      setGameOver(true);
    } else {
      const newAttemptsLeft = attemptsLeft - 1;
      setAttemptsLeft(newAttemptsLeft);
      setUserGuess('');

      if (newAttemptsLeft > 0) {
        setMessage(`Incorrecto. Te quedan ${newAttemptsLeft} ${newAttemptsLeft > 1 ? 'intentos' : 'intento'}.`);
      } else {
        setMessage(`¡Se acabaron los intentos! La palabra era "${currentTerm.term}".`);
        setGameOver(true);
      }
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Adivina la Palabra</h1>
        <p>Adivina el término de la nube basado en su definición.</p>
      </header>
      <div className="game-container">
        <button onClick={startGame} className="start-button" disabled={isLoading}>
          {isLoading ? 'Cargando...' : 'Nuevo Juego'}
        </button>

        {currentTerm && !gameOver && (
          <div className="card">
            <h3>Definición</h3>
            <p>{currentTerm.definition}</p>
            <p className="attempts">Intentos restantes: {attemptsLeft}</p>
            <form onSubmit={handleGuess}>
              <input
                type="text"
                value={userGuess}
                onChange={(e) => setUserGuess(e.target.value)}
                placeholder="Escribe tu respuesta"
                disabled={gameOver}
                autoFocus
              />
              <button type="submit" disabled={gameOver || !userGuess.trim()}>
                Adivinar
              </button>
            </form>
          </div>
        )}

        {message && (
          <p className={`message ${gameOver && message.includes('Correcto') ? 'success' : gameOver ? 'error' : ''}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default App;
