import type { ComponentProps, CSSProperties, ReactNode } from 'react';

export const stagger = (i: number) => ({ '--delay': `${Math.min(i, 7) * 55}ms` }) as CSSProperties;

export function External({ children, ...rest }: ComponentProps<'a'>) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

export function PageHeading({ title, info, children }: { title: string; info: string; children?: ReactNode }) {
  return (
    <div className="band pageTitle">
      <div>
        <h1>{title}<em>.</em></h1>
        <p>{info}</p>
      </div>
      {children}
    </div>
  );
}
