'use client';

import * as m from 'motion/react-m';

import { cn } from '@/lib/utils';

/** Four bars bouncing like a level meter. */
export function Bars() {
	return (
		<span aria-hidden className='flex h-[0.6em] items-end gap-[2px]'>
			{[0.6, 1, 0.75, 0.9].map((h, i) => (
				<m.span
					key={i}
					className='w-[2px] rounded-full bg-current'
					style={{ height: `${h * 100}%`, originY: 1 }}
					animate={{ scaleY: [1, 0.3, 1] }}
					transition={{
						duration: 0.5 + i * 0.12,
						repeat: Infinity,
						ease: 'easeInOut',
					}}
				/>
			))}
		</span>
	);
}

export function PlayIcon({ className }: { className?: string }) {
	return (
		<svg
			viewBox='0 0 16 16'
			fill='currentColor'
			aria-hidden
			className={cn('size-[0.6em]', className)}>
			<path d='M4.5 2.9v10.2a.9.9 0 0 0 1.37.77l8.2-5.1a.9.9 0 0 0 0-1.54l-8.2-5.1A.9.9 0 0 0 4.5 2.9Z' />
		</svg>
	);
}

export function PauseIcon({ className }: { className?: string }) {
	return (
		<svg
			viewBox='0 0 16 16'
			fill='currentColor'
			aria-hidden
			className={cn('size-[0.6em]', className)}>
			<rect x='3.25' y='2.5' width='3.5' height='11' rx='1.1' />
			<rect x='9.25' y='2.5' width='3.5' height='11' rx='1.1' />
		</svg>
	);
}

export function CloseIcon({ className }: { className?: string }) {
	return (
		<svg
			viewBox='0 0 16 16'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.75'
			strokeLinecap='round'
			aria-hidden
			className={cn('size-[0.6em]', className)}>
			<path d='m4 4 8 8M12 4l-8 8' />
		</svg>
	);
}
