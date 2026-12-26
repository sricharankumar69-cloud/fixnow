import type { Device } from './model'
import './appliance-motion.css'

// All overlays share the original illustration's 200 × 160 coordinate system.
function OperatingEffect({ device }: { device: Device }) {
  switch (device) {
    case 'ac':
      return <path className="fx-flow" d="M43 108q-4 18-18 25m36-25-9 36m35-36v42m21-42 5 32m19-32q7 31 29 32" />
    case 'washer':
      return <g className="fx-drum">
        <path d="M70 80a24 24 0 0 1 30-13m9 39a24 24 0 0 1-21 7" />
        <circle cx="71" cy="98" r="3" /><circle cx="108" cy="75" r="2" />
      </g>
    case 'fridge':
      return <g className="fx-frost" stroke="#fff">
        <path d="M101 77v48M80 89l42 24m0-24-42 24M94 82l7 7 7-7m-14 38 7-7 7 7M81 98l10-3-3-10m26 0-3 10 10 3m0 6-10 3 3 10m-26 0 3-10-10-3" />
      </g>
    case 'tv':
    case 'laptop':
    case 'desktop':
      return <g transform={device === 'tv' ? 'translate(16 31)' : device === 'laptop' ? 'translate(31 38) scale(.88)' : 'translate(18 23) scale(.74)'}>
        <path className="fx-scan" d="M10 7h144" />
        <path className="fx-static" d="M10 25h60m15 0h43M42 36h104M16 46h32m21 0h49M35 62h116" />
      </g>
    case 'microwave':
      return <g stroke="#ffbc62">
        <ellipse className="fx-glow" cx="68" cy="97" rx="29" ry="4" fill="url(#orange)" />
        <path className="fx-steam" d="M52 88q-7-7 0-14t0-13m16 27q-7-7 0-14t0-13m16 27q-7-7 0-14t0-13" />
      </g>
    case 'purifier':
      return <g>
        <path className="fx-flow" d="M92 103v27" strokeWidth="6" />
        <path className="fx-splash" d="M84 127l-6-7m22 7 6-7" />
      </g>
    case 'heater':
      return <path className="fx-steam" stroke="#fa7c36" d="M79 66q-7-8 0-16t0-15m17 31q-7-8 0-16t0-15m17 31q-7-8 0-16t0-15" />
    case 'electric':
      return <path className="fx-glow" d="M104 48 68 88h22l-6 29 35-42H97Z" fill="url(#orange)" stroke="#fff" />
    case 'phone':
      return <g className="fx-glow" stroke="#fff">
        <rect x="77" y="61" width="37" height="22" rx="4" />
        <path d="M119 69v6M84 68v8m8-8v8m8-8v8" />
      </g>
    case 'tools':
      return <path className="fx-glow" stroke="#ffb22f" d="M99 9v16m-9 3L79 16m30 12 11-14" />
    case 'fan':
      return <path className="fx-flow" d="M51 100q5 24 28 30m74-52q0-22-23-38" />
  }
}

export function RepairMotion({ device }: { device: Device }) {
  return (
    <g className="motion-overlay" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" fill="none" stroke="#69dbff">
      <OperatingEffect device={device} />
      <g transform="translate(134 80)">
        <g className="fx-tool">
          <path d="M-16-9a18 18 0 0 0 20 26l32 35a10 10 0 0 0 14-14L16 5A18 18 0 0 0-9-16L3-4-4 3Z"
            fill="url(#silver)" stroke="#254479" strokeWidth="3" />
          <path d="M17 18 43 45" stroke="#1554de" strokeWidth="13" />
          <path d="M20 18 41 40" stroke="#72bbff" strokeWidth="3" />
          <circle cx="44" cy="45" r="3" fill="#fff" stroke="none" />
        </g>
      </g>
      <path className="fx-sparks" stroke="#ffac24" strokeWidth="5"
        d="M111 62 98 51m30 0-1-15m22 25 12-12M52 64v22M41 75h22" />
    </g>
  )
}
