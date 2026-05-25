import { useState, useEffect } from 'react';
import SplashScreen from './SplashScreen.jsx';
import LoginScreen  from './LoginScreen.jsx';
import MainShell    from './MainShell.jsx';
import { useGameState } from '../hooks/useGameState.js';
import { useLocation  } from '../hooks/useLocation.js';

function isLoggedIn() {
  return !!localStorage.getItem('3bq_tel');
}

export default function App() {
  const [screen, setScreen] = useState(() => isLoggedIn() ? 'app' : 'splash');
  const game     = useGameState();
  const location = useLocation();

  
  useEffect(() => { location.requestLocation(); }, []); 

  function handleLogout() {
    localStorage.removeItem('3bq_tel');
    localStorage.removeItem('3bq_name');
    setScreen('splash');
  }

  if (screen === 'splash') return <SplashScreen onContinue={() => setScreen('login')} />;
  if (screen === 'login')  return <LoginScreen  onLogin={() => setScreen('app')} />;
  return <MainShell game={game} location={location} onLogout={handleLogout} />;
}