import type { ReactNode } from 'react';

interface Props {
  type: 'loading' | 'error' | 'empty';
  children: ReactNode;
}

const classes = {
  loading: 'alert alert-secondary',
  error: 'alert alert-danger',
  empty: 'alert alert-light border',
};

export default function StatusMessage({ type, children }: Props) {
  return (
    <p className={classes[type]} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
