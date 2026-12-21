import React from "react";
import { Orbit, Clapperboard, Headphones } from "lucide-react";
export function Campus() {
  return (
    <svg className="campus" viewBox="0 0 600 230" aria-hidden="true">
      <circle className="sun" cx="353" cy="137" r="101" fill="#ffcb67" />
      <g className="clouds" fill="white" opacity=".9">
        <path d="M68 115q3-13 23-13a23 23 0 0 1 44-3q27-3 30 16zM395 78q5-17 29-16a30 30 0 0 1 56 2q24-6 31 14zM190 65q4-10 17-9a15 15 0 0 1 28 1q13-2 16 8z" />
      </g>
      <path
        fill="#c9bcff"
        d="M0 230Q60 176 132 191T260 164Q410 119 490 146T610 117V230"
      />
      <path
        fill="#aa96ee"
        d="M40 230Q54 206 100 209Q148 153 197 201L425 195Q456 140 495 162Q519 125 565 140L610 120V230"
      />
      <g stroke="#483389" strokeWidth="2" strokeLinejoin="round">
        <path fill="#9776eb" d="M164 164l17-36h287l19 36z" />
        <path fill="#ffe4be" d="M170 164h309v66H170z" />
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            fill="#6351af"
            d={`M${181 + i * 18} 191v-14a4 4 0 0 1 8 0v14z m0 34v-15h8v15z`}
          />
        ))}
        <path fill="#fff0d2" d="M292 121V79h51v42" />
        <path
          fill="#7650d6"
          d="M285 80l33-40 32 40zM318 40V15q12-5 27 3l-5 6 5 6q-15-6-27-2"
        />
        <circle cx="317.5" cy="98" r="13" fill="white" />
        <path d="M318 89v10l7 3" fill="none" />
        <path fill="#9875e6" d="M238 160l79-49 82 49z" />
        <path fill="#fff3d9" d="M254 155l63-36 64 36z" />
        <circle cx="317" cy="140" r="7" fill="#ffae58" />
        <path fill="#6550ac" d="M249 161h137v67H249z" />
        <path fill="#322765" d="M302 224v-32a15 15 0 0 1 30 0v32z" />
        {[252, 274, 292, 335, 353, 371].map((x) => (
          <g key={x} fill="#fff1d3">
            <rect x={x} y="165" width="10" height="57" />
            <path d={`M${x - 3} 166h16v6h-16z m0 50h16v6h-16z`} />
          </g>
        ))}
        <path
          fill="#fff3d9"
          d="M238 160h161v7H238zM246 222h143v6H246zM236 228h161v5H236z"
        />
      </g>
      {[
        [153, 140, 1],
        [203, 172, 0.68],
        [461, 151, 0.93],
        [514, 110, 1.4],
        [557, 167, 0.8],
        [107, 182, 0.62],
      ].map(([x, y, s], i) => (
        <g transform={`translate(${x} ${y}) scale(${s})`} key={i}>
          <path
            fill={i % 2 ? "#6751bd" : "#8971ed"}
            d="M-24 40Q-20-8 0-12Q18-10 25 43Q26 66 0 68Q-26 65-24 40"
          />
          <path
            fill="none"
            stroke="#3e317b"
            strokeWidth="3"
            d="M0 100V16M0 54l14-16M0 42l-11-13"
          />
        </g>
      ))}
      <path
        fill="#48358f"
        d="M48 230q17-26 40-15q8-26 42-11q23-15 42 8q43-16 65 18M399 230q16-21 45-14q12-23 33-14q25-29 53-5q30-28 55-7l19-3v43"
      />
      <path
        stroke="#6b51ba"
        fill="none"
        strokeWidth="2"
        strokeDasharray="5 6"
        d="M3 165C130 161 195 22 140 43S118 123 230 42"
      />
      <g className="plane">
        <path
          fill="#7957ea"
          stroke="#5036a1"
          strokeWidth="2"
          strokeLinejoin="round"
          d="M210 40l62-25-25 48-11-17-11 9 1-13z"
        />
        <path fill="white" d="M226 42l42-25-33 30-9 8z" />
      </g>
      <path
        fill="none"
        stroke="#453482"
        strokeWidth="2.5"
        strokeLinecap="round"
        d="M377 30q6-2 11 6q3-8 10-9M409 46q5-1 9 5q3-6 8-6M242 96q5-2 10 4q2-7 8-7"
      />
    </svg>
  );
}
const colors = {
  code: ["#b8abff", "#9076f7", "#392779"],
  design: ["#ffc0a5", "#ff8669", "#742e45"],
  camera: ["#94e1d5", "#4ac5b6", "#123f51"],
  film: ["#ffc4e1", "#ee84be", "#702a65"],
  sound: ["#ffe19a", "#ffbd50", "#863d21"],
  planet: ["#a8d3ff", "#709af5", "#243476"],
};
export function Cover({ art }) {
  const [bg, mid, ink] = colors[art],
    Icon = { film: Clapperboard, sound: Headphones, planet: Orbit }[art];
  return (
    <svg
      className="cover"
      viewBox="0 0 380 145"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="380" height="145" fill={bg} />
      <g fill="none" stroke={mid} strokeWidth="2" opacity=".8">
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d={`M${-70 + i * 13} 150 Q${125 + i * 13} 80 ${15 + i * 13} -20M${235 + i * 13} 165 Q${254 + i * 13} 96 410 ${86 - i * 10}`}
          />
        ))}
      </g>
      <g fill={ink}>
        <path d="M91 36q12-1 13-15 2 14 13 15-12 3-13 15-2-13-13-15M263 108q10-1 11-13 2 12 12 13-11 3-12 14-2-11-11-14" />
        <circle cx="83" cy="97" r="3" />
        <circle cx="251" cy="21" r="3" />
      </g>
      <path
        fill="white"
        d="M275 55q12-2 14-16 2 14 14 16-13 3-14 16-2-13-14-16M112 116l4-10 4 10 10 4-10 4-4 10-4-10-10-4z"
      />
      <g
        stroke={ink}
        strokeWidth="3.6"
        fill="#fff8e8"
        strokeLinejoin="round"
        strokeLinecap="round"
        transform="rotate(-8 190 74)"
      >
        {art === "code" ? (
          <>
            <rect fill={ink} x="136" y="36" width="113" height="88" rx="10" />
            <rect x="131" y="28" width="113" height="88" rx="9" />
            <path fill={mid} d="M131 49V37q0-9 9-9h95q9 0 9 9v12z" />
            {[143, 153, 163].map((x) => (
              <circle key={x} cx={x} cy="39" r="1.4" />
            ))}
            <path
              fill="none"
              strokeWidth="6"
              d="M168 70l-13 12 13 11M207 70l13 12-13 11M194 63l-13 37"
            />
            <path fill="#ffce59" d="M222 92l37 16-15 4 6 13-10 4-5-14-11 10z" />
          </>
        ) : art === "camera" ? (
          <>
            <rect fill={ink} x="137" y="49" width="115" height="71" rx="10" />
            <path d="M144 41v-8h18v9h9l8-14h33l8 14h18q9 0 9 9v53q0 9-9 9h-98q-10 0-10-10V51q0-10 14-10z" />
            <path fill={mid} d="M130 61h117v36H130z" />
            <circle cx="192" cy="79" r="35" />
            <circle cx="192" cy="79" r="26" fill={ink} />
            <circle cx="192" cy="79" r="17" fill={mid} />
            <circle cx="201" cy="71" r="8" fill="white" stroke="none" />
            <path d="M223 52h12" />
          </>
        ) : art === "design" ? (
          <>
            <path fill={ink} d="M141 103l6-71 76 6-5 78z" />
            <path d="M138 99l4-76 76 7-5 78z" />
            <circle fill="#ffb337" cx="175" cy="64" r="24" />
            <path fill="#fb765d" d="M163 88l36-48 6 53z" />
            <path fill="#ffca63" d="M188 110l54-71q11-7 18 11l-55 72-26 8z" />
            <path d="M188 110l17 12-26 8zM234 50l18 12M197 116l46-60" />
            <path fill={ink} d="M179 130l5-10 6 7z" />
          </>
        ) : (
          <>
            <circle cx="190" cy="74" r="54" />
            <Icon x="153" y="37" size="74" strokeWidth="1.7" color={ink} />
          </>
        )}
      </g>
    </svg>
  );
}
