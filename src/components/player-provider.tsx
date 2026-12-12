'use client';

import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import { MiniPlayer } from '@/components/mini-player';
import { usePlayer, type Player } from '@/components/use-player';

const PlayerContext = createContext<Player | null>(null);

/** Lives in the layout, so a beat keeps playing from page to page. */
export function PlayerProvider({ children }: { children: ReactNode }) {
	const player = usePlayer();
	return (
		<PlayerContext value={player}>
			{children}
			<MiniPlayer player={player} />
		</PlayerContext>
	);
}

export function useSharedPlayer() {
	const player = useContext(PlayerContext);
	if (!player) throw new Error('useSharedPlayer needs a PlayerProvider');
	return player;
}
