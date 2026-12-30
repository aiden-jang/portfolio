import { CARS } from '../config';
import { displayNames } from './collection';

// A shared cap height and forward rake keep the short badges optically aligned.
const glyphs: Record<string, [number, string]> = {
  F: [122, 'M0 0H122L120 18Q119 24 112 24H31V40H111L109 57Q108 64 101 64H31V100H0Z'],
  O: [
    146,
    'M42 0H104Q146 0 146 40V60Q146 100 104 100H42Q0 100 0 60V40Q0 0 42 0ZM51 24Q32 24 32 42V58Q32 76 51 76H95Q114 76 114 58V42Q114 24 95 24Z',
  ],
  U: [143, 'M0 0H32V58Q32 76 51 76H92Q111 76 111 58V0H143V60Q143 100 101 100H42Q0 100 0 60Z'],
  N: [151, 'M0 0H39L119 64V0H151V100H113L32 36V100H0Z'],
  A: [154, 'M0 100L56 0H98L154 100H117L108 82H46L36 100ZM58 59H96L77 23Z'],
  H: [143, 'M0 0H32V37H111V0H143V100H111V62H32V100H0Z'],
  '4': [145, 'M0 59 78 0H122V56H145V80H122V100H90V80H0ZM90 56V24L47 56Z'],
  '0': [
    143,
    'M40 0H103Q143 0 143 38V62Q143 100 103 100H40Q0 100 0 62V38Q0 0 40 0ZM50 24Q32 24 32 41V59Q32 76 50 76H93Q111 76 111 59V41Q111 24 93 24Z',
  ],
  C: [
    139,
    'M41 0H100Q139 0 139 37H107Q106 24 92 24H50Q32 24 32 41V59Q32 76 50 76H92Q106 76 107 63H139Q139 100 100 100H41Q0 100 0 62V38Q0 0 41 0Z',
  ],
  '8': [
    139,
    'M36 0H103Q137 0 137 25Q137 42 122 48Q139 52 139 72Q139 100 103 100H36Q0 100 0 72Q0 52 17 48Q2 42 2 25Q2 0 36 0ZM45 21Q33 21 33 30Q33 39 45 39H94Q106 39 106 30Q106 21 94 21ZM45 59Q32 59 32 69Q32 79 45 79H94Q107 79 107 69Q107 59 94 59Z',
  ],
  '.': [29, 'M0 73H29V100H0Z'],
  R: [
    139,
    'M0 0H100Q137 0 137 33Q137 56 113 64L141 100H103L78 68H32V100H0ZM32 23V46H89Q105 46 105 34Q105 23 89 23Z',
  ],
  '3': [
    139,
    'M1 28Q3 0 39 0H101Q137 0 137 25Q137 42 122 48Q139 52 139 72Q139 100 103 100H36Q0 100 0 70H32Q33 78 45 78H94Q107 78 107 68Q107 59 94 59H47V39H94Q106 39 106 30Q106 22 94 22H45Q34 22 33 28Z',
  ],
  G: [
    143,
    'M41 0H101Q139 0 142 32H109Q106 23 93 23H49Q32 23 32 41V59Q32 77 49 77H94Q111 77 111 62H70V42H143V100H123L118 91Q111 100 93 100H41Q0 100 0 62V38Q0 0 41 0Z',
  ],
  T: [130, 'M0 0H130V25H81V100H49V25H0Z'],
  S: [
    138,
    'M0 69H33Q34 78 46 78H93Q106 78 106 70Q106 62 94 62L37 60Q1 60 1 31Q1 0 40 0H101Q137 0 137 30H105Q104 22 92 22H45Q33 22 33 30Q33 38 45 38L103 40Q138 41 138 69Q138 100 99 100H38Q0 100 0 69Z',
  ],
  L: [113, 'M0 0H32V75H113V100H0Z'],
  M: [164, 'M0 0H48L82 60L116 0H164V100H133V33L96 100H68L31 33V100H0Z'],
  X: [144, 'M0 0H42L72 32L102 0H144L95 49L144 100H102L72 67L42 100H0L49 49Z'],
  '-': [65, 'M0 40H65V62H0Z'],
  '5': [
    138,
    'M4 0H132V22H34L33 38Q42 34 55 34H98Q138 34 138 66Q138 100 101 100H36Q0 100 0 70H32Q34 78 46 78H92Q105 78 105 66Q105 55 92 55H46Q33 55 31 62H1Z',
  ],
  '2': [
    137,
    'M1 33Q1 0 40 0H100Q137 0 137 31Q137 56 106 60L46 68Q34 70 34 77H137V100H0V80Q0 54 31 49L93 40Q105 38 105 31Q105 22 93 22H46Q33 22 33 33Z',
  ],
  Z: [139, 'M0 0H139V22L56 77H139V100H0V77L83 23H0Z'],
  B: [
    140,
    'M0 0H104Q137 0 137 25Q137 43 121 48Q140 53 140 72Q140 100 105 100H0ZM32 21V39H94Q105 39 105 30Q105 21 94 21ZM32 59V79H94Q108 79 108 69Q108 59 94 59Z',
  ],
  '1': [67, 'M0 16L34 0H67V100H34V27L0 42Z'],
  '6': [
    139,
    'M32 43Q42 36 60 36H103Q139 36 139 66Q139 100 101 100H40Q0 100 0 62V38Q0 0 41 0H100Q136 0 137 28H105Q104 21 93 21H48Q32 21 32 39ZM46 56Q32 56 32 67Q32 78 46 78H93Q107 78 107 67Q107 56 93 56Z',
  ],
  ' ': [18, ''],
};
export function Lettering({ id }: { id: number }) {
  const name = displayNames[id] ?? CARS[id].name;
  const paths = [...name].every((c) => glyphs[c]);
  let width = 0;
  const shapes =
    paths &&
    [...name].map((char, i) => {
      const [advance, d] = glyphs[char],
        start = width;
      width += advance + 9;
      return <path key={i} fillRule="evenodd" d={d} transform={'translate(' + start + ' 0)'} />;
    });
  return (
    <h2 className="bay-lettering" aria-label={CARS[id].name} key={id}>
      {paths ? (
        <svg viewBox={'0 0 ' + (width + 22) + ' 100'} aria-hidden="true" fill="currentColor">
          <g transform="translate(31 0) skewX(-17)">{shapes}</g>
        </svg>
      ) : (
        <svg viewBox="0 0 660 100" aria-hidden="true">
          <text
            fontFamily="Geist, sans-serif"
            fontWeight="910"
            fontSize="127"
            x="0"
            y="96"
            textLength={Math.min(620, Math.max(345, name.length * 108))}
            lengthAdjust="spacingAndGlyphs"
            letterSpacing="-6"
            fill="currentColor"
            transform={
              'translate(' +
              (30 + (630 - Math.min(620, Math.max(345, name.length * 108))) / 2) +
              ' 0) skewX(-15)'
            }
          >
            {name}
          </text>
        </svg>
      )}
    </h2>
  );
}
