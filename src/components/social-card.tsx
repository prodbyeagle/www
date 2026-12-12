'use client';

import * as m from 'motion/react-m';
import Image from 'next/image';
import { preload } from 'react-dom';

import { HANDLE, SOCIALS, type Social } from '@/lib/socials';
import { cn } from '@/lib/utils';

/**
 * Warm every avatar up front: the card only mounts on hover, and a cold image
 * would pop in after the card. Unoptimized so these URLs are the ones it loads.
 */
export function usePreloadSocialCards() {
	for (const social of SOCIALS) {
		preload(social.avatar, { as: 'image' });
		if (social.bioImage) preload(social.bioImage, { as: 'image' });
	}
}

/** Three z's drifting up and away, one after another. */
function Snore() {
	return (
		<span
			aria-hidden
			className='pointer-events-none absolute top-0.5 right-0.5 text-[0.7rem] leading-none font-semibold text-text-secondary'>
			{/* Anchored by their bottom-right corner on the avatar's top-right,
			    so they rise from the picture instead of drifting over the text. */}
			{[0, 1, 2].map((i) => (
				<m.span
					key={i}
					className='absolute right-0 bottom-0'
					style={{ fontSize: `${0.8 + i * 0.2}em` }}
					initial={{ opacity: 0, x: 0, y: 0 }}
					animate={{
						opacity: [0, 1, 0],
						x: [0, 2, 4],
						y: [0, -8, -16],
					}}
					transition={{
						duration: 2.4,
						delay: i * 0.8,
						repeat: Infinity,
						ease: 'easeOut',
					}}>
					z
				</m.span>
			))}
		</span>
	);
}

/** Hover card for a social link: that platform's picture, handle and bio. */
export function SocialCard({ social }: { social: Social }) {
	return (
		<div className='flex items-center gap-3 rounded-xl border border-border bg-background py-2 pr-4 pl-2 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.4)]'>
			<span className='relative flex-none'>
				<Image
					src={social.avatar}
					alt=''
					width={32}
					height={32}
					unoptimized
					className={cn(
						'size-8 rounded-full object-cover',
						social.inactive && 'opacity-50 grayscale'
					)}
				/>
				{social.inactive && (
					<>
						<span className='absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-background bg-text-tertiary' />
						<Snore />
					</>
				)}
			</span>
			<div className='whitespace-nowrap'>
				<p className='text-sm text-text'>
					{HANDLE}
					<span className='text-text-tertiary'>
						{' '}
						· {social.label}
					</span>
				</p>
				<p className='flex items-center gap-1.5 text-xs text-text-tertiary'>
					{social.bio}
					{social.bioImage && (
						<Image
							src={social.bioImage}
							alt=''
							width={24}
							height={24}
							unoptimized
							className='size-5 rounded-sm object-cover'
						/>
					)}
				</p>
			</div>
		</div>
	);
}
