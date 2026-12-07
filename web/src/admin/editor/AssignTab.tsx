import { useState } from 'react';
import { Link } from 'react-router-dom';
import { put } from '../../api';
import type { AdminCalendar, AdminGroup, AdminUser } from '../../types';
import { Feedback, useAction, useLoad } from '../common';

export function AssignTab({ data, reload }: { data: AdminCalendar; reload: () => Promise<void> }) {
  const users = useLoad<{ users: AdminUser[] }>('/api/admin/users');
  const groups = useLoad<{ groups: AdminGroup[] }>('/api/admin/groups');
  const [userIds, setUserIds] = useState(new Set(data.assignments.userIds));
  const [groupIds, setGroupIds] = useState(new Set(data.assignments.groupIds));
  /** Testverktyg per användare (avstängt som standard). */
  const [testIds, setTestIds] = useState(new Set(data.testUserIds ?? []));
  const action = useAction();
  const toggle = (set: Set<string>, id: string, apply: (s: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    apply(next);
  };

  return (
    <div className="editor-grid">
      <div className="panel">
        <h2>Grupper</h2>
        {groups.data?.groups.length === 0 && (
          <p className="muted">
            Inga grupper. <Link to="/admin/grupper">Skapa grupp</Link>
          </p>
        )}
        {groups.data?.groups.map((g) => (
          <label key={g.id} className="check check--row">
            <input type="checkbox" checked={groupIds.has(g.id)} onChange={() => toggle(groupIds, g.id, setGroupIds)} />
            <span>
              {g.name} <small className="muted">({g.memberIds.length} medlemmar)</small>
            </span>
          </label>
        ))}
      </div>
      <div className="panel">
        <h2>Enskilda användare</h2>
        {users.data?.users
          .filter((u) => u.active)
          .map((u) => (
            <label key={u.id} className="check check--row">
              <input type="checkbox" checked={userIds.has(u.id)} onChange={() => toggle(userIds, u.id, setUserIds)} />
              <span>
                {u.displayName} {u.role === 'admin' && <small className="muted">(administratör)</small>}
              </span>
            </label>
          ))}
      </div>
      <div className="panel">
        <h2>Testverktyg</h2>
        <p className="muted small">
          Individuell behörighet i den här kalendern. Ger knapparna Autofyll, Slutför och Nollställ i rebusar, quiz, pussel och andra utmaningar.
          Slutför skickar in rätt lösning genom det vanliga flödet. Framstegen markeras som test och ger ingen riktig vinst. Avstängt som standard.
        </p>
        {users.data?.users
          .filter((u) => u.active)
          .map((u) => (
            <label key={u.id} className="check check--row">
              <input type="checkbox" checked={testIds.has(u.id)} onChange={() => toggle(testIds, u.id, setTestIds)} />
              <span>
                {u.displayName} <small className="muted">– Testverktyg: tillåt automatisk ifyllnad av utmaningar</small>
              </span>
            </label>
          ))}
      </div>
      <div className="sticky-save">
        <button
          className="btn btn--primary"
          disabled={action.busy}
          onClick={() =>
            action.run(async () => {
              await put(`/api/admin/calendars/${data.calendar.id}/assignments`, { userIds: [...userIds], groupIds: [...groupIds] });
              await put(`/api/admin/calendars/${data.calendar.id}/test-users`, { userIds: [...testIds] });
              await reload();
            }, 'Mottagarna är sparade')
          }
        >
          Spara mottagare
        </button>
        <span className="muted small">Varje mottagare har sin egen öppningshistorik, även i gruppkalendrar.</span>
        <Feedback error={action.error ?? users.error ?? groups.error} notice={action.notice} />
      </div>
    </div>
  );
}
