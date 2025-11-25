<script setup lang="ts">
import { ref, nextTick, computed, watch, onUnmounted } from 'vue'
import { getNextZIndex, getCurrentZIndex, resetZIndex } from '../utilities/methods'
import { usePopupStore } from '../stores/popup-store'

type Props = {
  modelValue: boolean
  useHeader?: boolean
  useCustomHeader?: boolean
  color?: string
  label?: string
  hideCloseBtn?: boolean
  dragHandleSelector?: string | null
  resetZIndexOnClose?: boolean
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
  width?: number
  height?: number
  resizable?: boolean
  popupId?: string | null
  allowMultiple?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'update:width', value: number): void
  (e: 'update:height', value: number): void
}>()

const pos = ref<[number, number] | null>(null)
const currentZIndex = ref<number>(3100)
const popupRef = ref<HTMLElement | null>(null)
const popupContentRef = ref<HTMLElement | null>(null)

const popupWidth = ref<number>(props.width ?? 750)
const popupHeight = ref<number>(props.height ?? 500)

let resizeStart: { x: number; y: number; width: number; height: number } | null = null
let resizing = false

const startResize = (ev: MouseEvent | TouchEvent) => {
  if (!props.resizable) return
  ev.stopPropagation()
  ev.preventDefault()
  resizing = true
  bringToFront()
  const isTouch = (ev as TouchEvent).touches !== undefined
  resizeStart = {
    x: isTouch ? (ev as TouchEvent).touches[0].clientX : (ev as MouseEvent).clientX,
    y: isTouch ? (ev as TouchEvent).touches[0].clientY : (ev as MouseEvent).clientY,
    width: popupWidth.value,
    height: popupHeight.value
  }
  document.addEventListener('mousemove', onResize)
  document.addEventListener('mouseup', stopResize)
  document.addEventListener('touchmove', onResize)
  document.addEventListener('touchend', stopResize)
}

const onResize = (ev: MouseEvent | TouchEvent) => {
  if (!props.resizable || !resizing || !resizeStart) return
  const isTouch = (ev as TouchEvent).touches !== undefined
  const clientX = isTouch ? (ev as TouchEvent).touches[0].clientX : (ev as MouseEvent).clientX
  const clientY = isTouch ? (ev as TouchEvent).touches[0].clientY : (ev as MouseEvent).clientY
  let newWidth = resizeStart.width + (clientX - resizeStart.x)
  let newHeight = resizeStart.height + (clientY - resizeStart.y)
  newWidth = Math.max(props.minWidth ?? 450, Math.min(props.maxWidth ?? 1200, newWidth))
  newHeight = Math.max(props.minHeight ?? 550, Math.min(props.maxHeight ?? 900, newHeight))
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

const startDrag = (ev: MouseEvent | TouchEvent) => {
  ev.stopPropagation()
  ev.preventDefault()
  dragging = true
  bringToFront()
  const isTouch = (ev as TouchEvent).touches !== undefined
  mouseStart = isTouch
    ? { x: (ev as TouchEvent).touches[0].clientX, y: (ev as TouchEvent).touches[0].clientY }
    : { x: (ev as MouseEvent).clientX, y: (ev as MouseEvent).clientY }
  dragStart = { x: pos.value?.[0] ?? 0, y: pos.value?.[1] ?? 0 }
  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
  document.addEventListener('touchmove', onDrag)
  document.addEventListener('touchend', stopDrag)
}

const onDrag = (ev: MouseEvent | TouchEvent) => {
  if (!dragging) return
  const isTouch = (ev as TouchEvent).touches !== undefined
  const clientX = isTouch ? (ev as TouchEvent).touches[0].clientX : (ev as MouseEvent).clientX
  const clientY = isTouch ? (ev as TouchEvent).touches[0].clientY : (ev as MouseEvent).clientY
  pos.value = [dragStart.x + (clientX - mouseStart.x), dragStart.y + (clientY - mouseStart.y)]
}

const stopDrag = () => {
  dragging = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
  document.removeEventListener('touchmove', onDrag)
  document.removeEventListener('touchend', stopDrag)
}

const move = (ev: { delta?: { x?: number; y?: number }; isFirst?: boolean; isFinal?: boolean }) => {
  if (ev?.isFirst === true || ev?.isFinal === true) return
  pos.value = [
    (pos.value?.[0] ?? 0) + (ev?.delta?.x ?? 0),
    (pos.value?.[1] ?? 0) + (ev?.delta?.y ?? 0)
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
      minWidth: (props.minWidth ?? 450) + 'px',
      minHeight: (props.minHeight ?? 550) + 'px',
      maxWidth: (props.maxWidth ?? 1200) + 'px',
      maxHeight: (props.maxHeight ?? 900) + 'px',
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

const isInQuasarOverlay = (el: any) => {
  while (el) {
    if (
      el.classList && (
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

const handleClickOutside = (event: MouseEvent) => {
  if (
    popupRef.value &&
    !popupRef.value.contains(event.target as Node) &&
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
      let handle: HTMLElement | null = null
      if (props.dragHandleSelector) {
        handle = el.querySelector(props.dragHandleSelector) as HTMLElement | null
      }
      if (!handle) {
        const candidates = ['.dialog-card-header', '.sticky-dialog-header', '.popup-header', '.dialog-card-header .sticky-dialog-header']
        for (const sel of candidates) {
          const h = el.querySelector(sel) as HTMLElement | null
          if (h) { handle = h; break }
        }
      }
      if (handle) {
        handle.style.cursor = 'move'
        handle.addEventListener('mousedown', startDrag as any)
        handle.addEventListener('touchstart', startDrag as any)
      }
    }
    if (props.resizable) {
      popupWidth.value = props.width ?? popupWidth.value
      popupHeight.value = props.height ?? popupHeight.value
    }
    currentZIndex.value = getNextZIndex() // Always get a fresh z-index on open
    document.addEventListener('mousedown', handleClickOutside)
  })
}

const cleanupPopup = () => {
  document.removeEventListener('mousedown', handleClickOutside)
  const el = popupRef.value
  if (el) {
    let handle: HTMLElement | null = null
    if (props.dragHandleSelector) {
      handle = el.querySelector(props.dragHandleSelector) as HTMLElement | null
    } else {
      handle = el.querySelector('.popup-header') as HTMLElement | null
    }
    if (handle) {
      handle.removeEventListener('mousedown', startDrag as any)
      handle.removeEventListener('touchstart', startDrag as any)
    }
  }
  if (props.resetZIndexOnClose ?? true) {
    resetZIndex()
  }
  if (props.resizable) {
    popupWidth.value = props.width ?? popupWidth.value
    popupHeight.value = props.height ?? popupHeight.value
    emit('update:width', props.width ?? popupWidth.value)
    emit('update:height', props.height ?? popupHeight.value)
  }
}

const popupStore = usePopupStore()

watch(() => props.modelValue, (val) => {
  if (val) {
    if (!props.allowMultiple) {
      popupStore.open(props.popupId ?? null)
    }
    setupPopup()
    document.addEventListener('keydown', handleEsc)
  } else {
    if (!props.allowMultiple) {
      popupStore.close(props.popupId ?? null)
    }
    cleanupPopup()
    document.removeEventListener('keydown', handleEsc)
  }
})

watch(() => popupStore.openPopupId.value, (newId) => {
  if (!props.allowMultiple && props.modelValue && newId !== props.popupId) {
    emit('update:modelValue', false)
  }
})

watch(() => props.height, (newVal) => {
  if (props.resizable && typeof newVal === 'number') {
    popupHeight.value = newVal
  }
})

const handleEsc = (e: KeyboardEvent) => {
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
        >
          <slot name="custom_header" />
        </div>
        <q-bar
          v-else
          class="row justify-between q-py-lg popup-header"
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
      @mousedown.prevent="startResize"
      @touchstart.prevent="startResize"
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
