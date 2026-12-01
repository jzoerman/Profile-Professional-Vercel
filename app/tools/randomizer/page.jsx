import Randomizer from './randomizer';

export const metadata = { title: 'Randomizer' };

export default function RandomizerPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <a className="text-link back-link" href="/tools">All tools</a>
        <h1>Randomizer</h1>
      </header>
      <Randomizer />
    </main>
  );
}
