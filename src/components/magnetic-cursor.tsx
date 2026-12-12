'use client';

import {
	cancelFrame,
	frame,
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
 * (large cards, images) with `data-magnet="off"` and the dot stays a dot. Over
 * `data-magnet="bar"` (a scrubber) it becomes a thin playhead instead.
 */
const TARGET_SELECTOR = '[data-magnet], a[href], button';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

const DOT = 10;
const PAD_X = 4;
const PAD_Y = 1;
const RADIUS = 6;
/** Even margin around round buttons, so the highlight stays a circle. */
const PAD_ROUND = 3;
const BAR_WIDTH = 5;
/** How far the area leans toward the pointer, and the cap in px. */
const PULL = 0.06;
const MAX_PULL = 1.5;

const DOT_OPACITY = 0.85;
const AREA_OPACITY = 0.09;

/** Where the head is: snappy, so the cursor never feels late. */
const MOVE = { stiffness: 700, damping: 44, mass: 0.5 };
/** What shape it has: underdamped, so it wobbles like jelly as it morphs. */
const SHAPE = { stiffness: 380, damping: 20, mass: 0.6 };
/** The tail eases after the head with this time constant (ms)... */
const TRAIL_LAG = 90;
/** ...but never drifts further than this from it, so the goo keeps them fused. */
const MAX_GAP = 6.5;
const FADE = { stiffness: 300, damping: 34 };
const PRESS = { stiffness: 1200, damping: 44 };
const PRESSED = 0.92;

/** Shapes are kept by their centre, so size can wobble without sliding. */
const KEYS = ['cx', 'cy', 'w', 'h', 'r'] as const;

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
	const cx = useSpring(0, MOVE);
	const cy = useSpring(0, MOVE);
	const w = useSpring(DOT, SHAPE);
	const h = useSpring(DOT, SHAPE);
	const r = useSpring(DOT / 2, SHAPE);
	return useMemo(() => ({ cx, cy, w, h, r }), [cx, cy, w, h, r]);
}

function useTrail(): Blob {
	const cx = useMotionValue(0);
	const cy = useMotionValue(0);
	const w = useMotionValue(DOT);
	const h = useMotionValue(DOT);
	const r = useMotionValue(DOT / 2);
	return useMemo(() => ({ cx, cy, w, h, r }), [cx, cy, w, h, r]);
}

/** Pulls the tail's centre back to within MAX_GAP of the head's centre. */
function tether([cx, cy, hx, hy]: number[]) {
	const dx = cx - hx;
	const dy = cy - hy;
	const gap = Math.hypot(dx, dy);
	if (gap <= MAX_GAP) return { cx, cy };
	const pull = 1 - MAX_GAP / gap;
	return { cx: cx - dx * pull, cy: cy - dy * pull };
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
		tether([next.cx, next.cy, lead.cx.get(), lead.cy.get()])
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

function isBar(el: Element) {
	return el.getAttribute('data-magnet') === 'bar';
}

/** `elScale` is how far the element is shrunk; the result is its full size. */
function areaFor(el: Element, px: number, py: number, elScale: number): Box {
	const rect = fragmentNear(el, px, py);
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;

	if (isBar(el)) {
		return {
			cx: Math.min(rect.right, Math.max(rect.left, px)),
			cy,
			w: BAR_WIDTH,
			h: rect.height,
			r: BAR_WIDTH / 2,
		};
	}

	const corner = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
	const round = corner >= Math.min(rect.width, rect.height) / 2;
	const w = rect.width / elScale + (round ? PAD_ROUND : PAD_X) * 2;
	const h = rect.height / elScale + (round ? PAD_ROUND : PAD_Y) * 2;

	return {
		cx: cx + clamp((px - cx) * PULL, MAX_PULL),
		cy: cy + clamp((py - cy) * PULL, MAX_PULL),
		w,
		h,
		r: round ? Math.min(w, h) / 2 : RADIUS,
	};
}

function dotAt(px: number, py: number): Box {
	return { cx: px, cy: py, w: DOT, h: DOT, r: DOT / 2 };
}

/**
 * Replaces the system cursor with a dot that morphs into a soft highlight
 * over links and anything marked `data-magnet`. A lagging tail, never more
 * than MAX_GAP behind, is fused with the dot through an SVG goo filter, so the
 * shape stretches into a drop as it travels instead of splitting in two, and
 * its size springs past the target and settles like jelly.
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
		/** The bar being dragged; it keeps the cursor until it is let go. */
		let held: Element | null = null;
		let target: Element | null = null;
		let last: Box | null = null;
		/** The link or button that shrinks together with its highlight. */
		let pressed: HTMLElement | null = null;

		// Text and highlight are scaled by the very same spring in the same
		// frame, so neither can run ahead of the other.
		function setPressed(next: HTMLElement | null) {
			pressed?.style.removeProperty('scale');
			pressed = next;
			if (pressed) pressed.style.scale = String(scale.get());
		}

		const stopScaling = scale.on('change', (value) => {
			if (pressed) pressed.style.scale = String(value);
		});

		function findTarget() {
			const hit = document
				.elementFromPoint(pointer.x, pointer.y)
				?.closest(TARGET_SELECTOR);
			return hit && !hit.closest('[data-magnet="off"]') ? hit : null;
		}

		// Looked up every frame, not just on pointer moves: targets also
		// resize, scroll, appear and vanish under a pointer at rest.
		function track() {
			if (!shown) return;
			const { x, y } = pointer;
			target = held ?? findTarget();
			const elScale =
				pressed && target === pressed
					? parseFloat(pressed.style.scale) || 1
					: 1;
			const box = target ? areaFor(target, x, y, elScale) : dotAt(x, y);

			if (last && KEYS.every((k) => Math.abs(box[k] - last![k]) < 0.05))
				return;
			last = box;
			for (const key of KEYS) lead[key].set(box[key]);
			opacity.set(target && !isBar(target) ? AREA_OPACITY : DOT_OPACITY);
		}

		function handleMove(e: PointerEvent) {
			if (e.pointerType === 'touch') return;
			pointer = { x: e.clientX, y: e.clientY };
			if (shown) return;

			shown = true;
			const dot = dotAt(pointer.x, pointer.y);
			for (const key of KEYS) {
				lead[key].jump(dot[key]);
				trail[key].jump(dot[key]);
			}
		}

		function hide() {
			shown = false;
			held = null;
			last = null;
			release();
			opacity.set(0);
		}

		function press(e: PointerEvent) {
			if (e.pointerType === 'touch' || e.button !== 0) return;
			handleMove(e);
			const hit = findTarget();
			held = hit && isBar(hit) ? hit : null;
			setPressed(hit instanceof HTMLElement && !held ? hit : null);
			scale.set(PRESSED);
		}

		function release() {
			held = null;
			scale.set(1);
		}

		frame.update(track, true);
		window.addEventListener('pointermove', handleMove, { passive: true });
		window.addEventListener('pointerdown', press, { passive: true });
		window.addEventListener('pointerup', release, { passive: true });
		window.addEventListener('pointercancel', release, { passive: true });
		window.addEventListener('contextmenu', release);
		window.addEventListener('blur', hide);
		root.addEventListener('mouseleave', hide);

		return () => {
			delete root.dataset.customCursor;
			cancelFrame(track);
			stopScaling();
			setPressed(null);
			opacity.jump(0);
			window.removeEventListener('pointermove', handleMove);
			window.removeEventListener('pointerdown', press);
			window.removeEventListener('pointerup', release);
			window.removeEventListener('pointercancel', release);
			window.removeEventListener('contextmenu', release);
			window.removeEventListener('blur', hide);
			root.removeEventListener('mouseleave', hide);
		};
	}, [enabled, lead, trail, opacity, scale]);

	// The tail eases one frame behind the head; tether it again at render time
	// so a fast flick can never pull the two apart into separate dots.
	const tetherInputs: MotionValue<number>[] = [
		trail.cx,
		trail.cy,
		lead.cx,
		lead.cy,
	];
	const trailCx = useTransform(tetherInputs, (v: number[]) => tether(v).cx);
	const trailCy = useTransform(tetherInputs, (v: number[]) => tether(v).cy);

	// SVG rects are placed by their top-left corner.
	const leadX = useTransform(() => lead.cx.get() - lead.w.get() / 2);
	const leadY = useTransform(() => lead.cy.get() - lead.h.get() / 2);
	const trailX = useTransform(() => trailCx.get() - trail.w.get() / 2);
	const trailY = useTransform(() => trailCy.get() - trail.h.get() / 2);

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
					<feGaussianBlur in='SourceGraphic' stdDeviation='3' />
					<feColorMatrix values='1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8' />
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
					x={leadX}
					y={leadY}
					width={lead.w}
					height={lead.h}
					rx={lead.r}
					style={{ scale }}
				/>
			</g>
		</m.svg>
	);
}
