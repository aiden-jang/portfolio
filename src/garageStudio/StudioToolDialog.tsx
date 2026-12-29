import { useId, useRef, useState, type ReactNode } from 'react';
import { ControlIcon } from '../ui/ControlIcon';

type Props = {
  title: string;
  icon?: 'frame' | 'more' | 'chevron';
  trigger?: ReactNode;
  disabled?: boolean;
  triggerLabel?: string;
  triggerClass: string;
  panelClass: string;
  children: (close: () => void) => ReactNode;
};

export function StudioToolDialog({
  title,
  icon,
  trigger,
  disabled,
  triggerLabel,
  triggerClass,
  panelClass,
  children,
}: Props) {
  const panel = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const close = () => panel.current?.close();

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        title={triggerLabel}
        className={triggerClass}
        aria-label={triggerLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          panel.current?.showModal();
          setOpen(true);
        }}
      >
        {icon && icon !== 'chevron' && <ControlIcon name={icon} />}
        {trigger ?? title}
        {icon === 'chevron' && <ControlIcon name={icon} />}
      </button>
      <dialog
        id={id}
        ref={panel}
        className={panelClass}
        aria-labelledby={id + '-title'}
        onClose={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX >= rect.right ||
            event.clientY < rect.top ||
            event.clientY >= rect.bottom
          )
            close();
        }}
      >
        <header>
          <h3 id={id + '-title'}>{title}</h3>
          <button type="button" aria-label={`Close ${title}`} onClick={close}>
            <ControlIcon name="close" />
          </button>
        </header>
        {children(close)}
      </dialog>
    </>
  );
}
