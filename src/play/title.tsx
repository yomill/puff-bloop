export function TitleArt() {
  return <svg viewBox="0 0 320 260" role="img" aria-label="">
    <defs>
      <radialGradient id="puff" cx="38%" cy="32%" r="70%"><stop offset="0" stopColor="#ffe3a0" /><stop offset=".55" stopColor="#e9a23f" /><stop offset="1" stopColor="#a65616" /></radialGradient>
      <radialGradient id="pep" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#ff8a6b" /><stop offset=".5" stopColor="#e2261b" /><stop offset="1" stopColor="#8e0d0b" /></radialGradient>
      <radialGradient id="lamp" r="60%"><stop offset="0" stopColor="#fff2c4" stopOpacity=".38" /><stop offset="1" stopColor="#fff2c4" stopOpacity="0" /></radialGradient>
    </defs>
    <circle cx="160" cy="120" r="118" fill="url(#lamp)" />
    <path d="M100 70c-8-18 10-26 2-44M160 60c-8-18 10-26 2-44M220 70c-8-18 10-26 2-44" stroke="#fff4df" strokeOpacity=".45" strokeWidth="5" fill="none" strokeLinecap="round" />
    <ellipse cx="160" cy="232" rx="128" ry="16" fill="#000" opacity=".35" />
    <ellipse cx="160" cy="206" rx="132" ry="34" fill="var(--signal)" />
    <ellipse cx="160" cy="200" rx="116" ry="25" fill="#fff4df" />
    <ellipse cx="160" cy="200" rx="104" ry="20" fill="none" stroke="#2f7f8c" strokeWidth="3" strokeDasharray="7 6" />
    {[[112, 186], [160, 190], [208, 186], [136, 158], [184, 158], [160, 128]].map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y} r="27" fill="url(#puff)" />
      <circle cx={x - 9} cy={y - 10} r="6" fill="#fff" opacity=".45" />
      <circle cx={x + 7} cy={y + 4} r="1.8" fill="#fff6dc" /><circle cx={x - 3} cy={y + 11} r="1.5" fill="#fff6dc" />
    </g>)}
    <g transform="translate(262 92) rotate(24)">
      <path d="M-18 -4c0-18 36-18 36 0 4 10 0 22-8 26-6 3-14 3-20 0-8-4-12-16-8-26z" fill="url(#pep)" />
      <path d="M0 -14c2-8 8-12 14-12" stroke="#2f8f3a" strokeWidth="6" strokeLinecap="round" fill="none" />
      <ellipse cx="-7" cy="-2" rx="5" ry="8" fill="#fff" opacity=".35" />
    </g>
  </svg>;
}
