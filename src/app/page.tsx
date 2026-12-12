'use client';

import { AnimatedLink } from '@/components/animated-link';
import { BeatList } from '@/components/beat-list';
import { FadeIn } from '@/components/fade-in';
import { NameSwap } from '@/components/name-swap';
import { useSharedPlayer } from '@/components/player-provider';
import { RotatingWord } from '@/components/rotating-word';

import { ARTICLES } from '@/lib/articles';
import { BEATS } from '@/lib/beats';
import { SOCIALS } from '@/lib/socials';
import { cn } from '@/lib/utils';

const MAKING = ['things.', 'beats.', 'tools.', 'noise.'] as const;

export default function Home() {
	const player = useSharedPlayer();

	return (
		<main className='flex min-h-svh items-center justify-center px-6 py-24 select-none'>
			<div className='w-full max-w-lg'>
				<FadeIn>
					<h1 className='text-2xl font-semibold tracking-[-0.02em] text-text'>
						<NameSwap />
					</h1>
					<p className='mt-1 text-text-secondary'>
						making <RotatingWord words={MAKING} />
					</p>
					{/* Oberflächenbeschichter */}
					<p className='text-text-secondary'>
						training as a{' '}
						<span className='text-text'>surface coater</span>.
					</p>
				</FadeIn>

				<FadeIn delay={0.08}>
					<BeatList beats={BEATS} player={player} className='mt-10' />
				</FadeIn>

				<FadeIn delay={0.12}>
					<ul className='mt-8'>
						{ARTICLES.map((article) => (
							<li
								key={article.path}
								className='flex items-baseline justify-between gap-6 py-1'>
								<AnimatedLink
									href={article.path}
									className='text-text-secondary hover:text-text'>
									{article.title}
								</AnimatedLink>
								<span className='text-xs whitespace-nowrap text-text-tertiary'>
									{article.date}
								</span>
							</li>
						))}
					</ul>
				</FadeIn>

				<FadeIn delay={0.16}>
					<nav className='mt-10 flex flex-wrap gap-x-5 gap-y-2 text-sm'>
						{SOCIALS.map((social) => (
							<AnimatedLink
								key={social.href}
								href={social.href}
								external
								className={cn(
									'text-text-tertiary hover:text-text',
									social.inactive &&
										'opacity-50 transition-[color,opacity,scale] hover:opacity-100'
								)}>
								{social.label}
							</AnimatedLink>
						))}
					</nav>
				</FadeIn>
			</div>
		</main>
	);
}
