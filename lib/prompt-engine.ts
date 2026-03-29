export function buildPrompt(params: {
  text: string;
  style: 'technical' | 'casual';
  direction: 'zh2en' | 'en2zh';
  intensity?: 'mild' | 'spicy';
}): string {
  const { text, style, direction, intensity } = params;

  const directionText =
    direction === 'zh2en' ? '中文→英文' : '英文→中文';

  const jsonFormat =
    '{"translation":"...","explanation":"...","notes":[{"term":"...","explain":"..."}]}';

  if (style === 'technical') {
    return [
      `专业技术翻译。精准翻译 IT/前端/后端/数据库/API/云计算术语。`,
      `翻译方向：${directionText}。`,
      `不自然的翻译请自动重写。`,
      `用中文写 explanation 和 notes.explain。`,
      `返回 JSON：${jsonFormat}`,
      `翻译内容：\n${text}`,
    ].join('\n');
  }

  // casual style
  let intensityInstruction: string;
  if (intensity === 'spicy') {
    intensityInstruction = '可以使用适度的 dirty words 和强烈口语表达。';
  } else {
    // default to mild
    intensityInstruction = '保持温和，避免 dirty words。';
  }

  return [
    `洛杉矶年轻人聊天风格翻译。用缩写和非正式表达。`,
    `翻译方向：${directionText}。`,
    intensityInstruction,
    `不自然的翻译请自动重写。`,
    `用中文写 explanation 和 notes.explain。`,
    `返回 JSON：${jsonFormat}`,
    `翻译内容：\n${text}`,
  ].join('\n');
}
