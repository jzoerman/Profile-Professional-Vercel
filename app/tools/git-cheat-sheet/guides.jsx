import { useState } from 'react';
import { commands, example } from './commands.mjs';
import { Example, Warning } from '../_components/cheat-sheet/examples';
import Icon from '../_components/cheat-sheet/sheet-icon';
import { undoCases, workflows } from './reference.mjs';

export function Workflow({ index, completed, setCompleted }) {
  const flow = workflows[index];
  const done = completed[index] ?? [];
  const total = flow.steps.length;

  function update(steps) {
    setCompleted({ ...completed, [index]: steps });
  }

  return (
    <section className="guide">
      <h2>{flow.title}</h2>
      <p>{flow.lead}</p>
      <div className="progress-row">
        <progress aria-label="Completed steps" value={done.length} max={total} />
        <span role="status">{done.length === total ? 'All steps complete' : `${done.length} of ${total} complete`}</span>
        <button type="button" onClick={() => update([])}><Icon name="refresh" />Reset checklist</button>
      </div>
      <ol className="sheet-card">
        {flow.steps.map(({ title, note, command }, i) => {
          const checked = done.includes(i);
          return (
            <li className="workflow-step" key={title}>
              <button type="button" aria-label={`Mark step ${i + 1} complete`} aria-pressed={checked}
                onClick={() => update(checked ? done.filter(n => n !== i) : [...done, i])}>
                {checked ? <Icon name="check" /> : i + 1}
              </button>
              <span className="print-only">{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{note}</p>
                <Example id={`flow-${index}-${i}`} original={command} />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="guide-note">Check off steps as you finish them. Progress and edits last until you reload this page.</p>
    </section>
  );
}

export function UndoGuide({ index }) {
  const [choice, setChoice] = useState(0);
  const current = undoCases[index];
  const option = current.options[choice];
  return (
    <section className="guide">
      <h2>{current.title}</h2>
      {current.options.length > 1 && (
        <div className="undo-options">
          {current.options.map((item, i) => (
            <button type="button" className="sheet-button" key={item.label}
              aria-pressed={i === choice} onClick={() => setChoice(i)}>{item.label}</button>
          ))}
        </div>
      )}
      <div className="sheet-card undo-recipe">
        <h3>{option.heading}</h3>
        <p>{option.text}</p>
        {option.commands.map(({ id, example: override }, i) => {
          const command = commands.get(id);
          const key = `undo-${index}-${choice}-${i}`;
          return (
            <div key={key}>
              {command.warn && <Warning>{command.warn}</Warning>}
              <Example id={key} original={override ?? example(command)} />
            </div>
          );
        })}
      </div>
      <div className="outcome">
        <Icon name="shield" />
        <div><strong>What to expect</strong><br />{option.outcome}</div>
      </div>
      <p className="guide-note">Edit the examples to match your repository. Run one command at a time and check its output.</p>
    </section>
  );
}
