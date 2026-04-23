import Phaser from "phaser";
import { GameData } from "@/game/types";
import { createDataURL } from "@/game/utils/base64";

interface LayerIngredient {
  key: string;
  name: string;
  icon: string;
  color: number;
  order: number;
  used: boolean;
  sprite: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.Text;
}

interface PlacedLayer {
  key: string;
  sprite: Phaser.GameObjects.Rectangle;
  text: Phaser.GameObjects.Text;
  icon: Phaser.GameObjects.Text;
}

export default class LayerScene extends Phaser.Scene {
  private gameData!: GameData;
  private ingredients: LayerIngredient[] = [];
  private placedLayers: PlacedLayer[] = [];
  private bakingDish!: Phaser.GameObjects.Rectangle;
  private dishInner!: Phaser.GameObjects.Rectangle;
  private nextButton!: Phaser.GameObjects.Rectangle;
  private nextText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private correctOrder: string[] = ["sauce", "noodles", "cheese", "sauce", "noodles", "cheese"];
  private currentLayerIndex: number = 0;

  private layerInfo = [
    { key: "sauce", name: "肉酱", icon: "🥫", color: 0xDC2626, order: 0 },
    { key: "noodles", name: "面条", icon: "🍝", color: 0xFCD34D, order: 1 },
    { key: "cheese", name: "奶酪", icon: "🧀", color: 0xFDE68A, order: 2 },
  ];

  constructor() {
    super("LayerScene");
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
    this.layerInfo.forEach((layer) => {
      const svg = this.createLayerSVG(layer.color, layer.icon);
      this.load.image(`layer-${layer.key}`, svg);
    });
  }

  private createLayerSVG(color: number, icon: string): string {
    const colorHex = "#" + color.toString(16).padStart(6, "0");
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80" viewBox="0 0 100 80">
      <rect x="5" y="5" width="90" height="70" rx="10" fill="${colorHex}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="50" y="50" font-size="36" text-anchor="middle" dominant-baseline="middle">${icon}</text>
    </svg>`;
    return createDataURL(svgContent);
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 800, 600, 0xDBEAFE);

    this.titleText = this.add.text(centerX, 50, "第四步：分层铺料", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#1E40AF",
    }).setOrigin(0.5);

    this.instructionText = this.add.text(centerX, 90, "按照正确的顺序把食材拖进烤盘！", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#3B82F6",
    }).setOrigin(0.5);

    this.hintText = this.add.text(centerX, 120, "提示：酱汁 → 面条 → 奶酪，重复两次！", {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#60A5FA",
    }).setOrigin(0.5);

    this.bakingDish = this.add.rectangle(centerX, centerY + 80, 400, 280, 0xA8A29E);
    this.bakingDish.setStrokeStyle(10, 0x78716C);
    this.bakingDish.setFillStyle(0xD6D3D1);

    this.dishInner = this.add.rectangle(centerX, centerY + 80, 380, 260, 0xF5F5F4);
    this.dishInner.setStrokeStyle(2, 0xA8A29E);

    this.add.text(centerX - 180, centerY + 220, "烤盘", {
      fontSize: "16px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#78716C",
    }).setOrigin(0.5);

    const ingredientPositions = [
      { x: centerX - 300, y: centerY - 50 },
      { x: centerX - 300, y: centerY + 50 },
      { x: centerX - 300, y: centerY + 150 },
    ];

    this.layerInfo.forEach((layer, index) => {
      const pos = ingredientPositions[index];

      const sprite = this.add.image(pos.x, pos.y, `layer-${layer.key}`);
      sprite.setScale(1.2);
      sprite.setInteractive({ useHandCursor: true, draggable: true });

      const text = this.add.text(pos.x, pos.y + 55, layer.name, {
        fontSize: "20px",
        fontFamily: "'Comic Sans MS', cursive",
        color: "#1E40AF",
      }).setOrigin(0.5);

      const countBg = this.add.circle(pos.x + 45, pos.y - 35, 20, 0x22C55E);
      const countText = this.add.text(pos.x + 45, pos.y - 35, "2", {
        fontSize: "18px",
        fontFamily: "'Comic Sans MS', cursive",
        color: "#FFFFFF",
      }).setOrigin(0.5);

      this.ingredients.push({
        key: layer.key,
        name: layer.name,
        icon: layer.icon,
        color: layer.color,
        order: layer.order,
        used: false,
        sprite,
        text,
      });
    });

    this.input.setDraggable(this.ingredients.map((i) => i.sprite));

    this.input.on("dragstart", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      const ingredient = this.ingredients.find((i) => i.sprite === gameObject);
      if (ingredient) {
        const usedCount = this.placedLayers.filter((l) => l.key === ingredient.key).length;
        if (usedCount >= 2) {
          gameObject.disableInteractive();
          return;
        }
      }

      this.tweens.add({
        targets: gameObject,
        scale: 1.4,
        duration: 100,
      });
    });

    this.input.on("drag", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
      gameObject.x = dragX;
      gameObject.y = dragY;
    });

    this.input.on("dragend", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      const ingredient = this.ingredients.find((i) => i.sprite === gameObject);
      if (!ingredient) return;

      const usedCount = this.placedLayers.filter((l) => l.key === ingredient.key).length;

      const inDish = this.isInDish(gameObject.x, gameObject.y, centerX, centerY + 80);

      if (inDish && usedCount < 2) {
        const expectedKey = this.correctOrder[this.currentLayerIndex];

        if (ingredient.key === expectedKey) {
          this.placeLayer(ingredient);
        } else {
          this.showWrongLayerHint(ingredient);
        }
      }

      this.tweens.add({
        targets: gameObject,
        x: ingredient.sprite.x,
        y: ingredient.sprite.y,
        scale: 1.2,
        duration: 300,
        ease: "Back.out",
      });
    });

    this.nextButton = this.add.rectangle(centerX + 280, centerY + 200, 120, 50, 0x9CA3AF);
    this.nextButton.setStrokeStyle(3, 0x6B7280);
    this.nextText = this.add.text(centerX + 280, centerY + 200, "下一步", {
      fontSize: "20px",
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
          this.gameData.layers = this.placedLayers.length;
          this.scene.start("BakeScene", { gameData: this.gameData });
        },
      });
    });

    this.add.text(centerX + 280, centerY - 150, "当前进度", {
      fontSize: "16px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#1E40AF",
    }).setOrigin(0.5);

    this.add.text(centerX - 300, centerY - 150, "食材区", {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#1E40AF",
    }).setOrigin(0.5);
  }

  private isInDish(x: number, y: number, dishX: number, dishY: number): boolean {
    return Math.abs(x - dishX) < 180 && Math.abs(y - dishY) < 120;
  }

  private placeLayer(ingredient: LayerIngredient): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    const layerHeight = 40;
    const startY = centerY + 80 + 100;
    const currentY = startY - this.currentLayerIndex * layerHeight;

    const layerSprite = this.add.rectangle(centerX, currentY, 360, 35, ingredient.color);
    layerSprite.setAlpha(0);
    layerSprite.setStrokeStyle(2, 0xFFFFFF);

    const layerIcon = this.add.text(centerX - 160, currentY, ingredient.icon, {
      fontSize: "24px",
    }).setOrigin(0.5);
    layerIcon.setAlpha(0);

    const layerText = this.add.text(centerX, currentY, ingredient.name, {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);
    layerText.setAlpha(0);

    this.placedLayers.push({
      key: ingredient.key,
      sprite: layerSprite,
      text: layerText,
      icon: layerIcon,
    });

    this.tweens.add({
      targets: [layerSprite, layerText, layerIcon],
      alpha: 1,
      y: "-=10",
      duration: 300,
      ease: "Back.out",
    });

    this.currentLayerIndex++;

    const usedCount = this.placedLayers.filter((l) => l.key === ingredient.key).length;
    this.instructionText.setText(`${ingredient.name} 放好了！还需要放 ${this.correctOrder.length - this.currentLayerIndex} 层`);
    this.instructionText.setColor("#22C55E");

    if (usedCount >= 2) {
      this.tweens.add({
        targets: [ingredient.sprite, ingredient.text],
        alpha: 0.5,
        duration: 300,
      });
      ingredient.sprite.disableInteractive();
    }

    if (this.currentLayerIndex === this.correctOrder.length) {
      this.gameData.layers = this.placedLayers.length;
      this.instructionText.setText("太棒了！所有层都铺好了！");
      this.instructionText.setColor("#22C55E");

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

  private showWrongLayerHint(ingredient: LayerIngredient): void {
    const expectedKey = this.correctOrder[this.currentLayerIndex];
    const expectedIngredient = this.layerInfo.find((i) => i.key === expectedKey);

    this.instructionText.setText(`哎呀！现在应该放 ${expectedIngredient?.name}，不是 ${ingredient.name}`);
    this.instructionText.setColor("#EF4444");

    const centerX = this.cameras.main.centerX;
    const wrongIcon = this.add.text(centerX, this.cameras.main.centerY, "❌", {
      fontSize: "80px",
    }).setOrigin(0.5);

    this.tweens.add({
      targets: wrongIcon,
      alpha: 0,
      scale: 1.5,
      duration: 500,
      onComplete: () => {
        wrongIcon.destroy();
      },
    });

    this.time.delayedCall(1500, () => {
      this.instructionText.setText("按照正确的顺序把食材拖进烤盘！");
      this.instructionText.setColor("#3B82F6");
    });
  }
}
