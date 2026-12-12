'use client';

import { AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const FOLLOW = { stiffness: 380, damping: 34, mass: 0.6 };

/**
 * A card that trails the pointer, below and to the right of it, while one of
 * a set of triggers is hovered. It sits above the magnetic cursor (z-100) so
 * the cursor's highlight never shows through it, and flips to the other side
 * when `room` (px the card needs right of / below the pointer) runs out.
 *
 * Spread `bind(index)` onto each trigger and render `preview` once. Touch
 * input gets no preview.
 */
export function useCursorPreview({
	render,
	room,
}: {
	render: (index: number) => ReactNode;
	room: { x: number; y: number };
}) {
	const [hovered, setHovered] = useState<number | null>(null);
	const [flip, setFlip] = useState({ x: false, y: false });

	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const sx = useSpring(x, FOLLOW);
	const sy = useSpring(y, FOLLOW);

	function track(e: PointerEvent) {
		x.set(e.clientX);
		y.set(e.clientY);
	}

	function bind(index: number) {
		return {
			onPointerEnter: (e: PointerEvent) => {
				if (e.pointerType === 'touch') return;
				if (hovered === null) {
					sx.jump(e.clientX);
					sy.jump(e.clientY);
				}
				setFlip({
					x: e.clientX > window.innerWidth - room.x,
					y: e.clientY > window.innerHeight - room.y,
				});
				track(e);
				setHovered(index);
			},
			onPointerMove: track,
			onPointerLeave: () => setHovered(null),
		};
	}

	const preview = (
		<m.div
			aria-hidden
			className='pointer-events-none fixed top-0 left-0 z-[110]'
			style={{ x: sx, y: sy }}>
			<AnimatePresence>
				{hovered !== null && (
					<m.div
						key='preview'
						className={cn(
							flip.x
								? '-translate-x-[calc(100%+1.5rem)]'
								: 'translate-x-6',
							flip.y
								? '-translate-y-[calc(100%+1.5rem)]'
								: 'translate-y-6'
						)}
						initial={{
							opacity: 0,
							scale: 0.92,
							filter: 'blur(6px)',
						}}
						animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
						exit={{ opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
						transition={{ duration: 0.3, ease: EASE_OUT }}>
						{render(hovered)}
					</m.div>
				)}
			</AnimatePresence>
		</m.div>
	);

	return { bind, preview };
}
