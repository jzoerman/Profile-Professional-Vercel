export const metadata = { title: 'Tools' };

export default function ToolsPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <h1>Tools</h1>
      </header>
      <section className="section" aria-label="Available tools">
        <article className="feature-card">
          <div>
            <h2><a href="/tools/randomizer">Randomizer</a></h2>
            <p>Pick entries at random, draw from a list one at a time, or shuffle the whole list.</p>
          </div>
          <a className="text-link" href="/tools/randomizer" aria-label="Open Randomizer">Open tool</a>
        </article>
      </section>
    </main>
  );
}
