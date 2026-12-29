import { useState } from 'react';

const FINDINGS = [
  { id: 1, title: 'Image has no alt text', fix: 'Describe the photo so screen readers can announce it.' },
  { id: 2, title: 'Email field has no label', fix: 'A placeholder disappears once you type. Add a real label.' },
  { id: 3, title: 'Search button has no name', fix: 'An icon alone says nothing to a screen reader.' },
];

function Marked({ id, active, onHover, className = '', children }) {
  return (
    <div
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      className={`relative outline-2 outline-[#E4532F] transition-opacity duration-200 ${active && active !== id ? 'opacity-35' : ''} ${className}`}
    >
      {children}
      <span className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-[#E4532F] text-white text-[13px] font-bold grid place-items-center">
        {id}
      </span>
    </div>
  );
}

function Landscape() {
  return (
    <svg viewBox="0 0 480 300" className="block w-full h-full" preserveAspectRatio="xMidYMax slice">
      <rect width="480" height="300" fill="#D3E4E6" />
      <circle cx="352" cy="82" r="30" fill="#F6E7C1" />
      <path d="M0 178 92 92l58 50 74-84 96 104 62-52 98 84v130H0z" fill="#8FB0B4" />
      <path d="M0 214 70 160l76 48 88-62 92 66 80-46 74 50v90H0z" fill="#4F7A7C" />
      <path d="M0 232h480v68H0z" fill="#2F5559" />
      <path d="M40 252h120M210 262h170M90 278h150M330 282h110" stroke="#5E8A8C" strokeWidth="2" />
      <path d="M150 232v-38l34-26 34 26v38z" fill="#A6402B" />
      <path d="M144 197l40-31 40 31" fill="none" stroke="#2A211C" strokeWidth="6" />
      <path d="M176 232v-24h16v24z" fill="#F6E7C1" />
    </svg>
  );
}

// A made-up website with its problems marked. Hovering a finding points it out on the page.
export default function ExampleScan() {
  const [active, setActive] = useState(null);
  const marked = { active, onHover: setActive };

  return (
    <figure className="mt-14 sm:mt-20 rounded-xl bg-panel text-white p-5 sm:p-10 lg:p-12 grid lg:grid-cols-[minmax(0,1fr)_17rem] gap-10 lg:gap-14">
      <div aria-hidden="true" className="self-start rounded-lg bg-white text-[#1C2B2B] shadow-2xl shadow-black/25 select-none">
        <div className="flex items-center justify-between px-5 sm:px-8 py-5">
          <span className="text-lg font-bold tracking-tight">Nordby</span>
          <div className="flex items-center gap-6 text-sm">
            <span className="hidden sm:inline">Cabins</span>
            <span className="hidden sm:inline">Prices</span>
            <span className="hidden sm:inline">Contact</span>
            <Marked id={3} {...marked} className="p-2 rounded-md">
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="9" cy="9" r="5.500" />
                <path d="m13.500 13.500 4 4" />
              </svg>
            </Marked>
          </div>
        </div>

        <div className="px-5 sm:px-8 pb-6 sm:pb-8 grid sm:grid-cols-2 gap-7 sm:gap-8 items-center">
          <div>
            <p className="text-3xl sm:text-[2.1rem] font-bold tracking-tight leading-[1.08]">Quiet cabins by the fjord</p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A5C5C]">Nine wooden cabins, one long lake, and no television.</p>
            <div className="mt-6 flex gap-2 text-sm">
              <Marked id={2} {...marked} className="flex-1 min-w-0 rounded border border-[#B9C6C6] px-3 py-2.5 text-[#6E7F7F]">
                Your email
              </Marked>
              <span className="rounded bg-[#1C2B2B] text-white px-4 py-2.5 font-semibold">Book</span>
            </div>
          </div>
          <Marked id={1} {...marked} className="rounded h-52 sm:h-64">
            <div className="h-full rounded overflow-hidden">
              <Landscape />
            </div>
          </Marked>
        </div>
      </div>

      <figcaption className="self-center">
        <p className="text-white/75">What an audit of a sample page finds</p>
        <ol className="mt-5 space-y-5">
          {FINDINGS.map(({ id, title, fix }) => (
            <li
              key={id}
              onMouseEnter={() => setActive(id)}
              onMouseLeave={() => setActive(null)}
              className={`flex gap-3 transition-opacity duration-200 ${active && active !== id ? 'opacity-50' : ''}`}
            >
              <span className="shrink-0 w-6 h-6 rounded-full bg-white text-[#0E4632] text-[13px] font-bold grid place-items-center">{id}</span>
              <span>
                <span className="block font-semibold leading-6">{title}</span>
                <span className="block mt-1 text-[15px] leading-snug text-white/75">{fix}</span>
              </span>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
