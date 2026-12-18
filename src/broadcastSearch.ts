import Fuse from 'fuse.js';

export function flattenBroadcasts(broadcasts: any[]): SingleBroadcast[] {
    return broadcasts.flatMap((season) =>
        season.youTube.map((event: any, index: number) => ({
            id: season.id,
            label: season.label,
            round: (season.startRound ?? 1) + index,
            title: event.title,
            thumbText: event.thumbText,
            alternateTitle: event.alternateTitle,
            aliases: event.aliases,
            url: event.url,
        })),
    );
}

export function createBroadcastSearch(broadcasts: any[]) {
    const fuse = new Fuse(flattenBroadcasts(broadcasts), {
        keys: ['title', 'alternateTitle', 'aliases'],
        threshold: 0.2,
        minMatchCharLength: 1,
        shouldSort: false,
        // Lets 'rodriguez' match 'Rodríguez', 'nurburgring' match 'Nürburgring', etc.
        ignoreDiacritics: true,
        // Match words anywhere in a title, not just near the start.
        ignoreLocation: true,
    });
    // Newest season first. Fuse 7 returns every item for an empty query, so guard it.
    return (query: string) => (query.trim() ? fuse.search(query).reverse() : []);
}

export type BroadcastSearchResult = ReturnType<ReturnType<typeof createBroadcastSearch>>[number];
