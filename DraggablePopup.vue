<script setup>
import { ref, nextTick, computed, watch, onUnmounted } from 'vue'
import { getNextZIndex, getCurrentZIndex, resetZIndex } from 'src/utilities/methods'
import { usePopupStore } from 'src/stores/popup-store'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  useHeader: {
    type: Boolean,
    default: false
  },
  useCustomHeader: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: 'transparent linear-gradient(0deg, #FF6E60 0%, #FE3636 100%) 0% 0% no-repeat padding-box;'
  },
  label: {
    type: String,
    default: '',
    required: false
  },
  hideCloseBtn: {
    type: Boolean,
    default: false
  },
  dragHandleSelector: {
    type: String,
    default: null
  },
  resetZIndexOnClose: {
    type: Boolean,
    default: true
  },
  minWidth: {
    type: Number,
    default: 450
  },
  minHeight: {
    type: Number,
    default: 550
  },
  maxWidth: {
    type: Number,
    default: 1200
  },
  maxHeight: {
    type: Number,
    default: 900
  },
  width: {
    type: Number,
    default: 750
  },
  height: {
    type: Number,
    default: 500
  },
  resizable: {
    type: Boolean,
    default: true
  },
  popupId: {
    type: String,
    required: false,
    default: null
  },
  allowMultiple: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'update:width', 'update:height'])

const pos = ref([0, 0])
const currentZIndex = ref(3100)
const popupRef = ref(null)
const popupContentRef = ref(null)

const popupWidth = ref(props.width)
const popupHeight = ref(props.height)

let resizeStart = null
let resizing = false

const startResize = (ev) => {
  if (!props.resizable) return
  ev.stopPropagation()
  ev.preventDefault()
  resizing = true
  bringToFront()
  resizeStart = {
    x: ev.type === 'touchstart' ? ev.touches[0].clientX : ev.clientX,
    y: ev.type === 'touchstart' ? ev.touches[0].clientY : ev.clientY,
    width: popupWidth.value,
    height: popupHeight.value
  }
  document.addEventListener('mousemove', onResize)
  document.addEventListener('mouseup', stopResize)
  document.addEventListener('touchmove', onResize)
  document.addEventListener('touchend', stopResize)
}
const onResize = (ev) => {
  if (!props.resizable || !resizing) return
  const clientX = ev.type.startsWith('touch') ? ev.touches[0].clientX : ev.clientX
  const clientY = ev.type.startsWith('touch') ? ev.touches[0].clientY : ev.clientY
  let newWidth = resizeStart.width + (clientX - resizeStart.x)
  let newHeight = resizeStart.height + (clientY - resizeStart.y)
  newWidth = Math.max(props.minWidth, Math.min(props.maxWidth, newWidth))
  newHeight = Math.max(props.minHeight, Math.min(props.maxHeight, newHeight))
  popupWidth.value = newWidth
  popupHeight.value = newHeight
  emit('update:width', newWidth)
  emit('update:height', newHeight)
}

const stopResize = () => {
  if (!props.resizable) return
  resizing = false
  document.removeEventListener('mousemove', onResize)
  document.removeEventListener('mouseup', stopResize)
  document.removeEventListener('touchmove', onResize)
  document.removeEventListener('touchend', stopResize)
}

onUnmounted(() => {
  stopResize()
})

let dragging = false
let dragStart = { x: 0, y: 0 }
let mouseStart = { x: 0, y: 0 }

const startDrag = (ev) => {
  ev.stopPropagation()
  ev.preventDefault()
  dragging = true
  bringToFront()
  if (ev.type === 'touchstart') {
    mouseStart = {
      x: ev.touches[0].clientX,
      y: ev.touches[0].clientY
    }
  } else {
    mouseStart = {
      x: ev.clientX,
      y: ev.clientY
    }
  }
  dragStart = { x: pos.value[0], y: pos.value[1] }
  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
  document.addEventListener('touchmove', onDrag)
  document.addEventListener('touchend', stopDrag)
}

const onDrag = (ev) => {
  if (!dragging) return
  let clientX, clientY
  if (ev.type.startsWith('touch')) {
    clientX = ev.touches[0].clientX
    clientY = ev.touches[0].clientY
  } else {
    clientX = ev.clientX
    clientY = ev.clientY
  }
  pos.value = [
    dragStart.x + (clientX - mouseStart.x),
    dragStart.y + (clientY - mouseStart.y)
  ]
}

const stopDrag = () => {
  dragging = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
  document.removeEventListener('touchmove', onDrag)
  document.removeEventListener('touchend', stopDrag)
}

const move = (ev) => {
  if (ev?.isFirst === true || ev?.isFinal === true) return
  pos.value = [
    pos.value[0] + ev?.delta?.x,
    pos.value[1] + ev?.delta?.y
  ]
}

const bringToFront = () => {
  if (currentZIndex.value < getCurrentZIndex()) {
    currentZIndex.value = getNextZIndex()
  }
}

const popupStyle = computed(() => {
  const base = pos.value
    ? { position: 'fixed', left: pos.value[0] + 'px', top: pos.value[1] + 'px', zIndex: currentZIndex.value }
    : { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', zIndex: currentZIndex.value }
  if (props.resizable) {
    return {
      ...base,
      borderRadius: '5px',
      overflow: 'hidden',
      background: 'white',
      width: popupWidth.value + 'px',
      height: popupHeight.value + 'px',
      minWidth: props.minWidth + 'px',
      minHeight: props.minHeight + 'px',
      maxWidth: props.maxWidth + 'px',
      maxHeight: props.maxHeight + 'px',
      display: 'flex',
      flexDirection: 'column'
    }
  } else {
    return {
      ...base,
      borderRadius: '5px',
      overflow: 'hidden',
      background: 'white'
    }
  }
})

const isInQuasarOverlay = (el) => {
  while (el) {
    if (
      el.classList &&
      (
        el.classList.contains('q-menu') ||
        el.classList.contains('q-dialog') ||
        el.classList.contains('q-menu__content') ||
        el.classList.contains('q-tooltip')
      )
    ) {
      return true
    }
    el = el.parentElement
  }
  return false
}

const handleClickOutside = (event) => {
  if (
    popupRef.value &&
    !popupRef.value.contains(event.target) &&
    !isInQuasarOverlay(event.target)
  ) {
    emit('update:modelValue', false)
  }
}

const setupPopup = () => {
  nextTick(() => {
    const el = popupRef.value
    if (el) {
      const { width, height } = el.getBoundingClientRect()
      const left = (window.innerWidth - width) / 2
      const top = (window.innerHeight - height) / 2
      pos.value = [left, top]
      let handle = null
      if (props.dragHandleSelector) {
        handle = el.querySelector(props.dragHandleSelector)
      }
      if (!handle) {
        const candidates = ['.dialog-card-header', '.sticky-dialog-header', '.popup-header', '.dialog-card-header .sticky-dialog-header']
        for (const sel of candidates) {
          const h = el.querySelector(sel)
          if (h) { handle = h; break }
        }
      }
      if (handle) {
        handle.style.cursor = 'move'
        handle.addEventListener('mousedown', startDrag)
        handle.addEventListener('touchstart', startDrag)
      }
    }
    if (props.resizable) {
      popupWidth.value = props.width
      popupHeight.value = props.height
    }
    currentZIndex.value = getNextZIndex() // Always get a fresh z-index on open
    document.addEventListener('mousedown', handleClickOutside)
  })
}

const cleanupPopup = () => {
  document.removeEventListener('mousedown', handleClickOutside)
  const el = popupRef.value
  if (el) {
    let handle = null
    if (props.dragHandleSelector) {
      handle = el.querySelector(props.dragHandleSelector)
    } else {
      handle = el.querySelector('.popup-header')
    }
    if (handle) {
      handle.removeEventListener('mousedown', startDrag)
      handle.removeEventListener('touchstart', startDrag)
    }
  }
  if (props.resetZIndexOnClose) {
    // Do not reset currentZIndex here
    resetZIndex()
  }
  if (props.resizable) {
    popupWidth.value = props.width
    popupHeight.value = props.height
    emit('update:width', props.width)
    emit('update:height', props.height)
  }
}

const popupStore = usePopupStore()

watch(() => props.modelValue, (val) => {
  if (val) {
    if (!props.allowMultiple) {
      popupStore.open(props.popupId)
    }
    setupPopup()
    document.addEventListener('keydown', handleEsc)
  } else {
    if (!props.allowMultiple) {
      popupStore.close(props.popupId)
    }
    cleanupPopup()
    document.removeEventListener('keydown', handleEsc)
  }
})

watch(() => popupStore.openPopupId, (newId) => {
  if (!props.allowMultiple && props.modelValue && newId !== props.popupId) {
    emit('update:modelValue', false)
  }
})
watch(() => props.height, (newVal) => {
  if (props.resizable) {
    popupHeight.value = newVal
  }
})

const handleEsc = (e) => {
  if (e.key === 'Escape') {
    emit('update:modelValue', false)
  }
}

</script>

<template>
  <div
    v-if="modelValue"
    ref="popupRef"
    class="draggable-popup"
    :style="popupStyle"
    @mousedown.stop="bringToFront"
    @touchstart.stop="bringToFront"
  >
    <div style="flex:1;display:flex;flex-direction:column;min-height:0;">
      <div v-if="useHeader">
        <div
          v-if="useCustomHeader"
          class="popup-header"
          v-touch-pan.mouse.touch="move"
        >
          <slot name="custom_header" />
        </div>
        <q-bar
          v-else
          class="row justify-between q-py-lg popup-header"
          v-touch-pan.mouse.touch="move"
          :style="`background: ${color}`"
        >
          <div class="text-left">
            <slot name="header" />
          </div>
          <div class="text-white text-center">
            {{ label }}
          </div>
          <div class="text-right">
            <slot name="header_right_slot" />
            <q-btn
              v-if="!hideCloseBtn"
              dense
              flat
              color="white"
              icon="close"
              size="sm"
              @click="emit('update:modelValue', false)"
            >
              <q-tooltip class="bg-white text-primary">
                Close
              </q-tooltip>
            </q-btn>
          </div>
        </q-bar>
      </div>
      <div
        ref="popupContentRef"
        style="flex:1;min-height:0;position:relative;overflow:auto;"
      >
        <slot />
      </div>
    </div>
    <!-- Resize handle -->
    <div
      v-if="resizable"
      class="resize-handle"
      @mousedown="startResize"
      @touchstart="startResize"
    />
  </div>
</template>

<style scoped>
.draggable-popup {
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  pointer-events: auto !important;

}
.popup-header {
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;
  cursor: move;
  user-select: none;
}
.resize-handle {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 18px;
  height: 18px;
  background: transparent;
  cursor: nwse-resize;
  z-index: 10;
}
.resize-handle:after {
  content: '';
  display: block;
  width: 14px;
  height: 14px;
  border-right: 2px solid #bbb;
  border-bottom: 2px solid #bbb;
  position: absolute;
  right: 2px;
  bottom: 2px;
  border-radius: 2px;
}
</style>
