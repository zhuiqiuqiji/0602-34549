<template>
  <div class="modal-overlay" @click.self="handleClose">
    <div class="modal-content" :class="{ won: gameWon }">
      <div class="modal-icon">
        {{ gameWon ? '🎉' : '💔' }}
      </div>
      
      <h2 class="modal-title">
        {{ gameWon ? '胜利！' : '防线失守！' }}
      </h2>
      
      <p class="modal-message">
        {{ gameWon ? '恭喜你成功抵御了所有病毒入侵！' : '病毒攻破了你的防线...' }}
      </p>
      
      <div class="modal-stats">
        <div class="stat-row">
          <span class="stat-label">🏆 最终得分</span>
          <span class="stat-value highlight">{{ score }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">🌊 完成波次</span>
          <span class="stat-value">{{ currentWave }} / {{ totalWaves }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">⚔️ 消灭病毒</span>
          <span class="stat-value">{{ virusesKilled }} 个</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">📍 战场</span>
          <span class="stat-value">{{ sceneName }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">� 模式</span>
          <span class="stat-value">{{ modeName }}</span>
        </div>
      </div>

      <div class="action-buttons">
        <button class="btn-primary" @click="$emit('restart')">
          🔄 再来一局
        </button>
        <button class="btn-secondary" @click="$emit('share')">
          📤 分享战报
        </button>
        <button class="btn-secondary" @click="$emit('showLeaderboard')">
          🏆 排行榜
        </button>
        <button class="btn-back-menu" @click="$emit('backToMenu')">
          🏠 返回菜单
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { SCENES } from '../game/config.js'

const props = defineProps({
  gameWon: {
    type: Boolean,
    default: false
  },
  currentWave: {
    type: Number,
    required: true
  },
  totalWaves: {
    type: Number,
    required: true
  },
  score: {
    type: Number,
    default: 0
  },
  virusesKilled: {
    type: Number,
    default: 0
  },
  scene: {
    type: String,
    default: 'lung'
  },
  mode: {
    type: String,
    default: 'story'
  }
})

const emit = defineEmits(['restart', 'backToMenu', 'share', 'showLeaderboard', 'close'])

const sceneName = computed(() => {
  return SCENES[props.scene]?.name || props.scene
})

const modeName = computed(() => {
  const names = {
    story: '故事模式',
    endless: '无尽挑战',
    daily: '每日挑战'
  }
  return names[props.mode] || props.mode
})

const handleClose = () => {
  emit('close')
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
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
  border-radius: 24px;
  padding: 40px 50px;
  text-align: center;
  animation: scaleIn 0.4s ease;
  border: 3px solid #e74c3c;
  box-shadow: 0 20px 60px rgba(231, 76, 60, 0.4),
              0 0 40px rgba(231, 76, 60, 0.2);
  max-width: 450px;
  width: 90%;
}

.modal-content.won {
  border-color: #2ecc71;
  box-shadow: 0 20px 60px rgba(46, 204, 113, 0.4),
              0 0 40px rgba(46, 204, 113, 0.2);
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.modal-title {
  color: #fff;
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 8px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.modal-message {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin-bottom: 25px;
}

.modal-stats {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 16px;
  padding: 20px 25px;
  margin-bottom: 25px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-row:last-child {
  border-bottom: none;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.stat-value {
  color: #fff;
  font-size: 15px;
  font-weight: 700;
}

.stat-value.highlight {
  color: #f1c40f;
  font-size: 22px;
  text-shadow: 0 0 15px rgba(241, 196, 15, 0.5);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-primary {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #3498db, #2980b9);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.5);
}

.btn-secondary {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.btn-back-menu {
  width: 100%;
  padding: 10px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-back-menu:hover {
  color: rgba(255, 255, 255, 0.8);
}
</style>
