'use client';

import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface AnimatedLinkProps extends Omit<
	ComponentPropsWithoutRef<typeof Link>,
	'children'
> {
	children: ReactNode;
	external?: boolean;
}

export function AnimatedLink({
	children,
	className,
	external,
	...props
}: AnimatedLinkProps) {
	const externalProps = external
		? { target: '_blank', rel: 'noopener noreferrer' }
		: {};

	return (
		<Link
			{...props}
			{...externalProps}
			className={cn(
				'relative inline-block rounded-sm text-text transition-colors duration-300 hover:text-text/70 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
				className
			)}>
			{children}
		</Link>
	);
}
