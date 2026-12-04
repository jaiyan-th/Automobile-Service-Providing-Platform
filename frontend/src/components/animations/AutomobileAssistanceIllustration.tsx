import { motion } from 'framer-motion';
import { BatteryCharging, CircleDot, ShieldCheck, Wrench } from 'lucide-react';

export function AutomobileAssistanceIllustration() {
  return (
    <div className="overflow-hidden rounded-[6px] border border-[#E3E6EC] bg-white shadow-zoho-float">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-[#E3E6EC] bg-[#F8F9FB] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#089949]" />
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C626E]">
            Live Roadside Assistance
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#E0EDFD] px-2 py-0.5 text-[11px] font-semibold text-[#056CB8]">
          <ShieldCheck className="h-3 w-3" />
          Verified Dispatch
        </span>
      </div>

      {/* Animated SVG Scene */}
      <div className="relative bg-gradient-to-b from-[#F8F9FB] to-white px-4 pt-4 pb-2">
        <svg
          viewBox="0 0 560 250"
          className="h-auto w-full"
          role="img"
          aria-label="Animated RoadConnect automobile roadside assistance illustration"
        >
          {/* Subtle Sky Clouds */}
          <motion.g
            animate={{ x: [0, 14, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            opacity="0.55"
          >
            <rect x="65" y="28" width="54" height="14" rx="7" fill="#E3E6EC" />
            <rect x="82" y="20" width="28" height="14" rx="7" fill="#E3E6EC" />
          </motion.g>
          <motion.g
            animate={{ x: [0, -12, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            opacity="0.45"
          >
            <rect x="410" y="34" width="64" height="14" rx="7" fill="#E3E6EC" />
            <rect x="428" y="25" width="32" height="14" rx="7" fill="#E3E6EC" />
          </motion.g>

          {/* Distant City / Corridor Skyline Silhouette */}
          <path
            d="M20 176 L20 140 L48 140 L48 124 L78 124 L78 152 L110 152 L110 116 L146 116 L146 176 Z"
            fill="#F3F5F9"
          />
          <path
            d="M395 176 L395 136 L425 136 L425 118 L462 118 L462 146 L496 146 L496 128 L536 128 L536 176 Z"
            fill="#F3F5F9"
          />

          {/* Road Surface */}
          <rect x="12" y="176" width="536" height="46" rx="4" fill="#1E2433" />
          <rect x="12" y="176" width="536" height="3" fill="#CBD5E1" />

          {/* Moving Dashed Lane Lines */}
          <motion.line
            x1="24"
            y1="199"
            x2="536"
            y2="199"
            stroke="#FED600"
            strokeWidth="3"
            strokeDasharray="18 14"
            animate={{ strokeDashoffset: [0, -64] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          />

          {/* Stranded Customer Car (Right) */}
          <g transform="translate(338, 120)">
            {/* Car Shadow */}
            <ellipse cx="86" cy="60" rx="74" ry="7" fill="#0B0D17" opacity="0.25" />

            {/* Car Body */}
            <path
              d="M16 32 L36 10 C40 6 46 4 54 4 L112 4 C120 4 127 8 132 14 L148 28 L166 32 C172 33 175 38 175 44 L175 54 C175 57 172 59 169 59 L12 59 C8 59 6 56 6 52 L6 40 C6 35 10 33 16 32 Z"
              fill="#FFFFFF"
              stroke="#010101"
              strokeWidth="2.5"
            />
            {/* Windows */}
            <path
              d="M42 10 L76 10 L76 28 L26 28 Z"
              fill="#E0EDFD"
              stroke="#010101"
              strokeWidth="2"
            />
            <path
              d="M84 10 L112 10 C117 10 122 13 126 18 L135 28 L84 28 Z"
              fill="#E0EDFD"
              stroke="#010101"
              strokeWidth="2"
            />

            {/* Pulsing Hazard Beacon */}
            <motion.circle
              cx="168"
              cy="39"
              r="7"
              fill="#F0483E"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.25, 0.9] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx="168" cy="39" r="3.5" fill="#FED600" />

            {/* Wheels */}
            <circle cx="42" cy="59" r="14" fill="#010101" />
            <circle cx="42" cy="59" r="6" fill="#CBD5E1" />
            <circle cx="136" cy="59" r="14" fill="#010101" />
            <circle cx="136" cy="59" r="6" fill="#CBD5E1" />
          </g>

          {/* Animated Signal Wave between Van & Car */}
          <motion.path
            d="M262 128 Q295 104 328 128"
            fill="none"
            stroke="#056CB8"
            strokeWidth="2.5"
            strokeDasharray="5 5"
            animate={{ strokeDashoffset: [20, 0] }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />

          {/* Arriving RoadConnect Service Van (Left) */}
          <motion.g
            transform="translate(46, 108)"
            animate={{ y: [0, -2.5, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Van Shadow */}
            <ellipse cx="96" cy="72" rx="84" ry="7" fill="#0B0D17" opacity="0.25" />

            {/* Speed Lines */}
            <motion.line
              x1="-22"
              y1="26"
              x2="2"
              y2="26"
              stroke="#056CB8"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={{ opacity: [0.2, 0.9, 0.2], x: [0, -6, 0] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            <motion.line
              x1="-30"
              y1="40"
              x2="-2"
              y2="40"
              stroke="#FED600"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={{ opacity: [0.3, 1, 0.3], x: [0, -8, 0] }}
              transition={{ duration: 0.9, delay: 0.2, repeat: Infinity }}
            />

            {/* Van Body */}
            <path
              d="M12 12 C12 7 16 4 22 4 L128 4 C135 4 140 7 144 13 L164 32 L182 36 C188 37 192 42 192 48 L192 64 C192 68 189 70 185 70 L18 70 C14 70 12 67 12 63 Z"
              fill="#056CB8"
              stroke="#010101"
              strokeWidth="2.5"
            />
            {/* Yellow Brand Stripe */}
            <rect x="13" y="44" width="177" height="7" fill="#FED600" />

            {/* Windshield */}
            <path
              d="M132 12 L143 12 L159 32 L132 32 Z"
              fill="#E0EDFD"
              stroke="#010101"
              strokeWidth="2"
            />

            {/* Service Emblem on Van Side */}
            <rect x="34" y="14" width="76" height="24" rx="4" fill="#FFFFFF" />
            <text
              x="72"
              y="30"
              textAnchor="middle"
              fill="#010101"
              fontSize="10.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              ROADHELP
            </text>

            {/* Flashing Roof Beacon */}
            <motion.rect
              x="76"
              y="-3"
              width="18"
              height="7"
              rx="3"
              fill="#F0483E"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.7, repeat: Infinity }}
            />

            {/* Rotating Wheels */}
            <g transform="translate(48, 70)">
              <circle r="15" fill="#010101" />
              <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              >
                <circle r="7" fill="#FFFFFF" />
                <line x1="-5" y1="0" x2="5" y2="0" stroke="#010101" strokeWidth="2" />
                <line x1="0" y1="-5" x2="0" y2="5" stroke="#010101" strokeWidth="2" />
              </motion.g>
            </g>
            <g transform="translate(152, 70)">
              <circle r="15" fill="#010101" />
              <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              >
                <circle r="7" fill="#FFFFFF" />
                <line x1="-5" y1="0" x2="5" y2="0" stroke="#010101" strokeWidth="2" />
                <line x1="0" y1="-5" x2="0" y2="5" stroke="#010101" strokeWidth="2" />
              </motion.g>
            </g>
          </motion.g>

          {/* Floating Status Pill */}
          <motion.g
            transform="translate(178, 28)"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect
              x="0"
              y="0"
              width="206"
              height="34"
              rx="5"
              fill="#FFFFFF"
              stroke="#E3E6EC"
              strokeWidth="1.5"
            />
            <circle cx="18" cy="17" r="5" fill="#089949" />
            <text
              x="31"
              y="21"
              fill="#010101"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              On-Site Mechanic Dispatched
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Bottom Capabilities Strip */}
      <div className="grid grid-cols-3 divide-x divide-[#E3E6EC] border-t border-[#E3E6EC] bg-white text-center">
        <div className="flex items-center justify-center gap-1.5 px-2 py-3 text-[11px] font-semibold text-[#010101]">
          <CircleDot className="h-3.5 w-3.5 text-[#E42527]" />
          <span>Tyre Puncture</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 px-2 py-3 text-[11px] font-semibold text-[#010101]">
          <BatteryCharging className="h-3.5 w-3.5 text-[#089949]" />
          <span>Battery Jump</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 px-2 py-3 text-[11px] font-semibold text-[#010101]">
          <Wrench className="h-3.5 w-3.5 text-[#056CB8]" />
          <span>Engine & Towing</span>
        </div>
      </div>
    </div>
  );
}
