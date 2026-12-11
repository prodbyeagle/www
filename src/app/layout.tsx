import { type Metadata, type Viewport } from 'next';
import localFont from 'next/font/local';

import './globals.css';

import { ReactScan } from '@/components/eagle/react-scan';
import { MagneticCursor } from '@/components/magnetic-cursor';
import { MotionProvider } from '@/components/motion-provider';

const SITE_URL = 'https://prodbyeagle.dev';
const SITE_NAME = 'prodbyeagle';
const SITE_TITLE = 'noah — hobby developer & music producer';
const SITE_DESCRIPTION =
	'noah (prodbyeagle) — hobby developer and music producer crafting fast, accessible web experiences and modern tools.';
export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: {
		default: SITE_TITLE,
		template: '%s — prodbyeagle',
	},
	description: SITE_DESCRIPTION,
	applicationName: SITE_NAME,
	authors: [{ name: 'noah', url: SITE_URL }],
	creator: 'noah',
	publisher: 'noah',
	keywords: [
		'prodbyeagle',
		'noah',
		'developer',
		'music producer',
		'frontend',
		'next.js',
		'typescript',
	],
	category: 'technology',
	alternates: {
		canonical: '/',
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			'max-image-preview': 'large',
			'max-snippet': -1,
			'max-video-preview': -1,
		},
	},
	icons: {
		icon: {
			url: 'https://cdn.discordapp.com/emojis/1385016033831555233.gif',
			type: 'image/gif',
		},
	},
	openGraph: {
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		url: SITE_URL,
		siteName: SITE_NAME,
		locale: 'en_US',
		type: 'website',
	},
	twitter: {
		card: 'summary_large_image',
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		creator: '@prodbyeagle',
	},
};

export const viewport: Viewport = {
	colorScheme: 'light dark',
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#f6f1e6' },
		{ media: '(prefers-color-scheme: dark)', color: '#130e0d' },
	],
};

const allo = localFont({
	variable: '--font-allo',
	display: 'swap',
	src: [
		{
			path: './fonts/allo/AlloVariable-Round80.woff2',
			weight: '100 900',
			style: 'normal',
		},
		{
			path: './fonts/allo/Allo-ThinOblique.woff2',
			weight: '100',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-ExtraLightOblique.woff2',
			weight: '200',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-LightOblique.woff2',
			weight: '300',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-RegularOblique.woff2',
			weight: '400',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-MediumOblique.woff2',
			weight: '500',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-SemiBoldOblique.woff2',
			weight: '600',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-BoldOblique.woff2',
			weight: '700',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-ExtraBoldOblique.woff2',
			weight: '800',
			style: 'italic',
		},
		{
			path: './fonts/allo/Allo-BlackOblique.woff2',
			weight: '900',
			style: 'italic',
		},
	],
});

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en'>
			<body
				className={`${allo.variable} antialiased font-sans font-medium tracking-tight bg-background text-text`}>
				<MotionProvider>
					{children}
					<MagneticCursor />
				</MotionProvider>
				<ReactScan />
			</body>
		</html>
	);
}
