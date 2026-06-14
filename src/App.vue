<template>
  <div class="app-container">
    <div v-if="gamePhase === 'menu'" class="menu-screen">
      <div class="menu-header">
        <h1 class="game-title">🦠 病毒防御战 🛡️</h1>
        <p class="game-subtitle">人体免疫系统塔防游戏</p>
      </div>

      <div class="menu-content">
        <div class="menu-section">
          <ModeSelector
            :currentMode="selectedMode"
            :totalWavesCompleted="totalWavesCompleted"
            @selectMode="handleModeSelect"
            @selectChallenge="handleChallengeSelect"
          />
        </div>

        <div v-if="selectedMode === 'story'" class="menu-section">
          <SceneSelector
            :currentScene="selectedScene"
            :currentWave="storyProgress"
            :gameMode="selectedMode"
            @selectScene="handleSceneSelect"
          />
        </div>

        <div class="menu-actions">
          <button class="btn-primary btn-large" @click="startGame">
            🚀 开始战斗
          </button>
          <button class="btn-secondary" @click="showLeaderboard = true">
            🏆 排行榜
          </button>
          <button class="btn-secondary" @click="showEducation = true">
            📚 免疫学堂
          </button>
        </div>
      </div>

      <div class="menu-footer">
        <p>💡 提示：合理搭配免疫细胞，建立最强防线！</p>
      </div>
    </div>

    <div v-else class="game-screen">
      <div class="game-top-bar">
        <button class="btn-back" @click="backToMenu">
          ← 返回菜单
        </button>
        <div class="scene-info">
          <span class="scene-icon">{{ currentSceneConfig?.icon }}</span>
          <span class="scene-name">{{ currentSceneConfig?.name }}</span>
        </div>
        <div class="top-buttons">
          <button class="btn-icon" @click="showUpgradeTree = !showUpgradeTree" title="升级树">
            🧬
          </button>
          <button class="btn-icon" @click="showEducation = true" title="免疫学堂">
            📚
          </button>
          <button class="btn-icon" @click="showLeaderboard = true" title="排行榜">
            🏆
          </button>
        </div>
      </div>

      <div class="game-main-area">
        <div class="game-left">
          <TowerShop
            :antibodies="gameState.antibodies"
            :selectedTower="selectedTower"
            :currentWave="gameState.currentWave"
            :gameMode="gameState.gameMode"
            @selectTower="handleSelectTower"
            @showEducation="handleShowEducation"
          />
        </div>

        <div class="game-center">
          <HUD
            :health="gameState.health"
            :antibodies="gameState.antibodies"
            :currentWave="gameState.currentWave"
            :totalWaves="gameState.totalWaves"
            :waveInProgress="gameState.waveInProgress"
            :isPaused="gameState.isPaused"
            @startWave="handleStartWave"
            @togglePause="handleTogglePause"
          />
          
          <GameCanvas
            ref="gameCanvas"
            :selectedTower="selectedTower"
            @placeTower="handlePlaceTower"
            @cancelPlacement="selectedTower = null"
          />
        </div>

        <div v-if="showUpgradeTree" class="game-right">
          <UpgradeTree
            :antibodies="gameState.antibodies"
            :upgradeLevels="gameState.upgradeLevels"
            @purchaseUpgrade="handlePurchaseUpgrade"
          />
        </div>
      </div>

      <GameOverModal
        v-if="gameState.gameOver && showGameOverModal"
        :gameWon="gameState.gameWon"
        :currentWave="gameState.currentWave"
        :totalWaves="gameState.totalWaves"
        :score="gameState.score"
        :virusesKilled="gameState.virusesKilled"
        :scene="gameState.currentScene"
        :mode="gameState.gameMode"
        @restart="handleRestart"
        @backToMenu="backToMenu"
        @share="handleShare"
        @showLeaderboard="showLeaderboard = true"
      />
    </div>

    <EducationModal
      v-if="showEducation"
      :defaultKey="educationKey"
      @close="closeEducation"
    />

    <Leaderboard
      v-if="showLeaderboard"
      :records="leaderboardRecords"
      @close="showLeaderboard = false"
      @clearRecords="handleClearRecords"
    />

    <div v-if="showMessage" class="message-toast" :class="messageType">
      {{ message }}
    </div>
  </div>
</template>

<script setup>import { ref, reactive, computed, onMounted, onUnmounted, provide } from 'vue';
import { GameEngine } from './game/engine.js';
import { TOWER_TYPES, SCENES } from './game/config.js';
import GameCanvas from './components/GameCanvas.vue';
import HUD from './components/HUD.vue';
import TowerShop from './components/TowerShop.vue';
import GameOverModal from './components/GameOverModal.vue';
import ModeSelector from './components/ModeSelector.vue';
import SceneSelector from './components/SceneSelector.vue';
import UpgradeTree from './components/UpgradeTree.vue';
import EducationModal from './components/EducationModal.vue';
import Leaderboard from './components/Leaderboard.vue';
const gamePhase = ref('menu');
const selectedMode = ref('story');
const selectedScene = ref('lung');
const selectedChallenge = ref(0);
const selectedTower = ref(null);
const showGameOverModal = ref(false);
const showEducation = ref(false);
const showLeaderboard = ref(false);
const showUpgradeTree = ref(true);
const educationKey = ref(null);
const showMessage = ref(false);
const message = ref('');
const messageType = ref('info');
const storyProgress = ref(0);
const totalWavesCompleted = ref(0);
const leaderboardRecords = ref([]);
const gameCanvas = ref(null);
let gameEngine = null;
let animationId = null;
const gameState = reactive({
 health: 20,
 antibodies: 100,
 currentWave: 0,
 totalWaves: 7,
 waveInProgress: false,
 gameOver: false,
 gameWon: false,
 isPaused: false,
 score: 0,
 virusesKilled: 0,
 currentScene: 'lung',
 gameMode: 'story',
 upgradeLevels: {}
});
const currentSceneConfig = computed(() => {
 return SCENES[gameState.currentScene] || SCENES.lung;
});
const showGameMessage = (msg, type = 'info', duration = 2000) => {
 message.value = msg;
 messageType.value = type;
 showMessage.value = true;
 setTimeout(() => {
 showMessage.value = false;
 }, duration);
};
const updateGameState = () => {
 if (!gameEngine)
 return;
 const state = gameEngine.getState();
 Object.assign(gameState, state);
 if (gameCanvas.value) {
 gameCanvas.value.setScene(state.currentScene);
 }
};
const gameLoop = (currentTime) => {
 if (!gameEngine)
 return;
 gameEngine.update(currentTime);
 updateGameState();
 if (gameCanvas.value) {
 gameCanvas.value.render();
 }
 animationId = requestAnimationFrame(gameLoop);
};
const getGameEngine = () => gameEngine;
provide('gameEngine', getGameEngine);
const handleModeSelect = (mode) => {
  selectedMode.value = mode
}

const handleChallengeSelect = (index) => {
  selectedChallenge.value = index
}

const handleSceneSelect = (scene) => {
  selectedScene.value = scene
}
const startGame = () => {
 if (!gameEngine) {
 gameEngine = new GameEngine();
 setupGameListeners();
 }
 gameEngine.reset();
 gameEngine.setGameMode(selectedMode.value);
 if (selectedMode.value === 'story') {
 gameEngine.setScene(selectedScene.value);
 }
 else if (selectedMode.value === 'daily') {
 gameEngine.setDailyChallenge(selectedChallenge.value);
 }
 else if (selectedMode.value === 'endless') {
 gameEngine.setScene(selectedScene.value);
 }
 showGameOverModal.value = false;
 gamePhase.value = 'playing';
 updateGameState();
 if (animationId) {
 cancelAnimationFrame(animationId);
 }
 animationId = requestAnimationFrame(gameLoop);
 showGameMessage('战斗开始！部署你的免疫细胞！', 'info');
};
const setupGameListeners = () => {
 if (!gameEngine)
 return;
 gameEngine.on('virusKilled', () => {
 updateGameState();
 });
 gameEngine.on('virusReachedEnd', () => {
 updateGameState();
 });
 gameEngine.on('waveComplete', () => {
 updateGameState();
 if (!gameEngine.gameOver) {
 showGameMessage(`第 ${gameEngine.currentWave} 波完成！`, 'success');
 if (gameState.gameMode === 'story') {
 const totalWaves = getTotalStoryWaves();
 if (gameEngine.currentWave > totalWavesCompleted.value) {
 totalWavesCompleted.value = gameEngine.currentWave;
 localStorage.setItem('virusDefenseProgress', JSON.stringify({
 totalWaves: totalWavesCompleted.value,
 storyProgress: storyProgress.value
 }));
 }
 }
 }
 });
 gameEngine.on('gameWon', () => {
 updateGameState();
 showGameOverModal.value = true;
 updateLeaderboard();
 showGameMessage('🎉 恭喜！你成功抵御了所有病毒！', 'success', 3000);
 });
 gameEngine.on('gameLost', () => {
 updateGameState();
 showGameOverModal.value = true;
 updateLeaderboard();
 showGameMessage('💔 游戏结束！病毒攻破了防线...', 'error', 3000);
 });
};
const getTotalStoryWaves = () => {
 let total = 0;
 for (const scene of Object.values(SCENES)) {
 total += scene.waves?.length || 0;
 }
 return total;
};
const handleSelectTower = (type) => {
 if (selectedTower.value === type) {
 selectedTower.value = null;
 }
 else {
 selectedTower.value = type;
 showGameMessage(`已选择 ${TOWER_TYPES[type].name}，点击地图放置`, 'info');
 }
};
const handlePlaceTower = (x, y) => {
 if (!selectedTower.value || !gameEngine)
 return false;
 const success = gameEngine.placeTower(selectedTower.value, x, y);
 if (success) {
 showGameMessage('免疫细胞部署成功！', 'success');
 selectedTower.value = null;
 }
 else {
 showGameMessage('无法在此位置部署！', 'error');
 }
 return success;
};
const handleStartWave = () => {
 if (!gameEngine)
 return;
 gameEngine.startWave();
 showGameMessage(`第 ${gameEngine.currentWave + 1} 波开始！`, 'info');
};
const handleTogglePause = () => {
 if (!gameEngine)
 return;
 const isPaused = gameEngine.togglePause();
 showGameMessage(isPaused ? '游戏已暂停' : '游戏继续', 'info');
};
const handlePurchaseUpgrade = (key) => {
 if (!gameEngine)
 return;
 const success = gameEngine.purchaseUpgrade(key);
 if (success) {
 showGameMessage('升级成功！', 'success');
 }
 else {
 showGameMessage('升级失败！', 'error');
 }
 updateGameState();
};
const handleShowEducation = (key) => {
 educationKey.value = key;
 showEducation.value = true;
};
const closeEducation = () => {
 showEducation.value = false;
 educationKey.value = null;
};
const handleRestart = () => {
 if (!gameEngine)
 return;
 gameEngine.reset();
 if (gameState.gameMode === 'daily') {
 gameEngine.setDailyChallenge(selectedChallenge.value);
 }
 selectedTower.value = null;
 showGameOverModal.value = false;
 updateGameState();
 showGameMessage('游戏重新开始！', 'info');
};
const backToMenu = () => {
 if (animationId) {
 cancelAnimationFrame(animationId);
 animationId = null;
 }
 showGameOverModal.value = false;
 gamePhase.value = 'menu';
 selectedTower.value = null;
};
const handleShare = () => {
 if (!gameEngine)
 return;
 const shareText = gameEngine.getShareText();
 if (navigator.clipboard) {
 navigator.clipboard.writeText(shareText).then(() => {
 showGameMessage('战报已复制到剪贴板！', 'success');
 }).catch(() => {
 alert(shareText);
 });
 }
 else {
 alert(shareText);
 }
};
const updateLeaderboard = () => {
 if (!gameEngine)
 return;
 leaderboardRecords.value = gameEngine.getLeaderboard();
};
const handleClearRecords = () => {
 try {
 localStorage.removeItem('virusDefenseLeaderboard');
 leaderboardRecords.value = [];
 showGameMessage('排行榜已清空', 'info');
 }
 catch (e) {
 showGameMessage('清空失败', 'error');
 }
};
const loadProgress = () => {
 try {
 const data = localStorage.getItem('virusDefenseProgress');
 if (data) {
 const parsed = JSON.parse(data);
 totalWavesCompleted.value = parsed.totalWaves || 0;
 storyProgress.value = parsed.storyProgress || 0;
 }
 }
 catch (e) {
 // ignore
 }
 try {
 const data = localStorage.getItem('virusDefenseLeaderboard');
 if (data) {
 leaderboardRecords.value = JSON.parse(data);
 }
 }
 catch (e) {
 // ignore
 }
};
onMounted(() => {
 loadProgress();
});
onUnmounted(() => {
 if (animationId) {
 cancelAnimationFrame(animationId);
 }
});
defineExpose({
  get gameEngine() { return gameEngine }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #0d1b2a 0%, #1b2838 50%, #0d1b2a 100%);
  min-height: 100vh;
  overflow-x: hidden;
}

#app {
  width: 100%;
  min-height: 100vh;
}
</style>

<style scoped>
.app-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.menu-screen {
  width: 100%;
  max-width: 900px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.menu-header {
  text-align: center;
  padding: 30px 0;
}

.game-title {
  font-size: 48px;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 0 30px rgba(52, 152, 219, 0.5),
               0 4px 10px rgba(0, 0, 0, 0.3);
  margin-bottom: 10px;
  animation: titleGlow 2s ease-in-out infinite alternate;
}

@keyframes titleGlow {
  from {
    text-shadow: 0 0 20px rgba(52, 152, 219, 0.4),
                 0 4px 10px rgba(0, 0, 0, 0.3);
  }
  to {
    text-shadow: 0 0 40px rgba(52, 152, 219, 0.7),
                 0 0 60px rgba(46, 204, 113, 0.3),
                 0 4px 10px rgba(0, 0, 0, 0.3);
  }
}

.game-subtitle {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.6);
  font-weight: 500;
}

.menu-content {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.menu-section {
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.6) 0%, rgba(13, 27, 42, 0.8) 100%);
  border-radius: 16px;
  padding: 25px;
  border: 1px solid rgba(52, 152, 219, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.menu-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary {
  padding: 15px 40px;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow: 0 4px 20px rgba(46, 204, 113, 0.3);
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(46, 204, 113, 0.5);
}

.btn-large {
  padding: 18px 60px;
  font-size: 20px;
}

.btn-secondary {
  padding: 12px 30px;
  background: rgba(52, 152, 219, 0.2);
  border: 2px solid rgba(52, 152, 219, 0.5);
  border-radius: 10px;
  color: #3498db;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: rgba(52, 152, 219, 0.3);
  transform: translateY(-2px);
}

.menu-footer {
  text-align: center;
  padding: 20px 0;
}

.menu-footer p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
}

.game-screen {
  width: 100%;
  max-width: 1400px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.game-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.9) 0%, rgba(13, 27, 42, 0.95) 100%);
  border-radius: 12px;
  padding: 12px 20px;
  border: 1px solid rgba(52, 152, 219, 0.2);
}

.btn-back {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-back:hover {
  background: rgba(255, 255, 255, 0.2);
}

.scene-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.scene-icon {
  font-size: 28px;
}

.scene-name {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.top-buttons {
  display: flex;
  gap: 10px;
}

.btn-icon {
  width: 40px;
  height: 40px;
  background: rgba(52, 152, 219, 0.2);
  border: 1px solid rgba(52, 152, 219, 0.4);
  border-radius: 10px;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-icon:hover {
  background: rgba(52, 152, 219, 0.4);
  transform: scale(1.1);
}

.game-main-area {
  display: flex;
  gap: 15px;
  align-items: flex-start;
  justify-content: center;
}

.game-left {
  flex-shrink: 0;
}

.game-center {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.game-right {
  flex-shrink: 0;
  width: 320px;
}

.message-toast {
  position: fixed;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 30px;
  border-radius: 10px;
  font-weight: 600;
  color: white;
  z-index: 3000;
  animation: slideDown 0.3s ease-out;
  box-shadow: 0 6px 25px rgba(0, 0, 0, 0.4);
  font-size: 15px;
}

.message-toast.info {
  background: linear-gradient(135deg, #3498db, #2980b9);
}

.message-toast.success {
  background: linear-gradient(135deg, #2ecc71, #27ae60);
}

.message-toast.error {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}
</style>
