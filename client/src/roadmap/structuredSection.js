function hasCommandColumn(block) {
  return block.type === 'table'
    && block.columns?.some((column) => column.key === 'command')
    && block.rows?.some((row) => row.command)
}

function isQuestionBlock(block) {
  return block.type === 'list' && /вопрос/i.test(block.title || '')
}

function isPracticeBlock(block) {
  return block.type === 'practiceGuide'
}

function makeNode(sectionId, suffix, title, summary, blocks) {
  return {
    id: `${sectionId}-${suffix}`,
    title,
    summary,
    blocks
  }
}

export function createStructuredSection({
  id,
  title,
  icon,
  shortDescription,
  description,
  source
}) {
  const sourceBlocks = source.blocks || []
  const commandBlocks = sourceBlocks.filter(hasCommandColumn)
  const practiceBlocks = sourceBlocks.filter(isPracticeBlock)
  const questionBlocks = sourceBlocks.filter(isQuestionBlock)
  const theoryBlocks = sourceBlocks.filter((block) => (
    !hasCommandColumn(block)
      && !isPracticeBlock(block)
      && !isQuestionBlock(block)
  ))

  const nodes = [
    makeNode(
      id,
      'theory',
      'Теория',
      source.summary,
      theoryBlocks
    ),
    makeNode(
      id,
      'commands',
      'Команды',
      `Команды, проверки и демонстрации по теме ${title}.`,
      commandBlocks
    ),
    makeNode(
      id,
      'practice',
      'Практика',
      `Пошаговые сценарии по теме ${title}.`,
      practiceBlocks
    ),
    makeNode(
      id,
      'interviews',
      'Вопросы',
      `Вопросы для самопроверки и собеседования по теме ${title}.`,
      questionBlocks
    )
  ].filter((node) => node.blocks.length > 0)

  return {
    id,
    title,
    icon,
    shortDescription,
    description,
    spentSeconds: 0,
    nodes
  }
}
