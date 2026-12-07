if (window.location.protocol === 'file:') {
  window.location.replace('https://mybackend-umym.onrender.com/login-ui/');
}

const loginUrl = '/login';
const form = document.querySelector('#login-form');
const status = document.querySelector('#status');
const submit = form.querySelector('button');

function report(message, state = '') {
  status.textContent = message;
  status.dataset.state = state;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;

  const fields = new FormData(form);
  submit.disabled = true;
  report('서버에 연결하는 중입니다…');

  try {
    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userid: fields.get('userid'),
        password: fields.get('password'),
      }),
      signal: AbortSignal.timeout(90000),
    });

    const result = await response.json().catch(() => null);
    if (response.ok && typeof result?.message === 'string') {
      form.reset();
      report(result.message, 'success');
    } else if (response.status === 401) {
      const detail = typeof result?.detail === 'string' ? result.detail : '아이디와 비밀번호를 확인해 주세요.';
      report(detail, 'error');
    } else if (response.status === 404 || response.status === 405) {
      report('서버에서 로그인 경로를 사용할 수 없습니다.', 'error');
    } else {
      report('서버가 로그인 요청을 처리하지 못했습니다.', 'error');
    }
  } catch (error) {
    report(error.name === 'TimeoutError'
      ? '서버 응답 시간이 초과되었습니다. 다시 시도해 주세요.'
      : '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.', 'error');
  } finally {
    submit.disabled = false;
  }
});
