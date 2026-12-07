const practice = document.querySelector('.practice[data-week]');
if (practice) {
  const status = practice.querySelector('[role="status"]');
  const message = 'Черновики хранятся в этом браузере.';
  const unavailable = 'Браузер заблокировал сохранение. Скопируйте текст перед закрытием страницы.';

  for (const field of practice.querySelectorAll('textarea[name]')) {
    const key = 'prose-course:practice:' + practice.dataset.week + ':' + field.name;
    try {
      field.value = localStorage.getItem(key) ?? '';
    } catch {
      status.textContent = unavailable;
    }

    field.addEventListener('input', () => {
      try {
        if (field.value) localStorage.setItem(key, field.value);
        else localStorage.removeItem(key);
        status.textContent = message;
      } catch {
        status.textContent = unavailable;
      }
    });
  }
}
