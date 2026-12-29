import { useRef, useState } from 'react';
import { ArrowsOutSimpleIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, XIcon } from '@phosphor-icons/react';

const iconButton = 'p-2.5 rounded-md text-muted enabled:hover:text-ink enabled:hover:bg-surface disabled:opacity-40 transition-colors';

export default function ScreenshotPreview({ screenshotUrl, host }) {
  const dialogRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [missing, setMissing] = useState(false);

  if (!screenshotUrl) return null;

  if (missing) {
    return (
      <p className="rounded-lg bg-surface p-6 text-muted">
        The screenshot for this audit is no longer on the server. Run the audit again to get a new one.
      </p>
    );
  }

  const open = () => dialogRef.current.showModal();
  const close = () => dialogRef.current.close();

  return (
    <div>
      <button
        type="button"
        onClick={open}
        className="group relative block w-full max-h-[34rem] overflow-hidden rounded-lg border border-line bg-surface"
      >
        <img
          src={screenshotUrl}
          alt={`Full-page screenshot of ${host}`}
          onError={() => setMissing(true)}
          className="block w-full min-h-40"
        />
        <span className="absolute right-3 bottom-3 flex items-center gap-2 rounded-md bg-ink text-paper px-3 py-2 text-sm font-semibold">
          <ArrowsOutSimpleIcon size={16} weight="bold" />
          View full page
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={`Screenshot of ${host}`}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[min(72rem,calc(100vw-2rem))] h-[calc(100dvh-3rem)] max-w-none max-h-none rounded-xl bg-paper text-ink backdrop:bg-black/60 overflow-hidden"
      >
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between gap-4 pl-5 pr-3 py-2 border-b border-line">
            <p className="font-semibold truncate">{host}</p>
            <div className="flex items-center">
              <button type="button" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom((z) => z - 0.25)} className={iconButton}>
                <MagnifyingGlassMinusIcon size={20} />
              </button>
              <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
              <button type="button" aria-label="Zoom in" disabled={zoom >= 2.5} onClick={() => setZoom((z) => z + 0.25)} className={iconButton}>
                <MagnifyingGlassPlusIcon size={20} />
              </button>
              <button type="button" aria-label="Close" onClick={close} className={iconButton}>
                <XIcon size={20} />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto bg-surface">
            <img src={screenshotUrl} alt="" className="block mx-auto max-w-none" style={{ width: `${zoom * 100}%` }} />
          </div>
        </div>
      </dialog>
    </div>
  );
}
