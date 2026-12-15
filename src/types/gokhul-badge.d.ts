import type { DetailedHTMLProps, HTMLAttributes } from 'react'

// <gokhul-badge> is a custom element defined by gokhul.dev/badge.js
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'gokhul-badge': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { variant?: 'card' | 'pill'; theme?: 'light' | 'dark' }
    }
  }
}
