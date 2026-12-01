import ToolPage, { toolMetadata } from '../_components/tool-page';
import PasswordGenerator from './password-generator';

export function generateMetadata() {
  return toolMetadata('password-generator');
}

export default function PasswordGeneratorPage() {
  return (
    <ToolPage id="password-generator" notice={
      <p className="password-privacy" id="password-privacy">Passwords are generated only in your browser and are never sent to a server.</p>
    }>
      <PasswordGenerator />
    </ToolPage>
  );
}
