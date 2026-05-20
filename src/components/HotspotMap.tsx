import React, { useState, useEffect } from "react";
import { Map, Info, AlertTriangle, Play, Flame, BarChart, RefreshCw, Calendar, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { HotspotZone } from "../types";

export default function HotspotMap() {
  const [hotspots, setHotspots] = useState<HotspotZone[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotZone | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchHotspots = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/admin/hotspots", {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("abs_admin_token")}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to load hotspot coordinates");
      }
      setHotspots(data.hotspots);
      if (data.hotspots && data.hotspots.length > 0) {
        // Default select Hallway or the hottest zone
        const primary = data.hotspots.find((h: any) => h.name === "Hallway") || data.hotspots[0];
        setSelectedHotspot(primary);
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Admin authorization mismatch. Session might have expired.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotspots();
  }, []);

  // Calculate coordinates for SVG lines
  const maxIncidentCount = Math.max(...hotspots.map(h => h.incidentCount), 1);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-800 pb-4 gap-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">BULLYING HOTSPOT ALIGNMENT HEATMAP</h3>
          <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
            Real-time metadata evaluation mapping school zones to pinpoint peer safety monitoring targets.
          </p>
        </div>
        <button
          onClick={fetchHotspots}
          disabled={loading}
          className="flex items-center space-x-1.5 px-4 h-9.5 border border-gray-800 hover:border-blue-500 text-xs text-gray-300 hover:text-white rounded-full transition-all font-mono bg-transparent cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {errorMsg && (
        <div className="border border-blue-900/30 bg-blue-950/20 p-3 text-xs text-blue-400 font-mono rounded-lg">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* INTERACTIVE FLOORPLAN BOARD (col-span-7) */}
        <div className="col-span-12 xl:col-span-7 border border-blue-900/20 bg-[#0c121d] p-5 rounded-2xl flex flex-col justify-between shadow-md">
          <div className="mb-4 flex items-center justify-between font-mono text-[10px] text-gray-500 uppercase tracking-widest border-b border-gray-850 pb-2.5">
            <span>Interactive Floorplan Layout</span>
            <span className="text-blue-500 font-bold">• PULSE SIGNALS ACTIVE</span>
          </div>

          {/* Master Floorplan Canvas Container */}
          <div className="relative border border-gray-800 bg-[#05070a] h-80 rounded-xl flex items-center justify-center overflow-hidden">
            {/* Visual grid lining */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c1d2d_1px,transparent_1px),linear-gradient(to_bottom,#0c1d2d_1px,transparent_1px)] bg-[size:24px_24px] opacity-35" />
            
            {/* Layout Outline vector */}
            <svg className="absolute inset-0 h-full w-full opacity-35" viewBox="0 0 400 300">
              {/* Classroom Wing (Floor A) */}
              <rect x="230" y="40" width="120" height="90" fill="none" stroke="#2563eb" strokeWidth="1" strokeDasharray="3 3" />
              <text x="240" y="55" fill="#3b82f6" fontSize="8" className="font-mono">CLSRM WING A1</text>
              
              {/* Gym (Locker area) */}
              <rect x="40" y="160" width="100" height="100" fill="none" stroke="#2563eb" strokeWidth="1" strokeDasharray="2 2" />
              <text x="50" y="175" fill="#3b82f6" fontSize="8" className="font-mono">GYM & LOCKERS</text>

              {/* Cafeteria Desk Outline */}
              <ellipse cx="260" cy="220" rx="60" ry="40" fill="none" stroke="#2563eb" strokeWidth="1" />
              <text x="230" y="222" fill="#3b82f6" fontSize="8" className="font-mono">CAFETERIA RECES</text>

              {/* Central Hallway */}
              <line x1="140" y1="120" x2="350" y2="120" stroke="#2563eb" strokeWidth="1.5" />
              <line x1="80" y1="120" x2="80" y2="160" stroke="#2563eb" strokeWidth="1.5" />
              <line x1="140" y1="40" x2="140" y2="280" stroke="#2563eb" strokeWidth="1.2" />
              <text x="145" y="100" fill="#3b82f6" fontSize="8" className="font-mono rotate-90">HALLWAY PASS</text>
            </svg>

            {/* Pulsing Hotspot Radar targets */}
            {hotspots.map((hot) => {
              const isActive = selectedHotspot?.id === hot.id;
              // Larger glow if high incidence count or selected
              const isSignificant = hot.incidentCount > 1;

              return (
                <button
                  key={hot.id}
                  onClick={() => setSelectedHotspot(hot)}
                  style={{
                    left: `${hot.xRatio}%`,
                    top: `${hot.yRatio}%`,
                    transform: "translate(-50%, -50%)"
                  }}
                  className="absolute z-20 focus:outline-none transition-transform hover:scale-125 cursor-pointer"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    {/* Ring Pulse layer */}
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                      hot.severityIndex >= 7 ? "bg-blue-400" : "bg-blue-800"
                    }`}></span>

                    {/* Solid Core node */}
                    <span className={`relative inline-flex rounded-full duration-200 ${
                      isActive 
                        ? "h-4 w-4 bg-white border border-blue-500" 
                        : isSignificant 
                          ? "h-3.5 w-3.5 bg-blue-500" 
                          : "h-2 w-2 bg-blue-900"
                    }`}></span>
                  </span>
                  
                  {/* Miniature flag identifier overlay */}
                  <span className="absolute left-6 -top-1 px-2 py-0.5 bg-[#05070a] border border-gray-850 text-[8px] font-mono whitespace-nowrap text-gray-400 rounded-full shadow">
                    {hot.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center space-x-2 text-[10px] text-gray-500 font-mono">
            <Info className="h-3.5 w-3.5 text-blue-500" />
            <span>Click on interactive nodes (blue radar indicators) to reveal room security stats card.</span>
          </div>
        </div>

        {/* SELECTED LOCATION ROOM STAT CARD (col-span-5) */}
        <div className="col-span-12 xl:col-span-5 border border-blue-900/20 bg-[#0c121d] p-6 rounded-2xl flex flex-col justify-between h-full min-h-[320px] shadow-md animate-fade-in">
          {selectedHotspot ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
                <div className="flex items-center space-x-1.5">
                  <Flame className="h-4 w-4 text-blue-500 animate-pulse animate-duration-1000" />
                  <span className="text-sm font-bold text-gray-100 uppercase font-mono">{selectedHotspot.name} Zone</span>
                </div>
                <span className="text-[10px] bg-blue-950/20 text-blue-400 font-mono border border-blue-900/20 px-2.5 py-1 rounded-lg">
                  INCIDENTS: {selectedHotspot.incidentCount}
                </span>
              </div>

              {/* Severity Evaluation Index (0 to 10 scale) */}
              <div className="space-y-2 border border-blue-900/10 bg-blue-900/5 p-4 rounded-xl">
                <div className="flex justify-between text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                  <span>FACULTY SEVERITY RISK INDEX</span>
                  <span className="text-white font-bold">{selectedHotspot.severityIndex} / 10</span>
                </div>
                {/* Visual gauge bar */}
                <div className="h-2 bg-[#05070a] w-full relative overflow-hidden rounded-full">
                  <div 
                    className={`absolute top-0 left-0 h-full rounded-full transition-all duration-300 ${
                      selectedHotspot.severityIndex >= 7 ? "bg-blue-400" : "bg-blue-800"
                    }`}
                    style={{ width: `${selectedHotspot.severityIndex * 10}%` }}
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1 leading-relaxed font-sans font-xs">
                  Weighted threat based on reported physical aggression and total incident velocity index during 2026.
                </p>
              </div>

              <div className="space-y-3 pt-1 text-xs text-gray-300">
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase font-mono text-[10px] tracking-wider">Core Bullying Type:</span>
                  <span className="text-white font-medium">{selectedHotspot.commonType}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-gray-500 uppercase font-mono text-[10px] tracking-wider">Peak Harassment Window:</span>
                  <span className="text-white text-right font-medium leading-normal max-w-[150px]">{selectedHotspot.peakTime}</span>
                </div>
              </div>

              <div className="border-t border-gray-800 pt-3.5 space-y-1.5 font-mono text-[10px] text-gray-500">
                <div className="font-bold text-gray-405 flex items-center uppercase tracking-wider">
                  <TrendingUp className="h-3 text-blue-500/80 mr-1.5 shrink-0" />
                  <span>AI TREND ALERT DETECTOR</span>
                </div>
                <p className="leading-relaxed font-sans text-xs">
                  {selectedHotspot.incidentCount > 2 
                    ? "🚨 CRITICAL BEHAVIORAL WARNING: Repeat bullying reports of a similar typology indicate lack of active supervisor visibility during peak recess hours. Deploy patrols immediately."
                    : "ℹ️ AMBIENT: Monitoring index remains low. Safe baseline detected, routine peer inspections advised."}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-650 font-sans my-auto">
              <Map className="h-10 w-10 text-gray-700 mx-auto mb-2" />
              <span>No zone active. Select an layout node to map trends.</span>
            </div>
          )}
        </div>

      </div>

      {/* FOOTER TREND GRAPHS (SVG charts) */}
      <div className="border border-blue-900/20 bg-[#0c121d] p-5 rounded-xl shadow-md">
        <div className="mb-4 flex items-center space-x-1.5 text-xs font-mono font-bold text-white uppercase tracking-wide">
          <BarChart className="h-4 w-4 text-blue-500" />
          <span>Institutional Bullying Category Frequency Review</span>
        </div>

        {/* Minimal professional responsive SVG column chart */}
        <div className="h-44 w-full relative flex items-end justify-between px-6 pt-4 border-l border-b border-gray-850 mb-2">
          {hotspots.map((hot, idx) => {
            const hRatio = (hot.incidentCount / maxIncidentCount) * 100 || 5;

            return (
              <div key={hot.id} className="flex flex-col items-center flex-1 max-w-[70px] group relative">
                
                {/* Floating tooltip */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-[#05070a] border border-gray-800 px-2.5 py-1 rounded-lg text-[9px] font-mono text-white whitespace-nowrap z-30 shadow">
                  Incidents: {hot.incidentCount}
                </div>

                {/* SVG Bar */}
                <div 
                  className="w-10 bg-blue-800 hover:bg-blue-700 hover:opacity-90 border-t border-x border-blue-500/20 transition-all rounded-t-lg cursor-pointer shadow-sm shadow-blue-950/20"
                  style={{ height: `${hRatio}px` }}
                />

                {/* Label */}
                <span className="mt-2 text-[9px] font-mono text-gray-500 uppercase tracking-wider text-center truncate w-full font-xs">
                  {hot.name}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-[10px] text-gray-500 font-mono text-right mt-1.5">INCIDENT COMPILATION • CLOUD RUN ENGINE CERTIFIED</p>
      </div>

    </div>
  );
}
