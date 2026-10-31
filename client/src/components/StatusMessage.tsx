import type { ReactNode } from 'react';

interface Props {
  type: 'loading' | 'error' | 'empty';
  children: ReactNode;
}

export default function StatusMessage({ type, children }: Props) {
  return (
    <p className={`status status-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
