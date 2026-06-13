<template>
  <div class="modal-overlay" @click.self="$emit('restart')">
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
          <span class="stat-label">完成波次</span>
          <span class="stat-value">{{ currentWave }} / {{ totalWaves }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">战果</span>
          <span class="stat-value">{{ gameWon ? '🏆 完美防御' : '⚔️ 英勇抵抗' }}</span>
        </div>
      </div>
      
      <button class="btn-restart" @click="$emit('restart')">
        🔄 重新开始
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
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
  }
})

defineEmits(['restart'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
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
  border-radius: 20px;
  padding: 40px 60px;
  text-align: center;
  animation: scaleIn 0.4s ease;
  border: 3px solid #e74c3c;
  box-shadow: 0 20px 60px rgba(231, 76, 60, 0.4),
              0 0 40px rgba(231, 76, 60, 0.2);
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
  font-size: 36px;
  font-weight: 800;
  margin-bottom: 10px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.modal-message {
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  margin-bottom: 30px;
}

.modal-stats {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: 20px 30px;
  margin-bottom: 30px;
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
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}

.stat-value {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.btn-restart {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  border: none;
  padding: 15px 50px;
  font-size: 18px;
  font-weight: 700;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-restart:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(52, 152, 219, 0.5);
}
</style>
