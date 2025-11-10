import Phaser from 'phaser';
import GameData from '../data/GameData';
import ChatBot from '../ui/ChatBot';

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
  }

  init() {
    // Reset scene state
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Create beautiful sky background with gradient
    this.createBackground(width, height);

    // Create mountains in the distance
    this.createMountains(width, height);

    // Create launch pad
    this.createLaunchPad(width, height);

    // Create pre-launch fire effects
    this.createLaunchPadEffects(width, height);

    // Create rocket (positioned from ground up)
    this.rocket = this.createRocket(width / 2, height - 150);

    // Create support tower
    this.createSupportTower(width / 2 - 80, height - 150);

    // Create holding rods
    this.createHoldingRods(width / 2, height - 150);

    // Create UI
    this.createUI(width, height);

    // Create "Click to Start" text
    this.createStartText(width, height);

    // Create chatbot
    this.chatbot = new ChatBot(this);
    this.chatbot.setTips([
      '🎮 Tip: Welcome to Planet Explorer! Build your rocket and explore space!',
      '⭐ Tip: Earn stars by completing missions to unlock upgrades!',
      '🚀 Tip: Upgrade stages, fuel, and power to reach distant meteors!',
      '🇦🇪 Tip: Complete missions to raise the UAE flag on new worlds!',
      '🎯 Tip: Click "Start" to begin your space adventure!'
    ]);
  }

  createBackground(width, height) {
    const bg = this.add.graphics();
    // Beautiful sky gradient
    bg.fillGradientStyle(0x87CEEB, 0x87CEEB, 0xE0F6FF, 0xFFFFFF, 1);
    bg.fillRect(0, 0, width, height);

    // Add clouds
    this.createClouds(width, height);

    // Add sun
    const sun = this.add.circle(width - 200, 200, 80, 0xFFD700, 0.8);
    sun.setStrokeStyle(20, 0xFFE44D, 0.5);
  }

  createClouds(width, height) {
    const cloudPositions = [
      { x: 200, y: 300 },
      { x: 600, y: 200 },
      { x: 900, y: 350 },
      { x: 300, y: 500 }
    ];

    cloudPositions.forEach(pos => {
      const cloud = this.add.graphics();
      cloud.fillStyle(0xFFFFFF, 0.7);
      
      // Draw fluffy cloud
      cloud.fillCircle(pos.x, pos.y, 40);
      cloud.fillCircle(pos.x + 30, pos.y, 50);
      cloud.fillCircle(pos.x + 60, pos.y, 45);
      cloud.fillCircle(pos.x + 90, pos.y, 35);
      cloud.fillCircle(pos.x + 45, pos.y - 20, 40);

      // Animate cloud
      this.tweens.add({
        targets: cloud,
        x: '+=50',
        duration: 20000,
        repeat: -1,
        yoyo: true,
        ease: 'Sine.easeInOut'
      });
    });
  }

  createMountains(width, height) {
    const mountains = this.add.graphics();
    
    // Distant mountains (lighter purple/blue)
    mountains.fillStyle(0x9370DB, 0.6);
    mountains.beginPath();
    mountains.moveTo(0, height - 200);
    mountains.lineTo(200, height - 400);
    mountains.lineTo(400, height - 300);
    mountains.lineTo(600, height - 450);
    mountains.lineTo(800, height - 350);
    mountains.lineTo(1080, height - 400);
    mountains.lineTo(1080, height - 200);
    mountains.closePath();
    mountains.fillPath();

    // Closer mountains (darker)
    mountains.fillStyle(0x6A5ACD, 0.8);
    mountains.beginPath();
    mountains.moveTo(0, height - 100);
    mountains.lineTo(300, height - 300);
    mountains.lineTo(500, height - 200);
    mountains.lineTo(700, height - 350);
    mountains.lineTo(1080, height - 250);
    mountains.lineTo(1080, height - 100);
    mountains.closePath();
    mountains.fillPath();

    // Ground
    const ground = this.add.graphics();
    ground.fillStyle(0x228B22, 1);
    ground.fillRect(0, height - 100, width, 100);
  }

  createLaunchPad(width, height) {
    const pad = this.add.graphics();
    
    // Concrete pad
    pad.fillStyle(0x808080, 1);
    pad.fillRect(width / 2 - 150, height - 100, 300, 20);
    
    // Metal platform
    pad.fillStyle(0x696969, 1);
    pad.fillRect(width / 2 - 100, height - 120, 200, 20);
    
    // Support beams
    pad.fillStyle(0x4A4A4A, 1);
    for (let i = 0; i < 4; i++) {
      pad.fillRect(width / 2 - 100 + i * 60, height - 200, 10, 80);
    }
  }

  createLaunchPadEffects(width, height) {
    // Create fire/smoke effects under the rocket (hidden initially, shown on launch)
    this.launchFireParticles = this.add.particles(width / 2, height - 130, null, {
      speed: { min: 50, max: 100 },
      scale: { start: 2, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xFF4500, 0xFF6600, 0xFF8800, 0xFFAA00, 0xFFD700], // Fire colors
      lifespan: 800,
      frequency: 30,
      blendMode: 'ADD',
      angle: { min: -100, max: -80 },
      gravityY: -150
    });
    this.launchFireParticles.stop(); // Don't start until launch

    // Heat shimmer effect (hidden initially)
    const heatGlow = this.add.graphics();
    heatGlow.fillStyle(0xFF6600, 0.3);
    heatGlow.fillCircle(width / 2, height - 120, 60);
    heatGlow.fillStyle(0xFF8800, 0.2);
    heatGlow.fillCircle(width / 2, height - 120, 80);
    heatGlow.setVisible(false); // Hide until launch

    this.launchEffects = { fireParticles: this.launchFireParticles, heatGlow };
  }

  createSupportTower(x, y) {
    const tower = this.add.graphics();
    
    // Red lattice tower
    tower.lineStyle(6, 0xDC143C, 1);
    
    // Main vertical beams
    tower.strokeLineShape(new Phaser.Geom.Line(x, y - 300, x, y + 300));
    tower.strokeLineShape(new Phaser.Geom.Line(x + 40, y - 300, x + 40, y + 300));
    
    // Horizontal cross beams
    for (let i = 0; i < 12; i++) {
      const yPos = y - 300 + i * 50;
      tower.strokeLineShape(new Phaser.Geom.Line(x, yPos, x + 40, yPos));
      
      // Diagonal braces
      if (i < 11) {
        tower.strokeLineShape(new Phaser.Geom.Line(x, yPos, x + 40, yPos + 50));
        tower.strokeLineShape(new Phaser.Geom.Line(x + 40, yPos, x, yPos + 50));
      }
    }
    
    this.supportTower = tower;
  }

  createHoldingRods(x, y) {
    this.holdingRods = [];
    
    const rodPositions = [
      { x: x + 30, y: y - 200, angle: 0 },
      { x: x + 30, y: y, angle: 0 },
      { x: x + 30, y: y + 200, angle: 0 }
    ];

    rodPositions.forEach(pos => {
      const rod = this.add.graphics();
      rod.lineStyle(8, 0xFFFFFF, 1);
      rod.strokeLineShape(new Phaser.Geom.Line(0, 0, 60, 0));
      rod.x = pos.x;
      rod.y = pos.y;
      rod.angle = pos.angle;
      
      this.holdingRods.push({ graphics: rod, startX: pos.x, startY: pos.y });
    });
  }

  createRocket(x, y) {
    const rocket = this.add.container(x, y);
    
    const numStages = GameData.rocketStages;
    const stageHeight = 70;
    const stageWidth = 50;

    // Create rocket stages from bottom to top (Space Rocket style)
    for (let i = 0; i < numStages; i++) {
      const stageY = i * stageHeight;
      const stage = this.add.graphics();
      
      if (i === 0) {
        // Bottom stage with engine (beige/tan color)
        stage.fillStyle(0xC8B89A, 1);
        stage.fillRoundedRect(-stageWidth / 2, -stageY - stageHeight, stageWidth, stageHeight - 15, 5);
        
        // Dark outline
        stage.lineStyle(3, 0x6B5D52, 1);
        stage.strokeRoundedRect(-stageWidth / 2, -stageY - stageHeight, stageWidth, stageHeight - 15, 5);
        
        // Engine nozzle (darker brown)
        stage.fillStyle(0x8B6F47, 1);
        stage.fillRoundedRect(-stageWidth / 2 - 4, -stageY - 20, stageWidth + 8, 20, 3);
        stage.lineStyle(3, 0x5A4A37, 1);
        stage.strokeRoundedRect(-stageWidth / 2 - 4, -stageY - 20, stageWidth + 8, 20, 3);
        
        // Separation indicator (yellow/green stripe)
        stage.fillStyle(0xB8D432, 1);
        stage.fillRect(-stageWidth / 2 + 2, -stageY - stageHeight + 8, stageWidth - 4, 6);
      } else if (i === numStages - 1) {
        // Top stage (capsule) - beige/tan
        stage.fillStyle(0xC8B89A, 1);
        stage.fillRoundedRect(-stageWidth / 2, -stageY - stageHeight, stageWidth, stageHeight, 5);
        
        // Dark outline
        stage.lineStyle(3, 0x6B5D52, 1);
        stage.strokeRoundedRect(-stageWidth / 2, -stageY - stageHeight, stageWidth, stageHeight, 5);
        
        // Nose cone (red/orange)
        stage.fillStyle(0xE85D5D, 1);
        stage.fillTriangle(0, -stageY - stageHeight - 45, -stageWidth / 2 + 2, -stageY - stageHeight, stageWidth / 2 - 2, -stageY - stageHeight);
        
        // Nose cone outline
        stage.lineStyle(3, 0xB84444, 1);
        stage.strokeTriangle(0, -stageY - stageHeight - 45, -stageWidth / 2 + 2, -stageY - stageHeight, stageWidth / 2 - 2, -stageY - stageHeight);
        
        // Window (circular, dark)
        stage.fillStyle(0x2C3E50, 1);
        stage.fillCircle(0, -stageY - stageHeight + 40, 10);
        stage.lineStyle(2, 0x1A252F, 1);
        stage.strokeCircle(0, -stageY - stageHeight + 40, 10);
        
        // Window highlight
        stage.fillStyle(0x5DADE2, 0.4);
        stage.fillCircle(-3, -stageY - stageHeight + 37, 4);
      } else {
        // Middle stages - beige/tan
        stage.fillStyle(0xC8B89A, 1);
        stage.fillRoundedRect(-stageWidth / 2, -stageY - stageHeight, stageWidth, stageHeight, 5);
        
        // Dark outline
        stage.lineStyle(3, 0x6B5D52, 1);
        stage.strokeRoundedRect(-stageWidth / 2, -stageY - stageHeight, stageWidth, stageHeight, 5);
        
        // Separation indicator (yellow/green stripe)
        stage.fillStyle(0xB8D432, 1);
        stage.fillRect(-stageWidth / 2 + 2, -stageY - stageHeight + 8, stageWidth - 4, 6);
      }
      
      rocket.add(stage);
    }

    // Add rocket glow effect
    const rocketGlow = this.add.graphics();
    rocketGlow.fillStyle(0xFFFFFF, 0.15);
    const totalHeight = numStages * stageHeight + 45;
    rocketGlow.fillEllipse(0, -totalHeight / 2, stageWidth + 20, totalHeight + 20);
    rocket.add(rocketGlow);
    rocket.sendToBack(rocketGlow);

    // Animate the glow
    this.tweens.add({
      targets: rocketGlow,
      alpha: { from: 0.1, to: 0.25 },
      scaleX: { from: 1, to: 1.1 },
      scaleY: { from: 1, to: 1.05 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    return rocket;
  }

  createUI(width, height) {
    // Stars display (top right)
    const starBg = this.add.graphics();
    starBg.fillStyle(0x000000, 0.7);
    starBg.fillRoundedRect(width - 200, 20, 180, 60, 10);
    
    const starIcon = this.add.text(width - 190, 35, '⭐', { fontSize: '30px' });
    this.starText = this.add.text(width - 150, 40, `${GameData.stars}`, {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#FFD700',
      fontStyle: 'bold'
    });

    // Inventory button (top left)
    const invButton = this.add.graphics();
    invButton.fillStyle(0x4A90E2, 1);
    invButton.fillRoundedRect(20, 20, 80, 80, 10);
    invButton.setDepth(100); // Ensure it's above other elements
    invButton.setInteractive(new Phaser.Geom.Rectangle(20, 20, 80, 80), Phaser.Geom.Rectangle.Contains);
    
    const invIcon = this.add.text(35, 35, '📦', { fontSize: '40px' });
    invIcon.setDepth(101);
    
    invButton.on('pointerdown', () => {
      this.showInventory();
    });

    // Add hover effect for inventory button
    invButton.on('pointerover', () => {
      invButton.clear();
      invButton.fillStyle(0x5DA5E8, 1);
      invButton.fillRoundedRect(20, 20, 80, 80, 10);
    });

    invButton.on('pointerout', () => {
      invButton.clear();
      invButton.fillStyle(0x4A90E2, 1);
      invButton.fillRoundedRect(20, 20, 80, 80, 10);
    });

    // Reset button (bottom left)
    this.createResetButton(width, height);

    // Upgrade panel (right side)
    this.createUpgradePanel(width, height);
  }

  createResetButton(width, height) {
    const resetBtn = this.add.graphics();
    resetBtn.fillStyle(0xE74C3C, 0.9);
    resetBtn.fillRoundedRect(20, height - 90, 130, 50, 10);
    resetBtn.lineStyle(2, 0xFFFFFF, 1);
    resetBtn.strokeRoundedRect(20, height - 90, 130, 50, 10);
    resetBtn.setInteractive(new Phaser.Geom.Rectangle(20, height - 90, 130, 50), Phaser.Geom.Rectangle.Contains);

    const resetText = this.add.text(85, height - 65, '🔄 RESET', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    resetText.setOrigin(0.5);

    resetBtn.on('pointerdown', () => {
      // Confirm before reset
      this.showResetConfirmation(width, height);
    });

    // Hover effect
    resetBtn.on('pointerover', () => {
      resetBtn.clear();
      resetBtn.fillStyle(0xFF6347, 1);
      resetBtn.fillRoundedRect(20, height - 90, 130, 50, 10);
      resetBtn.lineStyle(2, 0xFFFFFF, 1);
      resetBtn.strokeRoundedRect(20, height - 90, 130, 50, 10);
    });

    resetBtn.on('pointerout', () => {
      resetBtn.clear();
      resetBtn.fillStyle(0xE74C3C, 0.9);
      resetBtn.fillRoundedRect(20, height - 90, 130, 50, 10);
      resetBtn.lineStyle(2, 0xFFFFFF, 1);
      resetBtn.strokeRoundedRect(20, height - 90, 130, 50, 10);
    });
  }

  showResetConfirmation(width, height) {
    // Overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.8);
    overlay.fillRect(0, 0, width, height);
    overlay.setDepth(3000);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains);

    // Confirmation panel
    const panel = this.add.graphics();
    panel.fillStyle(0x2C3E50, 1);
    panel.fillRoundedRect(width / 2 - 250, height / 2 - 150, 500, 300, 15);
    panel.lineStyle(4, 0xE74C3C, 1);
    panel.strokeRoundedRect(width / 2 - 250, height / 2 - 150, 500, 300, 15);
    panel.setDepth(3001);

    const title = this.add.text(width / 2, height / 2 - 100, '⚠️ RESET GAME?', {
      fontFamily: 'Arial',
      fontSize: '36px',
      color: '#E74C3C',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);
    title.setDepth(3001);

    const message = this.add.text(width / 2, height / 2 - 30, 'This will delete all progress,\nstars, and upgrades!', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#FFFFFF',
      align: 'center'
    });
    message.setOrigin(0.5);
    message.setDepth(3001);

    // Yes button
    const yesBtn = this.add.graphics();
    yesBtn.fillStyle(0xE74C3C, 1);
    yesBtn.fillRoundedRect(width / 2 - 220, height / 2 + 50, 180, 60, 10);
    yesBtn.setDepth(3001);
    yesBtn.setInteractive(new Phaser.Geom.Rectangle(width / 2 - 220, height / 2 + 50, 180, 60), Phaser.Geom.Rectangle.Contains);

    const yesText = this.add.text(width / 2 - 130, height / 2 + 80, 'YES, RESET', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    yesText.setOrigin(0.5);
    yesText.setDepth(3001);

    // No button
    const noBtn = this.add.graphics();
    noBtn.fillStyle(0x27AE60, 1);
    noBtn.fillRoundedRect(width / 2 + 40, height / 2 + 50, 180, 60, 10);
    noBtn.setDepth(3001);
    noBtn.setInteractive(new Phaser.Geom.Rectangle(width / 2 + 40, height / 2 + 50, 180, 60), Phaser.Geom.Rectangle.Contains);

    const noText = this.add.text(width / 2 + 130, height / 2 + 80, 'CANCEL', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    noText.setOrigin(0.5);
    noText.setDepth(3001);

    const closeDialog = () => {
      overlay.destroy();
      panel.destroy();
      title.destroy();
      message.destroy();
      yesBtn.destroy();
      yesText.destroy();
      noBtn.destroy();
      noText.destroy();
    };

    yesBtn.on('pointerdown', () => {
      GameData.reset();
      closeDialog();
      this.scene.restart();
    });

    noBtn.on('pointerdown', closeDialog);
  }

  createUpgradePanel(width, height) {
    const panelX = width - 250;
    const panelY = height / 2 - 200;
    
    const panel = this.add.graphics();
    panel.fillStyle(0x2C3E50, 0.9);
    panel.fillRoundedRect(panelX, panelY, 230, 400, 15);
    
    const titleText = this.add.text(panelX + 115, panelY + 20, 'UPGRADES', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ECF0F1',
      fontStyle: 'bold'
    });
    titleText.setOrigin(0.5);

    // Upgrade buttons
    const upgrades = [
      { name: 'Add Stage', cost: 10, callback: () => this.upgradeStage() },
      { name: 'More Fuel', cost: 8, callback: () => this.upgradeFuel() },
      { name: 'More Power', cost: 12, callback: () => this.upgradePower() }
    ];

    upgrades.forEach((upgrade, index) => {
      const btnY = panelY + 80 + index * 100;
      
      const btn = this.add.graphics();
      btn.fillStyle(0x27AE60, 1);
      btn.fillRoundedRect(panelX + 15, btnY, 200, 70, 10);
      btn.setInteractive(new Phaser.Geom.Rectangle(panelX + 15, btnY, 200, 70), Phaser.Geom.Rectangle.Contains);
      
      const btnText = this.add.text(panelX + 115, btnY + 20, upgrade.name, {
        fontFamily: 'Arial',
        fontSize: '20px',
        color: '#FFFFFF',
        fontStyle: 'bold'
      });
      btnText.setOrigin(0.5);
      
      const costText = this.add.text(panelX + 115, btnY + 45, `⭐ ${upgrade.cost}`, {
        fontFamily: 'Arial',
        fontSize: '18px',
        color: '#FFD700'
      });
      costText.setOrigin(0.5);
      
      btn.on('pointerdown', upgrade.callback);
    });
  }

  createStartText(width, height) {
    this.startText = this.add.text(width / 2, height - 50, 'Click to Start', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4
    });
    this.startText.setOrigin(0.5);
    this.startText.setInteractive();

    // Pulse animation
    this.tweens.add({
      targets: this.startText,
      scale: { from: 1, to: 1.1 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.startText.on('pointerdown', () => {
      this.startLaunch();
    });
  }

  upgradeStage() {
    if (GameData.upgradeRocketStage()) {
      this.starText.setText(`${GameData.stars}`);
      this.rocket.destroy();
      this.rocket = this.createRocket(this.cameras.main.width / 2, this.cameras.main.height - 400);
    }
  }

  upgradeFuel() {
    if (GameData.upgradeFuelCapacity()) {
      this.starText.setText(`${GameData.stars}`);
    }
  }

  upgradePower() {
    if (GameData.upgradeLaunchPower()) {
      this.starText.setText(`${GameData.stars}`);
    }
  }

  showInventory() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Dim overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.8);
    overlay.fillRect(0, 0, width, height);
    overlay.setDepth(2000);
    overlay.setInteractive(new Phaser.Geom.Rectangle(0, 0, width, height), Phaser.Geom.Rectangle.Contains);

    // Inventory panel
    const panel = this.add.graphics();
    panel.fillStyle(0x2C3E50, 1);
    panel.fillRoundedRect(width / 2 - 400, height / 2 - 350, 800, 700, 15);
    panel.lineStyle(4, 0x4A90E2, 1);
    panel.strokeRoundedRect(width / 2 - 400, height / 2 - 350, 800, 700, 15);
    panel.setDepth(2001);

    // Title
    const title = this.add.text(width / 2, height / 2 - 300, '📦 INVENTORY', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#4A90E2',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);
    title.setDepth(2001);

    // Asteroids section
    const asteroidsTitle = this.add.text(width / 2 - 350, height / 2 - 230, '🌑 Asteroids Explored:', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    asteroidsTitle.setDepth(2001);

    const asteroids = GameData.inventory.asteroids;
    const asteroidsText = asteroids.length > 0 
      ? asteroids.map(a => `  • ${a.name}: ${a.description}`).join('\n')
      : '  No asteroids explored yet.';

    const asteroidsContent = this.add.text(width / 2 - 350, height / 2 - 190, asteroidsText, {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#FFFFFF',
      wordWrap: { width: 700 }
    });
    asteroidsContent.setDepth(2001);

    // Samples section
    const samplesTitle = this.add.text(width / 2 - 350, height / 2 - 50, '💎 Samples Collected:', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    samplesTitle.setDepth(2001);

    const samples = GameData.inventory.samples;
    const samplesText = samples.length > 0
      ? samples.map(s => `  • ${s.name} (${s.type}) - ${s.color}`).join('\n')
      : '  No samples collected yet.';

    const samplesContent = this.add.text(width / 2 - 350, height / 2 - 10, samplesText, {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#FFFFFF',
      wordWrap: { width: 700 }
    });
    samplesContent.setDepth(2001);

    // Close button
    const closeBtn = this.add.graphics();
    closeBtn.fillStyle(0xE74C3C, 1);
    closeBtn.fillRoundedRect(width / 2 - 100, height / 2 + 250, 200, 60, 10);
    closeBtn.setDepth(2001);
    closeBtn.setInteractive(new Phaser.Geom.Rectangle(width / 2 - 100, height / 2 + 250, 200, 60), Phaser.Geom.Rectangle.Contains);

    const closeText = this.add.text(width / 2, height / 2 + 280, 'CLOSE', {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    closeText.setOrigin(0.5);
    closeText.setDepth(2001);

    const closeInventory = () => {
      overlay.destroy();
      panel.destroy();
      title.destroy();
      asteroidsTitle.destroy();
      asteroidsContent.destroy();
      samplesTitle.destroy();
      samplesContent.destroy();
      closeBtn.destroy();
      closeText.destroy();
    };

    closeBtn.on('pointerdown', closeInventory);
    overlay.on('pointerdown', closeInventory);
  }

  startLaunch() {
    // Show and start fire effects
    if (this.launchEffects) {
      if (this.launchEffects.fireParticles) {
        this.launchEffects.fireParticles.start();
      }
      if (this.launchEffects.heatGlow) {
        this.launchEffects.heatGlow.setVisible(true);
        // Animate the heat glow
        this.tweens.add({
          targets: this.launchEffects.heatGlow,
          alpha: { from: 0.3, to: 0.7 },
          scaleX: { from: 1, to: 1.3 },
          scaleY: { from: 1, to: 1.3 },
          duration: 800,
          yoyo: true,
          repeat: 2,
          ease: 'Sine.easeInOut'
        });
      }
    }

    // Add rocket shake/vibration effect
    this.tweens.add({
      targets: this.rocket,
      y: this.rocket.y - 3,
      duration: 50,
      yoyo: true,
      repeat: 10,
      ease: 'Sine.easeInOut'
    });

    // Animate holding rods
    this.holdingRods.forEach((rod, index) => {
      this.tweens.add({
        targets: rod.graphics,
        angle: 90,
        alpha: 0,
        x: rod.graphics.x + 100,
        duration: 1000,
        delay: index * 200,
        ease: 'Power2',
        onComplete: () => {
          rod.graphics.destroy();
        }
      });
    });

    // Hide start text and upgrade UI
    this.startText.destroy();
    
    // Transition to rocket launch scene after rod animation, passing current scene elements
    this.time.delayedCall(1500, () => {
      // Stop launch effects
      if (this.launchEffects) {
        if (this.launchEffects.fireParticles) {
          this.launchEffects.fireParticles.stop();
        }
      }
      
      // Pass the background, mountains, tower to the launch scene
      this.scene.start('RocketLaunchScene', {
        fromMainMenu: true,
        rocketX: this.cameras.main.width / 2,
        rocketY: this.cameras.main.height - 150
      });
    });
  }
}
