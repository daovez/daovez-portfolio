export const blogCategories = [
  { label: 'IA', color: '#4260E6' },
  { label: 'Automatización', color: '#42966a' },
  { label: 'Programación', color: '#8273cb' },
  { label: 'Desarrollo web', color: '#479fac' },
  { label: 'DevOps', color: '#bc864c' },
  { label: 'Ciberseguridad', color: '#bc6262' },
  { label: 'Datos', color: '#a16da8' },
  { label: 'Tecnología', color: '#888888' },
];

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function resolveCategory(value: string) {
  const key = normalize(value);
  return blogCategories.find(category => normalize(category.label) === key)
    ?? blogCategories[key === 'inteligencia artificial' ? 0 : 7];
}

// Filter the complete chronological archive before selecting a visible batch.
export function selectArchiveItems<T extends { category: string }>(items: T[], category: string, limit: number) {
  const matching = category === '*' ? items : items.filter(item => item.category === category);
  return { matching, visible: matching.slice(0, limit), hasMore: matching.length > limit };
}
