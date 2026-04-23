import Phaser from "phaser";
import { CHOP_ITEMS, GameData } from "@/game/types";
import { createDataURL } from "@/game/utils/base64";

interface ChopItem {
  key: string;
  name: string;
  sprite: Phaser.GameObjects.Image;
  pieces: Phaser.GameObjects.Image[];
  text: Phaser.GameObjects.Text;
  chopped: boolean;
  chopCount: number;
  requiredChops: number;
  progressBar: Phaser.GameObjects.Rectangle;
  progressFill: Phaser.GameObjects.Rectangle;
}

export default class ChopScene extends Phaser.Scene {
  private gameData!: GameData;
  private chopItems: ChopItem[] = [];
  private knife!: Phaser.GameObjects.Image;
  private cuttingBoard!: Phaser.GameObjects.Rectangle;
  private nextButton!: Phaser.GameObjects.Rectangle;
  private nextText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private selectedItem: ChopItem | null = null;

  private itemInfo: { [key: string]: { name: string; color: number; icon: string } } = {
    beef: { name: "牛肉", color: 0xF87171, icon: "🥩" },
    tomato: { name: "番茄", color: 0xDC2626, icon: "🍅" },
    onion: { name: "洋葱", color: 0xE5E7EB, icon: "🧅" },
    garlic: { name: "大蒜", color: 0xF3F4F6, icon: "🧄" },
  };

  constructor() {
    super("ChopScene");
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
    const knifeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="120" viewBox="0 0 80 120">
        <rect x="30" y="80" width="20" height="35" rx="5" fill="#8B4513"/>
        <rect x="25" y="75" width="30" height="10" rx="3" fill="#A0522D"/>
        <polygon points="40,5 55,75 25,75" fill="#C0C0C0"/>
        <polygon points="40,5 50,75 40,70" fill="#D3D3D3"/>
        <rect x="35" y="10" width="5" height="55" fill="#FFFFFF" opacity="0.3"/>
      </svg>`;
    this.load.image("knife", createDataURL(knifeSVG));

    CHOP_ITEMS.forEach((key) => {
      const info = this.itemInfo[key];
      const svg = this.createItemSVG(info.color, info.icon);
      this.load.image(`chop-${key}`, svg);
    });
  }

  private createItemSVG(color: number, icon: string): string {
    const colorHex = "#" + color.toString(16).padStart(6, "0");
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
      <ellipse cx="50" cy="50" rx="40" ry="35" fill="${colorHex}" stroke="#FFFFFF" stroke-width="2"/>
      <text x="50" y="55" font-size="36" text-anchor="middle" dominant-baseline="middle">${icon}</text>
    </svg>`;
    return createDataURL(svgContent);
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 800, 600, 0xDCFCE7);

    this.titleText = this.add.text(centerX, 50, "第二步：切配食材", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#166534",
    }).setOrigin(0.5);

    this.instructionText = this.add.text(centerX, 90, "选择食材，然后点击砧板切碎它们！", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#15803D",
    }).setOrigin(0.5);

    this.cuttingBoard = this.add.rectangle(centerX, centerY + 50, 400, 200, 0xA0522D);
    this.cuttingBoard.setStrokeStyle(8, 0x8B4513);
    this.add.ellipse(centerX - 150, centerY + 50, 10, 15, 0x6B4423, 0.3);
    this.add.ellipse(centerX + 100, centerY - 20, 8, 12, 0x6B4423, 0.3);
    this.add.ellipse(centerX - 50, centerY + 120, 12, 18, 0x6B4423, 0.3);

    this.knife = this.add.image(centerX + 180, centerY + 100, "knife");
    this.knife.setScale(0.8);
    this.knife.setOrigin(0.5, 0.9);

    const positions = [
      { x: centerX - 250, y: centerY - 120 },
      { x: centerX - 100, y: centerY - 120 },
      { x: centerX + 50, y: centerY - 120 },
      { x: centerX + 200, y: centerY - 120 },
    ];

    CHOP_ITEMS.forEach((key, index) => {
      const pos = positions[index];
      const info = this.itemInfo[key];

      const sprite = this.add.image(pos.x, pos.y, `chop-${key}`);
      sprite.setScale(1.1);
      sprite.setInteractive({ useHandCursor: true });

      const text = this.add.text(pos.x, pos.y + 60, info.name, {
        fontSize: "18px",
        fontFamily: "'Comic Sans MS', cursive",
        color: "#166534",
      }).setOrigin(0.5);

      const progressBar = this.add.rectangle(pos.x, pos.y + 85, 80, 12, 0xD1D5DB);
      progressBar.setStrokeStyle(2, 0x9CA3AF);

      const progressFill = this.add.rectangle(pos.x - 38, pos.y + 85, 0, 8, 0x22C55E);
      progressFill.setOrigin(0, 0.5);

      const item: ChopItem = {
        key,
        name: info.name,
        sprite,
        pieces: [],
        text,
        chopped: false,
        chopCount: 0,
        requiredChops: 5,
        progressBar,
        progressFill,
      };

      this.chopItems.push(item);
      this.gameData.choppedItems[key] = false;

      sprite.on("pointerdown", () => {
        this.selectItem(item);
      });

      sprite.on("pointerover", () => {
        if (!item.chopped && this.selectedItem !== item) {
          this.tweens.add({
            targets: sprite,
            scale: 1.3,
            duration: 200,
          });
        }
      });

      sprite.on("pointerout", () => {
        if (!item.chopped && this.selectedItem !== item) {
          this.tweens.add({
            targets: sprite,
            scale: 1.1,
            duration: 200,
          });
        }
      });
    });

    this.cuttingBoard.setInteractive({ useHandCursor: true });
    this.cuttingBoard.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.selectedItem && !this.selectedItem.chopped) {
        this.chopItem(this.selectedItem, pointer.x, pointer.y);
      }
    });

    this.nextButton = this.add.rectangle(centerX, centerY + 220, 150, 55, 0x9CA3AF);
    this.nextButton.setStrokeStyle(3, 0x6B7280);
    this.nextText = this.add.text(centerX, centerY + 220, "下一步", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);
    this.nextButton.disableInteractive();

    this.nextButton.on("pointerdown", () => {
      this.tweens.add({
        targets: this.nextButton,
        scale: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.scene.start("MixScene", { gameData: this.gameData });
        },
      });
    });

    this.add.text(centerX - 300, centerY + 180, "💡 提示：先点击食材选中，再点击砧板切碎", {
      fontSize: "14px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#166534",
    });
  }

  private selectItem(item: ChopItem): void {
    if (item.chopped) return;

    this.chopItems.forEach((i) => {
      if (!i.chopped) {
        i.sprite.setScale(1.1);
        i.sprite.clearTint();
      }
    });

    this.selectedItem = item;
    item.sprite.setScale(1.3);
    item.sprite.setTint(0xBBF7D0);

    this.instructionText.setText(`已选中：${item.name} - 点击砧板切碎它！`);
  }

  private spawnChopParticles(x: number, y: number, color: number): void {
    const particleCount = 5;
    
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.random() * 140 + 200) * (Math.PI / 180);
      const speed = Math.random() * 100 + 50;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = Math.random() * 8 + 4;

      const particle = this.add.circle(x, y, size, color);
      particle.setAlpha(0.8);

      this.tweens.add({
        targets: particle,
        x: x + vx,
        y: y + vy + 150,
        scale: 0,
        alpha: 0,
        duration: 800,
        ease: "Quad.out",
        onComplete: () => {
          particle.destroy();
        },
      });
    }
  }

  private chopItem(item: ChopItem, x: number, y: number): void {
    item.chopCount++;

    const info = this.itemInfo[item.key];
    this.spawnChopParticles(this.cuttingBoard.x, this.cuttingBoard.y, info.color);

    const angle = Math.random() * 60 - 30;
    this.tweens.add({
      targets: this.knife,
      angle: { from: 0, to: angle },
      duration: 100,
      yoyo: true,
      ease: "Quad.in",
    });

    const piece = this.add.image(
      this.cuttingBoard.x + (Math.random() - 0.5) * 200,
      this.cuttingBoard.y + (Math.random() - 0.5) * 100,
      `chop-${item.key}`
    );
    piece.setScale(0.2 + Math.random() * 0.1);
    piece.setAngle(Math.random() * 360);
    piece.setAlpha(0);
    item.pieces.push(piece);

    this.tweens.add({
      targets: piece,
      alpha: 1,
      scale: piece.scale * 1.2,
      duration: 200,
      ease: "Back.out",
    });

    const progress = Math.min(item.chopCount / item.requiredChops, 1);
    item.progressFill.width = 76 * progress;

    if (item.chopCount >= item.requiredChops) {
      item.chopped = true;
      this.gameData.choppedItems[item.key] = true;

      this.tweens.add({
        targets: item.sprite,
        scale: 0,
        alpha: 0,
        duration: 300,
        onComplete: () => {
          item.sprite.setVisible(false);
        },
      });

      this.tweens.add({
        targets: item.text,
        color: { from: "#166534", to: "#22C55E" },
        duration: 300,
      });

      item.progressFill.setFillStyle(0x22C55E);

      const choppedCount = Object.values(this.gameData.choppedItems).filter(Boolean).length;

      if (choppedCount === CHOP_ITEMS.length) {
        this.instructionText.setText("太棒了！所有食材都切好了！");
        this.instructionText.setColor("#22C55E");
        this.selectedItem = null;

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
      } else {
        this.instructionText.setText(`${item.name} 切好了！还剩 ${CHOP_ITEMS.length - choppedCount} 个食材`);
        this.selectedItem = null;
      }
    } else {
      this.instructionText.setText(`还需要切 ${item.requiredChops - item.chopCount} 次！`);
    }
  }
}
