declare module 'react-katex' {
  import { ReactNode } from 'react';
  export function InlineMath(props: { math: string }): JSX.Element;
  export function BlockMath(props: { math: string }): JSX.Element;
}
