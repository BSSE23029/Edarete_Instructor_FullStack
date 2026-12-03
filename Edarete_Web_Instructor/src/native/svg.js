import React from 'react';

// react-native-svg for the browser: the browser draws SVG itself, so each component is the
// matching SVG element with the same props.
export default function Svg({ width, height, viewBox, children, style }) {
  return (
    <svg width={width} height={height} viewBox={viewBox} style={{ display: 'block', ...style }}>
      {children}
    </svg>
  );
}
export const Circle = props => <circle {...props} />;
export const Rect = props => <rect {...props} />;
export const Path = props => <path {...props} />;
export const G = props => <g {...props} />;
export const Line = props => <line {...props} />;
export { Svg };
