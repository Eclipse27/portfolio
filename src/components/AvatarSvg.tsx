/* Hand-drawn vector avatar: curly hair, warm skin, winter puffer + knit scarf, earbud. */
type Props = { className?: string; blink?: boolean; look?: { x: number; y: number } };


export default function AvatarSvg({ className, blink, look = { x: 0, y: 0 } }: Props) {
  const iris = { transform: `translate(${look.x}px, ${look.y}px)`, transition: 'transform 120ms linear' };
  return (
    <svg className={className} viewBox="0 0 400 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrated avatar">
      <defs>
        <linearGradient id="av-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C68B62" />
          <stop offset="1" stopColor="#A96F49" />
        </linearGradient>
        <linearGradient id="av-jacket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B4C78" />
          <stop offset="1" stopColor="#16294A" />
        </linearGradient>
        <linearGradient id="av-scarf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F0A35E" />
          <stop offset="1" stopColor="#D9733A" />
        </linearGradient>
        <radialGradient id="av-hair" cx="0.45" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#3A2A22" />
          <stop offset="1" stopColor="#17100C" />
        </radialGradient>
        <clipPath id="av-face-clip">
          <path d="M118 200 C118 150 150 128 200 128 C250 128 282 150 282 200 L282 248 C282 300 246 338 200 338 C154 338 118 300 118 248 Z" />
        </clipPath>
      </defs>

      {/* ---------- Jacket ---------- */}
      <path d="M40 480 C44 420 78 384 140 368 L200 392 L260 368 C322 384 356 420 360 480 Z" fill="url(#av-jacket)" />
      {/* quilting */}
      <g stroke="#0F1F3A" strokeWidth="3" fill="none" opacity="0.55" strokeLinecap="round">
        <path d="M62 438 C100 430 120 432 150 440" />
        <path d="M250 440 C280 432 300 430 338 438" />
        <path d="M50 470 C90 462 120 464 160 472" />
        <path d="M240 472 C280 464 310 462 350 470" />
      </g>
      <g stroke="#5D86B8" strokeWidth="2" fill="none" opacity="0.45" strokeLinecap="round">
        <path d="M70 430 C100 422 118 424 140 430" />
        <path d="M262 430 C284 424 302 422 330 430" />
      </g>
      {/* zipper */}
      <path d="M200 400 L200 480" stroke="#0E1B33" strokeWidth="4" />
      <rect x="194" y="420" width="12" height="20" rx="3" fill="#C9D8E8" />

      {/* ---------- Neck ---------- */}
      <path d="M168 300 L168 372 C180 386 220 386 232 372 L232 300 Z" fill="#A46A45" />
      <path d="M168 318 C186 336 214 336 232 318 L232 300 L168 300 Z" fill="#8E5A3A" opacity="0.6" />

      {/* ---------- Scarf ---------- */}
      <path d="M128 362 C150 344 250 344 272 362 C284 372 282 392 268 398 C240 410 160 410 132 398 C118 392 116 372 128 362 Z" fill="url(#av-scarf)" />
      <g stroke="#B85A2A" strokeWidth="3" opacity="0.55" strokeLinecap="round">
        {[146, 162, 178, 194, 210, 226, 242, 258].map((x) => (
          <path key={x} d={`M${x} 356 L${x - 2} 402`} />
        ))}
      </g>
      {/* hanging end */}
      <path d="M222 392 C226 420 224 446 230 476 L268 470 C260 444 258 418 262 392 Z" fill="#E68A49" />
      <g stroke="#B85A2A" strokeWidth="3" opacity="0.5">
        <path d="M228 412 L262 410" /><path d="M229 432 L262 430" /><path d="M230 452 L264 450" />
      </g>
      <g stroke="#F6C08A" strokeWidth="4" strokeLinecap="round">
        <path d="M234 476 L232 480" /><path d="M244 475 L243 480" /><path d="M254 474 L254 480" /><path d="M263 472 L264 480" />
      </g>

      {/* ---------- Ears ---------- */}
      <ellipse cx="118" cy="236" rx="16" ry="24" fill="#B47851" />
      <ellipse cx="282" cy="236" rx="16" ry="24" fill="#B47851" />
      <path d="M114 226 C108 234 110 246 118 250" stroke="#8B5636" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M286 226 C292 234 290 246 282 250" stroke="#8B5636" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* earbud (left ear, viewer's left) */}
      <rect x="104" y="232" width="13" height="30" rx="6.5" fill="#141414" />
      <rect x="106" y="236" width="4" height="10" rx="2" fill="#3C3C3C" />

      {/* ---------- Face ---------- */}
      <path d="M118 200 C118 150 150 128 200 128 C250 128 282 150 282 200 L282 248 C282 300 246 338 200 338 C154 338 118 300 118 248 Z" fill="url(#av-skin)" />
      <g clipPath="url(#av-face-clip)">
        {/* side shading */}
        <path d="M118 180 C130 250 150 310 200 338 L118 338 Z" fill="#8E5A3A" opacity="0.22" />
        <path d="M282 180 C270 250 250 310 200 338 L282 338 Z" fill="#8E5A3A" opacity="0.14" />
        {/* stubble / jaw shadow */}
        <path d="M150 292 C170 330 230 330 250 292 C246 318 228 336 200 336 C172 336 154 318 150 292 Z" fill="#5B3A28" opacity="0.18" />
        {/* hair shadow on forehead */}
        <ellipse cx="200" cy="168" rx="92" ry="20" fill="#6E4630" opacity="0.35" />
      </g>

      {/* cheeks */}
      <ellipse cx="152" cy="268" rx="16" ry="9" fill="#D9776A" opacity="0.22" />
      <ellipse cx="248" cy="268" rx="16" ry="9" fill="#D9776A" opacity="0.22" />

      {/* eyebrows */}
      <path d="M140 206 C152 194 174 192 188 200 L186 208 C172 202 156 204 142 212 Z" fill="#1E140F" />
      <path d="M260 206 C248 194 226 192 212 200 L214 208 C228 202 244 204 258 212 Z" fill="#1E140F" />

      {/* eyes */}
      <g className={blink ? 'av-eyes blink' : 'av-eyes'}>
        <path d="M146 234 C154 222 178 220 188 232 C178 242 156 244 146 234 Z" fill="#FBF3EC" />
        <path d="M212 232 C222 220 246 222 254 234 C244 244 222 242 212 232 Z" fill="#FBF3EC" />
        <clipPath id="av-eye-l"><path d="M146 234 C154 222 178 220 188 232 C178 242 156 244 146 234 Z" /></clipPath>
        <clipPath id="av-eye-r"><path d="M212 232 C222 220 246 222 254 234 C244 244 222 242 212 232 Z" /></clipPath>
        <g clipPath="url(#av-eye-l)"><g style={iris}>
          <circle cx="168" cy="232" r="8.5" fill="#3B2216" />
          <circle cx="168" cy="232" r="4.5" fill="#120A06" />
          <circle cx="171" cy="229" r="2.4" fill="#FFFFFF" />
        </g></g>
        <g clipPath="url(#av-eye-r)"><g style={iris}>
          <circle cx="232" cy="232" r="8.5" fill="#3B2216" />
          <circle cx="232" cy="232" r="4.5" fill="#120A06" />
          <circle cx="235" cy="229" r="2.4" fill="#FFFFFF" />
        </g></g>
        <path d="M144 234 C154 220 180 218 190 232" stroke="#24160F" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <path d="M210 232 C220 218 246 220 256 234" stroke="#24160F" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        {/* lower lids (soft smile-eyes) */}
        <path d="M150 240 C160 246 176 246 186 238" stroke="#8B5636" strokeWidth="2" fill="none" opacity="0.7" strokeLinecap="round" />
        <path d="M214 238 C224 246 240 246 250 240" stroke="#8B5636" strokeWidth="2" fill="none" opacity="0.7" strokeLinecap="round" />
      </g>

      {/* nose */}
      <path d="M198 236 C196 254 192 268 188 276 C194 282 206 282 212 276" stroke="#7E4D30" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M190 276 C186 270 184 278 190 280" fill="#6B3F27" opacity="0.6" />
      <ellipse cx="206" cy="262" rx="5" ry="10" fill="#D9A07A" opacity="0.35" />

      {/* moustache */}
      <path d="M176 292 C186 286 196 288 200 290 C204 288 214 286 224 292 C214 292 206 294 200 294 C194 294 186 292 176 292 Z" fill="#2A1A12" opacity="0.55" />
      {/* mouth: gentle closed smile */}
      <path d="M176 302 C186 310 214 312 226 300 C216 316 186 316 176 302 Z" fill="#9C5448" />
      <path d="M176 302 C188 306 212 306 226 300" stroke="#5B2C22" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M226 300 C229 298 230 296 230 294" stroke="#5B2C22" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="200" cy="320" rx="12" ry="3" fill="#7E4D30" opacity="0.25" />

      {/* ---------- Hair ---------- */}
      {/* short faded sides */}
      <path d="M118 222 C110 190 114 162 132 146 L150 190 C140 196 130 206 124 226 Z" fill="#241812" />
      <path d="M282 222 C290 190 286 162 268 146 L250 190 C260 196 270 206 276 226 Z" fill="#241812" />
            {/* main wavy-curly mass: one organic silhouette with scalloped edge */}
      <path
        fill="url(#av-hair)"
        d="M112 176
           C100 160 108 140 122 136 C114 116 130 98 148 102
           C148 80 172 70 188 80 C196 62 222 60 232 76
           C248 64 272 74 270 94 C290 92 304 112 294 128
           C310 138 306 162 292 168 C300 182 290 196 278 190
           C276 200 264 204 256 196 C250 206 236 206 230 196
           C224 206 208 206 204 194 C196 206 180 204 176 192
           C168 202 152 200 150 190 C140 198 126 194 128 182
           C120 188 108 186 112 176 Z" />
      {/* inner curl texture */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#0E0907" strokeWidth="3.5" opacity="0.7">
          <path d="M132 150 c6 -12 22 -10 22 2 c0 10 -12 10 -12 2" />
          <path d="M166 120 c8 -14 28 -12 28 2 c0 12 -16 12 -14 2" />
          <path d="M210 104 c8 -14 28 -12 28 2 c0 12 -16 12 -14 2" />
          <path d="M252 130 c8 -12 24 -10 24 2 c0 10 -14 10 -12 2" />
          <path d="M188 156 c6 -12 22 -10 22 2 c0 10 -12 10 -12 2" />
          <path d="M228 160 c6 -12 22 -10 22 2 c0 10 -12 10 -12 2" />
          <path d="M146 178 c4 -8 14 -8 16 0" /><path d="M262 172 c4 -8 14 -8 16 0" />
          <path d="M270 110 c4 -8 14 -6 14 2" /><path d="M140 112 c4 -8 14 -6 14 2" />
        </g>
        <g stroke="#6B4E3D" strokeWidth="3" opacity="0.75">
          <path d="M134 146 c6 -10 18 -8 18 2" />
          <path d="M168 116 c8 -12 24 -10 24 2" />
          <path d="M212 100 c8 -12 24 -10 24 2" />
          <path d="M254 126 c8 -10 20 -8 20 2" />
          <path d="M190 152 c6 -10 18 -8 18 2" />
          <path d="M230 156 c6 -10 18 -8 18 2" />
          <path d="M182 88 c6 -6 14 -6 18 0" /><path d="M236 82 c6 -6 14 -6 18 0" />
        </g>
      </g>
      {/* loose curls falling on forehead */}
      <path d="M200 194 C192 202 206 206 200 214" stroke="#1B120D" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M236 196 C232 202 240 204 237 209" stroke="#1B120D" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
