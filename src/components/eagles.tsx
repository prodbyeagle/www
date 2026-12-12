'use client';

import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal, preload } from 'react-dom';

/** One wing beat as nine frames side by side, the eagle facing right. */
const SPRITE = '/eagle.webp';
const FRAMES = 9;
const FRAME_RATIO = '256 / 194';

const FLOCK = 9;
/** Plenty for someone who keeps clicking; older birds leave on their own. */
const MAX_BIRDS = 45;

type Bird = {
	id: number;
	/** SVG path the bird follows, in viewport pixels. */
	path: string;
	facesLeft: boolean;
	/** Degrees its nose points up or down along the way. */
	tilt: number;
	width: number;
	duration: number;
	delay: number;
	/** Seconds per wing beat, and where in the beat it starts. */
	beat: number;
	phase: number;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** A curved way up and out of the viewport. */
function hatch(id: number, index: number, x: number, y: number): Bird {
	// Every third one takes the left side, the rest fan out to the right.
	const facesLeft = index % 3 === 2;
	// Each has its own slice of sky, so they do not fly on top of each other.
	const slices = facesLeft ? FLOCK / 3 : (FLOCK * 2) / 3;
	const slice = facesLeft ? (index - 2) / 3 : index - Math.floor(index / 3);
	const climb =
		((6 + (58 * (slice + Math.random())) / slices) * Math.PI) / 180;
	const dirX = Math.cos(climb) * (facesLeft ? -1 : 1);
	const dirY = -Math.sin(climb);

	const reach = Math.hypot(window.innerWidth, window.innerHeight) + 250;
	const bend = between(-0.16, 0.16) * reach;
	const bendX = x + (dirX * reach) / 2 - dirY * bend;
	const bendY = y + (dirY * reach) / 2 + dirX * bend;

	// Near birds are large, fast and beat slowly; far ones the other way round.
	const near = Math.random();
	const beat = 0.42 + near * 0.22;
	return {
		id,
		path: `path('M ${x} ${y} Q ${bendX} ${bendY} ${x + dirX * reach} ${y + dirY * reach}')`,
		facesLeft,
		tilt: ((climb * 180) / Math.PI) * 0.5 * (facesLeft ? 1 : -1),
		width: 44 + near * 62,
		duration: 3.8 - near * 1.1,
		delay: between(0, 0.7),
		beat,
		phase: Math.random() * beat,
	};
}

/** Gets the sprite ready, so the first flock does not take off invisible. */
export function preloadEagles() {
	preload(SPRITE, { as: 'image' });
}

/** `launch(x, y)` sends a flock out from a point; render `flock` anywhere. */
export function useEagles() {
	const reduceMotion = useReducedMotion();
	const [birds, setBirds] = useState<Bird[]>([]);
	/** Where the sky hangs; set on the first launch, never on the server. */
	const [sky, setSky] = useState<HTMLElement | null>(null);

	function launch(x: number, y: number) {
		if (reduceMotion) return;
		setSky(document.body);
		const first = Date.now();
		const next = Array.from({ length: FLOCK }, (_, i) =>
			hatch(first + i, i, x, y)
		).sort((a, b) => a.width - b.width);
		setBirds((now) => [...now, ...next].slice(-MAX_BIRDS));
	}

	// In a portal, because the name sits in a filtered box, which would trap
	// anything fixed inside it.
	const flock =
		sky &&
		birds.length > 0 &&
		createPortal(
			<div
				aria-hidden
				className='pointer-events-none fixed inset-0 z-[90] overflow-hidden'>
				{birds.map((bird) => (
					<m.div
						key={bird.id}
						className='absolute top-0 left-0'
						style={
							{
								width: bird.width,
								offsetPath: bird.path,
								offsetRotate: `${bird.tilt}deg`,
							} as CSSProperties
						}
						initial={{
							offsetDistance: '0%',
							scale: 0.12,
							opacity: 0,
						}}
						animate={{
							offsetDistance: '100%',
							scale: 1,
							opacity: 1,
						}}
						transition={{
							delay: bird.delay,
							duration: bird.duration,
							ease: [0.4, 0.1, 0.75, 0.75],
							scale: {
								delay: bird.delay,
								duration: 1.1,
								ease: 'easeOut',
							},
							opacity: { delay: bird.delay, duration: 0.2 },
						}}
						onAnimationComplete={() =>
							setBirds((now) =>
								now.filter(({ id }) => id !== bird.id)
							)
						}>
						<div
							style={{
								aspectRatio: FRAME_RATIO,
								backgroundImage: `url(${SPRITE})`,
								backgroundSize: `${FRAMES * 100}% 100%`,
								transform: bird.facesLeft
									? 'scaleX(-1)'
									: undefined,
								animation: `eagle-flap ${bird.beat}s steps(${FRAMES}, jump-none) -${bird.phase}s infinite`,
							}}
						/>
					</m.div>
				))}
			</div>,
			sky
		);

	return { launch, flock };
}
