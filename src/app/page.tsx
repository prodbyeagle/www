'use client';

import { MotionConfig } from 'motion/react';
import Link from 'next/link';

import { AnimatedLink } from '@/components/animated-link';
import { FadeIn } from '@/components/fade-in';
import { NameSwap } from '@/components/name-swap';
import { useProjectPreview } from '@/components/project-preview';
import { RotatingWord } from '@/components/rotating-word';

import { PROJECTS } from '@/lib/projects';

const MAKING = ['things.', 'beats.', 'tools.', 'noise.'] as const;

const SOCIALS = [
	{ label: 'github', href: '/github' },
	{ label: 'youtube', href: '/yt' },
	{ label: 'threads', href: '/threads' },
	{ label: 'instagram', href: '/instagram' },
] as const;

export default function Home() {
	const { bind, preview } = useProjectPreview(PROJECTS);

	return (
		<MotionConfig reducedMotion='user'>
			<main className='flex min-h-svh items-center justify-center px-6 py-24'>
				<div className='w-full max-w-lg'>
					<FadeIn>
						<h1 className='text-2xl font-semibold text-text'>
							<NameSwap />
						</h1>
						<p className='mt-1 text-text-secondary'>
							making <RotatingWord words={MAKING} />
						</p>
					</FadeIn>

					<FadeIn delay={0.08}>
						<ul className='mt-12'>
							{PROJECTS.map((project, i) => (
								<li
									key={project.name}
									className='flex items-baseline justify-between gap-6 py-1.5'>
									{project.href ? (
										<Link
											href={project.href}
											{...bind(i)}
											className='rounded-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
											{project.name}
										</Link>
									) : (
										<span
											data-magnet
											{...bind(i)}
											className='text-text'>
											{project.name}
										</span>
									)}
									<span className='text-sm text-text-tertiary'>
										{project.kind}
									</span>
								</li>
							))}
						</ul>
					</FadeIn>

					<FadeIn delay={0.16}>
						<nav className='mt-12 flex flex-wrap gap-x-5 gap-y-2 text-sm'>
							{SOCIALS.map((social) => (
								<AnimatedLink
									key={social.href}
									href={social.href}
									external
									className='text-text-tertiary hover:text-text'>
									{social.label}
								</AnimatedLink>
							))}
						</nav>
					</FadeIn>
				</div>

				{preview}
			</main>
		</MotionConfig>
	);
}
