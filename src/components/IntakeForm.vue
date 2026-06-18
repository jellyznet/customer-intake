<script setup>
import { reactive, ref } from 'vue'
import { addRequest } from '../store.js'

// 접수 카테고리 선택지 (강좌에서 데이터로 화면 만드는 예시로 좋습니다)
const categories = ['일반 문의', '서비스 신청', '불편/오류 신고', '환불 요청']

// 국적 선택지 (주요 50개국 + 기타). 앞에 국기 이모지를 붙였습니다.
const nationalities = [
  '🇰🇷 대한민국', '🇺🇸 미국', '🇨🇳 중국', '🇯🇵 일본', '🇻🇳 베트남',
  '🇵🇭 필리핀', '🇮🇳 인도', '🇮🇩 인도네시아', '🇹🇭 태국', '🇲🇾 말레이시아',
  '🇸🇬 싱가포르', '🇹🇼 대만', '🇭🇰 홍콩', '🇲🇳 몽골', '🇰🇭 캄보디아',
  '🇲🇲 미얀마', '🇱🇦 라오스', '🇳🇵 네팔', '🇧🇩 방글라데시', '🇵🇰 파키스탄',
  '🇱🇰 스리랑카', '🇺🇿 우즈베키스탄', '🇰🇿 카자흐스탄', '🇬🇧 영국', '🇩🇪 독일',
  '🇫🇷 프랑스', '🇮🇹 이탈리아', '🇪🇸 스페인', '🇵🇹 포르투갈', '🇳🇱 네덜란드',
  '🇧🇪 벨기에', '🇨🇭 스위스', '🇸🇪 스웨덴', '🇳🇴 노르웨이', '🇩🇰 덴마크',
  '🇫🇮 핀란드', '🇵🇱 폴란드', '🇷🇺 러시아', '🇺🇦 우크라이나', '🇹🇷 튀르키예',
  '🇨🇦 캐나다', '🇲🇽 멕시코', '🇧🇷 브라질', '🇦🇷 아르헨티나', '🇦🇺 호주',
  '🇳🇿 뉴질랜드', '🇸🇦 사우디아라비아', '🇦🇪 아랍에미리트', '🇪🇬 이집트', '🇿🇦 남아프리카공화국',
  '🌐 기타',
]

// 나이대 슬라이더의 눈금 (10대 ~ 70대, 10단위)
const ageGroups = [10, 20, 30, 40, 50, 60, 70]

// 폼에 입력되는 값들을 한 객체로 묶어 관리합니다.
const form = reactive({
  name: '',
  nationality: nationalities[0],
  ageGroup: 20, // 나이대(슬라이더) — 기본 20대
  contact: '',
  category: categories[0],
  title: '',
  content: '',
  mailing: false, // 메일링 수신 동의 (스위치) — 기본 꺼짐
})

// 각 칸의 오류 메시지를 담아둘 곳
const errors = reactive({})

// 접수 완료 후 보여줄 결과 (성공하면 접수번호가 들어갑니다)
const submitted = ref(null)

// 저장 중 표시 / 저장 실패 메시지
const saving = ref(false)
const submitError = ref('')

// 전화번호를 한국식으로 하이픈을 넣어 정리합니다.
function formatPhone(value) {
  // 영문·@ 등 숫자가 아닌 글자가 섞이면 '이메일'로 보고 건드리지 않습니다.
  if (/[a-zA-Z@]/.test(value)) return value

  // 숫자만 남기고 최대 11자리까지
  const digits = value.replace(/\D/g, '').slice(0, 11)

  // 서울 지역번호(02)는 자릿수가 다릅니다: 02-XXXX-XXXX
  if (digits.startsWith('02')) {
    if (digits.length <= 2) return digits
    if (digits.length <= 5) return `${digits.slice(0, 2)}-${digits.slice(2)}`
    if (digits.length <= 9) return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`
  }

  // 그 외(010, 031, 070 등) — 앞 3자리가 국번
  if (digits.length <= 3) return digits
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
}

// 연락처 입력이 바뀔 때마다 하이픈을 다시 맞춰줍니다.
function onContactInput(e) {
  const formatted = formatPhone(e.target.value)
  form.contact = formatted
  e.target.value = formatted // 화면 입력칸도 즉시 일치시킴(하이픈 중복 입력 방지)
}

// 입력값 검증: 비어 있으면 오류 메시지를 넣습니다.
function validate() {
  // 이전 오류를 모두 비웁니다
  Object.keys(errors).forEach((key) => delete errors[key])

  if (!form.name.trim()) errors.name = '이름을 입력해 주세요.'
  if (!form.contact.trim()) errors.contact = '연락처(이메일 또는 전화번호)를 입력해 주세요.'
  if (!form.title.trim()) errors.title = '제목을 입력해 주세요.'
  if (!form.content.trim()) errors.content = '접수 내용을 입력해 주세요.'

  // 오류가 하나도 없으면 true
  return Object.keys(errors).length === 0
}

// "접수하기"를 눌렀을 때 실행됩니다.
async function handleSubmit() {
  if (!validate()) return

  saving.value = true
  submitError.value = ''
  try {
    // 백엔드(Workers)에 저장 요청 → DB에 기록되고 접수번호를 받습니다.
    const number = await addRequest({ ...form })
    submitted.value = { name: form.name, number }
  } catch (e) {
    submitError.value = e.message + ' (백엔드 서버 8787이 켜져 있는지 확인하세요)'
  } finally {
    saving.value = false
  }
}

// 새 접수를 다시 작성할 수 있도록 폼을 초기화합니다.
function resetForm() {
  form.name = ''
  form.nationality = nationalities[0]
  form.ageGroup = 20
  form.contact = ''
  form.category = categories[0]
  form.title = ''
  form.content = ''
  form.mailing = false
  submitted.value = null
}
</script>

<template>
  <!-- 접수 완료 화면 -->
  <section v-if="submitted" class="card done" aria-live="polite">
    <h2>접수가 완료되었습니다</h2>
    <p class="done__number">
      접수번호 <strong>{{ submitted.number }}</strong>
    </p>
    <p class="done__desc">
      {{ submitted.name }}님, 접수해 주셔서 감사합니다.<br />
      처리 현황은 로그인 후 확인하실 수 있습니다.
    </p>
    <button type="button" class="btn" @click="resetForm">새 접수 작성하기</button>
  </section>

  <!-- 접수 입력 폼 -->
  <form v-else class="card" novalidate @submit.prevent="handleSubmit">
    <!-- 이름 -->
    <div class="field">
      <label for="name">이름</label>
      <input
        id="name"
        v-model="form.name"
        type="text"
        placeholder="홍길동"
        :aria-invalid="!!errors.name"
        aria-describedby="name-error"
      />
      <p v-if="errors.name" id="name-error" class="field__error">{{ errors.name }}</p>
    </div>

    <!-- 국적 -->
    <div class="field">
      <label for="nationality">국적</label>
      <select id="nationality" v-model="form.nationality">
        <option v-for="n in nationalities" :key="n" :value="n">{{ n }}</option>
      </select>
    </div>

    <!-- 나이대 (슬라이더) -->
    <div class="field">
      <div class="slider__head">
        <label for="ageGroup">나이대</label>
        <span class="slider__value">{{ form.ageGroup }}대</span>
      </div>
      <input
        id="ageGroup"
        v-model.number="form.ageGroup"
        type="range"
        min="10"
        max="70"
        step="10"
        class="slider__input"
        :aria-valuetext="form.ageGroup + '대'"
      />
      <div class="slider__ticks">
        <span v-for="t in ageGroups" :key="t">{{ t }}</span>
      </div>
    </div>

    <!-- 연락처 -->
    <div class="field">
      <label for="contact">연락처</label>
      <input
        id="contact"
        :value="form.contact"
        type="text"
        inputmode="text"
        placeholder="이메일 또는 전화번호"
        :aria-invalid="!!errors.contact"
        aria-describedby="contact-error"
        @input="onContactInput"
      />
      <p v-if="errors.contact" id="contact-error" class="field__error">{{ errors.contact }}</p>
    </div>

    <!-- 카테고리 -->
    <div class="field">
      <label for="category">접수 유형</label>
      <select id="category" v-model="form.category">
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <!-- 제목 -->
    <div class="field">
      <label for="title">제목</label>
      <input
        id="title"
        v-model="form.title"
        type="text"
        placeholder="문의 제목을 입력하세요"
        :aria-invalid="!!errors.title"
        aria-describedby="title-error"
      />
      <p v-if="errors.title" id="title-error" class="field__error">{{ errors.title }}</p>
    </div>

    <!-- 내용 -->
    <div class="field">
      <label for="content">접수 내용</label>
      <textarea
        id="content"
        v-model="form.content"
        rows="5"
        placeholder="문의하실 내용을 자세히 적어주세요"
        :aria-invalid="!!errors.content"
        aria-describedby="content-error"
      ></textarea>
      <p v-if="errors.content" id="content-error" class="field__error">{{ errors.content }}</p>
    </div>

    <!-- 메일링 수신 동의 (아이폰식 스위치) -->
    <div class="field switchfield">
      <label for="mailing" class="switchfield__text">메일링(소식·혜택 안내) 수신 동의</label>
      <label class="switch">
        <input id="mailing" v-model="form.mailing" type="checkbox" class="switch__input" />
        <span class="switch__track"></span>
      </label>
    </div>

    <p v-if="submitError" class="field__error submit-error">{{ submitError }}</p>

    <button type="submit" class="btn" :disabled="saving">
      {{ saving ? '저장 중…' : '접수하기' }}
    </button>
  </form>
</template>

<style scoped>
.card {
  background: var(--card);
  border-radius: var(--radius);
  padding: 28px 24px;
  box-shadow: 0 2px 12px rgba(26, 26, 46, 0.08);
}

.field {
  margin-bottom: 20px;
}

.field label {
  display: block;
  font-weight: 700;
  margin-bottom: 6px;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 12px 14px;
  font-size: 18px;
  color: var(--text);
  border: 2px solid var(--border);
  border-radius: 8px;
  background: #fff;
}

.field textarea {
  resize: vertical;
}

/* 오류가 있는 칸은 테두리를 빨갛게 */
.field input[aria-invalid="true"],
.field textarea[aria-invalid="true"] {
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

.btn:disabled {
  opacity: 0.6;
  cursor: progress;
}

.submit-error {
  margin: 0 0 12px;
  text-align: center;
}

/* ===== 메일링 수신 스위치 (아이폰식 토글) ===== */
.switchfield {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

/* 스위치 옆 설명 글자 (.field label 기본 여백 제거) */
.switchfield__text {
  margin-bottom: 0;
}

.switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 32px;
  flex-shrink: 0;
}

/* 실제 체크박스는 투명하게 깔아두고, 클릭/포커스만 담당 */
.switch__input {
  position: absolute;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

/* 알약 모양 트랙 (꺼짐 = 회색) */
.switch__track {
  position: absolute;
  inset: 0;
  background: #d1d5db;
  border-radius: 999px;
  transition: background 0.2s ease;
  pointer-events: none;
}

/* 흰 동그라미(손잡이) */
.switch__track::before {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 26px;
  height: 26px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;
}

/* 켜짐 = iOS 초록 + 손잡이 오른쪽 이동 */
.switch__input:checked + .switch__track {
  background: #34c759;
}
.switch__input:checked + .switch__track::before {
  transform: translateX(20px);
}

/* 키보드 포커스 표시 */
.switch__input:focus-visible + .switch__track {
  outline: 3px solid var(--primary);
  outline-offset: 2px;
}

/* ===== 나이대 슬라이더 ===== */
.slider__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.slider__head label {
  margin-bottom: 0;
}

/* 현재 선택값 (예: 30대) — 크고 또렷하게 */
.slider__value {
  font-size: 22px;
  font-weight: 800;
  color: var(--primary);
}

/* 트랙(막대) */
.slider__input {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 8px;
  margin: 12px 0 4px;
  border-radius: 999px;
  background: var(--border);
  cursor: pointer;
}

/* 손잡이(thumb) — 저시력 사용자를 위해 크게 */
.slider__input::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  border: 3px solid #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}
.slider__input::-moz-range-thumb {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  border: 3px solid #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.slider__input:focus-visible {
  outline: 3px solid var(--primary);
  outline-offset: 4px;
}

/* 눈금 숫자 (10 ~ 70) */
.slider__ticks {
  display: flex;
  justify-content: space-between;
  padding: 0 2px;
  font-size: 14px;
  color: var(--muted);
}

/* 접수 완료 화면 */
.done {
  text-align: center;
}

.done h2 {
  color: var(--ok);
  margin-top: 0;
}

.done__number {
  font-size: 20px;
}

.done__number strong {
  color: var(--primary);
  font-size: 24px;
}

.done__desc {
  color: var(--muted);
  margin-bottom: 24px;
}
</style>
