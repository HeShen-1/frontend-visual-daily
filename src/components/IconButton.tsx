import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface IconButtonProps {
  label: string;
  shortcut?: string;
  href?: string;
  active?: boolean;
  dotColor?: string;
  onClick?: () => void;
  ariaPressed?: boolean;
  ariaExpanded?: boolean;
  children: React.ReactNode;
}

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  shortcut,
  href,
  active,
  dotColor,
  onClick,
  ariaPressed,
  ariaExpanded,
  children,
}) => {
  const [hovered, setHovered] = useState(false);

  const inner = (
    <>
      <span className="icon-btn-glyph">{children}</span>
      {dotColor && <span className="icon-btn-dot" style={{ background: dotColor }} aria-hidden="true" />}
      <AnimatePresence>
        {hovered && (
          <motion.span
            className="icon-tooltip"
            role="tooltip"
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            <span>{label}</span>
            {shortcut && <kbd className="tooltip-kbd">{shortcut}</kbd>}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );

  const commonProps = {
    className: `icon-btn ${active ? 'is-active' : ''}`,
    'aria-label': shortcut ? `${label} (${shortcut})` : label,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
  };

  if (href) {
    return (
      <a {...commonProps} href={href} target="_blank" rel="noreferrer">
        {inner}
      </a>
    );
  }

  return (
    <button
      {...commonProps}
      type="button"
      onClick={onClick}
      aria-pressed={ariaPressed}
      aria-expanded={ariaExpanded}
    >
      {inner}
    </button>
  );
};
