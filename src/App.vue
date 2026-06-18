<script setup>
import { ref } from 'vue'
import LoginForm from './components/LoginForm.vue'
import IntakeForm from './components/IntakeForm.vue'
import RequestList from './components/RequestList.vue'
import { auth, logout } from './store.js'

// 지금 보고 있는 화면: 'form'(접수하기) 또는 'list'(접수 현황)
const view = ref('form')
</script>

<template>
  <div class="page">
    <!-- 상단 바: 탭은 항상 보이고, 로그인 상태에 따라 우측 영역이 바뀜 -->
    <header class="topbar">
      <nav class="tabs">
        <button
          type="button"
          class="tabs__btn"
          :class="{ 'is-active': view === 'form' }"
          @click="view = 'form'"
        >
          접수하기
        </button>
        <button
          type="button"
          class="tabs__btn"
          :class="{ 'is-active': view === 'list' }"
          @click="view = 'list'"
        >
          접수 현황
        </button>
      </nav>

      <div class="topbar__user">
        <template v-if="auth.user">
          <strong>{{ auth.user.name }}</strong>님
          <button type="button" class="logout" @click="logout">로그아웃</button>
        </template>
        <span v-else class="topbar__guest">로그인하면 현황을 볼 수 있어요</span>
      </div>
    </header>

    <main>
      <!-- 접수하기: 로그인 없이 누구나 가능 -->
      <template v-if="view === 'form'">
        <h1 class="title">고객 접수</h1>
        <p class="subtitle">아래 내용을 작성해 주시면 접수 후 처리 현황을 안내해 드립니다.</p>
        <IntakeForm />
      </template>

      <!-- 접수 현황: 로그인한 경우에만, 아니면 로그인 화면 -->
      <template v-else>
        <template v-if="auth.user">
          <h1 class="title">접수 현황</h1>
          <p class="subtitle">접수하신 내역과 처리 상태입니다.</p>
          <RequestList />
        </template>
        <LoginForm v-else />
      </template>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px 20px 64px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border);
}

.tabs {
  display: flex;
  gap: 8px;
}

.tabs__btn {
  padding: 8px 16px;
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  background: #fff;
  border: 2px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
}

.tabs__btn.is-active {
  color: #fff;
  background: var(--primary);
  border-color: var(--primary);
}

.topbar__user {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--muted);
}

.topbar__user strong {
  color: var(--text);
}

.topbar__guest {
  font-size: 15px;
}

.logout {
  padding: 6px 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--muted);
  background: #fff;
  border: 2px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
}

.logout:hover {
  color: var(--text);
}

.title {
  font-size: 30px;
  margin: 0 0 6px;
}

.subtitle {
  margin: 0 0 24px;
  color: var(--muted);
}
</style>
