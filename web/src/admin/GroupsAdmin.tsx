import { useState, type FormEvent } from 'react';
import { del, patch, post, put } from '../api';
import type { AdminGroup, AdminUser } from '../types';
import { Feedback, useAction, useLoad } from './common';

export function GroupsAdmin() {
  const groups = useLoad<{ groups: AdminGroup[] }>('/api/admin/groups');
  const users = useLoad<{ users: AdminUser[] }>('/api/admin/users');
  const action = useAction();
  const [name, setName] = useState('');

  async function create(e: FormEvent) {
    e.preventDefault();
    const ok = await action.run(async () => {
      await post('/api/admin/groups', { name });
      await groups.reload();
    }, 'Gruppen är skapad');
    if (ok) setName('');
  }

  return (
    <section>
      <div className="page-head">
        <h1>Grupper</h1>
      </div>
      <form className="panel row row--wrap" onSubmit={create}>
        <label className="field grow">
          <span>Ny grupp</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="t.ex. Barnbarnen" required maxLength={80} />
        </label>
        <button className="btn btn--primary" disabled={action.busy}>
          Skapa grupp
        </button>
      </form>
      <Feedback error={groups.error ?? action.error} notice={action.notice} />
      <div className="group-grid">
        {groups.data?.groups.map((g) => (
          <GroupCard key={g.id} group={g} users={users.data?.users ?? []} reload={groups.reload} />
        ))}
      </div>
      {groups.data?.groups.length === 0 && <p className="muted">Inga grupper ännu.</p>}
    </section>
  );
}

function GroupCard({ group, users, reload }: { group: AdminGroup; users: AdminUser[]; reload: () => Promise<void> }) {
  const [members, setMembers] = useState(new Set(group.memberIds));
  const [name, setName] = useState(group.name);
  const action = useAction();
  const dirty = name !== group.name || members.size !== group.memberIds.length || group.memberIds.some((id) => !members.has(id));

  return (
    <div className="panel">
      <input className="group-name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Gruppens namn" />
      <div className="member-list">
        {users.map((u) => (
          <label key={u.id} className={`check check--row ${u.active ? '' : 'is-inactive'}`}>
            <input
              type="checkbox"
              checked={members.has(u.id)}
              onChange={() => {
                const next = new Set(members);
                if (next.has(u.id)) next.delete(u.id);
                else next.add(u.id);
                setMembers(next);
              }}
            />
            <span>{u.displayName}</span>
          </label>
        ))}
      </div>
      <div className="row row--between">
        <button
          className="btn btn--small btn--primary"
          disabled={!dirty || action.busy}
          onClick={() =>
            action.run(async () => {
              if (name !== group.name) await patch(`/api/admin/groups/${group.id}`, { name });
              await put(`/api/admin/groups/${group.id}/members`, { userIds: [...members] });
              await reload();
            }, 'Sparat')
          }
        >
          Spara
        </button>
        <button
          className="btn btn--small btn--danger"
          onClick={() =>
            confirm(`Ta bort gruppen "${group.name}"? Användarna finns kvar, men kalendrar tilldelade via gruppen försvinner för dem.`) &&
            action.run(async () => {
              await del(`/api/admin/groups/${group.id}`);
              await reload();
            })
          }
        >
          Ta bort
        </button>
      </div>
      <Feedback error={action.error} notice={action.notice} />
    </div>
  );
}
