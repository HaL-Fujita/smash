import React, { useState, useEffect } from 'react';

// Types
type Player = {
  id: number;
  name: string;
  damage: number;
  stocks: number;
  color: string;
  x: number;
  y: number;
};

// Constants
const ARENA_SIZE = 400;
const PLAYER_RADIUS = 15;
const KNOCKBACK_FORCE = 50;

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([
    { id: 1, name: 'Player 1', damage: 0, stocks: 3, color: 'bg-red-500', x: -50, y: 0 },
    { id: 2, name: 'Player 2', damage: 0, stocks: 3, color: 'bg-blue-500', x: 50, y: 0 },
  ]);
  const [timer, setTimer] = useState(300); // 5 minutes

  // Simulate Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Helper to format time
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Helper to get damage color
  const getDamageColor = (damage: number) => {
    if (damage < 50) return 'text-white';
    if (damage < 100) return 'text-yellow-300';
    if (damage < 150) return 'text-orange-500';
    return 'text-red-700';
  };

  // Actions
  const addDamage = (id: number, amount: number) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, damage: p.damage + amount } : p))
    );
  };

  const movePlayer = (id: number, dx: number, dy: number) => {
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const newX = p.x + dx;
        const newY = p.y + dy;

        // Check ring out (simple box check for demo)
        if (Math.abs(newX) > ARENA_SIZE / 2 || Math.abs(newY) > ARENA_SIZE / 2) {
          // Ring out!
          return {
            ...p,
            stocks: Math.max(0, p.stocks - 1),
            damage: 0,
            x: 0,
            y: 0
          }
        }
        return { ...p, x: newX, y: newY };
      })
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans overflow-hidden relative">
      {/* Top Bar: Timer & Stocks Overview */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-10 pointer-events-none">
        {/* P1 Stocks */}
        <div className="flex gap-2">
          {Array.from({ length: players[0].stocks }).map((_, i) => (
            <div key={i} className="w-8 h-8 rounded-full bg-red-500 border-2 border-white shadow-lg" />
          ))}
        </div>

        {/* Timer */}
        <div className="bg-black/50 px-6 py-2 rounded-b-xl backdrop-blur-sm border-b-2 border-white/20">
          <span className="text-4xl font-bold tracking-wider font-mono">{formatTime(timer)}</span>
        </div>

        {/* P2 Stocks */}
        <div className="flex gap-2">
          {Array.from({ length: players[1].stocks }).map((_, i) => (
            <div key={i} className="w-8 h-8 rounded-full bg-blue-500 border-2 border-white shadow-lg" />
          ))}
        </div>
      </div>

      {/* Main Content Area (Bird's Eye View / Minimap) */}
      <div className="flex items-center justify-center h-screen w-full bg-slate-800 relative">
        {/* Arena Boundary */}
        <div
          className="relative border-4 border-white/30 bg-slate-700 rounded-lg shadow-2xl"
          style={{ width: ARENA_SIZE, height: ARENA_SIZE }}
        >
          {/* Grid Lines */}
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
          </div>

          {/* Players */}
          {players.map(p => (
            <div
              key={p.id}
              className={`absolute rounded-full border-2 border-white shadow-lg transition-all duration-100 ${p.color}`}
              style={{
                width: PLAYER_RADIUS * 2,
                height: PLAYER_RADIUS * 2,
                left: ARENA_SIZE / 2 + p.x - PLAYER_RADIUS,
                top: ARENA_SIZE / 2 + p.y - PLAYER_RADIUS,
              }}
            >
              {/* Name Tag */}
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold whitespace-nowrap bg-black/70 px-2 py-0.5 rounded">
                {p.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar: Player Cards */}
      <div className="absolute bottom-0 left-0 w-full p-6 flex justify-between items-end z-10">
        {players.map((p, index) => (
          <div key={p.id} className={`flex items-end gap-4 ${index === 1 ? 'flex-row-reverse text-right' : ''}`}>
            {/* Portrait Placeholder */}
            <div className={`w-24 h-24 ${p.color} rounded-lg border-4 border-white shadow-xl relative overflow-hidden`}>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-2xl opacity-50">IMG</div>
            </div>

            {/* Stats */}
            <div className="mb-2">
              <div className="text-xl font-bold uppercase tracking-widest opacity-80">{p.name}</div>
              <div className={`text-6xl font-black italic drop-shadow-lg transition-colors duration-300 ${getDamageColor(p.damage)}`}>
                {p.damage}%
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Debug / Simulation Controls */}
      <div className="absolute top-1/2 right-4 -translate-y-1/2 bg-black/80 p-4 rounded-lg backdrop-blur text-xs space-y-4">
        <h3 className="font-bold text-gray-400 uppercase mb-2">Debug Controls</h3>
        {players.map(p => (
          <div key={p.id} className="space-y-2">
            <div className="font-bold text-white">{p.name}</div>
            <div className="flex gap-2">
              <button onClick={() => addDamage(p.id, 10)} className="bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded">+10% Dmg</button>
              <button onClick={() => addDamage(p.id, 50)} className="bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded">+50% Dmg</button>
            </div>
            <div className="grid grid-cols-3 gap-1 w-24 mx-auto">
              <div />
              <button onClick={() => movePlayer(p.id, 0, -20)} className="bg-gray-700 hover:bg-gray-600 py-1 rounded">↑</button>
              <div />
              <button onClick={() => movePlayer(p.id, -20, 0)} className="bg-gray-700 hover:bg-gray-600 py-1 rounded">←</button>
              <button onClick={() => movePlayer(p.id, 0, 20)} className="bg-gray-700 hover:bg-gray-600 py-1 rounded">↓</button>
              <button onClick={() => movePlayer(p.id, 20, 0)} className="bg-gray-700 hover:bg-gray-600 py-1 rounded">→</button>
            </div>
            <button onClick={() => movePlayer(p.id, 0, 0)} className="w-full bg-red-900/50 hover:bg-red-900 px-2 py-1 rounded mt-1 text-red-200">Force Ring Out</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
