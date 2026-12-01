import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorText, get } from '../api';
import { useAuth } from '../auth';
import { ChristmasTrain } from '../components/ChristmasTrain';
import { Snowfall } from '../components/Snowfall';

interface Item {
  id: string;
  name: string;
  description: string;
  year: number;
  doorCount: number;
  openedCount: number;
}

export function CalendarPickerPage() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    get<{ calendars: Item[] }>('/api/calendars')
      .then((r) => setItems(r.calendars))
      .catch((e) => setError(errorText(e)));
  }, []);

  return (
    <main className="login">
      <Snowfall />
      <div className="login__card picker">
        <h1 className="login__title">Dina kalendrar</h1>
        {error && <p className="form-error">{error}</p>}
        {items === null && !error && <div className="spinner" />}
        {items?.length === 0 && <p className="login__subtitle">Du har inga publicerade kalendrar ännu. Titta tillbaka snart!</p>}
        <ul className="picker__list">
          {items?.map((c) => (
            <li key={c.id}>
              <Link to={`/kalender/${c.id}`} className="picker__item">
                <span className="picker__name">{c.name}</span>
                {c.description && <span className="picker__desc">{c.description}</span>}
                <span className="picker__meta">
                  {c.openedCount} av {c.doorCount} luckor öppnade
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="row row--center">
          {me?.isAdmin && (
            <Link className="btn btn--ghost-light" to="/valj">
              Tillbaka
            </Link>
          )}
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
      </div>
      <ChristmasTrain />
    </main>
  );
}
