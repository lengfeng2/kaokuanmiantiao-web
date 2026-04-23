import Phaser from "phaser";
import { GameData } from "@/game/types";
import { createDataURL } from "@/game/utils/base64";

interface IngredientDrop {
  key: string;
  name: string;
  icon: string;
  color: number;
  added: boolean;
  sprite: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.Text;
}

interface MixParticle {
  sprite: Phaser.GameObjects.Circle;
  angle: number;
  speed: number;
  distance: number;
}

export default class MixScene extends Phaser.Scene {
  private gameData!: GameData;
  private ingredients: IngredientDrop[] = [];
  private mixParticles: MixParticle[] = [];
  private bowl!: Phaser.GameObjects.Ellipse;
  private bowlInner!: Phaser.GameObjects.Ellipse;
  private spoon!: Phaser.GameObjects.Image;
  private nextButton!: Phaser.GameObjects.Rectangle;
  private nextText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private progressBar!: Phaser.GameObjects.Rectangle;
  private progressFill!: Phaser.GameObjects.Rectangle;

  private isDragging: boolean = false;
  private lastAngle: number = 0;
  private totalRotation: number = 0;
  private requiredRotation: number = 10 * 360;
  private isMixing: boolean = false;
  private allIngredientsAdded: boolean = false;

  private ingredientList = [
    { key: "tomato", name: "番茄", icon: "🍅", color: 0xDC2626 },
    { key: "onion", name: "洋葱", icon: "🧅", color: 0xD1D5DB },
    { key: "garlic", name: "大蒜", icon: "🧄", color: 0xF3F4F6 },
    { key: "beef", name: "牛肉", icon: "🥩", color: 0xB91C1C },
  ];

  constructor() {
    super("MixScene");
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
    const spoonSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="150" viewBox="0 0 60 150">
        <rect x="22" y="60" width="16" height="85" rx="8" fill="#8B4513"/>
        <ellipse cx="30" cy="30" rx="25" ry="28" fill="#C0C0C0"/>
        <ellipse cx="30" cy="28" rx="20" ry="22" fill="#D3D3D3"/>
        <ellipse cx="25" cy="22" rx="8" ry="10" fill="#FFFFFF" opacity="0.4"/>
      </svg>`;
    this.load.image("spoon", createDataURL(spoonSVG));

    this.ingredientList.forEach((ing) => {
      const svg = this.createIngredientSVG(ing.color, ing.icon);
      this.load.image(`mix-${ing.key}`, svg);
    });
  }

  private createIngredientSVG(color: number, icon: string): string {
    const colorHex = "#" + color.toString(16).padStart(6, "0");
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
      <circle cx="40" cy="40" r="35" fill="${colorHex}" stroke="#FFFFFF" stroke-width="3"/>
      <text x="40" y="48" font-size="32" text-anchor="middle" dominant-baseline="middle">${icon}</text>
    </svg>`;
    return createDataURL(svgContent);
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 800, 600, 0xFEF3C7);

    this.titleText = this.add.text(centerX, 50, "第三步：搅拌酱料", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
    }).setOrigin(0.5);

    this.instructionText = this.add.text(centerX, 90, "先把食材拖进碗里，然后用勺子搅拌！", {
      fontSize: "22px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#D97706",
    }).setOrigin(0.5);

    this.bowl = this.add.ellipse(centerX, centerY + 50, 300, 150, 0xE5E7EB);
    this.bowl.setStrokeStyle(8, 0x9CA3AF);

    this.bowlInner = this.add.ellipse(centerX, centerY + 50, 270, 120, 0xF3F4F6);
    this.bowlInner.setStrokeStyle(4, 0xD1D5DB);

    this.add.ellipse(centerX, centerY + 110, 280, 30, 0xF9FAFB);
    this.add.ellipse(centerX, centerY + 110, 280, 30).setStrokeStyle(2, 0xE5E7EB);

    this.spoon = this.add.image(centerX + 150, centerY - 50, "spoon");
    this.spoon.setScale(1.2);
    this.spoon.setAngle(30);
    this.spoon.setInteractive({ useHandCursor: true, draggable: true });

    const ingredientPositions = [
      { x: centerX - 320, y: centerY - 100 },
      { x: centerX - 320, y: centerY },
      { x: centerX - 320, y: centerY + 100 },
      { x: centerX - 320, y: centerY + 200 },
    ];

    this.ingredientList.forEach((ing, index) => {
      const pos = ingredientPositions[index];

      const sprite = this.add.image(pos.x, pos.y, `mix-${ing.key}`);
      sprite.setScale(1.1);
      sprite.setInteractive({ useHandCursor: true, draggable: true });

      const text = this.add.text(pos.x, pos.y + 50, ing.name, {
        fontSize: "18px",
        fontFamily: "'Comic Sans MS', cursive",
        color: "#92400E",
      }).setOrigin(0.5);

      this.ingredients.push({
        key: ing.key,
        name: ing.name,
        icon: ing.icon,
        color: ing.color,
        added: false,
        sprite,
        text,
      });
    });

    this.input.setDraggable(this.spoon);

    this.input.on("dragstart", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (gameObject === this.spoon) {
        this.isDragging = true;
        this.lastAngle = Phaser.Math.Angle.Between(
          centerX,
          centerY + 50,
          pointer.x,
          pointer.y
        );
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

      if (gameObject === this.spoon && this.isDragging && this.allIngredientsAdded) {
        const currentAngle = Phaser.Math.Angle.Between(
          centerX,
          centerY + 50,
          dragX,
          dragY
        );

        let delta = currentAngle - this.lastAngle;
        if (delta > Math.PI) delta -= 2 * Math.PI;
        if (delta < -Math.PI) delta += 2 * Math.PI;

        this.totalRotation += Math.abs(delta);
        this.lastAngle = currentAngle;

        this.spoon.setAngle(currentAngle * Phaser.Math.RAD_TO_DEG + 90);

        this.updateMixAnimation();
        this.updateProgress();
      }
    });

    this.input.on("dragend", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      this.tweens.add({
        targets: gameObject,
        scale: 1.2,
        duration: 100,
      });

      if (gameObject !== this.spoon) {
        const distance = Phaser.Math.Distance.Between(
          gameObject.x,
          gameObject.y,
          centerX,
          centerY + 50
        );

        const ingredient = this.ingredients.find((i) => i.sprite === gameObject);
        if (ingredient && !ingredient.added && distance < 150) {
          this.addIngredient(ingredient);
        }
      }

      this.isDragging = false;
    });

    this.progressBar = this.add.rectangle(centerX + 280, centerY, 30, 250, 0xE5E7EB);
    this.progressBar.setStrokeStyle(3, 0x9CA3AF);
    this.progressFill = this.add.rectangle(
      centerX + 280,
      centerY + 125,
      24,
      0,
      0x22C55E
    );
    this.progressFill.setOrigin(0.5, 1);

    this.progressText = this.add.text(centerX + 280, centerY - 150, "0%", {
      fontSize: "24px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#22C55E",
    }).setOrigin(0.5);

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
          this.scene.start("LayerScene", { gameData: this.gameData });
        },
      });
    });

    this.add.text(centerX - 280, centerY - 180, "💡 提示：把左边的食材拖进碗里，\n然后用勺子沿着碗边搅拌！", {
      fontSize: "14px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
      align: "center",
    }).setOrigin(0.5);
  }

  private addIngredient(ingredient: IngredientDrop): void {
    ingredient.added = true;

    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.tweens.add({
      targets: [ingredient.sprite, ingredient.text],
      alpha: 0,
      scale: 0,
      duration: 300,
      onComplete: () => {
        ingredient.sprite.setVisible(false);
        ingredient.text.setVisible(false);
      },
    });

    const particle = this.add.circle(
      centerX + (Math.random() - 0.5) * 100,
      centerY + 50 + (Math.random() - 0.5) * 50,
      15 + Math.random() * 10,
      ingredient.color
    );
    particle.setAlpha(0.8);

    this.mixParticles.push({
      sprite: particle,
      angle: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.02,
      distance: 30 + Math.random() * 80,
    });

    const addedCount = this.ingredients.filter((i) => i.added).length;

    if (addedCount === this.ingredients.length) {
      this.allIngredientsAdded = true;
      this.instructionText.setText("太棒了！现在用勺子搅拌酱料吧！");
      this.instructionText.setColor("#22C55E");

      this.tweens.add({
        targets: this.spoon,
        x: centerX + 100,
        y: centerY,
        duration: 500,
        ease: "Quad.out",
      });
    } else {
      this.instructionText.setText(`${ingredient.name} 加好了！还需要加 ${this.ingredients.length - addedCount} 个食材`);
    }
  }

  private updateMixAnimation(): void {
    if (!this.isMixing) return;

    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.mixParticles.forEach((particle) => {
      particle.angle += particle.speed;
      particle.sprite.x = centerX + Math.cos(particle.angle) * particle.distance;
      particle.sprite.y = centerY + 50 + Math.sin(particle.angle) * (particle.distance * 0.4);
    });
  }

  private updateProgress(): void {
    const progress = Math.min(this.totalRotation / this.requiredRotation, 1);
    const progressPercent = Math.round(progress * 100);

    this.progressText.setText(`${progressPercent}%`);
    this.progressFill.height = progress * 246;

    if (progress > 0.3 && !this.isMixing) {
      this.isMixing = true;
      this.bowlInner.setFillStyle(0xFCA5A5);
    }

    if (progress > 0.6) {
      this.bowlInner.setFillStyle(0xF87171);
    }

    if (progress >= 1) {
      this.gameData.sauceMixed = true;
      this.instructionText.setText("酱料搅拌完成！太棒了！");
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

      this.bowlInner.setFillStyle(0xDC2626);
    }
  }
}
