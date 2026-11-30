import { useState, type FormEvent } from 'react';
import { del, patch, post } from '../api';
import type { AdminGroup, AdminUser } from '../types';
import { Feedback, Modal, formatDateTime, useAction, useLoad } from './common';

export function UsersAdmin() {
  const { data, error, reload } = useLoad<{ users: AdminUser[] }>('/api/admin/users');
  const groups = useLoad<{ groups: AdminGroup[] }>('/api/admin/groups');
  const action = useAction();
  const [form, setForm] = useState({ displayName: '', username: '', password: '', role: 'member' as 'member' | 'admin' });
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [codesFor, setCodesFor] = useState<AdminUser | null>(null);
  const [newCode, setNewCode] = useState<{ user: AdminUser; code: string } | null>(null);
  const groupName = (id: string) => groups.data?.groups.find((g) => g.id === id)?.name ?? '';

  async function create(e: FormEvent) {
    e.preventDefault();
    const ok = await action.run(async () => {
      await post('/api/admin/users', {
        displayName: form.displayName,
        username: form.username || null,
        password: form.password || null,
        role: form.role,
      });
      await reload();
    }, 'Användaren är skapad');
    if (ok) setForm({ displayName: '', username: '', password: '', role: 'member' });
  }

  async function generateCode(u: AdminUser, revokeExisting: boolean) {
    await action.run(async () => {
      const { code } = await post<{ code: string }>(`/api/admin/users/${u.id}/codes`, { revokeExisting });
      setNewCode({ user: u, code });
      await reload();
    });
  }

  return (
    <section>
      <div className="page-head">
        <h1>Användare</h1>
      </div>
      <form className="panel form-grid" onSubmit={create}>
        <h2 className="span-all">Ny användare</h2>
        <label className="field">
          <span>Namn</span>
          <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required maxLength={80} />
        </label>
        <label className="field">
          <span>Roll</span>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'member' | 'admin' })}>
            <option value="member">Mottagare</option>
            <option value="admin">Administratör</option>
          </select>
        </label>
        <label className="field">
          <span>Användarnamn {form.role === 'member' && <small>(valfritt)</small>}</span>
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="off" required={form.role === 'admin'} />
        </label>
        <label className="field">
          <span>Lösenord {form.role === 'member' && <small>(valfritt, minst 10 tecken)</small>}</span>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" minLength={10} required={form.role === 'admin'} />
        </label>
        <p className="muted span-all small">Mottagare loggar oftast in med en personlig kod – skapa den efter att användaren lagts till. Personliga koder ger aldrig administratörsbehörighet.</p>
        <div className="span-all row">
          <button className="btn btn--primary" disabled={action.busy}>
            Skapa användare
          </button>
        </div>
      </form>
      <Feedback error={error ?? action.error} notice={action.notice} />

      <div className="panel table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Namn</th>
              <th>Inloggning</th>
              <th>Grupper</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data?.users.map((u) => (
              <tr key={u.id} className={u.active ? '' : 'is-inactive'}>
                <td>
                  <strong>{u.displayName}</strong> {u.role === 'admin' && <span className="badge">Admin</span>} {u.isSelf && <small className="muted">(du)</small>}
                </td>
                <td className="small">
                  {u.username ? <div>Användarnamn: {u.username}{u.hasPassword ? ' + lösenord' : ''}</div> : null}
                  <div>
                    {u.activeCodes} aktiv{u.activeCodes === 1 ? '' : 'a'} kod{u.activeCodes === 1 ? '' : 'er'}
                    {u.lastCodeUse && <span className="muted"> · senast {formatDateTime(u.lastCodeUse)}</span>}
                  </div>
                </td>
                <td className="small">{u.groupIds.map(groupName).join(', ') || '–'}</td>
                <td>{u.active ? 'Aktiv' : 'Inaktiverad'}</td>
                <td className="row row--wrap row--end">
                  <button className="btn btn--small" onClick={() => generateCode(u, false)}>
                    Ny kod
                  </button>
                  <button className="btn btn--small btn--ghost" onClick={() => setCodesFor(u)}>
                    Koder
                  </button>
                  <button className="btn btn--small btn--ghost" onClick={() => setEditing(u)}>
                    Redigera
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {newCode && (
        <Modal title={`Personlig kod för ${newCode.user.displayName}`} onClose={() => setNewCode(null)}>
          <p>Koden visas bara nu. Skriv ned den eller kopiera och ge den till {newCode.user.displayName}.</p>
          <div className="big-code">{newCode.code}</div>
          <div className="row">
            <button className="btn btn--primary" onClick={() => navigator.clipboard?.writeText(newCode.code).catch(() => undefined)}>
              Kopiera
            </button>
            <button className="btn btn--ghost" onClick={() => setNewCode(null)}>
              Klar
            </button>
          </div>
        </Modal>
      )}
      {codesFor && <CodesModal user={codesFor} onClose={() => setCodesFor(null)} onChanged={reload} onNew={(revoke) => generateCode(codesFor, revoke)} />}
      {editing && <EditUserModal user={editing} onClose={() => setEditing(null)} onSaved={reload} />}
    </section>
  );
}

function CodesModal({ user, onClose, onChanged, onNew }: { user: AdminUser; onClose: () => void; onChanged: () => Promise<void>; onNew: (revoke: boolean) => void }) {
  const { data, reload } = useLoad<{ codes: { id: string; hint: string; label: string | null; createdAt: string; revokedAt: string | null; lastUsedAt: string | null }[] }>(
    `/api/admin/users/${user.id}/codes`,
  );
  const action = useAction();
  return (
    <Modal title={`Koder för ${user.displayName}`} onClose={onClose}>
      <p className="muted small">Koder lagras hashade och kan inte visas igen. Återkalla en kod om den kommit på avvägar – personen loggas då ut.</p>
      <table className="table">
        <thead>
          <tr>
            <th>Slutar på</th>
            <th>Skapad</th>
            <th>Senast använd</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {data?.codes.map((c) => (
            <tr key={c.id} className={c.revokedAt ? 'is-inactive' : ''}>
              <td>…{c.hint}</td>
              <td>{formatDateTime(c.createdAt)}</td>
              <td>{formatDateTime(c.lastUsedAt)}</td>
              <td>
                {c.revokedAt ? (
                  <small>Återkallad</small>
                ) : (
                  <button
                    className="btn btn--small btn--danger"
                    onClick={() =>
                      action.run(async () => {
                        await del(`/api/admin/users/${user.id}/codes/${c.id}`);
                        await reload();
                        await onChanged();
                      })
                    }
                  >
                    Återkalla
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Feedback error={action.error} />
      <div className="row">
        <button
          className="btn btn--primary"
          onClick={() => {
            onNew(true);
            onClose();
          }}
        >
          Ersätt med ny kod
        </button>
      </div>
    </Modal>
  );
}

function EditUserModal({ user, onClose, onSaved }: { user: AdminUser; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ displayName: user.displayName, username: user.username ?? '', role: user.role, active: user.active });
  const [password, setPassword] = useState('');
  const action = useAction();

  return (
    <Modal title={`Redigera ${user.displayName}`} onClose={onClose}>
      <form
        className="form-grid"
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await action.run(async () => {
            await patch(`/api/admin/users/${user.id}`, { ...form, username: form.username || null });
            await onSaved();
          });
          if (ok) onClose();
        }}
      >
        <label className="field">
          <span>Namn</span>
          <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
        </label>
        <label className="field">
          <span>Användarnamn</span>
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="off" />
        </label>
        <label className="field">
          <span>Roll</span>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'member' | 'admin' })}>
            <option value="member">Mottagare</option>
            <option value="admin">Administratör</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} disabled={user.isSelf} />
          <span>Aktiv</span>
        </label>
        <div className="span-all row">
          <button className="btn btn--primary" disabled={action.busy}>
            Spara
          </button>
        </div>
      </form>
      <hr />
      <form
        className="form-grid"
        onSubmit={async (e) => {
          e.preventDefault();
          await action.run(async () => {
            await post(`/api/admin/users/${user.id}/password`, { password });
            setPassword('');
            await onSaved();
          }, 'Lösenordet är uppdaterat');
        }}
      >
        <label className="field span-all">
          <span>Nytt lösenord (minst 10 tecken)</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={10} autoComplete="new-password" required />
        </label>
        <div className="span-all row">
          <button className="btn" disabled={action.busy}>
            Sätt lösenord
          </button>
        </div>
      </form>
      <Feedback error={action.error} notice={action.notice} />
    </Modal>
  );
}
