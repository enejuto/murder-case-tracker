import { useRef, useState } from 'react';

type Mark = 'excluded' | 'uncertain';
type MarkMap = Record<string, Mark>;

const columns = [
  { id: 'blue', label: 'Blue', shape: 'square' },
  { id: 'green', label: 'Green', shape: 'pentagon' },
  { id: 'red', label: 'Red', shape: 'hexagon' },
  { id: 'magenta', label: 'Magenta', shape: 'heptagon' },
  { id: 'yellow', label: 'Yellow', shape: 'circle' },
] as const;

type Column = (typeof columns)[number];

type Category = {
  label: string;
  items: readonly (string | Column)[];
};

const categories: Category[] = [
  {
    label: 'Who',
    items: columns,
  },
  {
    label: 'Locations',
    items: [
      'Grand Hall',
      'Cells',
      'Officer Wing',
      'Plaza',
      'General Office',
      'Museum',
    ],
  },
  {
    label: 'Weapons',
    items: ['Knife', 'Rifle', 'Pistol', 'Rocket Launcher'],
  },
];

function App() {
  const [marks, setMarks] = useState<MarkMap>({});
  const [resetOpen, setResetOpen] = useState(false);
  const [resetHolding, setResetHolding] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cycleMark = (key: string) => {
    setMarks((current) => {
      const next = { ...current };

      if (!current[key]) {
        next[key] = 'excluded';
      } else if (current[key] === 'excluded') {
        next[key] = 'uncertain';
      } else {
        delete next[key];
      }

      return next;
    });
  };

  const cancelResetHold = () => {
    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }

    setResetHolding(false);
  };

  const closeReset = () => {
    cancelResetHold();
    setResetOpen(false);
  };

  const startResetHold = () => {
    cancelResetHold();
    setResetHolding(true);
    resetTimer.current = setTimeout(() => {
      setMarks({});
      setResetHolding(false);
      setResetOpen(false);
      resetTimer.current = null;
    }, 2000);
  };

  const markedCount = Object.keys(marks).length;

  return (
    <main className="app-shell">
      <section className="tracker" aria-label="Cluedo tracking sheet">
        <header className="topbar">
          <div>
            <h1>Case Notes</h1>
          </div>
          <div className="case-meta">
            <span>{markedCount.toString().padStart(2, '0')} marked</span>
            <button
              className="reset-button"
              type="button"
              onClick={() => setResetOpen(true)}
              disabled={markedCount === 0}
            >
              Reset
            </button>
          </div>
        </header>

        <div className="instruction" aria-label="Marking instructions">
          <span>Tap a cell to cycle</span>
          <div className="legend">
            <span><b className="legend-x">×</b> Excluded</span>
            <i aria-hidden="true" />
            <span><b className="legend-question">?</b> Unsure</span>
            <i aria-hidden="true" />
            <span>Clear</span>
          </div>
        </div>

        <div className="sheet">
          <div className="sheet-header">
            <div className="subject-heading">Subject</div>
            {columns.map((column) => (
              <div className="column-heading" key={column.id}>
                <span
                  className={`shape shape-${column.shape} shape-${column.id}`}
                  aria-hidden="true"
                />
                <span className="sr-only">{column.label}</span>
              </div>
            ))}
          </div>

          {categories.map((category, categoryIndex) => (
            <section
              className="category"
              aria-labelledby={`category-${categoryIndex}`}
              key={category.label}
            >
              <div className="category-title">
                <h2 id={`category-${categoryIndex}`}>{category.label}</h2>
                <span>{category.items.length.toString().padStart(2, '0')}</span>
              </div>

              {category.items.map((item) => {
                const itemLabel = typeof item === 'string' ? item : item.label;

                return (
                  <div className="sheet-row" key={itemLabel}>
                    <div className="item-name">
                      {typeof item === 'string' ? (
                        item
                      ) : (
                        <>
                          <span
                            className={`shape shape-${item.shape} shape-${item.id}`}
                            aria-hidden="true"
                          />
                          <span className="sr-only">{item.label}</span>
                        </>
                      )}
                    </div>
                    {columns.map((column) => {
                      const cellKey = `${category.label}-${itemLabel}-${column.id}`;
                      const mark = marks[cellKey];

                      return (
                        <button
                          className={`cell ${mark ? `cell-${mark}` : ''}`}
                          type="button"
                          aria-label={`${itemLabel}, ${column.label}: ${
                            mark === 'excluded'
                              ? 'excluded'
                              : mark === 'uncertain'
                                ? 'unsure'
                                : 'clear'
                          }`}
                          onClick={() => cycleMark(cellKey)}
                          key={column.id}
                        >
                          <span aria-hidden="true">
                            {mark === 'excluded' ? '×' : mark === 'uncertain' ? '?' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </section>
          ))}
        </div>

        <footer>
          <span>MADE BY ENEJUTO</span>
        </footer>
      </section>

      {resetOpen && (
        <div
          className="reset-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-title"
        >
          <div className="reset-dialog">
            <span className="reset-warning" aria-hidden="true">!</span>
            <p className="reset-kicker">Destructive action</p>
            <h2 id="reset-title">Clear the sheet?</h2>
            <p className="reset-copy">
              Every mark in this case will be removed. This cannot be undone.
            </p>

            <button
              className={`hold-button ${resetHolding ? 'is-holding' : ''}`}
              type="button"
              onPointerDown={startResetHold}
              onPointerUp={cancelResetHold}
              onPointerCancel={cancelResetHold}
              onPointerLeave={cancelResetHold}
              onKeyDown={(event) => {
                if (
                  !event.repeat &&
                  (event.key === 'Enter' || event.key === ' ')
                ) {
                  event.preventDefault();
                  startResetHold();
                }
              }}
              onKeyUp={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  cancelResetHold();
                }
              }}
              onContextMenu={(event) => event.preventDefault()}
            >
              <span className="hold-progress" aria-hidden="true" />
              <span className="hold-label">
                {resetHolding ? 'Keep holding…' : 'Hold 2 seconds to reset'}
              </span>
            </button>

            <button className="cancel-button" type="button" onClick={closeReset}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
