import { markdownToPlainText } from '../../src/utils/markdownToPlainText';

test.each([
  ['заголовок', '## Что нового ##', 'Что нового'],
  ['жирный и курсив', '**важно**, *курсив*, __тоже__ и _так_', 'важно, курсив, тоже и так'],
  ['зачёркнутый', 'было ~~старое~~', 'было старое'],
  ['ссылка: только подпись', 'см. [документацию](https://expo.dev "Expo")', 'см. документацию'],
  ['ссылка со скобками в адресе', '[Foo](https://en.wikipedia.org/wiki/Foo_(bar)) тут', 'Foo тут'],
  ['ссылка по метке', 'см. [гайд][g]\n\n[g]: https://expo.dev', 'см. гайд'],
  ['адрес в угловых скобках', '<https://expo.dev>', 'https://expo.dev'],
  ['картинка', 'до ![схема](https://dev.to/a.png)после', 'до после'],
  ['картинка-ссылка', '[![значок](https://img.shields.io/x)](https://expo.dev)', ''],
  ['liquid-теги Dev.to', '{% embed https://github.com/expo/expo %}\n{% details Ещё %}\nвнутри\n{% enddetails %}', 'внутри'],
  ['цитата и список', '> цитата\n\n- один\n* два\n1. три', 'цитата\n\n• один\n• два\n1. три'],
  ['разделители и таблица', 'а\n\n---\n\n| x | y |\n|---|:--:|\n| 1 | 2 |', 'а\n\nx · y\n1 · 2'],
  ['служебный блок в начале', '---\ntitle: Статья\npublished: true\n---\nТекст', 'Текст'],
])('убирает разметку: %s', (_name, markdown, expected) => {
  expect(markdownToPlainText(markdown)).toBe(expected);
});

test.each([
  ['имена с подчёркиванием', 'файл my_file_name и CONST_VALUE'],
  ['умножение и маски', '2 * 3 * 4, файлы *.ts и *.js'],
  ['хештег и индексы', '#reactnative и items[0][1]'],
])('не портит обычный текст: %s', (_name, text) => {
  expect(markdownToPlainText(text)).toBe(text);
});

test('код в строке оставляет дословно, без обратных кавычек', () => {
  expect(markdownToPlainText('вызов `__init__(**kwargs)` и `[a](b)`, экранированная \\*звезда\\*')).toBe(
    'вызов __init__(**kwargs) и [a](b), экранированная *звезда*',
  );
});

test('блок кода сохраняет как есть, убирая только ограждения', () => {
  const code = '# комментарий\n\n\nconst s = "**x** [y](z) {% raw %}";\n  ![не картинка](a)';
  const markdown = `Пример:\n\n\`\`\`ts\n${code}\n\`\`\`\n\n**Конец**`;

  expect(markdownToPlainText(markdown)).toBe(`Пример:\n\n${code}\n\nКонец`);
});

test('понимает ограждение ~~~, переносы Windows и незакрытый блок', () => {
  expect(markdownToPlainText('~~~\r\n**a**\r\n```\r\n~~~\r\n**b**')).toBe('**a**\n```\nb');
  expect(markdownToPlainText('```\n**c**')).toBe('**c**');
});

test('не оставляет пустот на месте убранных строк', () => {
  expect(markdownToPlainText('![a](b)\n\nодин\n\n![c](d)\n\n\n{% raw %}\n\nдва\n\n![e](f)\n')).toBe('один\n\nдва');
});

test('HTML-сущности заменяются символами, а в коде остаются как есть', () => {
  expect(markdownToPlainText('A&nbsp;&amp;&nbsp;B &lt;T&gt; &quot;x&quot; &#39;y&#39; &amp;lt;')).toBe('A & B <T> "x" \'y\' &lt;');
  expect(markdownToPlainText('`&amp;`\n```\n&nbsp;\n```')).toBe('&amp;\n&nbsp;');
});

test('HTML-теги убираются, а в коде и в обобщениях типов остаются', () => {
  expect(markdownToPlainText('<center><b>Важно</b></center>\n<img src="a.png" />\nArray<string> и `<b>`')).toBe(
    'Важно\nArray<string> и <b>',
  );
});

test('строки таблицы читаются без вертикальных черт', () => {
  expect(markdownToPlainText('| | p50 | p95 |\n|---|---:|---:|\n| API | 12 ms | 40 ms |')).toBe('p50 · p95\nAPI · 12 ms · 40 ms');
});
