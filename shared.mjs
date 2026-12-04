export const schools = [
  "МБОУ «Лицей № 56»",
  "МБОУ «Школа № 6»",
  "МБОУ «Школа № 100»",
  "МБОУ «Школа № 107»",
  "МБОУ «Гимназия № 118»",
  "МАОУ «Школа № 70»",
  "МАОУ «Лицей № 27»",
  "МАОУ «Школа № 10»",
  "МАОУ «Школа № 85»",
  "МБОУ «Школа № 7»",
  "МБОУ «Школа № 106»",
  "МАОУ «Лицей № 11»",
  "МБОУ «Школа № 81»",
  "МБОУ «Школа № 92»",
  "МАОУ «Школа № 115»"
];

export const tracks = {
  football: 'Робофутбол на Arduino',
  quest: 'Поединки DJI',
};

export const memberSlots = {football: [1, 2], quest: [1]};

const clean = value => typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
const word = /^(?:\p{L}[\p{L}\p{M}]*)(?:[-’']\p{L}[\p{L}\p{M}]*)*$/u;

export function nameKey(value) {
  return clean(value).toLocaleLowerCase('ru').replaceAll('ё', 'е').replace(/[‐‑–]/gu, '-').replaceAll('’', "'");
}

export function isName(value) {
  const parts = value.split(' ');
  return value.length <= 100 && parts.length >= 2 && parts.length <= 6 && parts.every(part => word.test(part));
}

export function validateApplication(raw) {
  const school = clean(raw?.school);
  const teacher = clean(raw?.teacher);
  const email = clean(raw?.email).toLowerCase();
  if (!schools.includes(school)) return {error: 'Выберите школу из списка ИТ-классов.'};
  if (school.length < 3 || school.length > 120 || /[\p{C}]/u.test(school)) return {error: 'Укажите наименование школы.'};
  if (!isName(teacher)) return {error: 'Укажите фамилию и имя педагога. Отчество укажите при наличии.'};
  if (email.length > 160 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u.test(email)) return {error: 'Укажите рабочую электронную почту педагога.'};
  if (!Array.isArray(raw?.entries) || raw.entries.length !== 2) return {error: 'Укажите трёх участников: двоих на робофутбол и одного на поединки.'};
  const selected = new Set();
  const names = new Set();
  const entries = [];
  for (const entry of raw.entries) {
    const track = entry?.track;
    if (!Object.hasOwn(tracks, track) || selected.has(track)) return {error: 'В заявке должны быть робофутбол и поединки.'};
    if (!Array.isArray(entry.members) || entry.members.length !== memberSlots[track].length) return {error: 'На робофутбол заявляются двое, на поединки — один участник.'};
    const members = [];
    for (const member of entry.members) {
      const name = clean(member?.name);
      const grade = Number(member?.grade);
      const group = clean(member?.group).toUpperCase();
      if (!isName(name)) return {error: 'Для каждого участника укажите фамилию и имя. Отчество укажите при наличии.'};
      if (![8, 9, 10, 11].includes(grade)) return {error: 'К участию допускаются обучающиеся 8–11 классов.'};
      if (!/^[\p{L}\p{N}-]{0,5}$/u.test(group)) return {error: 'В литере класса используйте до пяти букв, цифр или дефисов.'};
      const key = nameKey(name);
      if (names.has(key)) return {error: 'В составе повторяется ФИО. Если это разные участники с одинаковым ФИО, обратитесь в оргкомитет.'};
      names.add(key);
      members.push({name, grade, group});
    }
    selected.add(track);
    entries.push({track, members});
  }
  if (raw.attested !== true) return {error: 'Подтвердите состав и условия подачи заявки.'};
  return {value: {school, teacher, email, entries, attested: true}};
}
