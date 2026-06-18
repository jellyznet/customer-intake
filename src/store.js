import { reactive } from 'vue'

// ===== 백엔드(클라우드플레어 Workers) 연결 =====
// 로컬 개발용 주소입니다. 배포 후에는 이 값만 workers.dev 주소로 바꾸면 됩니다.
const API_BASE = 'http://localhost:8787'

// 모든 화면이 공유하는 접수 목록 (서버에서 불러와 채웁니다)
export const requests = reactive([])

// 서버(DB)에서 접수 목록을 불러와 requests에 채웁니다.
export async function loadRequests() {
  const res = await fetch(`${API_BASE}/api/requests`)
  if (!res.ok) throw new Error('목록을 불러오지 못했습니다.')
  const data = await res.json()
  // 기존 내용을 비우고 새 데이터로 교체 (reactive 배열 그대로 유지)
  requests.splice(0, requests.length, ...data)
}

// 새 접수를 서버에 저장하고, 발급된 접수번호를 돌려줍니다.
export async function addRequest(data) {
  const res = await fetch(`${API_BASE}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('접수 저장에 실패했습니다.')
  const saved = await res.json() // { number, status, createdAt }
  // 방금 저장한 항목을 목록 맨 앞에 바로 반영 (화면 즉시 갱신)
  requests.unshift({ ...data, ...saved })
  return saved.number
}

// ===== 로그인 상태 =====
export const auth = reactive({
  user: null, // 로그인 전이면 null, 로그인하면 { name }
})

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || '로그인에 실패했습니다.')
  }
  const data = await res.json() // { token, user }
  auth.user = data.user
}

export function logout() {
  auth.user = null
}
