'use client';

import {
	useAnimationFrame,
	useMotionValue,
	useReducedMotion,
	useSpring,
	useTransform,
	type MotionValue,
} from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useId, useMemo, useSyncExternalStore } from 'react';

/**
 * Elements the cursor morphs into. Opt in with `data-magnet`; opt a subtree out
 * (large cards, images) with `data-magnet="off"` and the dot stays a dot.
 */
const TARGET_SELECTOR = '[data-magnet], a[href], button';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

const DOT = 9;
const PAD_X = 4;
const PAD_Y = 1;
const RADIUS = 6;
/** How far the area leans toward the pointer, and the cap in px. */
const PULL = 0.06;
const MAX_PULL = 1.5;

const DOT_OPACITY = 0.85;
const AREA_OPACITY = 0.09;

const LEAD = { stiffness: 700, damping: 48, mass: 0.5 };
/** The tail eases after the head with this time constant (ms)... */
const TRAIL_LAG = 55;
/** ...but never drifts further than this from it, so the goo keeps them fused. */
const MAX_GAP = 3.5;
const FADE = { stiffness: 300, damping: 34 };
const PRESS = { stiffness: 500, damping: 28 };

const KEYS = ['x', 'y', 'w', 'h', 'r'] as const;

type Box = Record<(typeof KEYS)[number], number>;
type Blob = Record<(typeof KEYS)[number], MotionValue<number>>;

function subscribeToPointer(onChange: () => void) {
	const query = window.matchMedia(FINE_POINTER);
	query.addEventListener('change', onChange);
	return () => query.removeEventListener('change', onChange);
}

function useFinePointer() {
	return useSyncExternalStore(
		subscribeToPointer,
		() => window.matchMedia(FINE_POINTER).matches,
		() => false
	);
}

function useLead(): Blob {
	const x = useSpring(0, LEAD);
	const y = useSpring(0, LEAD);
	const w = useSpring(DOT, LEAD);
	const h = useSpring(DOT, LEAD);
	const r = useSpring(DOT / 2, LEAD);
	return useMemo(() => ({ x, y, w, h, r }), [x, y, w, h, r]);
}

function useTrail(): Blob {
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const w = useMotionValue(DOT);
	const h = useMotionValue(DOT);
	const r = useMotionValue(DOT / 2);
	return useMemo(() => ({ x, y, w, h, r }), [x, y, w, h, r]);
}

/**
 * Pulls the tail's top-left back so its centre stays within MAX_GAP of the
 * head's centre. Values: tail x, y, w, h, then head x, y, w, h.
 */
function tether([x, y, w, h, hx, hy, hw, hh]: number[]) {
	const dx = x + w / 2 - (hx + hw / 2);
	const dy = y + h / 2 - (hy + hh / 2);
	const gap = Math.hypot(dx, dy);
	if (gap <= MAX_GAP) return { x, y };
	const pull = 1 - MAX_GAP / gap;
	return { x: x - dx * pull, y: y - dy * pull };
}

/** Eases the tail toward the head, keeping it tethered. */
function followLead(trail: Blob, lead: Blob, delta: number) {
	const ease = 1 - Math.exp(-delta / TRAIL_LAG);
	const next = {} as Box;
	for (const key of KEYS) {
		const from = trail[key].get();
		next[key] = from + (lead[key].get() - from) * ease;
	}

	Object.assign(
		next,
		tether([
			next.x,
			next.y,
			next.w,
			next.h,
			...[lead.x, lead.y, lead.w, lead.h].map((v) => v.get()),
		])
	);

	for (const key of KEYS) {
		if (Math.abs(trail[key].get() - next[key]) > 0.01)
			trail[key].set(next[key]);
	}
}

function clamp(value: number, max: number) {
	return Math.min(max, Math.max(-max, value));
}

/** For text that wraps over lines, use the line fragment under the pointer. */
function fragmentNear(el: Element, px: number, py: number) {
	const rects = Array.from(el.getClientRects()).filter(
		(rect) => rect.width > 0 && rect.height > 0
	);
	if (rects.length === 0) return el.getBoundingClientRect();

	let best = rects[0];
	let bestDistance = Infinity;
	for (const rect of rects) {
		const dx = Math.max(rect.left - px, 0, px - rect.right);
		const dy = Math.max(rect.top - py, 0, py - rect.bottom);
		const distance = dx * dx + dy * dy;
		if (distance < bestDistance) {
			best = rect;
			bestDistance = distance;
		}
	}
	return best;
}

function areaFor(el: Element, px: number, py: number): Box {
	const rect = fragmentNear(el, px, py);
	const pullX = clamp((px - (rect.left + rect.width / 2)) * PULL, MAX_PULL);
	const pullY = clamp((py - (rect.top + rect.height / 2)) * PULL, MAX_PULL);

	return {
		x: rect.left - PAD_X + pullX,
		y: rect.top - PAD_Y + pullY,
		w: rect.width + PAD_X * 2,
		h: rect.height + PAD_Y * 2,
		r: RADIUS,
	};
}

function dotAt(px: number, py: number): Box {
	return { x: px - DOT / 2, y: py - DOT / 2, w: DOT, h: DOT, r: DOT / 2 };
}

/**
 * Replaces the system cursor with a dot that morphs into a soft highlight
 * over links and anything marked `data-magnet`. A short tail, never more than
 * MAX_GAP behind, is fused with the dot through an SVG goo filter, so the
 * shape stretches slightly as it travels instead of splitting in two.
 * Disabled for touch input and reduced motion.
 */
export function MagneticCursor() {
	const finePointer = useFinePointer();
	const reduceMotion = useReducedMotion();
	const enabled = finePointer && !reduceMotion;
	const filterId = `goo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

	const lead = useLead();
	const trail = useTrail();
	const opacity = useSpring(0, FADE);
	const scale = useSpring(1, PRESS);

	useEffect(() => {
		if (!enabled) return;

		const root = document.documentElement;
		root.dataset.customCursor = '';

		let shown = false;
		let pointer = { x: 0, y: 0 };
		let target: Element | null = null;

		const resizeObserver = new ResizeObserver(() => render());

		function apply(box: Box, instant: boolean) {
			for (const key of KEYS) {
				if (instant) {
					lead[key].jump(box[key]);
					trail[key].jump(box[key]);
				} else {
					lead[key].set(box[key]);
				}
			}
		}

		function setTarget(next: Element | null) {
			if (next === target) return;
			if (target) resizeObserver.unobserve(target);
			if (next) resizeObserver.observe(next);
			target = next;
		}

		function render() {
			if (!shown) return;
			const { x, y } = pointer;
			apply(target ? areaFor(target, x, y) : dotAt(x, y), false);
			opacity.set(target ? AREA_OPACITY : DOT_OPACITY);
		}

		function findTarget(el: EventTarget | Element | null) {
			if (!(el instanceof Element)) return null;
			const hit = el.closest(TARGET_SELECTOR);
			return hit && !hit.closest('[data-magnet="off"]') ? hit : null;
		}

		function handleMove(e: PointerEvent) {
			if (e.pointerType === 'touch') return;
			pointer = { x: e.clientX, y: e.clientY };
			setTarget(findTarget(e.target));

			if (!shown) {
				shown = true;
				apply(dotAt(pointer.x, pointer.y), true);
			}
			render();
		}

		function handleScroll() {
			if (!shown) return;
			setTarget(
				findTarget(document.elementFromPoint(pointer.x, pointer.y))
			);
			render();
		}

		function hide() {
			shown = false;
			setTarget(null);
			opacity.set(0);
		}

		const press = () => scale.set(0.9);
		const release = () => scale.set(1);

		window.addEventListener('pointermove', handleMove, { passive: true });
		window.addEventListener('pointerdown', press, { passive: true });
		window.addEventListener('pointerup', release, { passive: true });
		window.addEventListener('scroll', handleScroll, { passive: true });
		window.addEventListener('blur', hide);
		root.addEventListener('mouseleave', hide);

		return () => {
			delete root.dataset.customCursor;
			resizeObserver.disconnect();
			opacity.jump(0);
			window.removeEventListener('pointermove', handleMove);
			window.removeEventListener('pointerdown', press);
			window.removeEventListener('pointerup', release);
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('blur', hide);
			root.removeEventListener('mouseleave', hide);
		};
	}, [enabled, lead, trail, opacity, scale]);

	// The tail eases one frame behind the head; tether it again at render time
	// so a fast flick can never pull the two apart into separate dots.
	const tetherInputs: MotionValue<number>[] = [
		trail.x,
		trail.y,
		trail.w,
		trail.h,
		lead.x,
		lead.y,
		lead.w,
		lead.h,
	];
	const trailX = useTransform(tetherInputs, (v: number[]) => tether(v).x);
	const trailY = useTransform(tetherInputs, (v: number[]) => tether(v).y);

	useAnimationFrame((_, delta) => {
		if (enabled) followLead(trail, lead, delta);
	});

	if (!enabled) return null;

	return (
		<m.svg
			aria-hidden
			className='pointer-events-none fixed inset-0 z-[100] h-full w-full overflow-visible text-text'
			style={{ opacity }}>
			<defs>
				<filter
					id={filterId}
					x='-50%'
					y='-50%'
					width='200%'
					height='200%'>
					<feGaussianBlur in='SourceGraphic' stdDeviation='2.5' />
					<feColorMatrix values='1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7' />
				</filter>
			</defs>
			<g filter={`url(#${filterId})`} fill='currentColor'>
				<m.rect
					x={trailX}
					y={trailY}
					width={trail.w}
					height={trail.h}
					rx={trail.r}
					style={{ scale }}
				/>
				<m.rect
					x={lead.x}
					y={lead.y}
					width={lead.w}
					height={lead.h}
					rx={lead.r}
					style={{ scale }}
				/>
			</g>
		</m.svg>
	);
}
