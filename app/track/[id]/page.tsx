"use client";

import { useState, useEffect, useCallback, use } from "react";

interface TrackingRecord {
  id: string;
  name: string;
  from: string;
  status: string;
}

export default function TrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [record, setRecord] = useState<TrackingRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [trackingActive, setTrackingActive] = useState(false);

  const updateLocation = useCallback(async (lat: number, lng: number) => {
    try {
      await fetch(`/api/tracking/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: { lat, lng }
        }),
      });
    } catch (err) {
      console.error("Failed to update location");
    }
  }, [id]);

  const requestPermission = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationEnabled(true);
          setTrackingActive(true);
          updateLocation(position.coords.latitude, position.coords.longitude);
        },
        (err) => {
          setError("Location permission is required to view tracking info.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch(`/api/tracking/${id}`);
        if (!res.ok) throw new Error("Tracking link invalid or expired.");
        const data = await res.json();
        setRecord(data);
      } catch (err: any) {
        setError(err.message);
      }
    };
    fetchDetails();
  }, [id]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (trackingActive) {
      interval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            updateLocation(position.coords.latitude, position.coords.longitude);
          },
          (err) => console.error(err)
        );
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [trackingActive, updateLocation]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8 text-center">
        <div className="max-w-md">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl text-red-500">!</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-zinc-500">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-8 px-6 py-2 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!record) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[80%] w-[80%] bg-blue-600/5 blur-[150px] rounded-full" />
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6">
        {!locationEnabled ? (
          <div className="max-w-sm w-full bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-[2.5rem] p-10 text-center shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="w-20 h-20 bg-blue-600/20 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-pulse">
              <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-3 tracking-tight">Enable Live Tracking</h2>
            <p className="text-zinc-400 text-sm leading-relaxed mb-8">
              Hello <span className="text-white font-semibold">{record.name}</span>, to view your delivery progress, please share your live location.
            </p>
            <button
              onClick={requestPermission}
              className="w-full bg-white text-black py-4 rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-white/5"
            >
              Share Live Location
            </button>
          </div>
        ) : (
          <div className="max-w-md w-full animate-in fade-in duration-1000">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Live Signal</span>
              </div>
              <h1 className="text-4xl font-bold tracking-tighter mb-2">Tracking Active</h1>
              <p className="text-zinc-500">Route from <span className="text-white">{record.from}</span></p>
            </div>

            <div className="bg-zinc-900/30 border border-zinc-800 rounded-3xl p-8 backdrop-blur-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center font-bold text-xl text-white">
                  {record.name[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{record.name}</h3>
                  <p className="text-zinc-500 text-xs font-mono uppercase">ID: #{record.id}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center gap-1 mt-1.5">
                    <div className="w-2.5 h-2.5 rounded-full border-2 border-zinc-600 bg-zinc-950" />
                    <div className="w-0.5 h-10 bg-gradient-to-b from-zinc-600 to-emerald-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Starting Point</p>
                      <p className="text-zinc-200">{record.from}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-emerald-500 uppercase tracking-wider font-bold">Current Location</p>
                      <p className="text-white">Active tracking in progress...</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <p className="text-center text-zinc-600 text-xs mt-12 px-8 leading-relaxed">
              Tracking window is encrypted. Your location is being shared with the administrator for the duration of this session.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
