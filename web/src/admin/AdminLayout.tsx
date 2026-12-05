import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export function AdminLayout() {
  const { me, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="admin">
      <header className="admin__top">
        <NavLink to="/admin" end className="admin__brand">
          <span className="admin__logo" aria-hidden="true">24</span>
          <span>
            Adventskalendern <small>Administration</small>
          </span>
        </NavLink>
        <nav className="admin__nav" aria-label="Administration">
          <NavLink to="/admin" end>Kalendrar</NavLink>
          <NavLink to="/admin/anvandare">Användare</NavLink>
          <NavLink to="/admin/grupper">Grupper</NavLink>
          <NavLink to="/admin/bilder">Bildbibliotek</NavLink>
          <NavLink to="/admin/ljud">Ljud</NavLink>
        </nav>
        <div className="admin__user">
          <NavLink to="/kalendrar" className="btn btn--small btn--ghost">Mina kalendrar</NavLink>
          <button
            className="btn btn--small btn--ghost"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
          >
            Logga ut {me?.displayName}
          </button>
        </div>
      </header>
      <main className="admin__main">
        <Outlet />
      </main>
      <footer className="admin__footer">Adventskalendern {__APP_VERSION__}</footer>
    </div>
  );
}
