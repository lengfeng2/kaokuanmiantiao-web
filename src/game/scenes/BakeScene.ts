import Phaser from "phaser";
import { GameData } from "@/game/types";
import { createDataURL } from "@/game/utils/base64";

interface LasagnaLayer {
  key: string;
  name: string;
  icon: string;
  color: number;
  originalY: number;
}

export default class BakeScene extends Phaser.Scene {
  private gameData!: GameData;
  private oven!: Phaser.GameObjects.Rectangle;
  private ovenDoor!: Phaser.GameObjects.Rectangle;
  private ovenGlass!: Phaser.GameObjects.Rectangle;
  private bakeButton!: Phaser.GameObjects.Rectangle;
  private bakeText!: Phaser.GameObjects.Text;
  private nextButton!: Phaser.GameObjects.Rectangle;
  private nextText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private temperatureText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private timerBar!: Phaser.GameObjects.Rectangle;
  private timerFill!: Phaser.GameObjects.Rectangle;
  private bakingDish!: Phaser.GameObjects.Rectangle;
  private dishLayers: Phaser.GameObjects.Rectangle[] = [];
  private dishLayerIcons: Phaser.GameObjects.Text[] = [];

  private isBaking: boolean = false;
  private bakeTime: number = 0;
  private totalBakeTime: number = 10;
  private temperature: number = 0;
  private targetTemperature: number = 180;
  private glowEffect!: Phaser.GameObjects.Graphics;
  private smokeTimer!: Phaser.Time.TimerEvent;

  private layerInfo = [
    { key: "sauce", name: "肉酱", icon: "🥫", color: 0xDC2626 },
    { key: "noodles", name: "面条", icon: "🍝", color: 0xFCD34D },
    { key: "cheese", name: "奶酪", icon: "🧀", color: 0xFDE68A },
    { key: "sauce", name: "肉酱", icon: "🥫", color: 0xDC2626 },
    { key: "noodles", name: "面条", icon: "🍝", color: 0xFCD34D },
    { key: "cheese", name: "奶酪", icon: "🧀", color: 0xFDE68A },
  ];

  constructor() {
    super("BakeScene");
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
    const ovenHandleSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="20" viewBox="0 0 100 20">
        <rect x="0" y="2" width="100" height="16" rx="8" fill="#4A4A4A"/>
        <rect x="5" y="6" width="90" height="8" rx="4" fill="#6B6B6B"/>
      </svg>`;
    this.load.image("oven-handle", createDataURL(ovenHandleSVG));
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 800, 600, 0xFEF2F2);

    this.titleText = this.add.text(centerX, 50, "第五步：烘烤", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#991B1B",
    }).setOrigin(0.5);

    this.instructionText = this.add.text(centerX, 90, "把烤盘放进烤箱，按下按钮开始烘烤！", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#DC2626",
    }).setOrigin(0.5);

    this.oven = this.add.rectangle(centerX, centerY + 50, 450, 350, 0x4A4A4A);
    this.oven.setStrokeStyle(12, 0x333333);

    this.ovenDoor = this.add.rectangle(centerX, centerY + 50, 420, 320, 0x3A3A3A);
    this.ovenDoor.setStrokeStyle(4, 0x555555);

    this.ovenGlass = this.add.rectangle(centerX, centerY + 50, 380, 280, 0x1A1A1A);
    this.ovenGlass.setAlpha(0.9);

    this.glowEffect = this.add.graphics();
    this.glowEffect.fillStyle(0xFF6B00, 0);
    this.glowEffect.fillEllipse(centerX, centerY + 50, 360, 260);

    const handle = this.add.image(centerX, centerY + 200, "oven-handle");
    handle.setScale(1.5);

    const knob1 = this.add.circle(centerX - 150, centerY - 120, 15, 0xD97706);
    const knob2 = this.add.circle(centerX + 150, centerY - 120, 15, 0xD97706);
    knob1.setStrokeStyle(3, 0x92400E);
    knob2.setStrokeStyle(3, 0x92400E);

    this.temperatureText = this.add.text(centerX - 100, centerY - 120, "温度: 0°C", {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.timeText = this.add.text(centerX + 100, centerY - 120, "时间: 0秒", {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.bakingDish = this.add.rectangle(centerX, centerY + 250, 300, 200, 0xD6D3D1);
    this.bakingDish.setStrokeStyle(8, 0xA8A29E);

    const layerHeight = 25;
    const startY = centerY + 250 + 80;

    for (let i = 0; i < this.layerInfo.length; i++) {
      const layer = this.layerInfo[i];
      const y = startY - i * layerHeight;

      const layerRect = this.add.rectangle(centerX, y, 280, 22, layer.color);
      layerRect.setStrokeStyle(2, 0xFFFFFF);

      const icon = this.add.text(centerX - 120, y, layer.icon, {
        fontSize: "18px",
      }).setOrigin(0.5);

      this.dishLayers.push(layerRect);
      this.dishLayerIcons.push(icon);
    }

    this.bakingDish.setInteractive({ useHandCursor: true });
    this.bakingDish.on("pointerdown", () => {
      if (!this.isBaking) {
        this.moveDishToOven();
      }
    });

    this.bakeButton = this.add.rectangle(centerX - 150, centerY + 230, 150, 60, 0xF59E0B);
    this.bakeButton.setStrokeStyle(4, 0xD97706);
    this.bakeButton.setInteractive({ useHandCursor: true });
    this.bakeButton.disableInteractive();

    this.bakeText = this.add.text(centerX - 150, centerY + 230, "🔥 开始烘烤", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.timerBar = this.add.rectangle(centerX + 150, centerY + 230, 180, 40, 0xE5E7EB);
    this.timerBar.setStrokeStyle(3, 0x9CA3AF);
    this.timerFill = this.add.rectangle(
      centerX + 150,
      centerY + 230,
      0,
      34,
      0x22C55E
    );
    this.timerFill.setOrigin(0.5, 0.5);

    this.nextButton = this.add.rectangle(centerX, centerY + 280, 150, 55, 0x9CA3AF);
    this.nextButton.setStrokeStyle(3, 0x6B7280);
    this.nextText = this.add.text(centerX, centerY + 280, "下一步", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);
    this.nextButton.disableInteractive();

    this.bakeButton.on("pointerdown", () => {
      if (!this.isBaking && this.bakeButton.input?.enabled) {
        this.startBaking();
      }
    });

    this.nextButton.on("pointerdown", () => {
      this.tweens.add({
        targets: this.nextButton,
        scale: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.gameData.baked = true;
          this.scene.start("PlateScene", { gameData: this.gameData });
        },
      });
    });

    this.add.text(centerX - 300, centerY + 230, "💡 提示：点击烤盘放进烤箱", {
      fontSize: "14px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#991B1B",
    });
  }

  private spawnSmoke(x: number, y: number): void {
    const colors = [0xFF6B00, 0xFFD700, 0xFF4500];
    
    for (let i = 0; i < 2; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = Math.random() * 10 + 5;
      const startX = x + (Math.random() - 0.5) * 50;
      const startY = y + (Math.random() - 0.5) * 30;

      const smoke = this.add.circle(startX, startY, size, color);
      smoke.setAlpha(0.6);

      this.tweens.add({
        targets: smoke,
        y: startY - Math.random() * 100 - 50,
        scale: 1.5,
        alpha: 0,
        duration: 1500 + Math.random() * 500,
        ease: "Quad.out",
        onComplete: () => {
          smoke.destroy();
        },
      });
    }
  }

  private startSmoke(): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.smokeTimer = this.time.addEvent({
      delay: 150,
      callback: () => {
        this.spawnSmoke(centerX, centerY);
      },
      loop: true,
    });
  }

  private stopSmoke(): void {
    if (this.smokeTimer) {
      this.smokeTimer.remove();
    }
  }

  private moveDishToOven(): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.bakingDish.disableInteractive();

    this.tweens.add({
      targets: [this.bakingDish, ...this.dishLayers, ...this.dishLayerIcons],
      y: "-=200",
      scale: 0.7,
      duration: 1000,
      ease: "Quad.inOut",
      onComplete: () => {
        this.ovenDoor.setAlpha(0.8);
        this.bakeButton.setInteractive({ useHandCursor: true });
        this.bakeButton.setFillStyle(0xEF4444);
        this.instructionText.setText("烤盘已放入烤箱，点击按钮开始烘烤！");
        this.instructionText.setColor("#22C55E");
      },
    });
  }

  private startBaking(): void {
    this.isBaking = true;
    this.bakeButton.disableInteractive();
    this.bakeButton.setFillStyle(0x9CA3AF);
    this.instructionText.setText("正在烘烤中... 等待美味出炉！");
    this.instructionText.setColor("#F59E0B");

    this.startSmoke();

    this.tweens.add({
      targets: this.glowEffect,
      alpha: { from: 0, to: 0.6 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    this.time.addEvent({
      delay: 100,
      callback: () => {
        this.bakeTime += 0.1;
        const progress = Math.min(this.bakeTime / this.totalBakeTime, 1);

        this.timeText.setText(`时间: ${Math.floor(this.bakeTime)}秒`);

        if (this.temperature < this.targetTemperature) {
          this.temperature += 5;
          if (this.temperature > this.targetTemperature) {
            this.temperature = this.targetTemperature;
          }
        }
        this.temperatureText.setText(`温度: ${this.temperature}°C`);

        this.timerFill.width = 174 * progress;

        if (this.temperature > 100) {
          this.dishLayers.forEach((layer) => {
            layer.setAlpha(0.9 + Math.random() * 0.1);
          });
        }

        if (progress >= 1) {
          this.finishBaking();
        }
      },
      repeat: this.totalBakeTime * 10,
    });
  }

  private finishBaking(): void {
    this.isBaking = false;
    this.stopSmoke();

    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.tweens.add({
      targets: this.glowEffect,
      alpha: 0,
      duration: 500,
    });

    this.ovenDoor.setAlpha(0.3);

    this.tweens.add({
      targets: [this.bakingDish, ...this.dishLayers, ...this.dishLayerIcons],
      y: "+=200",
      scale: 1,
      duration: 1000,
      ease: "Quad.out",
      onComplete: () => {
        this.dishLayers.forEach((layer) => {
          layer.setStrokeStyle(3, 0xF59E0B);
        });
      },
    });

    this.instructionText.setText("🎉 烤宽面条烤好了！变成金黄色啦！");
    this.instructionText.setColor("#22C55E");
    this.instructionText.setFontSize("26px");

    const finishedIcon = this.add.text(centerX, centerY - 50, "✨", {
      fontSize: "60px",
    }).setOrigin(0.5);
    finishedIcon.setAlpha(0);

    this.tweens.add({
      targets: finishedIcon,
      alpha: 1,
      scale: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    this.nextButton.setFillStyle(0x22C55E);
    this.nextButton.setStrokeStyle(3, 0x16A34A);
    this.nextButton.setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: [this.nextButton, this.nextText],
      scale: 1.1,
      duration: 200,
      yoyo: true,
      repeat: -1,
    });
  }
}
