import type { ReactNode } from "react";

type DialogProps = {
  title: string;
  children: ReactNode;
};

export function Dialog({ title, children }: DialogProps) {
  return (
    <section className="dialog-panel" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
