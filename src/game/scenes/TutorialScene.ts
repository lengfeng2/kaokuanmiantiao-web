import Phaser from "phaser";

interface TutorialStep {
  title: string;
  description: string;
  icon: string;
  color: number;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: "第一步：准备食材",
    description: "让我们先准备好所有需要的食材！\n点击闪烁的食材来收集它们。",
    icon: "🥬",
    color: 0x4ADE80,
  },
  {
    title: "第二步：切配食材",
    description: "把食材切成小块！\n点击食材来切碎它们。",
    icon: "🔪",
    color: 0xF87171,
  },
  {
    title: "第三步：搅拌酱料",
    description: "让我们来制作美味的酱料！\n按住并拖动来搅拌食材。",
    icon: "🥣",
    color: 0xFBBF24,
  },
  {
    title: "第四步：分层铺料",
    description: "按照正确的顺序铺放食材！\n从底部开始一层层堆叠。",
    icon: "📦",
    color: 0x60A5FA,
  },
  {
    title: "第五步：烘烤",
    description: "把烤宽面条放进烤箱！\n等待它变成金黄色。",
    icon: "🔥",
    color: 0xFB923C,
  },
  {
    title: "第六步：装盘展示",
    description: "你的烤宽面条做好啦！\n装饰一下，然后品尝美味！",
    icon: "🍽️",
    color: 0xA78BFA,
  },
];

export default class TutorialScene extends Phaser.Scene {
  private currentStep: number = 0;
  private stepText!: Phaser.GameObjects.Text;
  private descriptionText!: Phaser.GameObjects.Text;
  private iconText!: Phaser.GameObjects.Text;
  private nextButton!: Phaser.GameObjects.Rectangle;
  private nextText!: Phaser.GameObjects.Text;
  private prevButton!: Phaser.GameObjects.Rectangle;
  private prevText!: Phaser.GameObjects.Text;
  private progressDots: Phaser.GameObjects.Ellipse[] = [];
  private chefImage!: Phaser.GameObjects.Image;

  constructor() {
    super("TutorialScene");
  }

  preload() {
    this.load.image("chef-happy", "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSIjRkVGM0M3Ii8+CjxjaXJjbGUgY3g9Ijc1IiBjeT0iOTAiIHI9IjM3IiBmaWxsPSIjRkZFNEI2Ii8+CjxlbGxpcHNlIGN4PSI3NSIgY3k9IjUyIiByeD0iNDAiIHJ5PSIyNiIgZmlsbD0iI0ZGRkZGRiIvPgo8cmVjdCB4PSI1NSIgeT0iNDUiIHdpZHRoPSI0MCIgaGVpZ2h0PSIxNSIgZmlsbD0iI0ZGRkZGRiIvPgo8Y2lyY2xlIGN4PSI2MyIgY3k9Ijg2IiByPSI0IiBmaWxsPSIjMzMzMzMzIi8+CjxjaXJjbGUgY3g9Ijg3IiBjeT0iODYiIHI9IjQiIGZpbGw9IiMzMzMzMzMiLz4KPHBhdGggZD0iTTYzIDEwMSBRNzUgMTE2IDg3IDEwMSIgc3Ryb2tlPSIjMzMzMzMzIiBzdHJva2Utd2lkdGg9IjMiIGZpbGw9Im5vbmUiLz4KPGNpcmNsZSBjeD0iNTUiIGN5PSI5NSIgcj0iNiIgZmlsbD0iI0ZGOEM4QyIvPgo8Y2lyY2xlIGN4PSI5NSIgY3k9Ijk1IiByPSI2IiBmaWxsPSIjRkY4QzhDIi8+Cjwvc3ZnPg==");
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.rectangle(centerX, centerY, 700, 450, 0xFFFFFF, 0.9);
    this.add.rectangle(centerX, centerY, 700, 450).setStrokeStyle(4, 0xFCD34D);

    this.chefImage = this.add.image(centerX - 280, centerY - 100, "chef-happy");
    this.chefImage.setScale(0.8);

    this.add.text(centerX, centerY - 180, "游戏教程", {
      fontSize: "36px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
    }).setOrigin(0.5);

    const stepContainer = this.add.rectangle(centerX, centerY + 20, 500, 250, 0xFFFBEB);
    stepContainer.setStrokeStyle(2, 0xFCD34D);

    this.iconText = this.add.text(centerX, centerY - 40, "", {
      fontSize: "64px",
    }).setOrigin(0.5);

    this.stepText = this.add.text(centerX, centerY + 40, "", {
      fontSize: "28px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
      align: "center",
    }).setOrigin(0.5);

    this.descriptionText = this.add.text(centerX, centerY + 90, "", {
      fontSize: "20px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#D97706",
      align: "center",
      wordWrap: { width: 450 },
    }).setOrigin(0.5);

    const dotY = centerY + 170;
    const startX = centerX - ((TUTORIAL_STEPS.length - 1) * 30) / 2;

    for (let i = 0; i < TUTORIAL_STEPS.length; i++) {
      const dot = this.add.ellipse(startX + i * 30, dotY, 12, 12, 0xE5E7EB);
      this.progressDots.push(dot);
    }

    this.prevButton = this.add.rectangle(centerX - 120, centerY + 220, 120, 50, 0x9CA3AF);
    this.prevButton.setStrokeStyle(3, 0x6B7280);
    this.prevText = this.add.text(centerX - 120, centerY + 220, "上一步", {
      fontSize: "20px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.nextButton = this.add.rectangle(centerX + 120, centerY + 220, 120, 50, 0xF59E0B);
    this.nextButton.setStrokeStyle(3, 0xD97706);
    this.nextText = this.add.text(centerX + 120, centerY + 220, "下一步", {
      fontSize: "20px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.prevButton.setInteractive({ useHandCursor: true });
    this.nextButton.setInteractive({ useHandCursor: true });

    this.prevButton.on("pointerdown", () => {
      if (this.currentStep > 0) {
        this.currentStep--;
        this.updateStep();
        this.tweens.add({
          targets: this.prevButton,
          scale: 0.9,
          duration: 100,
          yoyo: true,
        });
      }
    });

    this.nextButton.on("pointerdown", () => {
      if (this.currentStep < TUTORIAL_STEPS.length - 1) {
        this.currentStep++;
        this.updateStep();
        this.tweens.add({
          targets: this.nextButton,
          scale: 0.9,
          duration: 100,
          yoyo: true,
        });
      } else {
        this.scene.start("PrepareScene");
      }
    });

    this.prevButton.on("pointerover", () => {
      if (this.currentStep > 0) {
        this.prevButton.setFillStyle(0x6B7280);
      }
    });

    this.prevButton.on("pointerout", () => {
      this.prevButton.setFillStyle(0x9CA3AF);
    });

    this.nextButton.on("pointerover", () => {
      if (this.currentStep < TUTORIAL_STEPS.length - 1) {
        this.nextButton.setFillStyle(0xFBBF24);
      } else {
        this.nextButton.setFillStyle(0x22C55E);
      }
    });

    this.nextButton.on("pointerout", () => {
      if (this.currentStep < TUTORIAL_STEPS.length - 1) {
        this.nextButton.setFillStyle(0xF59E0B);
      } else {
        this.nextButton.setFillStyle(0x22C55E);
      }
    });

    this.updateStep();

    this.tweens.add({
      targets: this.chefImage,
      y: "-=10",
      duration: 1500,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }

  private updateStep(): void {
    const step = TUTORIAL_STEPS[this.currentStep];

    this.tweens.add({
      targets: [this.iconText, this.stepText, this.descriptionText],
      alpha: 0,
      duration: 200,
      onComplete: () => {
        this.iconText.setText(step.icon);
        this.stepText.setText(step.title);
        this.descriptionText.setText(step.description);

        this.tweens.add({
          targets: [this.iconText, this.stepText, this.descriptionText],
          alpha: 1,
          duration: 200,
        });
      },
    });

    this.progressDots.forEach((dot, index) => {
      if (index === this.currentStep) {
        dot.setFillStyle(TUTORIAL_STEPS[index].color);
        dot.setScale(1.3);
      } else if (index < this.currentStep) {
        dot.setFillStyle(0x22C55E);
        dot.setScale(1);
      } else {
        dot.setFillStyle(0xE5E7EB);
        dot.setScale(1);
      }
    });

    if (this.currentStep === 0) {
      this.prevButton.setFillStyle(0x9CA3AF);
      this.prevButton.disableInteractive();
    } else {
      this.prevButton.setFillStyle(0x9CA3AF);
      this.prevButton.setInteractive({ useHandCursor: true });
    }

    if (this.currentStep === TUTORIAL_STEPS.length - 1) {
      this.nextText.setText("开始游戏");
      this.nextButton.setFillStyle(0x22C55E);
      this.nextButton.setStrokeStyle(3, 0x16A34A);
    } else {
      this.nextText.setText("下一步");
      this.nextButton.setFillStyle(0xF59E0B);
      this.nextButton.setStrokeStyle(3, 0xD97706);
    }
  }
}
