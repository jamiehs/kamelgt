// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest';
import { buildTrackIndex } from '../lib/track-index.mjs';
import { resolveAttachment } from '../lib/resolve-attachment.mjs';
import { buildSchedule } from '../lib/schedule.mjs';

// Integration tests against the real track-data.js, using real filenames
// from #audi-setups and #nissan-setups.

let index;
beforeAll(async () => {
    index = await buildTrackIndex();
});

// No schedule entries cover these timestamps, so the schedule never decides.
const NO_SCHEDULE = [{ exportName: 'SEBRING', weekStart: '2099-01-01' }];

const resolve = (
    filename,
    { message = '', timestamp = '2026-11-01T12:00:00Z', schedule = NO_SCHEDULE } = {},
) => resolveAttachment({ filename, messageContent: message, timestamp }, index, schedule);
const exportOf = (...args) => resolve(...args).resolved?.exportName ?? null;

describe('ordinary filenames', () => {
    it.each([
        ['maf_sebring_23s4_q3.sto', 'SEBRING'],
        ['Lgo26S4_Zolder_GP_Q80.sto', 'ZOLDER'],
        ['F122_NZXT_VIR_1-1_Q.sto', 'VIR'],
        ['26s4-Mugello19c.sto', 'MUGELLO'],
        ['JdelOlmoAudiSuzuka25S3.sto', 'SUZUKA'],
        // A q stuck on the end marks the qual setup; the track is still in the name.
        ['RoadAtlanta23S3D2Q.sto', 'ROAD_ATLANTA'],
        ['JdelOlmoRedBullRing22S4D3Q.sto', 'RED_BULL_RING'],
    ])('%s -> %s', (filename, exportName) => {
        expect(exportOf(filename)).toBe(exportName);
    });
});

// Real filenames from Discord that only resolve through a track's
// `abbreviations` in track-data.js.
describe('filename abbreviations', () => {
    it.each([
        ['maf_LRP_25s1_r0tech.sto', 'LIME_ROCK'],
        ['Lgo26S1_RBR_Q60.sto', 'RED_BULL_RING'],
        ['DWC_26S3_PI_R4.sto', 'PHILLIP_ISLAND'],
        ['bpg_LB_R1.sto', 'LONG_BEACH'],
        ['maf_stpete_26s3_q1.sto', 'ST_PETERSBURG'],
        ['DWC_26S3_Oscher_R3.sto', 'OSCHERSLEBEN'],
        ['F122_NGTP_PoconoRoadL_1-2.sto', 'POCONO_RACEWAY_2009_INTERNATIONAL'],
        ['DWC_26S3_WatkinsNoBus_R2_wet_hdf.sto', 'WATKINS_GLEN_CLASSIC'],
        ['F122_NZXT_WatkinsNCBoot_1-3.sto', 'WATKINS_GLEN_CLASSIC_BOOT'],
        ['SVPMPTB.sto', 'THE_BEND_GT_CIRCUIT'],
        ['nightona.sto', 'DAYTONA'],
        ['Portlmao20c.sto', 'ALGARVE'],
        ['F122_NZXT_OultonLongNC_1-3.sto', 'OULTON_PARK_INTL_NO_CHICANES'],
        ['FS_2026S4_NGTP_RAm_Q.sto', 'ROAD_AMERICA'],
        ['maf_road_atl_26s2_r1.sto', 'ROAD_ATLANTA'],
        ['maf_nurbgp_26s3_r2.sto', 'NURBURGRING_GP'],
        ['F122_NZXT_NurburgGP_1-2_Q.sto', 'NURBURGRING_GP'],
        ['maf_RA500_24s2_R2.sto', 'ROAD_AMERICA_500'],
    ])('%s -> %s', (filename, exportName) => {
        expect(exportOf(filename)).toBe(exportName);
    });
});

describe('Road Atlanta vs EchoPark (Atlanta) Road', () => {
    it.each([
        ['Lgo26S2_Road_Atlanta_Q81.sto', 'ROAD_ATLANTA'],
        ['2026S2_RAtlanta_4.5.sto', 'ROAD_ATLANTA'],
        ['ratlanta.sto', 'ROAD_ATLANTA'],
        ['DWC_26S2_RAtl_R1b.sto', 'ROAD_ATLANTA'],
        ['RoadAtlanta23S3D2.sto', 'ROAD_ATLANTA'],
        ['atlanta-roval.sto', 'ATLANTA_2008_ROAD'],
        ['EchoPark_R1.sto', 'ATLANTA_2008_ROAD'],
        ['Echo_Park_Q.sto', 'ATLANTA_2008_ROAD'],
    ])('%s -> %s', (filename, exportName) => {
        expect(exportOf(filename)).toBe(exportName);
    });

    it('leaves a bare "atlanta" undecided outside the schedule', () => {
        const { resolved, candidates } = resolve('atlanta_q1.sto');
        expect(resolved).toBeNull();
        expect(candidates.map((c) => c.exportName).sort()).toEqual([
            'ATLANTA_2008_ROAD',
            'ROAD_ATLANTA',
        ]);
    });
});

describe('retitled setups that name two tracks', () => {
    const WG_TO_DAYTONA = 'Lgo26S3_WG_Classic_Boot_Q41_Turned_BW_Daytona_Q.sto';
    const SUMMIT_TO_VIR = 'asg-summit-r-NGTP_VIR_Full_R_v1-4.sto';
    const MOSPORT_TO_ZOLDER = 'maf_mosport_26s4_q0_zolder.sto';

    it('still resolves the original, unretitled file', () => {
        expect(exportOf('Lgo26S3_WG_Classic_Boot_Q41.sto')).toBe('WATKINS_GLEN_BOOT');
    });

    it('does not take the first track named', () => {
        expect(resolve(WG_TO_DAYTONA).resolved).toBeNull();
        expect(resolve(SUMMIT_TO_VIR).resolved).toBeNull();
        expect(resolve(MOSPORT_TO_ZOLDER).resolved).toBeNull();
    });

    it('offers both tracks as candidates', () => {
        const folders = resolve(SUMMIT_TO_VIR)
            .candidates.map((c) => c.folderName)
            .sort();
        expect(folders).toEqual(['summit-point', 'vir']);
    });

    it('lets the schedule pick the track being raced (Daytona week)', () => {
        const schedule = [
            { exportName: 'DAYTONA_ROAD', weekStart: '2026-11-03' },
            { exportName: 'SUZUKA', weekStart: '2026-11-10' },
        ];
        const { resolved } = resolve(WG_TO_DAYTONA, {
            timestamp: '2026-11-07T12:00:00Z',
            schedule,
        });
        expect(resolved?.folderName).toBe(index.folderFor('DAYTONA_ROAD'));
    });

    it('lets the schedule pick the track being raced (Zolder week)', () => {
        const schedule = [
            { exportName: 'ROAD_AMERICA', weekStart: '2026-11-17' },
            { exportName: 'ZOLDER', weekStart: '2026-11-24' },
            { exportName: 'MUGELLO', weekStart: '2026-12-01' },
        ];
        expect(exportOf(MOSPORT_TO_ZOLDER, { timestamp: '2026-11-24T20:00:00Z', schedule })).toBe(
            'ZOLDER',
        );
    });

    it('lets the message pick between the tracks named', () => {
        expect(exportOf(SUMMIT_TO_VIR, { message: 'My VIR setup for this week' })).toBe('VIR');
    });
});

describe('message text', () => {
    it('does not decide when it mentions both tracks the filename named', () => {
        // Real upload: a Donington setup with Spa gears, posted for Spa week.
        const { resolved, candidates } = resolve('26s2-Spa_DoningtonmodifiedQ.sto', {
            message: 'Will drive that. Donington set (Audrius) with spa gears from 2025s2.',
        });
        expect(resolved).toBeNull();
        expect(candidates.map((c) => c.folderName).sort()).toEqual(['donington', 'spa']);
    });

    it('ignores layout words when counting the tracks a filename names', () => {
        expect(exportOf('2026S2_Donington_National_2.sto')).toBe('DONINGTON_PARK');
        expect(exportOf('999_-_aragon_out_q.sto')).toBe('ARAGON_OUTER');
        expect(exportOf('BATHURST_ON_GARBAGE_TIRE.sto')).toBe('BATHURST');
    });

    it("can name another track than the filename's if it's raced this week or next", () => {
        // jack_jds, posted 2025-02-09 in Brands Hatch week (25S1).
        const message = 'edited brandshatch set based on the set Audrius provided';
        expect(exportOf('Silverstone_-_R_-_JDS.sto', { message })).toBeNull();
        expect(
            exportOf('Silverstone_-_R_-_JDS.sto', {
                message,
                timestamp: '2025-02-09T19:47:00Z',
                schedule: buildSchedule(),
            }),
        ).toBe('BRANDS_HATCH');
    });
});

// Layouts a filename can't tell apart, settled by the week the file was
// posted in, from the real schedule (broadcasts.ts for past seasons).
describe('past seasons decide the layout', () => {
    let schedule;
    beforeAll(() => {
        schedule = buildSchedule();
    });

    it.each([
        [
            'F122_NZXT_SilverstoneH_1-5.sto',
            '2026-06-27T10:00:00Z',
            'SILVERSTONE_2008_HISTORICAL_GP',
        ],
        [
            'Lgo26S3_Silverstone_Hist_R52.sto',
            '2026-06-26T10:00:00Z',
            'SILVERSTONE_2008_HISTORICAL_GP',
        ],
        ['maf_silver_26s3_r0.sto', '2026-06-22T10:00:00Z', 'SILVERSTONE_2008_HISTORICAL_GP'],
        [
            'Lgo26S1_Mexico_Nat_Hist_R64.sto',
            '2026-01-02T10:00:00Z',
            'HERMANOS_RODRIGUEZ_NATIONAL_HISTORIC',
        ],
        ['maf_oulton_26s3_r1.sto', '2026-08-29T10:00:00Z', 'OULTON_PARK_INTL_NO_CHICANES'],
    ])('%s posted %s -> %s', (filename, timestamp, exportName) => {
        expect(exportOf(filename, { timestamp, schedule })).toBe(exportName);
    });
});

describe('the message cannot bring in a track the filename rules out', () => {
    // Cain, 2026-06-27, Silverstone Historic week.
    const filename = '2026S2_Silverstone_historic_1.sto';
    const message =
        'qual idk but these were only barely adjusted off my spa sets, race set felt amazing';

    it('does not file a Silverstone setup under Spa', () => {
        expect(exportOf(filename, { message })).toBeNull();
    });

    it('leaves the layout to the schedule', () => {
        const schedule = buildSchedule();
        expect(exportOf(filename, { message, timestamp: '2026-06-27T10:00:00Z', schedule })).toBe(
            'SILVERSTONE_2008_HISTORICAL_GP',
        );
    });

    it('still lets the message pick among the layouts the filename allows', () => {
        expect(
            exportOf('maf_silver_26s3_r0.sto', { message: 'silverstone 2008 historic sets' }),
        ).toBe('SILVERSTONE_2008_HISTORICAL_GP');
    });
});
