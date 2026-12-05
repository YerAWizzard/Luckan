import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import { LoginPage } from './pages/LoginPage';
import { ChooserPage } from './pages/ChooserPage';
import { CalendarPickerPage } from './pages/CalendarPickerPage';
import { CalendarPage } from './pages/CalendarPage';
import { AdminLayout } from './admin/AdminLayout';
import { CalendarsAdmin } from './admin/CalendarsAdmin';
import { CalendarEditor } from './admin/CalendarEditor';
import { PreviewPage } from './admin/PreviewPage';
import { UsersAdmin } from './admin/UsersAdmin';
import { GroupsAdmin } from './admin/GroupsAdmin';
import { MediaAdmin } from './admin/MediaAdmin';
import { SoundsAdmin } from './admin/SoundsAdmin';

function Loading() {
  return (
    <div className="center-screen">
      <div className="spinner" aria-label="Laddar" />
    </div>
  );
}

function RequireUser({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth();
  if (loading) return <Loading />;
  if (!me) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth();
  if (loading) return <Loading />;
  if (!me) return <Navigate to="/" replace />;
  if (!me.isAdmin) return <Navigate to="/kalendrar" replace />;
  return <>{children}</>;
}

export function App() {
  const { loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/valj" element={<RequireAdmin><ChooserPage /></RequireAdmin>} />
      <Route path="/kalendrar" element={<RequireUser><CalendarPickerPage /></RequireUser>} />
      <Route path="/kalender/:id" element={<RequireUser><CalendarPage /></RequireUser>} />
      <Route path="/admin/kalender/:id/forhandsgranska" element={<RequireAdmin><PreviewPage /></RequireAdmin>} />
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<CalendarsAdmin />} />
        <Route path="kalender/:id" element={<CalendarEditor />} />
        <Route path="anvandare" element={<UsersAdmin />} />
        <Route path="grupper" element={<GroupsAdmin />} />
        <Route path="bilder" element={<MediaAdmin />} />
        <Route path="ljud" element={<SoundsAdmin />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
