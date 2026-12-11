'use client';

import { AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import type { PointerEvent } from 'react';

import { ProjectShot } from '@/components/project-shot';

import type { Project } from '@/lib/projects';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const FOLLOW = { stiffness: 380, damping: 34, mass: 0.6 };
/** Room the preview needs right of / below the pointer before it flips. */
const ROOM_X = 340;
const ROOM_Y = 260;

/**
 * A screenshot that trails the pointer, below and to the right of it, while a
 * project is hovered. It sits above the magnetic cursor (z-100) so the
 * cursor's highlight never shows through it. Spread `bind(index)` onto each
 * trigger and render `preview` once. Touch input gets no preview.
 */
export function useProjectPreview(projects: readonly Project[]) {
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
					x: e.clientX > window.innerWidth - ROOM_X,
					y: e.clientY > window.innerHeight - ROOM_Y,
				});
				track(e);
				setHovered(index);
			},
			onPointerMove: track,
			onPointerLeave: () => setHovered(null),
		};
	}

	const project = hovered === null ? null : projects[hovered];

	const preview = (
		<m.div
			aria-hidden
			className='pointer-events-none fixed top-0 left-0 z-[110]'
			style={{ x: sx, y: sy }}>
			<AnimatePresence>
				{project && (
					<m.div
						key='preview'
						className={cn(
							'w-72',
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
						<ProjectShot
							project={project}
							className='shadow-[0_24px_48px_-24px_rgba(0,0,0,0.45)]'
						/>
					</m.div>
				)}
			</AnimatePresence>
		</m.div>
	);

	return { bind, preview };
}
