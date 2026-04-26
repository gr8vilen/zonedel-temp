import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "zonedel",
  description: "Experience the elegance of zonedel.",
};

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050505] flex items-center justify-center font-sans">
      {/* Mesh Gradient Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-purple-600/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[40%] w-[40%] rounded-full bg-blue-600/20 blur-[120px] animate-pulse [animation-delay:2s]" />
        <div className="absolute top-[20%] right-[10%] h-[30%] w-[30%] rounded-full bg-emerald-600/10 blur-[100px] animate-pulse [animation-delay:4s]" />
      </div>

      {/* Main Content */}
      <main className="relative z-10 text-center">
        <h1 className="text-8xl md:text-9xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/20 drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] select-none">
          zondel
        </h1>
        <div className="mt-4 h-[1px] w-0 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto animate-[expand_2s_ease-out_forwards]" />
      </main>

    </div>
  );
}
