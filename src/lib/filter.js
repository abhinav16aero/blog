// Archive filtering logic (category pills + search box), kept free of DOM code so it can be unit-tested.

/**
 * @typedef {{ category: string, search: string, year: string }} FilterRow
 * @typedef {{ category: string, query: string }} FilterState  category is 'all' or a category slug
 */

/**
 * Decide which archive rows are visible.
 * @param {FilterRow[]} rows
 * @param {FilterState} state
 * @returns {{ visible: boolean[], yearCounts: Record<string, number>, total: number, active: boolean }}
 */
export function applyFilter(rows, state) {
  const words = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const active = state.category !== 'all' || words.length > 0;

  /** @type {Record<string, number>} */
  const yearCounts = {};
  let total = 0;
  const visible = rows.map((row) => {
    const shown =
      (state.category === 'all' || row.category === state.category) &&
      words.every((word) => row.search.includes(word));
    yearCounts[row.year] = (yearCounts[row.year] ?? 0) + (shown ? 1 : 0);
    if (shown) total += 1;
    return shown;
  });

  return { visible, yearCounts, total, active };
}

/**
 * "1 essay" / "12 essays".
 * @param {number} n
 * @param {string} singular
 * @param {string} plural
 * @returns {string}
 */
export function countLabel(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural}`;
}
