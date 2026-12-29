import { ToolHeader, toolMetadata } from '../_components/tool-page';
import DockerCheatSheet from './docker-cheat-sheet';
import { commands } from './commands.mjs';
import { topics } from './reference.mjs';
import Whale from './whale';
import '../_components/cheat-sheet/cheat-sheet.css';
import './docker-cheat-sheet.css';

export function generateMetadata() {
  return toolMetadata('docker-cheat-sheet');
}

export default function DockerCheatSheetPage() {
  return (
    <main className="page-shell tools-page">
      <DockerCheatSheet>
        <ToolHeader id="docker-cheat-sheet">
          <p className="sheet-meta">{commands.size} commands · {topics.length} sections · Bash examples</p>
          <Whale />
        </ToolHeader>
      </DockerCheatSheet>
    </main>
  );
}
