import React from 'react';

const CURB_CONFIG = {
  curb_red: { color: '#dc2626', label: 'RED CURB', stripe: '#b91c1c' },
  curb_white: { color: '#f8fafc', label: 'WHITE CURB', stripe: '#cbd5e1' },
  curb_green: { color: '#16a34a', label: 'GREEN CURB', stripe: '#15803d' },
  curb_yellow: { color: '#facc15', label: 'YELLOW CURB', stripe: '#ca8a04' },
  curb_blue: { color: '#2563eb', label: 'BLUE CURB', stripe: '#1d4ed8' },
};

function YellowDiamond({ children, fill = '#facc15', stroke = '#111827' }) {
  return (
    <g>
      <rect
        x="48"
        y="48"
        width="104"
        height="104"
        rx="10"
        transform="rotate(45 100 100)"
        fill={fill}
        stroke={stroke}
        strokeWidth="4"
      />
      <rect
        x="54"
        y="54"
        width="92"
        height="92"
        rx="6"
        transform="rotate(45 100 100)"
        fill="none"
        stroke={stroke}
        strokeWidth="3"
      />
      {children}
    </g>
  );
}

function WhiteRegulatory({ children, tall = false }) {
  if (tall) {
    return (
      <g>
        <rect x="44" y="16" width="112" height="168" rx="10" fill="#ffffff" stroke="#111827" strokeWidth="4" />
        <rect x="50" y="22" width="100" height="156" rx="6" fill="none" stroke="#111827" strokeWidth="2.5" />
        {children}
      </g>
    );
  }
  return (
    <g>
      <rect x="28" y="28" width="144" height="144" rx="12" fill="#ffffff" stroke="#111827" strokeWidth="4" />
      <rect x="34" y="34" width="132" height="132" rx="8" fill="none" stroke="#111827" strokeWidth="2.5" />
      {children}
    </g>
  );
}

function ProhibitionOverlay() {
  return (
    <g>
      <circle cx="100" cy="100" r="46" fill="none" stroke="#dc2626" strokeWidth="11" />
      <line x1="68" y1="68" x2="132" y2="132" stroke="#dc2626" strokeWidth="11" strokeLinecap="round" />
    </g>
  );
}

function CurbIllustration({ type }) {
  const cfg = CURB_CONFIG[type];
  return (
    <svg viewBox="0 0 260 150" className="road-visual-svg road-visual-wide" role="img" aria-label="Painted street curb diagram">
      {/* Sidewalk */}
      <rect x="0" y="0" width="260" height="58" fill="#e2e8f0" />
      <line x1="86" y1="0" x2="86" y2="58" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="174" y1="0" x2="174" y2="58" stroke="#cbd5e1" strokeWidth="2" />
      <text x="130" y="34" textAnchor="middle" fill="#64748b" fontSize="12" fontWeight="700" letterSpacing="2">
        SIDEWALK
      </text>
      {/* Painted Curb Face */}
      <rect x="0" y="58" width="260" height="28" fill={cfg.color} stroke="#334155" strokeWidth="1.5" />
      <rect x="0" y="79" width="260" height="7" fill={cfg.stripe} />
      {/* Asphalt Road */}
      <rect x="0" y="86" width="260" height="64" fill="#334155" />
      <line x1="16" y1="126" x2="62" y2="126" stroke="#94a3b8" strokeWidth="3" strokeDasharray="16 14" />
      <line x1="100" y1="126" x2="246" y2="126" stroke="#94a3b8" strokeWidth="3" strokeDasharray="16 14" />
      <text x="130" y="112" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="600" letterSpacing="1.5">
        ROADWAY
      </text>
    </svg>
  );
}

function LaneIllustration({ type }) {
  return (
    <svg viewBox="0 0 240 160" className="road-visual-svg road-visual-wide" role="img" aria-label="Roadway lane markings diagram">
      {/* Shoulders */}
      <rect x="0" y="0" width="240" height="160" fill="#475569" rx="10" />
      <rect x="14" y="0" width="212" height="160" fill="#1e293b" />
      {/* Edge lines */}
      <line x1="20" y1="0" x2="20" y2="160" stroke="#f8fafc" strokeWidth="3" />
      <line x1="220" y1="0" x2="220" y2="160" stroke="#f8fafc" strokeWidth="3" />

      {type === 'lane_double_yellow' && (
        <g>
          <line x1="115" y1="0" x2="115" y2="160" stroke="#facc15" strokeWidth="5" />
          <line x1="125" y1="0" x2="125" y2="160" stroke="#facc15" strokeWidth="5" />
          <path d="M68 122 L68 58 M58 70 L68 56 L78 70" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M172 38 L172 102 M162 90 L172 104 L182 90" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'lane_broken_yellow' && (
        <g>
          <line x1="120" y1="6" x2="120" y2="156" stroke="#facc15" strokeWidth="5" strokeDasharray="22 18" />
          <path d="M68 122 L68 58 M58 70 L68 56 L78 70" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M172 38 L172 102 M162 90 L172 104 L182 90" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'lane_solid_and_broken_yellow' && (
        <g>
          {/* Left side (opposing): broken yellow; Right side (your lane): solid yellow */}
          <line x1="114" y1="6" x2="114" y2="156" stroke="#facc15" strokeWidth="4.5" strokeDasharray="20 16" />
          <line x1="126" y1="0" x2="126" y2="160" stroke="#facc15" strokeWidth="4.5" />
          {/* Your car in right lane going up */}
          <rect x="158" y="90" width="32" height="52" rx="8" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <text x="174" y="76" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">YOU</text>
          <path d="M174 56 L174 30 M166 40 L174 28 L182 40" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'lane_broken_on_your_side' && (
        <g>
          {/* Left side: solid yellow; Right side (your lane): broken yellow */}
          <line x1="114" y1="0" x2="114" y2="160" stroke="#facc15" strokeWidth="4.5" />
          <line x1="126" y1="6" x2="126" y2="156" stroke="#facc15" strokeWidth="4.5" strokeDasharray="20 16" />
          <rect x="158" y="90" width="32" height="52" rx="8" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <text x="174" y="76" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">YOU</text>
          <path d="M174 56 L174 30 M166 40 L174 28 L182 40" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'lane_two_way_left_turn' && (
        <g>
          {/* Outer solid yellow, inner broken yellow on both sides */}
          <line x1="84" y1="0" x2="84" y2="160" stroke="#facc15" strokeWidth="4" />
          <line x1="93" y1="6" x2="93" y2="156" stroke="#facc15" strokeWidth="4" strokeDasharray="18 14" />
          <line x1="147" y1="6" x2="147" y2="156" stroke="#facc15" strokeWidth="4" strokeDasharray="18 14" />
          <line x1="156" y1="0" x2="156" y2="160" stroke="#facc15" strokeWidth="4" />
          {/* Curved opposing left turn arrows inside center lane */}
          <path d="M124 128 L124 102 Q124 90 109 90 M115 84 L107 90 L115 96" fill="none" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M116 32 L116 58 Q116 70 131 70 M125 64 L133 70 L125 76" fill="none" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'lane_double_double_yellow' && (
        <g>
          {/* Two sets of solid double yellow lines spaced >= 2 feet apart */}
          <line x1="95" y1="0" x2="95" y2="160" stroke="#facc15" strokeWidth="4" />
          <line x1="103" y1="0" x2="103" y2="160" stroke="#facc15" strokeWidth="4" />
          <line x1="137" y1="0" x2="137" y2="160" stroke="#facc15" strokeWidth="4" />
          <line x1="145" y1="0" x2="145" y2="160" stroke="#facc15" strokeWidth="4" />
          <text x="120" y="84" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">2+ FT</text>
        </g>
      )}

      {type === 'lane_broken_white' && (
        <g>
          <line x1="120" y1="6" x2="120" y2="156" stroke="#f8fafc" strokeWidth="5" strokeDasharray="22 18" />
          <path d="M68 122 L68 58 M58 70 L68 56 L78 70" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M172 122 L172 58 M162 70 L172 56 L182 70" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'lane_hov_diamond' && (
        <g>
          <line x1="104" y1="0" x2="104" y2="160" stroke="#f8fafc" strokeWidth="4" />
          <line x1="112" y1="0" x2="112" y2="160" stroke="#f8fafc" strokeWidth="4" />
          <polygon points="62,38 78,80 62,122 46,80" fill="none" stroke="#f8fafc" strokeWidth="5" />
          <path d="M168 122 L168 58 M158 70 L168 56 L178 70" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

function HandSignalIllustration({ type }) {
  return (
    <svg viewBox="0 0 240 160" className="road-visual-svg road-visual-wide" role="img" aria-label="Driver hand signal illustration">
      <rect x="0" y="0" width="240" height="160" rx="12" fill="#f1f5f9" />
      {/* Rear view of car on right side */}
      <rect x="116" y="64" width="102" height="68" rx="14" fill="#334155" />
      <rect x="128" y="38" width="78" height="36" rx="10" fill="#475569" />
      <rect x="136" y="44" width="62" height="24" rx="5" fill="#bae6fd" />
      {/* Wheels */}
      <rect x="124" y="124" width="20" height="16" rx="4" fill="#0f172a" />
      <rect x="190" y="124" width="20" height="16" rx="4" fill="#0f172a" />
      {/* Taillights */}
      <rect x="122" y="80" width="16" height="12" rx="3" fill="#ef4444" />
      <rect x="196" y="80" width="16" height="12" rx="3" fill="#ef4444" />
      {/* Driver left arm extending out left window */}
      {type === 'hand_left' && (
        <g stroke="#0f172a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="126" y1="68" x2="48" y2="68" />
          <circle cx="44" cy="68" r="6" fill="#0f172a" stroke="none" />
        </g>
      )}
      {type === 'hand_right' && (
        <g stroke="#0f172a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="126,68 78,68 78,24" />
          <circle cx="78" cy="20" r="6" fill="#0f172a" stroke="none" />
        </g>
      )}
      {type === 'hand_stop' && (
        <g stroke="#0f172a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="126,68 78,68 78,116" />
          <circle cx="78" cy="120" r="6" fill="#0f172a" stroke="none" />
        </g>
      )}
      <text x="167" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">
        REAR VIEW
      </text>
    </svg>
  );
}

function TrafficSignalIllustration({ type }) {
  const isFlashingRed = type === 'signal_flashing_red';
  const isFlashingYellow = type === 'signal_flashing_yellow';
  const isRedArrow = type === 'signal_red_arrow';
  const isYellowArrow = type === 'signal_yellow_arrow';
  const isGreenArrow = type === 'signal_green_arrow';

  const drawArrow = (cy, color) => (
    <path
      d={`M114 ${cy} L88 ${cy} M98 ${cy - 10} L86 ${cy} L98 ${cy + 10}`}
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );

  const drawRays = (cy, color) => (
    <g stroke={color} strokeWidth="3.5" strokeLinecap="round">
      <line x1="56" y1={cy} x2="42" y2={cy} />
      <line x1="144" y1={cy} x2="158" y2={cy} />
      <line x1="62" y1={cy - 18} x2="50" y2={cy - 26} />
      <line x1="138" y1={cy - 18} x2="150" y2={cy - 26} />
      <line x1="62" y1={cy + 18} x2="50" y2={cy + 26} />
      <line x1="138" y1={cy + 18} x2="150" y2={cy + 26} />
    </g>
  );

  return (
    <svg viewBox="0 0 200 200" className="road-visual-svg" role="img" aria-label="Traffic signal illustration">
      <rect x="64" y="14" width="72" height="172" rx="16" fill="#1e293b" stroke="#0f172a" strokeWidth="4" />
      {/* Red lamp */}
      <circle cx="100" cy="50" r="20" fill={isFlashingRed ? '#ef4444' : '#334155'} />
      {isFlashingRed && drawRays(50, '#ef4444')}
      {isRedArrow && drawArrow(50, '#ef4444')}
      {/* Yellow lamp */}
      <circle cx="100" cy="100" r="20" fill={isFlashingYellow ? '#facc15' : '#334155'} />
      {isFlashingYellow && drawRays(100, '#eab308')}
      {isYellowArrow && drawArrow(100, '#facc15')}
      {/* Green lamp */}
      <circle cx="100" cy="150" r="20" fill="#334155" />
      {isGreenArrow && drawArrow(150, '#22c55e')}
    </svg>
  );
}

export default function RoadVisual({ visual }) {
  if (!visual) return null;

  if (CURB_CONFIG[visual]) {
    return (
      <div className="road-visual-frame">
        <CurbIllustration type={visual} />
      </div>
    );
  }

  if (visual.startsWith('lane_')) {
    return (
      <div className="road-visual-frame">
        <LaneIllustration type={visual} />
      </div>
    );
  }

  if (visual.startsWith('hand_')) {
    return (
      <div className="road-visual-frame">
        <HandSignalIllustration type={visual} />
      </div>
    );
  }

  if (visual.startsWith('signal_')) {
    return (
      <div className="road-visual-frame">
        <TrafficSignalIllustration type={visual} />
      </div>
    );
  }

  return (
    <div className="road-visual-frame">
      <svg viewBox="0 0 200 200" className="road-visual-svg" role="img" aria-label="Road sign illustration">
        {visual === 'stop' && (
          <g>
            <polygon
              points="64,18 136,18 182,64 182,136 136,182 64,182 18,136 18,64"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="5"
            />
            <polygon
              points="67,24 133,24 176,67 176,133 133,176 67,176 24,133 24,67"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <text x="100" y="114" textAnchor="middle" fill="#ffffff" fontSize="44" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
              STOP
            </text>
          </g>
        )}

        {visual === 'yield' && (
          <g>
            <polygon points="20,30 180,30 100,174" fill="#dc2626" stroke="#dc2626" strokeWidth="10" strokeLinejoin="round" />
            <polygon points="44,46 156,46 100,146" fill="#ffffff" />
            <text x="100" y="82" textAnchor="middle" fill="#dc2626" fontSize="24" fontWeight="800">
              YIELD
            </text>
          </g>
        )}

        {visual === 'do_not_enter' && (
          <WhiteRegulatory>
            <circle cx="100" cy="100" r="56" fill="#dc2626" />
            <rect x="56" y="88" width="88" height="24" rx="2" fill="#ffffff" />
            <text x="100" y="78" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="800">
              DO NOT
            </text>
            <text x="100" y="132" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
              ENTER
            </text>
          </WhiteRegulatory>
        )}

        {visual === 'wrong_way' && (
          <g>
            <rect x="18" y="48" width="164" height="104" rx="10" fill="#dc2626" stroke="#ffffff" strokeWidth="4" />
            <rect x="24" y="54" width="152" height="92" rx="6" fill="none" stroke="#ffffff" strokeWidth="3" />
            <text x="100" y="96" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="800">
              WRONG
            </text>
            <text x="100" y="130" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="800">
              WAY
            </text>
          </g>
        )}

        {visual === 'no_u_turn' && (
          <WhiteRegulatory>
            <path d="M120 134 L120 84 A20 20 0 0 0 80 84 L80 124" fill="none" stroke="#111827" strokeWidth="11" strokeLinecap="round" />
            <polygon points="80,136 66,114 94,114" fill="#111827" />
            <ProhibitionOverlay />
          </WhiteRegulatory>
        )}

        {visual === 'no_left_turn' && (
          <WhiteRegulatory>
            <path d="M116 136 L116 94 Q116 80 100 80 L76 80" fill="none" stroke="#111827" strokeWidth="11" strokeLinecap="round" />
            <polygon points="62,80 84,66 84,94" fill="#111827" />
            <ProhibitionOverlay />
          </WhiteRegulatory>
        )}

        {visual === 'one_way' && (
          <g>
            <rect x="16" y="60" width="168" height="80" rx="8" fill="#111827" stroke="#111827" strokeWidth="3" />
            <polygon points="30,82 126,82 126,68 172,100 126,132 126,118 30,118" fill="#ffffff" />
            <text x="88" y="106" textAnchor="middle" fill="#111827" fontSize="19" fontWeight="800">
              ONE WAY
            </text>
          </g>
        )}

        {visual === 'keep_right' && (
          <WhiteRegulatory tall>
            {/* Median island */}
            <path d="M72 152 L72 86 A10 10 0 0 1 92 86 L92 152 Z" fill="#111827" />
            {/* Curved right arrow */}
            <path d="M122 152 L122 118 Q122 92 122 64" fill="none" stroke="#111827" strokeWidth="11" strokeLinecap="round" />
            <path d="M104 134 Q104 106 122 86" fill="none" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
            <polygon points="122,42 106,68 138,68" fill="#111827" />
          </WhiteRegulatory>
        )}

        {visual === 'railroad_advance' && (
          <g>
            <circle cx="100" cy="100" r="80" fill="#facc15" stroke="#111827" strokeWidth="5" />
            <circle cx="100" cy="100" r="72" fill="none" stroke="#111827" strokeWidth="3" />
            <line x1="48" y1="48" x2="152" y2="152" stroke="#111827" strokeWidth="12" />
            <line x1="152" y1="48" x2="48" y2="152" stroke="#111827" strokeWidth="12" />
            <text x="58" y="111" textAnchor="middle" fill="#111827" fontSize="34" fontWeight="800">R</text>
            <text x="142" y="111" textAnchor="middle" fill="#111827" fontSize="34" fontWeight="800">R</text>
          </g>
        )}

        {visual === 'railroad_crossbuck' && (
          <g>
            <rect x="94" y="110" width="12" height="76" fill="#64748b" />
            <g transform="rotate(34 100 84)">
              <rect x="26" y="70" width="148" height="28" rx="4" fill="#ffffff" stroke="#111827" strokeWidth="3.5" />
              <text x="100" y="90" textAnchor="middle" fill="#111827" fontSize="16" fontWeight="800">RAILROAD</text>
            </g>
            <g transform="rotate(-34 100 84)">
              <rect x="26" y="70" width="148" height="28" rx="4" fill="#ffffff" stroke="#111827" strokeWidth="3.5" />
              <text x="100" y="90" textAnchor="middle" fill="#111827" fontSize="16" fontWeight="800">CROSSING</text>
            </g>
          </g>
        )}

        {visual === 'school_zone' && (
          <g>
            <polygon points="100,18 176,74 154,178 46,178 24,74" fill="#bef264" stroke="#111827" strokeWidth="5" strokeLinejoin="round" />
            <polygon points="100,26 168,77 148,171 52,171 32,77" fill="none" stroke="#111827" strokeWidth="3" strokeLinejoin="round" />
            {/* Adult & child walking silhouettes */}
            <circle cx="84" cy="74" r="10" fill="#111827" />
            <path d="M84 86 L84 120 M84 96 L68 112 M84 96 L100 108 M84 120 L70 154 M84 120 L98 154" stroke="#111827" strokeWidth="8" strokeLinecap="round" />
            <circle cx="122" cy="92" r="8" fill="#111827" />
            <path d="M122 102 L122 128 M122 110 L108 116 M122 110 L136 122 M122 128 L112 154 M122 128 L134 154" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
          </g>
        )}

        {visual === 'pedestrian_crossing' && (
          <YellowDiamond>
            <circle cx="102" cy="64" r="10" fill="#111827" />
            <path d="M100 76 L96 112 M98 88 L78 104 M98 88 L118 102 M96 112 L80 144 M96 112 L116 144" stroke="#111827" strokeWidth="8.5" strokeLinecap="round" />
          </YellowDiamond>
        )}

        {visual === 'signal_ahead' && (
          <YellowDiamond>
            <rect x="84" y="54" width="32" height="92" rx="8" fill="#111827" />
            <circle cx="100" cy="72" r="10" fill="#ef4444" />
            <circle cx="100" cy="100" r="10" fill="#facc15" />
            <circle cx="100" cy="128" r="10" fill="#22c55e" />
          </YellowDiamond>
        )}

        {visual === 'stop_ahead' && (
          <YellowDiamond>
            <polygon points="88,92 112,92 126,106 126,130 112,144 88,144 74,130 74,106" fill="#dc2626" stroke="#111827" strokeWidth="2.5" />
            <path d="M100 84 L100 54" stroke="#111827" strokeWidth="8" strokeLinecap="round" />
            <polygon points="100,42 86,62 114,62" fill="#111827" />
          </YellowDiamond>
        )}

        {visual === 'merge' && (
          <YellowDiamond>
            <path d="M90 144 L90 66" stroke="#111827" strokeWidth="11" strokeLinecap="round" />
            <polygon points="90,48 74,72 106,72" fill="#111827" />
            <path d="M126 138 Q126 106 94 92" fill="none" stroke="#111827" strokeWidth="10" strokeLinecap="round" />
          </YellowDiamond>
        )}

        {visual === 'lane_ends' && (
          <YellowDiamond>
            <line x1="82" y1="54" x2="82" y2="146" stroke="#111827" strokeWidth="9" strokeLinecap="round" />
            <line x1="100" y1="58" x2="100" y2="142" stroke="#111827" strokeWidth="4" strokeDasharray="12 10" />
            <polyline points="118,54 118,88 134,114 134,146" fill="none" stroke="#111827" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          </YellowDiamond>
        )}

        {visual === 'divided_highway_begins' && (
          <YellowDiamond>
            {/* Median island at bottom; arrows split around it */}
            <path d="M88 148 L88 106 A12 12 0 0 1 112 106 L112 148 Z" fill="#111827" />
            <path d="M74 140 L74 102 Q74 88 86 78 L86 64" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="74,148 64,132 84,132" fill="#111827" />
            <path d="M126 140 L126 102 Q126 88 114 78 L114 64" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="114,50 104,68 124,68" fill="#111827" />
          </YellowDiamond>
        )}

        {visual === 'divided_highway_ends' && (
          <YellowDiamond>
            {/* Median island at top; arrows converge below */}
            <path d="M88 52 L88 94 A12 12 0 0 0 112 94 L112 52 Z" fill="#111827" />
            <path d="M74 60 L74 98 Q74 112 86 122 L86 138" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="86,150 76,132 96,132" fill="#111827" />
            <path d="M126 138 L126 102 Q126 88 118 76 L118 62" fill="none" stroke="#111827" strokeWidth="7" strokeLinecap="round" />
            <polygon points="118,50 108,68 128,68" fill="#111827" />
          </YellowDiamond>
        )}

        {visual === 'two_way_traffic' && (
          <YellowDiamond>
            <line x1="80" y1="64" x2="80" y2="132" stroke="#111827" strokeWidth="9" strokeLinecap="round" />
            <polygon points="80,148 66,124 94,124" fill="#111827" />
            <line x1="120" y1="136" x2="120" y2="68" stroke="#111827" strokeWidth="9" strokeLinecap="round" />
            <polygon points="120,52 106,76 134,76" fill="#111827" />
          </YellowDiamond>
        )}

        {visual === 'slippery_when_wet' && (
          <YellowDiamond>
            {/* Car top silhouette */}
            <rect x="78" y="64" width="44" height="22" rx="6" fill="#111827" />
            <rect x="86" y="54" width="28" height="14" rx="4" fill="#111827" />
            <rect x="81" y="84" width="8" height="10" rx="2" fill="#111827" />
            <rect x="111" y="84" width="8" height="10" rx="2" fill="#111827" />
            {/* Wavy skid marks */}
            <path d="M84 98 C72 110, 98 122, 82 142" fill="none" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
            <path d="M116 98 C104 110, 130 122, 114 142" fill="none" stroke="#111827" strokeWidth="6" strokeLinecap="round" />
          </YellowDiamond>
        )}

        {visual === 'winding_road' && (
          <YellowDiamond>
            <path d="M96 146 L96 126 Q96 116 112 110 Q124 104 112 96 L88 86 Q78 80 96 70 L108 62" fill="none" stroke="#111827" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="120,54 96,56 112,76" fill="#111827" />
          </YellowDiamond>
        )}

        {visual === 'no_passing_zone' && (
          <g>
            <polygon points="16,38 186,100 16,162" fill="#facc15" stroke="#111827" strokeWidth="5" strokeLinejoin="round" />
            <polygon points="24,48 168,100 24,152" fill="none" stroke="#111827" strokeWidth="3" strokeLinejoin="round" />
            <text x="64" y="88" textAnchor="middle" fill="#111827" fontSize="18" fontWeight="800">NO</text>
            <text x="72" y="108" textAnchor="middle" fill="#111827" fontSize="16" fontWeight="800">PASSING</text>
            <text x="64" y="128" textAnchor="middle" fill="#111827" fontSize="18" fontWeight="800">ZONE</text>
          </g>
        )}

        {visual === 'work_zone' && (
          <YellowDiamond fill="#f97316">
            <text x="100" y="88" textAnchor="middle" fill="#111827" fontSize="18" fontWeight="800">ROAD</text>
            <text x="100" y="110" textAnchor="middle" fill="#111827" fontSize="18" fontWeight="800">WORK</text>
            <text x="100" y="132" textAnchor="middle" fill="#111827" fontSize="17" fontWeight="800">AHEAD</text>
          </YellowDiamond>
        )}

        {visual === 'slow_moving_vehicle' && (
          <g>
            <polygon points="100,26 178,162 22,162" fill="#dc2626" stroke="#dc2626" strokeWidth="10" strokeLinejoin="round" />
            <polygon points="100,52 154,146 46,146" fill="#fb923c" />
          </g>
        )}
      </svg>
    </div>
  );
}
