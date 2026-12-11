'use client';

import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function FadeIn({
	children,
	delay = 0,
	className,
}: {
	children: ReactNode;
	delay?: number;
	className?: string;
}) {
	return (
		<m.div
			className={className}
			initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
			animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
			transition={{ duration: 0.6, delay, ease: EASE_OUT }}>
			{children}
		</m.div>
	);
}
