import { Article } from '../article';
import { articleMetadata } from '../metadata';

export const metadata = articleMetadata('de');

export default function Page() {
	return <Article lang='de' />;
}
