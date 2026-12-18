import { createBroadcastSearch, flattenBroadcasts } from './broadcastSearch';
import realBroadcasts from './data/broadcasts';

const SEBRING = { title: 'Sebring' };
const VIR = { title: 'VIR', alternateTitle: 'Virginia International Raceway' };
const MIAMI = { title: 'Miami International Autodrome - Grand Prix', aliases: ['MIA'] };
const NURB_24H = { title: 'Nürburgring Combined - 24H' };
const ALGARVE = {
    title: 'Algarve International Circuit - Grand Prix',
    alternateTitle: 'Portimão Circuit - Grand Prix',
};
const RODRIGUEZ = { title: 'Autódromo Hermanos Rodríguez - National Historic' };
const NAVARRA = { title: 'Circuito de Navarra' };
const THE_BEND = {
    title: 'The Bend',
    alternateTitle: 'Shell V-Power Motorsport Park at The Bend - GT Circuit',
};

const fixture = [
    {
        id: '17S2',
        label: '2017 Season 2',
        startRound: 7,
        youTube: [
            { ...SEBRING, url: 'https://youtu.be/a' },
            { ...VIR, url: 'https://youtu.be/b' },
        ],
    },
    {
        id: '26S1',
        label: '2026 Season 1',
        youTube: [
            { ...ALGARVE, url: 'https://youtu.be/c' },
            { ...RODRIGUEZ, url: 'https://youtu.be/d' },
            { ...SEBRING, url: 'https://youtu.be/e' },
        ],
    },
    {
        id: '27S1',
        label: '2027 Season 1',
        youTube: [{ ...MIAMI }, { ...NURB_24H }, { ...NAVARRA }, { ...THE_BEND }],
    },
];

const search = createBroadcastSearch(fixture);
const titles = (query: string) => search(query).map((r) => r.item.title);
const ids = (query: string) => search(query).map((r) => `${r.item.id} R${r.item.round}`);

describe('flattenBroadcasts', () => {
    it('numbers rounds from 1, or from startRound when given', () => {
        const flat = flattenBroadcasts(fixture);
        expect(flat.map((b) => `${b.id} R${b.round}`)).toEqual([
            '17S2 R7',
            '17S2 R8',
            '26S1 R1',
            '26S1 R2',
            '26S1 R3',
            '27S1 R1',
            '27S1 R2',
            '27S1 R3',
            '27S1 R4',
        ]);
    });

    it('carries the track and season fields onto each broadcast', () => {
        const [first] = flattenBroadcasts(fixture);
        expect(first).toMatchObject({
            id: '17S2',
            label: '2017 Season 2',
            title: 'Sebring',
            url: 'https://youtu.be/a',
        });
    });
});

describe('broadcast search', () => {
    it('finds a track by its title, newest season first', () => {
        expect(ids('Sebring')).toEqual(['26S1 R3', '17S2 R7']);
    });

    it('is case-insensitive', () => {
        expect(ids('sEbRiNg')).toEqual(['26S1 R3', '17S2 R7']);
    });

    it('matches a partial name', () => {
        expect(titles('sebr')).toEqual(['Sebring', 'Sebring']);
    });

    it('matches on alternateTitle', () => {
        expect(titles('Virginia')).toEqual(['VIR']);
    });

    it('matches on aliases', () => {
        expect(titles('MIA')).toContain('Miami International Autodrome - Grand Prix');
    });

    it('returns nothing for an empty query', () => {
        expect(search('')).toEqual([]);
    });

    it('returns nothing for gibberish', () => {
        expect(search('zzqxv')).toEqual([]);
    });

    it('matches words late in a long alternateTitle', () => {
        expect(titles('GT Circuit')).toContain('The Bend');
    });

    it('tolerates a typo', () => {
        expect(titles('sebrng')).toContain('Sebring');
        expect(titles('Navara')).toContain('Circuito de Navarra');
    });

    it('does not match an unrelated track', () => {
        expect(titles('Navarra')).toEqual(['Circuito de Navarra']);
    });

    describe('accents', () => {
        it('matches an accented title when the query has the accent', () => {
            expect(titles('Rodríguez')).toEqual([RODRIGUEZ.title]);
        });

        it('matches an accented title when the query has no accent', () => {
            expect(titles('rodriguez')).toEqual([RODRIGUEZ.title]);
            // 'Autodrome' (Miami) is one letter off, so it is allowed to match too.
            expect(titles('Autodromo')).toContain(RODRIGUEZ.title);
        });

        it('matches an accented alternateTitle without the accent', () => {
            expect(titles('Portimao')).toEqual([ALGARVE.title]);
        });

        it('matches an unaccented title when the query has an accent', () => {
            expect(titles('Navárra')).toEqual([NAVARRA.title]);
        });

        it('matches Nürburgring with or without the umlaut', () => {
            expect(titles('Nürburgring')).toEqual([NURB_24H.title]);
            expect(titles('nurburgring')).toEqual([NURB_24H.title]);
        });
    });
});

describe('broadcast search against the real data', () => {
    const searchReal = createBroadcastSearch(realBroadcasts);
    const realIds = (query: string) =>
        searchReal(query).map((r) => `${r.item.id} R${r.item.round}`);

    it('finds the 26S1 Hermanos Rodríguez round by "Mexico"', () => {
        expect(realIds('Mexico')).toContain('26S1 R3');
    });

    it('finds the 26S1 Hermanos Rodríguez round by "Hermanos" and "rodriguez"', () => {
        expect(realIds('Hermanos')).toContain('26S1 R3');
        expect(realIds('rodriguez')).toContain('26S1 R3');
    });

    it('finds Nürburgring rounds without the umlaut', () => {
        const withUmlaut = realIds('Nürburgring');
        expect(withUmlaut.length).toBeGreaterThan(0);
        expect(realIds('nurburgring')).toEqual(withUmlaut);
    });

    it('finds the 27S1 Grand Prix Historic round by "Mexico"', () => {
        expect(realIds('Mexico')).toContain('27S1 R12');
    });
});
