import { useId } from 'react';

/**
 * The drawn living room on the landing, login and dashboard pages.
 * The light and shadows lie on top of the wall colour, so they stay visible in every colour.
 */
export function RoomScene({
  wall,
  className,
}: {
  wall: string;
  className?: string;
}) {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;
  return (
    <svg
      viewBox="0 0 900 640"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id={`${id}shade`} x1="0" x2="1" y1="0" y2="0.35">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#1a0f2e" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`${id}side`} x1="0" x2="1">
          <stop offset="0" stopColor="#1a0f2e" stopOpacity="0.04" />
          <stop offset="1" stopColor="#1a0f2e" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id={`${id}low`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1a0f2e" stopOpacity="0" />
          <stop offset="1" stopColor="#1a0f2e" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`${id}floor`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c9ab8b" />
          <stop offset="1" stopColor="#e2cbb0" />
        </linearGradient>
        <linearGradient id={`${id}sofa`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f3eee9" />
          <stop offset="1" stopColor="#d5cac2" />
        </linearGradient>
        <radialGradient id={`${id}lamp`}>
          <stop offset="0" stopColor="#ffe9bd" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe9bd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}curtain`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#e9e4ee" />
          <stop offset="1" stopColor="#fbf9fd" />
        </linearGradient>
        <filter id={`${id}soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* Ceiling, walls, floor */}
      <rect width="900" height="640" fill="#f6f3f9" />
      <path d="M0 0H900L790 78H120Z" fill="#fbfafd" />
      <path d="M0 0L120 78V500L0 580Z" fill="#ece7f1" />
      <path
        d="M120 78H790V500H120Z"
        fill={wall}
        className="transition-[fill] duration-500"
      />
      <path
        d="M790 78L900 0V580L790 500Z"
        fill={wall}
        className="transition-[fill] duration-500"
      />
      <path d="M790 78L900 0V580L790 500Z" fill={url('side')} />
      <path d="M120 78H790V500H120Z" fill={url('shade')} />
      <path d="M120 330H790V500H120Z" fill={url('low')} />
      <path d="M120 500H790L900 580V640H0V580Z" fill={url('floor')} />
      <path
        d="M120 490H790V502H120ZM790 490L900 568V582L790 502ZM120 490L0 568V582L120 502Z"
        fill="#fff"
      />
      <path
        d="M260 500L150 640M420 500L380 640M580 500L620 640M720 500L830 640"
        stroke="#a98a69"
        strokeOpacity="0.35"
        strokeWidth="2"
      />

      {/* Sunlight through the window */}
      <g fill="#fff" opacity="0.2" filter={url('soft')}>
        <path d="M250 110L372 140V300L250 262Z" />
        <path d="M392 145L500 171V338L392 306Z" />
      </g>

      {/* Window and curtain */}
      <path d="M14 78L92 118V420L14 462Z" fill="#fff" />
      <path d="M20 90L86 124V412L20 448Z" fill="#dcebfa" />
      <path d="M53 107V430M20 268L86 268" stroke="#fff" strokeWidth="5" />
      <path
        d="M62 62C78 180 70 330 66 548L132 512C142 380 128 200 140 84L128 74Z"
        fill={url('curtain')}
      />
      <path
        d="M84 72C92 220 86 380 84 538M106 76C114 220 106 380 106 526"
        stroke="#cfc6da"
        strokeWidth="2"
        fill="none"
      />

      {/* Picture */}
      <rect
        x="392"
        y="146"
        width="126"
        height="162"
        rx="2"
        fill="#1a0f2e"
        opacity="0.25"
        filter={url('soft')}
      />
      <rect x="386" y="136" width="126" height="162" rx="2" fill="#4b3a33" />
      <rect x="393" y="143" width="112" height="148" fill="#fbf8f4" />
      <circle cx="462" cy="192" r="19" fill="#e8a87c" />
      <path d="M411 268V226Q430 196 449 226V268Z" fill="#b9a5d6" />
      <path d="M441 268V238Q462 212 486 238V268Z" fill="#6f5a8f" />

      {/* Lamp */}
      <circle cx="206" cy="262" r="120" fill={url('lamp')} />
      <path
        d="M206 290V506M206 380L172 520M206 380L240 520"
        stroke="#8a6547"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M176 226H236L252 292H160Z" fill="#fff3dc" />

      {/* Sofa */}
      <ellipse
        cx="480"
        cy="528"
        rx="250"
        ry="17"
        fill="#1a0f2e"
        opacity="0.24"
        filter={url('soft')}
      />
      <path d="M300 512V532M660 512V532" stroke="#7a573c" strokeWidth="9" />
      <rect
        x="282"
        y="346"
        width="396"
        height="126"
        rx="24"
        fill={url('sofa')}
      />
      <path d="M480 356V440" stroke="#c2b5ac" strokeWidth="2" />
      <rect x="292" y="428" width="188" height="50" rx="14" fill="#faf6f2" />
      <rect x="480" y="428" width="188" height="50" rx="14" fill="#f5f0eb" />
      <rect x="262" y="392" width="46" height="122" rx="20" fill="#ebe4de" />
      <rect x="652" y="392" width="46" height="122" rx="20" fill="#ddd3cb" />
      <rect x="296" y="474" width="368" height="40" rx="10" fill="#d9cec6" />
      <rect
        x="318"
        y="374"
        width="74"
        height="66"
        rx="12"
        fill="#8c7ba6"
        transform="rotate(-9 355 407)"
      />
      <rect
        x="570"
        y="374"
        width="74"
        height="66"
        rx="12"
        fill="#5b4a78"
        transform="rotate(8 607 407)"
      />

      {/* Plant */}
      <ellipse
        cx="764"
        cy="548"
        rx="54"
        ry="11"
        fill="#1a0f2e"
        opacity="0.26"
        filter={url('soft')}
      />
      <g fill="#3f7a55">
        <path d="M762 474C700 430 690 360 704 318C750 350 770 410 766 474Z" />
        <path
          d="M764 474C752 400 760 320 790 276C816 330 804 410 768 474Z"
          fill="#4f9067"
        />
        <path d="M764 474C800 420 838 392 868 388C862 440 822 474 768 480Z" />
        <path
          d="M762 478C726 452 692 446 664 456C684 490 728 496 764 484Z"
          fill="#5fa277"
        />
      </g>
      <path d="M728 470H800L790 548H738Z" fill="#f4efe9" />
      <path d="M770 470H800L790 548H774Z" fill="#d8cdc4" />

      {/* Table with flowers */}
      <ellipse
        cx="452"
        cy="606"
        rx="152"
        ry="13"
        fill="#1a0f2e"
        opacity="0.2"
        filter={url('soft')}
      />
      <path
        d="M352 566L338 616M552 566L566 616"
        stroke="#8a6547"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <ellipse cx="452" cy="560" rx="140" ry="21" fill="#a27c5b" />
      <ellipse cx="452" cy="555" rx="140" ry="21" fill="#d3b08c" />
      <path d="M430 504Q424 548 436 554H466Q478 548 472 504Z" fill="#fff" />
      <path
        d="M451 506V460M446 506L428 464M456 506L476 466"
        stroke="#5a8a62"
        strokeWidth="3"
      />
      <g fill="#a77df3">
        <circle cx="426" cy="460" r="13" />
        <circle cx="451" cy="450" r="15" fill="#8b4fea" />
        <circle cx="478" cy="462" r="13" fill="#c7adfa" />
        <circle cx="440" cy="474" r="10" fill="#e0d2fd" />
        <circle cx="464" cy="475" r="10" />
      </g>
    </svg>
  );
}
