// Ограждение блока кода: в строке после ``` обратных кавычек нет, иначе это код в строке.
const FENCE = /^\s*(`{3,}(?=[^`]*$)|~{3,})/;

// Служебный блок в начале статьи из старого редактора Dev.to.
const FRONT_MATTER = /^---\r?\n(?=(?:.*\r?\n)*?title:)[\s\S]*?\r?\n---(?:\r?\n|$)/;

// Адрес обязателен: строку вида «[Важно]: текст» считаем обычным текстом.
const LINK_DEFINITION = /^\s{0,3}\[([^\]^][^\]]*)\]:\s+<?(?:https?:\/\/|\/|#)/;

// Экранированный символ либо код в строке: одним проходом, чтобы они не разбирали друг друга.
const LITERAL = /\\([!-/:-@[-`{-~])|(`+)(.*?[^`])\2(?!`)/g;

// Подстановки на месте спрятанных фрагментов: символ из частной области Unicode в статьях не встречается.
const PLACEHOLDER = /\uE000(\d+)\uE000/g;

const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
// Одним проходом: «&amp;lt;» должно стать «&lt;», а не «<».
const ENTITY = /&(nbsp|amp|lt|gt|quot|#39);/g;

// Только известные теги: «Array<string>» в тексте — не разметка.
const HTML_TAG = /<\/?(?:a|b|i|u|s|p|br|hr|em|strong|center|div|span|sub|sup|small|big|mark|kbd|img|h[1-6]|ul|ol|li|table|thead|tbody|tr|td|th|details|summary|blockquote|figure|figcaption|iframe|video|source)(?:\s[^<>]*)?\/?>/gi;

// Строка таблицы: начинается и кончается вертикальной чертой.
const TABLE_ROW = /^\s*\|(.*)\|\s*$/;

// Убирает разметку из строки вне блока кода.
function cleanLine(line: string, linkLabels: Set<string>): string {
  const literals: string[] = [];
  const hide = (value: string) => `\uE000${literals.push(value) - 1}\uE000`;

  return (
    line
      .replace(LITERAL, (_match, escaped?: string, _ticks?: string, code?: string) =>
        hide(escaped ?? (code ?? '').replace(/^ (.*) $/, '$1')),
      )
      // Картинки раньше ссылок: у картинки-ссылки после этого остаётся пустая подпись.
      .replace(/!\[[^\]]*\](?:\((?:[^()]|\([^()]*\))*\)|\[[^\]]*\])/g, '')
      .replace(/\{%.*?%\}/g, '')
      .replace(/\[((?:[^[\]]|\[[^[\]]*\])*)\]\((?:[^()]|\([^()]*\))*\)/g, '$1')
      // Только объявленные метки: иначе пострадают записи вроде items[0][1].
      .replace(/\[([^\]]+)\]\[([^\]]*)\]/g, (match, label: string, reference: string) =>
        linkLabels.has((reference || label).toLowerCase()) ? label : match,
      )
      .replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/g, '$1')
      .replace(HTML_TAG, '')
      .replace(/^\s{0,3}(?:>\s?)+/, '')
      // Разделители и черта под шапкой таблицы.
      .replace(/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/, '')
      .replace(/^\s*\|?(?:\s*:?-+:?\s*\|)+(?:\s*:?-+:?)?\s*$/, '')
      .replace(TABLE_ROW, (_match, row: string) =>
        row.split('|').map((cell) => cell.trim()).filter(Boolean).join(' · '),
      )
      .replace(/^\s{0,3}#{1,6}(?:\s+|$)(.*?)(?:\s+#+)?\s*$/, '$1')
      .replace(/^(\s*)[-*+]\s+/, '$1• ')
      .replace(/\*\*(?=\S)(.*?\S)\*\*/g, '$1')
      .replace(/~~(?=\S)(.*?\S)~~/g, '$1')
      // Выделение не начинается и не кончается внутри слова: my_file_name и *.ts остаются.
      .replace(/(^|[^\wА-Яа-яЁё])__(?=\S)(.*?\S)__(?![\wА-Яа-яЁё])/g, '$1$2')
      .replace(/(^|[^\wА-Яа-яЁё*])\*([^\s*](?:[^*]*[^\s*])?)\*(?![\wА-Яа-яЁё*])/g, '$1$2')
      .replace(/(^|[^\wА-Яа-яЁё])_([^\s_](?:.*?[^\s_])?)_(?![\wА-Яа-яЁё])/g, '$1$2')
      .replace(ENTITY, (_match, name: string) => ENTITIES[name])
      .replace(PLACEHOLDER, (_match, index: string) => literals[Number(index)])
      .trimEnd()
  );
}

/**
 * Markdown статьи → простой читаемый текст. Это не полный разбор CommonMark:
 * убираем то, что мешает читать статьи Dev.to, а код оставляем дословно.
 */
export function markdownToPlainText(markdown: string): string {
  const lines = markdown.replace(FRONT_MATTER, '').split(/\r?\n/);
  const linkLabels = new Set(
    lines.flatMap((line) => LINK_DEFINITION.exec(line)?.[1].toLowerCase() ?? []),
  );

  const result: string[] = [];
  let fence: string | null = null;

  for (const line of lines) {
    const marker = FENCE.exec(line)?.[1];

    if (fence) {
      // Закрывает только ограждение того же вида, не короче открывающего и без подписи.
      if (marker?.startsWith(fence) && line.trim() === marker) {
        fence = null;
      } else {
        result.push(line);
      }
      continue;
    }

    if (marker) {
      fence = marker;
      continue;
    }

    if (LINK_DEFINITION.test(line)) {
      continue;
    }

    const cleaned = cleanLine(line, linkLabels);

    // Строку из одной разметки выбрасываем целиком; пустые строки подряд склеиваем,
    // чтобы на месте картинок и тегов не оставались дыры.
    if (cleaned === '' && (line.trim() !== '' || result.length === 0 || result[result.length - 1] === '')) {
      continue;
    }

    result.push(cleaned);
  }

  while (result[result.length - 1] === '') {
    result.pop();
  }

  return result.join('\n');
}
