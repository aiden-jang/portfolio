import { CARS } from '../config';

// A shared cap height and forward rake keep the short badges optically aligned.
const glyphs: Record<string, [number, string]> = {
  F: [122, 'M0 0H122L120 18Q119 24 112 24H31V40H111L109 57Q108 64 101 64H31V100H0Z'],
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
  ' ': [18, ''],
};
const displayNames = [
  'F40',
  '300 SL',
  'SUPRA',
  '911 RWB',
  'M3',
  '280Z',
  'R8',
  '911 TURBO',
  '917K',
  'M4 ADRO',
  'MX-5',
  'GR SUPRA',
  '911 GT3',
  'AVENTADOR',
  '296 GT3',
  'RB16B',
  'F1-75',
  'GT-R',
  'GT3 RS',
  'COUNTACH',
  'C8.R',
  'M1 TURBO',
];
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
