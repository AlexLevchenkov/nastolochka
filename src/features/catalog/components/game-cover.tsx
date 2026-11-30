import { storeStatic } from "@/lib/demo/store-data";
import type { Game } from "../types";

const coverImprint = storeStatic.settings.coverImprint;

export function GameCover({ game }: { game: Game }) {
  return (
    <div
      role="img"
      aria-label={`Ілюстрована коробка гри «${game.name}»`}
      className="relative flex aspect-[.79] w-full flex-col overflow-hidden rounded-sm border border-black/10 shadow-[8px_10px_0_#00000014,15px_20px_25px_#00000015]"
      style={{ background: game.color, color: game.ink }}
    >
      <span className="pt-[9%] text-center text-xs font-bold tracking-wider">
        НАСТІЛЬНА ГРА
      </span>
      <strong className="z-10 px-2 pt-[5%] text-center font-serif text-[clamp(18px,2.5vw,34px)] leading-none">
        {game.name}
      </strong>
      <svg viewBox="0 0 240 220" className="mt-auto w-full" aria-hidden="true">
        <circle cx="169" cy="65" r="37" fill="#fff8dc" opacity=".8" />
        {game.art === "bird" ? (
          <g>
            <path d="M27 150Q85 107 106 120Q104 54 57 34Q129 42 149 118Q181 87 216 103L164 139Q142 175 104 153L34 173Z" fill="#f3eee0" />
            <path d="M106 120Q117 154 164 139L122 168Z" fill="#243e4c" />
            <path d="M39 203Q130 170 221 185" fill="none" stroke="#586a51" strokeWidth="7" />
            <path d="M80 192L60 169M170 182L189 157" stroke="#586a51" strokeWidth="4" />
            <circle cx="158" cy="120" r="3" fill="#203b4b" />
          </g>
        ) : game.art === "desert" ? (
          <g>
            <path d="M0 143L100 43L185 160Z" fill="#936e4e" />
            <path d="M100 43L112 154L185 160Z" fill="#735441" />
            <path d="M0 157Q90 109 240 166V220H0Z" fill="#edc897" />
            <path d="M0 203Q146 119 240 172V220H0Z" fill="#be8557" />
            <path d="M0 220Q154 173 240 203" fill="none" stroke="#896044" strokeWidth="3" />
          </g>
        ) : game.art === "moon" ? (
          <g>
            <circle cx="120" cy="110" r="68" fill="none" stroke="currentColor" />
            <path d="M85 166L120 62L156 166Z" fill="#f4ddad" />
            <path d="M120 62L126 166H156Z" fill="#d8b786" />
            <path d="M108 166v-40q12-23 24 0v40" fill="currentColor" />
            {[35, 65, 185, 210, 164, 72].map((x, index) => (
              <path
                key={x}
                d={`M${x} ${30 + index * 24}v12m-6-6h12`}
                stroke="#fff5de"
                strokeWidth="2"
              />
            ))}
          </g>
        ) : (
          <g>
            <path d="M0 145L65 62L128 139L175 83L240 156V220H0Z" fill="#9daa90" />
            <path d="M65 62L42 105L66 94L85 109Z" fill="#f8f4e7" />
            <path d="M0 179Q85 121 240 180V220H0Z" fill="#687e65" />
            {[15, 45, 81, 173, 206, 230].map((x, index) => (
              <g key={x} transform={`translate(${x} ${115 + (index % 3) * 14})`}>
                <path d="M0 0L-18 52H18ZM0 18L-23 70H23Z" fill={index % 2 ? "#284d43" : "#3e6250"} />
                <path d="M0 56v29" stroke="#345243" strokeWidth="4" />
              </g>
            ))}
            <path d="M95 220Q157 169 126 143Q177 170 134 220" fill="#c4d8d3" />
          </g>
        )}
      </svg>
      <div className="flex justify-between gap-1 px-[8%] py-[6%] text-xs font-bold">
        <span>{coverImprint}</span>
        <span>{game.age}</span>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[5%] border-r border-white/20 bg-white/15" />
    </div>
  );
}
