import Phaser from 'phaser';
import GameData from '../data/GameData';
import ChatBot from '../ui/ChatBot';
import AIChatBot from '../ui/AIChatBot';

// ===== Constants =====
const PARACHUTE_DESCENT = -20;
const GRAVITY_DECEL = 30;
const ROCKET_ENGINE_OFFSET = 15;
const ASTEROID_RADIUS = 60;
const TOUCH_BUTTON_WIDTH = 110;
const TOUCH_BUTTON_HEIGHT = 150;
const TOUCH_BUTTON_MARGIN = 20;
const TOUCH_BUTTON_VERTICAL_OFFSET = 60;

export default class RocketLaunchScene extends Phaser.Scene {
  constructor() {
    super({ key: 'RocketLaunchScene' });
  }

  init() {
    // Reset all state variables when scene starts
    this.launchAngle = 0; // Always launch straight up (no angle selection)
    this.launched = false;
    this.currentStage = 0;
    this.fuel = 100;
    this.velocity = 0;
    this.altitude = 0;
    this.waitingForParachute = false;
    this.parachuteHorizontalSpeed = 0; // Horizontal speed for parachute steering
    this.rocketHorizontalSpeed = 0; // Horizontal speed for rocket steering
    this.sonicBoomTriggered = false;
    this.maxQTriggered = false;
    this.milestone150k = false;  // 150,000m - halfway to Justitia asteroid
    this.milestone300k = false;  // 300,000m - approaching Justitia distance
    this.sceneryElements = []; // Clear scenery array
    this.touchControls = {
      left: false,
      right: false,
      leftPointerId: null,
      rightPointerId: null
    };
  }

  create(data) {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Create space background (will transition from sky to space)
    this.createBackground(width, height);

    // Create the same scenery as main menu (mountains, tower, etc.)
    if (data.fromMainMenu) {
      this.createMountains(width, height);
      this.createLaunchPad(width, height);
      this.createSupportTower(width / 2 - 80, height - 400);
      this.createHoldingRods(width / 2, height - 250);
    }

    // Create target asteroid
    this.createAsteroid(width, height);

    // Create rocket at the BOTTOM of the launch pad
    const rocketY = height - 250; // Position at bottom of launch base
    this.createRocket(width, height, rocketY);

    // Create fuel/altitude display
    this.createHUD(width, height);

    // Create a tiny texture for particles (used by all emitters)
    this.createParticleDotTexture();

    // Create particles for engine (emitters are off by default)
    this.createEngineParticles();

    // Setup keyboard controls for parachute/flight steering
    this.cursors = this.input.keyboard.createCursorKeys();

    // Create "CLICK TO START" button at center-bottom
    this.createStartButton(width, height);

  // Create on-screen touch controls for mobile/touch users
  this.createTouchControls(width, height);

    // Create chatbot
    this.chatbot = new ChatBot(this);
    this.chatbot.setTips([
      '🚀 Tip: Watch the countdown and prepare for liftoff!',
      '⚡ Tip: Tap when "TAP TO SEPARATE!" appears to boost your rocket!',
      '🎯 Tip: Perfect timing gives +50 speed, good timing gives +30!',
      '🛸 Tip: Separate all stages to deploy the parachute for safe landing!',
      '🇦🇪 Tip: Reach the target altitude to plant the UAE flag!'
    ]);

    // Create AI chatbot
    this.aiChatbot = new AIChatBot(this);
  }

  // ===== Helpers: Background =====
  createBackground(width, height) {
    // Start with sky
    this.bgGraphics = this.add.graphics();
    this.bgGraphics.setDepth(-1);
    this.updateBackground(0); // Start at ground level
  }

  updateBackground(altitude) {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    this.bgGraphics.clear();

    // Transition from blue sky to black space based on altitude
    const transition = Math.min(altitude / 500, 1);

    const skyColor1 = Phaser.Display.Color.Interpolate.ColorWithColor(
      { r: 135, g: 206, b: 235 },
      { r: 10, g: 14, b: 39 },
      100,
      transition * 100
    );

    const skyColor2 = Phaser.Display.Color.Interpolate.ColorWithColor(
      { r: 255, g: 255, b: 255 },
      { r: 26, g: 31, b: 58 },
      100,
      transition * 100
    );

    const color1 = Phaser.Display.Color.GetColor(skyColor1.r, skyColor1.g, skyColor1.b);
    const color2 = Phaser.Display.Color.GetColor(skyColor2.r, skyColor2.g, skyColor2.b);

    this.bgGraphics.fillGradientStyle(color1, color1, color2, color2, 1);
    this.bgGraphics.fillRect(0, 0, width, height);

    // Add stars that appear as we go higher
    if (transition > 0.3) {
      this.drawStars(width, height, transition);
    }
  }

  drawStars(width, height, opacity) {
    const numStars = 100;
    for (let i = 0; i < numStars; i++) {
      const x = (i * 123 + 456) % width;
      const y = (i * 789 + 234) % height;
      const size = (i % 3) + 1;
      this.bgGraphics.fillStyle(0xFFFFFF, (opacity - 0.3) * 1.4);
      this.bgGraphics.fillCircle(x, y, size);
    }
  }

  // ===== Scenery & Asteroid =====
  createAsteroid(width, height) {
    // Calculate asteroid position based on level
    const targetAltitude = 300 + (GameData.currentLevel - 1) * 150;

    // Convert altitude to screen position
    const asteroidScreenY = height - 400 - targetAltitude;
    const asteroidX = width / 2 + 200; // Slightly to the right so angle matters

    this.asteroid = this.add.container(asteroidX, asteroidScreenY);
    this.asteroid.setDepth(5);

    const asteroidGraphics = this.add.graphics();

    // Main body
    asteroidGraphics.fillStyle(0xD97054, 1);
    asteroidGraphics.fillCircle(0, 0, 60);

    // Shading
    asteroidGraphics.fillStyle(0xB85A3F, 0.6);
    asteroidGraphics.fillCircle(15, 15, 50);

    // Craters
    asteroidGraphics.fillStyle(0x9A4830, 0.8);
    asteroidGraphics.fillCircle(-20, -10, 15);
    asteroidGraphics.fillCircle(10, -20, 12);
    asteroidGraphics.fillCircle(20, 15, 10);
    asteroidGraphics.fillCircle(-15, 20, 8);

    // Highlight
    asteroidGraphics.fillStyle(0xFFFFFF, 0.3);
    asteroidGraphics.fillCircle(-15, -15, 12);

    // Outline
    asteroidGraphics.lineStyle(3, 0x7A3A2A, 1);
    asteroidGraphics.strokeCircle(0, 0, 60);

    this.asteroid.add(asteroidGraphics);
    this.asteroid.setAlpha(0); // Start invisible

    // Store target position for landing check
    this.asteroidTargetX = asteroidX;
    this.asteroidTargetY = asteroidScreenY;
  }

  createMountains(width, height) {
    // Single seamless landscape graphics
    const landscape = this.add.graphics();
    landscape.setDepth(0);

    // Distant mountains - fully connected to bottom
    landscape.fillStyle(0x9370DB, 0.6);
    landscape.beginPath();
    landscape.moveTo(0, height); // Start from bottom-left corner
    landscape.lineTo(0, height - 200);
    landscape.lineTo(200, height - 400);
    landscape.lineTo(400, height - 300);
    landscape.lineTo(600, height - 450);
    landscape.lineTo(800, height - 350);
    landscape.lineTo(width, height - 400);
    landscape.lineTo(width, height); // Go to bottom-right corner
    landscape.closePath();
    landscape.fillPath();

    // Closer mountains - fully connected to bottom
    landscape.fillStyle(0x6A5ACD, 0.8);
  landscape.beginPath();
  landscape.moveTo(0, height); // Start from bottom-left corner
  landscape.lineTo(0, height - 150);
  landscape.lineTo(260, height - 320);
  landscape.lineTo(480, height - 200);
  landscape.lineTo(720, height - 340);
  landscape.lineTo(width, height - 250);
  landscape.lineTo(width, height); // Go to bottom-right corner
  landscape.lineTo(180, height); // Bring the slope down to the ground for a seamless edge
    landscape.closePath();
    landscape.fillPath();

    // Ground layer - flat green area on top
    landscape.fillStyle(0x228B22, 1);
    landscape.fillRect(0, height - 100, width, 100);

    this.sceneryElements.push(landscape);
  }

  createLaunchPad(width, height) {
    const pad = this.add.graphics();
    pad.setDepth(1);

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

    // Add UAE Flag
    this.createUAEFlag(width / 2 + 180, height - 350);

    this.sceneryElements.push(pad);
  }

  createSupportTower(x, y) {
    const tower = this.add.graphics();
    tower.setDepth(1);

    // Red lattice tower
    tower.lineStyle(6, 0xDC143C, 1);

    // Main vertical beams
    tower.strokeLineShape(new Phaser.Geom.Line(x, y - 300, x, y + 300));
    tower.strokeLineShape(new Phaser.Geom.Line(x + 40, y - 300, x + 40, y + 300));

    // Horizontal cross beams + diagonals
    for (let i = 0; i < 12; i++) {
      const yPos = y - 300 + i * 50;
      tower.strokeLineShape(new Phaser.Geom.Line(x, yPos, x + 40, yPos));
      if (i < 11) {
        tower.strokeLineShape(new Phaser.Geom.Line(x, yPos, x + 40, yPos + 50));
        tower.strokeLineShape(new Phaser.Geom.Line(x + 40, yPos, x, yPos + 50));
      }
    }

    this.supportTower = tower;
    this.sceneryElements = this.sceneryElements || [];
    this.sceneryElements.push(tower);
  }

  createHoldingRods(x, y) {
    // White support rods on the LEFT side of the rocket - with more spacing
    this.holdingRods = [];
    
    const rodPositions = [
      { x: x - 30, y: y - 20 },
      { x: x - 30, y: y + 70 }
    ];

    rodPositions.forEach(pos => {
      const rod = this.add.graphics();
      rod.lineStyle(8, 0xFFFFFF, 1);
      rod.strokeLineShape(new Phaser.Geom.Line(0, 0, -60, 0));
      rod.x = pos.x;
      rod.y = pos.y;
      rod.setDepth(1);
      
      this.holdingRods.push(rod);
      this.sceneryElements.push(rod);
    });
  }

  createUAEFlag(x, y) {
    // UAE Flag: Red vertical bar on LEFT (1/4 width), then HORIZONTAL stripes: GREEN (top), WHITE (middle), BLACK (bottom)
    const flagContainer = this.add.container(x, y);
    flagContainer.setDepth(2);

    // Flagpole (static - doesn't move)
    const pole = this.add.graphics();
    pole.fillStyle(0x8B7355, 1);
    pole.fillRect(-5, 0, 10, 250);
    flagContainer.add(pole);

    // Flag (will wave)
    const flag = this.add.graphics();

    // Flag dimensions
    const flagWidth = 120;
    const flagHeight = 80;
    const redBarWidth = flagWidth / 4;
    const stripeHeight = flagHeight / 3;

    // Stripes (right 3/4)
    flag.fillStyle(0x00732F, 1);
    flag.fillRect(redBarWidth, -flagHeight, flagWidth - redBarWidth, stripeHeight);
    flag.fillStyle(0xFFFFFF, 1);
    flag.fillRect(redBarWidth, -flagHeight + stripeHeight, flagWidth - redBarWidth, stripeHeight);
    flag.fillStyle(0x000000, 1);
    flag.fillRect(redBarWidth, -flagHeight + stripeHeight * 2, flagWidth - redBarWidth, stripeHeight);

    // Red bar (left)
    flag.fillStyle(0xFF0000, 1);
    flag.fillRect(0, -flagHeight, redBarWidth, flagHeight);

    flagContainer.add(flag);

    // Wave animation - only animate the flag, not the pole
    this.tweens.add({
      targets: flag,
      angle: { from: -2, to: 2 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.sceneryElements = this.sceneryElements || [];
    this.sceneryElements.push(flagContainer);

    return flagContainer;
  }

  // ===== UI / HUD =====
  createHUD(width, height) {
    // Create displays for fuel, angle
    this.fuelText = this.add.text(20, height - 120, 'Fuel: 100%', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    });
    this.fuelText.setDepth(100);
    this.fuelText.setScrollFactor(0);

    this.angleText = this.add.text(20, height - 90, 'Angle: 0°', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    });
    this.angleText.setDepth(100);
    this.angleText.setScrollFactor(0);

    // Reset button - only restarts current launch
    const resetBtn = this.add.graphics();
    resetBtn.fillStyle(0xE74C3C, 0.9);
    resetBtn.fillRoundedRect(20, height - 50, 130, 50, 10);
    resetBtn.lineStyle(2, 0xFFFFFF, 1);
    resetBtn.strokeRoundedRect(20, height - 50, 130, 50, 10);
    resetBtn.setInteractive(new Phaser.Geom.Rectangle(20, height - 50, 130, 50), Phaser.Geom.Rectangle.Contains);
    resetBtn.setDepth(1500);
    resetBtn.setScrollFactor(0);

    const resetText = this.add.text(85, height - 25, '🔄 RESET', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    resetText.setOrigin(0.5);
    resetText.setDepth(1500);
    resetText.setScrollFactor(0);

    // Reset only the current launch, NOT game progress
    resetBtn.on('pointerdown', () => {
      this.scene.restart();
    });
  }

  createStartButton(width, height) {
    if (this.launched) return;

    const buttonY = height - 50; // Position at grass level, at the bottom
    const buttonBg = this.add.graphics();
    buttonBg.fillStyle(0x00AA00, 1);
    buttonBg.fillRoundedRect(width / 2 - 150, buttonY - 40, 300, 80, 15);
    buttonBg.setInteractive(new Phaser.Geom.Rectangle(width / 2 - 150, buttonY - 40, 300, 80), Phaser.Geom.Rectangle.Contains);
    buttonBg.setDepth(100); // Make sure it's above the grass

    const buttonText = this.add.text(width / 2, buttonY, 'CLICK TO START', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    buttonText.setDepth(100); // Make sure it's above the grass

    // Glow
    const glow = this.add.graphics();
    glow.lineStyle(4, 0x00FF00, 0.6);
    glow.strokeRoundedRect(width / 2 - 155, buttonY - 45, 310, 90, 15);
    glow.setDepth(100); // Make sure it's above the grass
    this.tweens.add({
      targets: glow,
      alpha: { from: 0.3, to: 1 },
      duration: 600,
      yoyo: true,
      repeat: -1
    });

    buttonBg.on('pointerdown', () => {
      buttonBg.destroy();
      buttonText.destroy();
      glow.destroy();
      
      // Start countdown before launch
      this.showCountdown();
    });

    this.startButtonElements = { buttonBg, buttonText, glow };
  }

  showCountdown() {
    // Simple countdown - no heavy animations
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    const countdownText = this.add.text(width / 2, height / 2, '3', {
      fontFamily: 'Arial Black',
      fontSize: '120px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    countdownText.setOrigin(0.5);
    countdownText.setDepth(2000);
    
    let count = 2;
    
    // Simple countdown
    const timer = this.time.addEvent({
      delay: 800,
      repeat: 2,
      callback: () => {
        if (count > 0) {
          countdownText.setText(count);
          count--;
        } else {
          countdownText.setText('GO!');
          this.time.delayedCall(300, () => {
            countdownText.destroy();
            this.initiateLaunch();
          });
        }
      }
    });
  }

  // Create a tiny dot texture for particles
  createParticleDotTexture() {
    // Check if texture already exists
    if (this.textures.exists('particle-dot')) {
      return;
    }
    
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(0xffffff);
    graphics.fillCircle(4, 4, 4);
    graphics.generateTexture('particle-dot', 8, 8);
    graphics.destroy();
  }

  createEngineParticles() {
    // Ultra-light single particle layer for performance
    const textureKey = this.textures.exists('particle-dot') ? 'particle-dot' : null;
    
    // Main fire jet - orange/yellow flames
    this.engineParticles = this.add.particles(0, 0, textureKey, {
      speed: { min: 100, max: 200 },
      scale: { start: 2, end: 0.5 },
      alpha: { start: 0.8, end: 0 },
      tint: [0xFFFF00, 0xFFAA00, 0xFF6600],
      lifespan: 400,
      frequency: 30,
      blendMode: 'ADD',
      angle: { min: 85, max: 95 },
      gravityY: -50
    });
    
    // Additional bright flame core
    this.engineFlames = this.add.particles(0, 0, textureKey, {
      speed: { min: 80, max: 150 },
      scale: { start: 1.5, end: 0.3 },
      alpha: { start: 1, end: 0 },
      tint: [0xFFFFFF, 0xFFFF00, 0xFFAA00], // White to yellow flames
      lifespan: 300,
      frequency: 20,
      blendMode: 'ADD',
      angle: { min: 88, max: 92 },
      gravityY: -30
    });
    
    this.engineParticles.stop();
    this.engineFlames.stop();
  }

  createRocket(width, height, startY) {
    const rocketY = startY || height - 200;
    this.rocketContainer = this.add.container(width / 2, rocketY);
    this.rocketContainer.setDepth(2);
    this.rocketStages = [];
    
    const numStages = GameData.rocketStages;
    const stageHeight = 70;
    const stageWidth = 50;

    // Create stages
    for (let i = 0; i < numStages; i++) {
      const stage = this.add.container(0, -i * stageHeight);
      const stageGraphics = this.add.graphics();
      
      if (i === 0) {
        // Bottom stage with engine (beige/tan color - matches MainMenu)
        stageGraphics.fillStyle(0xC8B89A, 1);
        stageGraphics.fillRoundedRect(-stageWidth / 2, 0, stageWidth, stageHeight - 15, 5);
        
        // Dark outline
        stageGraphics.lineStyle(3, 0x6B5D52, 1);
        stageGraphics.strokeRoundedRect(-stageWidth / 2, 0, stageWidth, stageHeight - 15, 5);
        
        // Engine nozzle (darker brown)
        stageGraphics.fillStyle(0x8B6F47, 1);
        stageGraphics.fillRoundedRect(-stageWidth / 2 - 4, stageHeight - 15, stageWidth + 8, 20, 3);
        stageGraphics.lineStyle(3, 0x5A4A37, 1);
        stageGraphics.strokeRoundedRect(-stageWidth / 2 - 4, stageHeight - 15, stageWidth + 8, 20, 3);
        
        // Separation indicator (yellow/green stripe)
        stageGraphics.fillStyle(0xB8D432, 1);
        stageGraphics.fillRect(-stageWidth / 2 + 2, 8, stageWidth - 4, 6);
      } else if (i === numStages - 1) {
        // Top stage (capsule) - beige/tan
        stageGraphics.fillStyle(0xC8B89A, 1);
        stageGraphics.fillRoundedRect(-stageWidth / 2, 0, stageWidth, stageHeight, 5);
        
        // Dark outline
        stageGraphics.lineStyle(3, 0x6B5D52, 1);
        stageGraphics.strokeRoundedRect(-stageWidth / 2, 0, stageWidth, stageHeight, 5);
        
        // Nose cone (red/orange)
        stageGraphics.fillStyle(0xE85D5D, 1);
        stageGraphics.fillTriangle(0, -45, -stageWidth / 2 + 2, 0, stageWidth / 2 - 2, 0);
        
        // Nose cone outline
        stageGraphics.lineStyle(3, 0xB84444, 1);
        stageGraphics.strokeTriangle(0, -45, -stageWidth / 2 + 2, 0, stageWidth / 2 - 2, 0);
        
        // Window (circular, dark)
        stageGraphics.fillStyle(0x2C3E50, 1);
        stageGraphics.fillCircle(0, 40, 10);
        stageGraphics.lineStyle(2, 0x1A252F, 1);
        stageGraphics.strokeCircle(0, 40, 10);
        
        // Window highlight
        stageGraphics.fillStyle(0x5DADE2, 0.4);
        stageGraphics.fillCircle(-3, 37, 4);
      } else {
        // Middle stages - beige/tan
        stageGraphics.fillStyle(0xC8B89A, 1);
        stageGraphics.fillRoundedRect(-stageWidth / 2, 0, stageWidth, stageHeight, 5);
        
        // Dark outline
        stageGraphics.lineStyle(3, 0x6B5D52, 1);
        stageGraphics.strokeRoundedRect(-stageWidth / 2, 0, stageWidth, stageHeight, 5);
        
        // Separation indicator (yellow/green stripe)
        stageGraphics.fillStyle(0xB8D432, 1);
        stageGraphics.fillRect(-stageWidth / 2 + 2, 8, stageWidth - 4, 6);
      }
      
      stage.add(stageGraphics);
      stage.separated = false;
      this.rocketStages.push(stage);
      this.rocketContainer.add(stage);
    }
    
    // Create arrow steering indicators
    this.createArrowIndicators(width, height);
    
    // Create parachute (hidden)
    this.createParachuteGraphics();
  }

  createArrowIndicators(width, height) {
    // Left arrow
    this.leftArrow = this.add.graphics();
    this.leftArrow.fillStyle(0xFFFFFF, 0.8);
    this.leftArrow.fillTriangle(30, height - 50, 60, height - 70, 60, height - 30);
    this.leftArrow.setScrollFactor(0);
    this.leftArrow.setDepth(100);
    this.leftArrow.setVisible(false);
    
    this.leftArrowText = this.add.text(70, height - 60, '←', {
      fontSize: '32px',
      color: '#FFFFFF'
    });
    this.leftArrowText.setScrollFactor(0);
    this.leftArrowText.setDepth(100);
    this.leftArrowText.setVisible(false);
    
    // Right arrow
    this.rightArrow = this.add.graphics();
    this.rightArrow.fillStyle(0xFFFFFF, 0.8);
    this.rightArrow.fillTriangle(width - 30, height - 50, width - 60, height - 70, width - 60, height - 30);
    this.rightArrow.setScrollFactor(0);
    this.rightArrow.setDepth(100);
    this.rightArrow.setVisible(false);
    
    this.rightArrowText = this.add.text(width - 100, height - 60, '→', {
      fontSize: '32px',
      color: '#FFFFFF'
    });
    this.rightArrowText.setScrollFactor(0);
    this.rightArrowText.setDepth(100);
    this.rightArrowText.setVisible(false);
  }

  createTouchControls(width, height) {
    const buttonWidth = TOUCH_BUTTON_WIDTH;
    const buttonHeight = TOUCH_BUTTON_HEIGHT;
    const margin = TOUCH_BUTTON_MARGIN;
    const baseAlpha = 0.35;

    const leftX = margin + buttonWidth / 2;
    const leftY = height - margin - TOUCH_BUTTON_VERTICAL_OFFSET - buttonHeight / 2;
    const rightX = width - margin - buttonWidth / 2;
    const rightY = leftY;

    this.leftTouchBg = this.add.graphics();
    this.leftTouchBg.fillStyle(0x000000, baseAlpha);
    this.leftTouchBg.fillRoundedRect(
      margin,
      height - margin - TOUCH_BUTTON_VERTICAL_OFFSET - buttonHeight,
      buttonWidth,
      buttonHeight,
      26
    );
    this.leftTouchBg.lineStyle(2, 0xFFFFFF, 0.25);
    this.leftTouchBg.strokeRoundedRect(
      margin,
      height - margin - TOUCH_BUTTON_VERTICAL_OFFSET - buttonHeight,
      buttonWidth,
      buttonHeight,
      26
    );
    this.leftTouchBg.setScrollFactor(0);
    this.leftTouchBg.setDepth(90);

    this.rightTouchBg = this.add.graphics();
    this.rightTouchBg.fillStyle(0x000000, baseAlpha);
    this.rightTouchBg.fillRoundedRect(
      width - margin - buttonWidth,
      height - margin - TOUCH_BUTTON_VERTICAL_OFFSET - buttonHeight,
      buttonWidth,
      buttonHeight,
      26
    );
    this.rightTouchBg.lineStyle(2, 0xFFFFFF, 0.25);
    this.rightTouchBg.strokeRoundedRect(
      width - margin - buttonWidth,
      height - margin - TOUCH_BUTTON_VERTICAL_OFFSET - buttonHeight,
      buttonWidth,
      buttonHeight,
      26
    );
    this.rightTouchBg.setScrollFactor(0);
    this.rightTouchBg.setDepth(90);

    const tipOffset = Math.min(40, buttonWidth * 0.45);
    const baseOffset = Math.min(28, buttonWidth * 0.3);
    const verticalOffset = Math.min(45, buttonHeight * 0.4);
    const labelFontSize = Math.floor(Math.min(52, buttonWidth * 0.75));

    if (this.leftArrow) {
      this.leftArrow.clear();
      this.leftArrow.fillStyle(0xFFFFFF, 0.8);
      this.leftArrow.fillTriangle(
        leftX - tipOffset,
        leftY,
        leftX + baseOffset,
        leftY - verticalOffset,
        leftX + baseOffset,
        leftY + verticalOffset
      );
      this.leftArrow.setVisible(true);
      this.leftArrow.setScrollFactor(0);
      this.leftArrow.setDepth(120);
      this.leftArrow.setAlpha(0.45);
    }

    if (this.leftArrowText) {
      this.leftArrowText.setPosition(leftX, leftY);
      this.leftArrowText.setFontSize(labelFontSize);
      this.leftArrowText.setOrigin(0.5);
      this.leftArrowText.setVisible(true);
      this.leftArrowText.setAlpha(0.75);
      this.leftArrowText.setDepth(130);
    }

    if (this.rightArrow) {
      this.rightArrow.clear();
      this.rightArrow.fillStyle(0xFFFFFF, 0.8);
      this.rightArrow.fillTriangle(
        rightX + tipOffset,
        rightY,
        rightX - baseOffset,
        rightY - verticalOffset,
        rightX - baseOffset,
        rightY + verticalOffset
      );
      this.rightArrow.setVisible(true);
      this.rightArrow.setScrollFactor(0);
      this.rightArrow.setDepth(120);
      this.rightArrow.setAlpha(0.45);
    }

    if (this.rightArrowText) {
      this.rightArrowText.setPosition(rightX, rightY);
      this.rightArrowText.setFontSize(labelFontSize);
      this.rightArrowText.setOrigin(0.5);
      this.rightArrowText.setVisible(true);
      this.rightArrowText.setAlpha(0.75);
      this.rightArrowText.setDepth(130);
    }

  this.leftTouchZone = this.add.zone(leftX, leftY, buttonWidth, buttonHeight);
    this.leftTouchZone.setScrollFactor(0);
    this.leftTouchZone.setDepth(200);
    this.leftTouchZone.setInteractive({ useHandCursor: true });
    this.leftTouchZone.input.alwaysEnabled = true;
    this.leftTouchZone.isTouchControl = 'left';
    this.registerTouchZone(this.leftTouchZone, 'left');

  this.rightTouchZone = this.add.zone(rightX, rightY, buttonWidth, buttonHeight);
    this.rightTouchZone.setScrollFactor(0);
    this.rightTouchZone.setDepth(200);
    this.rightTouchZone.setInteractive({ useHandCursor: true });
    this.rightTouchZone.input.alwaysEnabled = true;
    this.rightTouchZone.isTouchControl = 'right';
    this.registerTouchZone(this.rightTouchZone, 'right');

    this.updateTouchButtonVisual('left', false);
    this.updateTouchButtonVisual('right', false);
  }

  registerTouchZone(zone, direction) {
    const pointerKey = direction === 'left' ? 'leftPointerId' : 'rightPointerId';

    zone.on('pointerdown', (pointer) => {
      if (pointer.event && pointer.event.stopPropagation) {
        pointer.event.stopPropagation();
      }
      this.setTouchControlState(direction, true, pointer.id);
    });

    const release = (pointer) => {
      if (pointer.event && pointer.event.stopPropagation) {
        pointer.event.stopPropagation();
      }
      if (pointer.id === this.touchControls[pointerKey]) {
        this.setTouchControlState(direction, false);
      }
    };

    zone.on('pointerup', release);
    zone.on('pointerupoutside', release);
    zone.on('pointerout', release);
    zone.on('pointermove', (pointer) => {
      if (!zone.getBounds().contains(pointer.x, pointer.y) && this.touchControls[pointerKey] === pointer.id) {
        this.setTouchControlState(direction, false);
      }
    });
    zone.on('pointercancel', release);
  }

  setTouchControlState(direction, isActive, pointerId = null) {
    if (!this.touchControls) return;

    const pointerKey = direction === 'left' ? 'leftPointerId' : 'rightPointerId';
    this.touchControls[direction] = isActive;
    this.touchControls[pointerKey] = isActive ? pointerId : null;
    this.updateTouchButtonVisual(direction, isActive);
  }

  updateTouchButtonVisual(direction, isActive) {
    const bg = direction === 'left' ? this.leftTouchBg : this.rightTouchBg;

    if (bg) {
      bg.setAlpha(isActive ? 0.6 : 0.35);
    }
  }

  createParachuteGraphics() {
    this.parachute = this.add.graphics();
    this.parachute.setDepth(10);
    this.parachute.visible = false;
  }

  // ===== Launch Sequence =====
  initiateLaunch() {
    this.launched = true;
    this.fuel = GameData.fuelCapacity;
    this.velocity = 0; // Start from 0 for realistic thrust buildup
    
    // Rocket always launches straight up
    this.rocketContainer.setAngle(0);
    
    // Engine ignition sequence (no shockwave duplicates)
    this.engineIgnitionSequence();
    
    // Create speed lines + rocket trail
    this.createSpeedLines();
    this.createRocketTrail();

    // Enable input for stage separation (tap anywhere outside controls)
    this.input.on('pointerdown', this.handleGlobalPointerDown, this);
    
    // Show real-time telemetry
    this.createTelemetryDisplay();
  }

  createGroundShockwave() {
    // Create continuous shockwave graphic that persists during first stage
    this.groundShockwave = this.add.graphics();
    this.groundShockwave.setDepth(10);
    
    const startX = this.rocketContainer.x;
    const startY = this.rocketContainer.y + 100;
    
    // Store position for updates
    this.shockwaveX = startX;
    this.shockwaveY = startY;
    this.shockwaveRadius = 0;
    this.shockwaveActive = true;
    
    // Pulsing shockwave animation
    this.shockwaveTween = this.tweens.add({
      targets: this,
      shockwaveRadius: 400,
      duration: 1500,
      ease: 'Sine.easeOut',
      repeat: -1, // Infinite repeat
      yoyo: false,
      onRepeat: () => {
        this.shockwaveRadius = 0; // Reset for next pulse
      }
    });
    
    // Ground dust particles - continuous during first stage
    const textureKey = this.textures.exists('particle-dot') ? 'particle-dot' : null;
    this.dustParticles = this.add.particles(startX, startY, textureKey, {
      speed: { min: 100, max: 200 },
      angle: { min: 60, max: 120 },
      scale: { start: 2, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0xCCCCCC, 0x999999, 0x666666],
      lifespan: 2000,
      frequency: 100, // Continuous emission
      blendMode: 'NORMAL'
    });
    
    // Flame sparks from the ground
    this.groundFlames = this.add.particles(startX, startY, textureKey, {
      speed: { min: 80, max: 150 },
      angle: { min: 70, max: 110 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0xFFFF00, 0xFFAA00, 0xFF4400],
      lifespan: 800,
      frequency: 80,
      blendMode: 'ADD'
    });
  }

  stopGroundShockwave() {
    // Stop the first stage shockwave effects
    if (this.shockwaveTween) {
      this.shockwaveTween.remove();
    }
    if (this.groundShockwave) {
      this.groundShockwave.destroy();
    }
    if (this.dustParticles) {
      this.dustParticles.stop();
      this.time.delayedCall(2000, () => {
        if (this.dustParticles) this.dustParticles.destroy();
      });
    }
    if (this.groundFlames) {
      this.groundFlames.stop();
      this.time.delayedCall(800, () => {
        if (this.groundFlames) this.groundFlames.destroy();
      });
    }
    this.shockwaveActive = false;
  }

  createSecondStageEffect() {
    // Smaller shockwave effect for second stage
    const shockwave = this.add.graphics();
    shockwave.setDepth(10);
    
    const startX = this.rocketContainer.x;
    const startY = this.rocketContainer.y;
    
    this.tweens.add({
      targets: { radius: 0, alpha: 1 },
      radius: 200, // Smaller radius
      alpha: 0,
      duration: 1000,
      ease: 'Cubic.easeOut',
      onUpdate: (tween) => {
        const value = tween.getValue();
        shockwave.clear();
        shockwave.lineStyle(6, 0xFFDD00, value.alpha);
        shockwave.strokeCircle(startX, startY, value.radius);
      },
      onComplete: () => shockwave.destroy()
    });
    
    // Smaller flame burst for second stage
    const textureKey = this.textures.exists('particle-dot') ? 'particle-dot' : null;
    const flameParticles = this.add.particles(startX, startY, textureKey, {
      speed: { min: 60, max: 120 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0xFFFFFF, 0xFFFF00, 0xFFAA00, 0xFF6600],
      lifespan: 600,
      quantity: 20,
      blendMode: 'ADD'
    });
    
    this.time.delayedCall(600, () => flameParticles.destroy());
  }

  engineIgnitionSequence() {
    // Ultra-simple ignition - just start and go!
    if (this.engineParticles) {
      const engineX = this.rocketContainer.x;
      const engineY = this.rocketContainer.y + 15;
      this.engineParticles.setPosition(engineX, engineY);
      this.engineParticles.start();
    }
    
    // Start flame core particles
    if (this.engineFlames) {
      const engineX = this.rocketContainer.x;
      const engineY = this.rocketContainer.y + 15;
      this.engineFlames.setPosition(engineX, engineY);
      this.engineFlames.start();
    }
    
    this.addTelemetryMessage('🚀 LIFTOFF!', 0xFF6600);
    this.hasLiftedOff = true;
    
    // Animate holding rods moving away
    if (this.holdingRods && this.holdingRods.length > 0) {
      this.holdingRods.forEach((rod, index) => {
        this.tweens.add({
          targets: rod,
          x: rod.x - 100,
          alpha: 0,
          duration: 1000,
          delay: index * 200,
          ease: 'Power2',
          onComplete: () => {
            rod.destroy();
          }
        });
      });
    }
    
    // Immediate smooth acceleration
    this.time.addEvent({
      delay: 50,
      repeat: 40,
      callback: () => {
        if (this.fuel > 0 && this.launched) {
          this.velocity += 0.5; // Faster acceleration
        }
      }
    });
    
    // Single shockwave effect
    this.createGroundShockwave();
    this.launchShakeEffect();
  }

  launchShakeEffect() {
    const shakeInterval = this.time.addEvent({
      delay: 100,
      loop: true,
      callback: () => {
        if (this.fuel > 0 && this.launched && this.altitude < 50) {
          this.cameras.main.shake(100, 0.003);
        } else if (this.altitude >= 50) {
          shakeInterval.remove();
        }
      }
    });
  }

  createTelemetryDisplay() {
    const width = this.cameras.main.width;
    
    this.telemetryBg = this.add.graphics();
    this.telemetryBg.fillStyle(0x000000, 0.6);
    this.telemetryBg.fillRoundedRect(10, 10, 250, 80, 8);
    this.telemetryBg.setDepth(100);
    this.telemetryBg.setScrollFactor(0);
    
    this.telemetryMsgText = this.add.text(20, 20, 'MISSION CONTROL ONLINE', {
      fontFamily: 'Courier New',
      fontSize: '12px',
      color: '#FFFF00'
    });
    this.telemetryMsgText.setDepth(101);
    this.telemetryMsgText.setScrollFactor(0);
  }

  addTelemetryMessage(msg) {
    if (this.telemetryMsgText) {
      this.telemetryMsgText.setText(msg);
      this.tweens.add({
        targets: this.telemetryMsgText,
        alpha: { from: 1, to: 0.5 },
        duration: 200,
        yoyo: true,
        repeat: 2
      });
    }
  }

  createSpeedLines() {
    this.speedLines = [];
    for (let i = 0; i < 10; i++) {
      const line = this.add.graphics();
      line.lineStyle(2, 0xFFFFFF, 0);
      line.lineBetween(0, 0, 0, 40);
      line.setDepth(5);
      this.speedLines.push(line);
    }
  }

  createRocketTrail() {
    const textureKey = this.textures.exists('particle-dot') ? 'particle-dot' : null;
    this.trailParticles = this.add.particles(0, 0, textureKey, {
      speed: { min: 10, max: 30 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 0.4, end: 0 },
      tint: [0xCCCCCC, 0x888888, 0x666666],
      lifespan: 1000,
      frequency: 50,
      blendMode: 'NORMAL',
      gravityY: -50
    });
    this.trailParticles.stop();
  }

  handleGlobalPointerDown(pointer) {
    if (pointer && pointer.targetObject && pointer.targetObject.isTouchControl) {
      return;
    }
    this.attemptStageSeparation();
  }

  attemptStageSeparation() {
    if (this.currentStage >= this.rocketStages.length - 1) return;
    
    const stage = this.rocketStages[this.currentStage];
    if (!stage || stage.separated) return;

    const fuelThreshold = 100 - (this.currentStage + 1) * (100 / GameData.rocketStages);
    
    if (this.fuel <= fuelThreshold + 5 && this.fuel >= fuelThreshold - 5) {
      this.separateStage(stage, true);
    } else if (this.fuel <= fuelThreshold + 10 && this.fuel >= fuelThreshold - 10) {
      this.separateStage(stage, false);
    }
  }

  separateStage(stage, perfect) {
    stage.separated = true;
    
    const isLastSeparation = (this.currentStage === this.rocketStages.length - 2);
    const isFirstSeparation = (this.currentStage === 0);
    
    // Stop first stage shockwave when first stage separates
    if (isFirstSeparation) {
      this.stopGroundShockwave();
      // Create second stage effect
      this.createSecondStageEffect();
    }
    
    let boost;
    if (isLastSeparation) {
      boost = perfect ? 100 : 70;
    } else {
      boost = perfect ? 50 : 30;
    }
    
    this.velocity += boost;
    
    // Visual feedback
    const flashText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 
      perfect ? '⭐ PERFECT! ⭐' : '✓ GOOD!', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: perfect ? '#FFD700' : '#00FF00',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 6
    });
    flashText.setOrigin(0.5);
    flashText.setScrollFactor(0);
    flashText.setDepth(1000);
    
    this.tweens.add({
      targets: flashText,
      alpha: 0,
      y: flashText.y - 100,
      duration: 1500,
      onComplete: () => flashText.destroy()
    });
    
    // Animate stage falling
    this.tweens.add({
      targets: stage,
      y: stage.y + 500,
      alpha: 0,
      duration: 2000,
      onComplete: () => stage.destroy()
    });
    
    this.currentStage++;
    
    const isNowOnLastStage = (this.currentStage === this.rocketStages.length - 1);
    
    if (isNowOnLastStage) {
      // Stop all engine effects
      this.engineParticles.stop();
      if (this.engineFlames) this.engineFlames.stop();
      if (this.engineParticlesOuter) this.engineParticlesOuter.stop();
      if (this.engineSmoke) this.engineSmoke.stop();
      
      this.waitingForParachute = true;
      
      const msgText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 100, 
        'FINAL BOOST!\nWaiting for apex...', {
        fontFamily: 'Arial',
        fontSize: '32px',
        color: '#FFD700',
        fontStyle: 'bold',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 4
      });
      msgText.setOrigin(0.5);
      msgText.setScrollFactor(0);
      msgText.setDepth(1000);
      
      this.time.delayedCall(3000, () => {
        if (msgText) msgText.destroy();
      });
    }
  }

  deployParachute() {
    console.log('Deploying parachute at velocity:', this.velocity, 'altitude:', this.altitude);
    
    // Stop all engine effects
    this.engineParticles.stop();
    if (this.engineParticlesOuter) this.engineParticlesOuter.stop();
    if (this.engineSmoke) this.engineSmoke.stop();
    
    // Show arrow controls
    if (this.leftArrow && this.rightArrow) {
      this.leftArrow.setVisible(true);
      this.rightArrow.setVisible(true);
      this.leftArrowText.setVisible(true);
      this.rightArrowText.setVisible(true);
    }
    
    // Draw parachute
    if (this.parachute) {
      this.parachute.visible = true;
      
      // Main canopy dome (red and white striped)
      this.parachute.fillStyle(0xFF0000, 1);
      this.parachute.fillCircle(0, -70, 50);
      this.parachute.fillStyle(0xFFFFFF, 1);
      for (let i = 0; i < 8; i++) {
        const angle = (i * 45 * Math.PI) / 180;
        this.parachute.beginPath();
        this.parachute.arc(0, -70, 50, angle, angle + (22.5 * Math.PI) / 180);
        this.parachute.lineTo(0, -70);
        this.parachute.closePath();
        this.parachute.fillPath();
      }
      
      // Suspension lines
      this.parachute.lineStyle(2, 0x000000, 1);
      for (let i = 0; i < 8; i++) {
        const angle = (i * 45 * Math.PI) / 180;
        const x = Math.cos(angle) * 50;
        const y = -70 + Math.sin(angle) * 50;
        this.parachute.strokeLineShape(new Phaser.Geom.Line(x, y, 0, 0));
      }
      
      // Small capsule connection point
      this.parachute.fillStyle(0x8B6F47, 1);
      this.parachute.fillCircle(0, -70, 5);
      this.parachute.lineStyle(2, 0x5A4A37, 1);
      this.parachute.strokeCircle(0, -70, 5);
    }

    // Slow down descent
    this.velocity = PARACHUTE_DESCENT;
  }

  // ===== Update Loop =====
  update(time, delta) {
    if (!this.launched) return;

    const deltaSeconds = delta / 1000;
    const targetAltitude = 300 + (GameData.currentLevel - 1) * 150;
    const isLevel1 = GameData.currentLevel === 1;

    // Update fuel
    if (this.currentStage < this.rocketStages.length - 1) {
      const fuelConsumptionRate = isLevel1 ? 5 : 10;
      this.fuel -= fuelConsumptionRate * deltaSeconds;
      this.fuel = Math.max(0, this.fuel);
    }

    // Update physics
    if (this.fuel > 0 && this.currentStage < this.rocketStages.length - 1) {
      this.velocity += (GameData.launchPower / 50) * deltaSeconds;
    } else {
      if (!this.parachute || !this.parachute.visible) {
        const gravityDecel = GRAVITY_DECEL * deltaSeconds;
        this.velocity -= gravityDecel;
      } else {
        this.velocity = PARACHUTE_DESCENT;
      }
    }

    // Update position based on angle
    let verticalSpeed;
    let horizontalSpeed;
    
    if (this.parachute && this.parachute.visible) {
      const currentAngleRad = (this.rocketContainer.angle * Math.PI) / 180;
      verticalSpeed = this.velocity * Math.cos(currentAngleRad);
      horizontalSpeed = this.velocity * Math.sin(currentAngleRad) * 3;
    } else {
      const angleRad = (this.launchAngle * Math.PI) / 180;
      verticalSpeed = this.velocity * Math.cos(angleRad);
      horizontalSpeed = this.velocity * Math.sin(angleRad) * 3;
    }

    const leftInputActive = (this.cursors?.left?.isDown ?? false) || this.touchControls.left;
    const rightInputActive = (this.cursors?.right?.isDown ?? false) || this.touchControls.right;

    this.updateTouchButtonVisual('left', leftInputActive);
    this.updateTouchButtonVisual('right', rightInputActive);

    // Add parachute steering
    if (this.parachute && this.parachute.visible) {
      const steeringSpeed = 150;
      const maxTiltAngle = 20;
      
      if (leftInputActive && !rightInputActive) {
        this.parachuteHorizontalSpeed = -steeringSpeed;
        const targetAngle = this.launchAngle - maxTiltAngle;
        this.rocketContainer.setAngle(Phaser.Math.Linear(this.rocketContainer.angle, targetAngle, 0.1));
        if (this.leftArrow) this.leftArrow.setAlpha(1);
        if (this.rightArrow) this.rightArrow.setAlpha(0.5);
        if (this.leftArrowText) this.leftArrowText.setAlpha(1);
        if (this.rightArrowText) this.rightArrowText.setAlpha(0.6);
      } else if (rightInputActive && !leftInputActive) {
        this.parachuteHorizontalSpeed = steeringSpeed;
        const targetAngle = this.launchAngle + maxTiltAngle;
        this.rocketContainer.setAngle(Phaser.Math.Linear(this.rocketContainer.angle, targetAngle, 0.1));
        if (this.rightArrow) this.rightArrow.setAlpha(1);
        if (this.leftArrow) this.leftArrow.setAlpha(0.5);
        if (this.rightArrowText) this.rightArrowText.setAlpha(1);
        if (this.leftArrowText) this.leftArrowText.setAlpha(0.6);
      } else {
        this.parachuteHorizontalSpeed *= 0.9;
        this.rocketContainer.setAngle(Phaser.Math.Linear(this.rocketContainer.angle, this.launchAngle, 0.1));
        if (this.leftArrow) this.leftArrow.setAlpha(0.8);
        if (this.rightArrow) this.rightArrow.setAlpha(0.8);
        if (this.leftArrowText) this.leftArrowText.setAlpha(0.8);
        if (this.rightArrowText) this.rightArrowText.setAlpha(0.8);
      }
      
      horizontalSpeed += this.parachuteHorizontalSpeed * deltaSeconds;
    } 
    // Add rocket steering during flight
    else if (this.altitude > 10) {
      const rocketSteeringSpeed = 100;
      const maxFlightTiltAngle = 15;
      
      if (!this.rocketHorizontalSpeed) this.rocketHorizontalSpeed = 0;
      
      if (leftInputActive && !rightInputActive) {
        this.rocketHorizontalSpeed = -rocketSteeringSpeed;
        const targetAngle = this.launchAngle - maxFlightTiltAngle;
        this.rocketContainer.setAngle(Phaser.Math.Linear(this.rocketContainer.angle, targetAngle, 0.08));
      } else if (rightInputActive && !leftInputActive) {
        this.rocketHorizontalSpeed = rocketSteeringSpeed;
        const targetAngle = this.launchAngle + maxFlightTiltAngle;
        this.rocketContainer.setAngle(Phaser.Math.Linear(this.rocketContainer.angle, targetAngle, 0.08));
      } else {
        this.rocketHorizontalSpeed *= 0.85;
        this.rocketContainer.setAngle(Phaser.Math.Linear(this.rocketContainer.angle, this.launchAngle, 0.05));
      }
      
      horizontalSpeed += this.rocketHorizontalSpeed * deltaSeconds;
    }

    this.altitude += verticalSpeed * deltaSeconds;
    this.rocketContainer.y -= verticalSpeed * deltaSeconds;
    this.rocketContainer.x += horizontalSpeed * deltaSeconds;

    // Update background
    this.updateBackground(this.altitude);

    // Fade out scenery elements as rocket climbs
    if (this.sceneryElements && this.altitude > 0) {
      const fadeProgress = Math.min(this.altitude / 300, 1);
      this.sceneryElements.forEach(element => {
        element.setAlpha(1 - fadeProgress);
      });
    }

    // Fade in asteroid
    if (this.asteroid && this.altitude > 100) {
      const asteroidFadeProgress = Math.min((this.altitude - 100) / 200, 1);
      this.asteroid.setAlpha(asteroidFadeProgress);
    }

    // Update engine particle position and angle to match rocket
    if (this.engineParticles && this.engineParticles.active) {
      const rocketAngleRad = (this.rocketContainer.angle * Math.PI) / 180;
      const engineOffset = ROCKET_ENGINE_OFFSET;
      
      const engineX = this.rocketContainer.x + Math.sin(rocketAngleRad) * engineOffset;
      const engineY = this.rocketContainer.y + Math.cos(rocketAngleRad) * engineOffset;
      
      this.engineParticles.setPosition(engineX, engineY);
      if (this.engineFlames) this.engineFlames.setPosition(engineX, engineY);
      if (this.engineParticlesOuter) this.engineParticlesOuter.setPosition(engineX, engineY);
      if (this.engineSmoke) this.engineSmoke.setPosition(engineX, engineY);
      
      const particleAngle = this.rocketContainer.angle + 90;
      this.engineParticles.setAngle({ min: particleAngle - 10, max: particleAngle + 10 });
      if (this.engineFlames) this.engineFlames.setAngle({ min: particleAngle - 5, max: particleAngle + 5 });
      if (this.engineParticlesOuter) this.engineParticlesOuter.setAngle({ min: particleAngle - 15, max: particleAngle + 15 });
      if (this.engineSmoke) this.engineSmoke.setAngle({ min: particleAngle - 20, max: particleAngle + 20 });
    }
    
    // Update ground shockwave effect during first stage
    if (this.shockwaveActive && this.groundShockwave) {
      this.groundShockwave.clear();
      const alpha = Math.max(0.3, 1 - (this.shockwaveRadius / 400));
      this.groundShockwave.lineStyle(8, 0xFFAA00, alpha);
      this.groundShockwave.strokeCircle(this.shockwaveX, this.shockwaveY, this.shockwaveRadius);
    }

    // Update rocket trail
    if (this.trailParticles && this.velocity > 50) {
      this.trailParticles.setPosition(this.rocketContainer.x, this.rocketContainer.y);
      if (!this.trailParticles.active) {
        this.trailParticles.start();
      }
    } else if (this.trailParticles && this.trailParticles.active) {
      this.trailParticles.stop();
    }

    // Update speed lines
    if (this.speedLines && this.velocity > 100) {
      this.speedLines.forEach((line, index) => {
        const speed = this.velocity / 10;
        const offsetX = Phaser.Math.Between(-100, 100);
        const lineAlpha = Math.min(this.velocity / 200, 0.6);
        
        line.clear();
        line.lineStyle(2, 0xFFFFFF, lineAlpha);
        
        const lineX = this.rocketContainer.x + offsetX;
        const lineY = this.rocketContainer.y - 300 + (index * 60);
        
        line.lineBetween(lineX, lineY, lineX, lineY + 40);
      });
    }

    // Update parachute position - place it ABOVE the rocket
    if (this.parachute && this.parachute.visible) {
      const numStages = GameData.rocketStages;
      const stageHeight = 70;
      const totalRocketHeight = numStages * stageHeight + 45; // +45 for nose cone
      
      this.parachute.x = this.rocketContainer.x;
      this.parachute.y = this.rocketContainer.y - totalRocketHeight; // Position above rocket
    }

    // Deploy parachute at apex (when velocity becomes negative after going up)
    if (this.waitingForParachute && this.velocity < 0 && !this.parachute.visible) {
      this.deployParachute();
      this.waitingForParachute = false;
    }

    // Update HUD
    this.fuelText.setText(`Fuel: ${Math.floor(this.fuel)}%`);
    this.angleText.setText(`Angle: ${this.launchAngle}°`);
    
    // Sonic boom effect
    if (!this.sonicBoomTriggered && Math.abs(this.velocity) > 100) {
      this.sonicBoomTriggered = true;
      this.createSonicBoom();
      this.addTelemetryMessage('⚡ SONIC BOOM! SUPERSONIC!');
    }
    
    // Max-Q notification
    if (!this.maxQTriggered && this.altitude > 50 && this.altitude < 100) {
      this.maxQTriggered = true;
      this.addTelemetryMessage('⚠️ MAX-Q - THROTTLE DOWN');
      this.cameras.main.shake(300, 0.008);
    }
    
    // Milestone achievements - Justitia asteroid distance milestones
    if (!this.milestone150k && this.altitude > 150000) {
      this.milestone150k = true;
      this.showAchievement('150,000m - Halfway to Justitia!');
      this.addTelemetryMessage('✓ 150km milestone - halfway there!');
    }
    if (!this.milestone300k && this.altitude > 300000) {
      this.milestone300k = true;
      this.showAchievement('300,000m - Near Justitia Orbit!');
      this.addTelemetryMessage('✓ 300km - approaching Justitia!');
    }

    // Check for landing on asteroid
    const horizontalDistance = Math.abs(this.rocketContainer.x - this.asteroidTargetX);
    const verticalDistance = Math.abs(this.rocketContainer.y - this.asteroidTargetY);
    const rocketHeight = 100;
    
    if (this.parachute && this.parachute.visible && this.velocity < 0) {
      const rocketBottom = this.rocketContainer.y + rocketHeight / 2;
      const asteroidTop = this.asteroidTargetY - ASTEROID_RADIUS;
      
      if (horizontalDistance < ASTEROID_RADIUS && Math.abs(rocketBottom - asteroidTop) < 40) {
        // Snap rocket to land perfectly on asteroid surface
        this.rocketContainer.y = asteroidTop - rocketHeight / 2;
        this.landOnAsteroid();
      }
    }

    // Check for failure
    if (this.altitude <= 0 && this.launched && this.velocity < 0) {
      if (isLevel1) {
        this.failedLaunch('Wrong Launch Angle!\nTry 0-3 degrees');
      } else {
        this.failedLaunch('Mission Failed!\nUpgrade your rocket!');
      }
    }
  }

  // ===== End Game =====
  landOnAsteroid() {
    this.launched = false;
    
    GameData.stars += 10;
    if (GameData.currentLevel === 1) {
      GameData.currentLevel = 2;
    }
    
    this.showUAECelebration();
    
    this.time.delayedCall(5000, () => {
      this.scene.start('RoverExplorationScene');
    });
  }

  showUAECelebration() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    const successText = this.add.text(width / 2, height / 2 - 200, '🎉 LANDING COMPLETE! 🎉', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#FFD700',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 8
    });
    successText.setOrigin(0.5);
    successText.setDepth(1000);
    
    this.tweens.add({
      targets: successText,
      scale: { from: 0, to: 1.2 },
      duration: 800,
      ease: 'Back.easeOut'
    });
    
    // Large UAE Flag
    const flagContainer = this.add.container(width / 2, height / 2 + 50);
    flagContainer.setDepth(1001);
    
    const flag = this.add.graphics();
    const flagWidth = 300;
    const flagHeight = 200;
    const redBarWidth = flagWidth / 4;
    const stripeHeight = flagHeight / 3;
    
    // Stripes
    flag.fillStyle(0x00732F, 1);
    flag.fillRect(-flagWidth / 2 + redBarWidth, -flagHeight / 2, flagWidth - redBarWidth, stripeHeight);
    flag.fillStyle(0xFFFFFF, 1);
    flag.fillRect(-flagWidth / 2 + redBarWidth, -flagHeight / 2 + stripeHeight, flagWidth - redBarWidth, stripeHeight);
    flag.fillStyle(0x000000, 1);
    flag.fillRect(-flagWidth / 2 + redBarWidth, -flagHeight / 2 + stripeHeight * 2, flagWidth - redBarWidth, stripeHeight);
    
    // Red bar
    flag.fillStyle(0xFF0000, 1);
    flag.fillRect(-flagWidth / 2, -flagHeight / 2, redBarWidth, flagHeight);
    
    flagContainer.add(flag);
    
    // Animate flag
    this.tweens.add({
      targets: flagContainer,
      scale: { from: 0, to: 1 },
      angle: { from: -10, to: 10 },
      duration: 1000,
      ease: 'Back.easeOut'
    });
    
    this.tweens.add({
      targets: flagContainer,
      angle: { from: -5, to: 5 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 1000
    });
    
    // Confetti
    for (let i = 0; i < 50; i++) {
      const confetti = this.add.graphics();
      const colors = [0xFF0000, 0x00732F, 0xFFFFFF, 0x000000, 0xFFD700];
      confetti.fillStyle(colors[i % colors.length], 1);
      confetti.fillRect(0, 0, 10, 10);
      confetti.setPosition(width / 2, height / 2);
      confetti.setDepth(1000);
      
      this.tweens.add({
        targets: confetti,
        x: width / 2 + Phaser.Math.Between(-300, 300),
        y: height / 2 + Phaser.Math.Between(-300, 300),
        alpha: 0,
        rotation: Phaser.Math.Between(0, 360),
        duration: 2000,
        ease: 'Cubic.easeOut',
        onComplete: () => confetti.destroy()
      });
    }
  }

  failedLaunch(message) {
    this.launched = false;
    
    const failText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2,
      message || 'Mission Failed!\nUpgrade your rocket!', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#E74C3C',
      fontStyle: 'bold',
      align: 'center',
      stroke: '#000000',
      strokeThickness: 6
    });
    failText.setOrigin(0.5);

    this.time.delayedCall(3000, () => {
      this.scene.start('MainMenuScene');
    });
  }

  createSonicBoom() {
    const x = this.rocketContainer.x;
    const y = this.rocketContainer.y;
    
    const shockwave = this.add.graphics();
    shockwave.setDepth(15);
    
    this.tweens.add({
      targets: { radius: 0, alpha: 1 },
      radius: 300,
      alpha: 0,
      duration: 800,
      ease: 'Cubic.easeOut',
      onUpdate: (tween) => {
        const value = tween.getValue();
        shockwave.clear();
        shockwave.lineStyle(6, 0xFFFFFF, value.alpha);
        shockwave.strokeCircle(x, y, value.radius);
        shockwave.lineStyle(4, 0x00FFFF, value.alpha * 0.7);
        shockwave.strokeCircle(x, y, value.radius * 0.8);
      },
      onComplete: () => shockwave.destroy()
    });
    
    // Screen flash
    const flash = this.add.graphics();
    flash.fillStyle(0xFFFFFF, 0.5);
    flash.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
    flash.setDepth(1000);
    flash.setScrollFactor(0);
    
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 200,
      onComplete: () => flash.destroy()
    });
    
    this.cameras.main.shake(500, 0.015);
  }

  showAchievement(text) {
    const width = this.cameras.main.width;
    
    const achievementBg = this.add.graphics();
    achievementBg.fillStyle(0xFFD700, 1);
    achievementBg.fillRoundedRect(width / 2 - 150, -100, 300, 80, 10);
    achievementBg.setDepth(2000);
    achievementBg.setScrollFactor(0);
    
    const achievementText = this.add.text(width / 2, -60, `🏆 ${text}`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#000000',
      fontStyle: 'bold'
    });
    achievementText.setOrigin(0.5);
    achievementText.setDepth(2001);
    achievementText.setScrollFactor(0);
    
    this.tweens.add({
      targets: [achievementBg, achievementText],
      y: '+=150',
      duration: 500,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(2000, () => {
          this.tweens.add({
            targets: [achievementBg, achievementText],
            y: '-=150',
            duration: 300,
            ease: 'Back.easeIn',
            onComplete: () => {
              achievementBg.destroy();
              achievementText.destroy();
            }
          });
        });
      }
    });
  }

  shutdown() {
    this.input.off('pointerdown', this.handleGlobalPointerDown, this);
    
    if (this.engineParticles) {
      this.engineParticles.stop();
    }
    if (this.engineParticlesOuter) {
      this.engineParticlesOuter.stop();
    }
    if (this.engineSmoke) {
      this.engineSmoke.stop();
    }
  }
}
