import React from 'react';
import { FriendId } from '../game/types';

/* ============================================================================
 * 1. SCHWOZ (Faithful cartoon character from Schwoz_6fd0b05e.png)
 * Bald glossy crown, fluffy curly dark brown side tufts, wide warm grin,
 * tan utility jumpsuit with belt over navy floral-printed shirt.
 * ============================================================================ */
export type SchwozPose = 'idle' | 'happy' | 'walking' | 'raygun' | 'cash' | 'guitar';

export const SchwozCharacter: React.FC<{
  pose?: SchwozPose;
  className?: string;
}> = ({ pose = 'idle', className = 'w-full h-full' }) => {
  const isGuitar = pose === 'guitar';
  const isHappy = pose === 'happy' || pose === 'cash' || pose === 'raygun';

  return (
    <svg
      viewBox="0 0 180 210"
      className={className}
      aria-label="Schwoz"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Heavy metal wild hair flying when rocking out on guitar */}
      {isGuitar && (
        <g>
          <path
            d="M42 48 C10 24, 6 70, 26 95 C14 108, 30 120, 48 106 Z"
            fill="#3b2316"
            stroke="#1e110a"
            strokeWidth="2.5"
          />
          <path
            d="M138 48 C170 24, 174 70, 154 95 C166 108, 150 120, 132 106 Z"
            fill="#3b2316"
            stroke="#1e110a"
            strokeWidth="2.5"
          />
          <path
            d="M48 34 C38 8, 72 4, 88 22 C104 2, 142 8, 132 34"
            fill="#3b2316"
            stroke="#1e110a"
            strokeWidth="2.5"
          />
        </g>
      )}

      {/* Legs - tan jumpsuit trousers & dark boots */}
      <rect x="64" y="156" width="20" height="36" rx="7" fill="#cdbba2" stroke="#7c6b54" strokeWidth="2.5" />
      <rect x="96" y="156" width="20" height="36" rx="7" fill="#cdbba2" stroke="#7c6b54" strokeWidth="2.5" />
      <rect x="60" y="186" width="26" height="14" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
      <rect x="94" y="186" width="26" height="14" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />

      {/* Torso - tan utility jumpsuit */}
      <path
        d="M52 162 L56 104 C58 96, 70 92, 90 92 C110 92, 122 96, 124 104 L128 162 Z"
        fill="#d8c8b0"
        stroke="#7c6b54"
        strokeWidth="3"
      />
      {/* Utility belt & silver buckle */}
      <rect x="53" y="142" width="74" height="10" rx="3" fill="#bfa88c" stroke="#7c6b54" strokeWidth="2" />
      <rect x="81" y="140" width="18" height="14" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />

      {/* Open collar showing dark navy floral shirt */}
      <path d="M73 93 L90 124 L107 93 Z" fill="#172554" />
      <circle cx="84" cy="103" r="3" fill="#f472b6" />
      <circle cx="96" cy="102" r="2.8" fill="#60a5fa" />
      <circle cx="90" cy="112" r="3" fill="#facc15" />
      <circle cx="86" cy="117" r="2" fill="#fb7185" />

      {/* Jumpsuit lapels */}
      <path d="M72 93 L84 121 L65 113 Z" fill="#e6d9c6" stroke="#7c6b54" strokeWidth="2" />
      <path d="M108 93 L96 121 L115 113 Z" fill="#e6d9c6" stroke="#7c6b54" strokeWidth="2" />

      {/* Neck */}
      <rect x="79" y="81" width="22" height="15" rx="6" fill="#eab693" />

      {/* Fluffy dark-brown curly tufts on both sides */}
      {!isGuitar && (
        <>
          <path
            d="M55 42 C34 26, 25 49, 38 64 C28 73, 39 87, 55 79 Z"
            fill="#3b2316"
            stroke="#24130a"
            strokeWidth="2.5"
          />
          <path
            d="M125 42 C146 26, 155 49, 142 64 C152 73, 141 87, 125 79 Z"
            fill="#3b2316"
            stroke="#24130a"
            strokeWidth="2.5"
          />
        </>
      )}

      {/* Ears */}
      <ellipse cx="54" cy="60" rx="5.5" ry="9" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
      <ellipse cx="126" cy="60" rx="5.5" ry="9" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />

      {/* Oval bald head */}
      <path
        d="M56 52 C56 18, 124 18, 124 52 C124 78, 111 92, 90 92 C69 92, 56 78, 56 52 Z"
        fill="#f5c6a5"
        stroke="#b9835e"
        strokeWidth="2.5"
      />
      {/* Glossy bald shine */}
      <ellipse cx="83" cy="31" rx="14" ry="5.5" fill="#ffffff" opacity="0.45" />

      {/* Eyebrows */}
      <path d="M66 47 Q74 42 82 47" stroke="#2c1810" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M98 47 Q106 42 114 47" stroke="#2c1810" strokeWidth="4" strokeLinecap="round" fill="none" />

      {/* Eyes */}
      <circle cx="74" cy="56" r="4.3" fill="#1e1b18" />
      <circle cx="75.5" cy="54.5" r="1.4" fill="#ffffff" />
      <circle cx="106" cy="56" r="4.3" fill="#1e1b18" />
      <circle cx="107.5" cy="54.5" r="1.4" fill="#ffffff" />

      {/* Cheeks & nose */}
      <ellipse cx="65" cy="66" rx="5.5" ry="3.2" fill="#f87171" opacity="0.35" />
      <ellipse cx="115" cy="66" rx="5.5" ry="3.2" fill="#f87171" opacity="0.35" />
      <path d="M86 59 Q90 68 94 59" stroke="#b9835e" strokeWidth="2.6" strokeLinecap="round" fill="none" />

      {/* Mouth */}
      {isHappy || isGuitar ? (
        <>
          <path d="M72 71 Q90 92 108 71 Z" fill="#991b1b" stroke="#7c2d12" strokeWidth="2.2" />
          <path d="M75 72 Q90 78 105 72 L103 76 Q90 80 77 76 Z" fill="#ffffff" />
          <path d="M81 82 Q90 88 99 82 Z" fill="#f87171" />
        </>
      ) : (
        <path
          d="M74 73 Q90 87 106 73 Z"
          fill="#ffffff"
          stroke="#7c2d12"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      {/* Arms & Props per pose */}
      {pose === 'happy' && (
        <g>
          <path d="M56 108 Q34 86 38 62" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M124 108 Q146 86 142 62" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="38" cy="68" r="7.5" fill="#172554" />
          <circle cx="142" cy="68" r="7.5" fill="#172554" />
          <circle cx="38" cy="58" r="8" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
          <circle cx="142" cy="58" r="8" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
        </g>
      )}

      {(pose === 'idle' || pose === 'walking') && (
        <g>
          <path d="M56 108 Q42 128 52 140" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M124 108 Q138 128 128 140" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="50" cy="134" r="7" fill="#172554" />
          <circle cx="50" cy="133" r="2" fill="#f472b6" />
          <circle cx="130" cy="134" r="7" fill="#172554" />
          <circle cx="130" cy="133" r="2" fill="#60a5fa" />
          <circle cx="54" cy="142" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
          <circle cx="126" cy="142" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
        </g>
      )}

      {pose === 'raygun' && (
        <g>
          <path d="M56 108 Q40 126 50 138" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="52" cy="140" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
          {/* Aiming right with sci-fi rat-ray blaster */}
          <path d="M122 108 L150 108" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" />
          <circle cx="146" cy="108" r="7" fill="#172554" />
          <circle cx="152" cy="108" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
          <rect x="150" y="94" width="26" height="16" rx="5" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="152" y="108" width="9" height="12" rx="3" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
          <circle cx="176" cy="102" r="5" fill="#facc15" />
        </g>
      )}

      {pose === 'cash' && (
        <g>
          <path d="M56 108 Q40 120 46 130" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M124 108 Q140 120 134 130" stroke="#d8c8b0" strokeWidth="14" strokeLinecap="round" fill="none" />
          {/* Stacks of green bills */}
          <rect x="24" y="114" width="38" height="22" rx="4" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" transform="rotate(-14 43 125)" />
          <text x="38" y="130" fontSize="14" fontWeight="900" fill="#dcfce7">$</text>
          <rect x="118" y="114" width="38" height="22" rx="4" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" transform="rotate(14 137 125)" />
          <text x="132" y="130" fontSize="14" fontWeight="900" fill="#dcfce7">$</text>
          <circle cx="48" cy="130" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
          <circle cx="132" cy="130" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
        </g>
      )}

      {pose === 'guitar' && (
        <g>
          {/* Red/Black Flying-V Heavy Metal Electric Guitar */}
          <g transform="rotate(-18 92 128)">
            <path
              d="M36 122 L72 106 L80 124 L138 118 L142 126 L80 134 L74 152 L36 134 L58 128 Z"
              fill="#dc2626"
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="136" y="114" width="22" height="14" rx="3" fill="#0f172a" />
            <line x1="60" y1="126" x2="146" y2="122" stroke="#f8fafc" strokeWidth="2" />
            <circle cx="68" cy="128" r="4" fill="#facc15" />
          </g>
          <circle cx="62" cy="132" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
          <circle cx="122" cy="116" r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 2. FRANKINI (Faithful cartoon character from Frankini_e3889ac2.png)
 * Spiky bleach-blonde mohawk, theatrical villain grin, bright orange short
 * jumpsuit over black shirt, gold medallion belt, black sleeve, geometric
 * black/pink/white leggings, chunky black heeled boots.
 * ============================================================================ */
export type FrankiniPose = 'idle' | 'laughing' | 'angry' | 'kneeling' | 'bribe' | 'ears';

export const FrankiniCharacter: React.FC<{
  pose?: FrankiniPose;
  className?: string;
}> = ({ pose = 'idle', className = 'w-full h-full' }) => {
  const isKneeling = pose === 'kneeling';
  const isCrying = pose === 'kneeling' || pose === 'ears';

  return (
    <svg
      viewBox="0 0 180 225"
      className={className}
      aria-label="Frankini"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Legs with geometric patterned leggings & chunky black boots */}
      {isKneeling ? (
        <g>
          {/* Kneeling legs bent underneath */}
          <rect x="52" y="168" width="76" height="22" rx="10" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="62,172 78,186 92,172" fill="#f472b6" opacity="0.85" />
          <polygon points="94,172 110,186 122,172" fill="#e2e8f0" opacity="0.85" />
          <rect x="42" y="182" width="24" height="16" rx="5" fill="#0f172a" />
          <rect x="114" y="182" width="24" height="16" rx="5" fill="#0f172a" />
        </g>
      ) : (
        <g>
          {/* Patterned leggings */}
          <rect x="65" y="148" width="18" height="44" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="66,156 82,164 66,174" fill="#f472b6" opacity="0.85" />
          <polygon points="82,170 66,180 82,188" fill="#f8fafc" opacity="0.85" />

          <rect x="97" y="148" width="18" height="44" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="98,156 114,164 98,174" fill="#f8fafc" opacity="0.85" />
          <polygon points="114,170 98,180 114,188" fill="#f472b6" opacity="0.85" />

          {/* Chunky black boots */}
          <path d="M62 190 L84 190 L86 212 L58 212 Z" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <path d="M96 190 L118 190 L122 212 L94 212 Z" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        </g>
      )}

      {/* Bright orange short-sleeve jumpsuit & shorts */}
      <path
        d={
          isKneeling
            ? 'M56 172 L60 110 C62 100, 118 100, 120 110 L124 172 Z'
            : 'M56 156 L60 96 C62 88, 118 88, 120 96 L124 156 Z'
        }
        fill="#f97316"
        stroke="#9a3412"
        strokeWidth="3"
      />
      {/* Black undershirt V-opening */}
      <path
        d={isKneeling ? 'M80 104 L90 132 L100 104 Z' : 'M80 90 L90 118 L100 90 Z'}
        fill="#0f172a"
      />
      {/* Black & gold medallion belt */}
      <rect
        x="57"
        y={isKneeling ? 146 : 132}
        width="66"
        height="10"
        rx="3"
        fill="#0f172a"
      />
      <circle
        cx="90"
        cy={isKneeling ? 151 : 137}
        r="7.5"
        fill="#facc15"
        stroke="#a16207"
        strokeWidth="2"
      />

      {/* Head group shifted slightly lower if kneeling */}
      <g transform={isKneeling ? 'translate(0, 14)' : undefined}>
        {/* Neck */}
        <rect x="81" y="78" width="18" height="14" rx="5" fill="#e6b08a" />

        {/* Shaved darker hair sides */}
        <path d="M62 46 C59 35, 65 28, 72 32 L72 52 Z" fill="#785a3a" />
        <path d="M118 46 C121 35, 115 28, 108 32 L108 52 Z" fill="#785a3a" />

        {/* Stylish sculpted yellow pompadour (tupé amarillo) */}
        <path
          d="M65 37 C58 24, 66 8, 92 7 C114 6, 127 16, 122 29 C119 36, 112 37, 104 36 C94 35, 76 35, 65 37 Z"
          fill="#facc15"
          stroke="#a16207"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Swept pompadour wave curl & glossy highlight */}
        <path
          d="M72 25 C82 14, 104 13, 115 21"
          fill="none"
          stroke="#fef08a"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M76 31 C88 25, 104 26, 112 31"
          fill="none"
          stroke="#ca8a04"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Face */}
        <path
          d="M64 46 C64 26, 116 26, 116 46 C116 70, 106 84, 90 84 C74 84, 64 70, 64 46 Z"
          fill={pose === 'angry' ? '#fca5a5' : '#f2c19d'}
          stroke="#b47b56"
          strokeWidth="2.5"
        />

        {/* Eyebrows & Eyes */}
        {pose === 'angry' ? (
          <>
            <path d="M70 44 L85 52" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <path d="M110 44 L95 52" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <circle cx="78" cy="54" r="3.8" fill="#0f172a" />
            <circle cx="102" cy="54" r="3.8" fill="#0f172a" />
            <path d="M76 72 Q90 62 104 72 Z" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2" />
          </>
        ) : pose === 'laughing' ? (
          <>
            <path d="M70 46 Q78 40 85 46" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M95 46 Q102 40 110 46" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M73 54 Q78 49 83 54" stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M97 54 Q102 49 107 54" stroke="#0f172a" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M72 64 Q90 84 108 64 Z" fill="#991b1b" stroke="#0f172a" strokeWidth="2.2" />
            <path d="M76 65 Q90 70 104 65 L102 69 Q90 73 78 69 Z" fill="#ffffff" />
          </>
        ) : isCrying ? (
          <>
            <path d="M70 49 L85 44" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M110 49 L95 44" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            {/* Crying eyes + cartoon waterfall tears */}
            <ellipse cx="78" cy="54" rx="4.5" ry="5" fill="#0f172a" />
            <ellipse cx="102" cy="54" rx="4.5" ry="5" fill="#0f172a" />
            <path d="M74 58 Q70 72 74 86" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
            <path d="M106 58 Q110 72 106 86" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
            <path d="M77 73 Q90 64 103 73" stroke="#7f1d1d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <path d="M70 47 L85 50" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M110 47 L95 50" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="78" cy="54" r="3.8" fill="#0f172a" />
            <circle cx="102" cy="54" r="3.8" fill="#0f172a" />
            <path d="M76 68 Q90 78 104 66" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* Arms per pose */}
        {pose === 'ears' ? (
          /* Covering ears from heavy metal */
          <g>
            <path d="M60 100 Q38 80 58 58" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M120 100 Q142 80 122 58" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <circle cx="60" cy="58" r="8" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
            <circle cx="120" cy="58" r="8" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
          </g>
        ) : pose === 'kneeling' ? (
          /* Hands clasped together begging for forgiveness */
          <g>
            <path d="M60 102 Q58 124 84 122" stroke="#f97316" strokeWidth="12" strokeLinecap="round" fill="none" />
            <path d="M120 102 Q122 124 96 122" stroke="#f97316" strokeWidth="12" strokeLinecap="round" fill="none" />
            <circle cx="90" cy="120" r="10" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
          </g>
        ) : pose === 'bribe' ? (
          /* Extending big stacks of cash toward Schwoz on the left */
          <g>
            <path d="M60 102 L26 106" stroke="#f97316" strokeWidth="13" strokeLinecap="round" />
            <path d="M120 102 Q132 120 120 132" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <rect x="4" y="88" width="38" height="24" rx="4" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
            <text x="16" y="105" fontSize="15" fontWeight="900" fill="#dcfce7">$$$</text>
            <circle cx="28" cy="108" r="7.5" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
          </g>
        ) : pose === 'angry' ? (
          /* Shaking fists angrily */
          <g>
            <path d="M60 100 Q34 84 42 66" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M120 100 Q146 84 138 66" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <circle cx="42" cy="64" r="8" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
            <circle cx="138" cy="64" r="8" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
          </g>
        ) : (
          /* Classic idle / laughing villain arms (with glossy black right sleeve) */
          <g>
            <path d="M60 100 Q42 118 52 132" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M48 116 L52 132" stroke="#0f172a" strokeWidth="11" strokeLinecap="round" />
            <path d="M120 100 Q142 114 136 128" stroke="#f97316" strokeWidth="13" strokeLinecap="round" fill="none" />
            <circle cx="53" cy="134" r="7.5" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
            <circle cx="135" cy="130" r="7.5" fill="#f2c19d" stroke="#b47b56" strokeWidth="2" />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ============================================================================
 * 3. FRANKINI TRANSFORMED INTO A SEWER RAT (Sequence A)
 * Hilarious sewer rat keeping Frankini's signature blonde spiky mohawk!
 * ============================================================================ */
export const FrankiniRat: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 180 120" className={className} aria-label="Frankini convertido en rata">
    {/* Curly pink rat tail */}
    <path
      d="M42 82 Q12 80 14 58 Q16 42 30 48"
      fill="none"
      stroke="#f472b6"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Plump grey-brown sewer rat body */}
    <ellipse cx="90" cy="76" rx="48" ry="26" fill="#64748b" stroke="#1e293b" strokeWidth="3" />
    {/* Tiny orange Frankini collar */}
    <path d="M114 56 Q126 76 116 96" stroke="#f97316" strokeWidth="8" fill="none" strokeLinecap="round" />
    {/* Pointy rat snout */}
    <path d="M124 58 L166 74 L126 90 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
    {/* Pink nose & whiskers */}
    <circle cx="166" cy="74" r="5.5" fill="#f472b6" stroke="#9d174d" strokeWidth="1.5" />
    <line x1="156" y1="68" x2="174" y2="62" stroke="#1e293b" strokeWidth="1.8" />
    <line x1="156" y1="80" x2="174" y2="86" stroke="#1e293b" strokeWidth="1.8" />
    {/* Big round rat ears */}
    <circle cx="118" cy="52" r="12" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.5" />
    <circle cx="118" cy="52" r="6.5" fill="#fda4af" />
    {/* Matching tiny yellow pompadour (tupé amarillo) on Frankini Rat */}
    <path
      d="M116 45 C114 34, 126 24, 142 26 C152 28, 155 36, 146 42 C139 46, 126 46, 116 45 Z"
      fill="#facc15"
      stroke="#a16207"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M123 36 C130 31, 140 31, 146 35" fill="none" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" />
    {/* Panicked eye */}
    <circle cx="138" cy="66" r="5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <circle cx="140" cy="66" r="2.2" fill="#0f172a" />
    {/* Scurrying pink feet */}
    <ellipse cx="66" cy="102" rx="10" ry="5" fill="#fda4af" stroke="#1e293b" strokeWidth="2" />
    <ellipse cx="116" cy="102" rx="10" ry="5" fill="#fda4af" stroke="#1e293b" strokeWidth="2" />
  </svg>
);

/* ============================================================================
 * 4. THE 4 RESCUE FRIENDS (Capitán Man, Henry Danger, Charlotte, Jasper)
 * ============================================================================ */
export type FriendMood = 'trapped' | 'drowning' | 'running';

export const FriendCharacter: React.FC<{
  friendId: FriendId;
  mood?: FriendMood;
  className?: string;
}> = ({ friendId, mood = 'trapped', className = 'w-full h-full' }) => {
  switch (friendId) {
    case 'capitan-man':
      return <CapitanManSVG mood={mood} className={className} />;
    case 'henry-danger':
      return <HenryDangerSVG mood={mood} className={className} />;
    case 'charlotte':
      return <CharlotteSVG mood={mood} className={className} />;
    case 'jasper':
      return <JasperSVG mood={mood} className={className} />;
  }
};

/* --- Capitán Man (from Capita_n_Man_d18a757d.png) --- */
const CapitanManSVG: React.FC<{ mood: FriendMood; className: string }> = ({ mood, className }) => (
  <svg viewBox="0 0 160 215" className={className} aria-label="Capitán Man">
    {/* Blue superhero pants & black/red combat boots */}
    <rect x="52" y="144" width="22" height="44" rx="8" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.5" />
    <rect x="86" y="144" width="22" height="44" rx="8" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.5" />
    <path d="M52 158 L74 166" stroke="#dc2626" strokeWidth="6" />
    <path d="M86 166 L108 158" stroke="#dc2626" strokeWidth="6" />
    <rect x="48" y="184" width="26" height="20" rx="5" fill="#0f172a" />
    <rect x="54" y="186" width="12" height="14" rx="2" fill="#dc2626" />
    <rect x="86" y="184" width="26" height="20" rx="5" fill="#0f172a" />
    <rect x="92" y="186" width="12" height="14" rx="2" fill="#dc2626" />

    {/* Blue & crimson V-chest superhero torso */}
    <path d="M44 148 L48 92 C52 84, 108 84, 112 92 L116 148 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth="3" />
    <path d="M48 92 L80 120 L112 92 L106 86 L54 86 Z" fill="#dc2626" stroke="#facc15" strokeWidth="2.2" />
    {/* Swirl emblem on chest */}
    <circle cx="96" cy="100" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
    <circle cx="96" cy="100" r="2.5" fill="#dc2626" />
    {/* Black utility belt */}
    <rect x="46" y="134" width="68" height="12" rx="3" fill="#0f172a" />
    <rect x="70" y="131" width="20" height="18" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="2" />

    {/* Arms */}
    <path
      d={mood === 'trapped' ? 'M48 98 L24 80' : 'M48 98 L28 122'}
      stroke="#1d4ed8"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <path
      d={mood === 'trapped' ? 'M112 98 L136 80' : 'M112 98 L132 122'}
      stroke="#1d4ed8"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <circle cx={mood === 'trapped' ? 24 : 28} cy={mood === 'trapped' ? 80 : 122} r="8" fill="#0f172a" />
    <circle cx={mood === 'trapped' ? 136 : 132} cy={mood === 'trapped' ? 80 : 122} r="8" fill="#0f172a" />

    {/* Neck & Heroic head */}
    <rect x="70" y="74" width="20" height="14" rx="5" fill="#eab693" />
    <path d="M54 48 C54 22, 106 22, 106 48 C106 72, 96 82, 80 82 C64 82, 54 72, 54 48 Z" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2.5" />
    {/* Swept brown superhero hair */}
    <path d="M52 44 C50 16, 108 14, 108 42 C100 26, 66 26, 52 44 Z" fill="#452718" stroke="#24130a" strokeWidth="2" />
    {/* Blue & gold superhero domino mask */}
    <path d="M56 44 Q80 38 104 44 L102 58 Q88 60 80 53 Q72 60 58 58 Z" fill="#1e3a8a" stroke="#facc15" strokeWidth="2.5" />
    <ellipse cx="68" cy="51" rx="5" ry="3.5" fill="#ffffff" />
    <circle cx="68" cy="51" r="2.2" fill="#0f172a" />
    <ellipse cx="92" cy="51" rx="5" ry="3.5" fill="#ffffff" />
    <circle cx="92" cy="51" r="2.2" fill="#0f172a" />

    {/* Mouth */}
    {mood === 'drowning' ? (
      <circle cx="80" cy="69" r="6" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2" />
    ) : mood === 'running' ? (
      <path d="M66 64 Q80 78 94 64 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="2" />
    ) : (
      <path d="M68 68 Q80 62 92 68" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" fill="none" />
    )}
  </svg>
);

/* --- Henry Danger / Kid Danger (from Henry_Danger_5477ef79.png) --- */
const HenryDangerSVG: React.FC<{ mood: FriendMood; className: string }> = ({ mood, className }) => (
  <svg viewBox="0 0 160 215" className={className} aria-label="Henry Danger">
    {/* Red cargo pants & black/red boots */}
    <rect x="54" y="144" width="20" height="44" rx="7" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
    <rect x="86" y="144" width="20" height="44" rx="7" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
    <rect x="50" y="184" width="24" height="20" rx="5" fill="#0f172a" />
    <rect x="56" y="186" width="10" height="14" rx="2" fill="#dc2626" />
    <rect x="86" y="184" width="24" height="20" rx="5" fill="#0f172a" />
    <rect x="92" y="186" width="10" height="14" rx="2" fill="#dc2626" />

    {/* Silver tactical vest over blue shirt */}
    <path d="M48 148 L52 92 C56 86, 104 86, 108 92 L112 148 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
    <rect x="52" y="114" width="56" height="11" fill="#dc2626" />
    <line x1="80" y1="90" x2="80" y2="146" stroke="#dc2626" strokeWidth="3" />
    <rect x="49" y="136" width="62" height="10" rx="3" fill="#0f172a" />
    <rect x="72" y="134" width="16" height="14" rx="2" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="2" />

    {/* Blue sleeves with red cuffs & red gloves */}
    <path
      d={mood === 'trapped' ? 'M52 98 L26 82' : 'M52 98 L30 122'}
      stroke="#2563eb"
      strokeWidth="13"
      strokeLinecap="round"
    />
    <path
      d={mood === 'trapped' ? 'M108 98 L134 82' : 'M108 98 L130 122'}
      stroke="#2563eb"
      strokeWidth="13"
      strokeLinecap="round"
    />
    <circle cx={mood === 'trapped' ? 26 : 30} cy={mood === 'trapped' ? 82 : 122} r="8" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
    <circle cx={mood === 'trapped' ? 134 : 130} cy={mood === 'trapped' ? 82 : 122} r="8" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />

    {/* Neck & Head */}
    <rect x="71" y="75" width="18" height="14" rx="5" fill="#eab693" />
    <path d="M56 48 C56 24, 104 24, 104 48 C104 70, 94 82, 80 82 C66 82, 56 70, 56 48 Z" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2.5" />
    {/* Blonde styled hair */}
    <path d="M52 44 C52 14, 108 14, 108 42 C96 24, 68 24, 52 44 Z" fill="#d4a359" stroke="#8c6223" strokeWidth="2" />
    {/* Red & silver mask */}
    <path d="M58 44 Q80 40 102 44 L100 57 Q88 59 80 52 Q72 59 60 57 Z" fill="#dc2626" stroke="#e2e8f0" strokeWidth="2.5" />
    <ellipse cx="69" cy="51" rx="4.5" ry="3.2" fill="#ffffff" />
    <circle cx="69" cy="51" r="2" fill="#0f172a" />
    <ellipse cx="91" cy="51" rx="4.5" ry="3.2" fill="#ffffff" />
    <circle cx="91" cy="51" r="2" fill="#0f172a" />

    {mood === 'drowning' ? (
      <circle cx="80" cy="69" r="6" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2" />
    ) : mood === 'running' ? (
      <path d="M68 65 Q80 77 92 65 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="2" />
    ) : (
      <path d="M70 69 Q80 63 90 69" stroke="#7c2d12" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    )}
  </svg>
);

/* --- Charlotte (from Charlotte_30e9fb96.png) --- */
const CharlotteSVG: React.FC<{ mood: FriendMood; className: string }> = ({ mood, className }) => (
  <svg viewBox="0 0 160 215" className={className} aria-label="Charlotte">
    {/* Mustard yellow jumpsuit trousers & dark shoes */}
    <rect x="55" y="144" width="19" height="44" rx="7" fill="#ca8a04" stroke="#713f12" strokeWidth="2.5" />
    <rect x="86" y="144" width="19" height="44" rx="7" fill="#ca8a04" stroke="#713f12" strokeWidth="2.5" />
    <rect x="52" y="185" width="24" height="16" rx="6" fill="#1e293b" />
    <rect x="84" y="185" width="24" height="16" rx="6" fill="#1e293b" />

    {/* Mustard yellow jacket over black tee with red "CHAR" badge */}
    <path d="M48 148 L52 92 C56 86, 104 86, 108 92 L112 148 Z" fill="#eab308" stroke="#854d0e" strokeWidth="3" />
    <path d="M70 90 L80 112 L90 90 Z" fill="#0f172a" />
    {/* Backpack straps */}
    <line x1="60" y1="90" x2="58" y2="144" stroke="#1e293b" strokeWidth="6" />
    <line x1="100" y1="90" x2="102" y2="144" stroke="#1e293b" strokeWidth="6" />
    {/* Red glowing CHAR badge */}
    <rect x="82" y="108" width="24" height="10" rx="2" fill="#dc2626" stroke="#1e293b" strokeWidth="1.5" />
    <text x="84" y="116" fontSize="7" fontWeight="900" fill="#fef08a">CHAR</text>

    {/* Arms */}
    <path
      d={mood === 'trapped' ? 'M52 98 L28 84' : 'M52 98 L30 122'}
      stroke="#eab308"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d={mood === 'trapped' ? 'M108 98 L132 84' : 'M108 98 L130 122'}
      stroke="#eab308"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <circle cx={mood === 'trapped' ? 28 : 30} cy={mood === 'trapped' ? 84 : 122} r="7" fill="#6b3e26" />
    <circle cx={mood === 'trapped' ? 132 : 130} cy={mood === 'trapped' ? 84 : 122} r="7" fill="#6b3e26" />

    {/* Voluminous curly black afro hair */}
    <g fill="#111827" stroke="#030712" strokeWidth="2">
      <circle cx="80" cy="36" r="24" />
      <circle cx="54" cy="44" r="18" />
      <circle cx="106" cy="44" r="18" />
      <circle cx="48" cy="62" r="15" />
      <circle cx="112" cy="62" r="15" />
      <circle cx="64" cy="24" r="16" />
      <circle cx="96" cy="24" r="16" />
    </g>

    {/* Neck & Face */}
    <rect x="72" y="76" width="16" height="14" rx="5" fill="#5c331e" />
    <path d="M58 50 C58 30, 102 30, 102 50 C102 72, 93 83, 80 83 C67 83, 58 72, 58 50 Z" fill="#6b3e26" stroke="#3f2112" strokeWidth="2.2" />

    {/* Eyes & brows */}
    <path d="M66 48 Q71 45 76 48" stroke="#111827" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <path d="M84 48 Q89 45 94 48" stroke="#111827" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <circle cx="71" cy="55" r="3.4" fill="#ffffff" />
    <circle cx="71.5" cy="55" r="2" fill="#0f172a" />
    <circle cx="89" cy="55" r="3.4" fill="#ffffff" />
    <circle cx="89.5" cy="55" r="2" fill="#0f172a" />

    {mood === 'drowning' ? (
      <circle cx="80" cy="70" r="5.5" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2" />
    ) : mood === 'running' ? (
      <path d="M69 66 Q80 78 91 66 Z" fill="#ffffff" stroke="#3f2112" strokeWidth="2" />
    ) : (
      <path d="M71 70 Q80 65 89 70" stroke="#f5d0c5" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    )}
  </svg>
);

/* --- Jasper (from Jasper_cb758253.jpeg) --- */
const JasperSVG: React.FC<{ mood: FriendMood; className: string }> = ({ mood, className }) => (
  <svg viewBox="0 0 160 215" className={className} aria-label="Jasper">
    {/* Classic blue jeans & maroon sneakers */}
    <rect x="54" y="144" width="21" height="44" rx="7" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.5" />
    <rect x="85" y="144" width="21" height="44" rx="7" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.5" />
    <rect x="50" y="185" width="26" height="15" rx="6" fill="#881337" stroke="#0f172a" strokeWidth="2" />
    <rect x="84" y="185" width="26" height="15" rx="6" fill="#881337" stroke="#0f172a" strokeWidth="2" />

    {/* Red & grey horizontal striped hoodie */}
    <path d="M48 148 L52 92 C56 86, 104 86, 108 92 L112 148 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
    <line x1="51" y1="102" x2="109" y2="102" stroke="#cbd5e1" strokeWidth="5" />
    <line x1="50" y1="114" x2="110" y2="114" stroke="#cbd5e1" strokeWidth="5" />
    <line x1="49" y1="126" x2="111" y2="126" stroke="#cbd5e1" strokeWidth="5" />
    <line x1="49" y1="138" x2="111" y2="138" stroke="#cbd5e1" strokeWidth="5" />
    {/* Hoodie drawstrings */}
    <line x1="74" y1="90" x2="74" y2="116" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="86" y1="90" x2="86" y2="116" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />

    {/* Arms */}
    <path
      d={mood === 'trapped' ? 'M52 98 L26 84' : 'M52 98 L30 122'}
      stroke="#ef4444"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d={mood === 'trapped' ? 'M108 98 L134 84' : 'M108 98 L130 122'}
      stroke="#ef4444"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <circle cx={mood === 'trapped' ? 26 : 30} cy={mood === 'trapped' ? 84 : 122} r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />
    <circle cx={mood === 'trapped' ? 134 : 130} cy={mood === 'trapped' ? 84 : 122} r="7.5" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2" />

    {/* Neck & Head */}
    <rect x="71" y="76" width="18" height="14" rx="5" fill="#eab693" />
    {/* Curly light-brown hair */}
    <g fill="#7c4f2b" stroke="#4a2c14" strokeWidth="2">
      <circle cx="64" cy="30" r="11" />
      <circle cx="80" cy="24" r="12" />
      <circle cx="96" cy="30" r="11" />
      <circle cx="56" cy="42" r="9" />
      <circle cx="104" cy="42" r="9" />
    </g>
    <path d="M57 50 C57 28, 103 28, 103 50 C103 72, 94 83, 80 83 C66 83, 57 72, 57 50 Z" fill="#f5c6a5" stroke="#b9835e" strokeWidth="2.5" />

    {/* Eyes & goofy smile */}
    <circle cx="70" cy="54" r="3.4" fill="#1e293b" />
    <circle cx="90" cy="54" r="3.4" fill="#1e293b" />
    <path d="M64 46 Q70 43 76 46" stroke="#5c3a1e" strokeWidth="2.8" fill="none" strokeLinecap="round" />
    <path d="M84 46 Q90 43 96 46" stroke="#5c3a1e" strokeWidth="2.8" fill="none" strokeLinecap="round" />

    {mood === 'drowning' ? (
      <circle cx="80" cy="69" r="6" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2" />
    ) : mood === 'running' ? (
      <path d="M68 65 Q80 78 92 65 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="2" />
    ) : (
      <path d="M70 70 Q80 63 90 70" stroke="#7c2d12" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    )}
  </svg>
);
