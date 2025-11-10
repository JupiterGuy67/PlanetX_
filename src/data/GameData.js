// Game data manager - stores player progress, inventory, and game state
class GameData {
  constructor() {
    this.stars = 0;
    this.currentLevel = 1;
    this.rocketStages = 3;
    this.fuelCapacity = 100;
    this.launchPower = 100;
    this.inventory = {
      samples: [],
      asteroids: []
    };
    this.load();
  }

  save() {
    localStorage.setItem('planetExplorerData', JSON.stringify({
      stars: this.stars,
      currentLevel: this.currentLevel,
      rocketStages: this.rocketStages,
      fuelCapacity: this.fuelCapacity,
      launchPower: this.launchPower,
      inventory: this.inventory
    }));
  }

  load() {
    const data = localStorage.getItem('planetExplorerData');
    if (data) {
      const parsed = JSON.parse(data);
      this.stars = parsed.stars || 0;
      this.currentLevel = parsed.currentLevel || 1;
      this.rocketStages = parsed.rocketStages || 3;
      this.fuelCapacity = parsed.fuelCapacity || 100;
      this.launchPower = parsed.launchPower || 100;
      this.inventory = parsed.inventory || { samples: [], asteroids: [] };
    }
  }

  addStars(amount) {
    this.stars += amount;
    this.save();
  }

  addSample(sample) {
    this.inventory.samples.push(sample);
    this.save();
  }

  addAsteroid(asteroid) {
    if (!this.inventory.asteroids.find(a => a.id === asteroid.id)) {
      this.inventory.asteroids.push(asteroid);
      this.save();
    }
  }

  upgradeRocketStage() {
    const cost = 10;
    if (this.stars >= cost) {
      this.stars -= cost;
      this.rocketStages++;
      this.save();
      return true;
    }
    return false;
  }

  upgradeFuelCapacity() {
    const cost = 8;
    if (this.stars >= cost) {
      this.stars -= cost;
      this.fuelCapacity += 20;
      this.save();
      return true;
    }
    return false;
  }

  upgradeLaunchPower() {
    const cost = 12;
    if (this.stars >= cost) {
      this.stars -= cost;
      this.launchPower += 15;
      this.save();
      return true;
    }
    return false;
  }

  reset() {
    this.stars = 0;
    this.currentLevel = 1;
    this.rocketStages = 3;
    this.fuelCapacity = 100;
    this.launchPower = 100;
    this.inventory = { samples: [], asteroids: [] };
    this.save();
  }
}

export default new GameData();
