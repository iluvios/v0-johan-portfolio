// A four-sided print block. Each face uses the same paper, ink and spot colors
// as the portrait. All meaning is in the adjacent list, never in the rotation.
import { Asterisk } from "./print";

function Eye() {
  return (
    <svg viewBox="0 0 200 200" fill="none">
      <g stroke="var(--ink)" strokeWidth="3">
        <path d="M14 100Q96 3 186 100Q100 197 14 100Z" fill="var(--cobalt)" />
        <path d="M14 100Q101 19 186 100Q98 181 14 100Z" fill="var(--paper)" />
        <circle cx="100" cy="100" r="40" fill="var(--poppy)" />
        <circle cx="100" cy="100" r="22" fill="var(--ink)" />
        <path d="M100 36V13M67 43 57 23M39 61 24 44M133 43 143 23M161 61 176 44M100 164v23M67 157l-10 20M39 139l-15 17M133 157l10 20M161 139l15 17" />
      </g>
      {Array.from({ length: 32 }, (_, i) => (
        <path key={i} d="M100 65v10" stroke="var(--ink)" strokeWidth="1.5" transform={`rotate(${i * 11.25} 100 100)`} />
      ))}
      <circle cx="112" cy="86" r="9" fill="var(--paper)" />
    </svg>
  );
}

function Connections() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="var(--paper)" strokeWidth="3">
      <path d="M100 99v49M95 115H35v33M105 115h60v33" />
      <path fill="var(--paper)" stroke="var(--ink)" d="M37 28h126v73H37Z" />
      <path d="M37 46h126M44 37h5m4 0h5m4 0h5" stroke="var(--ink)" />
      <path d="M54 62h23m-23 9h55m-55 9h42" stroke="var(--cobalt)" />
      <path d="m116 62 37 20-17 5-6 17Z" fill="var(--poppy)" stroke="var(--ink)" />
      <circle cx="35" cy="160" r="14" fill="var(--cobalt)" />
      <rect x="86" y="146" width="28" height="28" fill="var(--poppy)" stroke="var(--ink)" />
      <path d="M165 143l17 31h-34Z" fill="var(--paper)" />
    </svg>
  );
}

function Campaign() {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
      <path d="m54 108 13 64h23l-14-64Z" fill="var(--paper)" />
      <path d="M62 80Q99 76 139 34v124Q98 118 62 120Z" fill="var(--paper)" />
      <path d="m74 106 51 13v12q-25-15-51-17Z" fill="var(--cobalt)" stroke="none" />
      <path d="M35 90H21v20h14ZM137 28h10v136h-10Z" fill="var(--ink)" />
      <path d="M33 78h37v44H33Z" fill="var(--cobalt)" />
      <path d="M44 81v38M56 81v38" stroke="var(--paper)" strokeWidth="2" />
      <path d="m159 69 22-12m-21 40h31m-32 28 22 12" strokeWidth="5" />
    </svg>
  );
}

function Test() {
  return (
    <svg viewBox="0 0 200 200" fill="none">
      <path d="M101 16v22M53 58V38h94v20M53 140v21h94v-21m-46 21v22" stroke="var(--paper)" strokeWidth="3" />
      <circle cx="53" cy="99" r="40" fill="var(--paper)" />
      <circle cx="147" cy="99" r="40" fill="var(--poppy)" />
      <g fill="var(--ink)" fontFamily="var(--headline)" fontWeight="800" fontSize="48" textAnchor="middle">
        <text x="53" y="116">A</text>
        <text x="147" y="116">B</text>
      </g>
    </svg>
  );
}

export function PressBlock() {
  return (
    <div className="asj-model" aria-hidden="true">
      <div className="asj-model-base" />
      <div className="asj-model-tilt">
        <div className="asj-block">
          <div className="asj-face asj-eye"><Eye /></div>
          <div className="asj-face asj-connections"><Connections /></div>
          <div className="asj-face asj-campaign"><Campaign /></div>
          <div className="asj-face asj-test"><Test /></div>
          <div className="asj-face asj-top"><Asterisk size={160} /></div>
          <div className="asj-face asj-bottom" />
        </div>
      </div>
    </div>
  );
}
