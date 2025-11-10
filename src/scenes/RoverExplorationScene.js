import Phaser from 'phaser';
import GameData from '../data/GameData';
import ChatBot from '../ui/ChatBot';

export default class RoverExplorationScene extends Phaser.Scene {
  constructor() {
    super({ key: 'RoverExplorationScene' });
    this.missionTime = 180; // 3 minutes in seconds
    this.samplesCollected = 0;
    this.totalSamples = 5;
    this.tasksCompleted = 0;
    this.totalTasks = 5;
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Create asteroid surface
    this.createAsteroidSurface(width, height);

    // Create rover
    this.createRover(width, height);

    // Create samples and obstacles
    this.createSamplesAndObstacles(width, height);

    // Create UI
    this.createUI(width, height);

    // Create controls
    this.createControls(width, height);

    // Start mission timer
    this.startMissionTimer();

    // Enable wire corruption events
    this.scheduleWireCorruption();

    // Create chatbot
    this.chatbot = new ChatBot(this);
    this.chatbot.setTips([
      '🚗 Tip: Use left/right buttons to move the rover across the surface!',
      '🧲 Tip: Activate gravity tool when near samples to collect them!',
      '🔫 Tip: Shoot rocks blocking your path with the pistol button!',
      '🔌 Tip: Quickly match wire colors to fix corruption!',
      '⏱️ Tip: Collect all samples before time runs out for 3 stars!'
    ]);
  }

  createAsteroidSurface(width, height) {
    // Space background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0e27, 0x0a0e27, 0x1a1f3a, 0x2d1b4e, 1);
    bg.fillRect(0, 0, width, height);

    // Stars
    for (let i = 0; i < 150; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height / 2);
      const size = Phaser.Math.FloatBetween(1, 3);
      bg.fillStyle(0xFFFFFF, Phaser.Math.FloatBetween(0.5, 1));
      bg.fillCircle(x, y, size);
    }

    // Create multiple floating meteors in space
    this.createMeteors(width, height);

    // Asteroid ground
    const ground = this.add.graphics();
    ground.fillStyle(0x8B7355, 1);
    
    // Create irregular surface
    const points = [];
    points.push(new Phaser.Geom.Point(0, height - 200));
    
    for (let x = 0; x <= width; x += 50) {
      const y = height - 200 + Phaser.Math.Between(-20, 20);
      points.push(new Phaser.Geom.Point(x, y));
    }
    
    points.push(new Phaser.Geom.Point(width, height - 200));
    points.push(new Phaser.Geom.Point(width, height));
    points.push(new Phaser.Geom.Point(0, height));
    
    ground.fillPoints(points, true);

    // Add craters
    this.createCraters(ground, width, height);

    // Physics ground
    this.groundY = height - 200;
  }

  createMeteors(width, height) {
    // Create multiple meteors floating in space
    const meteorData = [
      { x: 150, y: 100, size: 40, color: 0x8B7355, speed: 20 },
      { x: 400, y: 150, size: 60, color: 0x6B5D52, speed: 15 },
      { x: 700, y: 80, size: 35, color: 0x9B8365, speed: 25 },
      { x: 900, y: 120, size: 50, color: 0x7B6D55, speed: 18 },
      { x: 250, y: 200, size: 30, color: 0x8B8070, speed: 22 }
    ];

    this.meteors = [];

    meteorData.forEach((data, index) => {
      const meteor = this.add.container(data.x, data.y);
      meteor.setDepth(5);
      
      const meteorGraphics = this.add.graphics();
      
      // Main meteor body with irregular shape
      meteorGraphics.fillStyle(data.color, 1);
      meteorGraphics.fillCircle(0, 0, data.size);
      
      // Add craters on meteor
      meteorGraphics.fillStyle(data.color - 0x101010, 1);
      meteorGraphics.fillCircle(data.size * 0.3, -data.size * 0.2, data.size * 0.2);
      meteorGraphics.fillCircle(-data.size * 0.2, data.size * 0.3, data.size * 0.15);
      meteorGraphics.fillCircle(data.size * 0.1, data.size * 0.4, data.size * 0.12);
      
      // Darker shadows
      meteorGraphics.fillStyle(0x000000, 0.3);
      meteorGraphics.fillCircle(data.size * 0.4, data.size * 0.4, data.size * 0.3);
      
      meteor.add(meteorGraphics);
      
      // Slow rotation
      this.tweens.add({
        targets: meteor,
        angle: 360,
        duration: 10000 + index * 2000,
        repeat: -1,
        ease: 'Linear'
      });
      
      // Floating movement
      meteor.initialY = data.y;
      meteor.floatSpeed = data.speed;
      
      this.meteors.push(meteor);
    });
  }

  createCraters(graphics, width, height) {
    const craterPositions = [
      { x: 200, y: height - 180, r: 40 },
      { x: 500, y: height - 190, r: 60 },
      { x: 800, y: height - 185, r: 35 },
      { x: 950, y: height - 175, r: 45 }
    ];

    craterPositions.forEach(crater => {
      graphics.fillStyle(0x6B5D52, 1);
      graphics.fillCircle(crater.x, crater.y, crater.r);
      graphics.fillStyle(0x574A3F, 1);
      graphics.fillCircle(crater.x + 5, crater.y + 5, crater.r * 0.6);
    });
  }

  createRover(width, height) {
    this.rover = this.add.container(200, this.groundY - 60);
    
    // Rover body
    const body = this.add.graphics();
    body.fillStyle(0xC0C0C0, 1);
    body.fillRoundedRect(-40, -30, 80, 40, 5);
    
    // Solar panels
    body.fillStyle(0x1E3A8A, 1);
    body.fillRect(-50, -35, 100, 5);
    
    // Camera mast
    body.fillStyle(0x808080, 1);
    body.fillRect(-5, -50, 10, 20);
    body.fillCircle(0, -55, 8);
    
    // Pistol on top
    body.fillStyle(0x4A4A4A, 1);
    body.fillRect(10, -45, 15, 5);
    body.fillCircle(25, -43, 3);
    
    // Wheels
    body.fillStyle(0x2C2C2C, 1);
    body.fillCircle(-30, 10, 12);
    body.fillCircle(0, 10, 12);
    body.fillCircle(30, 10, 12);
    
    // Wheel treads
    body.lineStyle(2, 0x000000, 1);
    body.strokeCircle(-30, 10, 12);
    body.strokeCircle(0, 10, 12);
    body.strokeCircle(30, 10, 12);
    
    // Gravity tool (arm)
    this.gravityArm = this.add.graphics();
    this.gravityArm.lineStyle(4, 0xFFD700, 1);
    this.gravityArm.lineBetween(40, 0, 40, -20);
    this.gravityArm.fillStyle(0xFFD700, 1);
    this.gravityArm.fillCircle(40, -25, 8);
    
    this.rover.add(body);
    this.rover.add(this.gravityArm);
    
    this.roverSpeed = 0;
    this.roverActive = true;
  }

  createSamplesAndObstacles(width, height) {
    this.samples = this.add.group();
    this.rocks = this.add.group();
    
    // Create sample positions
    const samplePositions = [
      { x: 300, y: this.groundY - 30 },
      { x: 500, y: this.groundY - 30 },
      { x: 700, y: this.groundY - 30 },
      { x: 850, y: this.groundY - 30 },
      { x: 600, y: this.groundY - 30 }
    ];

    samplePositions.forEach((pos, index) => {
      // Random chance for rock obstacle
      if (index % 2 === 0 && index > 0) {
        const rock = this.add.graphics();
        rock.fillStyle(0x696969, 1);
        rock.fillCircle(pos.x + 50, pos.y, 20);
        rock.fillCircle(pos.x + 60, pos.y - 10, 15);
        rock.fillCircle(pos.x + 40, pos.y - 5, 12);
        rock.x = pos.x + 50;
        rock.y = pos.y;
        rock.destroyed = false;
        this.rocks.add(rock);
      }

      const sample = this.add.graphics();
      
      // Random crystal colors
      const colors = [0xFF00FF, 0x00FFFF, 0xFFFF00, 0x00FF00, 0xFF6347];
      const color = colors[index % colors.length];
      
      sample.fillStyle(color, 1);
      sample.fillCircle(0, 0, 8);
      sample.lineStyle(2, 0xFFFFFF, 0.8);
      sample.strokeCircle(0, 0, 8);
      
      // Add sparkle effect
      sample.fillStyle(0xFFFFFF, 1);
      sample.fillCircle(-3, -3, 2);
      sample.fillCircle(3, 2, 1);
      
      sample.x = pos.x;
      sample.y = pos.y;
      sample.collected = false;
      sample.sampleData = {
        name: `Sample ${index + 1}`,
        type: ['Crystal', 'Mineral', 'Rock', 'Ice', 'Metal'][index % 5],
        color: ['Magenta', 'Cyan', 'Yellow', 'Green', 'Red'][index % 5]
      };
      
      this.samples.add(sample);
      
      // Pulse animation
      this.tweens.add({
        targets: sample,
        scaleX: { from: 1, to: 1.2 },
        scaleY: { from: 1, to: 1.2 },
        alpha: { from: 0.8, to: 1 },
        duration: 1000,
        yoyo: true,
        repeat: -1
      });
    });
  }

  createUI(width, height) {
    // Mission panel
    const panel = this.add.graphics();
    panel.fillStyle(0x000000, 0.8);
    panel.fillRoundedRect(width / 2 - 300, 20, 600, 100, 10);

    // Timer
    this.timerText = this.add.text(width / 2 - 280, 40, this.formatTime(this.missionTime), {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#4A90E2',
      fontStyle: 'bold'
    });

    // Progress bar
    this.progressBarBg = this.add.graphics();
    this.progressBarBg.fillStyle(0x333333, 1);
    this.progressBarBg.fillRoundedRect(width / 2 - 250, 85, 500, 20, 10);

    this.progressBar = this.add.graphics();
    this.updateProgressBar();

    // Samples counter
    this.samplesText = this.add.text(width / 2 + 100, 40, `Samples: ${this.samplesCollected}/${this.totalSamples}`, {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#FFD700',
      fontStyle: 'bold'
    });

    // Reset button
    this.createResetButton(width, height);
  }

  createResetButton(width, height) {
    const resetBtn = this.add.graphics();
    resetBtn.fillStyle(0xE74C3C, 0.9);
    resetBtn.fillRoundedRect(width - 150, height - 220, 130, 50, 10);
    resetBtn.lineStyle(2, 0xFFFFFF, 1);
    resetBtn.strokeRoundedRect(width - 150, height - 220, 130, 50, 10);
    resetBtn.setInteractive(new Phaser.Geom.Rectangle(width - 150, height - 220, 130, 50), Phaser.Geom.Rectangle.Contains);
    resetBtn.setDepth(1500);

    const resetText = this.add.text(width - 85, height - 195, '🔄 RESET', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    resetText.setOrigin(0.5);
    resetText.setDepth(1500);

    resetBtn.on('pointerdown', () => {
      this.tweens.killAll();
      this.time.removeAllEvents();
      GameData.reset();
      this.scene.start('MainMenuScene');
    });
  }

  createControls(width, height) {
    const controlY = height - 150;
    const buttonSize = 80;
    const spacing = 100;

    // Left button
    this.leftBtn = this.createControlButton(width / 2 - spacing * 1.5, controlY, buttonSize, '◄', 0x3498DB);
    this.leftBtn.on('pointerdown', () => this.moveRover(-1));
    this.leftBtn.on('pointerup', () => this.stopRover());
    this.leftBtn.on('pointerout', () => this.stopRover());

    // Right button
    this.rightBtn = this.createControlButton(width / 2 - spacing * 0.5, controlY, buttonSize, '►', 0x3498DB);
    this.rightBtn.on('pointerdown', () => this.moveRover(1));
    this.rightBtn.on('pointerup', () => this.stopRover());
    this.rightBtn.on('pointerout', () => this.stopRover());

    // Gravity tool button
    this.gravityBtn = this.createControlButton(width / 2 + spacing * 0.5, controlY, buttonSize, '🧲', 0x27AE60);
    this.gravityBtn.on('pointerdown', () => this.useGravityTool());

    // Shoot button
    this.shootBtn = this.createControlButton(width / 2 + spacing * 1.5, controlY, buttonSize, '🔫', 0xE74C3C);
    this.shootBtn.on('pointerdown', () => this.shootPistol());
  }

  createControlButton(x, y, size, icon, color) {
    const btn = this.add.graphics();
    btn.fillStyle(color, 1);
    btn.fillRoundedRect(x - size / 2, y - size / 2, size, size, 10);
    btn.setInteractive(new Phaser.Geom.Rectangle(x - size / 2, y - size / 2, size, size), Phaser.Geom.Rectangle.Contains);
    
    const text = this.add.text(x, y, icon, {
      fontFamily: 'Arial',
      fontSize: '40px',
      color: '#FFFFFF'
    });
    text.setOrigin(0.5);
    
    return btn;
  }

  moveRover(direction) {
    if (!this.roverActive) return;
    this.roverSpeed = direction * 200;
  }

  stopRover() {
    this.roverSpeed = 0;
  }

  useGravityTool() {
    if (!this.roverActive) return;

    // Animate gravity arm
    this.tweens.add({
      targets: this.gravityArm,
      scaleY: 1.5,
      duration: 200,
      yoyo: true
    });

    // Check for nearby samples
    this.samples.getChildren().forEach(sample => {
      if (sample.collected) return;
      
      const distance = Phaser.Math.Distance.Between(this.rover.x, this.rover.y, sample.x, sample.y);
      
      if (distance < 80) {
        this.collectSample(sample);
      }
    });
  }

  collectSample(sample) {
    sample.collected = true;
    this.samplesCollected++;
    this.tasksCompleted++;
    
    // Add to inventory
    GameData.addSample(sample.sampleData);
    
    // Animate collection
    this.tweens.add({
      targets: sample,
      y: sample.y - 100,
      alpha: 0,
      scale: 0.5,
      duration: 500,
      onComplete: () => {
        sample.destroy();
      }
    });

    // Update UI
    this.samplesText.setText(`Samples: ${this.samplesCollected}/${this.totalSamples}`);
    this.updateProgressBar();

    // Check if all samples collected
    if (this.samplesCollected >= this.totalSamples) {
      this.completeMission();
    }
  }

  shootPistol() {
    if (!this.roverActive) return;

    // Create bullet
    const bullet = this.add.circle(this.rover.x + 25, this.rover.y - 43, 5, 0xFFFF00);
    
    // Shoot animation
    this.tweens.add({
      targets: bullet,
      x: bullet.x + 200,
      duration: 500,
      onUpdate: () => {
        // Check collision with rocks
        this.rocks.getChildren().forEach(rock => {
          if (rock.destroyed) return;
          
          const distance = Phaser.Math.Distance.Between(bullet.x, bullet.y, rock.x, rock.y);
          
          if (distance < 30) {
            this.destroyRock(rock);
            bullet.destroy();
            this.tasksCompleted++;
            this.updateProgressBar();
          }
        });
      },
      onComplete: () => {
        bullet.destroy();
      }
    });

    // Muzzle flash
    const flash = this.add.circle(this.rover.x + 25, this.rover.y - 43, 8, 0xFFFFFF, 0.8);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      scale: 2,
      duration: 200,
      onComplete: () => flash.destroy()
    });
  }

  destroyRock(rock) {
    rock.destroyed = true;
    
    // Create fragments
    for (let i = 0; i < 8; i++) {
      const fragment = this.add.circle(rock.x, rock.y, Phaser.Math.Between(3, 8), 0x696969);
      const angle = (i / 8) * Math.PI * 2;
      const speed = Phaser.Math.Between(50, 150);
      
      this.tweens.add({
        targets: fragment,
        x: fragment.x + Math.cos(angle) * speed,
        y: fragment.y + Math.sin(angle) * speed,
        alpha: 0,
        duration: 1000,
        onComplete: () => fragment.destroy()
      });
    }
    
    rock.destroy();
  }

  scheduleWireCorruption() {
    const delay = Phaser.Math.Between(20000, 40000);
    this.time.delayedCall(delay, () => {
      if (this.roverActive && this.missionTime > 0) {
        this.showWireRepairMinigame();
      }
    });
  }

  showWireRepairMinigame() {
    this.roverActive = false;
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Dim background
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.8);
    overlay.fillRect(0, 0, width, height);

    // Minigame panel
    const panel = this.add.graphics();
    panel.fillStyle(0x2C3E50, 1);
    panel.fillRoundedRect(width / 2 - 300, height / 2 - 250, 600, 500, 15);

    const title = this.add.text(width / 2, height / 2 - 200, 'WIRE CORRUPTION!\nMatch the colors', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#E74C3C',
      fontStyle: 'bold',
      align: 'center'
    });
    title.setOrigin(0.5);

    const wireColors = [
      { color: 0xFF0000, name: 'RED' },
      { color: 0x00FF00, name: 'GREEN' },
      { color: 0x0000FF, name: 'BLUE' }
    ];

    const leftWires = [];
    const rightWires = [];
    const matches = [0, 1, 2];
    Phaser.Utils.Array.Shuffle(matches);

    // Left side wires
    wireColors.forEach((wire, i) => {
      const y = height / 2 - 100 + i * 80;
      const wireGraphic = this.add.graphics();
      wireGraphic.lineStyle(8, wire.color, 1);
      wireGraphic.strokeLineShape(new Phaser.Geom.Line(width / 2 - 250, y, width / 2 - 150, y));
      wireGraphic.fillStyle(wire.color, 1);
      wireGraphic.fillCircle(width / 2 - 150, y, 15);
      wireGraphic.setInteractive(new Phaser.Geom.Circle(width / 2 - 150, y, 15), Phaser.Geom.Circle.Contains);
      wireGraphic.wireIndex = i;
      wireGraphic.isLeft = true;
      leftWires.push(wireGraphic);
    });

    // Right side wires (shuffled)
    matches.forEach((matchIndex, i) => {
      const y = height / 2 - 100 + i * 80;
      const wire = wireColors[matchIndex];
      const wireGraphic = this.add.graphics();
      wireGraphic.lineStyle(8, wire.color, 1);
      wireGraphic.strokeLineShape(new Phaser.Geom.Line(width / 2 + 150, y, width / 2 + 250, y));
      wireGraphic.fillStyle(wire.color, 1);
      wireGraphic.fillCircle(width / 2 + 150, y, 15);
      wireGraphic.setInteractive(new Phaser.Geom.Circle(width / 2 + 150, y, 15), Phaser.Geom.Circle.Contains);
      wireGraphic.wireIndex = matchIndex;
      wireGraphic.isLeft = false;
      rightWires.push(wireGraphic);
    });

    let selectedLeft = null;
    let selectedRight = null;
    let matchedCount = 0;

    const selectWire = (wire) => {
      if (wire.isLeft) {
        if (selectedLeft) selectedLeft.clearTint();
        selectedLeft = wire;
        wire.setTint(0xFFFFFF);
      } else {
        if (selectedRight) selectedRight.clearTint();
        selectedRight = wire;
        wire.setTint(0xFFFFFF);
      }

      if (selectedLeft && selectedRight) {
        if (selectedLeft.wireIndex === selectedRight.wireIndex) {
          // Match!
          matchedCount++;
          selectedLeft.setAlpha(0.3);
          selectedRight.setAlpha(0.3);
          selectedLeft.removeInteractive();
          selectedRight.removeInteractive();
          
          if (matchedCount === 3) {
            // All matched!
            this.time.delayedCall(500, () => {
              overlay.destroy();
              panel.destroy();
              title.destroy();
              leftWires.forEach(w => w.destroy());
              rightWires.forEach(w => w.destroy());
              this.roverActive = true;
              this.tasksCompleted++;
              this.updateProgressBar();
            });
          }
          
          selectedLeft = null;
          selectedRight = null;
        } else {
          // No match
          this.time.delayedCall(500, () => {
            selectedLeft.clearTint();
            selectedRight.clearTint();
            selectedLeft = null;
            selectedRight = null;
          });
        }
      }
    };

    leftWires.forEach(wire => wire.on('pointerdown', () => selectWire(wire)));
    rightWires.forEach(wire => wire.on('pointerdown', () => selectWire(wire)));
  }

  startMissionTimer() {
    this.missionTimer = this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.missionTime--;
        this.timerText.setText(this.formatTime(this.missionTime));
        
        if (this.missionTime <= 0) {
          this.missionTimer.remove();
          this.endMission(0);
        }
      },
      loop: true
    });
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  updateProgressBar() {
    this.progressBar.clear();
    
    const baseProgress = (this.tasksCompleted / this.totalTasks) * 0.7;
    
    this.progressBar.fillStyle(0x27AE60, 1);
    this.progressBar.fillRoundedRect(
      this.cameras.main.width / 2 - 248,
      87,
      496 * baseProgress,
      16,
      8
    );
  }

  completeMission() {
    if (this.missionTimer) {
      this.missionTimer.remove();
    }

    // Calculate stars based on time
    const timeElapsed = 180 - this.missionTime;
    let stars = 0;
    
    if (timeElapsed <= 90) stars = 3; // 1:30 or less
    else if (timeElapsed <= 120) stars = 2; // 2:00 or less
    else if (timeElapsed <= 150) stars = 1; // 2:30 or less
    
    // Plant flag
    this.plantFlag();
    
    this.time.delayedCall(2000, () => {
      this.endMission(stars);
    });
  }

  plantFlag() {
    const flagX = this.rover.x + 100;
    const flagY = this.groundY - 80;

    // Flag pole
    const pole = this.add.graphics();
    pole.lineStyle(4, 0x808080, 1);
    pole.strokeLineShape(new Phaser.Geom.Line(flagX, flagY + 60, flagX, flagY));

    // Flag
    const flag = this.add.graphics();
    flag.fillStyle(0x3498DB, 1);
    flag.fillTriangle(flagX, flagY, flagX, flagY + 30, flagX + 50, flagY + 15);
    
    // Flag animation
    this.tweens.add({
      targets: flag,
      scaleX: { from: 1, to: 0.9 },
      duration: 1000,
      yoyo: true,
      repeat: -1
    });
  }

  endMission(stars) {
    GameData.addStars(stars);
    
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Results panel
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.9);
    overlay.fillRect(0, 0, width, height);

    const panel = this.add.graphics();
    panel.fillStyle(0x2C3E50, 1);
    panel.fillRoundedRect(width / 2 - 300, height / 2 - 250, 600, 500, 15);

    const title = this.add.text(width / 2, height / 2 - 180, 
      stars > 0 ? 'MISSION COMPLETE!' : 'MISSION FAILED', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: stars > 0 ? '#27AE60' : '#E74C3C',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    // Stars display
    const starsText = this.add.text(width / 2, height / 2 - 80, '⭐'.repeat(stars), {
      fontFamily: 'Arial',
      fontSize: '64px'
    });
    starsText.setOrigin(0.5);

    const earnedText = this.add.text(width / 2, height / 2, `Stars Earned: ${stars}`, {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    earnedText.setOrigin(0.5);

    // Return button
    const returnBtn = this.add.graphics();
    returnBtn.fillStyle(0x3498DB, 1);
    returnBtn.fillRoundedRect(width / 2 - 150, height / 2 + 100, 300, 80, 15);
    returnBtn.setInteractive(new Phaser.Geom.Rectangle(width / 2 - 150, height / 2 + 100, 300, 80), Phaser.Geom.Rectangle.Contains);

    const returnText = this.add.text(width / 2, height / 2 + 140, 'Return to Base', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    returnText.setOrigin(0.5);

    returnBtn.on('pointerdown', () => {
      this.scene.start('MainMenuScene');
    });
  }

  update(time, delta) {
    if (!this.roverActive) return;

    // Move rover
    if (this.roverSpeed !== 0) {
      const newX = this.rover.x + (this.roverSpeed * delta) / 1000;
      
      // Constrain to screen
      if (newX > 100 && newX < this.cameras.main.width - 100) {
        this.rover.x = newX;
      }
    }

    // Animate floating meteors
    if (this.meteors) {
      this.meteors.forEach(meteor => {
        const offset = Math.sin(time / 1000 + meteor.x) * meteor.floatSpeed;
        meteor.y = meteor.initialY + offset;
      });
    }
  }
}
