import { useCallback, useSyncExternalStore } from 'react';
import { useAuth } from '../auth';
import { put } from '../api';

/**
 * Inställningen "Visa svenska översättningar" (undertexter under engelska repliker och brev).
 * Sparas per användarkonto på servern (`me.showTranslations`, av som standard). Ändringen slår igenom direkt
 * (optimistiskt) och sparas via API:t. Utan inloggning eller
 * med saknat värde är den av. Ett gammalt värde i localStorage flyttas aldrig över till kontot.
 * Rösten och de engelska texterna påverkas inte, bara visningen av översättningen.
 */
const listeners = new Set<() => void>();
// Värde som användaren just har valt i den här sessionen, per konto (gäller tills /me hunnit uppdateras).
const pending = new Map<string, boolean>();

function read(userId: string | undefined, server: boolean | undefined): boolean {
  if (userId && pending.has(userId)) return pending.get(userId)!;
  if (typeof server === 'boolean') return server;
  return false;
}

export function useShowTranslations(): [boolean, (on: boolean) => void] {
  const { me, refresh } = useAuth();
  const id = me?.id;
  const serverValue = me?.showTranslations;
  const on = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => read(id, serverValue),
    () => false,
  );
  const set = useCallback(
    (v: boolean) => {
      if (!id) return;
      pending.set(id, v);
      listeners.forEach((l) => l());
      put('/api/auth/translations', { showTranslations: v })
        .then(() => refresh())
        .then(() => {
          pending.delete(id);
          listeners.forEach((l) => l());
        })
        .catch(() => {
          // Sparandet misslyckades: gå tillbaka till kontots värde.
          pending.delete(id);
          listeners.forEach((l) => l());
        });
    },
    [id, refresh],
  );
  return [on, set];
}
