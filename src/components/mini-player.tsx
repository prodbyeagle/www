'use client';

import { AnimatePresence, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

import { CloseIcon, PauseIcon, PlayIcon } from '@/components/player-icons';
import type { Player } from '@/components/use-player';

import type { Beat } from '@/lib/beats';
import { cn } from '@/lib/utils';

const POP = { type: 'spring', stiffness: 420, damping: 30 } as const;
const SWAP = { duration: 0.18, ease: [0.22, 1, 0.36, 1] } as const;
/** Arrow keys on the waveform move this many seconds. */
const KEY_STEP = 5;

function formatTime(seconds: number) {
	const s = Math.max(0, Math.floor(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** One full row of the waveform; layers of it are clipped over each other. */
function Wave({ peaks, className }: { peaks: number[]; className?: string }) {
	return (
		<span
			className={cn(
				'flex h-full items-center gap-px sm:gap-[2px]',
				className
			)}>
			{peaks.map((peak, i) => (
				<span
					key={i}
					className='w-[2px] flex-none rounded-full bg-current'
					style={{ height: `${peak}%` }}
				/>
			))}
		</span>
	);
}

/**
 * The beat's real waveform, and the way to move around in it: click, drag or
 * arrow keys. `aim` is where the pointer is, 0–1.
 */
function Scrubber({
	beat,
	player,
	aim,
	onAim,
}: {
	beat: Beat;
	player: Player;
	aim: number | null;
	onAim: (fraction: number | null) => void;
}) {
	const played = useTransform(
		player.progress,
		(p) => `inset(0 ${(1 - p) * 100}% 0 0)`
	);

	function fractionAt(e: PointerEvent<HTMLDivElement>) {
		const rect = e.currentTarget.getBoundingClientRect();
		const fraction = (e.clientX - rect.left) / rect.width;
		return Math.min(1, Math.max(0, fraction));
	}

	function handleDown(e: PointerEvent<HTMLDivElement>) {
		e.currentTarget.setPointerCapture(e.pointerId);
		player.seek(fractionAt(e));
	}

	function handleMove(e: PointerEvent<HTMLDivElement>) {
		const fraction = fractionAt(e);
		onAim(fraction);
		if (e.currentTarget.hasPointerCapture(e.pointerId))
			player.seek(fraction);
	}

	function handleKey(e: KeyboardEvent<HTMLDivElement>) {
		const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[e.key];
		if (!step || !player.duration) return;
		e.preventDefault();
		player.seek((player.time + step) / player.duration);
	}

	return (
		<div
			role='slider'
			tabIndex={0}
			aria-label={`position in ${beat.title}`}
			aria-valuemin={0}
			aria-valuemax={Math.round(player.duration)}
			aria-valuenow={Math.round(player.time)}
			aria-valuetext={`${formatTime(player.time)} of ${beat.length}`}
			data-magnet='bar'
			onPointerDown={handleDown}
			onPointerMove={handleMove}
			onPointerLeave={() => onAim(null)}
			onKeyDown={handleKey}
			className='relative h-7 flex-none touch-none rounded-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
			<Wave
				peaks={beat.peaks}
				className={cn(
					'opacity-20',
					player.duration === 0 && 'animate-pulse'
				)}
			/>
			<span
				className={cn(
					'absolute inset-0 transition-opacity duration-200',
					aim === null ? 'opacity-0' : 'opacity-30'
				)}
				style={
					{
						clipPath: `inset(0 ${(1 - (aim ?? 0)) * 100}% 0 0)`,
					} as CSSProperties
				}>
				<Wave peaks={beat.peaks} />
			</span>
			<m.span className='absolute inset-0' style={{ clipPath: played }}>
				<Wave peaks={beat.peaks} />
			</m.span>
		</div>
	);
}

function PlayButton({ player }: { player: Player }) {
	const Icon = player.playing ? PauseIcon : PlayIcon;
	return (
		<m.button
			type='button'
			aria-label={player.playing ? 'pause' : 'play'}
			onClick={player.toggle}
			whileHover={{ scale: 1.06 }}
			transition={POP}
			className='grid size-7 flex-none place-items-center rounded-full bg-text text-background transition-[scale] duration-200 active:scale-92 active:duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
			<AnimatePresence initial={false}>
				<m.span
					key={player.playing ? 'pause' : 'play'}
					className='grid place-items-center [grid-area:1/1]'
					initial={{ opacity: 0, scale: 0.5, filter: 'blur(3px)' }}
					animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
					exit={{ opacity: 0, scale: 0.5, filter: 'blur(3px)' }}
					transition={SWAP}>
					<Icon className='size-3' />
				</m.span>
			</AnimatePresence>
		</m.button>
	);
}

/**
 * A pill in the corner while a beat is loaded. Every round part shares the
 * pill's centre line, so the cursor's highlight sits concentric inside it.
 */
export function MiniPlayer({ player }: { player: Player }) {
	const [aim, setAim] = useState<number | null>(null);
	const { beat } = player;
	const aimed = aim !== null && player.duration > 0;

	return (
		<AnimatePresence>
			{beat && (
				<m.section
					aria-label='player'
					className='fixed right-3 bottom-3 z-50 flex origin-bottom-right items-center gap-2.5 rounded-full border border-text/10 bg-[color-mix(in_oklab,var(--color-text)_5%,var(--color-background))] p-1.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.4)] select-none sm:right-5 sm:bottom-5'
					initial={{
						opacity: 0,
						y: 24,
						scale: 0.9,
						filter: 'blur(8px)',
					}}
					animate={{
						opacity: 1,
						y: 0,
						scale: 1,
						filter: 'blur(0px)',
					}}
					exit={{
						opacity: 0,
						y: 16,
						scale: 0.94,
						filter: 'blur(8px)',
					}}
					transition={{ ...POP, filter: SWAP, opacity: SWAP }}>
					<PlayButton player={player} />

					<div className='w-20 min-w-0 leading-tight'>
						<p className='truncate text-xs text-text'>
							{beat.title}
						</p>
						<p className='text-[0.625rem] text-text-tertiary tabular-nums'>
							<span className={cn(aimed && 'text-text')}>
								{formatTime(
									aimed ? aim * player.duration : player.time
								)}
							</span>{' '}
							/ {beat.length}
						</p>
					</div>

					<Scrubber
						beat={beat}
						player={player}
						aim={aim}
						onAim={setAim}
					/>

					<button
						type='button'
						aria-label='close player'
						onClick={player.close}
						className='grid size-7 flex-none place-items-center rounded-full text-text-tertiary transition-[color,scale] duration-200 hover:text-text active:scale-92 active:duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
						<CloseIcon className='size-3' />
					</button>
				</m.section>
			)}
		</AnimatePresence>
	);
}
