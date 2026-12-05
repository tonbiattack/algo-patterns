import { useId, useState } from 'react';

/** 入力の編集欄。検証に通ったときだけ親へ渡す（不正な入力をトレースに流さない）。 */
export function InputEditor({
  spec,
  value,
  presets,
  onCommit,
  error,
}: {
  spec: string;
  value: string;
  presets: { label: string; input: string }[];
  onCommit: (input: string) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState(value);
  // 親からの値が変わったら下書きを追従させる（エフェクトではなくレンダー中の調整）。
  const [trackedValue, setTrackedValue] = useState(value);
  if (trackedValue !== value) {
    setTrackedValue(value);
    setDraft(value);
  }
  const errorId = useId();

  return (
    <form
      className="input-box"
      onSubmit={(event) => {
        event.preventDefault();
        const next = draft.trim();
        if (next.length > 0) onCommit(next);
      }}
    >
      <p className="input-spec" id={`${errorId}-spec`}>
        {spec}
      </p>
      <div className="input-row">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="アルゴリズムへの入力"
          aria-describedby={`${errorId}-spec${error ? ` ${errorId}-error` : ''}`}
          aria-invalid={error ? true : undefined}
          spellCheck={false}
          autoComplete="off"
          inputMode="text"
        />
        <button type="submit" className="btn btn--sm">
          この入力で再生
        </button>
      </div>
      {error ? (
        <p className="input-error" id={`${errorId}-error`} role="alert">
          {error}
        </p>
      ) : null}
      {presets.length > 0 ? (
        <div className="presets" aria-label="入力の例">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="preset"
              aria-pressed={value === preset.input}
              onClick={() => {
                setDraft(preset.input);
                onCommit(preset.input);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}
    </form>
  );
}
