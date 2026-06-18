<script setup>
import { reactive, ref } from 'vue'
import { login } from '../store.js'

// 로그인 입력값
const form = reactive({
  username: '',
  password: '',
})

// 칸별 오류 메시지
const errors = reactive({})

// 로그인 진행 상태 / 서버 오류 메시지
const loggingIn = ref(false)
const loginError = ref('')

function validate() {
  Object.keys(errors).forEach((key) => delete errors[key])

  // 형식 검사 없이 "빈칸만" 막습니다 (아이디·비번 아무거나 OK)
  if (!form.username.trim()) errors.username = '아이디를 입력해 주세요.'
  if (!form.password) errors.password = '비밀번호를 입력해 주세요.'

  return Object.keys(errors).length === 0
}

async function handleLogin() {
  if (!validate()) return

  loggingIn.value = true
  loginError.value = ''
  try {
    // 백엔드(Workers)의 /api/login 호출 (지금은 빈칸만 아니면 성공)
    await login(form.username, form.password)
  } catch (e) {
    loginError.value = e.message
  } finally {
    loggingIn.value = false
  }
}
</script>

<template>
  <div class="login">
    <form class="card" novalidate @submit.prevent="handleLogin">
      <h1 class="login__title">로그인</h1>
      <p class="login__desc">접수 현황을 확인하려면 로그인해 주세요.</p>

      <!-- 아이디 -->
      <div class="field">
        <label for="username">아이디</label>
        <input
          id="username"
          v-model="form.username"
          type="text"
          autocomplete="username"
          placeholder="아이디 입력"
          :aria-invalid="!!errors.username"
          aria-describedby="username-error"
        />
        <p v-if="errors.username" id="username-error" class="field__error">{{ errors.username }}</p>
      </div>

      <!-- 비밀번호 -->
      <div class="field">
        <label for="password">비밀번호</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          placeholder="비밀번호 입력"
          :aria-invalid="!!errors.password"
          aria-describedby="password-error"
        />
        <p v-if="errors.password" id="password-error" class="field__error">{{ errors.password }}</p>
      </div>

      <p v-if="loginError" class="field__error" style="text-align: center">{{ loginError }}</p>

      <button type="submit" class="btn" :disabled="loggingIn">
        {{ loggingIn ? '로그인 중…' : '로그인' }}
      </button>

      <p class="login__hint">
        지금은 연습용이라 <strong>아무 아이디·비밀번호</strong>나 입력하면 로그인됩니다.
      </p>
    </form>
  </div>
</template>

<style scoped>
.login {
  max-width: 420px;
  margin: 6vh auto 0;
  padding: 0 20px;
}

.card {
  background: var(--card);
  border-radius: var(--radius);
  padding: 32px 28px;
  box-shadow: 0 2px 12px rgba(26, 26, 46, 0.08);
}

.login__title {
  font-size: 28px;
  margin: 0 0 6px;
  text-align: center;
}

.login__desc {
  margin: 0 0 24px;
  text-align: center;
  color: var(--muted);
}

.field {
  margin-bottom: 20px;
}

.field label {
  display: block;
  font-weight: 700;
  margin-bottom: 6px;
}

.field input {
  width: 100%;
  padding: 12px 14px;
  font-size: 18px;
  color: var(--text);
  border: 2px solid var(--border);
  border-radius: 8px;
  background: #fff;
}

.field input[aria-invalid="true"] {
  border-color: var(--error);
}

.field__error {
  margin: 6px 0 0;
  color: var(--error);
  font-size: 16px;
  font-weight: 600;
}

.btn {
  width: 100%;
  padding: 14px;
  font-size: 19px;
  font-weight: 700;
  color: #fff;
  background: var(--primary);
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.btn:hover {
  background: var(--primary-press);
}

.login__hint {
  margin: 18px 0 0;
  text-align: center;
  font-size: 15px;
  color: var(--muted);
}
</style>
