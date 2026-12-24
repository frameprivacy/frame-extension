import { useId, useState, type ReactNode } from 'react';

/** Anchored help that opens on hover and keyboard focus, and closes on Escape. */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span
      className="tooltip"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <span className="tooltip-anchor" tabIndex={0} aria-describedby={open ? id : undefined}>
        {children}
      </span>
      {open ? (
        <span className="tooltip-bubble" role="tooltip" id={id}>
          {label}
        </span>
      ) : null}
    </span>
  );
}
