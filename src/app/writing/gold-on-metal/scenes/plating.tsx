'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

import {
	CARRIER,
	HOLE,
	lampAt,
	metal,
	PIN,
	pinPath,
	PITCH,
	runCanvas,
} from './canvas';

const TOP = 24;
const PINS_TOP = TOP + CARRIER;
const PINS_END = PINS_TOP + PIN;
const HEIGHT = PINS_END + 34;
const SPEED = 30;
/** Where the two baths start and end, as fractions of the width. */
const NICKEL = [0.13, 0.36] as const;
const GOLD = [0.45, 0.63] as const;
/** The nickel bath covers everything, up past the carrier strip. */
const NICKEL_SURFACE = TOP - 8;
const FLOOR = PINS_END + 26;
/** How much of the way through the gold bath a pin needs to be fully gold. */
const PLATE_WAY = 0.8;

/** How deep the pins can hang in the bath, in made-up millimetres. */
const MAX_DEPTH = 20;
const START_DEPTH = 8;

const surfaceAt = (depth: number) => PINS_END - (depth / MAX_DEPTH) * PIN;

type Pin = {
	x: number;
	/** Everything below this height has been in the bath. */
	coatedFrom: number;
	/** 0–1 */
	gold: number;
};

/**
 * A copper strip running through two baths: nickel all over, then gold only as
 * deep as it hangs in. The gold bath can be raised and lowered, and every pin
 * keeps the gold it got while it was in there.
 */
export function Plating({ label, hint }: { label: string; hint: string }) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const reduceMotion = useReducedMotion();
	const [depth, setDepth] = useState(START_DEPTH);
	const goal = useRef(START_DEPTH);

	useEffect(() => {
		if (!canvas.current) return;

		let shown = goal.current;
		let pins: Pin[] = [];
		let travelled = 0;

		return runCanvas(
			canvas.current,
			({ ctx, width, dt, time, ink, font }) => {
				const speed = reduceMotion ? 0 : SPEED;
				const [nickelLeft, nickelRight] = NICKEL.map((f) => f * width);
				const [goldLeft, goldRight] = GOLD.map((f) => f * width);
				shown += (goal.current - shown) * Math.min(1, dt * 9);
				const surface = surfaceAt(shown);

				const nickelAt = (x: number) =>
					Math.min(
						1,
						Math.max(
							0,
							((x - nickelLeft) / (nickelRight - nickelLeft)) *
								1.4
						)
					);

				// Enough pins to reach across, already plated past the bath.
				const count = Math.ceil(width / PITCH) + 2;
				if (pins.length !== count) {
					pins = Array.from({ length: count }, (_, i) => {
						const x = (i - 1) * PITCH;
						const way = (x - goldLeft) / (goldRight - goldLeft);
						return {
							x,
							coatedFrom: surface,
							gold: Math.min(1, Math.max(0, way * 1.3)),
						};
					});
				}

				travelled += speed * dt;
				for (const pin of pins) {
					pin.x += speed * dt;
					if (pin.x > width + PITCH) {
						pin.x -= count * PITCH;
						pin.gold = 0;
						pin.coatedFrom = PINS_END;
					}
					if (reduceMotion) {
						pin.coatedFrom = surface;
					} else if (pin.x > goldLeft && pin.x < goldRight) {
						pin.gold = Math.min(
							1,
							pin.gold +
								(speed * dt) /
									((goldRight - goldLeft) * PLATE_WAY)
						);
						pin.coatedFrom = Math.min(pin.coatedFrom, surface);
					}
				}

				const baths = [
					{
						name: 'nickel',
						left: nickelLeft,
						right: nickelRight,
						surface: NICKEL_SURFACE,
						wall: NICKEL_SURFACE - 8,
					},
					{
						name: 'gold',
						left: goldLeft,
						right: goldRight,
						surface,
						wall: PINS_TOP + 4,
					},
				] as const;

				const tracePool = (bath: (typeof baths)[number]) => {
					ctx.beginPath();
					for (let x = bath.left; x <= bath.right; x += 4)
						ctx.lineTo(
							x,
							bath.surface + Math.sin(x / 17 + time * 2.2) * 1.6
						);
				};

				// The liquid, behind the strip.
				for (const bath of baths) {
					tracePool(bath);
					ctx.lineTo(bath.right, FLOOR - 10);
					ctx.arcTo(bath.right, FLOOR, bath.right - 10, FLOOR, 10);
					ctx.arcTo(bath.left, FLOOR, bath.left, FLOOR - 10, 10);
					ctx.closePath();
					ctx.fillStyle = metal(bath.name, 0.2);
					ctx.globalAlpha = 0.2;
					ctx.fill();
				}
				ctx.globalAlpha = 1;

				// Carrier strip with its feed holes.
				const sheen = ctx.createLinearGradient(0, 0, width, 0);
				for (let i = 0; i <= 32; i++) {
					const x = (i / 32) * width;
					sheen.addColorStop(
						i / 32,
						metal('copper', lampAt(x), 'nickel', nickelAt(x))
					);
				}
				ctx.fillStyle = sheen;
				ctx.beginPath();
				ctx.rect(0, TOP, width, CARRIER);
				const shift = travelled % PITCH;
				for (let x = shift - PITCH / 2; x < width + PITCH; x += PITCH) {
					ctx.moveTo(x + HOLE, TOP + CARRIER / 2);
					ctx.arc(x, TOP + CARRIER / 2, HOLE, 0, Math.PI * 2);
				}
				ctx.fill('evenodd');

				for (const pin of pins) {
					const light = lampAt(pin.x);
					pinPath(ctx, pin.x, PINS_TOP);
					ctx.fillStyle = metal(
						'copper',
						light,
						'nickel',
						nickelAt(pin.x)
					);
					ctx.fill();
					if (pin.gold === 0) continue;

					ctx.save();
					ctx.beginPath();
					ctx.rect(pin.x - 8, pin.coatedFrom, 16, PIN);
					ctx.clip();
					pinPath(ctx, pin.x, PINS_TOP);
					ctx.globalAlpha = pin.gold;
					ctx.fillStyle = metal('gold', light);
					ctx.fill();
					ctx.restore();
				}

				// Surface, tank and name, in front.
				ctx.lineWidth = 1.5;
				ctx.textAlign = 'center';
				ctx.font = `500 12px ${font}`;
				for (const bath of baths) {
					const { name, left, right, wall } = bath;
					ctx.globalAlpha = 1;
					ctx.strokeStyle = metal(name, 0.1);
					tracePool(bath);
					ctx.stroke();

					ctx.globalAlpha = 0.25;
					ctx.strokeStyle = ink;
					ctx.beginPath();
					ctx.moveTo(left, wall);
					ctx.lineTo(left, FLOOR - 10);
					ctx.arcTo(left, FLOOR, left + 10, FLOOR, 10);
					ctx.arcTo(right, FLOOR, right, FLOOR - 10, 10);
					ctx.lineTo(right, wall);
					ctx.stroke();

					ctx.globalAlpha = 0.55;
					ctx.fillStyle = ink;
					ctx.fillText(name, (left + right) / 2, FLOOR - 8);
				}
				ctx.globalAlpha = 1;
			}
		);
	}, [reduceMotion]);

	function change(next: number) {
		const clamped = Math.min(MAX_DEPTH, Math.max(0, Math.round(next)));
		goal.current = clamped;
		setDepth(clamped);
	}

	function follow(e: PointerEvent<HTMLCanvasElement>) {
		const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
		change(((PINS_END - y) / PIN) * MAX_DEPTH);
	}

	function handleKey(e: KeyboardEvent) {
		const step = {
			ArrowUp: 1,
			ArrowRight: 1,
			ArrowDown: -1,
			ArrowLeft: -1,
		}[e.key];
		if (!step) return;
		e.preventDefault();
		change(goal.current + step);
	}

	return (
		<figure className='py-4'>
			<canvas
				ref={canvas}
				role='slider'
				tabIndex={0}
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={MAX_DEPTH}
				aria-valuenow={depth}
				aria-valuetext={`${depth} mm`}
				data-magnet='off'
				onPointerDown={(e) => {
					e.currentTarget.setPointerCapture(e.pointerId);
					follow(e);
				}}
				onPointerMove={(e) => {
					if (e.currentTarget.hasPointerCapture(e.pointerId))
						follow(e);
				}}
				onKeyDown={handleKey}
				style={{ height: HEIGHT }}
				className='block w-full touch-none rounded-xl [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] select-none focus-visible:outline-2 focus-visible:outline-ring'
			/>
			<figcaption className='mt-2 flex justify-between gap-6 text-sm text-text-tertiary'>
				<span>{hint}</span>
				<span className='whitespace-nowrap tabular-nums'>
					{depth} mm
				</span>
			</figcaption>
		</figure>
	);
}
