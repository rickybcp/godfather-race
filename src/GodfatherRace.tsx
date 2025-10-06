import { useEffect, useRef, useState } from "react";

// Duration of race in ms - faster race
const TOTAL_DURATION = 15000;

interface Horse {
  name: string;
  color: string;
}

const HORSES: Horse[] = [
  { name: "Veutu", color: "#EF4444" },
  { name: "Hetre", color: "#F59E0B" },
  { name: "Mon parrain", color: "#10B981" },
  { name: "Cauchemar", color: "#6366F1" },
  { name: "Mille étoiles", color: "#06B6D4" },
  { name: "Pourri", color: "#A78BFA" },
  { name: "Margoze", color: "#F97316" },
  { name: "Petit Mitri", color: "#8B5CF6" },
];

// Shuffle array
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

interface Bet {
  horse: string | null;
}

export default function GodfatherRace() {
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const finishScheduleRef = useRef<number[]>([]);

  const [shuffledHorses, setShuffledHorses] = useState<Horse[]>(shuffle(HORSES));
  const [odds, setOdds] = useState<string[]>([]);
  const [progresses, setProgresses] = useState<number[]>(() => HORSES.map(() => 0));
  const [raceState, setRaceState] = useState<"idle" | "running" | "finished">("idle");
  const [winners, setWinners] = useState<Horse[]>([]);
  const [bet, setBet] = useState<Bet>({ horse: null });
  // Track only progresses; omit live leaderboard state for cleaner UI

  // Setup odds and finish schedule
  useEffect(() => {
    setOdds(shuffledHorses.map(() => (Math.random() * 6.5 + 1.5).toFixed(2)));

    // Ensure the godfather message: Veutu (1st), Hetre (2nd), Mon parrain (3rd)
    const baseTime = TOTAL_DURATION * 0.85;
    finishScheduleRef.current = shuffledHorses.map((horse) => {
      if (horse.name === "Veutu") return baseTime; // Fastest
      if (horse.name === "Hetre") return baseTime + 2000; // Second
      if (horse.name === "Mon parrain") return baseTime + 4000; // Third
      return baseTime + 6000 + (Math.random() * 8000); // Others finish later
    });
  }, [shuffledHorses]);

  useEffect(() => {
    if (raceState === "running") {
      startTimeRef.current = performance.now();
      animate();
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raceState]);

  function animate() {
    function step(now: number) {
      const elapsed = now - startTimeRef.current;
      const newProgresses = progresses.slice();

      for (let i = 0; i < shuffledHorses.length; i++) {
        const finishT = finishScheduleRef.current[i];
        // Smooth, gentle movement with minimal variation
        const smoothFactor = 0.98 + Math.sin(elapsed / 1000) * 0.02; // Very gentle sine wave variation
        newProgresses[i] = clamp((elapsed * smoothFactor) / finishT);
      }
      setProgresses(newProgresses);

      // Check if top 3 horses have finished (progress >= 1.0)
      const finishedCount = newProgresses.filter(p => p >= 1.0).length;
      const shouldFinishRace = finishedCount >= 3 || elapsed >= TOTAL_DURATION + 5000;

      if (!shouldFinishRace) {
        animationRef.current = requestAnimationFrame(step);
      } else {
        finalizeRace();
      }
    }
    animationRef.current = requestAnimationFrame(step);
  }

  function finalizeRace() {
    // Ensure correct order: Veutu (1st), Hetre (2nd), Mon parrain (3rd)
    const veutu = shuffledHorses.find(h => h.name === "Veutu");
    const hetre = shuffledHorses.find(h => h.name === "Hetre");
    const monParrain = shuffledHorses.find(h => h.name === "Mon parrain");
    
    const orderedWinners = [veutu, hetre, monParrain].filter(Boolean) as Horse[];
    setWinners(orderedWinners);
    setRaceState("finished");
  }

  function handleStartRace() {
    if (!bet.horse) {
      alert("Place a bet first!");
      return;
    }
    setProgresses(shuffledHorses.map(() => 0));
    setWinners([]);
    // no-op: positions state removed
    setRaceState("running");
  }

  function handleReset() {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    setProgresses(shuffledHorses.map(() => 0));
    setRaceState("idle");
    setWinners([]);
    // no-op: positions state removed
    setShuffledHorses(shuffle(HORSES));
  }


  return (
    <div className="min-h-screen w-full relative p-6">
      {/* Decorative floating blobs */}
      <div className="blob blob--pink" style={{ width: 260, height: 260, top: 40, left: -60, borderRadius: 200 }} />
      <div className="blob blob--indigo" style={{ width: 300, height: 300, top: -30, right: -80, borderRadius: 220 }} />
      <div className="blob blob--teal" style={{ width: 240, height: 240, bottom: -40, right: 60, borderRadius: 200 }} />

      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="mb-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl shadow-lg" style={{ background: 'linear-gradient(135deg,#22c55e, #16a34a)' }} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ fontFamily: 'Outfit, Inter, system-ui' }}>
              The Emilia's Maiden Cup
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
            <span>Powered by React</span>
            <span className="inline-block h-1 w-1 rounded-full bg-gray-300" />
            <span>Beautiful UI edition</span>
          </div>
        </header>

        <div className="mb-12">
          {raceState !== "finished" ? (
            <div className="max-w-2xl mx-auto p-8 rounded-2xl shadow-xl border glass">
              <h3 className="text-2xl font-bold mb-6 text-center text-gray-800" style={{ fontFamily: 'Outfit, Inter, system-ui' }}>
                Place your bet
              </h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-base font-semibold text-gray-700 mb-2">Choose your horse</label>
                  <select
                    className="w-full p-4 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all text-base font-medium"
                    value={bet.horse || ""}
                    onChange={(e) => setBet({ ...bet, horse: e.target.value })}
                    disabled={raceState !== "idle"}
                  >
                    <option value="">-- Select a horse --</option>
                    {shuffledHorses.map((h, i) => (
                      <option key={h.name} value={h.name}>
                        🐎 {h.name} (odds: {odds[i]})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex gap-4">
                  <button
                    onClick={handleStartRace}
                    disabled={raceState !== "idle"}
                    className="flex-1 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:transform-none text-base"
                  >
                    🏁 Start Race
                  </button>
                  <button 
                    onClick={handleReset} 
                    className="px-8 py-4 bg-gradient-to-r from-gray-400 to-gray-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all text-base"
                  >
                    🔄 Reset
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto p-8 rounded-2xl shadow-xl border glass">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-extrabold text-gray-900" style={{ fontFamily: 'Outfit, Inter, system-ui' }}>Race Results</h3>
                <p className="text-gray-600 mt-1">Congratulations to the winners!</p>
              </div>

              <div className="podium-enter overflow-x-auto no-scrollbar">
                <div className="min-w-max flex gap-4 sm:gap-6">
                  {winners.slice(0, 3).map((winner, i) => (
                    <div key={winner.name} className="w-[220px] sm:w-[260px] rounded-2xl p-5 shadow-xl border-2 bg-gradient-to-br from-white to-slate-50 relative" style={{ borderColor: winner.color }}>
                      <div className="absolute -top-3 -left-3 h-8 px-3 rounded-full text-white text-sm font-bold flex items-center shadow" style={{ background: `linear-gradient(135deg, ${winner.color}, #111827)` }}>
                        #{i + 1}
                      </div>
                      <div className="text-5xl sm:text-6xl font-black text-gray-800 leading-none">{i + 1}</div>
                      <div className="mt-3 text-xl font-extrabold text-gray-900" style={{ fontFamily: 'Outfit, Inter, system-ui' }}>
                        {winner.name}
                      </div>
                    </div>
                  ))}

                  {/* Fourth tile with a subtle question mark */}
                  <div className="w-[220px] sm:w-[260px] rounded-2xl p-5 shadow-xl border-2 bg-gradient-to-br from-indigo-50 via-fuchsia-50 to-pink-50 border-indigo-200 flex flex-col justify-center">
                    <div className="text-5xl sm:text-6xl font-black text-indigo-700 text-center leading-none">?</div>
                  </div>
                </div>
              </div>


              <div className="mt-8 flex justify-center">
                <button onClick={handleReset} className="px-6 py-3 bg-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg hover:bg-indigo-500 transition">
                  Race again
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Old results block removed; results now replace betting panel */}

        {/* Race Track */}
        <div className="p-6 rounded-2xl shadow-xl border glass">
          
          <svg viewBox="0 0 800 200" className="w-full h-48 bg-gradient-to-r from-green-100 via-emerald-50 to-green-100 rounded-xl border-2 border-green-200">
            {/* Beautiful grass texture */}
            <defs>
              <pattern id="grass" patternUnits="userSpaceOnUse" width="20" height="20">
                <rect width="20" height="20" fill="#f0fdf4"/>
                <circle cx="5" cy="5" r="1" fill="#22c55e" opacity="0.3"/>
                <circle cx="15" cy="15" r="1" fill="#16a34a" opacity="0.3"/>
                <circle cx="10" cy="18" r="0.5" fill="#15803d" opacity="0.4"/>
              </pattern>
            </defs>
            <rect width="800" height="200" fill="url(#grass)"/>
            
            {/* Track lanes with beautiful styling */}
            {shuffledHorses.map((horse, i) => {
              const laneY = 30 + i * 20;
              return (
                <g key={i}>
                  {/* Lane background */}
                  <rect x="50" y={laneY - 10} width="700" height="20" fill="rgba(255,255,255,0.1)" rx="10"/>
                  {/* Lane line */}
                  <line x1="50" y1={laneY} x2="750" y2={laneY} stroke="#10b981" strokeWidth="1" strokeDasharray="6,3" opacity="0.6" />
                  {/* Lane number with horse name */}
                  <text x="15" y={laneY - 2} fontSize="14" fill="#374151" fontWeight="bold">{i + 1}</text>
                  <text x="15" y={laneY + 8} fontSize="12" fill="#6b7280">{horse.name}</text>
                </g>
              );
            })}
            
            {/* Start line */}
            <g>
              <line x1="80" y1="15" x2="80" y2={40 + shuffledHorses.length * 20} stroke="#1f2937" strokeWidth={4} />
              <rect x="77" y="12" width="6" height="6" fill="#1f2937"/>
              <text x="90" y="15" fontSize="16" fontWeight="bold" fill="#1f2937">START</text>
            </g>

            {/* Finish line */}
            <g>
              <line x1="720" y1="15" x2="720" y2={40 + shuffledHorses.length * 20} stroke="#dc2626" strokeWidth={4} />
              <rect x="717" y="12" width="6" height="6" fill="#dc2626"/>
              <text x="730" y="15" fontSize="16" fontWeight="bold" fill="#dc2626">FINISH</text>
            </g>

            {/* Beautiful Horses */}
            {shuffledHorses.map((h, i) => {
              const laneY = 30 + i * 20;
              const startX = 80;
              const finishX = 720;
              const trackLength = finishX - startX;
              const horseX = startX + (progresses[i] * trackLength);
              
              return (
                <g key={h.name} transform={`translate(${horseX}, ${laneY})`}>
                  <g style={{ transition: 'transform 0.3s ease-out' }}>
                    
                    {/* Smaller horse silhouette */}
                    {/* Body */}
                    <ellipse cx="0" cy="0" rx="10" ry="5" fill={h.color} stroke="#2d3748" strokeWidth="1" />
                    
                    {/* Neck */}
                    <ellipse cx="8" cy="-4" rx="4" ry="5" fill={h.color} stroke="#2d3748" strokeWidth="1" />
                    
                    {/* Head */}
                    <ellipse cx="12" cy="-8" rx="4.5" ry="3" fill={h.color} stroke="#2d3748" strokeWidth="1" />
                    
                    {/* Muzzle */}
                    <ellipse cx="16" cy="-7" rx="2" ry="1.5" fill={h.color} stroke="#2d3748" strokeWidth="0.8" />
                    
                    {/* Eye */}
                    <circle cx="13" cy="-9" r="1" fill="#fff" stroke="#2d3748" strokeWidth="0.3" />
                    <circle cx="13.3" cy="-9" r="0.6" fill="#2d3748" />
                    
                    {/* Ears */}
                    <ellipse cx="10" cy="-11" rx="1" ry="2" fill={h.color} stroke="#2d3748" strokeWidth="0.5" />
                    <ellipse cx="12.5" cy="-11" rx="1" ry="2" fill={h.color} stroke="#2d3748" strokeWidth="0.5" />
                    
                    {/* Mane */}
                    <path d="M 6 -9 Q 5 -12 8 -10 Q 6 -13 10 -11 Q 8 -14 12 -12" 
                          fill="none" stroke="#8b4513" strokeWidth="1.5" strokeLinecap="round" />
                    
                    {/* Legs - smaller but dynamic */}
                    <rect x="-5" y="4" width="1.5" height="5" fill="#8b4513" rx="0.5" transform="rotate(-15)" />
                    <rect x="-1" y="4" width="1.5" height="5" fill="#8b4513" rx="0.5" transform="rotate(10)" />
                    <rect x="3" y="4" width="1.5" height="5" fill="#8b4513" rx="0.5" transform="rotate(-10)" />
                    <rect x="7" y="4" width="1.5" height="5" fill="#8b4513" rx="0.5" transform="rotate(15)" />
                    
                    {/* Hooves */}
                    <ellipse cx="-4" cy="9" rx="1" ry="0.7" fill="#2d3748" />
                    <ellipse cx="0" cy="9" rx="1" ry="0.7" fill="#2d3748" />
                    <ellipse cx="4" cy="9" rx="1" ry="0.7" fill="#2d3748" />
                    <ellipse cx="8" cy="9" rx="1" ry="0.7" fill="#2d3748" />
                    
                    {/* Tail */}
                    <path d="M -10 0 Q -14 -1 -13 3 Q -16 1 -14 5" 
                          fill="none" stroke="#8b4513" strokeWidth="2" strokeLinecap="round" />
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

      </div>
    </div>
  );
}