declare module 'react-sparklines' {
  import * as React from 'react';

  export interface SparklinesProps {
    data: number[];
    width?: number;
    height?: number;
    margin?: number;
    style?: React.CSSProperties;
    preserveAspectRatio?: string;
    children?: React.ReactNode; // <-- add this line
  }

  export const Sparklines: React.FC<SparklinesProps>;
  export const SparklinesLine: React.FC<{
    color?: string;
    style?: React.CSSProperties;
  }>;
}
