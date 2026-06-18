<script setup>
import { ref, computed, onMounted } from 'vue'
import { requests, loadRequests } from '../store.js'

// 화면이 처음 나타날 때 서버(DB)에서 목록을 불러옵니다.
const loading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    await loadRequests()
  } catch (e) {
    loadError.value = e.message
  } finally {
    loading.value = false
  }
})

// 상태 필터 선택지 ('전체'는 모두 보기)
const filters = ['전체', '접수', '처리중', '완료']
const activeFilter = ref('전체')

// 클릭해서 펼쳐 본 항목의 접수번호 (다시 누르면 접힘)
const openNumber = ref(null)

// 선택한 필터에 맞는 목록만 골라냅니다.
const filteredRequests = computed(() => {
  if (activeFilter.value === '전체') return requests
  return requests.filter((r) => r.status === activeFilter.value)
})

// 상태별 개수 (필터 버튼 옆 숫자로 보여줍니다)
function countOf(status) {
  if (status === '전체') return requests.length
  return requests.filter((r) => r.status === status).length
}

// 항목을 펼치거나 접습니다.
function toggle(number) {
  openNumber.value = openNumber.value === number ? null : number
}
</script>

<template>
  <section>
    <!-- 불러오는 중 / 오류 -->
    <p v-if="loading" class="empty">불러오는 중…</p>
    <p v-else-if="loadError" class="empty">
      {{ loadError }}<br />백엔드 서버(8787)가 켜져 있는지 확인하세요.
    </p>

    <!-- 정상: 필터 + 목록 -->
    <template v-else>
    <!-- 상태별 필터 -->
    <div class="filters" role="tablist" aria-label="상태 필터">
      <button
        v-for="f in filters"
        :key="f"
        type="button"
        class="filters__btn"
        :class="{ 'is-active': activeFilter === f }"
        :aria-pressed="activeFilter === f"
        @click="activeFilter = f"
      >
        {{ f }} <span class="filters__count">{{ countOf(f) }}</span>
      </button>
    </div>

    <!-- 목록이 비었을 때 -->
    <p v-if="filteredRequests.length === 0" class="empty">
      해당하는 접수 내역이 없습니다.
    </p>

    <!-- 접수 목록 -->
    <ul v-else class="list">
      <li v-for="r in filteredRequests" :key="r.number" class="item">
        <button type="button" class="item__head" @click="toggle(r.number)">
          <div class="item__main">
            <span class="item__title">{{ r.title }}</span>
            <span class="item__meta">
              {{ r.number }} · {{ r.category }} · {{ r.createdAt }}
            </span>
          </div>
          <span class="badge" :class="'badge--' + r.status">{{ r.status }}</span>
        </button>

        <!-- 클릭하면 펼쳐지는 상세 내용 -->
        <div v-if="openNumber === r.number" class="item__detail">
          <p>{{ r.content }}</p>
          <p class="item__contact">국적: {{ r.nationality }}</p>
          <p class="item__contact">나이대: {{ r.ageGroup }}대</p>
          <p class="item__contact">연락처: {{ r.contact }}</p>
          <p class="item__contact">메일링 수신: {{ r.mailing ? '동의' : '미동의' }}</p>
        </div>
      </li>
    </ul>
    </template>
  </section>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.filters__btn {
  padding: 8px 14px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text);
  background: #fff;
  border: 2px solid var(--border);
  border-radius: 999px;
  cursor: pointer;
}

.filters__btn.is-active {
  color: #fff;
  background: var(--primary);
  border-color: var(--primary);
}

.filters__count {
  opacity: 0.8;
  font-size: 14px;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.item {
  background: var(--card);
  border-radius: var(--radius);
  box-shadow: 0 2px 12px rgba(26, 26, 46, 0.08);
  overflow: hidden;
}

.item__head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
}

.item__main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item__title {
  font-size: 19px;
  font-weight: 700;
}

.item__meta {
  font-size: 15px;
  color: var(--muted);
}

.item__detail {
  padding: 0 20px 18px;
  color: var(--text);
  border-top: 1px solid var(--border);
}

.item__detail p {
  margin: 14px 0 0;
}

.item__contact {
  color: var(--muted);
  font-size: 16px;
}

/* 상태 배지 색상 */
.badge {
  flex-shrink: 0;
  padding: 6px 12px;
  font-size: 15px;
  font-weight: 700;
  border-radius: 999px;
  white-space: nowrap;
}

.badge--접수 {
  color: #1d4ed8;
  background: #dbeafe;
}

.badge--처리중 {
  color: #b45309;
  background: #fef3c7;
}

.badge--완료 {
  color: #027a48;
  background: #d1fadf;
}

.empty {
  text-align: center;
  color: var(--muted);
  padding: 40px 0;
}
</style>
