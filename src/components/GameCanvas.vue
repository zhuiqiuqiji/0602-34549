<template>
  <canvas
    ref="canvas"
    :width="canvasWidth"
    :height="canvasHeight"
    class="game-canvas"
    @mousemove="handleMouseMove"
    @click="handleClick"
    @mouseleave="handleMouseLeave"
    @contextmenu.prevent="handleRightClick"
  />
</template>

<script setup>
import { ref, onMounted, watch, inject } from 'vue'
import { GAME_CONFIG } from '../game/config.js'
import { GameRenderer } from '../game/renderer.js'

const props = defineProps({
  selectedTower: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['placeTower', 'cancelPlacement'])

const canvas = ref(null)
const canvasWidth = GAME_CONFIG.canvasWidth
const canvasHeight = GAME_CONFIG.canvasHeight

let renderer = null
const getGameEngine = inject('gameEngine', null)

const gameEngine = () => getGameEngine ? getGameEngine() : null

const handleMouseMove = (e) => {
  const engine = gameEngine()
  if (!props.selectedTower || !renderer || !engine) return
  
  const rect = canvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  const canPlace = engine.canPlaceTower(x, y)
  renderer.setPlacementPreview(props.selectedTower, { x, y }, canPlace)
}

const handleClick = (e) => {
  if (!props.selectedTower) return
  
  const rect = canvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  emit('placeTower', x, y)
}

const handleMouseLeave = () => {
  if (renderer) {
    renderer.clearPlacementPreview()
  }
}

const handleRightClick = () => {
  if (props.selectedTower) {
    emit('cancelPlacement')
    if (renderer) {
      renderer.clearPlacementPreview()
    }
  }
}

const render = () => {
  const engine = gameEngine()
  if (!renderer || !engine) return
  const state = engine.getState()
  renderer.render(state)
}

const setScene = (sceneKey) => {
  if (renderer) {
    renderer.setScene(sceneKey)
  }
}

const getRenderer = () => renderer

watch(() => props.selectedTower, (newVal) => {
  if (!newVal && renderer) {
    renderer.clearPlacementPreview()
  }
})

onMounted(() => {
  if (canvas.value) {
    renderer = new GameRenderer(canvas.value)
  }
})

defineExpose({
  render,
  setScene,
  get renderer() { return renderer }
})
</script>

<style scoped>
.game-canvas {
  border-radius: 12px;
  cursor: crosshair;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4),
              inset 0 0 60px rgba(0, 0, 0, 0.3);
  border: 3px solid rgba(52, 152, 219, 0.3);
  transition: border-color 0.3s ease;
}

.game-canvas:hover {
  border-color: rgba(52, 152, 219, 0.6);
}
</style>
