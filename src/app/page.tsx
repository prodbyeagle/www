'use client';

import { MotionConfig } from 'motion/react';

import { AnimatedLink } from '@/components/animated-link';
import { BeatList } from '@/components/beat-list';
import { useCursorPreview } from '@/components/cursor-preview';
import { FadeIn } from '@/components/fade-in';
import { MiniPlayer } from '@/components/mini-player';
import { NameSwap } from '@/components/name-swap';
import { RotatingWord } from '@/components/rotating-word';
import { SocialCard, usePreloadSocialCards } from '@/components/social-card';
import { usePlayer } from '@/components/use-player';

import { BEATS } from '@/lib/beats';
import { SOCIALS } from '@/lib/socials';
import { cn } from '@/lib/utils';

const MAKING = ['things.', 'beats.', 'tools.', 'noise.'] as const;

export default function Home() {
	const player = usePlayer();
	usePreloadSocialCards();
	const socials = useCursorPreview({
		room: { x: 300, y: 120 },
		render: (i) => <SocialCard social={SOCIALS[i]} />,
	});

	return (
		<MotionConfig reducedMotion='user'>
			<main className='flex min-h-svh items-center justify-center px-6 py-24 select-none'>
				<div className='w-full max-w-lg'>
					<FadeIn>
						<h1 className='text-2xl font-semibold tracking-[-0.02em] text-text'>
							<NameSwap />
						</h1>
						<p className='mt-1 text-text-secondary'>
							making <RotatingWord words={MAKING} />
						</p>
					</FadeIn>

					<FadeIn delay={0.08}>
						<BeatList
							beats={BEATS}
							player={player}
							className='mt-10'
						/>
					</FadeIn>

					<FadeIn delay={0.16}>
						<nav className='mt-10 flex flex-wrap gap-x-5 gap-y-2 text-sm'>
							{SOCIALS.map((social, i) => (
								<AnimatedLink
									key={social.href}
									{...socials.bind(i)}
									href={social.href}
									external
									className={cn(
										'text-text-tertiary hover:text-text',
										social.inactive &&
											'opacity-50 transition-[color,opacity] hover:opacity-100'
									)}>
									{social.label}
								</AnimatedLink>
							))}
						</nav>
					</FadeIn>
				</div>

				{socials.preview}
				<MiniPlayer player={player} />
			</main>
		</MotionConfig>
	);
}
