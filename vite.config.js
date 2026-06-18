import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 설정: Vue 단일 파일 컴포넌트(.vue)를 처리하는 플러그인만 켭니다.
export default defineConfig({
  plugins: [vue()],
})
