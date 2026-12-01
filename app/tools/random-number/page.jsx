import RandomNumber from './random-number';

export const metadata = { title: 'Random Number' };

export default function RandomNumberPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <a className="text-link back-link" href="/tools">All tools</a>
        <h1>Random Number</h1>
      </header>
      <RandomNumber />
    </main>
  );
}
