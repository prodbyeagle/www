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
		? { target: '_blank', rel: 'noopener noreferrer', prefetch: false }
		: {};

	// The ::before box widens the hover/click area past the text without
	// changing layout or the cursor's highlight, which hugs the text box.
	return (
		<Link
			{...props}
			{...externalProps}
			className={cn(
				'relative inline-block rounded-sm text-text transition-[color,scale] duration-300 hover:text-text/70 active:scale-92 active:duration-75 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
				'before:absolute before:-inset-x-2 before:-inset-y-2',
				className
			)}>
			{children}
		</Link>
	);
}
