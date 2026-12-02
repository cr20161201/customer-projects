'use strict';

const form = document.querySelector('#signin');
const notice = document.querySelector('#signin-error');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = form.querySelector('button');
  submit.disabled = true;
  notice.hidden = true;
  try {
    const response = await fetch('/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (response.ok) {
      location.replace('/#samples');
      return;
    }
    notice.textContent = '登录失败，请检查邮箱和密码。';
  } catch {
    notice.textContent = '暂时无法连接工作台，请重试。';
  } finally {
    if (notice.textContent) notice.hidden = false;
    submit.disabled = false;
  }
});
