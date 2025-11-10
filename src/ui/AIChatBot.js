import Phaser from 'phaser';

export default class AIChatBot {
  constructor(scene) {
    this.scene = scene;
    this.isExpanded = false;
    this.messages = [];
    this.container = null;
  this.apiKey = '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';
    this.create();
  }

  create() {
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    // Main container - positioned to the left of the tips chatbot
    this.container = this.scene.add.container(width - 170, height - 80);
    this.container.setDepth(1000);

    // AI Chatbot avatar (collapsed state)
    this.avatar = this.scene.add.graphics();
    this.avatar.fillStyle(0xE24A90, 1); // Purple/pink color to distinguish from tips bot
    this.avatar.fillCircle(0, 0, 40);
    this.avatar.lineStyle(4, 0xFFFFFF, 1);
    this.avatar.strokeCircle(0, 0, 40);

  // AI icon highlight
  this.avatar.fillStyle(0xFFFFFF, 0.2);
  this.avatar.fillCircle(0, 0, 26);
  this.avatar.fillStyle(0xFFFFFF, 0.4);
  this.avatar.fillCircle(0, -10, 12);
  this.avatar.fillCircle(0, 12, 8);
    
    // Add "AI" text
    const aiText = this.scene.add.text(0, 0, 'AI', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    aiText.setOrigin(0.5);

    // Expanded chat window (hidden initially)
    this.chatWindow = this.scene.add.container(-320, -400);
    this.chatWindow.setVisible(false);

    const chatBg = this.scene.add.graphics();
    chatBg.fillStyle(0x1a1f3a, 0.95);
    chatBg.fillRoundedRect(0, 0, 350, 450, 15);
    chatBg.lineStyle(3, 0xE24A90, 1);
    chatBg.strokeRoundedRect(0, 0, 350, 450, 15);

    // Header
    const header = this.scene.add.graphics();
    header.fillStyle(0xE24A90, 1);
    header.fillRoundedRect(0, 0, 350, 40, { tl: 15, tr: 15, bl: 0, br: 0 });

    const headerText = this.scene.add.text(175, 20, '✨ AI Assistant', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    headerText.setOrigin(0.5);

    // Close button
    const closeBtn = this.scene.add.graphics();
    closeBtn.fillStyle(0xFF4444, 1);
    closeBtn.fillCircle(325, 20, 12);
    closeBtn.lineStyle(2, 0xFFFFFF, 1);
    closeBtn.lineBetween(320, 15, 330, 25);
    closeBtn.lineBetween(330, 15, 320, 25);
    closeBtn.setInteractive(new Phaser.Geom.Circle(325, 20, 12), Phaser.Geom.Circle.Contains);
    closeBtn.on('pointerdown', () => this.toggle());

    // Messages container with scroll
    this.messagesContainer = this.scene.add.container(10, 50);
    this.messagesBg = this.scene.add.graphics();
    this.messagesBg.fillStyle(0x0d1123, 1);
    this.messagesBg.fillRoundedRect(0, 0, 330, 300, 10);
    
    this.messagesText = this.scene.add.text(10, 10, 'Ask me anything about the rocket launch!', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#CCCCCC',
      wordWrap: { width: 310 }
    });

    this.messagesContainer.add([this.messagesBg, this.messagesText]);

    // Input area
    const inputBg = this.scene.add.graphics();
    inputBg.fillStyle(0x2a2f4a, 1);
    inputBg.fillRoundedRect(10, 360, 250, 40, 8);

    this.inputPlaceholder = this.scene.add.text(20, 380, 'Type your question...', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#666666'
    });
    this.inputPlaceholder.setOrigin(0, 0.5);

    // Cursor indicator (blinking |)
    this.cursor = this.scene.add.text(20, 380, '|', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#FFFFFF'
    });
    this.cursor.setOrigin(0, 0.5);
    this.cursor.setVisible(false);
    
    // Cursor blink animation
    this.cursorTween = this.scene.tweens.add({
      targets: this.cursor,
      alpha: { from: 1, to: 0 },
      duration: 530,
      yoyo: true,
      repeat: -1,
      paused: true
    });

    // Send button
    const sendBtn = this.scene.add.graphics();
    sendBtn.fillStyle(0xE24A90, 1);
    sendBtn.fillRoundedRect(270, 360, 70, 40, 8);
    sendBtn.setInteractive(new Phaser.Geom.Rectangle(270, 360, 70, 40), Phaser.Geom.Rectangle.Contains);
    sendBtn.on('pointerdown', () => this.sendMessage());

    const sendText = this.scene.add.text(305, 380, 'Send', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    });
    sendText.setOrigin(0.5);

    // Loading indicator
    this.loadingText = this.scene.add.text(175, 420, 'Thinking...', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#E24A90',
      fontStyle: 'italic'
    });
    this.loadingText.setOrigin(0.5);
    this.loadingText.setVisible(false);

    // Add everything to chat window
    this.chatWindow.add([
      chatBg, header, headerText, closeBtn, 
      this.messagesContainer, inputBg, this.inputPlaceholder, this.cursor,
      sendBtn, sendText, this.loadingText
    ]);

    // Add everything to main container
    this.container.add([this.avatar, aiText, this.chatWindow]);

    // Make avatar clickable
    this.avatar.setInteractive(new Phaser.Geom.Circle(0, 0, 40), Phaser.Geom.Circle.Contains);
    this.avatar.on('pointerdown', () => this.toggle());

    // Pulse animation for avatar
    this.scene.tweens.add({
      targets: this.avatar,
      scale: { from: 1, to: 1.1 },
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // Store user input
    this.userInput = '';
    
    // Create DOM input element for text entry
    this.createInputField();
  }

  createInputField() {
    // Create a visible HTML input field for keyboard input (better mobile support)
    const inputElement = document.createElement('input');
    inputElement.type = 'text';
    inputElement.id = 'ai-chat-input';
    inputElement.style.position = 'absolute';
    inputElement.style.opacity = '0'; // Invisible but functional
    inputElement.style.pointerEvents = 'none'; // Let clicks pass through to Phaser
    inputElement.style.left = '0px';
    inputElement.style.top = '0px';
    inputElement.style.width = '1px';
    inputElement.style.height = '1px';
    inputElement.style.fontSize = '16px'; // Prevent iOS zoom on focus
    inputElement.placeholder = 'Type your question...';
    inputElement.setAttribute('autocomplete', 'off');
    inputElement.setAttribute('autocorrect', 'off');
    inputElement.setAttribute('autocapitalize', 'off');
    inputElement.setAttribute('spellcheck', 'false');
    document.body.appendChild(inputElement);

    // Track focus state
    this.inputFocused = false;

    // Handle input changes
    inputElement.addEventListener('input', (e) => {
      this.userInput = e.target.value;
      this.updateInputDisplay();
    });

    // Handle focus
    inputElement.addEventListener('focus', () => {
      this.inputFocused = true;
      this.cursor.setVisible(true);
      this.cursorTween.resume();
      if (this.userInput.length === 0) {
        this.inputPlaceholder.setVisible(false);
      }
    });

    // Handle blur
    inputElement.addEventListener('blur', () => {
      this.inputFocused = false;
      this.cursor.setVisible(false);
      this.cursorTween.pause();
      if (this.userInput.length === 0) {
        this.inputPlaceholder.setVisible(true);
      }
    });

    // Handle Enter key
    inputElement.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.sendMessage();
      }
    });

    this.inputElement = inputElement;

    // Make input area clickable to focus the hidden input
    const inputArea = this.scene.add.graphics();
    inputArea.setInteractive(new Phaser.Geom.Rectangle(10, 360, 250, 40), Phaser.Geom.Rectangle.Contains);
    inputArea.on('pointerdown', (pointer) => {
      // Focus the input to trigger mobile keyboard
      this.inputElement.focus();
      
      // Prevent event bubbling
      if (pointer.event && pointer.event.stopPropagation) {
        pointer.event.stopPropagation();
      }
    });
    
    this.chatWindow.add(inputArea);
  }

  updateInputDisplay() {
    if (this.userInput.length > 0) {
      const displayText = this.userInput.substring(0, 30);
      this.inputPlaceholder.setText(displayText);
      this.inputPlaceholder.setColor('#FFFFFF');
      this.inputPlaceholder.setVisible(true);
      
      // Position cursor after text
      const textWidth = this.inputPlaceholder.width;
      this.cursor.setX(20 + textWidth + 2);
    } else {
      if (this.inputFocused) {
        this.inputPlaceholder.setVisible(false);
        this.cursor.setX(20);
      } else {
        this.inputPlaceholder.setText('Type your question...');
        this.inputPlaceholder.setColor('#666666');
        this.inputPlaceholder.setVisible(true);
      }
    }
  }

  toggle() {
    this.isExpanded = !this.isExpanded;
    this.chatWindow.setVisible(this.isExpanded);
    
    if (this.isExpanded) {
      // Small delay to ensure chatWindow is visible before focusing
      setTimeout(() => {
        this.inputElement.focus();
      }, 100);
    } else {
      this.inputElement.blur();
      this.cursor.setVisible(false);
      this.cursorTween.pause();
    }
  }

  async sendMessage() {
    if (!this.userInput.trim()) return;

    const userMessage = this.userInput;
    this.userInput = '';
    this.updateInputDisplay();
    this.inputElement.value = '';

    // Add user message to display
    this.addMessageToDisplay('You: ' + userMessage, '#4A90E2');

    // Show loading
    this.loadingText.setVisible(true);

    try {
      // Call OpenAI API
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant for a rocket launch game. Help players understand rocket physics, launch mechanics, and give tips about the game. Keep responses concise (2-3 sentences).'
            },
            ...this.messages,
            {
              role: 'user',
              content: userMessage
            }
          ],
          max_tokens: 150,
          temperature: 0.7
        })
      });

      const data = await response.json();
      
      if (data.choices && data.choices[0]) {
        const aiResponse = data.choices[0].message.content;
        this.messages.push({ role: 'user', content: userMessage });
        this.messages.push({ role: 'assistant', content: aiResponse });
        
        // Add AI response to display
        this.addMessageToDisplay('AI: ' + aiResponse, '#E24A90');
      } else {
        this.addMessageToDisplay('AI: Sorry, I encountered an error. Please try again.', '#FF4444');
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      this.addMessageToDisplay('AI: Connection error. Please check your internet.', '#FF4444');
    }

    // Hide loading
    this.loadingText.setVisible(false);
  }

  addMessageToDisplay(message, color) {
    const currentText = this.messagesText.text;
    const newText = currentText + '\n\n' + message;
    this.messagesText.setText(newText);
    this.messagesText.setColor(color);
    
    // Auto-scroll to bottom (simple approach - just show last messages)
    const lines = newText.split('\n');
    if (lines.length > 15) {
      // Keep only last 15 lines
      this.messagesText.setText(lines.slice(-15).join('\n'));
    }
  }

  destroy() {
    if (this.cursorTween) {
      this.cursorTween.stop();
    }
    if (this.container) {
      this.container.destroy();
    }
    if (this.inputElement) {
      this.inputElement.remove();
    }
  }
}
