'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Cycles through `words`, blurring each one out as the next slides in. */
export function RotatingWord({
	words,
	interval = 2400,
}: {
	words: readonly string[];
	interval?: number;
}) {
	const [index, setIndex] = useState(0);

	useEffect(() => {
		const id = setInterval(
			() => setIndex((i) => (i + 1) % words.length),
			interval
		);
		return () => clearInterval(id);
	}, [words.length, interval]);

	return (
		<span className='inline-grid' aria-live='off'>
			<AnimatePresence initial={false}>
				<m.span
					key={words[index]}
					className='[grid-area:1/1]'
					initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
					animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
					exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
					transition={{ duration: 0.5, ease: EASE_OUT }}>
					{words[index]}
				</m.span>
			</AnimatePresence>
		</span>
	);
}
