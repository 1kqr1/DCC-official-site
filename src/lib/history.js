// トップの「DCCのあゆみ」（history）。日付は "2026"・"2026-07"・"2026-07-31" のどれでもよい。
// 役員がポータルで行を追加する順番はばらばらなので、表示の前にここで新しい順に並べ、年ごとにまとめる。

const DATE = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/;

/** 日付文字列を [年, 月, 日] に分ける。月・日がなければ 0。形が違えば null。 */
export function parseHistoryDate(value) {
    const match = DATE.exec(String(value ?? '').trim());
    if (!match) return null;
    const [, y, m = '0', d = '0'] = match;
    return [Number(y), Number(m), Number(d)];
}

/** 表示用: 2026.07.31 / 2026.07 / 2026 */
export function formatHistoryDate(value) {
    const parts = parseHistoryDate(value);
    if (!parts) return String(value ?? '');
    const [y, m, d] = parts;
    return [String(y), m && String(m).padStart(2, '0'), m && d && String(d).padStart(2, '0')].filter(Boolean).join('.');
}

const sortKey = (item) => {
    const parts = parseHistoryDate(item.date);
    // 日付の形が違う行は一番下に回す
    return parts ? parts[0] * 10000 + parts[1] * 100 + parts[2] : -1;
};

/** タイトルのある行だけを新しい順に並べ、年ごとの [{ year, items }] にする。 */
export function groupHistory(items) {
    const rows = (Array.isArray(items) ? items : [])
        .filter((item) => item && String(item.title || '').trim())
        .map((item, index) => ({ item, index, key: sortKey(item) }))
        .sort((a, b) => b.key - a.key || a.index - b.index)
        .map(({ item }) => item);

    const groups = [];
    for (const item of rows) {
        const year = parseHistoryDate(item.date)?.[0];
        const label = year ? String(year) : 'その他';
        const last = groups[groups.length - 1];
        if (last?.year === label) last.items.push(item);
        else groups.push({ year: label, items: [item] });
    }
    return groups;
}
