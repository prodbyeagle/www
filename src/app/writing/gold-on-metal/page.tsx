import { Article } from './article';
import { articleMetadata } from './metadata';

export const metadata = articleMetadata('en');

export default function Page() {
	return <Article lang='en' />;
}
