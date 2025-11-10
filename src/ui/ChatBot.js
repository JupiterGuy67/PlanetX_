import Phaser from 'phaser';

export default class ChatBot {
  constructor(scene) {
    this.scene = scene;
    this.isExpanded = false;
    this.currentTipIndex = 0;
    this.tips = [];
    this.container = null;
    this.hasBeenOpened = false; // Track if user has opened chatbot
    this.create();
  }

  create() {
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    // Main container
    this.container = this.scene.add.container(width - 80, height - 80);
    this.container.setDepth(1000);

    // Chatbot avatar (collapsed state)
    this.avatar = this.scene.add.graphics();
    this.avatar.fillStyle(0x4A90E2, 1);
    this.avatar.fillCircle(0, 0, 40);
    this.avatar.lineStyle(4, 0xFFFFFF, 1);
    this.avatar.strokeCircle(0, 0, 40);

    // Robot face
    this.avatar.fillStyle(0xFFFFFF, 1);
    this.avatar.fillCircle(-12, -8, 6); // Left eye
    this.avatar.fillCircle(12, -8, 6);  // Right eye
    this.avatar.lineStyle(3, 0xFFFFFF, 1);
    this.avatar.strokeRect(-15, 5, 30, 2); // Smile

    // Notification badge
    this.badge = this.scene.add.graphics();
    this.badge.fillStyle(0xFF4444, 1);
    this.badge.fillCircle(25, -25, 8);
    this.badge.lineStyle(2, 0xFFFFFF, 1);
    this.badge.strokeCircle(25, -25, 8);
    this.badgeText = this.scene.add.text(25, -25, '!', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    this.badgeText.setOrigin(0.5);

    // Expanded chat window (hidden initially)
    this.chatWindow = this.scene.add.container(-320, -280);
    this.chatWindow.setVisible(false);

    const chatBg = this.scene.add.graphics();
    chatBg.fillStyle(0x1a1f3a, 0.95);
    chatBg.fillRoundedRect(0, 0, 300, 250, 15);
    chatBg.lineStyle(3, 0x4A90E2, 1);
    chatBg.strokeRoundedRect(0, 0, 300, 250, 15);

    // Header
    const header = this.scene.add.graphics();
    header.fillStyle(0x4A90E2, 1);
    header.fillRoundedRect(0, 0, 300, 40, { tl: 15, tr: 15, bl: 0, br: 0 });

    const headerText = this.scene.add.text(150, 20, '🤖 Mission Assistant', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    headerText.setOrigin(0.5);

    // Close button
    const closeBtn = this.scene.add.graphics();
    closeBtn.fillStyle(0xFF4444, 1);
    closeBtn.fillCircle(275, 20, 12);
    closeBtn.lineStyle(2, 0xFFFFFF, 1);
    closeBtn.lineBetween(270, 15, 280, 25);
    closeBtn.lineBetween(280, 15, 270, 25);
    closeBtn.setInteractive(new Phaser.Geom.Circle(275, 20, 12), Phaser.Geom.Circle.Contains);
    closeBtn.on('pointerdown', () => this.toggle());

    // Tip text area
    this.tipText = this.scene.add.text(150, 140, '', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#FFFFFF',
      align: 'center',
      wordWrap: { width: 260 }
    });
    this.tipText.setOrigin(0.5);

    // Navigation buttons
    const prevBtn = this.scene.add.graphics();
    prevBtn.fillStyle(0x27AE60, 1);
    prevBtn.fillRoundedRect(20, 210, 60, 30, 5);
    prevBtn.setInteractive(new Phaser.Geom.Rectangle(20, 210, 60, 30), Phaser.Geom.Rectangle.Contains);
    prevBtn.on('pointerdown', () => this.previousTip());

    const prevText = this.scene.add.text(50, 225, '◀ Prev', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#FFFFFF'
    });
    prevText.setOrigin(0.5);

    const nextBtn = this.scene.add.graphics();
    nextBtn.fillStyle(0x27AE60, 1);
    nextBtn.fillRoundedRect(220, 210, 60, 30, 5);
    nextBtn.setInteractive(new Phaser.Geom.Rectangle(220, 210, 60, 30), Phaser.Geom.Rectangle.Contains);
    nextBtn.on('pointerdown', () => this.nextTip());

    this.nextText = this.scene.add.text(250, 225, 'Next ▶', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#FFFFFF'
    });
    this.nextText.setOrigin(0.5);

    // Tip counter
    this.tipCounter = this.scene.add.text(150, 225, '1/1', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#FFD700',
      fontStyle: 'bold'
    });
    this.tipCounter.setOrigin(0.5);

    // Add everything to chat window
    this.chatWindow.add([chatBg, header, headerText, closeBtn, this.tipText, 
                         prevBtn, prevText, nextBtn, this.nextText, this.tipCounter]);

    // Add everything to main container
    this.container.add([this.avatar, this.badge, this.badgeText, this.chatWindow]);

    // Make avatar clickable
    this.avatar.setInteractive(new Phaser.Geom.Circle(0, 0, 40), Phaser.Geom.Circle.Contains);
    this.avatar.on('pointerdown', () => this.toggle());

    // Pulse animation for avatar
    this.scene.tweens.add({
      targets: this.badge,
      scale: { from: 1, to: 1.3 },
      duration: 600,
      yoyo: true,
      repeat: -1
    });
  }

  toggle() {
    this.isExpanded = !this.isExpanded;
    this.chatWindow.setVisible(this.isExpanded);
    
    // Mark as opened when user expands it
    if (this.isExpanded) {
      this.hasBeenOpened = true;
    }
    
    // Badge should NEVER show after being opened once
    if (this.hasBeenOpened) {
      this.badge.setVisible(false);
      this.badgeText.setVisible(false);
    } else {
      // Only show badge when closed and never opened before
      this.badge.setVisible(!this.isExpanded);
      this.badgeText.setVisible(!this.isExpanded);
    }

    if (this.isExpanded) {
      this.updateTipDisplay();
    }
  }

  setTips(tips) {
    this.tips = tips;
    this.currentTipIndex = 0;
    this.updateTipDisplay();
  }

  addTip(tip) {
    this.tips.push(tip);
    this.updateTipDisplay();
  }

  nextTip() {
    if (this.tips.length === 0) return;
    
    // If on last tip, close the chatbot
    if (this.currentTipIndex === this.tips.length - 1) {
      this.toggle();
      return;
    }
    
    // Otherwise move to next tip
    if (this.currentTipIndex < this.tips.length - 1) {
      this.currentTipIndex++;
      this.updateTipDisplay();
    }
  }

  previousTip() {
    if (this.tips.length === 0) return;
    // Don't cycle to end - stop at first tip
    if (this.currentTipIndex > 0) {
      this.currentTipIndex--;
      this.updateTipDisplay();
    }
  }

  updateTipDisplay() {
    if (this.tips.length === 0) {
      this.tipText.setText('No tips available yet.\nStart playing!');
      this.tipCounter.setText('0/0');
      this.nextText.setText('Close');
      return;
    }

    this.tipText.setText(this.tips[this.currentTipIndex]);
    this.tipCounter.setText(`${this.currentTipIndex + 1}/${this.tips.length}`);
    
    // Change "Next" to "Close" on last tip
    if (this.currentTipIndex === this.tips.length - 1) {
      this.nextText.setText('Close');
    } else {
      this.nextText.setText('Next ▶');
    }
  }

  showTip(tip, duration = 3000) {
    if (!this.tips.includes(tip)) {
      this.addTip(tip);
    }
    
    // Auto-expand to show new tip
    if (!this.isExpanded) {
      this.toggle();
      
      // Auto-close after duration
      this.scene.time.delayedCall(duration, () => {
        if (this.isExpanded) {
          this.toggle();
        }
      });
    }
  }

  destroy() {
    if (this.container) {
      this.container.destroy();
    }
  }
}
