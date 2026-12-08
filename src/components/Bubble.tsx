import './bubble.css';
import type { BubbleState } from './bubbleState';

const MAX_DEFINITIONS = 3;

type BubbleProps = {
  state: BubbleState;
  position: { top: number; left: number };
};

function Body({ state }: { state: BubbleState }) {
  switch (state.status) {
    case 'loading':
      return <p>Looking up {state.word}...</p>;
    case 'not-found':
      return <p>No definition found for {state.word}</p>;
    case 'error':
      return (
        <p>
          Could not look up {state.word}. Check your connection and try again.
        </p>
      );
    case 'found':
      return (
        <>
          {state.entries.map((entry, entryIndex) => (
            // Index is a tiebreaker only: the API can repeat an entry.
            <section
              className="vl-entry"
              key={`${entryIndex}:${entry.partOfSpeech}:${entry.definitions[0]}`}
            >
              <p>
                <span className="vl-word">{entry.word}</span>
                <span className="vl-pos">{entry.partOfSpeech}</span>
              </p>
              <ol className="vl-definitions">
                {entry.definitions
                  .slice(0, MAX_DEFINITIONS)
                  .map((definition, definitionIndex) => (
                    <li key={`${definitionIndex}:${definition}`}>
                      {definition}
                    </li>
                  ))}
              </ol>
            </section>
          ))}
        </>
      );
  }
}

export function Bubble({ state, position }: BubbleProps) {
  const label =
    state.status === 'found' ? 'Definition' : `Definition of ${state.word}`;
  return (
    <div
      className="vl-bubble"
      role="dialog"
      aria-label={label}
      style={{ top: position.top, left: position.left }}
    >
      <Body state={state} />
    </div>
  );
}
