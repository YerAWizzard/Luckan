import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { ChristmasTrain } from '../components/ChristmasTrain';
import { Snowfall } from '../components/Snowfall';

export function ChooserPage() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <main className="login">
      <Snowfall />
      <div className="login__card chooser">
        <h1 className="login__title">Hej {me?.displayName}!</h1>
        <p className="login__subtitle">Vad vill du göra?</p>
        <div className="chooser__options">
          <Link to="/admin" className="chooser__option">
            <span className="chooser__icon" aria-hidden="true">🛠️</span>
            <strong>Administration</strong>
            <small>Kalendrar, luckor, mottagare och bilder</small>
          </Link>
          <Link to="/kalendrar" className="chooser__option">
            <span className="chooser__icon" aria-hidden="true">🎄</span>
            <strong>Kalender</strong>
            <small>Öppna dina egna luckor</small>
          </Link>
        </div>
        <button
          className="btn btn--ghost-light"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          Logga ut
        </button>
      </div>
      <ChristmasTrain />
    </main>
  );
}
