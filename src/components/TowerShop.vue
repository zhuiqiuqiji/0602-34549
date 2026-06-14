<template>
  <div class="tower-shop">
    <div class="shop-header">
      <h3 class="shop-title">🛡️ 免疫细胞商店</h3>
      <button class="btn-education" @click="$emit('openEducation')" title="查看免疫学堂">
        📚
      </button>
    </div>
    
    <div class="tower-list">
      <div
        v-for="(tower, key) in availableTowers"
        :key="key"
        class="tower-card"
        :class="{
          selected: selectedTower === key,
          disabled: antibodies < tower.cost,
          locked: isLocked(key),
          unlocked: !isLocked(key)
        }"
        @click="handleSelect(key)"
        @contextmenu.prevent="handleRightClick(key, $event)"
      >
        <div class="tower-icon" :style="{ background: tower.color }">
          <div class="tower-icon-inner" />
        </div>
        
        <div class="tower-info">
          <div class="tower-name-row">
            <h4 class="tower-name">{{ tower.name }}</h4>
            <button
              v-if="!isLocked(key)"
              class="btn-info"
              @click.stop="showEducation(key)"
              title="查看详情"
            >
              ℹ️
            </button>
          </div>
          <p class="tower-desc">{{ tower.description }}</p>
          
          <div class="tower-stats">
            <div class="stat">
              <span class="stat-icon">⚔️</span>
              <span>{{ tower.damage }}</span>
            </div>
            <div class="stat">
              <span class="stat-icon">🎯</span>
              <span>{{ tower.range }}</span>
            </div>
            <div class="stat">
              <span class="stat-icon">⚡</span>
              <span>{{ (1000 / tower.fireRate).toFixed(1) }}/s</span>
            </div>
          </div>
          
          <div class="tower-cost">
            <span class="cost-icon">💊</span>
            <span :class="{ affordable: antibodies >= tower.cost }">{{ tower.cost }}</span>
          </div>
        </div>
        
        <div v-if="isLocked(key)" class="lock-overlay">
          <span class="lock-icon">🔒</span>
          <span class="lock-text">第{{ tower.unlockWave }}波解锁</span>
        </div>
      </div>
    </div>
    
    <div class="shop-hint">
      <p>💡 提示：选择免疫细胞后点击地图放置</p>
      <p>🎯 右键点击取消选择 | ℹ️ 点击查看科普</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { TOWER_TYPES } from '../game/config.js'

const props = defineProps({
  antibodies: {
    type: Number,
    required: true
  },
  selectedTower: {
    type: String,
    default: null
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

const emit = defineEmits(['selectTower', 'openEducation', 'showEducation'])

const availableTowers = TOWER_TYPES

const isLocked = (key) => {
  if (props.gameMode === 'endless' || props.gameMode === 'daily') return false
  const tower = TOWER_TYPES[key]
  return props.currentWave < tower.unlockWave
}

const handleSelect = (key) => {
  if (isLocked(key)) return
  if (props.antibodies >= availableTowers[key].cost) {
    emit('selectTower', key)
  }
}

const showEducation = (key) => {
  emit('showEducation', key)
}

const handleRightClick = (key, event) => {
  if (!isLocked(key)) {
    showEducation(key)
  }
}
</script>

<style scoped>
.tower-shop {
  width: 260px;
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.9) 0%, rgba(13, 27, 42, 0.95) 100%);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(52, 152, 219, 0.2);
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: 600px;
  overflow-y: auto;
}

.tower-shop::-webkit-scrollbar {
  width: 6px;
}

.tower-shop::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.tower-shop::-webkit-scrollbar-thumb {
  background: rgba(52, 152, 219, 0.5);
  border-radius: 3px;
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.shop-title {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  text-align: center;
  margin: 0;
  flex: 1;
}

.btn-education {
  background: rgba(52, 152, 219, 0.2);
  border: 1px solid rgba(52, 152, 219, 0.4);
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-education:hover {
  background: rgba(52, 152, 219, 0.4);
  transform: rotate(15deg);
}

.tower-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.tower-card {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  overflow: hidden;
}

.tower-card:hover:not(.disabled):not(.locked) {
  background: rgba(0, 0, 0, 0.5);
  transform: translateX(5px);
}

.tower-card.selected {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.2);
  box-shadow: 0 0 20px rgba(52, 152, 219, 0.3);
}

.tower-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tower-card.locked {
  opacity: 0.6;
  cursor: not-allowed;
}

.tower-card.unlocked:hover {
  border-color: rgba(52, 152, 219, 0.3);
}

.tower-icon {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.tower-icon-inner {
  width: 20px;
  height: 20px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
}

.tower-info {
  flex: 1;
  min-width: 0;
}

.tower-name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.tower-name {
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  margin: 0;
}

.btn-info {
  background: transparent;
  border: none;
  font-size: 14px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: all 0.3s ease;
  opacity: 0;
}

.tower-card:hover .btn-info {
  opacity: 1;
}

.btn-info:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(1.1);
}

.tower-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  margin-bottom: 8px;
  line-height: 1.4;
}

.tower-stats {
  display: flex;
  gap: 10px;
  margin-bottom: 8px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 3px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 11px;
}

.stat-icon {
  font-size: 12px;
}

.tower-cost {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 700;
  font-size: 14px;
}

.cost-icon {
  font-size: 14px;
}

.tower-cost span:not(.cost-icon) {
  color: #e74c3c;
}

.tower-cost .affordable {
  color: #2ecc71;
}

.lock-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  backdrop-filter: blur(2px);
}

.lock-icon {
  font-size: 20px;
}

.lock-text {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
}

.shop-hint {
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.shop-hint p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
  line-height: 1.8;
  margin: 0;
}
</style>
