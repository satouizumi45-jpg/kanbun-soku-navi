import React from 'react';

interface IgayomiTextProps {
  text: string;
  className?: string;
}

/**
 * Renders kakikudashi text where segments enclosed in [[...]]
 * are highlighted in vermilion (#C53D2F) with a crisp underline
 * to visually accentuate "いがよみ" at a glance.
 */
export const IgayomiText: React.FC<IgayomiTextProps> = ({ text, className = '' }) => {
  const parts = text.split(/(\[\[.*?\]\])/g);

  return (
    <span className={`font-kanbun leading-relaxed ${className}`}>
      {parts.map((part, idx) => {
        if (part.startsWith('[[') && part.endsWith(']]')) {
          const inner = part.slice(2, -2);
          return (
            <span key={idx} className="igayomi-mark">
              {inner}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
