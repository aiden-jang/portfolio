import type { ReactNode } from 'react';

export function Section({
  id,
  side,
  vertical = 'center',
  children,
}: {
  id: string;
  side: 'left' | 'center';
  vertical?: 'center' | 'top';
  children: ReactNode;
}) {
  const desktopJustify = side === 'left' ? 'md:justify-start' : 'md:justify-center';
  const desktopText = side === 'center' ? 'md:text-center' : 'md:text-left';
  return (
    <section
      id={id}
      className={`
        min-h-[100dvh] flex pointer-events-none
        px-[6vw] md:px-[5vw]
        ${vertical === 'top' ? 'items-start pt-[11vh]' : 'items-center pt-[12vh]'}
        pb-[max(13rem,24vh)]
        ${vertical === 'top' ? 'md:items-start md:pt-[11rem] md:pb-12' : 'md:items-center md:py-0'}
        justify-center text-center
        ${desktopJustify} ${desktopText}
      `}
    >
      {children}
    </section>
  );
}
