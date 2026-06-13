<template>
  <div class="game-container">
    <div class="game-wrapper">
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
      
      <div class="game-main">
        <GameCanvas
          ref="gameCanvas"
          :selectedTower="selectedTower"
          @placeTower="handlePlaceTower"
          @cancelPlacement="selectedTower = null"
        />
        
        <TowerShop
          :antibodies="gameState.antibodies"
          :selectedTower="selectedTower"
          @selectTower="handleSelectTower"
        />
      </div>
      
      <GameOverModal
        v-if="gameState.gameOver"
        :gameWon="gameState.gameWon"
        :currentWave="gameState.currentWave"
        :totalWaves="gameState.totalWaves"
        @restart="handleRestart"
      />
      
      <div v-if="showMessage" class="message-toast" :class="messageType">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, provide, computed } from 'vue'
import { GameEngine } from './game/engine.js'
import { TOWER_TYPES } from './game/config.js'
import GameCanvas from './components/GameCanvas.vue'
import HUD from './components/HUD.vue'
import TowerShop from './components/TowerShop.vue'
import GameOverModal from './components/GameOverModal.vue'

const gameCanvas = ref(null)
const selectedTower = ref(null)
const showMessage = ref(false)
const message = ref('')
const messageType = ref('info')

let gameEngine = null
let animationId = null

const gameState = reactive({
  health: 20,
  antibodies: 100,
  currentWave: 0,
  totalWaves: 7,
  waveInProgress: false,
  gameOver: false,
  gameWon: false,
  isPaused: false
})

const selectedTowerName = computed(() => {
  if (!selectedTower.value) return ''
  return TOWER_TYPES[selectedTower.value]?.name || selectedTower.value
})

const showGameMessage = (msg, type = 'info') => {
  message.value = msg
  messageType.value = type
  showMessage.value = true
  setTimeout(() => {
    showMessage.value = false
  }, 2000)
}

const updateGameState = () => {
  if (!gameEngine) return
  const state = gameEngine.getState()
  Object.assign(gameState, state)
}

const gameLoop = (currentTime) => {
  if (!gameEngine) return
  
  gameEngine.update(currentTime)
  updateGameState()
  
  if (gameCanvas.value) {
    gameCanvas.value.render()
  }
  
  animationId = requestAnimationFrame(gameLoop)
}

const handleSelectTower = (type) => {
  if (selectedTower.value === type) {
    selectedTower.value = null
  } else {
    selectedTower.value = type
    showGameMessage(`已选择 ${TOWER_TYPES[type].name}，点击地图放置`, 'info')
  }
}

const getGameEngine = () => gameEngine

provide('gameEngine', getGameEngine)

const handlePlaceTower = (x, y) => {
  if (!selectedTower.value || !gameEngine) return false
  
  const success = gameEngine.placeTower(selectedTower.value, x, y)
  if (success) {
    showGameMessage('免疫细胞部署成功！', 'success')
    selectedTower.value = null
  } else {
    showGameMessage('无法在此位置部署！', 'error')
  }
  return success
}

const handleStartWave = () => {
  if (!gameEngine) return
  gameEngine.startWave()
  showGameMessage(`第 ${gameEngine.currentWave + 1} 波开始！`, 'info')
}

const handleTogglePause = () => {
  if (!gameEngine) return
  const isPaused = gameEngine.togglePause()
  showGameMessage(isPaused ? '游戏已暂停' : '游戏继续', 'info')
}

const handleRestart = () => {
  if (!gameEngine) return
  gameEngine.reset()
  selectedTower.value = null
  updateGameState()
  showGameMessage('游戏重新开始！', 'info')
}

onMounted(() => {
  gameEngine = new GameEngine()
  
  gameEngine.on('virusKilled', (virus) => {
    updateGameState()
  })
  
  gameEngine.on('virusReachedEnd', () => {
    updateGameState()
  })
  
  gameEngine.on('waveComplete', () => {
    updateGameState()
    if (!gameEngine.gameOver) {
      showGameMessage(`第 ${gameEngine.currentWave} 波完成！`, 'success')
    }
  })
  
  gameEngine.on('gameWon', () => {
    updateGameState()
    showGameMessage('🎉 恭喜！你成功抵御了所有病毒！', 'success')
  })
  
  gameEngine.on('gameLost', () => {
    updateGameState()
    showGameMessage('💔 游戏结束！病毒攻破了防线...', 'error')
  })
  
  updateGameState()
  animationId = requestAnimationFrame(gameLoop)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})

defineExpose({
  gameEngine
})
</script>

<style scoped>
.game-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.game-wrapper {
  position: relative;
  background: linear-gradient(135deg, #1e3a5f 0%, #0d1b2a 100%);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5),
              0 0 40px rgba(52, 152, 219, 0.2);
}

.game-main {
  display: flex;
  gap: 20px;
  margin-top: 15px;
}

.message-toast {
  position: absolute;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  color: white;
  z-index: 100;
  animation: slideDown 0.3s ease-out;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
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
