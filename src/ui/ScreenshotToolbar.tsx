import type { RefObject } from 'react';
import { ControlIcon } from './ControlIcon';

export type ScreenshotControls = {
  name: string;
  onClose: () => void;
  onShare?: () => void;
  shareStatus?: 'idle' | 'copied' | 'failed';
  navigation?: { index: number; count: number; label: string; onSelect: (index: number) => void };
};

type Props = ScreenshotControls & {
  closeButton: RefObject<HTMLButtonElement>;
  onNavigate: (step: number) => void;
  zoomed: boolean;
  unavailable: boolean;
  onZoom: () => void;
};

export function ScreenshotToolbar({
  name,
  navigation,
  onNavigate,
  closeButton,
  onClose,
  onShare,
  shareStatus,
  onZoom,
  zoomed,
  unavailable,
}: Props) {
  const zoomLabel = zoomed ? 'Fit image' : 'Zoom in';
  const copyLabel =
    shareStatus === 'copied'
      ? 'Link copied'
      : shareStatus === 'failed'
        ? 'Copy unavailable'
        : 'Copy view link';
  return (
    <div className="preview-dialog-heading">
      <span>{name}</span>
      {navigation && (
        <div className="preview-view-navigation" role="group" aria-label="Screenshot views">
          <button
            type="button"
            title="Previous screenshot"
            aria-label="Previous screenshot"
            onClick={() => onNavigate(-1)}
          />
          <span aria-live="polite" aria-atomic="true">
            {navigation.index + 1} / {navigation.count}
            <span className="sr-only"> · {navigation.label}</span>
          </span>
          <button
            type="button"
            title="Next screenshot"
            aria-label="Next screenshot"
            onClick={() => onNavigate(1)}
          />
        </div>
      )}
      <div className="preview-dialog-actions">
        {onShare && (
          <button type="button" title={copyLabel} onClick={onShare}>
            <span className="preview-action-label" aria-live="polite">
              {copyLabel}
            </span>
            <ControlIcon
              name={shareStatus === 'copied' ? 'check' : 'copy'}
              className="preview-action-icon"
            />
          </button>
        )}
        <button
          type="button"
          disabled={unavailable}
          title={zoomLabel}
          aria-pressed={zoomed}
          onClick={onZoom}
        >
          <span className="preview-action-label">{zoomLabel}</span>
          <ControlIcon name={zoomed ? 'fit' : 'zoom'} className="preview-action-icon" />
        </button>
      </div>
      <button
        type="button"
        className="preview-dialog-close"
        ref={closeButton}
        onClick={onClose}
        aria-label="Close screenshot"
        title="Close screenshot"
      >
        <ControlIcon name="close" className="preview-action-icon" />
      </button>
    </div>
  );
}
