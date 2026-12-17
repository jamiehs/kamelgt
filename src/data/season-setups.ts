import * as tracks from './track-data.js';

const seasonSetups: SetupWeek[] = [
    {
        ...tracks.VIR,
        weekStart: '2026-12-15',
    },
    {
        ...tracks.BRANDS_HATCH,
        weekStart: '2026-12-22',
    },
    {
        ...tracks.ATLANTA_2008_ROAD,
        weekStart: '2026-12-29',
        notes: ['First time visit for the series'],
    },
    {
        ...tracks.ROAD_ATLANTA,
        weekStart: '2027-01-05',
        notes: ['60 minute endurance round', 'Fuel stop required'],
    },
    {
        ...tracks.THRUXTON,
        weekStart: '2027-01-12',
    },
    {
        ...tracks.SACHSENRING,
        weekStart: '2027-01-19',
    },
    {
        ...tracks.AUTO_CLUB_COMPETITION,
        weekStart: '2027-01-26',
        notes: ['First time visit for the series'],
    },
    {
        ...tracks.ALGARVE,
        weekStart: '2027-02-02',
    },
    {
        ...tracks.HOMESTEAD_MIAMI_ROAD_B,
        weekStart: '2027-02-09',
    },
    {
        ...tracks.NURBURGRING_COMBINED_24H,
        weekStart: '2027-02-16',
        notes: ['60 minute endurance round', 'Fuel stop required', 'Detached qualifying'],
    },
    {
        ...tracks.NAVARRA,
        weekStart: '2027-02-23',
    },
    {
        ...tracks.HERMANOS_RODRIGUEZ_GP_HISTORIC,
        weekStart: '2027-03-02',
        notes: ['First time visit for the series'],
    },
];

export default seasonSetups;
export { seasonSetups };
