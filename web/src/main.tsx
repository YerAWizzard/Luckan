import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './auth';
import { App } from './App';
import './styles/base.css';
import './styles/calendar.css';
import './styles/door-opening.css';
import './styles/adventure.css';
import './styles/greveholm.css';
import './styles/albert.css';
import './styles/quiz.css';
import './styles/puzzles.css';
import './styles/live-stage.css';
import './styles/burrow-portkey.css';
import './styles/royal.css';
import './styles/hogwarts.css';
import './styles/tardis.css';
import './styles/liseberg.css';
import './styles/shrek.css';
import './styles/trolltider.css';
import './styles/bean.css';
import './styles/homealone.css';
import './styles/krampus.css';
import './styles/lucia.css';
import './styles/kattjul.css';
import './styles/burrow.css';
import './styles/dickens.css';
import './styles/cartoon.css';
import './styles/nightmare.css';
import './styles/grinch.css';
import './styles/festive.css';
import './styles/train.css';
import './styles/sleigh.css';
import './styles/design-system.css';
import './styles/step-layout.css';
import './styles/admin.css';
import './styles/test-tools.css';
import './styles/find.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);

// Service worker endast i byggd version (inte i Vite-utvecklingsläge).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
