export const metadata = { title: 'Tools' };

export default function ToolsPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <h1>Tools</h1>
      </header>
      <section className="section tools-list" aria-label="Available tools">
        <article className="feature-card">
          <div>
            <h2><a href="/tools/randomizer">Randomizer</a></h2>
            <p>Pick entries from a list or shuffle the whole list.</p>
          </div>
          <a className="text-link" href="/tools/randomizer" aria-label="Open Randomizer">Open tool</a>
        </article>
        <article className="feature-card">
          <div>
            <h2><a href="/tools/random-number">Random Number</a></h2>
            <p>Generate integers, GUIDs, and byte arrays in decimal and hex.</p>
          </div>
          <a className="text-link" href="/tools/random-number" aria-label="Open Random Number">Open tool</a>
        </article>
        <article className="feature-card">
          <div>
            <h2><a href="/tools/password-generator">Password Generator</a></h2>
            <p>Generate a password in your browser with the length and characters you choose.</p>
          </div>
          <a className="text-link" href="/tools/password-generator" aria-label="Open Password Generator">Open tool</a>
        </article>
      </section>
    </main>
  );
}
