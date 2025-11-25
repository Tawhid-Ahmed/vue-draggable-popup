import { App } from 'vue'
import DraggablePopup from './components/DraggablePopup.vue'

export { DraggablePopup }

export default {
  install(app: App) {
    app.component('DraggablePopup', DraggablePopup)
  }
}
