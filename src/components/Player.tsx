import { Pause, Play, Rewind, StepBack, StepForward } from './icons';
import { SPEEDS, type Speed } from '../hooks/usePlayer';
import { useLocale } from '../i18n/useLocale';

export interface PlayerControls {
  index: number;
  lastIndex: number;
  playing: boolean;
  speed: Speed;
  atStart: boolean;
  atEnd: boolean;
  setSpeed: (speed: Speed) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  seek: (index: number) => void;
}

/** 再生・停止・1 ステップ移動・シーク・速度をまとめた操作盤。 */
export function Player({ controls, label }: { controls: PlayerControls; label: string }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const { index, lastIndex, playing, speed, atStart, atEnd } = controls;

  return (
    <div className="player" role="group" aria-label={`${label}${en ? " playback controls" : "の再生コントロール"}`}>
      <div className="player__row">
        <button
          type="button"
          className="ctrl"
          onClick={controls.reset}
          disabled={atStart}
          aria-label={en ? "Go to the first step" : "先頭のステップに戻る"}
          title={en ? "First step (Home)" : "先頭に戻る（Home）"}
        >
          <Rewind size={15} />
        </button>
        <button
          type="button"
          className="ctrl"
          onClick={controls.prev}
          disabled={atStart}
          aria-label={en ? "Previous step" : "1 つ前のステップ"}
          title={en ? "Previous (←)" : "1 つ前（←）"}
        >
          <StepBack size={15} />
        </button>
        <button
          type="button"
          className="ctrl ctrl--primary"
          onClick={controls.toggle}
          aria-label={playing ? '一時停止' : '再生'}
          title={playing ? '一時停止（Space）' : '再生（Space）'}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button
          type="button"
          className="ctrl"
          onClick={controls.next}
          disabled={atEnd}
          aria-label={en ? "Next step" : "1 つ次のステップ"}
          title={en ? "Next (→)" : "1 つ次（→）"}
        >
          <StepForward size={15} />
        </button>

        <div className="player__scrub">
          <input
            type="range"
            min={0}
            max={lastIndex}
            step={1}
            value={index}
            onChange={(event) => controls.seek(Number(event.target.value))}
            aria-label={en ? "Step position" : "ステップ位置"}
            aria-valuetext={`${en ? "Step" : "ステップ"} ${index + 1} / ${lastIndex + 1}`}
          />
        </div>
      </div>

      <div className="player__meta">
        <span className="player__stepno" aria-live="polite">
          {en ? 'Step' : 'ステップ'} <b>{index + 1}</b> / {lastIndex + 1}
        </span>
        <label className="speed">
          {en ? "Speed" : "速度"}
          <select
            value={speed}
            onChange={(event) => controls.setSpeed(Number(event.target.value) as Speed)}
            aria-label={en ? "Playback speed" : "再生速度"}
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>
        <span className="player__hint" aria-hidden="true">
          <kbd>Space</kbd> {en ? "play" : "再生"} <kbd>←</kbd>
          <kbd>→</kbd> {en ? "1 step" : "1 ステップ"}
        </span>
      </div>
    </div>
  );
}
