<template>
  <div class="tower-shop">
    <h3 class="shop-title">🛡️ 免疫细胞商店</h3>
    
    <div class="tower-list">
      <div
        v-for="(tower, key) in towers"
        :key="key"
        class="tower-card"
        :class="{
          selected: selectedTower === key,
          disabled: antibodies < tower.cost
        }"
        @click="handleSelect(key)"
      >
        <div class="tower-icon" :style="{ background: tower.color }">
          <div class="tower-icon-inner" />
        </div>
        
        <div class="tower-info">
          <h4 class="tower-name">{{ tower.name }}</h4>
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
      </div>
    </div>
    
    <div class="shop-hint">
      <p>💡 提示：选择免疫细胞后点击地图放置</p>
      <p>🎯 右键点击取消选择</p>
    </div>
  </div>
</template>

<script setup>
import { TOWER_TYPES } from '../game/config.js'

const props = defineProps({
  antibodies: {
    type: Number,
    required: true
  },
  selectedTower: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['selectTower'])

const towers = TOWER_TYPES

const handleSelect = (key) => {
  if (props.antibodies >= towers[key].cost) {
    emit('selectTower', key)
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
}

.shop-title {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  text-align: center;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.tower-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.tower-card {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.tower-card:hover:not(.disabled) {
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

.tower-name {
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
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

.shop-hint {
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.shop-hint p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
  line-height: 1.8;
}
</style>
