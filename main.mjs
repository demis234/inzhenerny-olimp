import {tracks, memberSlots, validateApplication} from './shared.mjs?schools=20261211-deadline15';

function setupSnowfall() {
  const layer = document.querySelector('#snowfall');
  const toggle = document.querySelector('#snow-toggle');
  const state = toggle.querySelector('.snow-state');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'olimp-snowfall';
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Storage is optional. */ }
  for (let index = 0; index < 24; index++) {
    const flake = document.createElement('i');
    const size = 1.5 + Math.random() * 2;
    const duration = 10 + Math.random() * 10;
    flake.style.left = ((index + Math.random()) / 24 * 100) + '%';
    flake.style.width = flake.style.height = size + 'px';
    flake.style.opacity = 0.3 + Math.random() * 0.45;
    flake.style.setProperty('--duration', duration + 's');
    flake.style.setProperty('--delay', (-Math.random() * duration) + 's');
    flake.style.setProperty('--drift', (Math.random() * 54 - 22) + 'px');
    layer.append(flake);
  }
  function refresh() {
    const enabled = preference === 'on' || (preference !== 'off' && !motion.matches);
    document.documentElement.classList.toggle('snow-on', enabled);
    layer.hidden = !enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    state.textContent = enabled ? 'вкл' : 'выкл';
  }
  toggle.addEventListener('click', () => {
    preference = layer.hidden ? 'on' : 'off';
    try { localStorage.setItem(key, preference); } catch { /* Keep the choice for this page. */ }
    refresh();
  });
  motion.addEventListener('change', refresh);
  refresh();
  toggle.hidden = false;
}

setupSnowfall();

const googleRegistrationUrl = 'https://script.google.com/macros/s/AKfycbykTuRJupa_hr83mKVJ_q6J2c3Uyb3NJ6_gZXKfZ5FHqO3IeWa6OFIXfAVYcKdzu-hzIQ/exec';

function sendGoogleApplication(payload) {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.name = 'olimp-submit-' + crypto.randomUUID();
    frame.hidden = true;
    const transport = document.createElement('form');
    transport.method = 'POST';
    transport.action = googleRegistrationUrl;
    transport.target = frame.name;
    transport.hidden = true;
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'payload';
    input.value = JSON.stringify(payload);
    transport.append(input);
    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      transport.remove();
      frame.remove();
    }
    function receive(event) {
      let origin;
      try { origin = new URL(event.origin); } catch { return; }
      if (origin.protocol !== 'https:' ||
          !(origin.hostname === 'script.google.com' ||
            origin.hostname === 'script.googleusercontent.com' ||
            origin.hostname.endsWith('.script.googleusercontent.com') || /^[a-z0-9-]+-script\.googleusercontent\.com$/i.test(origin.hostname))) return;
      const result = event.data;
      if (result?.type !== 'olimp-registration') return;
      if (result.requestId && result.requestId !== payload.requestId) return;
      cleanup();
      resolve(result);
    }
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Не получено подтверждение. Повторите отправку с теми же данными.'));
    }, 45000);
    window.addEventListener('message', receive);
    document.body.append(frame, transport);
    transport.submit();
  });
}

const form = document.querySelector('#application');
const status = document.querySelector('#status');
const demoPanel = document.querySelector('#demo-panel');
const demoNote = document.querySelector('#demo-note');
const choices = [...form.querySelectorAll('[name="track"]')];
const participantContainer = document.querySelector('#participants');
const message = document.querySelector('#form-message');
const submit = document.querySelector('#submit');
const done = document.querySelector('#done');
let demo = true;
let requestId;

function apiUrl(path) {
  if (!form.dataset.apiOrigin) return path;
  const origin = new URL(form.dataset.apiOrigin);
  if (origin.protocol !== 'https:' || origin.href !== `${origin.origin}/`) throw new Error('Укажите HTTPS-адрес сервера регистрации.');
  return new URL(path, origin).href;
}

function showMessage(value = '') {
  message.textContent = value;
  message.hidden = !value;
}

function createTrack(track) {
  const group = document.createElement('fieldset');
  group.className = 'participant-set';
  group.dataset.track = track;
  group.hidden = true;
  group.disabled = true;
  const legend = document.createElement('legend');
  legend.textContent = tracks[track];
  group.append(legend);
  for (const index of memberSlots[track]) {
    const key = `${track}-${index}`;
    const row = document.createElement('div');
    row.className = 'participant-row';
    row.innerHTML = `<div class="field"><label for="${key}-name">ФИО участника ${index}</label><input id="${key}-name" name="${key}-name" maxlength="100" required></div>
      <div class="field"><label for="${key}-grade">Класс ${index}</label><select id="${key}-grade" name="${key}-grade" required><option value="">Выберите</option><option>8</option><option>9</option><option>10</option><option>11</option></select></div>
      <div class="field"><label for="${key}-group">Литера класса ${index} (при наличии)</label><input id="${key}-group" name="${key}-group" maxlength="5" placeholder="Например, Б"></div>`;
    group.append(row);
  }
  participantContainer.append(group);
  return group;
}

const groups = Object.fromEntries(Object.keys(tracks).map(track => [track, createTrack(track)]));

function updateGroups() {
  const otherSchool = form.elements.school.value === '__other__';
  document.querySelector('#school-other-field').hidden = !otherSchool;
  form.elements['school-other'].disabled = !otherSchool;
  form.elements['school-other'].required = otherSchool;
  for (const choice of choices) {
    const group = groups[choice.value];
    group.hidden = !choice.checked;
    group.disabled = !choice.checked;
  }
}

function fillDemo() {
  form.reset();
  form.elements.school.value = 'МАОУ «Школа № 85»';
  form.elements.teacher.value = 'Примерова Анна';
  form.elements.email.value = 'teacher@example.test';
  const demoNames = [['Орбитин Алексей', 'Вымыслова Ирина'], ['Макетов Павел']];
  for (const [position, choice] of choices.entries()) {
    choice.checked = true;
    for (const [index, name] of demoNames[position].entries()) {
      form.elements[`${choice.value}-${index + 1}-name`].value = name;
      form.elements[`${choice.value}-${index + 1}-grade`].value = 8 + index + position;
      form.elements[`${choice.value}-${index + 1}-group`].value = 'А';
    }
  }
  updateGroups();
}

function showDemo() {
  demoPanel.hidden = true;
  done.hidden = true;
  form.hidden = false;
  demoNote.hidden = false;
  submit.textContent = 'Проверить демозаявку';
  fillDemo();
  form.elements.school.focus();
}

function readForm() {
  const data = new FormData(form);
  return {
    school: data.get('school') === '__other__' ? data.get('school-other') : data.get('school'),
    teacher: data.get('teacher'),
    email: data.get('email'),
    attested: data.get('attested') === 'on',
    entries: data.getAll('track').map(track => ({
      track,
      members: memberSlots[track].map(index => ({
        name: data.get(`${track}-${index}-name`),
        grade: data.get(`${track}-${index}-grade`),
        group: data.get(`${track}-${index}-group`),
      })),
    })),
  };
}

function showResult(title, detail) {
  document.querySelector('#result-title').textContent = title;
  document.querySelector('#result-text').textContent = detail;
  document.querySelector('#reset-demo').hidden = !demo;
  form.hidden = true;
  done.hidden = false;
  done.focus({preventScroll: true});
  done.scrollIntoView({block: 'center', behavior: 'smooth'});
}

async function submitApplication(event) {
  event.preventDefault();
  showMessage();
  if (!registrationIsOpen()) {
    refreshRegistration();
    return showMessage('Приём заявок проводится с 7 по 15 декабря 2026 года включительно.');
  }
  const {value, error} = validateApplication(readForm());
  if (error) return showMessage(error);
  if (demo) return showResult('Демозаявка заполнена', 'Форма прошла проверку. При открытой регистрации здесь появится номер заявки.');
  submit.disabled = true;
  submit.textContent = 'Отправляем заявку…';
  requestId ??= crypto.randomUUID();
  try {
    const result = await sendGoogleApplication({requestId, ...value});
    if (!result.ok) return showMessage(result.error || 'Не удалось отправить заявку.');
    showResult('Заявка успешно зарегистрирована', `Ваша заявка на участие в городском IT-фестивале «Инженерный олимп» получена.

Номер заявки — ${result.id}. Сохраните его для обращения в оргкомитет.

После проверки состава команды решение о допуске будет направлено на указанную электронную почту педагога не позднее 16 декабря.`);
    requestId = undefined;
    form.reset();
    updateGroups();
  } catch {
    showMessage('Подтверждение от Google не получено. Заявка могла сохраниться. Уточните её получение в оргкомитете перед новой отправкой.');
  } finally {
    submit.disabled = false;
    submit.textContent = 'Отправить заявку';
  }
}

const registrationTestMode = false;
const registrationStart = Date.parse('2026-12-07T00:00:00+03:00');
const registrationEnd = Date.parse('2026-12-16T00:00:00+03:00');

function registrationIsOpen(now = Date.now()) {
  return now < registrationEnd && (registrationTestMode || now >= registrationStart);
}

function refreshRegistration() {
  const now = Date.now();
  const open = registrationIsOpen(now);
  status.textContent = registrationTestMode && now < registrationStart
    ? 'Тестовый приём заявок открыт'
    : now < registrationStart ? 'Регистрация откроется 7 декабря'
    : open ? 'Приём заявок открыт до 15 декабря включительно'
    : 'Приём заявок завершён';
  form.hidden = !open || !done.hidden;
}

function formatMoscow(value, includeTime = false) {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'long', ...(includeTime ? {timeStyle: 'short'} : {}), timeZone: 'Europe/Moscow',
  }).format(new Date(value));
}

async function initialize() {
  demo = false;
  refreshRegistration();
  setInterval(refreshRegistration, 60000);
  document.addEventListener('visibilitychange', refreshRegistration);
  demoPanel.hidden = true;
  demoNote.hidden = true;
  form.hidden = !registrationIsOpen();
  submit.textContent = 'Отправить заявку';
  choices.forEach(choice => { choice.checked = true; });
  updateGroups();
}

form.addEventListener('change', updateGroups);
form.addEventListener('input', () => { showMessage(); });
form.addEventListener('submit', submitApplication);
document.querySelector('#show-demo').addEventListener('click', showDemo);
document.querySelector('#reset-demo').addEventListener('click', showDemo);
initialize();
