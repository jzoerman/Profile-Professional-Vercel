import TimestampConverter from './timestamp-converter';

export const metadata = { title: 'Timestamp Converter' };

export default function TimestampPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <a className="text-link back-link" href="/tools">All tools</a>
        <h1>Timestamp Converter</h1>
      </header>
      <TimestampConverter />
    </main>
  );
}
