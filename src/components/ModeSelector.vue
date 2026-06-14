<template>
  <div class="mode-selector">
    <h3 class="selector-title">🎮 选择游戏模式</h3>
    
    <div class="mode-list">
      <div
        class="mode-card story"
        :class="{ selected: selectedMode === 'story' }"
        @click="selectMode('story')"
      >
        <div class="mode-icon">📖</div>
        <div class="mode-info">
          <h4 class="mode-name">故事模式</h4>
          <p class="mode-desc">依次挑战四个器官战场，解锁新的免疫细胞和病毒知识</p>
          <div class="mode-stats">
            <span>🌊 4个场景 x 7波</span>
          </div>
        </div>
      </div>

      <div
        class="mode-card endless"
        :class="{ selected: selectedMode === 'endless' }"
        @click="selectMode('endless')"
      >
        <div class="mode-icon">♾️</div>
        <div class="mode-info">
          <h4 class="mode-name">无尽挑战</h4>
          <p class="mode-desc">病毒源源不断，挑战你的防御极限！难度逐渐递增</p>
          <div class="mode-stats">
            <span>⚡ 无限波次</span>
            <span>📈 难度递增</span>
          </div>
        </div>
      </div>

      <div
        class="mode-card daily"
        :class="{ selected: selectedMode === 'daily', disabled: disabledDaily }"
        @click="selectMode('daily')"
      >
        <div class="mode-icon">📅</div>
        <div class="mode-info">
          <h4 class="mode-name">每日挑战</h4>
          <p class="mode-desc">特殊病毒爆发事件，获得额外奖励和高分</p>
          <div class="mode-stats">
            <span>🎯 3波特殊敌人</span>
            <span>🏆 专属排行榜</span>
            <span>💰 1.5x奖励</span>
          </div>
        </div>
        <div v-if="disabledDaily" class="mode-lock">🔒</div>
      </div>
    </div>

    <div v-if="selectedMode === 'daily'" class="daily-challenges">
      <h4 class="challenges-title">今日挑战</h4>
      <div class="challenge-list">
        <div
          v-for="(challenge, index) in dailyChallenges"
          :key="index"
          class="challenge-card"
          :class="{ selected: selectedChallenge === index }"
          @click="selectChallenge(index)"
        >
          <div class="challenge-header">
            <span class="challenge-name">{{ challenge.name }}</span>
            <span class="challenge-scene">{{ getSceneIcon(challenge.scene) }} {{ getSceneName(challenge.scene) }}</span>
          </div>
          <p class="challenge-desc">{{ challenge.description }}</p>
          <div class="challenge-modifier">
            <span v-if="challenge.modifier.speedMultiplier !== 1">
              ⚡ 速度 x{{ challenge.modifier.speedMultiplier }}
            </span>
            <span v-if="challenge.modifier.healthMultiplier !== 1">
              ❤️ 血量 x{{ challenge.modifier.healthMultiplier }}
            </span>
            <span>💰 奖励 x1.5</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="selectedMode === 'endless'" class="endless-info">
      <p class="endless-tip">� 提示：选择下方战场开始无尽挑战，难度会随波次不断提升！</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { DAILY_CHALLENGES, SCENES } from '../game/config.js'

const props = defineProps({
  currentMode: {
    type: String,
    default: 'story'
  },
  totalWavesCompleted: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['selectMode', 'selectChallenge'])

const selectedMode = ref(props.currentMode)
const selectedChallenge = ref(0)
const disabledDaily = computed(() => props.totalWavesCompleted < 7)

const dailyChallenges = DAILY_CHALLENGES

const getSceneName = (sceneKey) => {
  return SCENES[sceneKey]?.name || sceneKey
}

const getSceneIcon = (sceneKey) => {
  return SCENES[sceneKey]?.icon || '📍'
}

const selectMode = (mode) => {
  if (mode === 'daily' && disabledDaily.value) return
  selectedMode.value = mode
  if (mode === 'daily') {
    selectedChallenge.value = 0
  }
  emit('selectMode', mode)
}

const selectChallenge = (index) => {
  selectedChallenge.value = index
  emit('selectChallenge', index)
}

defineExpose({
  selectedMode,
  selectedChallenge
})
</script>

<style scoped>
.mode-selector {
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

.mode-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.mode-card {
  position: relative;
  display: flex;
  gap: 15px;
  padding: 18px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  overflow: hidden;
}

.mode-card:hover:not(.disabled) {
  background: rgba(0, 0, 0, 0.5);
  transform: translateX(5px);
}

.mode-card.selected {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.2);
  box-shadow: 0 0 20px rgba(52, 152, 219, 0.3);
}

.mode-card.story.selected {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.2);
}

.mode-card.endless.selected {
  border-color: #9b59b6;
  background: rgba(155, 89, 182, 0.2);
  box-shadow: 0 0 20px rgba(155, 89, 182, 0.3);
}

.mode-card.daily.selected {
  border-color: #f39c12;
  background: rgba(243, 156, 18, 0.2);
  box-shadow: 0 0 20px rgba(243, 156, 18, 0.3);
}

.mode-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.mode-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  flex-shrink: 0;
}

.mode-info {
  flex: 1;
  min-width: 0;
}

.mode-name {
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 4px 0;
}

.mode-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  line-height: 1.4;
  margin: 0 0 8px 0;
}

.mode-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.mode-stats span {
  color: rgba(255, 255, 255, 0.8);
  font-size: 11px;
  font-weight: 600;
}

.mode-lock {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 18px;
  opacity: 0.8;
}

.daily-challenges {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: 15px;
  margin-top: 15px;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.challenges-title {
  color: #f39c12;
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 12px 0;
}

.challenge-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.challenge-card {
  padding: 12px 15px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.challenge-card:hover {
  background: rgba(0, 0, 0, 0.5);
}

.challenge-card.selected {
  border-color: #f39c12;
  background: rgba(243, 156, 18, 0.15);
}

.challenge-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.challenge-name {
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.challenge-scene {
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
}

.challenge-desc {
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  line-height: 1.4;
  margin: 0 0 6px 0;
}

.challenge-modifier {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.challenge-modifier span {
  color: #e74c3c;
  font-size: 10px;
  font-weight: 600;
  background: rgba(231, 76, 60, 0.2);
  padding: 2px 8px;
  border-radius: 10px;
}

.endless-info {
  margin-top: 15px;
  padding: 12px 15px;
  background: rgba(155, 89, 182, 0.15);
  border: 1px solid rgba(155, 89, 182, 0.3);
  border-radius: 10px;
}

.endless-tip {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  margin: 0;
  line-height: 1.5;
}
</style>
