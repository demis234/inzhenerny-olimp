export const schools = [
  "Классический лицей № 1",
  "Школа № 1",
  "Лицей № 2",
  "Школа № 3",
  "Школа № 4",
  "Школа № 5",
  "МБОУ «Школа № 6»",
  "МБОУ «Школа № 7»",
  "Школа № 8",
  "Юридическая гимназия № 9",
  "МАОУ «Школа № 10»",
  "МАОУ «Лицей № 11»",
  "Гимназия № 12",
  "Лицей № 13",
  "Гимназия № 14",
  "Лицей экономический № 14",
  "Школа № 15",
  "Школа № 16",
  "Школа № 17",
  "Школа № 18",
  "Гимназия № 19",
  "Лицей № 20",
  "Школа № 21",
  "Школа № 22",
  "Школа № 23",
  "Школа № 24",
  "Гимназия № 25",
  "Школа № 26",
  "МАОУ «Лицей № 27»",
  "Школа № 30",
  "Школа № 31",
  "Школа № 32",
  "Лицей № 33",
  "Гимназия № 34",
  "Гимназия № 35",
  "Гимназия № 36",
  "Школа № 37",
  "Школа № 39",
  "Школа № 40",
  "Школа № 43",
  "Школа № 44",
  "Гимназия № 45",
  "Гимназия № 46",
  "Школа № 47",
  "Школа № 49",
  "Лицей № 50",
  "Лицей № 51",
  "Гимназия № 52",
  "Школа № 53",
  "Школа № 54",
  "Школа № 55",
  "МБОУ «Лицей № 56»",
  "Лицей № 57",
  "Лицей № 58",
  "Школа № 60",
  "Школа № 61",
  "Донская реальная гимназия № 62",
  "Школа № 64",
  "Школа № 65",
  "Школа № 66",
  "Школа № 67",
  "Школа № 68",
  "Лицей многопрофильный № 69",
  "МАОУ «Школа № 70»",
  "Лицей экономический № 71",
  "Школа № 72",
  "Школа № 73",
  "Школа № 75",
  "Гимназия № 76",
  "Школа № 77",
  "Школа № 78",
  "Школа № 79",
  "Школа № 80",
  "МБОУ «Школа № 81»",
  "Школа № 82",
  "Школа № 83",
  "Школа № 84",
  "МАОУ «Школа № 85»",
  "Школа № 86",
  "Школа № 87",
  "Школа № 88",
  "Школа № 90",
  "Школа № 91",
  "МБОУ «Школа № 92»",
  "Школа № 93",
  "Школа № 94",
  "Гимназия № 95",
  "Школа № 96",
  "Школа № 97",
  "Школа № 98",
  "Школа № 99",
  "МБОУ «Школа № 100»",
  "Школа № 101",
  "Лицей № 102",
  "Лицей № 103",
  "Школа № 104",
  "Школа № 105",
  "МБОУ «Школа № 106»",
  "МБОУ «Школа № 107»",
  "Школа № 109",
  "Школа № 110",
  "Школа № 111",
  "Школа № 112",
  "Школа № 113",
  "Школа № 114",
  "МАОУ «Школа № 115»",
  "Школа № 116",
  "Гимназия № 117",
  "МБОУ «Гимназия № 118»",
  "Многопрофильный лицей"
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
  if (!school || school === '__other__') return {error: 'Выберите школу или введите её наименование.'};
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
