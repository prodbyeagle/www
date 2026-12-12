'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';

import { cn } from '@/lib/utils';

import type { Chapter } from './content';
import { chapterNumber } from './meta';

type Heading = Pick<Chapter, 'id' | 'title'>;

/** The chapter being read: the last one whose heading has passed mid-screen. */
function useCurrentChapter(chapters: Heading[]) {
	const [current, setCurrent] = useState(-1);

	useEffect(() => {
		const update = () => {
			const atEnd =
				window.innerHeight + window.scrollY >=
				document.documentElement.scrollHeight - 4;
			const line = atEnd ? Infinity : window.innerHeight * 0.45;
			setCurrent(
				chapters.findLastIndex(({ id }) => {
					const heading = document.getElementById(id);
					return (
						heading !== null &&
						heading.getBoundingClientRect().top < line
					);
				})
			);
		};
		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
		};
	}, [chapters]);

	return current;
}

function useGoTo() {
	const reduceMotion = useReducedMotion();
	return (e: MouseEvent, id: string) => {
		if (e.metaKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		document.getElementById(id)?.scrollIntoView({
			behavior: reduceMotion ? 'auto' : 'smooth',
		});
		window.history.replaceState(null, '', `#${id}`);
	};
}

/** All chapters in a list, above the text. */
export function ChapterList({
	chapters,
	label,
}: {
	chapters: Heading[];
	label: string;
}) {
	const goTo = useGoTo();
	return (
		<nav aria-label={label} className='mt-10'>
			<ol className='text-sm'>
				{chapters.map(({ id, title }, i) => (
					<li key={id}>
						<a
							href={`#${id}`}
							onClick={(e) => goTo(e, id)}
							className='relative inline-flex gap-4 rounded-sm py-0.5 text-text-tertiary transition-colors before:absolute before:-inset-x-2 before:inset-y-0 hover:text-text focus-visible:outline-2 focus-visible:outline-ring'>
							<span className='tabular-nums'>
								{chapterNumber(i)}
							</span>
							<span className='text-text-secondary'>{title}</span>
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
}

const COPPER = 'bg-[#c4764a]';
const NICKEL = 'from-[#a6a8a4] via-[#eceeea] to-[#a6a8a4]';
const GOLD = 'from-[#e0a52c] via-[#ffe08a] to-[#e0a52c]';

/**
 * The same chapters as a strip of pins beside the text, on wide screens. It
 * starts out copper. Reading nickel-plates it bit by bit, strip and pins, and
 * then puts gold on the tips, like the baths in the article.
 */
export function ChapterStrip({ chapters }: { chapters: Heading[] }) {
	const current = useCurrentChapter(chapters);
	const goTo = useGoTo();

	return (
		<div
			aria-hidden
			className='fixed top-1/2 left-6 z-40 hidden -translate-y-1/2 lg:block'>
			<span
				className={cn(
					'absolute inset-y-0 left-0 w-1.5 overflow-hidden',
					COPPER
				)}>
				<span
					className={cn(
						'absolute inset-0 origin-top bg-linear-to-r transition-transform duration-700',
						NICKEL
					)}
					style={{
						transform: `scaleY(${(current + 1) / chapters.length})`,
					}}
				/>
			</span>

			{chapters.map(({ id, title }, i) => {
				const read = i <= current;
				return (
					<a
						key={id}
						href={`#${id}`}
						tabIndex={-1}
						data-magnet='off'
						onClick={(e) => goTo(e, id)}
						className='group relative flex h-6 items-center pr-4 pl-1.5'>
						<span
							className={cn(
								'relative h-[5px] overflow-hidden rounded-r-full transition-[width] duration-500',
								COPPER,
								i === current ? 'w-9' : 'w-6 group-hover:w-9'
							)}>
							<span
								className={cn(
									'absolute inset-0 origin-left bg-linear-to-b transition-transform duration-500',
									NICKEL,
									read ? 'scale-x-100' : 'scale-x-0'
								)}
							/>
							<span
								className={cn(
									'absolute inset-y-0 right-0 w-3/5 origin-right bg-linear-to-r transition-transform duration-700',
									GOLD,
									read ? 'scale-x-100 delay-500' : 'scale-x-0'
								)}
							/>
						</span>
						<span className='pointer-events-none absolute left-12 rounded-md bg-background px-2 py-0.5 text-xs whitespace-nowrap text-text opacity-0 transition-opacity duration-200 group-hover:opacity-100'>
							{title}
						</span>
					</a>
				);
			})}
		</div>
	);
}
