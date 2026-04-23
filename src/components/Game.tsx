"use client";

import { useEffect, useRef } from "react";
import Phaser from "phaser";
import StartScene from "@/game/scenes/StartScene";
import TutorialScene from "@/game/scenes/TutorialScene";
import PrepareScene from "@/game/scenes/PrepareScene";
import ChopScene from "@/game/scenes/ChopScene";
import MixScene from "@/game/scenes/MixScene";
import LayerScene from "@/game/scenes/LayerScene";
import BakeScene from "@/game/scenes/BakeScene";
import PlateScene from "@/game/scenes/PlateScene";

const Game: React.FC = () => {
  const gameRef = useRef<HTMLDivElement>(null);
  const gameInstanceRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (gameRef.current && !gameInstanceRef.current) {
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: 800,
        height: 600,
        parent: gameRef.current,
        backgroundColor: "#FEF3C7",
        scene: [
          StartScene,
          TutorialScene,
          PrepareScene,
          ChopScene,
          MixScene,
          LayerScene,
          BakeScene,
          PlateScene,
        ],
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        render: {
          pixelArt: false,
          antialias: true,
        },
      };

      gameInstanceRef.current = new Phaser.Game(config);
    }

    return () => {
      if (gameInstanceRef.current) {
        gameInstanceRef.current.destroy(true);
        gameInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div id="game-container">
      <div ref={gameRef} />
    </div>
  );
};

export default Game;
