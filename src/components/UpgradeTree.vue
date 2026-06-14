<template>
  <div class="upgrade-tree">
    <div class="tree-header">
      <h3 class="tree-title">🧬 免疫系统升级</h3>
      <div class="antibodies-display">
        <span class="ab-icon">💊</span>
        <span class="ab-value">{{ antibodies }}</span>
      </div>
    </div>

    <div class="upgrade-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.icon }} {{ tab.name }}
      </button>
    </div>

    <div class="upgrade-content">
      <div
        v-for="(upgrade, key) in filteredUpgrades"
        :key="key"
        class="upgrade-card"
        :class="{
          maxed: upgradeLevels[key] >= upgrade.maxLevel,
          canAfford: canAfford(key)
        }"
      >
        <div class="upgrade-icon">{{ upgrade.icon }}</div>
        
        <div class="upgrade-info">
          <div class="upgrade-header">
            <h4 class="upgrade-name">{{ upgrade.name }}</h4>
            <span class="upgrade-level">
              Lv.{{ upgradeLevels[key] || 0 }}/{{ upgrade.maxLevel }}
            </span>
          </div>
          
          <p class="upgrade-desc">{{ upgrade.description }}</p>
          
          <div class="upgrade-progress">
            <div
              class="progress-fill"
              :style="{ width: ((upgradeLevels[key] || 0) / upgrade.maxLevel * 100) + '%' }"
            />
          </div>
          
          <div class="upgrade-effects">
            <div v-if="(upgradeLevels[key] || 0) > 0" class="current-effect">
              <span class="effect-label">当前:</span>
              <span class="effect-value">+{{ Math.round(getCurrentEffect(key) * 100) }}%</span>
            </div>
            <div v-if="(upgradeLevels[key] || 0) < upgrade.maxLevel" class="next-effect">
              <span class="effect-label">下一级:</span>
              <span class="effect-value">+{{ Math.round(getNextEffect(key) * 100) }}%</span>
            </div>
          </div>
        </div>
        
        <button
          class="upgrade-btn"
          :disabled="!canAfford(key) || (upgradeLevels[key] || 0) >= upgrade.maxLevel"
          @click="purchaseUpgrade(key)"
        >
          <template v-if="(upgradeLevels[key] || 0) >= upgrade.maxLevel">
            已满级
          </template>
          <template v-else>
            <span class="cost">💊 {{ getCost(key) }}</span>
            <span class="upgrade-arrow">⬆</span>
          </template>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { UPGRADE_TREE } from '../game/config.js'

const props = defineProps({
  antibodies: {
    type: Number,
    required: true
  },
  upgradeLevels: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['purchaseUpgrade'])

const activeTab = ref('all')

const tabs = [
  { key: 'all', name: '全部', icon: '📊' },
  { key: 'global', name: '全局', icon: '🌍' },
  { key: 'specific', name: '专属', icon: '🎯' }
]

const filteredUpgrades = computed(() => {
  const result = {}
  for (const [key, upgrade] of Object.entries(UPGRADE_TREE)) {
    if (activeTab.value === 'all') {
      result[key] = upgrade
    } else if (activeTab.value === 'global' && upgrade.affects === 'all') {
      result[key] = upgrade
    } else if (activeTab.value === 'specific' && upgrade.affects !== 'all') {
      result[key] = upgrade
    }
  }
  return result
})

const canAfford = (key) => {
  const upgrade = UPGRADE_TREE[key]
  const currentLevel = props.upgradeLevels[key] || 0
  if (currentLevel >= upgrade.maxLevel) return false
  const cost = upgrade.costPerLevel[currentLevel]
  return props.antibodies >= cost
}

const getCost = (key) => {
  const upgrade = UPGRADE_TREE[key]
  const currentLevel = props.upgradeLevels[key] || 0
  return upgrade.costPerLevel[currentLevel] || 0
}

const getCurrentEffect = (key) => {
  const upgrade = UPGRADE_TREE[key]
  const currentLevel = props.upgradeLevels[key] || 0
  if (currentLevel === 0) return 0
  return upgrade.effectPerLevel[currentLevel - 1] || 0
}

const getNextEffect = (key) => {
  const upgrade = UPGRADE_TREE[key]
  const currentLevel = props.upgradeLevels[key] || 0
  if (currentLevel >= upgrade.maxLevel) return 0
  return upgrade.effectPerLevel[currentLevel] || 0
}

const purchaseUpgrade = (key) => {
  if (!canAfford(key)) return
  emit('purchaseUpgrade', key)
}
</script>

<style scoped>
.upgrade-tree {
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.95) 0%, rgba(13, 27, 42, 0.98) 100%);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(52, 152, 219, 0.3);
  max-height: 600px;
  overflow-y: auto;
}

.upgrade-tree::-webkit-scrollbar {
  width: 6px;
}

.upgrade-tree::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.upgrade-tree::-webkit-scrollbar-thumb {
  background: rgba(52, 152, 219, 0.5);
  border-radius: 3px;
}

.tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.tree-title {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.antibodies-display {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(241, 196, 15, 0.2);
  padding: 8px 15px;
  border-radius: 20px;
  border: 1px solid rgba(241, 196, 15, 0.3);
}

.ab-icon {
  font-size: 18px;
}

.ab-value {
  color: #f1c40f;
  font-weight: 700;
  font-size: 16px;
}

.upgrade-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
}

.tab-btn {
  flex: 1;
  padding: 10px 12px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  background: rgba(0, 0, 0, 0.5);
}

.tab-btn.active {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: #fff;
  border-color: #3498db;
}

.upgrade-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.upgrade-card {
  display: flex;
  gap: 12px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.upgrade-card.canAfford:not(.maxed) {
  border-color: rgba(46, 204, 113, 0.3);
}

.upgrade-card.maxed {
  opacity: 0.7;
}

.upgrade-icon {
  font-size: 28px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  flex-shrink: 0;
}

.upgrade-info {
  flex: 1;
  min-width: 0;
}

.upgrade-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.upgrade-name {
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.upgrade-level {
  color: #3498db;
  font-size: 12px;
  font-weight: 600;
  background: rgba(52, 152, 219, 0.2);
  padding: 2px 8px;
  border-radius: 10px;
}

.upgrade-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  line-height: 1.4;
  margin-bottom: 8px;
}

.upgrade-progress {
  height: 6px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #2ecc71, #27ae60);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.upgrade-effects {
  display: flex;
  gap: 15px;
}

.current-effect,
.next-effect {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 11px;
}

.effect-label {
  color: rgba(255, 255, 255, 0.5);
}

.current-effect .effect-value {
  color: #2ecc71;
  font-weight: 600;
}

.next-effect .effect-value {
  color: #f39c12;
  font-weight: 600;
}

.upgrade-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 70px;
  padding: 10px 12px;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upgrade-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(46, 204, 113, 0.4);
}

.upgrade-btn:disabled {
  background: linear-gradient(135deg, #555, #444);
  cursor: not-allowed;
  opacity: 0.6;
}

.cost {
  font-size: 12px;
}

.upgrade-arrow {
  font-size: 14px;
}
</style>
