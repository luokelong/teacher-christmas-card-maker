import type { ThemeId, ThemeOption } from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver Coloring',
    description: 'Black & white line art ready to color in with minimal ink',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#E5E7EB]'],
  },
  {
    id: 'festive-cartoon',
    name: 'Festive Cartoon',
    description: 'Bright holiday reds, holly greens & rainbow cartoon letters',
    isPro: true,
    swatchClasses: ['bg-[#E54D3D]', 'bg-[#2FA36B]', 'bg-[#F6C438]'],
  },
  {
    id: 'cozy-gingerbread',
    name: 'Cozy Gingerbread',
    description: 'Warm cream paper with storybook cranberry, pine & honey gold',
    isPro: true,
    swatchClasses: ['bg-[#FDF8F0]', 'bg-[#B83B3B]', 'bg-[#2E6B4F]'],
  },
  {
    id: 'winter-pastel',
    name: 'Winter Pastel',
    description: 'Frosted teal, candy pink & sunny buttercup classroom palette',
    isPro: true,
    swatchClasses: ['bg-[#F4FAFC]', 'bg-[#F0789C]', 'bg-[#56B8B8]'],
  },
];

export interface CardPalette {
  isColoringMode: boolean;
  pageFill: string;
  boxFill: string;
  ribbonFill: string;
  inkStroke: string;
  promptTextFill: string;
  noteTextFill: string;
  guideLineStroke: string;
  watermarkFill: string;
  headerColors: string[];
  greetingColors: string[];
  stockingBody: string;
  stockingAccent: string;
  stockingCuff: string;
  hollyLeaf: string;
  hollyBerry: string;
  starFill: string;
  santaHatRed: string;
  santaHatTrim: string;
  elfFace: string;
  elfHat: string;
  elfHeart: string;
  checkmarkFill: string;
  markerBody: string;
  markerCap: string;
  markerTip: string;
  reindeerBrown: string;
  reindeerFur: string;
  reindeerAntler: string;
  reindeerNose: string;
  candyStripe: string;
  candyBase: string;
  titleFont: string;
  bodyFont: string;
  noteFont: string;
}

export const CARD_PALETTES: Record<ThemeId, CardPalette> = {
  'ink-saver': {
    isColoringMode: true,
    pageFill: '#FFFFFF',
    boxFill: '#FFFFFF',
    ribbonFill: '#FFFFFF',
    inkStroke: '#111111',
    promptTextFill: '#111111',
    noteTextFill: '#222222',
    guideLineStroke: '#CCCCCC',
    watermarkFill: '#8C8C8C',
    headerColors: ['#FFFFFF'],
    greetingColors: ['#FFFFFF'],
    stockingBody: '#FFFFFF',
    stockingAccent: '#FFFFFF',
    stockingCuff: '#FFFFFF',
    hollyLeaf: '#FFFFFF',
    hollyBerry: '#FFFFFF',
    starFill: '#FFFFFF',
    santaHatRed: '#FFFFFF',
    santaHatTrim: '#FFFFFF',
    elfFace: '#FFFFFF',
    elfHat: '#FFFFFF',
    elfHeart: '#FFFFFF',
    checkmarkFill: '#FFFFFF',
    markerBody: '#FFFFFF',
    markerCap: '#E5E7EB',
    markerTip: '#111111',
    reindeerBrown: '#FFFFFF',
    reindeerFur: '#FFFFFF',
    reindeerAntler: '#FFFFFF',
    reindeerNose: '#FFFFFF',
    candyStripe: '#E5E7EB',
    candyBase: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    noteFont: '"Helvetica", Arial, sans-serif',
  },
  'festive-cartoon': {
    isColoringMode: false,
    pageFill: '#FFFFFF',
    boxFill: '#FFFFFF',
    ribbonFill: '#FFFFFF',
    inkStroke: '#1A1A1A',
    promptTextFill: '#1A1A1A',
    noteTextFill: '#2E3440',
    guideLineStroke: '#D5DCE4',
    watermarkFill: '#999999',
    headerColors: ['#EF5A3C', '#F7C948', '#48B3B8', '#F28B30', '#58B957', '#E6536C'],
    greetingColors: ['#58B957', '#49A95B', '#6AC25E', '#3E9A54'],
    stockingBody: '#DD3B33',
    stockingAccent: '#42A85C',
    stockingCuff: '#FFFFFF',
    hollyLeaf: '#3E9F57',
    hollyBerry: '#E13D35',
    starFill: '#F8D147',
    santaHatRed: '#DF3A32',
    santaHatTrim: '#FFFFFF',
    elfFace: '#94D44A',
    elfHat: '#4FA94C',
    elfHeart: '#E33935',
    checkmarkFill: '#5BB957',
    markerBody: '#5E6670',
    markerCap: '#333942',
    markerTip: '#1A1A1A',
    reindeerBrown: '#A8673D',
    reindeerFur: '#F2D2A7',
    reindeerAntler: '#7B4A2C',
    reindeerNose: '#E33830',
    candyStripe: '#DF3832',
    candyBase: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    noteFont: '"Helvetica", Arial, sans-serif',
  },
  'cozy-gingerbread': {
    isColoringMode: false,
    pageFill: '#FDF8F0',
    boxFill: '#FFFFFF',
    ribbonFill: '#FFFDF9',
    inkStroke: '#2C1E16',
    promptTextFill: '#2C1E16',
    noteTextFill: '#4A362B',
    guideLineStroke: '#DFD2C2',
    watermarkFill: '#99887A',
    headerColors: ['#B83B3B', '#DBA03B', '#2E6B4F', '#C76938', '#8C5230', '#C44B5A'],
    greetingColors: ['#2E6B4F', '#3D7E5E', '#2B5F47'],
    stockingBody: '#B83B3B',
    stockingAccent: '#2E6B4F',
    stockingCuff: '#FAF3E7',
    hollyLeaf: '#2E6B4F',
    hollyBerry: '#C13A3A',
    starFill: '#E5B24C',
    santaHatRed: '#B83B3B',
    santaHatTrim: '#FAF3E7',
    elfFace: '#8AB55B',
    elfHat: '#39754D',
    elfHeart: '#C13A3A',
    checkmarkFill: '#498A5C',
    markerBody: '#7D6759',
    markerCap: '#4A362B',
    markerTip: '#2C1E16',
    reindeerBrown: '#9C5C36',
    reindeerFur: '#F0D5B2',
    reindeerAntler: '#6B3E24',
    reindeerNose: '#C13A3A',
    candyStripe: '#B83B3B',
    candyBase: '#FFFDF9',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    noteFont: '"Times", Georgia, serif',
  },
  'winter-pastel': {
    isColoringMode: false,
    pageFill: '#FFFFFF',
    boxFill: '#FFFFFF',
    ribbonFill: '#F5FBFC',
    inkStroke: '#24324A',
    promptTextFill: '#24324A',
    noteTextFill: '#3D4E6B',
    guideLineStroke: '#D5E2EC',
    watermarkFill: '#8E9DB0',
    headerColors: ['#F0789C', '#56B8B8', '#F6C958', '#8E82D9', '#67C293', '#F2966B'],
    greetingColors: ['#4AAEA8', '#67C293', '#56B8B8', '#5BB5A2'],
    stockingBody: '#F0789C',
    stockingAccent: '#67C293',
    stockingCuff: '#F5FBFC',
    hollyLeaf: '#67C293',
    hollyBerry: '#EE6C8E',
    starFill: '#F7D360',
    santaHatRed: '#F0789C',
    santaHatTrim: '#F5FBFC',
    elfFace: '#8AD99E',
    elfHat: '#56B8B8',
    elfHeart: '#EE6C8E',
    checkmarkFill: '#67C293',
    markerBody: '#7E8FA8',
    markerCap: '#495A75',
    markerTip: '#24324A',
    reindeerBrown: '#B8815A',
    reindeerFur: '#F8E2C6',
    reindeerAntler: '#8C6245',
    reindeerNose: '#EE6C8E',
    candyStripe: '#F0789C',
    candyBase: '#FFFFFF',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    noteFont: '"Helvetica", Arial, sans-serif',
  },
};
