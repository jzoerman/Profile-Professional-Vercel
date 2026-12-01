import PasswordGenerator from './password-generator';

export const metadata = { title: 'Password Generator' };

export default function PasswordGeneratorPage() {
  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <a className="text-link back-link" href="/tools">All tools</a>
        <h1>Password Generator</h1>
        <p className="password-privacy" id="password-privacy">
          Passwords are generated only in your browser and are never sent to a server.
        </p>
      </header>
      <PasswordGenerator />
    </main>
  );
}
