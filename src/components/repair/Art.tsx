import type { Device } from './model'
import { memo, useState, type ReactNode } from 'react'
import { RepairMotion } from './RepairMotion'

const palettes = {
  pearl: ['#ffffff', '#f5f8fd', '#d6dfed', '#b6c6dd'],
  edge: ['#bbcbe2', '#92a9c9', '#7086a5'],
  frost: ['#e2f0ff', '#a9c7e6', '#83a8d4'],
  silver: ['#8395ad', '#f9fcff', '#a0b5d1', '#657e9b'],
  ink: ['#465b78', '#182843', '#0b172e'],
  pool: ['#445d80', '#142646', '#06112c'],
  sky: ['#8ae2fc', '#447bf6', '#1242c2'],
  blue: ['#609bff', '#286afe', '#0f43c8'],
  navy: ['#255bd2', '#0e3ba7', '#09277e'],
  orange: ['#ffe88c', '#ffad3e', '#f0731c'],
  warm: ['#ffbbb3', '#ff745b', '#df4436'],
  ice: ['#fff', '#dfeeff', '#abc5fa'],
}
export function Paint() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        {Object.entries(palettes).map(([key, colors]) => (
          <linearGradient
            key={key}
            id={key}
            x1="0"
            y1="0"
            x2={['pearl', 'silver', 'frost', 'ink', 'sky'].includes(key) ? '.72' : '.12'}
            y2="1"
          >
            {colors.map((color, i) => (
              <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="floor">
          <stop stopColor="#193c7e" stopOpacity=".36" />
          <stop offset="1" stopColor="#164293" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glass" cx=".3" cy=".18" r=".88">
          <stop stopColor="#739ad6" />
          <stop offset=".44" stopColor="#294a81" />
          <stop offset=".77" stopColor="#142e5e" />
          <stop offset="1" stopColor="#081737" />
        </radialGradient>
      </defs>
    </svg>
  )
}
const shadow = (x: number, y: number, w: number, h = 10) => (
  <ellipse cx={x} cy={y} rx={w} ry={h} fill="url(#floor)" />
)
function cabinet(
  x: number,
  y: number,
  w: number,
  h: number,
  r = 7,
  paint = 'pearl',
  side = 'edge',
  depth = 14,
) {
  return (
    <>
      <path
        d={`M${x + r} ${y} l${depth} -5h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} -${r} ${r}l-${depth} 5Z`}
        fill={`url(#${side})`}
      />
      <path
        d={`M${x + 2} ${y + 2} l${depth} -5q2 -2 ${r} -2h${w - 2 * r}q5 0 ${r} 4l-${depth} 6Z`}
        fill={paint === 'pearl' ? '#fff' : '#cfe2ff'}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        fill={`url(#${paint})`}
        stroke="#869fcd"
        strokeOpacity=".26"
        strokeWidth=".9"
      />
      <path
        d={`M${x + 2} ${y + h - 8}v-${h - 16}q0 -6 6 -6h${w - 16}`}
        fill="none"
        stroke="#fff"
        opacity=".55"
        strokeWidth="2"
      />
    </>
  )
}
const dot = (x: number, y: number, r: number, c: string) => <circle cx={x} cy={y} r={r} fill={c} />
function Drip({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="drip" d="M0 0Q-10 15 0 15Q10 15 0 0" fill="#197dec" />
    </g>
  )
}
function Washer({ issue }: { issue?: string }) {
  return (
    <g className={issue?.startsWith('Shakes') ? 'rattle' : ''}>
      {shadow(103, 146, 80, 12)}
      <path stroke="#384e73" strokeWidth="8" d="M53 141v6m77-6v6" />
      {cabinet(39, 19, 105, 125, 7)}
      <rect x="41" y="21" width="101" height="24" rx="5" fill="url(#pearl)" />
      <path d="M40 45h103M45 136h94" stroke="#99abc2" />
      <rect x="47" y="27" width="26" height="10" rx="2" fill="#becadd" />
      <path d="M48 29h24" stroke="white" strokeWidth="3" />
      {dot(90, 33, 9, 'url(#edge)')}
      {dot(90, 32, 7.3, 'url(#pearl)')}
      <path d="M90 26v4" stroke="#4371b7" strokeWidth="2" />
      <rect x="105" y="26" width="32" height="13" fill="#1d314b" rx="2" />
      <path d="M110 31v4m4-4v4m4-4v4m7-2h7" stroke="#70f2fd" strokeWidth="1.7" />
      {dot(92, 91, 42, 'url(#edge)')}
      {dot(91, 89, 41, 'url(#silver)')}
      {dot(91, 89, 38, 'url(#ink)')}
      {dot(91, 89, 33, 'url(#silver)')}
      {dot(91, 89, 31.4, 'url(#glass)')}
      <g className="washer-drum">
        <path d="M63 92q9-11 24-2t33-6q1 30-27 33T63 92" fill="#337bed" opacity=".8" />
        <path d="M65 98q16-14 33-3t23-5q-5 24-29 27-19 0-27-19" fill="url(#sky)" />
        <path d="M66 89q0-24 27-26l10 3q-27 6-29 29Z" fill="white" opacity=".26" />
        <path
          d="M74 108q21 15 38-5"
          stroke="#97d5ff"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {issue?.startsWith('Drum') && (
        <g className="stutter">
          <path
            d="M69 90a22 22 0 0 1 22-22"
            fill="none"
            stroke="#ffca67"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  )
}
function Fridge({ issue }: { issue?: string }) {
  return (
    <>
      {shadow(104, 149, 70, 10)}
      <path d="M66 142v8m63-8v8" stroke="#263f68" strokeWidth="8" />
      {cabinet(55, 11, 81, 136, 7, 'frost', 'edge', 17)}
      <rect x="55" y="11" width="81" height="46" rx="6" fill="url(#pearl)" opacity=".32" />
      <path d="M55 59h81l17-5" fill="none" stroke="#3b5a86" strokeWidth="3" />
      <path d="M56 61h79" stroke="white" />
      <path d="M67 30v19m0 21v31" stroke="#587297" strokeWidth="6" strokeLinecap="round" />
      <path d="M66 29v19m0 21v31" stroke="url(#pearl)" strokeWidth="4" strokeLinecap="round" />
      <rect x="108" y="22" width="18" height="12" rx="2.6" fill="#26436d" />
      <path d="M112 28h10" stroke="#92e9ff" strokeWidth="2" />
      {issue === 'Not cooling' && (
        <g className="pulse">
          <rect
            x="97"
            y="75"
            width="13"
            height="30"
            rx="7"
            stroke="white"
            strokeWidth="3"
            fill="#ff7549"
          />
          {dot(103, 105, 9, '#fc5d36')}
        </g>
      )}
      {issue === 'Ice buildup' && (
        <path className="pulse" d="M92 24v23m-10-17 20 11m-20 0 20-11" stroke="#fff" strokeWidth="4" />
      )}
    </>
  )
}
function Air({ issue, hero }: { issue?: string; hero?: boolean }) {
  return (
    <>
      {!hero && shadow(102, 126, 88, 8)}
      {cabinet(12, 48, 163, 56, 10, 'pearl', 'edge', 12)}
      <path d="M20 92h147l-6 12H26Z" fill="#223654" />
      <path d="M25 96h137l-4 4H28Z" fill="#5c7391" />
      <path d="M20 86h147" stroke="#becbdb" strokeWidth="1.2" />
      <path d="M85 60h16" stroke="#a5b2c5" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M147 78h9" stroke="#1980f6" strokeWidth="2.7" strokeLinecap="round" />
      {dot(161, 78, 1.5, '#19bb95')}
      {issue !== 'Leaking water' && (
        <g
          className={issue ? 'breeze' : 'ac-vent'}
          stroke={issue === 'Not cooling' ? '#fc8347' : '#4899ff'}
          strokeWidth={hero ? 2 : 3.2}
          opacity={hero ? 0.68 : 0.9}
          fill="none"
          strokeLinecap="round"
        >
          <path d="M51 111q-5 23-22 18c-10-2-4-12 1-8M75 111l-7 22m31-22v28m22-28 3 15m13-15q6 25 18 21t2-10" />
        </g>
      )}
      {issue === 'Leaking water' && (
        <>
          <Drip x={49} y={103} />
          <Drip x={128} y={109} />
        </>
      )}
    </>
  )
}
function Screen({ device, issue }: { device: Device; issue?: string }) {
  const tv = device === 'tv',
    laptop = device === 'laptop'
  return (
    <>
      {shadow(103, 137, 94, 9)}
      {tv ? (
        <path d="M43 111l-11 21m123-21 11 21" strokeWidth="6" strokeLinecap="round" stroke="#182e52" />
      ) : (
        <path d="M86 101h27v27l25 4v4H61v-4l25-4Z" fill="url(#silver)" />
      )}
      <g
        transform={
          tv ? 'translate(2 18)' : laptop ? 'translate(18 26) scale(.88)' : 'translate(6 12) scale(.82)'
        }
      >
        <rect x="9" y="8" width="175" height="99" rx="7" fill="url(#ink)" />
        <rect
          x="14"
          y="13"
          width="165"
          height="88"
          rx="3"
          fill={issue === 'No power' ? '#223555' : 'url(#sky)'}
        />
        {issue !== 'No power' && (
          <>
            <path d="M14 73Q84 106 109 58T179 24V99Q179 101 176 101H15Z" fill="#2447b8" />
            <path d="M14 89C77 92 88 33 179 66V99L176 101H14Z" fill="url(#sky)" />
            <path d="M14 100Q73 45 127 80t52-1v21Z" fill="#182d91" opacity=".69" />
            <path
              d="M14 42Q44 79 100 35T179 26"
              stroke="#b6faff"
              opacity=".55"
              fill="none"
              strokeWidth="2"
            />
          </>
        )}
        {issue === 'Distorted picture' && (
          <path
            className="glitch"
            stroke="#8cfbfb"
            strokeWidth="6"
            d="M19 44h110M78 63h93M48 70h95M101 83h48"
          />
        )}
        {issue === 'No sound' && <path d="M81 42l29 29m0-29L81 71" stroke="white" strokeWidth="6" />}
      </g>
      {laptop && (
        <>
          <path d="M26 119h154l17 17H5Z" fill="url(#pearl)" />
          <path d="M6 136h190l-5 5H11Z" fill="url(#edge)" />
          <path d="M36 122h134l8 7H26Z" fill="#384b68" />
        </>
      )}
      {device === 'desktop' && (
        <>
          <rect x="143" y="51" width="42" height="85" rx="6" fill="url(#ink)" />
          <path stroke="#65809d" strokeWidth="2" d="M151 64h26m-26 7h26" />
          {dot(164, 89, 6, '#488fff')}
        </>
      )}
    </>
  )
}
function Tools() {
  return (
    <>
      {shadow(103, 140, 92, 13)}
      <path d="M21 80l31-18 125-1-31 25Z" fill="#182d72" />
      <path d="M66 76V49q0-9 9-9h34q9 0 9 9v24" stroke="#24375e" strokeWidth="12" fill="none" />
      <g transform="rotate(-26 78 81)">
        <rect x="71" y="14" width="19" height="64" rx="9" fill="url(#orange)" />
        <path d="M77 23v44" stroke="#ffdd8f" strokeWidth="3" />
        <rect x="68" y="66" width="25" height="9" rx="4" fill="#ea7324" />
      </g>
      <g transform="rotate(24 118 78)">
        <path
          d="M108 92V47Q89 23 109 9v21l10 6 10-6V9q19 14 0 38v45"
          stroke="#7289aa"
          strokeWidth="3"
          fill="url(#silver)"
        />
      </g>
      <path d="M23 80h123v62H32q-9 0-9-10Z" fill="url(#blue)" />
      <path d="M146 80l32-18v58q0 7-7 10l-25 12Z" fill="url(#navy)" />
      <rect
        x="19"
        y="77"
        width="128"
        height="25"
        rx="5"
        fill="url(#blue)"
        stroke="#113aab"
        strokeWidth="1.5"
      />
      <path d="M146 77l35-17v23l-35 18Z" fill="#1949bb" />
      <path d="M24 81h116" stroke="#79afff" strokeWidth="3" />
      {[42, 111].map((x) => (
        <rect x={x} y="93" key={x} width="14" height="19" rx="3" fill="url(#orange)" />
      ))}
      <path d="M73 118h22" stroke="#d9ebff" strokeWidth="4" strokeLinecap="round" />
    </>
  )
}
function Small({ device, issue }: { device: Device; issue?: string }) {
  switch (device) {
    case 'microwave':
      return (
        <>
          {shadow(98, 129, 96)}
          {cabinet(13, 36, 159, 90, 9)}
          <rect x="20" y="43" width="109" height="75" rx="6" fill="url(#ink)" />
          <rect x="26" y="50" width="86" height="61" rx="3" fill="url(#glass)" />
          <path d="M71 50h21l-42 61H30Z" fill="#bfe2ff" opacity=".18" />
          <rect x="117" y="51" width="7" height="60" rx="4" fill="url(#silver)" />
          <rect x="138" y="48" width="26" height="16" rx="3" fill="#284260" />
          {dot(150, 80, 10, 'url(#silver)')}
          {dot(150, 105, 10, 'url(#silver)')}
          {issue && <ellipse className="stutter" cx="69" cy="92" rx="33" ry="5" fill="#ffa455" />}
        </>
      )
    case 'purifier':
      return (
        <>
          {shadow(100, 147, 75)}
          {cabinet(47, 17, 91, 128, 16)}
          <rect x="54" y="27" rx="13" width="77" height="48" fill="url(#sky)" />
          <path d="M56 56q12 7 29-1t44 0v6q0 12-12 12H66q-10 0-10-12Z" fill="#1b55cf" />
          <path d="M63 49q14 6 28-1t33-1" stroke="#abe5ff" strokeWidth="2" fill="none" />
          <rect x="68" y="83" width="49" height="52" rx="10" fill="url(#edge)" />
          <path d="M83 83h19v12l-5 7h-9l-5-7Z" fill="#223c66" />
          {issue?.includes('flow') ? (
            <Drip x={92} y={100} />
          ) : (
            <path className="water-stream" d="M92 102v22" stroke="#57d6ff" strokeWidth="3" />
          )}
        </>
      )
    case 'fan':
      return (
        <>
          {shadow(100, 143, 77)}
          <path d="M100 17v54" stroke="#7187a2" strokeWidth="9" />
          <path d="M76 16h48l-11 17H87Z" fill="url(#edge)" />
          <g className={issue === 'Turns slowly' ? 'turn' : issue === 'Makes noise' ? 'rattle' : 'fan-rotor'}>
            {[0, 120, 240].map((a) => (
              <path
                key={a}
                transform={`rotate(${a} 100 81)`}
                d="M103 75l76-15q13 10 6 28l-82 1Z"
                stroke="#8fa7ce"
                fill="url(#pearl)"
              />
            ))}
          </g>
          {dot(100, 81, 24, 'url(#blue)')}
          {dot(100, 81, 18, 'url(#pearl)')}
        </>
      )
    case 'heater':
      return (
        <>
          {shadow(101, 145, 61)}
          <path d="M75 115v31" stroke="#3476ec" strokeWidth="8" />
          <path d="M118 115v31" stroke="#f37558" strokeWidth="8" />
          {cabinet(54, 17, 86, 112, 26)}
          <rect x="65" y="71" width="65" height="50" fill="url(#blue)" rx="20" />
          {dot(97, 95, 15, 'url(#silver)')}
          {dot(97, 95, 11, 'url(#pearl)')}
          <path className="heat-dial" d="M97 85v7" stroke="#12234b" strokeWidth="3" />
          <path d="M79 41h35" stroke="#a6b7d4" strokeWidth="6" />
        </>
      )
    case 'phone':
      return (
        <>
          {shadow(101, 147, 58)}
          <rect x="64" y="11" width="73" height="135" rx="14" fill="url(#silver)" />
          <rect x="62" y="11" width="71" height="135" rx="14" fill="#122344" />
          <rect x="66" y="16" width="63" height="125" rx="11" fill="url(#sky)" />
          <path d="M66 98q35-59 63-32v63q0 11-11 11H77q-11 0-11-11Z" fill="url(#navy)" />
          <rect x="84" y="19" width="28" height="7" rx="4" fill="#122344" />
          <path d="M86 135h24" stroke="white" strokeWidth="3" />
          {issue === 'Cracked screen' && (
            <path d="M75 44l32 44-13 8 22 32M110 62l-8 20" stroke="white" fill="none" />
          )}
        </>
      )
    case 'electric':
      return (
        <>
          {shadow(101, 134, 72)}
          {cabinet(39, 35, 107, 96, 12)}
          {dot(92, 82, 34, 'url(#edge)')}
          {dot(93, 84, 31, 'url(#pearl)')}
          {dot(93, 70, 6, '#1b3969')}
          {dot(81, 93, 5, '#1b3969')}
          {dot(106, 93, 5, '#1b3969')}
        </>
      )
    default:
      return (
        <>
          <Tools />
          <g transform="translate(167 125) rotate(17)">
            <circle r="23" fill="url(#edge)" stroke="#91a7ca" strokeWidth="10" strokeDasharray="11 7" />
            <circle r="13" fill="#e8f2ff" stroke="#546e97" strokeWidth="6" />
          </g>
        </>
      )
  }
}
export const Product = memo(function Product({
  device,
  issue,
  className = '',
  animate = false,
  children,
}: {
  device: Device
  issue?: string
  className?: string
  animate?: boolean
  children?: ReactNode
}) {
  const leak = issue === 'Leaking water' && device !== 'ac'
  return (
    <svg aria-hidden="true" className={'product ' + (animate ? 'in-motion ' : '') + className} viewBox="0 0 200 160">
      {device === 'ac' ? (
        <Air issue={issue} />
      ) : device === 'washer' ? (
        <Washer issue={issue} />
      ) : device === 'fridge' ? (
        <Fridge issue={issue} />
      ) : ['laptop', 'tv', 'desktop'].includes(device) ? (
        <Screen device={device} issue={issue} />
      ) : (
        <Small device={device} issue={issue} />
      )}
      {leak && (
        <>
          <Drip x={40} y={95} />
          <Drip x={161} y={101} />
        </>
      )}
      {issue === 'Overheating' && (
        <path
          d="M80 36q-8-9 0-17t0-15m20 32q-8-9 0-17t0-15m20 32q-8-9 0-17t0-15"
          stroke="#f06232"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          className="heat"
        />
      )}
      {issue === 'Not charging' && (
        <g>
          <rect
            x="79"
            y="70"
            width="36"
            height="19"
            rx="4"
            fill="#1c2e58"
            stroke="#fff"
            strokeWidth="3"
          />
          <path d="M119 76v6" stroke="white" strokeWidth="4" />
          <path className="pulse" d="M86 74v11" stroke="#ff644c" strokeWidth="7" />
        </g>
      )}
      {issue &&
        [
          'No power',
          'Blades not moving',
          'Breaker trips',
          'Loose switch',
          'Loose fitting',
          'Part replacement',
          'Change filter',
          'Needs cleaning',
          'No hot water',
          'Makes noise',
          'Something else',
        ].includes(issue) && (
          <g className="pulse">
            {dot(154, 109, 20, '#ffbb4d')}
            <path stroke="#462e11" strokeLinecap="round" strokeWidth="5" d="M154 98v11m0 9v.5" />
          </g>
        )}
      {children}
      {animate && <RepairMotion device={device} />}
    </svg>
  )
})
function Star({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size / 24})`}
      d="M0-14Q1-1 13 0 1 1 0 14-1 1-13 0-1-1 0-14Z"
      fill={color}
    />
  )
}
function ScenePart({ device, transform, children }: {
  device: Device
  transform: string
  children: ReactNode
}) {
  const [run, replay] = useState(0)
  return (
    <g transform={transform} onPointerEnter={() => replay(n => n + 1)}>
      <g key={run} className={run ? 'in-motion' : undefined}>
        {children}
        {run > 0 && <RepairMotion device={device} />}
      </g>
    </g>
  )
}

export const Scene = memo(function Scene() {
  return (
    <svg className="scene" viewBox="0 0 560 320" aria-hidden="true">
      <ellipse cx="283" cy="278" rx="256" ry="29" fill="#72aaff" opacity=".14" />
      {shadow(284, 284, 250, 32)}
      <path
        d="M34 161Q-9 70 93 50M410 50q91 1 107 67t-44 94"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeDasharray="6 8"
        strokeLinecap="round"
        opacity=".9"
      />
      <ellipse cx="304" cy="259" rx="214" ry="29" fill="#8ebbf9" />
      <path d="M90 243h428v16a214 29 0 0 1-428 0Z" fill="url(#ice)" />
      <ellipse cx="304" cy="243" rx="214" ry="29" fill="#f6fbff" />
      <ScenePart device="fridge" transform="translate(235 20) scale(1.55)">
        <Fridge />
      </ScenePart>
      <ScenePart device="ac" transform="translate(30 -18) scale(1.22) rotate(-4 100 60)">
        <Air hero />
      </ScenePart>
      <ScenePart device="washer" transform="translate(120 106) scale(1.2)">
        <Washer />
      </ScenePart>
      <ScenePart device="tools" transform="translate(345 144) scale(1.09)">
        <Tools />
      </ScenePart>
      <Star x={33} y={188} size={33} color="#fff" />
      <Star x={492} y={91} size={29} color="#326dee" />
      <Star x={272} y={43} size={23} color="#fff" />
      <Star x={96} y={173} size={18} color="#3978f3" />
      <Star x={527} y={168} size={20} color="#fff" />
      {dot(81, 214, 7, 'url(#orange)')}
      {dot(492, 127, 9, 'url(#ice)')}
    </svg>
  )
})
