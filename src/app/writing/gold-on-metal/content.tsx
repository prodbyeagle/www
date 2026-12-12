import type { ReactNode } from 'react';

import type { Lang } from './meta';
import { Metal } from './metal';
import { Plating } from './scenes/plating';
import { Tear } from './scenes/tear';

export type Chapter = {
	/** Part of the link, the same in every language. */
	id: string;
	title: string;
	body: ReactNode;
};

type Version = {
	chaptersLabel: string;
	/** The headline, the same words as in `meta.ts`. */
	heading: ReactNode;
	intro: ReactNode;
	chapters: Chapter[];
};

/** To add a language: write it here and in `meta.ts`, plus a folder like `de`. */
export const CONTENT: Record<Lang, Version> = {
	en: {
		chaptersLabel: 'chapters',
		heading: (
			<>
				learning to put <Metal of='gold'>gold</Metal> on metal
			</>
		),
		intro: (
			<>
				<p>
					i&apos;m training as a surface coater. in german that&apos;s{' '}
					<span lang='de' className='text-text'>
						oberflächenbeschichter
					</span>
					. if you have no idea what that is: neither did i.
				</p>
			</>
		),
		chapters: [
			{
				id: 'trial-day',
				title: 'the trial day',
				body: (
					<>
						<p>
							it started with a trial day. they happened to be
							running something rare: a metal strip that was
							getting <Metal of='gold'>gold</Metal> all over.
							normally it&apos;s only a few spots. this one got it
							everywhere, and thick.
						</p>
						<p>
							i&apos;d never seen that much gold at once. i stood
							there and thought: okay, where am i?
						</p>
					</>
				),
			},
			{
				id: 'same-day',
				title: 'the same day',
				body: (
					<>
						<p>
							i&apos;d just finished school and didn&apos;t have a
							job. at first i thought: this isn&apos;t for me.
						</p>
						<p>
							that same day i still told them i wanted to do it.
							two weeks later i signed. luckily.
						</p>
					</>
				),
			},
			{
				id: 'baths',
				title: 'one strip, many baths',
				body: (
					<>
						<p>
							i work on the strip line. a long metal strip runs
							through one bath after another. most strips are
							already stamped, so really they&apos;re long rows of
							tiny pins hanging off a carrier.
						</p>
						<p>
							every bath puts a different metal on.{' '}
							<Metal of='nickel'>nickel</Metal> is light grey and
							shiny. <Metal of='tin'>tin</Metal> comes matte or
							bright. <Metal of='silver'>silver</Metal> and{' '}
							<Metal of='gold'>gold</Metal> you know.
						</p>
						<p>
							copper hardly ever comes up. most strips are copper
							already, and copper on copper is pointless. only
							stainless steel gets a very thin layer of copper or
							nickel first, otherwise the rest won&apos;t stick.
							why that is gets a bit more complicated. i&apos;ll
							spare you.
						</p>
					</>
				),
			},
			{
				id: 'millimetres',
				title: 'millimetres and amps',
				body: (
					<>
						<p>
							often the metal shouldn&apos;t go everywhere, only
							on the part that needs it. we call that selective.
							you set how deep the strip hangs in the bath, and
							you&apos;re talking about a few millimetres.
						</p>
						<Plating
							label='depth of the gold bath'
							hint='drag the gold bath up and down.'
						/>
						<p>
							how thick the layer gets is down to the current. you
							can work out the amps. sometimes you still have to
							try around until it fits.
						</p>
					</>
				),
			},
			{
				id: 'fifteen-times',
				title: 'fifteen times',
				body: (
					<>
						<p>
							strips can tear. some are so thin that a bit too
							much tension is enough.
						</p>
						<p>
							we once had one that tore fifteen times. start
							again, tears again. at some point we gave up. the
							reason was a small hole in the carrier, the one part
							that is supposed to hold everything together.
						</p>
						<Tear
							label='tear the strip'
							hint='grab the strip and pull.'
							count='torn'
							giveUp='okay, we give up.'
						/>
					</>
				),
			},
			{
				id: 'apprentice',
				title: 'being the apprentice',
				body: (
					<>
						<p>
							the first few weeks i wasn&apos;t really into it.
							you&apos;re the apprentice, so you get the dirtiest
							jobs. it&apos;s better now. every so often
							there&apos;s still one where i think: why? but what
							can you do.
						</p>
						<p>
							the good part is that you learn fast when
							you&apos;re right there. and by now i&apos;m pretty
							good on the line.
						</p>
					</>
				),
			},
			{
				id: 'a-better-name',
				title: 'a better name',
				body: (
					<>
						<p>
							there was a vote on what the job should be called in
							future. i voted for{' '}
							<span lang='de' className='text-text'>
								elektrochemiker
							</span>
							, electrochemist. same job, sounds a lot better.
						</p>
					</>
				),
			},
		],
	},
	de: {
		chaptersLabel: 'kapitel',
		heading: (
			<>
				wie das <Metal of='gold'>gold</Metal> aufs metall kommt
			</>
		),
		intro: (
			<>
				<p>
					ich mache eine ausbildung zum{' '}
					<span className='text-text'>oberflächenbeschichter</span>.
					falls du keine ahnung hast, was das ist: hatte ich auch
					nicht.
				</p>
			</>
		),
		chapters: [
			{
				id: 'trial-day',
				title: 'der probetag',
				body: (
					<>
						<p>
							angefangen hat es mit einem probetag. da lief gerade
							etwas seltenes: ein metallband, das komplett{' '}
							<Metal of='gold'>gold</Metal> bekommen hat.
							normalerweise sind es nur ein paar stellen. das hier
							hat überall welches gekriegt, und zwar richtig dick.
						</p>
						<p>
							so viel gold auf einmal hatte ich noch nie gesehen.
							ich stand da und dachte: okay, wo bin ich hier?
						</p>
					</>
				),
			},
			{
				id: 'same-day',
				title: 'am selben tag',
				body: (
					<>
						<p>
							ich war gerade mit der schule fertig und hatte
							keinen job. erst dachte ich: das ist nichts für
							mich.
						</p>
						<p>
							am selben tag hab ich trotzdem noch gesagt, dass ich
							das machen will. zwei wochen später hab ich
							unterschrieben. zum glück.
						</p>
					</>
				),
			},
			{
				id: 'baths',
				title: 'ein band, viele bäder',
				body: (
					<>
						<p>
							ich arbeite in der bandgalvanik. da läuft ein langes
							metallband durch ein bad nach dem anderen. die
							meisten bänder sind schon gestanzt, das sind also
							eigentlich lange reihen aus winzigen pins, die an
							einem trägerstreifen hängen.
						</p>
						<p>
							in jedem bad kommt ein anderes metall drauf.{' '}
							<Metal of='nickel'>nickel</Metal> ist hellgrau und
							glänzt. <Metal of='tin'>zinn</Metal> gibt es matt
							und glänzend. <Metal of='silver'>silber</Metal> und{' '}
							<Metal of='gold'>gold</Metal> kennst du.
						</p>
						<p>
							kupfer brauchen wir dabei kaum. die meisten bänder
							sind schon aus kupfer, und kupfer auf kupfer ist
							unnötig. nur edelstahl kriegt vorher noch eine ganz
							dünne schicht kupfer oder nickel, sonst hält der
							rest nicht. warum das so ist, ist etwas
							komplizierter. das spar ich dir.
						</p>
					</>
				),
			},
			{
				id: 'millimetres',
				title: 'millimeter und ampere',
				body: (
					<>
						<p>
							oft soll das metall gar nicht überall hin, sondern
							nur auf den teil, der es braucht. das heißt dann
							selektiv. dafür stellt man ein, wie tief das band
							ins bad taucht, und da geht es um ein paar
							millimeter.
						</p>
						<Plating
							label='tiefe des goldbads'
							hint='zieh das goldbad hoch und runter.'
						/>
						<p>
							wie dick die schicht wird, macht man über den strom.
							die ampere kann man ausrechnen. manchmal muss man
							trotzdem rumprobieren, bis es passt.
						</p>
					</>
				),
			},
			{
				id: 'fifteen-times',
				title: 'fünfzehnmal',
				body: (
					<>
						<p>
							so ein band kann auch reißen. manche sind so dünn,
							dass ein bisschen zu viel zug reicht.
						</p>
						<p>
							einmal hatten wir eins, das ist fünfzehnmal
							gerissen. wieder angefahren, wieder gerissen.
							irgendwann haben wir abgebrochen. schuld war ein
							kleines loch im trägerstreifen, also genau in dem
							teil, der alles zusammenhalten soll.
						</p>
						<Tear
							label='band zerreißen'
							hint='pack das band und zieh.'
							count='gerissen'
							giveUp='okay, wir brechen ab.'
						/>
					</>
				),
			},
			{
				id: 'apprentice',
				title: 'azubi sein',
				body: (
					<>
						<p>
							in den ersten wochen hatte ich nicht so viel lust.
							du bist der azubi, also kriegst du die dreckigsten
							aufgaben. mittlerweile hat sich das gelegt. ab und
							zu kommt noch was, wo ich mir denke: warum? aber was
							soll man machen.
						</p>
						<p>
							dafür lernt man schnell, wenn man direkt dabei ist.
							und in der produktion bin ich inzwischen ganz gut.
						</p>
					</>
				),
			},
			{
				id: 'a-better-name',
				title: 'ein besserer name',
				body: (
					<>
						<p>
							es gab eine abstimmung, wie der beruf in zukunft
							heißen soll. ich hab für{' '}
							<span className='text-text'>elektrochemiker</span>{' '}
							gestimmt. derselbe job, hört sich aber viel besser
							an.
						</p>
					</>
				),
			},
		],
	},
};
