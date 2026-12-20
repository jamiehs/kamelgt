import * as tracks from './track-data.js';
const broadcasts: any[] = [
    {
        id: '17S2',
        label: '2017 Season 2',
        startDate: '2017-04-25',
        endDate: '2017-05-30',
        // Only rounds 7-12 were ever archived on YouTube; rounds 1-6 don't exist anywhere we could find.
        startRound: 7,
        youTube: [
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/NZhbHSog34I',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/hm0XAHYPwjw',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/68Ex20Maghg',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/sbjEihuxczA',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/voC5Pcp0Qhk',
            },
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/qUZP0xhIoUU',
            },
        ],
    },
    {
        id: '17S3',
        label: '2017 Season 3',
        startDate: '2017-06-13',
        endDate: '2017-08-29',
        youTube: [
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/yF9LU5V8_zQ',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/MybP-bUgASo',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/YiaBjPWCuN4',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/AwEWrjQ6RCU',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/SMUubGzWtv8',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/rdfbezgbn6M',
            },
            {
                ...tracks.LIME_ROCK,
                url: 'https://youtu.be/EmMT2tPLqes',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/U5EQ36hqShs',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/Aa2zIKUnWiI',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/vj9qdHiFHzA',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/rARaoQ6OunI',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/DaQyyqfub0I',
            },
        ],
    },
    {
        id: '17S4',
        label: '2017 Season 4',
        startDate: '2017-09-12',
        endDate: '2017-11-28',
        youTube: [
            {
                ...tracks.NORDSCHLEIFE_INDUSTRIEFAHRTEN,
                url: 'https://youtu.be/j3OkCDGpZuI',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/dch0UzbH6Ao',
            },
            {
                ...tracks.DAYTONA,
                url: 'https://youtu.be/0GNcHFCSzOg',
            },
            {
                ...tracks.BARBER,
                url: 'https://youtu.be/GEIfBP6O_yE',
            },
            {
                ...tracks.SONOMA,
                url: 'https://youtu.be/z0cQHopRjzM',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/jzwNA3oIhV8',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/6eXJkmdT4m8',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/5-LwZs-wFXI',
            },
            {
                ...tracks.ZOLDER,
                url: 'https://youtu.be/83lTemeY7r4',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/vm2K1U1C6EY',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/Lk2rPWOeOq0',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/Trbpc4XWixk',
            },
        ],
    },
    {
        id: '18S1',
        label: '2018 Season 1',
        startDate: '2017-12-12',
        endDate: '2018-02-27',
        youTube: [
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/o3wvWF_aeoE',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/3uSYhQvL5qs',
            },
            {
                ...tracks.COTA,
                url: 'https://youtu.be/jCeVhNhK24k',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/Y7QTMs_EuE0',
            },
            {
                ...tracks.NURBURGRING_GP,
                url: 'https://youtu.be/_G7tI4TvzWg',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/4wrgR19ZkB0',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/I3bd_pckHJ4',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/sJeADrtthYY',
            },
            {
                ...tracks.LIME_ROCK,
                url: 'https://youtu.be/wuk5-P2wimU',
            },
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/a3ouXqNp4VM',
            },
            {
                ...tracks.OULTON_PARK_INTL_NO_CHICANES,
                url: 'https://youtu.be/r3Tr0E6eM3g',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/R01R0v5BUQI',
            },
        ],
    },
    {
        id: '18S2',
        label: '2018 Season 2',
        startDate: '2018-03-13',
        endDate: '2018-05-29',
        youTube: [
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/2eUgWvhYj7E',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/7TgzJ80_vxc',
            },
            {
                ...tracks.INDY_ROAD,
                url: 'https://youtu.be/4Qhjq6joRtU',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/GnSkS3Rm5Hw',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/Q7DP9UU2Fk8',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/DcmHw4rtfd4',
            },
            {
                ...tracks.ORAN_PARK,
                url: 'https://youtu.be/C3dkTcT4U0Q',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/MinYf1xTBtM',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/_xJaYiG48sg',
            },
            {
                ...tracks.NORDSCHLEIFE_INDUSTRIEFAHRTEN,
                url: 'https://youtu.be/l-tozdeswHs',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/kghg_ctKKDo',
            },
            {
                ...tracks.DAYTONA,
                url: 'https://youtu.be/EEdxOIBRJ8U',
            },
        ],
    },
    {
        id: '18S3',
        label: '2018 Season 3',
        startDate: '2018-06-12',
        endDate: '2018-08-28',
        youTube: [
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/dBhLTTe7lU0',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/zpIX5rI_lmw',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/-h9gcSY1FPA',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/eDLUWcRm9bM',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/YIc9zPtwRyM',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/4x-IsAnU4jY',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/N5EUhYGj69k',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/Qj8886cOhQY',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/KCnlAU0oCgY',
            },
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/mGSsHVWMK9Q',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/_XbLkE-tjso',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/ZOl-swkabq4',
            },
        ],
    },
    {
        id: '18S4',
        label: '2018 Season 4',
        startDate: '2018-09-11',
        endDate: '2018-11-27',
        youTube: [
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/87NE8VLOOrw',
            },
            {
                ...tracks.ZOLDER,
                url: 'https://youtu.be/Ku3RLSkiswM',
            },
            {
                ...tracks.LIME_ROCK,
                url: 'https://youtu.be/XO0wQW8Y-bQ',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/6XqnLwS2JNM',
            },
            {
                ...tracks.NORDSCHLEIFE_INDUSTRIEFAHRTEN,
                url: 'https://youtu.be/eXThITBFwgU',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/Za-IIRJ1HsA',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/mpvPPFLTibg',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/Uk0SsuxtUWs',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/tG_4wc2p3t4',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/gdz56KPF0XU',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/Vw5-QxDL-Zk',
            },
            {
                ...tracks.DAYTONA,
                url: 'https://youtu.be/LYpkSPfZyrA',
            },
        ],
    },
    {
        id: '19S1',
        label: '2019 Season 1',
        startDate: '2018-12-18',
        endDate: '2019-03-05',
        youTube: [
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/fPs1QYTGIbI',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/m_mWaUPpxkA',
            },
            {
                ...tracks.SONOMA,
                url: 'https://youtu.be/m5_4ABsYJaw',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/OhR6Pd_U1rY',
            },
            {
                ...tracks.INDY_ROAD,
                url: 'https://youtu.be/wIl39T8oF2o',
            },
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/wtQozgxTfw4',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/A4LmmqSrm5E',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/DTTTN1h4m9M',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/1OZBg8lJA_0',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/wr6VaWYk2NY',
            },
            {
                ...tracks.BARBER,
                url: 'https://youtu.be/UfCCrtY2TP0',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/bu7q2Zd8Yf8',
            },
        ],
    },
    {
        id: '19S2',
        label: '2019 Season 2',
        startDate: '2019-03-19',
        endDate: '2019-06-04',
        youTube: [
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/6303c3w0iMA',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/7wapLOlotvw',
                thumb: '/custom-thumbs/19s2-r2-phillip-island.jpg',
            },
            {
                ...tracks.COTA,
                url: 'https://youtu.be/bXNnV1Opq90',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/EUWSOWNPpUA',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/SLqJ5kxLvjw',
            },
            {
                ...tracks.OULTON_PARK_INTL_WOUT_HISLOP,
                url: 'https://youtu.be/POeFFB6yaMk',
            },
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/m76VBsf0GhU',
            },
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/n7sBYbo3U0Y',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/f6SrIUnzMmE',
            },
            {
                ...tracks.DAYTONA,
                url: 'https://youtu.be/1zaKFpq3ho4',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/qdMrHR-RDTQ',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/PZYR2a4-pTs',
            },
        ],
    },
    {
        id: '19S3',
        label: '2019 Season 3',
        startDate: '2019-06-25',
        endDate: '2019-09-10',
        youTube: [
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/qVJLAAQTWUE',
            },
            {
                ...tracks.ZOLDER,
                url: 'https://youtu.be/eN-96ZddLPE',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/fLTAGO-oybw',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/p4wsv_OfX4o',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/bwgx5_27QIQ',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/t-wGSvcaz_c',
            },
            {
                ...tracks.LIME_ROCK,
                url: 'https://youtu.be/nvyGG0Oq1tM',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/pfNVjmB4_z0',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/ta3fXYBeDHo',
            },
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/Pti_jgxI2-U',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/m-bElsivZrI',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/28mxpofFty0',
            },
        ],
    },
    {
        id: '19S4',
        label: '2019 Season 4',
        startDate: '2019-09-10',
        endDate: '2019-11-26',
        youTube: [
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/dpe97odGfqY',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/wckSxQVm0e4',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/jXtNHH92sbg',
            },
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/tIG8S1ZD4U0',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/REhsiHu1z3k',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/vlvTmqUWaeQ',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/J-somqkttNU',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/ZmkVXvXYjlI',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/GTf15o_ktVo',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/M6-rsuS85vU',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/qM6ElNW-kY8',
            },
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/DrVrD5t56P4',
            },
        ],
    },
    {
        id: '20S1',
        label: '2020 Season 1',
        startDate: '2019-12-10',
        endDate: '2020-02-25',
        youTube: [
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/dw9_hy5in4w',
            },
            {
                ...tracks.SILVERSTONE_GP,
                url: 'https://youtu.be/rsV_1Q_y_FI',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/XtjYEkBS1wk',
            },
            {
                ...tracks.NORDSCHLEIFE_INDUSTRIEFAHRTEN,
                url: 'https://youtu.be/JeVF3en1Oig',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/TAXghyXR5pE',
            },
            {
                ...tracks.BARCELONA,
                url: 'https://youtu.be/1iSZZcNtmnI',
            },
            {
                ...tracks.OULTON_PARK_INTL_NO_CHICANES,
                url: 'https://youtu.be/4TZgzzIWDD0',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/MwoINIg373o',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/wwlseClQcXA',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/6yhuKVPEpxg',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/RS5NtK_qdX4',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/wgKd1eUZBzI',
            },
        ],
    },
    {
        id: '20S2',
        label: '2020 Season 2',
        startDate: '2020-03-10',
        endDate: '2020-05-26',
        youTube: [
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/7PBTy4mlNp0?t=846',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/sfSPZPk-QL0?t=696',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/rWfHfjOTz3E?t=945',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/esiPM24kJuQ?t=855',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/wiMwXrA2maI?t=904',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/4YW4PpqstQw?t=858',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/Uzw3Y-uQIZs?t=852',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/kA7PlkJlqUc?t=996',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/v-35hn7JIik?t=906',
            },
            {
                ...tracks.DAYTONA_2007_ROAD,
                url: 'https://youtu.be/z5RQvDNEpH4?t=859',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/pQbiSN30mho?t=895',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/uMYpT0WlCK0?t=1005',
            },
        ],
    },
    {
        id: '20S3',
        label: '2020 Season 3',
        startDate: '2020-06-09',
        endDate: '2020-09-01',
        youTube: [
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/GjO9aKnKMTI?t=928',
            },
            {
                ...tracks.LIME_ROCK,
                url: 'https://youtu.be/UYqGGY-wXbA?t=871',
            },
            {
                ...tracks.BARBER,
                url: 'https://youtu.be/pOzuDjRKaP8?t=941',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/lIN6PtP2xQs?t=947',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/Xj9ve52hgpE?t=804',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/G2eMDQSJK24?t=971',
                thumb: '/custom-thumbs/20s3-r6-okayama.jpg',
            },
            {
                ...tracks.COTA,
                url: 'https://youtu.be/PqPd-ax9iMA?t=873',
            },
            {
                ...tracks.NURBURGRING_GP,
                url: 'https://youtu.be/NkEfVkta3oo?t=917',
            },
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/Rcj8f6UQ9XQ?t=975',
            },
            {
                ...tracks.BARCELONA,
                url: 'https://youtu.be/gSzrFEIa2Cw?t=1036',
            },
            {
                ...tracks.INDY_ROAD_2009,
                url: 'https://youtu.be/Inx7S_Ry5jQ?t=943',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/9GIxDImcb_g?t=941',
            },
            {
                ...tracks.SONOMA_CUP,
                url: 'https://youtu.be/IxJ-IMKppRE?t=942',
                thumb: '/custom-thumbs/20s3-r13-sonoma-cup.jpg',
            },
        ],
    },
    {
        id: '20S4',
        label: '2020 Season 4',
        startDate: '2020-09-15',
        endDate: '2020-12-01',
        youTube: [
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/4MuvZF3B2ys?t=1165',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/UQ-BgW7O9No?t=1112',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/4LlKmFZYk1E?t=1112',
            },
            {
                ...tracks.DAYTONA_NASCAR_ROAD,
                url: 'https://youtu.be/ZgcFz0msa6s?t=998',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/oLCKoT-BKvc?t=1041',
            },
            {
                ...tracks.MID_OHIO_CHICANE,
                url: 'https://youtu.be/QMGmDzj1UoQ?t=1082',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/-02T2V4JtHg?t=1073',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/iB6iahxq4Fw?t=1131',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/rXh7Rjg5-G8?t=1060',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/_w9yQpwt3Is?t=1021',
            },
            {
                ...tracks.SPA_ENDURANCE_PITS,
                url: 'https://youtu.be/Le3DjFDDp2U?t=1097',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/X0ymZ4unBJc?t=1042',
            },
        ],
    },
    {
        id: '21S1',
        label: '2021 Season 1',
        startDate: '2020-12-15',
        endDate: '2021-03-02',
        youTube: [
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/N3a92hCdrgU?t=1007',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/FuuoW59lBFc?t=903',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/EscrCMzMztE?t=795',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/nMeaRIYCH7I?t=837',
            },
            {
                ...tracks.MONZA_WITHOUT_FIRST_CHICANE,
                url: 'https://youtu.be/wFQ7zzE-SyY?t=879',
            },
            {
                ...tracks.ZOLDER,
                url: 'https://youtu.be/C3975KG1JN8?t=672',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/d22fY273Q94?t=676',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/RPC__My3ckc?t=716',
            },
            {
                ...tracks.BARCELONA_HISTORIC,
                url: 'https://youtu.be/dkDVOSXntbI?t=692',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/8qMi9IysdVQ?t=799',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/OoszG0BC35A?t=630',
            },
            {
                ...tracks.NORDSCHLEIFE_INDUSTRIEFAHRTEN,
                url: 'https://youtu.be/cVbrave5ytw?t=473',
            },
        ],
    },
    {
        id: '21S2',
        label: '2021 Season 2',
        startDate: '2021-03-16',
        endDate: '2021-06-01',
        youTube: [
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/DnIP5BLauMw?t=757',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/d1tdobZ4XCY?t=812',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/84BrJFF9MW8?t=750',
            },
            {
                ...tracks.COTA,
                url: 'https://youtu.be/T08kTnTDG6I?t=1045',
            },
            {
                ...tracks.SPA_ENDURANCE_PITS,
                url: 'https://youtu.be/GxvgP0sFyAA?t=1022',
            },
            {
                ...tracks.INDY_ROAD_2009,
                url: 'https://youtu.be/gvJqqVCsChI?t=995',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/J1A1M9BrLjY?t=911',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/TbOJqZUhY-U?t=885',
            },
            {
                ...tracks.HOCKENHEIM_GP,
                url: 'https://youtu.be/7d7bgU3_3gI?t=904',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/uBxwHgQmWXw?t=891',
            },
            {
                ...tracks.LIME_ROCK_CLASSIC,
                url: 'https://youtu.be/fCQIe68W84I?t=935',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/zb3SutQmlFQ?t=940',
            },
        ],
    },
    {
        id: '21S3',
        label: '2021 Season 3',
        startDate: '2021-06-15',
        endDate: '2021-08-31',
        youTube: [
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/hh_hS92xkNc?t=1036',
            },
            {
                ...tracks.DAYTONA_NASCAR_ROAD,
                url: 'https://youtu.be/s04-PFAFAuM?t=1106',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/ioHcrCZ5aPI?t=1050',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/0rhrMP1Yvgs?t=1005',
            },
            {
                ...tracks.MONZA,
                url: 'https://youtu.be/522VAxzffZU?t=1098',
            },
            {
                ...tracks.SILVERSTONE_INTERNATIONAL,
                url: 'https://youtu.be/6caKtbus_hg?t=1074',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/4dbIhojc9c8?t=1219',
            },
            {
                ...tracks.NURBURGRING_GP,
                url: 'https://youtu.be/JZqw4bX5bOY?t=1100',
            },
            {
                ...tracks.BARBER,
                url: 'https://youtu.be/8VvFCRllj00?t=1082',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/qcytES55iYg?t=1086',
            },
            {
                ...tracks.OULTON_PARK_INTL_WOUT_HISLOP,
                url: 'https://youtu.be/CRE872nvMY8?t=1150',
            },
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/prDJOMQ6lsk?t=1125',
            },
        ],
    },
    {
        id: '21S4',
        label: '2021 Season 4',
        startDate: '2021-09-14',
        endDate: '2021-11-30',
        youTube: [
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/wG_Vibek5JQ?t=1087',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/dwz_v-di004?t=1063',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/1YRHC-eZv8g?t=1006',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/zSYrVvJN1Uo?t=1028',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/xHFpvV6JFR0?t=1040',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/DQSVQW8SY3A?t=1012',
            },
            {
                ...tracks.HUNGARORING,
                url: 'https://youtu.be/BDaXviKVozM?t=1073',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/AKsKbJkKeJM?t=1015',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/JZOB2_rFG7M?t=1141',
            },
            {
                ...tracks.SPA_ENDURANCE_PITS,
                url: 'https://youtu.be/gHzTJDpov40?t=1081',
            },
            {
                ...tracks.RED_BULL_RING,
                url: 'https://youtu.be/XzPKb2U9W3E?t=1134',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/Z1TfQZ3WcOA?t=1072',
            },
            {
                ...tracks.PHOENIX_2008_OVAL,
                url: 'https://youtu.be/3bZlueI7RXE?t=1053',
            },
        ],
    },
    {
        id: '22S1',
        label: '2022 Season 1',
        startDate: '2021-12-14',
        endDate: '2022-03-01',
        youTube: [
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/O11sQZRlLfI?t=1060',
            },
            {
                ...tracks.ZOLDER_ALTERNATE,
                url: 'https://youtu.be/CxbyHx9RX78?t=1084',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/gRE0HnzSVxU?t=1064',
            },
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/jGq82uRosIM?t=841',
            },
            {
                ...tracks.BARCELONA_HISTORIC,
                url: 'https://youtu.be/HCl0HcQdjEo?t=1050',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/oBgYn342OQk?t=981',
            },
            {
                ...tracks.HOCKENHEIM_GP,
                url: 'https://youtu.be/flJveQil82s?t=1098',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/A3djT18Sf1g?t=1123',
            },
            {
                ...tracks.MONZA_WITHOUT_FIRST_CHICANE,
                url: 'https://youtu.be/wnRE8dKN_s0?t=1075',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/ThlF-Y12yHs?t=1026',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/Qlynwhq4E9M?t=1090',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/cz2aKmuQuaE?t=1050',
            },
            {
                ...tracks.ROAD_AMERICA,
                title: 'DTRL Road America 500 km',
                url: 'https://youtu.be/CTrtDWDTx-I?t=1134',
            },
        ],
    },
    {
        id: '22S2',
        label: '2022 Season 2',
        startDate: '2022-03-15',
        endDate: '2022-05-31',
        youTube: [
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/bf1DsFC2Ku4?t=1209',
            },
            {
                ...tracks.HOMESTEAD_MIAMI_ROAD_B,
                url: 'https://youtu.be/vhaQO7XM5c0?t=52',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/IMvUGCCVOOk?t=224',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/PyKE722KNoQ?t=837',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/QL2Mh7MLgKI?t=899',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/7GL9hvhdUV8?t=981',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/OpP7wrWOsyA?t=1055',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/4SdGFU0hk-c?t=120',
            },
            {
                ...tracks.LIME_ROCK_WEST_BEND,
                url: 'https://youtu.be/ESK2dBakSM8?t=989',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/kY5vPGWsiXo?t=1074',
            },
            {
                ...tracks.ORAN_PARK,
                url: 'https://youtu.be/02MoqXEu4a4?t=1082',
            },
            {
                ...tracks.DAYTONA,
                url: 'https://youtu.be/-JLYR7z6PNQ?t=1036',
            },
        ],
    },
    {
        id: '22S3',
        label: '2022 Season 3',
        startDate: '2022-06-14',
        endDate: '2022-08-30',
        youTube: [
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/8zgn6ACLQlw?t=1095',
            },
            {
                ...tracks.FUJI_NO_CHICANE,
                url: 'https://youtu.be/5huzNPgmsJc?t=1043',
            },
            {
                ...tracks.WATKINS_GLEN_BOOT,
                url: 'https://youtu.be/bncdRkxyUZI?t=1208',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/Ydq0wDq0GBY?t=1191',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/hHPyFl15foI?t=1199',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/ulo0uVTLQy4?t=1167',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/O2G6NyzfsZ4?t=1167',
            },
            {
                ...tracks.NURBURGRING_GP_WITHOUT_ARENA,
                url: 'https://youtu.be/ci4nn0qrgWk?t=1086',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/lxJ72IILRY8?t=1049',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/WbBzeqt_Pq4?t=1024',
            },
            {
                ...tracks.SONOMA,
                url: 'https://youtu.be/UQX4hLHHtIo?t=983',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/TYR0gs6-ZUU?t=977',
            },
        ],
    },
    {
        id: '22S4',
        label: '2022 Season 4',
        startDate: '2022-09-13',
        endDate: '2022-11-29',
        youTube: [
            {
                ...tracks.MONZA_COMBINED_WITHOUT_FIRST_CHICANE,
                url: 'https://youtu.be/IBlwz3SltOw?t=1113',
            },
            {
                ...tracks.OSCHERSLEBEN,
                url: 'https://youtu.be/h1nc78hWwxI?t=1016',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/82kwglhoAw8?t=1063',
            },
            {
                ...tracks.FUJI_NO_CHICANE,
                url: 'https://youtu.be/LE-AysOjutY?t=1119',
            },
            {
                ...tracks.RED_BULL_RING,
                url: 'https://youtu.be/WtxOacSwKKs?t=947',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/cfEwnRCsa-A?t=932',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/GQ6SigoX5QA?t=1010',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/3coWzmh3vMk?t=1014',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/dq0vS6DnknY?t=1148',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/Wq2WVFKiP1w?t=1057',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/iJRGkebK6kM?t=993',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/WolhGM8Dfws?t=779',
            },
        ],
    },
    {
        id: '23S1',
        label: '2023 Season 1',
        startDate: '2022-12-13',
        endDate: '2023-02-28',
        youTube: [
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/qnkOVXM99q0?=718',
            },
            {
                ...tracks.MAGNY_COURS,
                url: 'https://youtu.be/lPRCKZcIrxk?t=720',
            },
            {
                ...tracks.INDY_ROAD,
                url: 'https://youtu.be/I-4EdrrgFtM?t=520',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/EDxZkP4qbQM?t=888',
            },
            {
                ...tracks.HOCKENHEIM_GP,
                url: 'https://youtu.be/Ep-hjQZpv34?t=772',
            },
            {
                ...tracks.BARCELONA,
                url: 'https://youtu.be/NbtMgYusMgI?t=977',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/2QdLxTG8C94?t=546',
            },
            {
                ...tracks.LE_MANS_HISTORIC,
                url: 'https://youtu.be/a4JHWiWrxwo?t=1024',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/SA_9qOT8THo?t=1031',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/qVbLZmG_VNY?t=877',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/tHUVKQzvyfI?t=981',
            },
            {
                ...tracks.DAYTONA,
                url: 'https://youtu.be/wzdzBU8c8zw?t=850',
            },
            {
                ...tracks.LIME_ROCK_CLASSIC,
                title: 'GP of Connecticut - Lime Rock Park',
                url: 'https://youtu.be/bjfqphjy9k0?t=1246',
            },
        ],
    },
    {
        id: '23S2',
        label: '2023 Season 2',
        startDate: '2023-03-14',
        endDate: '2023-05-30',
        youTube: [
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/AE2VmQ_0ZK0?t=635',
            },
            {
                ...tracks.JEREZ_MOTO,
                url: 'https://youtu.be/6gQrAfswvMc?t=986',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/MVY4NrQ6xwI?t=1342',
            },
            {
                ...tracks.NURBURGRING_GP_BES_WEC,
                url: 'https://youtu.be/5TYJjykBfb0?t=961',
            },
            {
                ...tracks.ROAD_AMERICA,
                title: 'Road America 500',
                url: 'https://youtu.be/xIKDpzoqDcY?t=610',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/z8xsIcXdvyw?t=970',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/FjyxKwoi9KY?t=983',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/QeZC9_JPJpA?t=884',
            },
            {
                ...tracks.MONZA_WITHOUT_FIRST_CHICANE,
                url: 'https://youtu.be/hAZ36kU50cM?t=1220',
            },
            {
                ...tracks.FUJI_NO_CHICANE,
                url: 'https://youtu.be/kHkBhxhajg0?t=802',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/aaEZUxBVBSQ?t=1229',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/eGP8_JxQfO0?t=1069',
            },
        ],
    },
    {
        id: '23S3',
        label: '2023 Season 3',
        startDate: '2023-06-13',
        endDate: '2023-08-29',
        youTube: [
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/CoYx_xkUnqw?t=878',
            },
            {
                ...tracks.ARAGON_OUTER,
                url: 'https://youtu.be/c7K7zlwEr0w?t=875',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/G6fsCSzavRI?t=951',
            },
            {
                ...tracks.LE_MANS_HISTORIC,
                url: 'https://youtu.be/ix6-TJJbDOI?t=936',
            },
            {
                ...tracks.SPA_GRAND_PRIX_PITS,
                url: 'https://youtu.be/Fkl1RuSThFc?t=968',
            },
            {
                ...tracks.HOMESTEAD_MIAMI_ROAD_B,
                url: 'https://youtu.be/6jteLxpFYDI?t=987',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/k7pWNNN05Pk?t=826',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/WhbYz5Cxebk?t=1057',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/pa3_F5dUtn8?t=835',
            },
            {
                ...tracks.WILLOW_SPRINGS,
                url: 'https://youtu.be/xJob8d9IXho?t=1020',
            },
            {
                ...tracks.RED_BULL_RING,
                url: 'https://youtu.be/yX8tBAuHY4Q?t=902',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/JOoXaASvpjI?t=865',
            },
            {
                ...tracks.TSUKUBA,
                title: 'Tsukuba Week 13 Khaos',
                url: 'https://youtu.be/meFAx9cR6R4?t=402',
            },
        ],
    },
    {
        id: '23S4',
        label: '2023 Season 4',
        startDate: '2023-09-12',
        endDate: '2023-11-28',
        youTube: [
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/Ccfi1_SryrI?t=959',
            },
            {
                ...tracks.HOCKENHEIM_OUTER,
                url: 'https://youtu.be/2x8cC45-UPI?t=611',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/P3pPGGxA2kM?t=743',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/9q1RzVR_2B8?t=854',
            },
            {
                ...tracks.SONOMA_CUP,
                url: 'https://youtu.be/2NxAvNbQnxQ?t=884',
                thumb: '/custom-thumbs/23s4-r5-sonoma-cup.jpg',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/HqWW684edas?t=912',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/RclvewEy1KE?t=1000',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/OHZ4o9-T9TA?t=780',
            },
            {
                ...tracks.JEREZ_MOTO,
                url: 'https://youtu.be/v3oV2QL2jO4?t=600',
                thumb: '/custom-thumbs/23s4-r9-jerez-moto.jpg',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/pvRKibIT84g?t=733',
            },
            {
                ...tracks.DAYTONA_NASCAR_ROAD,
                url: 'https://youtu.be/ZyEw8seXcNA?t=856',
                thumb: '/custom-thumbs/23s4-r11-daytona-nascar-road.jpg',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/ynpkiUKqZdc?t=503',
                thumb: '/custom-thumbs/23s4-r12-long-beach.jpg',
            },
            {
                ...tracks.MUGELLO,
                title: 'The KameLotus Grand Prix of 79 at Mugello',
                url: 'https://youtu.be/7FnYE3dIkN8?t=321',
            },
        ],
    },
    {
        id: '24S1',
        label: '2024 Season 1',
        startDate: '2023-12-12',
        endDate: '2024-02-27',
        youTube: [
            {
                ...tracks.VIR,
                url: 'https://youtu.be/lBgm2RtJR4w?t=895',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/QPNN_puGYXk?t=562',
            },
            {
                ...tracks.MUGELLO,
                url: 'https://youtu.be/3Ub3_VMoecg?t=480',
            },
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/h-NKqg1dXWw?t=739',
            },
            {
                ...tracks.BARBER,
                url: 'https://youtu.be/gvAvNWGV62g?t=757',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/AD5ZsTybpGg?t=1005',
            },
            {
                ...tracks.NURBURGRING_GP_BES_WEC,
                url: 'https://youtu.be/n2IO6qliGh4?t=925',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/BJ9A9SStJoI?t=864',
            },
            {
                ...tracks.ARAGON_OUTER,
                url: 'https://youtu.be/CBItRrGPhwI?t=1106',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/WX80R3aO7Cw?t=1038',
            },
            {
                ...tracks.FUJI_NO_CHICANE,
                url: 'https://youtu.be/NAUvB5ibR0A?t=1136',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC,
                url: 'https://youtu.be/vRJUkEMfRws?t=987',
            },
        ],
    },
    {
        id: '24S2',
        label: '2024 Season 2',
        startDate: '2024-03-12',
        endDate: '2024-05-28',
        youTube: [
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/FlFicL9um-w?t=975',
            },
            {
                ...tracks.COTA,
                url: 'https://youtu.be/JRYTBwxr-3Y?t=1083',
            },
            {
                ...tracks.ALGARVE,
                url: 'https://youtu.be/PeKg_y8U2ik?t=1061',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/4pdpq_IMvOQ?t=973',
            },
            {
                ...tracks.ROAD_AMERICA,
                title: 'Road America 500',
                url: 'https://youtu.be/payYYy-VpsE?t=1213',
            },
            {
                ...tracks.SONOMA_NASCAR_LONG,
                url: 'https://youtu.be/Y9L4ubKFXWw?t=881',
            },
            {
                ...tracks.NURBURGRING_COMBINED_GESAMTSTRECKE_VLN,
                url: 'https://youtu.be/l2QODB71rC8?t=1099',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/5uPzyMiaqUc?t=818',
            },
            {
                ...tracks.MISANO,
                url: 'https://youtu.be/dLI_2KTKvDc?t=915',
            },
            {
                ...tracks.MONZA,
                thumbText: 'Cursed Event: No Broadcast',
                thumb: '/custom-thumbs/24s2-cursed-monza-combined.jpg',
            },
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/JOcziTnL5rs?t=1086',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/TEFYkU3bdOM?t=941',
            },
        ],
    },
    {
        id: '24S3',
        label: '2024 Season 3',
        startDate: '2024-06-11',
        endDate: '2024-08-27',
        youTube: [
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/OwMx5dPETbo?t=1201',
            },
            {
                ...tracks.OULTON_PARK_INTL_NO_CHICANES,
                url: 'https://youtu.be/B6tUfBSH4nM?t=1033',
            },
            {
                ...tracks.HUNGARORING,
                url: 'https://youtu.be/fARLsB8DLZU?t=1092',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/-2S2AB_SpRg?t=1139',
            },
            {
                ...tracks.WILLOW_SPRINGS,
                url: 'https://youtu.be/ZrjUNBKlm1Q?t=1015',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/r3AwDlexIuY?t=879',
            },
            {
                ...tracks.LE_MANS_HISTORIC,
                url: 'https://youtu.be/CChkb-3cXhE?t=1148',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/OHZ_tFDlPSQ?t=1165',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/NfqC7i-5Un0?t=1141',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/zZvDRK39xAQ?t=1126',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/6W_3RMVS09A?t=670',
            },
            {
                ...tracks.HOMESTEAD_MIAMI_ROAD_A,
                url: 'https://youtu.be/YvteBbSVISc?t=1164',
            },
        ],
    },
    {
        id: '24S4',
        label: '2024 Season 4',
        startDate: '2024-09-10',
        endDate: '2024-12-03',
        youTube: [
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/q4hKMDB23kg?t=1019',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/yNXNx8NheJ8?t=1111',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/uwcQeosA9hY?t=1132',
            },
            {
                ...tracks.DAYTONA_ROAD,
                url: 'https://youtu.be/aCOZemMznCo?t=976',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/8r2RQAoKtgA?t=1161',
            },
            {
                ...tracks.RED_BULL_RING,
                url: 'https://youtu.be/dJHoGLr2reQ?t=1003',
            },
            {
                ...tracks.ZOLDER,
                url: 'https://youtu.be/tsJ76Lezmr8?t=1015',
            },
            {
                ...tracks.JEREZ_MOTO,
                url: 'https://youtu.be/9Izc0dEQRzU?t=1210',
            },
            {
                ...tracks.SACHSENRING,
                url: 'https://youtu.be/W3czMUxR34E?t=1107',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/bb0jtJcYfUw?t=1070',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/u-QmuiGq4KQ?t=974',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/56FG9cViAAU?t=1155',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/eM4Jt6KKteM?t=1166',
            },
        ],
    },
    {
        id: '25S1',
        label: '2025 Season 1',
        startDate: '2024-12-17',
        endDate: '2025-03-04',
        youTube: [
            {
                ...tracks.MUGELLO,
                url: 'https://youtu.be/PNp8wG8iO-U?t=1063',
            },
            {
                ...tracks.ARAGON_MOTORCYCLE_GP,
                url: 'https://youtu.be/Dn3nSfRC7c8?t=992',
            },
            {
                ...tracks.NAVARRA,
                url: 'https://youtu.be/c9GkB45BJEQ?t=1136',
            },
            {
                ...tracks.HOCKENHEIM_GP,
                url: 'https://youtu.be/YZqQsTzIeuo?t=1106',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/6CaZVF0nC5c?t=1124',
            },
            {
                ...tracks.ALGARVE,
                url: 'https://youtu.be/4UfbvicKkZE?t=1189',
            },
            {
                ...tracks.LIME_ROCK_CLASSIC,
                url: 'https://youtu.be/GzFgCtOsuXU?t=1098',
            },
            {
                ...tracks.BRANDS_HATCH,
                url: 'https://youtu.be/CfdkZfdc1rg?t=1129',
            },
            {
                ...tracks.SILVERSTONE_GP,
                url: 'https://youtu.be/_4-91Q58ZAA?t=1122',
            },
            {
                ...tracks.FUJI_NO_CHICANE,
                url: 'https://youtu.be/fAseeQRSM8U?t=966',
            },
            {
                ...tracks.OSCHERSLEBEN,
                url: 'https://youtu.be/TXZkv1M9-Gw?t=1038',
            },
            {
                ...tracks.SONOMA_NASCAR_LONG,
                url: 'https://youtu.be/lVh0MWruTQQ?t=984',
            },
        ],
    },
    {
        id: '25S2',
        label: '2025 Season 2',
        startDate: '2025-03-18',
        endDate: '2025-06-03',
        youTube: [
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/8TFsn87BhA4?t=868',
                splits: 2,
            },
            {
                ...tracks.WILLOW_SPRINGS,
                url: 'https://youtu.be/sxuu4KGa2Y4?t=1019',
                splits: 1,
            },
            {
                ...tracks.THRUXTON,
                url: 'https://youtu.be/i9xscc3vjFI?t=491',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/90AHnc8HX5E?t=502',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/g-r5Xwx6SHI?t=491',
            },
            {
                ...tracks.ROAD_AMERICA,
                title: 'Road America 500',
                url: 'https://youtu.be/V4lalXoLm-Y?t=1475',
            },
            {
                ...tracks.INDY_ROAD,
                url: 'https://youtu.be/Gcm9chTmqGc?t=548',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/0h3VqBPY3fo?t=866',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/4pdpq_IMvOQ?t=609',
            },
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/uqPVCPktOqs?t=933',
            },
            {
                ...tracks.ZANDVOORT,
                url: 'https://youtu.be/0u6WH7lclbo?t=1051',
            },
            {
                ...tracks.LE_MANS_HISTORIC,
                url: 'https://youtu.be/JIQWifmdIRg?t=685',
            },
        ],
    },
    {
        id: '25S3',
        label: '2025 Season 3',
        startDate: '2025-06-17',
        endDate: '2025-09-02',
        youTube: [
            {
                ...tracks.NURBURGRING_GP_BES_WEC,
                url: 'https://youtu.be/jq33ApV7xys?t=429',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/uxOzcighKOs?t=543',
            },
            {
                ...tracks.PORTLAND_NO_CHICANE,
                url: 'https://youtu.be/pS6ZJ4g9v1A?t=580',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/Xs9F3u6s3q0?t=959',
            },
            {
                ...tracks.HOMESTEAD_MIAMI_ROAD_B,
                url: 'https://youtu.be/xeEJuDVkm_s?t=714',
            },
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/H6kr0ZjaFfE?t=724',
            },
            {
                ...tracks.MAGNY_COURS,
                url: 'https://youtu.be/RCjs_Wcnr9k?t=695',
            },
            {
                ...tracks.CHARLOTTE_ROVAL,
                url: 'https://youtu.be/l_U9mpG7inE?t=658',
            },
            {
                ...tracks.DAYTONA_ROAD,
                url: 'https://youtu.be/ViMNOQpBFfg?t=1014',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/HZuO71krrJc?t=876',
            },
            {
                ...tracks.MONTREAL,
                url: 'https://youtu.be/2DK72mH6Bb8?t=286',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/OpGZwd_BZ6Y?t=543',
            },
        ],
    },
    {
        id: '25S4',
        label: '2025 Season 4',
        startDate: '2025-09-16',
        endDate: '2025-12-02',
        youTube: [
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/EVnVa7QS41s?t=890',
                thumb: '/custom-thumbs/25s4-r1-sebring.jpg',
            },
            {
                ...tracks.MUGELLO,
                url: 'https://youtu.be/vbAXPeQuJss?t=953',
            },
            {
                ...tracks.THE_BEND_GT_CIRCUIT,
                url: 'https://youtu.be/qvU86UiZRL0?t=1021',
            },
            {
                ...tracks.JEREZ_MOTO,
                url: 'https://youtu.be/hY1dzjVg8eM?t=1129',
                thumb: '/custom-thumbs/25s4-r4-jerez-moto.jpg',
            },
            {
                ...tracks.ARAGON_OUTER,
                url: 'https://youtu.be/ACVessCAOxU?t=523',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/SUajHLcrnO4?t=533',
                thumb: '/custom-thumbs/25s4-r6-road-america.jpg',
            },
            {
                ...tracks.BARCELONA_HISTORIC,
                url: 'https://youtu.be/pLFrYaTaDp8?t=544',
            },
            {
                ...tracks.BARBER,
                url: 'https://youtu.be/N8ui-N_6Tzk?t=528',
            },
            {
                ...tracks.VIR,
                url: 'https://youtu.be/Xo3peibo3ak?t=534',
            },
            {
                ...tracks.HOCKENHEIM_GP,
                url: 'https://youtu.be/K_79nzx0QUI?t=452',
            },
            {
                ...tracks.OKAYAMA,
                url: 'https://youtu.be/JS2iNMFoGbc?t=496',
            },
            {
                ...tracks.ALGARVE,
                url: 'https://youtu.be/wmymLzTU9fg?t=562',
                thumb: '/custom-thumbs/25s4-r12-algarve.jpg',
            },
        ],
    },
    {
        id: '26S1',
        label: '2026 Season 1',
        startDate: '2025-12-16',
        endDate: '2026-03-03',
        youTube: [
            {
                ...tracks.NURBURGRING_COMBINED_24H,
                url: 'https://youtu.be/5KDqj2i0D0M?t=327',
            },
            {
                ...tracks.INTERLAGOS,
                url: 'https://youtu.be/0jM6OvtPcmo?t=589',
            },
            {
                ...tracks.HERMANOS_RODRIGUEZ_NATIONAL_HISTORIC,
                url: 'https://youtu.be/ZpGraKKrX_w?t=1063',
            },
            {
                ...tracks.MONZA_WITHOUT_FIRST_CHICANE,
                url: 'https://youtu.be/McnFIcWNN1o?t=749',
            },
            {
                ...tracks.ORAN_PARK,
                url: 'https://youtu.be/xvsSIuC382E?t=499',
            },
            {
                ...tracks.LE_MANS,
                url: 'https://youtu.be/4OU2YaLiz5A?t=583',
            },
            {
                ...tracks.POCONO_RACEWAY_2009_INTERNATIONAL,
                url: 'https://youtu.be/JUpbwgnRmoM?t=512',
            },
            {
                ...tracks.RED_BULL_RING,
                url: 'https://youtu.be/05I-OflD4wQ?t=581',
            },
            {
                ...tracks.HUNGARORING,
                url: 'https://youtu.be/A0Inj8vHfFY?t=623',
            },
            {
                ...tracks.FUJI_NO_CHICANE,
                url: 'https://youtu.be/kYitEFikc30?t=705',
            },
            {
                ...tracks.IMOLA,
                url: 'https://youtu.be/UsTQ_wWgNDI?t=517',
            },
            {
                ...tracks.SONOMA_CUP_LONG,
                url: 'https://youtu.be/XAjJDDjugO0?t=531',
            },
        ],
    },
    {
        id: '26S2',
        label: '2026 Season 2',
        startDate: '2026-03-17',
        endDate: '2026-06-02',
        youTube: [
            {
                ...tracks.ROAD_ATLANTA,
                url: 'https://youtu.be/pEGJBOWY1bQ?t=365',
            },
            {
                ...tracks.TWIN_RING_MOTEGI,
                url: 'https://youtu.be/ItBNyzGz854?t=355',
                thumb: '/custom-thumbs/26s2-r2-twin-ring-motegi.jpg',
            },
            {
                ...tracks.ADELAIDE_STREET_CIRCUIT,
                url: 'https://youtu.be/D9sCb451ptI?t=334',
            },
            {
                ...tracks.LAGUNA_SECA,
                url: 'https://youtu.be/kwNY1sM2vQY?t=358',
            },
            {
                ...tracks.DONINGTON_PARK,
                url: 'https://youtu.be/HkS8e-Le1FQ?t=385',
            },
            {
                ...tracks.COTA,
                url: 'https://youtu.be/5deH6mkJODo?t=236',
            },
            {
                ...tracks.MIAMI_INTERNATIONAL_AUTODROME,
                url: 'https://youtu.be/WBpKO3XEoFA?t=470',
            },
            {
                ...tracks.BATHURST,
                url: 'https://youtu.be/LIVDszbeJfA?t=187',
                thumb: '/custom-thumbs/26s2-r8-bathurst.jpg',
            },
            {
                ...tracks.LIME_ROCK_CLASSIC,
                url: 'https://youtu.be/ebQTJUy5RbM?t=405',
            },
            {
                ...tracks.LONG_BEACH,
                url: 'https://youtu.be/gYaxo5pe3iU?t=608',
            },
            {
                ...tracks.MISANO,
                url: 'https://youtu.be/CkgqVgn3hhs?t=428',
            },
            {
                ...tracks.SPA_CLASSIC_PITS,
                url: 'https://youtu.be/3ht78qAM6rs?t=363',
            },
        ],
    },
    {
        id: '26S3',
        label: '2026 Season 3',
        startDate: '2026-06-16',
        endDate: '2026-09-01',
        youTube: [
            {
                ...tracks.PHILLIP_ISLAND,
                url: 'https://youtu.be/g7SyuYWPLB0?t=276',
            },
            {
                ...tracks.SILVERSTONE_2008_HISTORICAL_GP,
                url: 'https://youtu.be/kF1pmZKoq-o?t=495',
            },
            {
                ...tracks.ST_PETERSBURG,
                url: 'https://youtu.be/iQ65IuQweQU?t=515',
            },
            {
                ...tracks.WATKINS_GLEN_CLASSIC_BOOT,
                url: 'https://youtu.be/ksmw6atYu3g?t=866',
                thumb: '/custom-thumbs/26s3-r4-watkins-glen-classic-boot.jpg',
            },
            {
                ...tracks.OSCHERSLEBEN,
                url: 'https://youtu.be/vxDgY0tDTcg?t=461',
            },
            {
                ...tracks.BELLE_ISLE,
                url: 'https://youtu.be/0ZTqHBlbNug?t=460',
            },
            {
                ...tracks.TSUKUBA,
                url: 'https://youtu.be/VuDys9s_BLo?t=488',
                thumb: '/custom-thumbs/26s3-r7-tsukuba.jpg',
            },
            {
                ...tracks.NURBURGRING_GP_BES_WEC,
                url: 'https://youtu.be/gndK4H0oJmU?t=496',
            },
            {
                ...tracks.MID_OHIO,
                url: 'https://youtu.be/tHp90NYy7PQ?t=351',
            },
            {
                ...tracks.WILLOW_SPRINGS,
                url: 'https://youtu.be/X4t9hDEw9vk?t=477',
                thumb: '/custom-thumbs/26s3-r10-willow-springs.jpg',
            },
            {
                ...tracks.OULTON_PARK_INTL_NO_CHICANES,
                url: 'https://youtu.be/RdtZoPkBZkA?t=489',
            },
            {
                ...tracks.PORTLAND_NO_CHICANE,
                url: 'https://youtu.be/4WM0EDgSK0o?t=509',
            },
        ],
    },
    {
        id: '26S4',
        label: '2026 Season 4',
        startDate: '2026-09-15',
        endDate: '2026-12-01',
        youTube: [
            {
                ...tracks.MOSPORT,
                url: 'https://youtu.be/2ipbLaiMk6E?t=511',
            },
            {
                ...tracks.SUMMIT_POINT,
                url: 'https://youtu.be/KqI9CSRVrhA?t=511',
            },
            {
                ...tracks.QUALCOMM_CIRCUIT,
                url: 'https://youtu.be/aouM7ZSXnF0?t=475',
                thumb: '/custom-thumbs/26s4-r3-qualcomm-circuit.jpg',
            },
            {
                ...tracks.INDY_ROAD,
                url: 'https://youtu.be/9NO6ilV0uSY?t=477',
                thumb: '/custom-thumbs/26s4-r4-indy-road.jpg',
            },
            {
                ...tracks.SNETTERTON_200,
                url: 'https://youtu.be/Iq5pBoCxFhs?t=478',
                thumb: '/custom-thumbs/26s4-r5-snetterton-200.jpg',
            },
            {
                ...tracks.SEBRING,
                url: 'https://youtu.be/hBGWShyvEBQ?t=477',
                thumb: '/custom-thumbs/26s4-r6-sebring.jpg',
            },
            {
                ...tracks.SANDOWN,
                url: 'https://youtu.be/OwKIy4ZZuv8?t=476',
                thumb: '/custom-thumbs/26s4-r7-sandown.jpg',
            },
            {
                ...tracks.DAYTONA_ROAD,
                url: 'https://youtu.be/ei4W0C99TmM?t=488',
            },
            {
                ...tracks.SUZUKA,
                url: 'https://youtu.be/ckN047qoTlk?t=489',
            },
            {
                ...tracks.ROAD_AMERICA,
                url: 'https://youtu.be/CGwgSwhQy7w?t=487',
                thumb: '/custom-thumbs/26s4-r10-road-america.jpg',
            },
            {
                ...tracks.ZOLDER,
                url: 'https://youtu.be/rpFsMuIvRRI?t=485',
                thumb: '/custom-thumbs/26s4-r11-zolder.jpg',
            },
            {
                ...tracks.MUGELLO,
                url: 'https://youtu.be/OFo-Reyqzpg?t=482',
                thumb: '/custom-thumbs/26s4-r12-mugello.jpg',
            },
        ],
    },
    {
        id: '27S1',
        label: '2027 Season 1',
        startDate: '2026-12-15',
        endDate: '2027-03-02',
        youTube: [
            {
                ...tracks.VIR,
                url: 'https://youtu.be/U0JxPVmlJPk?t=481',
                thumb: '/custom-thumbs/27s1-r1-vir.jpg',
            },
            {
                ...tracks.BRANDS_HATCH,
            },
            {
                ...tracks.ATLANTA_2008_ROAD,
            },
            {
                ...tracks.ROAD_ATLANTA,
            },
            {
                ...tracks.THRUXTON,
            },
            {
                ...tracks.SACHSENRING,
            },
            {
                ...tracks.AUTO_CLUB_COMPETITION,
            },
            {
                ...tracks.ALGARVE,
            },
            {
                ...tracks.HOMESTEAD_MIAMI_ROAD_B,
            },
            {
                ...tracks.NURBURGRING_COMBINED_24H,
            },
            {
                ...tracks.NAVARRA,
            },
            {
                ...tracks.HERMANOS_RODRIGUEZ_GP_HISTORIC,
            },
        ],
    },
];

export default broadcasts;
