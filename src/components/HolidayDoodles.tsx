import React from 'react';
import type { CardPalette } from './cardThemes';

interface DoodleProps {
  palette: CardPalette;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
}

function buildTransform(x = 0, y = 0, scale = 1, rotate = 0): string | undefined {
  const parts: string[] = [];
  if (x !== 0 || y !== 0) {
    parts.push(`translate(${x} ${y})`);
  }
  if (rotate !== 0) {
    parts.push(`rotate(${rotate})`);
  }
  if (scale !== 1) {
    parts.push(`scale(${scale})`);
  }
  return parts.length > 0 ? parts.join(' ') : undefined;
}

/** 5-pointed hand-drawn cartoon star */
export function DoodleStar({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      <path
        d="M 0 -13 L 3.8 -4.4 L 13 -3.6 L 5.8 2.4 L 8.1 11.8 L 0 6.8 L -8.1 11.8 L -5.8 2.4 L -13 -3.6 L -3.8 -4.4 Z"
        fill={palette.starFill}
        stroke={palette.inkStroke}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

/** 6-ray hand-drawn snowflake / sparkle asterisk */
export function DoodleSparkle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g
      transform={buildTransform(x, y, scale, rotate)}
      stroke={palette.inkStroke}
      strokeWidth={1.8}
      strokeLinecap="round"
    >
      <line x1={0} y1={-7.5} x2={0} y2={7.5} />
      <line x1={-6.5} y1={-3.8} x2={6.5} y2={3.8} />
      <line x1={-6.5} y1={3.8} x2={6.5} y2={-3.8} />
    </g>
  );
}

/** Playful looping squiggle doodle */
export function DoodleSwirl({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      <path
        d="M -20 -4 C -10 -12, 2 -8, 0 2 C -2 9, -10 8, -7 0 C -4 -7, 10 -6, 12 4 C 14 11, 6 11, 7 5 C 8 -2, 20 0, 22 10"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Small single curly loop for side margins */
export function DoodleLoop({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      <path
        d="M -3 -15 C 6 -8, 9 2, 2 6 C -4 9, -7 2, -2 -2 C 3 -5, 8 4, 3 16"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Chunky cartoon Christmas stocking with hanging pom-pom cuff, stripes, green heel & toe */
export function StockingDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Top folded Santa-cap-style cuff tail + pom-pom */}
      <path
        d="M 10 30 C 12 10, 26 2, 44 6 C 58 9, 64 20, 62 34 L 22 36 C 18 26, 14 26, 12 36 Z"
        fill={palette.stockingBody}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx={12}
        cy={42}
        r={6.5}
        fill={palette.stockingCuff}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
      />

      {/* Main stocking leg and boot silhouette */}
      <path
        d="M 24 38 L 62 36 L 68 88 C 70 105, 62 118, 45 124 L 30 128 C 14 132, 4 122, 7 108 C 9 98, 17 92, 26 88 L 24 38 Z"
        fill={palette.stockingBody}
        stroke={palette.inkStroke}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* White fluffy cuff band */}
      <rect
        x={21}
        y={32}
        width={45}
        height={16}
        rx={7}
        fill={palette.stockingCuff}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
      />

      {/* Decorative white stripe across stocking leg */}
      <path
        d="M 24.5 58 L 64.5 55 L 66 67 L 25.2 70 Z"
        fill={palette.stockingCuff}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />

      {/* Green toe patch */}
      <path
        d="M 21 91 C 11 96, 6 105, 7.5 114 C 9.5 123, 18 128, 28 126 C 24 114, 23 102, 21 91 Z"
        fill={palette.stockingAccent}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />

      {/* Green heel patch */}
      <path
        d="M 65.5 82 C 55 86, 52 99, 60 111 C 66 104, 68.5 93, 65.5 82 Z"
        fill={palette.stockingAccent}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />

      {/* Cute white highlight dash on boot */}
      {!palette.isColoringMode ? (
        <path
          d="M 32 78 L 48 76.5"
          fill="none"
          stroke={palette.stockingCuff}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
}

/** Three-leaf jagged holly sprig with three berries */
export function HollySprigDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Top-right leaf */}
      <path
        d="M 0 0 C 4 -12, 12 -22, 22 -30 C 20 -20, 23 -14, 30 -12 C 21 -8, 19 -2, 22 4 C 12 2, 6 3, 0 0 Z"
        fill={palette.hollyLeaf}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <line
        x1={4}
        y1={-3}
        x2={18}
        y2={-19}
        stroke={palette.inkStroke}
        strokeWidth={1.4}
        strokeLinecap="round"
      />

      {/* Bottom-right leaf */}
      <path
        d="M 2 4 C 14 2, 24 6, 36 14 C 27 16, 24 21, 25 28 C 16 24, 10 25, 6 30 C 4 20, 1 12, 2 4 Z"
        fill={palette.hollyLeaf}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <line
        x1={6}
        y1={7}
        x2={23}
        y2={17}
        stroke={palette.inkStroke}
        strokeWidth={1.4}
        strokeLinecap="round"
      />

      {/* Left leaf */}
      <path
        d="M -2 2 C -12 -6, -24 -8, -32 -4 C -25 2, -24 8, -28 15 C -19 14, -14 17, -12 23 C -6 15, -3 9, -2 2 Z"
        fill={palette.hollyLeaf}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <line
        x1={-5}
        y1={4}
        x2={-21}
        y2={3}
        stroke={palette.inkStroke}
        strokeWidth={1.4}
        strokeLinecap="round"
      />

      {/* Three plump holly berries */}
      <circle
        cx={-5}
        cy={-2}
        r={5.5}
        fill={palette.hollyBerry}
        stroke={palette.inkStroke}
        strokeWidth={2}
      />
      <circle
        cx={5}
        cy={-1}
        r={5.5}
        fill={palette.hollyBerry}
        stroke={palette.inkStroke}
        strokeWidth={2}
      />
      <circle
        cx={0}
        cy={6.5}
        r={5.5}
        fill={palette.hollyBerry}
        stroke={palette.inkStroke}
        strokeWidth={2}
      />
    </g>
  );
}

/** Compact two-leaf holly accent for bottom corners */
export function MiniHollyDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      <path
        d="M 0 0 C -10 -12, -22 -14, -30 -8 C -23 -2, -23 4, -26 10 C -16 8, -10 10, -6 16 C -2 10, 0 5, 0 0 Z"
        fill={palette.hollyLeaf}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <path
        d="M 0 0 C 12 -10, 24 -10, 32 -3 C 24 3, 23 9, 25 16 C 15 12, 9 13, 4 18 C 2 11, 0 5, 0 0 Z"
        fill={palette.hollyLeaf}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <circle
        cx={-4}
        cy={-2}
        r={4.2}
        fill={palette.hollyBerry}
        stroke={palette.inkStroke}
        strokeWidth={1.8}
      />
      <circle
        cx={4.5}
        cy={-2}
        r={4.2}
        fill={palette.hollyBerry}
        stroke={palette.inkStroke}
        strokeWidth={1.8}
      />
      <circle
        cx={0}
        cy={4.5}
        r={4.2}
        fill={palette.hollyBerry}
        stroke={palette.inkStroke}
        strokeWidth={1.8}
      />
    </g>
  );
}

/** Festive Santa hat with celebratory rays for Box 1 */
export function SantaHatDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Motion dashes above hat */}
      <g stroke={palette.inkStroke} strokeWidth={2} strokeLinecap="round">
        <line x1={-12} y1={-34} x2={-16} y2={-42} />
        <line x1={0} y1={-37} x2={0} y2={-46} />
        <line x1={12} y1={-34} x2={16} y2={-42} />
      </g>

      {/* Curved red hat body */}
      <path
        d="M -28 12 C -24 -12, -6 -28, 12 -24 C 24 -21, 31 -8, 30 6 C 24 0, 17 2, 18 12 Z"
        fill={palette.santaHatRed}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* White pom-pom */}
      <circle
        cx={30}
        cy={8}
        r={7.5}
        fill={palette.santaHatTrim}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
      />

      {/* Fluffy white hat brim */}
      <path
        d="M -32 14 C -33 6, -22 4, -8 6 C 6 7, 21 8, 22 17 C 23 24, 10 26, -6 25 C -22 24, -31 22, -32 14 Z"
        fill={palette.santaHatTrim}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Cheerful mischievous green holiday elf peeking over Box 2 with dangling heart */
export function HolidayElfDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Curved string & dangling heart from hat tip */}
      <path
        d="M -36 10 C -40 20, -39 28, -36 35"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path
        d="M -36 37 C -36 32, -45 31, -46 38 C -47 44, -40 49, -36 53 C -32 49, -25 44, -26 38 C -27 31, -36 32, -36 37 Z"
        fill={palette.elfHeart}
        stroke={palette.inkStroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* Fluffy furry face with cheek tufts */}
      <path
        d="M -24 20 C -29 26, -32 34, -26 42 C -31 48, -24 56, -15 56 C -8 63, 10 64, 18 57 C 28 56, 35 48, 30 40 C 35 32, 31 23, 24 19 C 16 12, -14 12, -24 20 Z"
        fill={palette.elfFace}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />

      {/* Pointed curved green holiday hat drooping left */}
      <path
        d="M -21 16 C -16 -6, -6 -24, 6 -24 C 15 -24, 16 -10, 24 16 C 14 21, -8 22, -21 16 Z"
        fill={palette.elfHat}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {/* Left drooping hat tail */}
      <path
        d="M 4 -24 C -14 -24, -28 -10, -36 10 C -28 8, -22 3, -15 -4"
        fill={palette.elfHat}
        stroke={palette.inkStroke}
        strokeWidth={2.3}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Mischievous cozy eyes & arched brows */}
      <path
        d="M -14 26 Q -8 21 -3 25"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M 4 25 Q 10 21 16 26"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <circle cx={-8} cy={31} r={2.2} fill={palette.inkStroke} />
      <circle cx={10} cy={31} r={2.2} fill={palette.inkStroke} />

      {/* Cute button nose */}
      <path
        d="M -2 37 C -1 34, 3 34, 4 37 C 4 40, -2 40, -2 37 Z"
        fill={palette.elfHeart}
        stroke={palette.inkStroke}
        strokeWidth={1.6}
      />

      {/* Big warm mischievous grin */}
      <path
        d="M -14 45 C -5 53, 10 53, 18 44"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d="M -15 43 L -13 47"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path
        d="M 19 42 L 17 46"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Bold cartoon checkmark doodle for Box 2 */
export function CheckmarkDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      <path
        d="M -14 2 L -4 14 L 18 -11 L 12 -16 L -4 3 L -9 -3 Z"
        fill={palette.checkmarkFill}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Angled cartoon marker/crayon doodle for Box 3 (My Picture For You) */
export function MarkerDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Marker barrel */}
      <rect
        x={-22}
        y={-7}
        width={40}
        height={14}
        rx={3}
        fill={palette.markerBody}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
      />
      {/* End plug */}
      <rect
        x={15}
        y={-7}
        width={9}
        height={14}
        rx={3}
        fill={palette.markerCap}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
      />
      {/* Cone collar */}
      <path
        d="M -22 -6 L -31 -3.5 L -31 3.5 L -22 6 Z"
        fill={palette.markerCap}
        stroke={palette.inkStroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* Nib tip */}
      <path
        d="M -31 -2.5 L -37 0 L -31 2.5 Z"
        fill={palette.markerTip}
        stroke={palette.inkStroke}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {/* Highlight band */}
      <line
        x1={-13}
        y1={-2.5}
        x2={9}
        y2={-2.5}
        stroke={palette.isColoringMode ? palette.inkStroke : '#FFFFFF'}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Smiling cartoon Rudolph reindeer peeking in from right side of Box 4 */
export function ReindeerDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Left branching antler */}
      <path
        d="M -12 -30 C -17 -44, -22 -56, -16 -64 C -13 -68, -9 -65, -11 -59 C -12 -54, -9 -50, -6 -55 C -3 -60, 2 -57, -1 -51 C -4 -45, -5 -38, -4 -31 Z"
        fill={palette.reindeerAntler}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path
        d="M -17 -46 C -24 -48, -28 -55, -24 -59 C -21 -61, -18 -57, -18 -51"
        fill={palette.reindeerAntler}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />

      {/* Right branching antler */}
      <path
        d="M 10 -31 C 14 -45, 22 -56, 28 -62 C 32 -65, 35 -61, 31 -56 C 27 -51, 25 -47, 30 -49 C 35 -51, 38 -46, 32 -42 C 26 -38, 21 -34, 18 -29 Z"
        fill={palette.reindeerAntler}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path
        d="M 15 -47 C 13 -54, 16 -62, 20 -62 C 23 -62, 23 -55, 20 -49"
        fill={palette.reindeerAntler}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />

      {/* Neck & torso peeking from right edge */}
      <path
        d="M 10 24 C 16 32, 26 42, 30 56 L 30 78 L 2 62 C -2 48, 0 34, 4 24 Z"
        fill={palette.reindeerBrown}
        stroke={palette.inkStroke}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {/* Fluffy cream chest fur */}
      <path
        d="M 6 28 C -2 38, -2 48, 6 58 C 12 64, 21 71, 28 76 C 22 66, 20 56, 24 48 C 17 44, 13 36, 13 28 Z"
        fill={palette.reindeerFur}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />

      {/* Cute ears */}
      <path
        d="M -20 -17 C -31 -23, -37 -18, -32 -10 C -29 -6, -22 -7, -18 -11 Z"
        fill={palette.reindeerBrown}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path
        d="M 21 -18 C 32 -25, 39 -20, 34 -11 C 30 -6, 24 -7, 19 -11 Z"
        fill={palette.reindeerBrown}
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />

      {/* Reindeer head */}
      <path
        d="M -22 -8 C -22 -24, -10 -33, 4 -32 C 18 -31, 27 -20, 26 -5 C 25 14, 15 28, -2 28 C -17 28, -28 17, -28 4 C -28 -2, -25 -6, -22 -8 Z"
        fill={palette.reindeerBrown}
        stroke={palette.inkStroke}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />

      {/* Eyes */}
      <circle cx={-7} cy={-11} r={2.6} fill={palette.inkStroke} />
      <circle cx={9} cy={-11} r={2.6} fill={palette.inkStroke} />

      {/* Bright red Rudolph oval nose */}
      <ellipse
        cx={-14}
        cy={3}
        rx={8.5}
        ry={6.2}
        fill={palette.reindeerNose}
        stroke={palette.inkStroke}
        strokeWidth={2.1}
      />

      {/* Cheerful smile */}
      <path
        d="M -12 15 C -5 21, 5 20, 10 13"
        fill="none"
        stroke={palette.inkStroke}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Red-and-white striped cartoon candy cane for bottom-right */
export function CandyCaneDoodle({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: DoodleProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Candy cane outer silhouette */}
      <path
        d="M -12 -18 C -12 -32, 12 -32, 12 -16 L 12 36 C 12 40, 2 40, 2 36 L 2 -14 C 2 -20, -2 -20, -2 -15 C -2 -10, -12 -10, -12 -18 Z"
        fill={palette.candyBase}
        stroke={palette.inkStroke}
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      {/* Diagonal candy stripes */}
      <path
        d="M -11 -22 L -3 -16 L -1 -21 L -9 -26 Z"
        fill={palette.candyStripe}
        stroke={palette.inkStroke}
        strokeWidth={1.3}
      />
      <path
        d="M 2 -27 L 11 -20 L 12 -14 L 2 -21 Z"
        fill={palette.candyStripe}
        stroke={palette.inkStroke}
        strokeWidth={1.3}
      />
      <path
        d="M 2 -9 L 12 -3 L 12 4 L 2 -2 Z"
        fill={palette.candyStripe}
        stroke={palette.inkStroke}
        strokeWidth={1.3}
      />
      <path
        d="M 2 9 L 12 15 L 12 22 L 2 16 Z"
        fill={palette.candyStripe}
        stroke={palette.inkStroke}
        strokeWidth={1.3}
      />
      <path
        d="M 2 26 L 12 32 L 12 37 L 2 33 Z"
        fill={palette.candyStripe}
        stroke={palette.inkStroke}
        strokeWidth={1.3}
      />
    </g>
  );
}
