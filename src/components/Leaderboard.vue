<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="leaderboard-modal">
      <div class="modal-header">
        <h3 class="leaderboard-title">🏆 免疫英雄榜</h3>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="filter-tabs">
        <button
          v-for="tab in filterTabs"
          :key="tab.key"
          class="filter-btn"
          :class="{ active: activeFilter === tab.key }"
          @click="activeFilter = tab.key"
        >
          {{ tab.icon }} {{ tab.name }}
        </button>
      </div>

      <div class="leaderboard-content">
        <div v-if="filteredRecords.length === 0" class="empty-state">
          <span class="empty-icon">📭</span>
          <p class="empty-text">暂无记录，快去创造你的传奇吧！</p>
        </div>

        <div v-else class="records-list">
          <div
            v-for="(record, index) in filteredRecords"
            :key="index"
            class="record-card"
            :class="{ 'top-three': index < 3 }"
          >
            <div class="record-rank" :class="getRankClass(index)">
              <span v-if="index < 3" class="rank-medal">{{ getMedal(index) }}</span>
              <span v-else class="rank-number">{{ index + 1 }}</span>
            </div>

            <div class="record-info">
              <div class="record-main">
                <span class="record-score">{{ record.score }}</span>
                <span class="record-label">分</span>
              </div>
              <div class="record-details">
                <span class="detail-item">
                  <span class="detail-icon">🌊</span>
                  第{{ record.wave }}波
                </span>
                <span class="detail-item">
                  <span class="detail-icon">📍</span>
                  {{ getSceneName(record.scene) }}
                </span>
                <span class="detail-item">
                  <span class="detail-icon">🎮</span>
                  {{ getModeName(record.mode) }}
                </span>
              </div>
              <div class="record-stats">
                <span class="stat-item">
                  ⚔️ 消灭 {{ record.virusesKilled }} 个病毒
                </span>
              </div>
            </div>

            <div class="record-date">
              {{ record.date }}
            </div>
          </div>
        </div>
      </div>

      <div v-if="records.length > 0" class="leaderboard-footer">
        <button class="btn-clear" @click="handleClearRecords">
          🗑️ 清空记录
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { SCENES } from '../game/config.js'

const props = defineProps({
  records: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'clearRecords'])

const activeFilter = ref('all')

const filterTabs = [
  { key: 'all', name: '全部', icon: '📊' },
  { key: 'story', name: '故事', icon: '📖' },
  { key: 'endless', name: '无尽', icon: '♾️' },
  { key: 'daily', name: '每日', icon: '📅' }
]

const filteredRecords = computed(() => {
  if (activeFilter.value === 'all') {
    return props.records
  }
  return props.records.filter(r => r.mode === activeFilter.value)
})

const getMedal = (index) => {
  const medals = ['🥇', '🥈', '🥉']
  return medals[index] || ''
}

const getRankClass = (index) => {
  const classes = ['gold', 'silver', 'bronze']
  return classes[index] || ''
}

const getSceneName = (sceneKey) => {
  return SCENES[sceneKey]?.name || sceneKey
}

const getModeName = (mode) => {
  const names = {
    story: '故事模式',
    endless: '无尽挑战',
    daily: '每日挑战'
  }
  return names[mode] || mode
}

const handleClearRecords = () => {
  if (confirm('确定要清空所有排行榜记录吗？')) {
    emit('clearRecords')
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.leaderboard-modal {
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.98) 0%, rgba(13, 27, 42, 0.99) 100%);
  border-radius: 20px;
  padding: 25px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5),
              0 0 40px rgba(52, 152, 219, 0.2);
  border: 2px solid rgba(52, 152, 219, 0.4);
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  animation: scaleIn 0.4s ease;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.leaderboard-title {
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.close-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(231, 76, 60, 0.8);
  transform: rotate(90deg);
}

.filter-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 15px;
}

.filter-btn {
  flex: 1;
  padding: 8px 10px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: rgba(0, 0, 0, 0.5);
}

.filter-btn.active {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: #fff;
  border-color: #3498db;
}

.leaderboard-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 5px;
}

.leaderboard-content::-webkit-scrollbar {
  width: 6px;
}

.leaderboard-content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.leaderboard-content::-webkit-scrollbar-thumb {
  background: rgba(52, 152, 219, 0.5);
  border-radius: 3px;
}

.empty-state {
  text-align: center;
  padding: 50px 20px;
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 15px;
}

.empty-text {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  margin: 0;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.record-card:hover {
  background: rgba(0, 0, 0, 0.5);
  transform: translateX(3px);
}

.record-card.top-three {
  background: rgba(243, 156, 18, 0.1);
  border-color: rgba(243, 156, 18, 0.3);
}

.record-card.top-three:hover {
  background: rgba(243, 156, 18, 0.2);
}

.record-rank {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 700;
  flex-shrink: 0;
}

.record-rank.gold {
  background: linear-gradient(135deg, #f1c40f, #f39c12);
  box-shadow: 0 0 15px rgba(241, 196, 15, 0.4);
}

.record-rank.silver {
  background: linear-gradient(135deg, #bdc3c7, #95a5a6);
  box-shadow: 0 0 15px rgba(189, 195, 199, 0.4);
}

.record-rank.bronze {
  background: linear-gradient(135deg, #e67e22, #d35400);
  box-shadow: 0 0 15px rgba(230, 126, 34, 0.4);
}

.rank-medal {
  font-size: 22px;
}

.rank-number {
  color: #fff;
  font-size: 14px;
}

.record-info {
  flex: 1;
  min-width: 0;
}

.record-main {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 4px;
}

.record-score {
  color: #f1c40f;
  font-size: 20px;
  font-weight: 800;
}

.record-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

.record-details {
  display: flex;
  gap: 10px;
  margin-bottom: 4px;
  flex-wrap: wrap;
}

.detail-item {
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
  display: flex;
  align-items: center;
  gap: 3px;
}

.detail-icon {
  font-size: 11px;
}

.record-stats {
  display: flex;
  gap: 10px;
}

.stat-item {
  color: rgba(255, 255, 255, 0.6);
  font-size: 10px;
}

.record-date {
  color: rgba(255, 255, 255, 0.4);
  font-size: 10px;
  flex-shrink: 0;
}

.leaderboard-footer {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.btn-clear {
  padding: 8px 25px;
  background: rgba(231, 76, 60, 0.2);
  border: 1px solid rgba(231, 76, 60, 0.4);
  border-radius: 8px;
  color: #e74c3c;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-clear:hover {
  background: rgba(231, 76, 60, 0.3);
}
</style>
