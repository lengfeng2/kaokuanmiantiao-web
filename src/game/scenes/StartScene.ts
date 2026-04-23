import Phaser from "phaser";

export default class StartScene extends Phaser.Scene {
  private titleText!: Phaser.GameObjects.Text;
  private startButton!: Phaser.GameObjects.Rectangle;
  private startText!: Phaser.GameObjects.Text;
  private bounceTween!: Phaser.Tweens.Tween;

  constructor() {
    super("StartScene");
  }

  preload() {
    this.load.image("chef", "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkVGM0M3Ii8+CjxjaXJjbGUgY3g9IjEwMCIgY3k9IjEyMCIgcj0iNTAiIGZpbGw9IiNGRkU0QjYiLz4KPGVsbGlwc2UgY3g9IjEwMCIgY3k9IjcwIiByeD0iNTUiIHJ5PSIzNSIgZmlsbD0iI0ZGRkZGRiIvPgo8cmVjdCB4PSI3NSIgeT0iNjAiIHdpZHRoPSI1MCIgaGVpZ2h0PSIyMCIgZmlsbD0iI0ZGRkZGRiIvPgo8Y2lyY2xlIGN4PSI4NSIgY3k9IjExNSIgcj0iNSIgZmlsbD0iIzMzMzMzMyIvPgo8Y2lyY2xlIGN4PSIxMTUiIGN5PSIxMTUiIHI9IjUiIGZpbGw9IiMzMzMzMzMiLz4KPHBhdGggZD0iTTg1IDEzNSBRMTAwIDE1NSAxMTUgMTM1IiBzdHJva2U9IiMzMzMzMzMiIHN0cm9rZS13aWR0aD0iMyIgZmlsbD0ibm9uZSIvPgo8Y2lyY2xlIGN4PSI3NSIgY3k9IjEyNSIgcj0iOCIgZmlsbD0iI0ZGOEM4QyIvPgo8Y2lyY2xlIGN4PSIxMjUiIGN5PSIxMjUiIHI9IjgiIGZpbGw9IiNGRjhDOEMiLz4KPC9zdmc+");

    this.load.image("noodles", "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkVGM0M3Ii8+CjxyZWN0IHg9IjMwIiB5PSI3NSIgd2lkdGg9IjE0MCIgaGVpZ2h0PSI1MCIgZmlsbD0iI0ZGREM5QyIgcng9IjUiLz4KPHJlY3QgeD0iNDAiIHk9IjkwIiB3aWR0aD0iMTIwIiBoZWlnaHQ9IjMwIiBmaWxsPSIjRkY2QjY3IiByeD0iMyIvPgo8cmVjdCB4PSI1MCIgeT0iOTUiIHdpZHRoPSIxMDAiIGhlaWdodD0iMjAiIGZpbGw9IiNGRERENTAiIHJ4PSIyIi8+CjxyZWN0IHg9IjYwIiB5PSIxMDAiIHdpZHRoPSI4MCIgaGVpZ2h0PSIxMCIgZmlsbD0iI0ZGRjU3NyIgcng9IjIiLz4KPC9zdmc+");
  }

  create() {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    this.add.circle(centerX, centerY, 300, 0xFFF3E0, 0.5);
    this.add.circle(centerX - 200, centerY - 150, 50, 0xFFDE59, 0.3);
    this.add.circle(centerX + 250, centerY + 100, 40, 0xFF6B67, 0.3);
    this.add.circle(centerX - 250, centerY + 200, 35, 0xBBF7D0, 0.3);
    this.add.circle(centerX + 200, centerY - 200, 45, 0xF9A8D4, 0.3);

    const chef = this.add.image(centerX - 150, centerY - 100, "chef");
    chef.setScale(0.6);

    const noodles = this.add.image(centerX + 150, centerY - 80, "noodles");
    noodles.setScale(0.5);

    this.titleText = this.add.text(centerX, centerY - 50, "制作烤宽面条", {
      fontSize: "48px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
      stroke: "#FCD34D",
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(centerX, centerY + 10, "一款好玩的烹饪小游戏", {
      fontSize: "24px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#D97706",
    }).setOrigin(0.5);

    this.startButton = this.add.rectangle(centerX, centerY + 100, 220, 70, 0xF59E0B);
    this.startButton.setStrokeStyle(4, 0xD97706);

    this.startText = this.add.text(centerX, centerY + 100, "开始游戏", {
      fontSize: "32px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.startButton.setInteractive({ useHandCursor: true });

    this.startButton.on("pointerdown", () => {
      this.tweens.add({
        targets: this.startButton,
        scale: 0.9,
        duration: 100,
        yoyo: true,
        onComplete: () => {
          this.scene.start("TutorialScene");
        },
      });
    });

    this.startButton.on("pointerover", () => {
      this.startButton.setFillStyle(0xFBBF24);
    });

    this.startButton.on("pointerout", () => {
      this.startButton.setFillStyle(0xF59E0B);
    });

    this.bounceTween = this.tweens.add({
      targets: [this.titleText, chef, noodles],
      y: "-=20",
      duration: 1500,
      ease: "Sine.inOut",
      yoyo: true,
      repeat: -1,
    });

    this.add.text(centerX, centerY + 180, "点击按钮开始你的烹饪之旅！", {
      fontSize: "18px",
      fontFamily: "'Comic Sans MS', cursive",
      color: "#92400E",
    }).setOrigin(0.5);
  }
}
