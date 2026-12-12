'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';

import {
	CARRIER,
	HOLE,
	lampAt,
	metal,
	pinPath,
	PITCH,
	runCanvas,
} from './canvas';

const TOP = 22;
/** Leaves room for the loose ends to swing down. */
const HEIGHT = 176;
/** Tears until the line gives up, like in the story. */
const LIMIT = 15;

/** How far (px) it can be pulled before it goes; no two strips are alike. */
const strength = () => 46 + Math.random() * 80;

type Half = { offset: number; speed: number; swing: number; spin: number };
const rest = (): Half => ({ offset: 0, speed: 0, swing: 0, spin: 0 });

/** A spring step; returns the new [value, speed]. */
function spring(
	value: number,
	speed: number,
	goal: number,
	stiffness: number,
	damping: number,
	dt: number
): [number, number] {
	const next = speed + ((goal - value) * stiffness - speed * damping) * dt;
	return [value + next * dt, next];
}

/** A strip with a weak spot. Pull it and it stretches, then tears. */
export function Tear({
	label,
	hint,
	count,
	giveUp,
}: {
	label: string;
	hint: string;
	count: string;
	giveUp: string;
}) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const reduceMotion = useReducedMotion();
	const [tears, setTears] = useState(0);
	/** Shared with the scene: the pull in px, and a way to tear it. */
	const hand = useRef({ from: 0, pull: 0, holding: false, snap: false });

	useEffect(() => {
		if (!canvas.current) return;

		const left = rest();
		const right = rest();
		let stretch = 0;
		let stretchSpeed = 0;
		let limit = strength();
		/** Seconds since it tore; null while it is in one piece. */
		let torn: number | null = null;

		return runCanvas(canvas.current, ({ ctx, width, dt, time }) => {
			const middle = width / 2;
			const goal =
				torn === null && hand.current.holding ? hand.current.pull : 0;
			[stretch, stretchSpeed] = spring(
				stretch,
				stretchSpeed,
				goal,
				420,
				hand.current.holding ? 40 : 16,
				dt
			);

			const tension = Math.min(1, Math.abs(stretch) / limit);
			if (torn === null && (tension >= 1 || hand.current.snap)) {
				torn = 0;
				const kick = reduceMotion ? 0 : 1;
				left.speed = -520 * kick;
				right.speed = 520 * kick;
				left.spin = 2.4 * kick;
				right.spin = -2.4 * kick;
				stretch = stretchSpeed = 0;
				hand.current.snap = false;
				hand.current.holding = false;
				setTears((n) => (n >= LIMIT ? 1 : n + 1));
			}

			if (torn !== null) torn += dt;
			const apart = torn !== null && torn < 0.75;
			for (const [half, side] of [
				[left, -1],
				[right, 1],
			] as const) {
				[half.offset, half.speed] = spring(
					half.offset,
					half.speed,
					apart ? side * 34 : 0,
					apart ? 130 : 90,
					apart ? 9 : 17,
					dt
				);
				[half.swing, half.spin] = spring(
					half.swing,
					half.spin,
					apart ? side * -0.07 : 0,
					90,
					apart ? 5 : 16,
					dt
				);
			}
			const healed =
				torn !== null &&
				!apart &&
				Math.abs(left.offset) + Math.abs(right.offset) < 0.6;
			if (healed) {
				torn = null;
				limit = strength();
				Object.assign(left, rest());
				Object.assign(right, rest());
			}

			const shake =
				reduceMotion || tension < 0.5
					? 0
					: Math.sin(time * 95) * (tension - 0.5) * 3;
			// It gets thin around the hole before it goes.
			const neck = torn === null ? tension * 2.2 : 3;

			for (const [half, side] of [
				[left, -1],
				[right, 1],
			] as const) {
				ctx.save();
				// Each half hangs from its own end of the line.
				const anchor = side < 0 ? 0 : width;
				ctx.translate(anchor + half.offset, TOP + shake);
				ctx.rotate(half.swing);
				ctx.translate(-anchor, 0);

				const pulled = (x: number) =>
					x + (stretch * (x - middle)) / middle / 2;
				const light = ctx.createLinearGradient(0, 0, width, 0);
				for (let i = 0; i <= 24; i++)
					light.addColorStop(
						i / 24,
						metal('copper', lampAt((i / 24) * width + stretch))
					);

				// Carrier, narrowing toward a jagged edge in the middle.
				const end = side < 0 ? -20 : width + 20;
				const edge = torn === null ? 0.3 * side : -side * 1.5;
				const mid = middle - edge;
				ctx.fillStyle = light;
				ctx.beginPath();
				ctx.moveTo(end, 0);
				ctx.lineTo(mid + side * 26, 0);
				ctx.quadraticCurveTo(mid + side * 9, 0, mid, neck);
				ctx.lineTo(
					mid + (torn === null ? 0 : side * 4),
					CARRIER * 0.35
				);
				ctx.lineTo(
					mid + (torn === null ? 0 : -side * 2),
					CARRIER * 0.6
				);
				ctx.lineTo(mid, CARRIER - neck);
				ctx.quadraticCurveTo(
					mid + side * 9,
					CARRIER,
					mid + side * 26,
					CARRIER
				);
				ctx.lineTo(end, CARRIER);
				ctx.closePath();
				ctx.fill();

				// Feed holes. The middle one is the weak spot and gets pulled long.
				ctx.globalCompositeOperation = 'destination-out';
				for (let i = 0; i * PITCH < middle + PITCH; i++) {
					const x = pulled(middle + side * (i + 1) * PITCH);
					ctx.beginPath();
					ctx.arc(x, CARRIER / 2, HOLE, 0, Math.PI * 2);
					ctx.fill();
				}
				ctx.beginPath();
				ctx.ellipse(
					middle,
					CARRIER / 2,
					HOLE + tension * 9,
					HOLE + tension * 0.8,
					0,
					0,
					Math.PI * 2
				);
				ctx.fill();
				ctx.globalCompositeOperation = 'source-over';

				for (let i = 0; i * PITCH < middle + PITCH; i++) {
					const x = pulled(middle + side * (i + 0.5) * PITCH);
					pinPath(ctx, x, CARRIER);
					ctx.fillStyle = metal('copper', lampAt(x + stretch));
					ctx.fill();
				}
				ctx.restore();
			}
		});
	}, [reduceMotion]);

	function letGo() {
		hand.current.holding = false;
	}

	function handleDown(e: PointerEvent<HTMLButtonElement>) {
		e.currentTarget.setPointerCapture(e.pointerId);
		hand.current = { from: e.clientX, pull: 0, holding: true, snap: false };
	}

	return (
		<figure className='py-4'>
			<button
				type='button'
				aria-label={label}
				data-magnet='off'
				onPointerDown={handleDown}
				onPointerMove={(e) => {
					hand.current.pull = Math.abs(e.clientX - hand.current.from);
				}}
				onPointerUp={letGo}
				onPointerCancel={letGo}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ')
						hand.current.snap = true;
				}}
				className='block w-full touch-pan-y rounded-xl select-none focus-visible:outline-2 focus-visible:outline-ring'>
				<canvas
					ref={canvas}
					style={{ height: HEIGHT }}
					className='block w-full [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]'
				/>
			</button>
			<figcaption
				aria-live='polite'
				className='mt-2 flex justify-between gap-6 text-sm text-text-tertiary'>
				<span>{tears >= LIMIT ? giveUp : hint}</span>
				{tears > 0 && (
					<span className='whitespace-nowrap tabular-nums'>
						{count} {tears}×
					</span>
				)}
			</figcaption>
		</figure>
	);
}
