import Phaser from "phaser";
import { GameData } from "@/game/types";
import { createDataURL } from "@/game/utils/base64";

interface Decoration {
  key: string;
  name: string;
  icon: string;
  color: number;
  used: boolean;
  sprite: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.Text;
}

interface PlacedDecoration {
  key: string;
  icon: string;
  sprite: Phaser.GameObjects.Text;
}

export default class PlateScene extends Phaser.Scene {
  private gameData!: GameData;
  private decorations: Decoration[] = [];
  private placedDecorations: PlacedDecoration[] = [];
  private plate!: Phaser.GameObjects.Ellipse;
  private lasagna!: Phaser.GameObjects.Rectangle;
  private lasagnaLayers: Phaser.GameObjects.Rectangle[] = [];
  private restartButton!: Phaser.GameObjects.Rectangle;
  private restartText!: Phaser.GameObjects.Text;
  private shareButton!: Phaser.GameObjects.Rectangle;
  private shareText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private congratulationsText!: Phaser.GameObjects.Text;

  private decorationList = [
    { key: "parsley", name: "香菜", icon: "🌿", color: 0x22C55E },
    { key: "tomato", name: "番茄", icon: "🍅", color: 0xDC2626 },
    { key: "cheese", name: "奶酪", icon: "🧀", color: 0xFCD34D },
    { key: "olive", name: "橄榄", icon: "🫒", color: 0x065F46 },
  ];

  private layerInfo = [
    { key: "cheese", name: "奶酪", color: 0xFCD34D },
    { key: "noodles", name: "面条", color: 0xF59E0B },
    { key: "sauce", name: "肉酱", color: 0xDC2626 },
    { key: "cheese", name: "奶酪", color: 0xFDE68A },
    { key: "noodles", name: "面条", color: 0xF59E0B },
    { key: "sauce", name: "肉酱", color: 0xB91C1C },
  ];

  constructor() {
    super("PlateScene");
  }

  init(data: { gameData: GameData }) {
    this.gameData = data.gameData || {
      ingredients: {},
      choppedItems: {},
      sauceMixed: false,
      layers: 0,
      baked: false,
      plate: false,
    };
  }

  preload() {
    this.decorationList.forEach((dec) => {
      const svg = this.createDecorationSVG(dec.color, dec.icon);
      this.load.image(`dec-${dec.key}`, svg);
    });
  }

  private createDecorationSVG(color: number, icon: string): string {
    const colorHex = "#" + color.toString(16).padStart(6, "0");
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70">
      <circle cx="35" cy="35" r="30" fill="${colorHex}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="35" y="42" font-size="28" text-anchor="middle" dominant-baseline="middle">${icon}</text>
    </svg>`;
    return createDataURL(svgContent);
  }

  private spawnConfetti(x: number, y: number, count: number, spread: number = 360): void {
    const colors = [0xFF6B67, 0xFCD34D, 0x22C55E, 0x60A5FA, 0xA78BFA];
    
    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = Math.random() * 8 + 4;
      const useRect = Math.random() > 0.5;

      let confetti: Phaser.GameObjects.Shape;
      if (useRect) {
        confetti = this.add.rectangle(x, y, size * 1.5, size, color);
        confetti.setAngle(Math.random() * 360);
      } else {
        confetti = this.add.circle(x, y, size / 2, color);
      }
      confetti.setAlpha(0.9);

      const angleRad = (Math.random() * spread - spread / 2) * (Math.PI / 180);
      const speed = Math.random() * 150 + 100;
      const vx = Math.cos(angleRad) * speed;
      const vy = Math.sin(angleRad) * speed;
      const rotateSpeed = (Math.random() - 0.5) * 720;

      this.tweens.add({
        targets: confetti,
        x: x + vx,
        y: y + vy + 200,
        alpha: 0,
        angle: confetti.angle + rotateSpeed,
        scale: 0.3,
        duration: 2000 + Math.random() * 1000,
        ease: "Quad.out",
        onComplete: () => {
          confetti.destroy();
        },
      });
    }
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 800, 600, 0xFAF5FF);

    this.titleText = this.add.text(centerX, 50, "第六步：装盘展示", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#7C3AED",
    }).setOrigin(0.5);

    this.instructionText = this.add.text(centerX, 90, "用美味的装饰品来装点你的烤宽面条！", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#8B5CF6",
    }).setOrigin(0.5);

    this.congratulationsText = this.add.text(centerX, 450, "", {
      fontSize: "28px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#22C55E",
      align: "center",
    }).setOrigin(0.5);

    const table = this.add.rectangle(centerX, centerY + 100, 500, 300, 0x8B4513);
    table.setStrokeStyle(10, 0x5D3A1E);

    const tablePattern = this.add.graphics();
    tablePattern.fillStyle(0xA0522D, 0.3);
    for (let i = 0; i < 5; i++) {
      tablePattern.fillRect(centerX - 250 + i * 100, centerY - 50, 50, 300);
    }

    this.plate = this.add.ellipse(centerX, centerY + 50, 350, 250, 0xF9FAFB);
    this.plate.setStrokeStyle(12, 0xE5E7EB);

    const plateInner = this.add.ellipse(centerX, centerY + 50, 320, 220, 0xFFFFFF);
    plateInner.setStrokeStyle(4, 0xF3F4F6);

    this.lasagna = this.add.rectangle(centerX, centerY + 50, 250, 180, 0xF59E0B);
    this.lasagna.setStrokeStyle(4, 0xD97706);
    this.lasagna.setInteractive({ useHandCursor: true });

    const layerHeight = 25;
    const startY = centerY + 50 + 70;

    for (let i = 0; i < this.layerInfo.length; i++) {
      const layer = this.layerInfo[i];
      const y = startY - i * layerHeight;

      const layerRect = this.add.rectangle(centerX, y, 240, 22, layer.color);
      layerRect.setAlpha(0.95);
      layerRect.setStrokeStyle(2, 0xFFFFFF, 0.5);

      this.lasagnaLayers.push(layerRect);
    }

    const cheeseTop = this.add.rectangle(centerX, centerY - 35, 240, 25, 0xFDE68A);
    cheeseTop.setStrokeStyle(3, 0xF59E0B);

    this.add.circle(centerX - 80, centerY - 35, 15, 0xFBBF24, 0.5);
    this.add.circle(centerX + 50, centerY - 30, 12, 0xFBBF24, 0.4);
    this.add.circle(centerX - 10, centerY - 40, 18, 0xFBBF24, 0.3);

    const decorationPositions = [
      { x: centerX - 320, y: centerY - 100 },
      { x: centerX - 320, y: centerY },
      { x: centerX - 320, y: centerY + 100 },
      { x: centerX - 320, y: centerY + 200 },
    ];

    this.decorationList.forEach((dec, index) => {
      const pos = decorationPositions[index];

      const sprite = this.add.image(pos.x, pos.y, `dec-${dec.key}`);
      sprite.setScale(1.1);
      sprite.setInteractive({ useHandCursor: true, draggable: true });

      const text = this.add.text(pos.x, pos.y + 45, dec.name, {
        fontSize: "18px",
        fontFamily: "'Comic Sans MS', cursive",
        color: "#7C3AED",
      }).setOrigin(0.5);

      this.decorations.push({
        key: dec.key,
        name: dec.name,
        icon: dec.icon,
        color: dec.color,
        used: false,
        sprite,
        text,
      });
    });

    this.input.setDraggable(this.decorations.map((d) => d.sprite));

    this.input.on("dragstart", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      const decoration = this.decorations.find((d) => d.sprite === gameObject);
      if (decoration) {
        const usedCount = this.placedDecorations.filter((p) => p.key === decoration.key).length;
        if (usedCount >= 3) {
          gameObject.disableInteractive();
          return;
        }
      }

      this.tweens.add({
        targets: gameObject,
        scale: 1.3,
        duration: 100,
      });
    });

    this.input.on("drag", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
      gameObject.x = dragX;
      gameObject.y = dragY;
    });

    this.input.on("dragend", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      const decoration = this.decorations.find((d) => d.sprite === gameObject);
      if (!decoration) return;

      const onLasagna = this.isOnLasagna(gameObject.x, gameObject.y, centerX, centerY + 50);

      if (onLasagna) {
        this.placeDecoration(decoration, gameObject.x, gameObject.y);
      }

      const originalPos = this.decorationList.findIndex((d) => d.key === decoration.key);
      if (originalPos >= 0) {
        const positions = [
          { x: centerX - 320, y: centerY - 100 },
          { x: centerX - 320, y: centerY },
          { x: centerX - 320, y: centerY + 100 },
          { x: centerX - 320, y: centerY + 200 },
        ];

        this.tweens.add({
          targets: gameObject,
          x: positions[originalPos].x,
          y: positions[originalPos].y,
          scale: 1.1,
          duration: 300,
          ease: "Back.out",
        });
      }
    });

    this.restartButton = this.add.rectangle(centerX + 280, centerY + 100, 140, 55, 0x8B5CF6);
    this.restartButton.setStrokeStyle(4, 0x7C3AED);
    this.restartButton.setInteractive({ useHandCursor: true });

    this.restartText = this.add.text(centerX + 280, centerY + 100, "🔄 再玩一次", {
      fontSize: "20px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.shareButton = this.add.rectangle(centerX + 280, centerY + 180, 140, 55, 0x22C55E);
    this.shareButton.setStrokeStyle(4, 0x16A34A);
    this.shareButton.setInteractive({ useHandCursor: true });

    this.shareText = this.add.text(centerX + 280, centerY + 180, "📸 分享成果", {
      fontSize: "20px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.restartButton.on("pointerdown", () => {
      this.tweens.add({
        targets: this.restartButton,
        scale: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.scene.start("StartScene");
        },
      });
    });

    this.shareButton.on("pointerdown", () => {
      this.tweens.add({
        targets: this.shareButton,
        scale: 0.9,
        duration: 100,
        yoyo: true,
      });

      this.congratulationsText.setText("🎊 你的烤宽面条太棒了！\n小朋友一定会喜欢的！");
      this.congratulationsText.setColor("#22C55E");

      this.showCelebration();
    });

    this.add.text(centerX - 300, centerY - 180, "装饰品区", {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#7C3AED",
    }).setOrigin(0.5);

    this.add.text(centerX + 280, centerY - 50, "💡 提示：", {
      fontSize: "16px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#7C3AED",
    }).setOrigin(0.5);

    this.add.text(centerX + 280, centerY - 20, "把装饰品拖到烤宽\n面条上进行装饰！", {
      fontSize: "14px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#8B5CF6",
      align: "center",
    }).setOrigin(0.5);

    this.time.delayedCall(500, () => {
      this.showInitialCelebration();
    });
  }

  private isOnLasagna(x: number, y: number, centerX: number, centerY: number): boolean {
    return Math.abs(x - centerX) < 120 && Math.abs(y - centerY) < 80;
  }

  private placeDecoration(decoration: Decoration, x: number, y: number): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    const clampedX = Phaser.Math.Clamp(x, centerX - 100, centerX + 100);
    const clampedY = Phaser.Math.Clamp(y, centerY - 60, centerY + 40);

    const placedIcon = this.add.text(clampedX, clampedY, decoration.icon, {
      fontSize: "28px",
    }).setOrigin(0.5);
    placedIcon.setAlpha(0);

    this.placedDecorations.push({
      key: decoration.key,
      icon: decoration.icon,
      sprite: placedIcon,
    });

    this.tweens.add({
      targets: placedIcon,
      alpha: 1,
      scale: 1.2,
      duration: 300,
      ease: "Back.out",
      yoyo: true,
    });

    this.instructionText.setText(`放了 ${decoration.name}！继续装饰你的烤宽面条吧！`);
    this.instructionText.setColor("#22C55E");

    const usedCount = this.placedDecorations.filter((p) => p.key === decoration.key).length;
    if (usedCount >= 3) {
      this.tweens.add({
        targets: [decoration.sprite, decoration.text],
        alpha: 0.5,
        duration: 300,
      });
      decoration.sprite.disableInteractive();
    }

    if (this.placedDecorations.length === 1) {
      this.congratulationsText.setText("开始装饰啦！真漂亮！");
      this.congratulationsText.setColor("#8B5CF6");
    }
  }

  private showInitialCelebration(): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.congratulationsText.setText("🎉 恭喜你！\n美味的烤宽面条做好了！");
    this.congratulationsText.setColor("#22C55E");

    this.spawnConfetti(centerX, centerY - 200, 50, 360);

    this.tweens.add({
      targets: [this.lasagna, ...this.lasagnaLayers],
      scale: 1.05,
      duration: 500,
      yoyo: true,
      repeat: 2,
      ease: "Sine.inOut",
    });
  }

  private showCelebration(): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.spawnConfetti(centerX, 0, 100, 140);

    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 200, () => {
        this.spawnConfetti(centerX, 0, 30, 140);
      });
    }

    this.tweens.add({
      targets: [this.plate, this.lasagna, ...this.lasagnaLayers, ...this.placedDecorations.map((d) => d.sprite)],
      scale: 1.1,
      duration: 300,
      yoyo: true,
      repeat: 3,
      ease: "Sine.inOut",
    });
  }
}
