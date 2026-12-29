import { ToolHeader, toolMetadata } from '../_components/tool-page';
import GitCheatSheet from './git-cheat-sheet';
import '../_components/cheat-sheet/cheat-sheet.css';
import './git-cheat-sheet.css';

export function generateMetadata() {
  return toolMetadata('git-cheat-sheet');
}

export default function GitCheatSheetPage() {
  return (
    <main className="page-shell tools-page">
      <GitCheatSheet>
        <ToolHeader id="git-cheat-sheet">
          <BranchDiagram />
        </ToolHeader>
      </GitCheatSheet>
    </main>
  );
}

function BranchDiagram() {
  return (
    <svg viewBox="0 0 552 192" className="git-map" aria-hidden="true">
      <defs>
        <linearGradient id="git-fade">
          <stop stopColor="white" stopOpacity="0"/>
          <stop offset=".13" stopColor="white"/>
          <stop offset=".91" stopColor="white"/>
          <stop offset="1" stopColor="white" stopOpacity="0"/>
        </linearGradient>
        <mask id="git-mask">
          <rect width="552" height="192" fill="url(#git-fade)"/>
        </mask>
      </defs>
      <g mask="url(#git-mask)">
        <g className="main">
          <path className="route" d="M0 96H552"/>
        </g>
        <g className="feature">
          <path className="route" d="M107 96C134 96 135 42 167 42H301C333 42 332 96 363 96"/>
          <circle className="node" cx="167" cy="42" r="6.7"/>
          <circle className="node" cx="234" cy="42" r="6.7"/>
          <circle className="node" cx="301" cy="42" r="6.7"/>
        </g>
        <g className="fix">
          <path className="route" d="M234 96C263 96 263 150 295 150H433"/>
          <circle className="node" cx="295" cy="150" r="6.7"/>
          <circle className="node" cx="363" cy="150" r="6.7"/>
          <circle className="node" cx="431" cy="150" r="6.7"/>
        </g>
        <g className="main">
          <circle className="node" cx="42" cy="96" r="6.7"/>
          <circle className="node" cx="107" cy="96" r="6.7"/>
          <circle className="node" cx="234" cy="96" r="6.7"/>
          <circle className="node" cx="363" cy="96" r="6.7"/>
          <circle className="node" cx="431" cy="96" r="7.4"/>
          <circle cx="431" cy="96" r="15" fill="currentColor" opacity=".14"/>
          <circle cx="431" cy="96" r="4.1" fill="currentColor"/>
        </g>
      </g>
      <g className="violet">
        <rect className="tag" x="325" y="27" width="80" height="28" fill="var(--lilac)"/>
        <text x="365" y="45.5" textAnchor="middle">feature</text>
      </g>
      <g className="orange">
        <rect className="tag" x="457" y="82" width="56" height="28" fill="var(--peach)"/>
        <text x="485" y="100.5" textAnchor="middle">main</text>
      </g>
      <g className="green">
        <rect className="tag" x="457" y="136" width="65" height="28" fill="var(--mint)"/>
        <text x="489.5" y="154.5" textAnchor="middle">fix/ui</text>
      </g>
    </svg>
  );
}
