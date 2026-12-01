import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorText, get, post } from '../api';
import { useAuth } from '../auth';
import type { Me } from '../types';
import { ChristmasTrain } from '../components/ChristmasTrain';
import { Snowfall } from '../components/Snowfall';

/** Efter inloggning: administratör väljer läge, mottagare går direkt till sin kalender. */
export async function landingPath(me: Me): Promise<string> {
  if (me.isAdmin) return '/valj';
  const { calendars } = await get<{ calendars: { id: string }[] }>('/api/calendars');
  return calendars.length === 1 ? `/kalender/${calendars[0].id}` : '/kalendrar';
}

export function LoginPage() {
  const { me, refresh } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'code' | 'password'>('code');
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (me) void landingPath(me).then((p) => navigate(p, { replace: true }));
  }, [me, navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === 'code') await post('/api/auth/code', { code });
      else await post('/api/auth/login', { username, password });
      const user = await refresh();
      if (user) navigate(await landingPath(user), { replace: true });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <Snowfall />
      <div className="login__card">
        <div className="login__badge" aria-hidden="true">24</div>
        <h1 className="login__title">Adventskalendern</h1>
        <p className="login__subtitle">Logga in för att öppna dagens lucka</p>

        <div className="segmented" role="tablist" aria-label="Inloggningssätt">
          <button role="tab" aria-selected={mode === 'code'} className={mode === 'code' ? 'is-active' : ''} onClick={() => setMode('code')} type="button">
            Personlig kod
          </button>
          <button role="tab" aria-selected={mode === 'password'} className={mode === 'password' ? 'is-active' : ''} onClick={() => setMode('password')} type="button">
            Användarnamn
          </button>
        </div>

        <form onSubmit={submit} className="login__form">
          {mode === 'code' ? (
            <label className="field">
              <span>Din personliga kod</span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="XXXXX-XXXXX"
                autoComplete="one-time-code"
                autoCapitalize="characters"
                spellCheck={false}
                inputMode="text"
                className="code-input"
                required
                autoFocus
              />
            </label>
          ) : (
            <>
              <label className="field">
                <span>Användarnamn</span>
                <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" required autoFocus />
              </label>
              <label className="field">
                <span>Lösenord</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
              </label>
            </>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn--primary btn--lg" disabled={busy}>
            {busy ? 'Loggar in…' : 'Logga in'}
          </button>
        </form>
      </div>
      <footer className="login__footer">Version {__APP_VERSION__}</footer>
      <ChristmasTrain />
    </main>
  );
}
