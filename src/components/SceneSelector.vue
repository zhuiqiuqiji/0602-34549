<template>
  <div class="scene-selector">
    <h3 class="selector-title">📍 选择战场</h3>
    
    <div class="scene-grid">
      <div
        v-for="(scene, key) in scenes"
        :key="key"
        class="scene-card"
        :class="{ selected: currentScene === key, locked: isLocked(key) }"
        @click="selectScene(key)"
      >
        <div class="scene-icon">{{ scene.icon }}</div>
        <div class="scene-info">
          <h4 class="scene-name">{{ scene.name }}</h4>
          <p class="scene-desc">{{ scene.description }}</p>
          <div class="scene-stats">
            <span class="waves">🌊 {{ scene.waves.length }} 波</span>
          </div>
        </div>
        <div v-if="isLocked(key)" class="lock-overlay">
          <span>🔒</span>
          <span class="lock-text">第{{ getUnlockWave(key) }}波解锁</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { SCENES } from '../game/config.js'

const props = defineProps({
  currentScene: {
    type: String,
    default: 'lung'
  },
  currentWave: {
    type: Number,
    default: 0
  },
  gameMode: {
    type: String,
    default: 'story'
  }
})

const emit = defineEmits(['selectScene'])

const scenes = SCENES

const sceneUnlockOrder = ['lung', 'intestine', 'blood', 'brain']

const isLocked = (key) => {
  if (props.gameMode !== 'story') return false
  const index = sceneUnlockOrder.indexOf(key)
  if (index <= 0) return false
  const prevScene = sceneUnlockOrder[index - 1]
  const prevWaves = SCENES[prevScene]?.waves?.length || 0
  return props.currentWave < prevWaves
}

const getUnlockWave = (key) => {
  const index = sceneUnlockOrder.indexOf(key)
  if (index <= 0) return 0
  let total = 0
  for (let i = 0; i < index; i++) {
    total += SCENES[sceneUnlockOrder[i]]?.waves?.length || 0
  }
  return total
}

const selectScene = (key) => {
  if (isLocked(key)) return
  emit('selectScene', key)
}
</script>

<style scoped>
.scene-selector {
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.95) 0%, rgba(13, 27, 42, 0.98) 100%);
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(52, 152, 219, 0.3);
}

.selector-title {
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.scene-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.scene-card {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  overflow: hidden;
}

.scene-card:hover:not(.locked) {
  background: rgba(0, 0, 0, 0.5);
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.scene-card.selected {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.2);
  box-shadow: 0 0 25px rgba(52, 152, 219, 0.3);
}

.scene-card.locked {
  opacity: 0.6;
  cursor: not-allowed;
}

.scene-icon {
  font-size: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.scene-info {
  flex: 1;
  min-width: 0;
}

.scene-name {
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 4px;
}

.scene-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  line-height: 1.4;
  margin-bottom: 6px;
}

.scene-stats {
  display: flex;
  gap: 10px;
}

.waves {
  color: rgba(255, 255, 255, 0.8);
  font-size: 11px;
  font-weight: 600;
}

.lock-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 20px;
}

.lock-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
}
</style>
