export const commonColumns = [
  {
    key: 'command',
    label: 'Команда',
    mono: true
  },
  {
    key: 'meaning',
    label: 'Что делает'
  },
  {
    key: 'example',
    label: 'Когда использовать'
  }
]

export function paragraph(title, text, accent = 'Теория') {
  return {
    type: 'paragraph',
    accent,
    title,
    text
  }
}

export function list(title, items) {
  return {
    type: 'list',
    title,
    items
  }
}

export function terminal(command, result, note = 'Пример') {
  return {
    type: 'terminal',
    title: 'student@devops:~',
    entry: {
      note,
      command,
      result
    }
  }
}

export function code(title, code) {
  return {
    type: 'code',
    title,
    code
  }
}

export function callout(title, text, tone = 'info') {
  return {
    type: 'callout',
    title,
    text,
    tone
  }
}

export function practiceGuide(title, items) {
  return {
    type: 'practiceGuide',
    title,
    items
  }
}

export function table(title, rows) {
  return {
    type: 'table',
    title,
    columns: commonColumns,
    rows
  }
}

export function dataTable(title, columns, rows) {
  return {
    type: 'table',
    title,
    columns,
    rows
  }
}
