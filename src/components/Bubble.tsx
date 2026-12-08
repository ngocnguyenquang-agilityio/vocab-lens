import './bubble.css';
import type { BubbleState } from './bubbleState';

const MAX_DEFINITIONS = 2;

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
          <p className="vl-word">{state.entries[0]?.word}</p>
          {state.entries.map((entry) => (
            <section className="vl-entry" key={entry.partOfSpeech}>
              <p className="vl-pos">{entry.partOfSpeech}</p>
              <ol className="vl-definitions">
                {entry.definitions
                  .slice(0, MAX_DEFINITIONS)
                  .map((definition) => (
                    <li key={definition}>{definition}</li>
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
