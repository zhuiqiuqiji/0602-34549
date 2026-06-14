<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">📚 免疫学堂</h2>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="category-tabs">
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

      <div class="content-area">
        <div class="knowledge-list">
          <div
            v-for="(item, key) in filteredData"
            :key="key"
            class="knowledge-card"
            :class="{ active: selectedKey === key }"
            @click="selectedKey = key"
          >
            <div class="card-icon">{{ getIconForKey(key) }}</div>
            <div class="card-info">
              <h4 class="card-title">{{ item.title.split(' ')[0] }}</h4>
              <p class="card-subtitle">{{ item.title.split(' ').slice(1).join(' ') }}</p>
            </div>
            <span class="expand-icon">{{ selectedKey === key ? '▲' : '▼' }}</span>
          </div>

          <div v-if="selectedKey && selectedData" class="knowledge-detail">
            <h3 class="detail-title">{{ selectedData.title }}</h3>
            
            <div class="detail-content">
              <p class="content-text">{{ selectedData.content }}</p>
            </div>

            <div class="fun-fact">
              <span class="fact-icon">💡</span>
              <div class="fact-content">
                <span class="fact-label">趣味小知识:</span>
                <p class="fact-text">{{ selectedData.funFact }}</p>
              </div>
            </div>

            <div v-if="getRelatedItems(selectedKey).length > 0" class="related-section">
              <h5 class="related-title">🔗 相关知识</h5>
              <div class="related-tags">
                <span
                  v-for="related in getRelatedItems(selectedKey)"
                  :key="related.key"
                  class="related-tag"
                  @click="selectedKey = related.key"
                >
                  {{ related.icon }} {{ related.name }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn-close" @click="$emit('close')">
          关闭
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { EDUCATION_DATA, TOWER_TYPES, VIRUS_TYPES } from '../game/config.js'

defineProps({
  defaultKey: {
    type: String,
    default: null
  }
})

defineEmits(['close'])

const activeTab = ref('cells')
const selectedKey = ref(null)

const tabs = [
  { key: 'cells', name: '免疫细胞', icon: '🛡️' },
  { key: 'viruses', name: '病毒介绍', icon: '🦠' },
  { key: 'system', name: '免疫系统', icon: '🧬' }
]

const cellKeys = ['macrophage', 'tcell', 'bcell', 'nkcell', 'memorycell']
const virusKeys = ['commonVirus', 'fluVirus', 'hivVirus', 'ebolaVirus']
const systemKeys = ['immuneSystem']

const filteredData = computed(() => {
  const result = {}
  let keys = []
  
  if (activeTab.value === 'cells') {
    keys = cellKeys
  } else if (activeTab.value === 'viruses') {
    keys = virusKeys
  } else {
    keys = systemKeys
  }
  
  for (const key of keys) {
    if (EDUCATION_DATA[key]) {
      result[key] = EDUCATION_DATA[key]
    }
  }
  return result
})

const selectedData = computed(() => {
  if (!selectedKey.value) return null
  return EDUCATION_DATA[selectedKey.value]
})

const getIconForKey = (key) => {
  if (TOWER_TYPES[key]) {
    const colors = ['🔵', '🟢', '🟡', '🔴', '🔷']
    const index = cellKeys.indexOf(key)
    return colors[index] || '⚪'
  }
  if (VIRUS_TYPES[key.replace('Virus', '')]) {
    return '🦠'
  }
  if (key === 'immuneSystem') return '🧬'
  return '📖'
}

const getRelatedItems = (key) => {
  const related = []
  
  if (cellKeys.includes(key)) {
    related.push({ key: 'immuneSystem', name: '免疫系统', icon: '🧬' })
  }
  
  if (virusKeys.includes(key)) {
    related.push({ key: 'immuneSystem', name: '免疫系统', icon: '🧬' })
  }
  
  if (key === 'immuneSystem') {
    for (const ck of cellKeys) {
      related.push({
        key: ck,
        name: EDUCATION_DATA[ck]?.title.split(' ')[0] || ck,
        icon: getIconForKey(ck)
      })
    }
  }
  
  return related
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

.modal-content {
  background: linear-gradient(135deg, #1e3a5f 0%, #0d1b2a 100%);
  border-radius: 20px;
  width: 90%;
  max-width: 700px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 2px solid rgba(52, 152, 219, 0.4);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6),
              0 0 40px rgba(52, 152, 219, 0.2);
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
  padding: 20px 30px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-title {
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  margin: 0;
}

.close-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 18px;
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

.category-tabs {
  display: flex;
  gap: 0;
  padding: 0 30px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.category-tabs .tab-btn {
  flex: 1;
  padding: 15px 20px;
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-tabs .tab-btn:hover {
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.05);
}

.category-tabs .tab-btn.active {
  color: #3498db;
  border-bottom-color: #3498db;
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px 30px;
}

.content-area::-webkit-scrollbar {
  width: 8px;
}

.content-area::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
}

.content-area::-webkit-scrollbar-thumb {
  background: rgba(52, 152, 219, 0.5);
  border-radius: 4px;
}

.knowledge-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.knowledge-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.knowledge-card:hover {
  background: rgba(0, 0, 0, 0.5);
  transform: translateX(5px);
}

.knowledge-card.active {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.15);
}

.card-icon {
  font-size: 32px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  flex-shrink: 0;
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-title {
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 3px 0;
}

.card-subtitle {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  margin: 0;
}

.expand-icon {
  color: rgba(255, 255, 255, 0.4);
  font-size: 12px;
  flex-shrink: 0;
}

.knowledge-detail {
  margin-top: 15px;
  padding: 25px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 15px;
  border: 1px solid rgba(52, 152, 219, 0.3);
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

.detail-title {
  color: #3498db;
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 15px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(52, 152, 219, 0.3);
}

.detail-content {
  margin-bottom: 20px;
}

.content-text {
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
  line-height: 1.8;
  margin: 0;
  text-align: justify;
}

.fun-fact {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: linear-gradient(135deg, rgba(243, 156, 18, 0.2), rgba(230, 126, 34, 0.1));
  border-radius: 12px;
  border-left: 4px solid #f39c12;
  margin-bottom: 20px;
}

.fact-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.fact-content {
  flex: 1;
}

.fact-label {
  display: block;
  color: #f39c12;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 5px;
}

.fact-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}

.related-section {
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.related-title {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.related-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.related-tag {
  padding: 6px 14px;
  background: rgba(52, 152, 219, 0.2);
  border: 1px solid rgba(52, 152, 219, 0.4);
  border-radius: 20px;
  color: #3498db;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.related-tag:hover {
  background: rgba(52, 152, 219, 0.4);
  transform: translateY(-2px);
}

.modal-footer {
  padding: 20px 30px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.btn-close {
  padding: 12px 50px;
  background: linear-gradient(135deg, #3498db, #2980b9);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-close:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(52, 152, 219, 0.4);
}
</style>
