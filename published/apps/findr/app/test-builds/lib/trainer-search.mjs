// Index the trainer's own identifiers, not prose that might name excluded variants.
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Explicit order codes may disagree even when a family name matches. Check them
// separately; a generic family lookup and other trainers keep their old rules.
const orderCodePattern = code => new RegExp('\\b' + normalize(code).split(' ').join('\\s*') + '\\b', 'g');

export function trainerSearchIndex(trainer) {
  const labels = [trainer.title, trainer.category, trainer.id, ...(trainer.searchAliases ?? [])];
  return {variant: trainer.searchVariant, words: normalize(labels.join(' ')), compact: labels.map(label => normalize(label).replaceAll(' ', ''))};
}

export function matchesTrainer(index, query) {
  const normalized = normalize(query);
  if (!normalized) return true;
  if (index.variant) {
    const code = orderCodePattern(index.variant.code);
    const own = code.test(normalized);
    const otherWords = normalized.replace(orderCodePattern(index.variant.code), ' ');
    if (index.variant.excludes.some(id => orderCodePattern(id).test(otherWords))) return false;
    if (own) return true;
  }
  const terms = normalized.split(' ');
  return terms.every(term => index.words.includes(term)) ||
    index.compact.some(label => label.includes(terms.join('')));
}
