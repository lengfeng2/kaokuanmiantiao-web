"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const GameComponent = dynamic(() => import("@/components/Game"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-amber-100">
      <div className="text-center">
        <div className="text-4xl text-amber-800 mb-4">🎮 游戏加载中...</div>
        <div className="w-64 h-4 bg-amber-200 rounded-full overflow-hidden">
          <div className="h-full bg-amber-500 animate-pulse" style={{ width: "60%" }}></div>
        </div>
      </div>
    </div>
  ),
});

export default function Home() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-screen bg-amber-100">
        <div className="text-4xl text-amber-800">🎮 准备开始...</div>
      </div>
    );
  }

  return (
    <main className="w-full h-screen">
      <GameComponent />
    </main>
  );
}
