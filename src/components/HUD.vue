<template>
  <div class="hud">
    <div class="hud-left">
      <div class="stat-item health">
        <span class="stat-icon">❤️</span>
        <span class="stat-label">生命值</span>
        <div class="health-bar">
          <div class="health-fill" :style="{ width: healthPercent + '%' }" />
        </div>
        <span class="stat-value">{{ health }}/20</span>
      </div>
      
      <div class="stat-item antibodies">
        <span class="stat-icon">💊</span>
        <span class="stat-label">抗体点</span>
        <span class="stat-value antibodies-value">{{ antibodies }}</span>
      </div>
    </div>
    
    <div class="hud-center">
      <div class="wave-info">
        <span class="wave-label">当前波次</span>
        <span class="wave-value">{{ currentWave }} / {{ totalWaves }}</span>
      </div>
    </div>
    
    <div class="hud-right">
      <button
        class="btn btn-pause"
        @click="$emit('togglePause')"
      >
        {{ isPaused ? '▶ 继续' : '⏸ 暂停' }}
      </button>
      
      <button
        class="btn btn-start"
        :disabled="waveInProgress || currentWave >= totalWaves"
        @click="$emit('startWave')"
      >
        {{ currentWave >= totalWaves ? '已完成' : waveInProgress ? '进行中...' : '▶ 开始波次' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  health: {
    type: Number,
    required: true
  },
  antibodies: {
    type: Number,
    required: true
  },
  currentWave: {
    type: Number,
    required: true
  },
  totalWaves: {
    type: Number,
    required: true
  },
  waveInProgress: {
    type: Boolean,
    default: false
  },
  isPaused: {
    type: Boolean,
    default: false
  }
})

defineEmits(['startWave', 'togglePause'])

const healthPercent = computed(() => {
  return (props.health / 20) * 100
})
</script>

<style scoped>
.hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, rgba(30, 58, 95, 0.9) 0%, rgba(13, 27, 42, 0.95) 100%);
  border-radius: 12px;
  padding: 15px 25px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(52, 152, 219, 0.2);
}

.hud-left,
.hud-right {
  display: flex;
  align-items: center;
  gap: 25px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat-icon {
  font-size: 24px;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  font-weight: 500;
}

.stat-value {
  color: #fff;
  font-weight: 700;
  font-size: 18px;
  min-width: 50px;
}

.antibodies-value {
  color: #f1c40f;
  text-shadow: 0 0 10px rgba(241, 196, 15, 0.5);
}

.health-bar {
  width: 120px;
  height: 12px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.health-fill {
  height: 100%;
  background: linear-gradient(90deg, #e74c3c, #c0392b);
  border-radius: 6px;
  transition: width 0.3s ease;
  box-shadow: 0 0 10px rgba(231, 76, 60, 0.5);
}

.hud-center {
  text-align: center;
}

.wave-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.wave-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.wave-value {
  color: #3498db;
  font-size: 24px;
  font-weight: 800;
  text-shadow: 0 0 15px rgba(52, 152, 219, 0.5);
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-pause {
  background: linear-gradient(135deg, #95a5a6, #7f8c8d);
  color: white;
}

.btn-pause:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(149, 165, 166, 0.4);
}

.btn-start {
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  color: white;
}

.btn-start:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4);
}

.btn-start:disabled {
  background: linear-gradient(135deg, #555, #444);
  cursor: not-allowed;
  opacity: 0.7;
}
</style>
