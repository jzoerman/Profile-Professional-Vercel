import JsonFormatter from './json-formatter';

export const metadata = { title: 'JSON Formatter' };

export default function JsonFormatterPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <a className="text-link back-link" href="/tools">All tools</a>
        <h1>JSON Formatter</h1>
        <p className="password-privacy">JSON is processed in your browser and never sent to a server.</p>
      </header>
      <JsonFormatter />
    </main>
  );
}
