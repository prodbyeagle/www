import { AnimatedLink } from '@/components/animated-link';
import { FadeIn } from '@/components/fade-in';

import { cn } from '@/lib/utils';

import { ChapterList, ChapterStrip } from './chapters';
import { CONTENT } from './content';
import { chapterNumber, LANGS, META, type Lang } from './meta';

export function Article({ lang }: { lang: Lang }) {
	const { date } = META[lang];
	const { heading, intro, chapters, chaptersLabel } = CONTENT[lang];
	const headings = chapters.map(({ id, title }) => ({ id, title }));

	return (
		<main lang={lang} className='flex justify-center px-6 pt-24 pb-40'>
			<article className='w-full max-w-lg'>
				<FadeIn>
					<div className='flex items-baseline justify-between text-sm'>
						<AnimatedLink
							href='/'
							className='text-text-tertiary hover:text-text'>
							← noah
						</AnimatedLink>
						<nav
							aria-label='language'
							className='flex gap-x-5 text-text-tertiary'>
							{LANGS.map((other) => (
								<AnimatedLink
									key={other}
									href={META[other].path}
									hrefLang={other}
									replace
									aria-current={
										other === lang ? 'page' : undefined
									}
									className={cn(
										'hover:text-text',
										other !== lang && 'text-text-tertiary'
									)}>
									{other}
								</AnimatedLink>
							))}
						</nav>
					</div>
					<h1 className='mt-10 text-2xl font-semibold tracking-[-0.02em] text-balance text-text'>
						{heading}
					</h1>
					<p className='mt-1 text-sm text-text-tertiary'>{date}</p>
				</FadeIn>

				<FadeIn delay={0.08}>
					<div className='mt-10 space-y-5 leading-relaxed text-text-secondary'>
						{intro}
					</div>

					<ChapterList chapters={headings} label={chaptersLabel} />

					{chapters.map((chapter, i) => (
						<section
							key={chapter.id}
							id={chapter.id}
							className='mt-16 scroll-mt-16 space-y-5 leading-relaxed text-text-secondary'>
							<h2 className='flex gap-4 text-lg font-semibold tracking-[-0.01em] text-text'>
								<span
									aria-hidden
									className='font-medium text-text-tertiary tabular-nums'>
									{chapterNumber(i)}
								</span>
								{chapter.title}
							</h2>
							{chapter.body}
						</section>
					))}
				</FadeIn>
			</article>
			<ChapterStrip chapters={headings} />
		</main>
	);
}
