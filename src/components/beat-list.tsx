'use client';

import { Bars, PlayIcon } from '@/components/player-icons';
import type { Player } from '@/components/use-player';

import type { Beat } from '@/lib/beats';
import { cn } from '@/lib/utils';

/** Click a title to play it, again to pause or resume. */
export function BeatList({
	beats,
	player,
	className,
}: {
	beats: readonly Beat[];
	player: Player;
	className?: string;
}) {
	return (
		<ul className={className}>
			{beats.map((beat) => {
				const active = beat === player.beat;
				const playing = active && player.playing;
				return (
					<li
						key={beat.title}
						className='flex items-center justify-between gap-6 py-1'>
						<button
							type='button'
							aria-label={`${playing ? 'pause' : 'play'} ${beat.title}`}
							onClick={() => player.select(beat)}
							className={cn(
								'relative flex items-center gap-2 rounded-sm transition-[color,scale] duration-200 before:absolute before:-inset-x-2 before:-inset-y-1 active:scale-92 active:duration-75',
								active ? 'text-text' : 'text-text-secondary'
							)}>
							{beat.title}
							{active && (playing ? <Bars /> : <PlayIcon />)}
						</button>
						<span className='text-xs whitespace-nowrap text-text-tertiary tabular-nums'>
							{/* Phones only have room for the length. */}
							<span className='max-sm:hidden'>
								{beat.bpm && `${beat.bpm} bpm · `}
								{beat.key && `${beat.key} · `}
							</span>
							{beat.length}
						</span>
					</li>
				);
			})}
		</ul>
	);
}
