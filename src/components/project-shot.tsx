import Image from 'next/image';

import type { Project, ProjectLayout } from '@/lib/projects';
import { cn } from '@/lib/utils';

function Line({ w, className }: { w: string; className?: string }) {
	return (
		<span
			className={cn('block h-1.5 rounded-full bg-text/10', className)}
			style={{ width: w }}
		/>
	);
}

/** A drawn stand-in for a project that has no screenshot yet. */
function Placeholder({ hue, layout }: { hue: number; layout: ProjectLayout }) {
	return (
		<div
			className='absolute inset-0'
			style={{
				background: `linear-gradient(140deg, oklch(0.82 0.07 ${hue}), oklch(0.6 0.13 ${hue + 50}))`,
			}}>
			{layout === 'phone' ? (
				<div className='absolute top-[10%] left-1/2 flex h-[120%] w-[30%] -translate-x-1/2 flex-col gap-1.5 rounded-[14%/8%] bg-background p-[4%] shadow-[0_16px_40px_-16px_rgba(0,0,0,0.5)]'>
					<span className='mx-auto mb-1 block h-1 w-1/3 rounded-full bg-text/15' />
					<Line w='60%' className='h-2 bg-text/20' />
					<Line w='90%' />
					<Line w='75%' />
					<span className='mt-1 block h-8 rounded-md bg-text/5' />
					<span className='block h-8 rounded-md bg-text/5' />
				</div>
			) : (
				<div className='absolute inset-x-[8%] top-[10%] bottom-[-6%] flex flex-col overflow-hidden rounded-lg bg-background shadow-[0_16px_40px_-16px_rgba(0,0,0,0.5)]'>
					<div className='flex gap-1 px-2.5 py-2'>
						{[0, 1, 2].map((i) => (
							<span
								key={i}
								className='size-1.5 rounded-full bg-text/15'
							/>
						))}
					</div>
					{layout === 'grid' ? (
						<div className='grid flex-1 grid-cols-3 gap-1.5 px-2.5 pb-2.5'>
							{Array.from({ length: 6 }, (_, i) => (
								<span
									key={i}
									className='rounded-md bg-text/5'
								/>
							))}
						</div>
					) : (
						<div className='flex flex-1 gap-2 px-2.5 pb-2.5'>
							<div className='w-1/4 space-y-1.5 pt-1'>
								<Line w='80%' />
								<Line w='60%' />
								<Line w='70%' />
							</div>
							<div className='flex-1 space-y-1.5 rounded-md bg-text/5 p-2.5'>
								<Line w='40%' className='h-2 bg-text/20' />
								<Line w='90%' />
								<Line w='80%' />
								<Line w='65%' />
							</div>
						</div>
					)}
				</div>
			)}
		</div>
	);
}

/** The project's screenshot at 16:10, or a placeholder until one exists. */
export function ProjectShot({
	project,
	className,
}: {
	project: Project;
	className?: string;
}) {
	return (
		<div
			className={cn(
				'relative aspect-[16/10] overflow-hidden rounded-xl border border-text-tertiary/15',
				className
			)}>
			{project.image ? (
				<Image
					src={project.image}
					alt=''
					fill
					sizes='18rem'
					className='object-cover'
				/>
			) : (
				<Placeholder hue={project.hue} layout={project.layout} />
			)}
		</div>
	);
}
