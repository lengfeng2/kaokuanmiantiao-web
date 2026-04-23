import Phaser from "phaser";
import { INGREDIENTS, GameData } from "@/game/types";
import { createDataURL } from "@/game/utils/base64";

interface IngredientSprite {
  key: string;
  sprite: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.Text;
  glow: Phaser.GameObjects.Graphics;
  collected: boolean;
}

export default class PrepareScene extends Phaser.Scene {
  private gameData: GameData = {
    ingredients: {},
    choppedItems: {},
    sauceMixed: false,
    layers: 0,
    baked: false,
    plate: false,
  };

  private ingredientSprites: IngredientSprite[] = [];
  private collectedBox: Phaser.GameObjects.Rectangle[] = [];
  private collectedIcons: Phaser.GameObjects.Text[] = [];
  private nextButton!: Phaser.GameObjects.Rectangle;
  private nextText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;

  private ingredientIcons: { [key: string]: string } = {
    dough: "🍞",
    beef: "🥩",
    tomato: "🍅",
    cheese: "🧀",
    onion: "🧅",
    garlic: "🧄",
  };

  private ingredientColors: { [key: string]: number } = {
    dough: 0xFDE68A,
    beef: 0xFCA5A5,
    tomato: 0xF87171,
    cheese: 0xFCD34D,
    onion: 0xE5E7EB,
    garlic: 0xF3F4F6,
  };

  constructor() {
    super("PrepareScene");
  }

  preload() {
    INGREDIENTS.forEach((ingredient, index) => {
      const color = this.getColorHex(this.ingredientColors[ingredient.key]);
      const svg = this.createIngredientSVG(color, this.ingredientIcons[ingredient.key]);
      this.load.image(`ingredient-${ingredient.key}`, svg);
    });
  }

  private createIngredientSVG(color: string, icon: string): string {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="45" fill="${color}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="50" y="60" font-size="40" text-anchor="middle" dominant-baseline="middle">${icon}</text>
    </svg>`;
    return createDataURL(svgContent);
  }

  private getColorHex(color: number): string {
    return "#" + color.toString(16).padStart(6, "0");
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 800, 600, 0xFFFBEB);

    this.titleText = this.add.text(centerX, 60, "第一步：准备食材", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
    }).setOrigin(0.5);

    this.instructionText = this.add.text(centerX, 100, "点击收集所有食材！", {
      fontSize: "24px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#D97706",
    }).setOrigin(0.5);

    const collectedArea = this.add.rectangle(centerX, centerY + 200, 700, 120, 0xFFFFFF, 0.8);
    collectedArea.setStrokeStyle(3, 0xFCD34D);

    this.add.text(centerX - 300, centerY + 150, "已收集：", {
      fontSize: "20px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
    });

    const startX = centerX - 200;
    for (let i = 0; i < INGREDIENTS.length; i++) {
      const box = this.add.rectangle(startX + i * 80, centerY + 200, 60, 60, 0xE5E7EB, 0.5);
      box.setStrokeStyle(2, 0xD1D5DB);
      this.collectedBox.push(box);

      const icon = this.add.text(startX + i * 80, centerY + 200, "", {
        fontSize: "32px",
      }).setOrigin(0.5).setAlpha(0);
      this.collectedIcons.push(icon);
    }

    const positions = [
      { x: centerX - 200, y: centerY - 80 },
      { x: centerX, y: centerY - 80 },
      { x: centerX + 200, y: centerY - 80 },
      { x: centerX - 100, y: centerY + 40 },
      { x: centerX + 100, y: centerY + 40 },
      { x: centerX, y: centerY + 40 },
    ];

    INGREDIENTS.forEach((ingredient, index) => {
      const pos = positions[index];

      const glow = this.add.graphics();
      glow.fillStyle(this.ingredientColors[ingredient.key], 0.3);
      glow.fillCircle(pos.x, pos.y, 60);
      glow.setAlpha(0);

      const sprite = this.add.image(pos.x, pos.y, `ingredient-${ingredient.key}`);
      sprite.setScale(1.2);
      sprite.setInteractive({ useHandCursor: true });

      const text = this.add.text(pos.x, pos.y + 70, ingredient.name, {
        fontSize: "18px",
        fontFamily: "'Comic Sans MS', cursive",
        color: "#92400E",
      }).setOrigin(0.5);

      this.ingredientSprites.push({
        key: ingredient.key,
        sprite,
        text,
        glow,
        collected: false,
      });

      this.gameData.ingredients[ingredient.key] = false;

      sprite.on("pointerdown", () => {
        this.collectIngredient(index);
      });

      sprite.on("pointerover", () => {
        if (!this.ingredientSprites[index].collected) {
          this.tweens.add({
            targets: sprite,
            scale: 1.4,
            duration: 200,
          });
        }
      });

      sprite.on("pointerout", () => {
        if (!this.ingredientSprites[index].collected) {
          this.tweens.add({
            targets: sprite,
            scale: 1.2,
            duration: 200,
          });
        }
      });

      this.tweens.add({
        targets: [sprite, glow],
        yoyo: true,
        repeat: -1,
        scale: {
          getStart: () => sprite.scale * 1.05,
          getEnd: () => sprite.scale,
        },
        duration: 1000 + index * 100,
        ease: "Sine.inOut",
      });
    });

    this.nextButton = this.add.rectangle(centerX + 280, centerY + 200, 100, 50, 0x9CA3AF);
    this.nextButton.setStrokeStyle(3, 0x6B7280);
    this.nextText = this.add.text(centerX + 280, centerY + 200, "下一步", {
      fontSize: "18px",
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
          this.scene.start("ChopScene", { gameData: this.gameData });
        },
      });
    });

    this.add.text(centerX - 350, centerY + 200, "💡", {
      fontSize: "32px",
    }).setOrigin(0.5);

    this.add.text(centerX - 280, centerY + 220, "提示：点击食材来收集它们", {
      fontSize: "14px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
    });
  }

  private collectIngredient(index: number): void {
    const ingredient = this.ingredientSprites[index];
    if (ingredient.collected) return;

    ingredient.collected = true;
    this.gameData.ingredients[ingredient.key] = true;

    this.tweens.add({
      targets: [ingredient.sprite, ingredient.text],
      scale: 0,
      alpha: 0,
      duration: 300,
      ease: "Back.in",
      onComplete: () => {
        ingredient.sprite.setVisible(false);
        ingredient.text.setVisible(false);
      },
    });

    const icon = this.collectedIcons[index];
    const iconText = this.ingredientIcons[ingredient.key];
    icon.setText(iconText);

    this.tweens.add({
      targets: icon,
      alpha: 1,
      scale: 1.3,
      duration: 300,
      ease: "Back.out",
      onComplete: () => {
        this.tweens.add({
          targets: icon,
          scale: 1,
          duration: 200,
        });
      },
    });

    this.tweens.add({
      targets: this.collectedBox[index],
      scale: 1.1,
      duration: 150,
      yoyo: true,
    });

    const collectedCount = Object.values(this.gameData.ingredients).filter(Boolean).length;

    if (collectedCount === INGREDIENTS.length) {
      this.instructionText.setText("太棒了！所有食材都收集好了！");
      this.instructionText.setColor("#22C55E");

      this.tweens.add({
        targets: this.titleText,
        scale: 1.1,
        duration: 200,
        yoyo: true,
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
    } else {
      this.instructionText.setText(`还需要收集 ${INGREDIENTS.length - collectedCount} 个食材！`);
    }
  }
}
