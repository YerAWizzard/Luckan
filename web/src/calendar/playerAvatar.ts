import type { PlayerGender } from '../types';

/**
 * Spelarens avatar i äventyrens dialoger (cast-namnet {namn}), vald under Inställningar i menyn. Generiska figurer i
 * web/public/avatars. Inte valt = kvinna (som spelarfiguren tidigare). Samma val är tänkt att senare styra spelarens röst.
 */
export const PLAYER_AVATARS: Record<Exclude<PlayerGender, ''>, { label: string; src: string }> = {
  man: { label: 'Man', src: '/avatars/spelare-man.svg' },
  kvinna: { label: 'Kvinna', src: '/avatars/spelare-kvinna.svg' },
};

export const playerAvatarSrc = (gender: PlayerGender | undefined) => PLAYER_AVATARS[gender || 'kvinna'].src;
