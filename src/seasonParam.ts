// Keeps the Broadcasts season in the page's query string (?season=24S2), so a
// refresh keeps it and a link can share it. The current season is the
// default and is left out, so the default still moves on each quarter.

const PARAM = 'season';

/** The season the URL asks for, or the current one if it names none we have. */
export function seasonFromSearch(search: string, seasonIds: string[], currentId: string): string {
    const wanted = new URLSearchParams(search).get(PARAM)?.toUpperCase();
    return seasonIds.find((id) => id.toUpperCase() === wanted) ?? currentId;
}

/**
 * The query string with the season set, or removed for the current season.
 * Other parameters are kept exactly as written.
 */
export function searchWithSeason(search: string, seasonId: string, currentId: string): string {
    const others = search
        .replace(/^\?/, '')
        .split('&')
        .filter((part) => part !== '' && part.split('=')[0] !== PARAM);
    if (seasonId !== currentId) others.push(`${PARAM}=${encodeURIComponent(seasonId)}`);
    return others.length > 0 ? `?${others.join('&')}` : '';
}
