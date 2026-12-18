import React from 'react';
import type { HostTier, PaperConfig, ThemeId } from '../types/print';
import { CARD_PALETTES, THEME_OPTIONS, type CardPalette } from './cardThemes';
import {
  CandyCaneDoodle,
  CheckmarkDoodle,
  DoodleLoop,
  DoodleSparkle,
  DoodleStar,
  DoodleSwirl,
  HolidayElfDoodle,
  HollySprigDoodle,
  MarkerDoodle,
  MiniHollyDoodle,
  ReindeerDoodle,
  SantaHatDoodle,
  StockingDoodle,
} from './HolidayDoodles';

export interface TeacherCardData {
  headerTop: string;
  ribbonText: string;
  highlightWord: string;
  recipientLine: string;
  greetingLine: string;
  studentName: string;
  box1Prompt: string;
  box1Note: string;
  box2Prompt: string;
  box2Note: string;
  box3Prompt: string;
  box3Note: string;
  box4Prompt: string;
  box4Note: string;
  showWritingLines: boolean;
}

export interface TeacherCardCanvasProps {
  data: TeacherCardData;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

const ARTBOARD_W = 540;
const ARTBOARD_H = 702;

function estimateCharAdvance(char: string, isUppercaseDisplay = false): number {
  if (char === ' ') return isUppercaseDisplay ? 0.36 : 0.28;
  if ('IJ!|l.,:;\'"`'.includes(char)) return isUppercaseDisplay ? 0.34 : 0.28;
  if ('MW@#%'.includes(char)) return isUppercaseDisplay ? 0.94 : 0.86;
  if ('mw'.includes(char)) return 0.78;
  if ('ftrt()[]-'.includes(char)) return isUppercaseDisplay ? 0.62 : 0.36;
  if (char >= 'A' && char <= 'Z') return isUppercaseDisplay ? 0.72 : 0.68;
  return 0.54;
}

function estimateTextWidth(
  text: string,
  fontSize: number,
  letterSpacing = 0,
  isUppercaseDisplay = false
): number {
  let sum = 0;
  for (let i = 0; i < text.length; i += 1) {
    sum += estimateCharAdvance(text[i], isUppercaseDisplay) * fontSize;
    if (i < text.length - 1) {
      sum += letterSpacing;
    }
  }
  return sum;
}

function wrapSvgLines(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines: number,
  isUppercase = false
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return [];
  }

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  const pushLine = (line: string) => {
    if (lines.length < maxLines) {
      lines.push(line);
    }
  };

  for (const rawWord of words) {
    if (lines.length >= maxLines) {
      break;
    }

    const word = rawWord;
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, 0.2, isUppercase) <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      pushLine(current);
      if (lines.length >= maxLines) {
        current = '';
        break;
      }
      current = '';
    }

    // If single word exceeds maxWidth, split cleanly by characters
    if (estimateTextWidth(word, fontSize, 0.2, isUppercase) > maxWidth) {
      let chunk = '';
      for (const ch of word) {
        const nextChunk = chunk + ch;
        if (estimateTextWidth(nextChunk, fontSize, 0.2, isUppercase) <= maxWidth) {
          chunk = nextChunk;
        } else {
          if (chunk) {
            pushLine(chunk);
          }
          if (lines.length >= maxLines) {
            chunk = '';
            break;
          }
          chunk = ch;
        }
      }
      current = chunk;
    } else {
      current = word;
    }
  }

  if (current && lines.length < maxLines) {
    pushLine(current);
  }

  return lines;
}

/**
 * Generates a continuous scalloped-edge cloud/stamp border path matching Box 4 in the reference card.
 */
function buildScallopedBoxPath(
  x: number,
  y: number,
  w: number,
  h: number,
  scallopsX: number,
  scallopsY: number,
  bumpDepth = 5.5
): string {
  const segW = w / scallopsX;
  const segH = h / scallopsY;
  const parts: string[] = [`M ${x.toFixed(2)} ${y.toFixed(2)}`];

  // Top edge (left to right)
  for (let i = 0; i < scallopsX; i += 1) {
    const x1 = x + i * segW;
    const x2 = x1 + segW;
    const cx = (x1 + x2) / 2;
    parts.push(`Q ${cx.toFixed(2)} ${(y - bumpDepth).toFixed(2)} ${x2.toFixed(2)} ${y.toFixed(2)}`);
  }

  // Right edge (top to bottom)
  for (let i = 0; i < scallopsY; i += 1) {
    const y1 = y + i * segH;
    const y2 = y1 + segH;
    const cy = (y1 + y2) / 2;
    parts.push(
      `Q ${(x + w + bumpDepth).toFixed(2)} ${cy.toFixed(2)} ${(x + w).toFixed(2)} ${y2.toFixed(2)}`
    );
  }

  // Bottom edge (right to left)
  for (let i = 0; i < scallopsX; i += 1) {
    const x1 = x + w - i * segW;
    const x2 = x1 - segW;
    const cx = (x1 + x2) / 2;
    parts.push(
      `Q ${cx.toFixed(2)} ${(y + h + bumpDepth).toFixed(2)} ${x2.toFixed(2)} ${(y + h).toFixed(2)}`
    );
  }

  // Left edge (bottom to top)
  for (let i = 0; i < scallopsY; i += 1) {
    const y1 = y + h - i * segH;
    const y2 = y1 - segH;
    const cy = (y1 + y2) / 2;
    parts.push(`Q ${(x - bumpDepth).toFixed(2)} ${cy.toFixed(2)} ${x.toFixed(2)} ${y2.toFixed(2)}`);
  }

  parts.push('Z');
  return parts.join(' ');
}

interface CartoonWordProps {
  text: string;
  centerX: number;
  baselineY: number;
  baseFontSize: number;
  maxWidth: number;
  colors: string[];
  palette: CardPalette;
  colorOffset?: number;
  letterSpacing?: number;
  outlineRatio?: number;
}

/**
 * PDF-safe playful cartoon block letters: renders a thick rounded stroke layer underneath
 * and a flat-filled letter layer on top (white in Ink Saver coloring mode, vibrant per-letter
 * colors in Pro cartoon themes) with subtle hand-lettered tilt and bounce.
 */
function CartoonWord({
  text,
  centerX,
  baselineY,
  baseFontSize,
  maxWidth,
  colors,
  palette,
  colorOffset = 0,
  letterSpacing = 2.6,
  outlineRatio = 0.145,
}: CartoonWordProps) {
  const display = text.trim().toUpperCase();
  if (!display) {
    return null;
  }

  const rawWidth = estimateTextWidth(display, baseFontSize, letterSpacing, true);
  const scaleFactor = rawWidth > maxWidth ? maxWidth / rawWidth : 1;
  const fontSize = Math.max(14, baseFontSize * scaleFactor);
  const spacing = letterSpacing * scaleFactor;
  const strokeWidth = Math.max(2.6, fontSize * outlineRatio);

  const advances = Array.from(display).map(
    (ch) => estimateCharAdvance(ch, true) * fontSize
  );
  const totalWidth =
    advances.reduce((acc, w) => acc + w, 0) + Math.max(0, display.length - 1) * spacing;

  let cursorX = centerX - totalWidth / 2;
  let colorIndex = colorOffset;

  const rotations = [-3.2, 2.4, -1.8, 3.0, -2.5, 1.9, -2.8, 2.2];
  const yOffsets = [0, -1.4, 1.0, -0.8, 1.2, -1.2, 0.8, -0.6];

  return (
    <g>
      {Array.from(display).map((char, idx) => {
        const charW = advances[idx];
        const charCenterX = cursorX + charW / 2;
        cursorX += charW + spacing;

        if (char === ' ') {
          return null;
        }

        const fill = palette.isColoringMode
          ? '#FFFFFF'
          : colors[colorIndex % colors.length];
        const angle = rotations[idx % rotations.length];
        const dy = yOffsets[idx % yOffsets.length] * scaleFactor;
        colorIndex += 1;

        return (
          <g
            key={`${idx}-${char}`}
            transform={`translate(${charCenterX.toFixed(2)} ${(baselineY + dy).toFixed(2)}) rotate(${angle})`}
          >
            {/* Bottom thick ink outline (100% svg2pdf.js safe) */}
            <text
              x={0}
              y={0}
              fill="none"
              stroke={palette.inkStroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
              fontFamily={palette.titleFont}
              fontSize={fontSize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {char}
            </text>
            {/* Top flat color fill */}
            <text
              x={0}
              y={0}
              fill={fill}
              stroke="none"
              fontFamily={palette.titleFont}
              fontSize={fontSize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {char}
            </text>
          </g>
        );
      })}
    </g>
  );
}

interface BoxWritingAreaProps {
  note: string;
  showWritingLines: boolean;
  startX: number;
  startY: number;
  lineWidths: number[];
  lineSpacing: number;
  fontSize: number;
  palette: CardPalette;
}

function BoxWritingArea({
  note,
  showWritingLines,
  startX,
  startY,
  lineWidths,
  lineSpacing,
  fontSize,
  palette,
}: BoxWritingAreaProps) {
  const trimmedNote = note.trim();

  if (trimmedNote) {
    // Wrap using the narrowest safe width across active lines so text never collides with doodles
    const safeWidth = Math.min(...lineWidths);
    const wrapped = wrapSvgLines(trimmedNote, safeWidth, fontSize, lineWidths.length, false);
    return (
      <g>
        {wrapped.map((line, i) => (
          <text
            key={i}
            x={startX}
            y={startY + i * lineSpacing}
            fill={palette.noteTextFill}
            fontFamily={palette.noteFont}
            fontSize={fontSize}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}
      </g>
    );
  }

  if (!showWritingLines) {
    return null;
  }

  return (
    <g>
      {lineWidths.map((w, i) => {
        const lineY = startY + i * lineSpacing;
        return (
          <line
            key={i}
            x1={startX}
            y1={lineY}
            x2={startX + w}
            y2={lineY}
            stroke={palette.guideLineStroke}
            strokeWidth={0.95}
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

export function TeacherCardCanvas({
  data,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: TeacherCardCanvasProps) {
  const palette = CARD_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const scale = Math.min(innerW / ARTBOARD_W, innerH / ARTBOARD_H);
  const offsetX = marginPt + (innerW - ARTBOARD_W * scale) / 2;
  const offsetY = marginPt + (innerH - ARTBOARD_H * scale) / 2 - (showFreeWatermark ? 4 : 0);

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Ribbon text auto-fit
  const ribbonDisplay = (data.ribbonText || 'FOR BEING AN').trim().toUpperCase();
  const ribbonRawWidth = estimateTextWidth(ribbonDisplay, 16.5, 0.8, true);
  const ribbonFontSize =
    ribbonRawWidth > 186 ? Math.max(10, 16.5 * (186 / ribbonRawWidth)) : 16.5;

  // Box prompt line wrapping
  const promptFontSize = 11.2;
  const promptLineHeight = 14.5;
  const box1PromptLines = wrapSvgLines(
    (data.box1Prompt || 'YOU ARE THE BEST TEACHER BECAUSE...').toUpperCase(),
    182,
    promptFontSize,
    3,
    true
  );
  const box2PromptLines = wrapSvgLines(
    (data.box2Prompt || 'YOU HELPED ME LEARN...').toUpperCase(),
    114,
    promptFontSize,
    3,
    true
  );
  const box3PromptLines = wrapSvgLines(
    (data.box3Prompt || 'MY PICTURE FOR YOU:').toUpperCase(),
    182,
    promptFontSize,
    2,
    true
  );
  const box4PromptLines = wrapSvgLines(
    (data.box4Prompt || 'MY FAVORITE THING ABOUT YOU IS...').toUpperCase(),
    112,
    promptFontSize,
    3,
    true
  );

  // Box 3 optional caption (bottom-left above border, clearing marker doodle)
  const box3CaptionLines = wrapSvgLines(data.box3Note, 126, 10.5, 2, false);

  // Signature bar student name auto-fit
  const studentDisplay = data.studentName.trim();
  const studentMaxW = 240;
  const studentRawW = estimateTextWidth(studentDisplay, 16.5, 0.2, false);
  const studentFontSize =
    studentRawW > studentMaxW ? Math.max(10.5, 16.5 * (studentMaxW / studentRawW)) : 16.5;

  // Box 4 scalloped outline path (matches reference card's signature wavy border)
  const box4ScallopPath = buildScallopedBoxPath(282, 412, 210, 152, 8, 6, 5.2);

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label="Teacher Christmas Appreciation Card"
      >
        {/* Full-bleed flat sheet background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Centered & proportionally scaled 540x702 cartoon card artboard inside 36pt safe margin */}
        <g transform={`translate(${offsetX.toFixed(2)} ${offsetY.toFixed(2)}) scale(${scale.toFixed(5)})`}>
          {/* === TOP HEADER DOODLES === */}
          <DoodleStar palette={palette} x={32} y={32} scale={1.08} rotate={-10} />
          <DoodleSparkle palette={palette} x={81} y={50} scale={0.78} rotate={12} />
          <DoodleStar palette={palette} x={508} y={36} scale={1.12} rotate={8} />

          {/* Left Cartoon Christmas Stocking */}
          <StockingDoodle palette={palette} x={10} y={64} scale={1.12} rotate={-3} />
          <DoodleStar palette={palette} x={121} y={102} scale={0.92} rotate={10} />
          <DoodleSparkle palette={palette} x={18} y={142} scale={0.72} />
          <DoodleStar palette={palette} x={36} y={225} scale={0.96} rotate={-14} />
          <DoodleSparkle palette={palette} x={92} y={214} scale={0.85} />

          {/* Right Holly Sprig & Swirl */}
          <DoodleSparkle palette={palette} x={430} y={90} scale={0.82} />
          <HollySprigDoodle palette={palette} x={476} y={118} scale={1.08} rotate={4} />
          <DoodleSwirl palette={palette} x={486} y={178} scale={0.95} rotate={14} />
          <DoodleSparkle palette={palette} x={464} y={214} scale={0.85} />
          <DoodleStar palette={palette} x={506} y={224} scale={0.78} rotate={12} />

          {/* === HEADER PLAYFUL CARTOON TYPOGRAPHY === */}
          {/* Line 1: THANK YOU */}
          <CartoonWord
            text={data.headerTop || 'THANK YOU'}
            centerX={272}
            baselineY={56}
            baseFontSize={49}
            maxWidth={378}
            colors={palette.headerColors}
            palette={palette}
            colorOffset={0}
            letterSpacing={2.8}
          />

          {/* Ribbon Banner: FOR BEING AN */}
          <g>
            <path
              d="M 148 76 L 392 75 L 378 93 L 392 110 L 148 111 L 162 93 Z"
              fill={palette.ribbonFill}
              stroke={palette.inkStroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <text
              x={270}
              y={99}
              fill={palette.promptTextFill}
              fontFamily={palette.bodyFont}
              fontSize={ribbonFontSize}
              fontWeight={700}
              letterSpacing={0.8}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {ribbonDisplay}
            </text>
          </g>

          {/* Line 2: AWESOME */}
          <CartoonWord
            text={data.highlightWord || 'AWESOME'}
            centerX={272}
            baselineY={166}
            baseFontSize={50}
            maxWidth={318}
            colors={palette.headerColors}
            palette={palette}
            colorOffset={2}
            letterSpacing={2.6}
          />

          {/* Line 3: TEACHER */}
          <CartoonWord
            text={data.recipientLine || 'TEACHER'}
            centerX={272}
            baselineY={223}
            baseFontSize={48}
            maxWidth={324}
            colors={palette.headerColors}
            palette={palette}
            colorOffset={4}
            letterSpacing={2.6}
          />

          {/* === SIDE MARGIN DOODLES === */}
          {/* Left margin */}
          <DoodleSparkle palette={palette} x={20} y={292} scale={0.86} />
          <DoodleLoop palette={palette} x={22} y={356} scale={1.0} rotate={-8} />
          <DoodleSparkle palette={palette} x={22} y={442} scale={0.84} />
          <DoodleSparkle palette={palette} x={24} y={504} scale={0.78} />

          {/* Right margin */}
          <DoodleSparkle palette={palette} x={516} y={366} scale={0.82} />
          <DoodleLoop palette={palette} x={516} y={444} scale={0.95} rotate={12} />
          <DoodleStar palette={palette} x={512} y={504} scale={0.95} rotate={-6} />

          {/* === 2×2 FILL-IN-THE-BLANK BOXES === */}
          {/* BOX 1 (Top-Left): YOU ARE THE BEST TEACHER BECAUSE... */}
          <g>
            <rect
              x={46}
              y={248}
              width={214}
              height={144}
              rx={18}
              fill={palette.boxFill}
              stroke={palette.inkStroke}
              strokeWidth={2.3}
            />
            {box1PromptLines.map((line, i) => (
              <text
                key={i}
                x={62}
                y={271 + i * promptLineHeight}
                fill={palette.promptTextFill}
                fontFamily={palette.bodyFont}
                fontSize={promptFontSize}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}
            <BoxWritingArea
              note={data.box1Note}
              showWritingLines={data.showWritingLines}
              startX={62}
              startY={271 + Math.max(2, box1PromptLines.length) * promptLineHeight + 13}
              lineWidths={[116, 112, 108]}
              lineSpacing={21}
              fontSize={10.8}
              palette={palette}
            />
            <SantaHatDoodle palette={palette} x={214} y={356} scale={0.88} rotate={4} />
          </g>

          {/* BOX 2 (Top-Right): YOU HELPED ME LEARN... */}
          <g>
            <rect
              x={280}
              y={248}
              width={214}
              height={144}
              rx={18}
              fill={palette.boxFill}
              stroke={palette.inkStroke}
              strokeWidth={2.3}
            />
            {box2PromptLines.map((line, i) => (
              <text
                key={i}
                x={296}
                y={271 + i * promptLineHeight}
                fill={palette.promptTextFill}
                fontFamily={palette.bodyFont}
                fontSize={promptFontSize}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}
            <BoxWritingArea
              note={data.box2Note}
              showWritingLines={data.showWritingLines}
              startX={296}
              startY={271 + Math.max(2, box2PromptLines.length) * promptLineHeight + 11}
              lineWidths={[112, 114, 118]}
              lineSpacing={17.5}
              fontSize={10.5}
              palette={palette}
            />
            {/* Checkmark in bottom-left of Box 2 */}
            <CheckmarkDoodle palette={palette} x={314} y={372} scale={0.82} rotate={-4} />
            {/* Mischievous green holiday elf peeking over top-right corner of Box 2 */}
            <HolidayElfDoodle palette={palette} x={472} y={266} scale={0.96} rotate={4} />
          </g>

          {/* BOX 3 (Bottom-Left): MY PICTURE FOR YOU: */}
          <g>
            <rect
              x={46}
              y={410}
              width={214}
              height={156}
              rx={18}
              fill={palette.boxFill}
              stroke={palette.inkStroke}
              strokeWidth={2.3}
            />
            {box3PromptLines.map((line, i) => (
              <text
                key={i}
                x={62}
                y={434 + i * promptLineHeight}
                fill={palette.promptTextFill}
                fontFamily={palette.bodyFont}
                fontSize={promptFontSize}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}
            {/* Optional short caption at bottom-left, keeping center wide open for drawing */}
            {box3CaptionLines.map((line, i) => (
              <text
                key={i}
                x={62}
                y={535 + i * 14}
                fill={palette.noteTextFill}
                fontFamily={palette.noteFont}
                fontSize={10.5}
                fontWeight={400}
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}
            <MarkerDoodle palette={palette} x={212} y={525} scale={0.92} rotate={-44} />
          </g>

          {/* BOX 4 (Bottom-Right Scalloped): MY FAVORITE THING ABOUT YOU IS... */}
          <g>
            <path
              d={box4ScallopPath}
              fill={palette.boxFill}
              stroke={palette.inkStroke}
              strokeWidth={2.3}
              strokeLinejoin="round"
            />
            {box4PromptLines.map((line, i) => (
              <text
                key={i}
                x={298}
                y={435 + i * promptLineHeight}
                fill={palette.promptTextFill}
                fontFamily={palette.bodyFont}
                fontSize={promptFontSize}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}
            <BoxWritingArea
              note={data.box4Note}
              showWritingLines={data.showWritingLines}
              startX={298}
              startY={435 + Math.max(3, box4PromptLines.length) * promptLineHeight + 12}
              lineWidths={[116, 116, 118]}
              lineSpacing={21}
              fontSize={10.8}
              palette={palette}
            />
            {/* Smiling Rudolph reindeer peeking in from right edge */}
            <ReindeerDoodle palette={palette} x={458} y={462} scale={0.95} rotate={-2} />
          </g>

          {/* === BOTTOM GREETING BANNER === */}
          <DoodleStar palette={palette} x={30} y={604} scale={0.98} rotate={-12} />
          <CartoonWord
            text={data.greetingLine || 'MERRY CHRISTMAS!'}
            centerX={268}
            baselineY={622}
            baseFontSize={35}
            maxWidth={412}
            colors={palette.greetingColors}
            palette={palette}
            colorOffset={0}
            letterSpacing={1.8}
            outlineRatio={0.14}
          />
          <CandyCaneDoodle palette={palette} x={508} y={594} scale={0.98} rotate={12} />

          {/* === SIGNATURE BAR (FROM:) & BOTTOM HOLLY === */}
          <MiniHollyDoodle palette={palette} x={48} y={668} scale={0.86} rotate={-16} />

          <g>
            <rect
              x={106}
              y={646}
              width={328}
              height={44}
              rx={12}
              fill={palette.boxFill}
              stroke={palette.inkStroke}
              strokeWidth={2.2}
            />
            <text
              x={122}
              y={674}
              fill={palette.promptTextFill}
              fontFamily={palette.bodyFont}
              fontSize={16.5}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              FROM:
            </text>
            {studentDisplay ? (
              <text
                x={186}
                y={674}
                fill={palette.noteTextFill}
                fontFamily={palette.noteFont}
                fontSize={studentFontSize}
                fontWeight={600}
                dominantBaseline="alphabetic"
              >
                {studentDisplay}
              </text>
            ) : data.showWritingLines ? (
              <line
                x1={186}
                y1={676}
                x2={418}
                y2={676}
                stroke={palette.guideLineStroke}
                strokeWidth={1}
                strokeDasharray="3 3"
                strokeLinecap="round"
              />
            ) : null}
          </g>

          <MiniHollyDoodle palette={palette} x={492} y={670} scale={0.84} rotate={12} />
        </g>

        {/* Conditional Free-Tier Footer Watermark (ONLY Free user + Free theme; NEVER on Pro themes or Pro tier) */}
        {showFreeWatermark ? (
          <text
            x={widthPt / 2}
            y={heightPt - 15}
            fill={palette.watermarkFill}
            fontFamily={palette.bodyFont}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
