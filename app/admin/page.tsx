"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const TrackingMap = dynamic(() => import("@/components/TrackingMap"), { 
  ssr: false,
  loading: () => <div className="w-full h-[300px] bg-zinc-900 animate-pulse rounded-2xl flex items-center justify-center text-zinc-500">Loading map...</div>
});

interface TrackingRecord {
  id: string;
  name: string;
  from: string;
  status: string;
  createdAt: string;
  location?: { lat: number; lng: number };
}

export default function AdminPanel() {
  const [records, setRecords] = useState<TrackingRecord[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [activeMapId, setActiveMapId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRecords();
    const interval = setInterval(fetchRecords, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch("/api/tracking");
      const data = await res.json();
      setRecords(data);
    } catch (err) {
      console.error("Failed to fetch records");
    }
  };

  const handleAdd = async () => {
    if (!name || !from) return;
    setLoading(true);
    try {
      const res = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, from }),
      });
      if (res.ok) {
        setShowModal(false);
        setName("");
        setFrom("");
        fetchRecords();
      }
    } catch (err) {
      console.error("Failed to add tracking");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans p-8">
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] h-[40%] w-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
            <p className="text-zinc-500 mt-1">Manage and monitor active tracking sessions.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-black px-6 py-2.5 rounded-full font-medium hover:bg-zinc-200 transition-all shadow-lg active:scale-95"
          >
            + Create New Tracking
          </button>
        </header>

        <div className="grid gap-4">
          {records.length === 0 ? (
            <div className="border border-zinc-800/50 bg-zinc-900/20 rounded-2xl p-12 text-center">
              <p className="text-zinc-500">No active tracking sessions found.</p>
            </div>
          ) : (
            records.map((record) => (
              <div
                key={record.id}
                className="group border border-zinc-800/50 bg-zinc-900/20 backdrop-blur-sm rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between hover:border-zinc-700 transition-all"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-semibold">{record.name}</span>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-xs font-mono">
                      #{record.id}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${record.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
                  </div>
                  <p className="text-zinc-500 text-sm">From: {record.from}</p>
                </div>

                <div className="flex items-center gap-6 mt-4 md:mt-0">
                  <div className="text-right">
                    <p className="text-xs text-zinc-500 uppercase tracking-widest">Tracking Link</p>
                    <a
                      href={`/track/${record.id}`}
                      target="_blank"
                      className="text-blue-400 hover:text-blue-300 transition-colors text-sm font-mono"
                    >
                      /track/{record.id}
                    </a>
                  </div>
                  <div className="h-10 w-[1px] bg-zinc-800 hidden md:block" />
                  <div className="flex flex-col items-end gap-1">
                    <p className="text-xs text-zinc-500 uppercase tracking-widest">Live Signal</p>
                    {record.location ? (
                      <button 
                        onClick={() => setActiveMapId(activeMapId === record.id ? null : record.id)}
                        className={`text-sm px-3 py-1 rounded-full transition-all ${activeMapId === record.id ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
                      >
                        {activeMapId === record.id ? 'Close Map' : 'View on Map'}
                      </button>
                    ) : (
                      <p className="text-zinc-600 text-sm italic">No signal yet</p>
                    )}
                  </div>
                </div>

                {activeMapId === record.id && record.location && (
                  <div className="w-full mt-6 h-[400px] animate-in fade-in slide-in-from-top-4 duration-300">
                    <TrackingMap 
                      lat={record.location.lat} 
                      lng={record.location.lng} 
                      name={record.name} 
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-6 text-white">Create Tracking Link</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">User Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter name..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Starting Point (From)</label>
                <input
                  type="text"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="e.g. New York Office"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-zinc-800 text-white py-3 rounded-xl font-medium hover:bg-zinc-700 transition-all active:scale-95"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={loading || !name || !from}
                className="flex-1 bg-white text-black py-3 rounded-xl font-medium hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? "Generating..." : "Create Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
