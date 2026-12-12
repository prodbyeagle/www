'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';

import { preloadEagles, useEagles } from '@/components/eagles';
import { WordReveal } from '@/components/word-reveal';

const PRIMARY = 'noah';
const ALT = 'prodbyeagle';
/** Click the name this often, with no longer pause (ms), and eagles fly. */
const CLICKS = 5;
const MAX_PAUSE = 600;

export function NameSwap() {
	const [hovered, setHovered] = useState(false);
	const text = hovered ? ALT : PRIMARY;

	const { launch, flock } = useEagles();
	const streak = useRef({ clicks: 0, last: 0 });

	function handleClick(e: MouseEvent<HTMLButtonElement>) {
		const { clicks, last } = streak.current;
		const next = e.timeStamp - last > MAX_PAUSE ? 1 : clicks + 1;
		streak.current = { clicks: next % CLICKS, last: e.timeStamp };
		if (next < CLICKS) return;

		const rect = e.currentTarget.getBoundingClientRect();
		launch(rect.left + rect.width / 2, rect.top + rect.height / 2);
	}

	return (
		<button
			type='button'
			className='relative inline-block cursor-default rounded-sm align-baseline transition-[scale] duration-200 before:absolute before:-inset-x-2 before:-inset-y-1 active:scale-92 active:duration-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
			onMouseEnter={() => {
				setHovered(true);
				preloadEagles();
			}}
			onMouseLeave={() => setHovered(false)}
			onFocus={(e) => {
				// Only for the keyboard; a click must not keep it swapped.
				if (!e.currentTarget.matches(':focus-visible')) return;
				setHovered(true);
				preloadEagles();
			}}
			onBlur={() => setHovered(false)}
			onClick={handleClick}>
			{flock}
			<AnimatePresence mode='wait' initial={false}>
				<m.span
					key={text}
					className='inline-block whitespace-nowrap'
					initial={{ opacity: 1 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0, filter: 'blur(4px)' }}
					transition={{
						duration: 0.25,
						ease: [0.4, 0, 0.2, 1],
					}}>
					<WordReveal
						text={text}
						letter
						delay={0.18}
						speed={0.05}
						duration={0.7}
						position='bottom'
					/>
				</m.span>
			</AnimatePresence>
		</button>
	);
}
