const QUAL = 'Qualifying setup';

export const ADELAIDE_STREET_CIRCUIT = {
    title: 'Adelaide Street Circuit',
    setups: {
        audi90gto: [
            {
                file: 'adelaide/26s2-Adelaide21c.sto',
            },
            {
                file: 'adelaide/dwc_26S2_Adelaide_21C_R4b.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'adelaide/Lgo26S2_Adelaide_Q82.sto',
                comment: QUAL,
            },
            {
                file: 'adelaide/Lgo26S2_Adelaide_R82.sto',
            },
            {
                file: 'adelaide/2026S2_Adelaide_3.sto',
            },
            {
                file: 'adelaide/F122_NZXT_Adelaide_1-5_Q.sto',
                comment: QUAL,
            },
            {
                file: 'adelaide/F122_NZXT_Adelaide_1-5.sto',
            },
        ],
    },
};
export const ARAGON_OUTER = {
    title: 'Aragón - Outer',
    alternateTitle: 'MotorLand Aragon - Outer',
    setups: {
        audi90gto: [
            {
                file: 'aragon/maf_aragon_24s1_q0.sto',
                comment: QUAL,
            },
            {
                file: 'aragon/maf_aragon_24s1_r1.sto',
            },
            {
                file: 'aragon/Motorland23S32.2.sto',
            },
            {
                file: 'aragon/AragonOuter-q.sto',
                comment: QUAL,
            },
            {
                file: 'aragon/AragonOuter22c.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const ARAGON_MOTORCYCLE_GP = {
    title: 'Aragón - Motorcycle Grand Prix',
    alternateTitle: 'MotorLand Aragon - Motorcycle Grand Prix',
    setups: ARAGON_OUTER.setups,
};
export const ALGARVE = {
    title: 'Algarve International Circuit - Grand Prix',
    alternateTitle: 'Portimão Circuit - Grand Prix',
    abbreviations: ['Portlmao'],
    setups: {
        audi90gto: [
            {
                file: 'algarve/maf_port_24s2_q2.sto',
                comment: QUAL,
            },
            {
                file: 'algarve/maf_port_24s2_r2.sto',
            },
            {
                file: 'algarve/A90_Sliumba_24S2_portimao_Q.sto',
                comment: QUAL,
            },
            {
                file: 'algarve/A90_Sliumba_24S2_portimao_R.sto',
            },
            {
                file: 'algarve/A90_Portimao_24S2_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'algarve/A90_Portimao_24S2_Y_Gijsen_R.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const ATLANTA_2008_ROAD = {
    title: 'EchoPark Speedway (Atlanta) - Road',
    alternateTitle: 'EchoPark Speedway (Atlanta) - Road - 2008',
    aliases: ['Atlanta Motor Speedway', 'Atlanta Road Course'],
    abbreviations: ['EchoPark', 'Echo Park', 'Atlanta Roval'],
};
export const AUTO_CLUB_COMPETITION = {
    title: 'Auto Club Speedway - Competition',
    alternateTitle: 'Fontana - Competition',
    aliases: ['Fontana', 'California Speedway'],
};
export const BARBER = {
    title: 'Barber Motorsports Park',
    setups: {
        audi90gto: [
            {
                file: 'barber/maf_barber_24s1_q2.sto',
                comment: QUAL,
            },
            {
                file: 'barber/maf_barber_24s1_r2.sto',
            },
            {
                file: 'barber/Barber_BR-GTO_24s1_Q_v3.sto',
                comment: QUAL,
            },
            {
                file: 'barber/Barber_BR-GTO_24s1_race_v3.sto',
            },
            {
                file: 'barber/barber-24S1-q.sto',
                comment: QUAL,
            },
            {
                file: 'barber/barber-24S1-r3.sto',
            },
            {
                file: 'barber/A90_Barber_24S1_Y_Gijsen_R.sto',
            },
            {
                file: 'barber/A90_Barber_24S1_Y_Gijsen_R2.sto',
            },
            {
                file: 'barber/Barber26c.sto',
            },
            {
                file: 'barber/DWC_25S4_Barber_R2.sto',
            },
            {
                file: 'barber/barber-21S3-q.sto',
                comment: QUAL,
            },
            {
                file: 'barber/barber-21S3-r4.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const BARCELONA = {
    title: 'Barcelona',
    alternateTitle: 'Circuit de Barcelona-Catalunya - Grand Prix',
    aliases: ['Montmeló'],
    setups: {
        audi90gto: [
            {
                file: 'barcelona/A90_BarcelonaH_23S1_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'barcelona/A90_BarcelonaH_23S1_Y_Gijsen_R.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const BARCELONA_HISTORIC = {
    title: 'Barcelona Historic',
    alternateTitle: 'Circuit de Barcelona-Catalunya - Historic',
    aliases: ['Montmeló'],
    setups: BARCELONA.setups,
};
export const BATHURST = {
    title: 'Bathurst',
    alternateTitle: 'Mount Panorama Circuit',
    setups: {
        audi90gto: [
            {
                file: 'bathurst/26s2-Bathurst20c.sto',
            },
            {
                file: 'bathurst/BATHURST_ON_GARBAGE_TIRE.sto',
            },
            {
                file: 'bathurst/A90_Bathurst_23S3_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'bathurst/A90_Bathurst_23S3_Y_Gijsen_R.sto',
            },
            {
                file: 'bathurst/MH_Bathurst_R_v1.sto',
            },
            {
                file: 'bathurst/MountPanorama.sto',
            },
            {
                file: 'bathurst/maf_bathurst_24s2_q0.sto',
                comment: QUAL,
            },
        ],
        nissangtpzxt: [
            {
                file: 'bathurst/2026S2_Bathurst_1q.sto',
                comment: QUAL,
            },
            {
                file: 'bathurst/F122_NZXT_Bathurst_1-5_Q.sto',
                comment: QUAL,
            },
            {
                file: 'bathurst/F122_NZXT_Bathurst_1-5.sto',
            },
            {
                file: 'bathurst/Lgo26S2_Bathurst_Q51.sto',
                comment: QUAL,
            },
            {
                file: 'bathurst/Lgo26S2_Bathurst_R42.sto',
            },
            {
                file: 'bathurst/bath_eg_R4.sto',
            },
            {
                file: 'bathurst/bath_q1.0.0.sto',
                comment: QUAL,
            },
        ],
    },
};
export const BELLE_ISLE = {
    title: 'Detroit Belle Isle',
    setups: {
        audi90gto: [
            {
                file: 'belle-isle/maf_belle_26s3_QH0.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'belle-isle/Lgo26S3_Detroit_Q80.sto',
                comment: QUAL,
            },
            {
                file: 'belle-isle/Lgo26S3_Detroit_R80.sto',
            },
            {
                file: 'belle-isle/F122_NZXT_DetroitBI_1-2_Q.sto',
                comment: QUAL,
            },
            {
                file: 'belle-isle/F122_NZXT_DetroitBI_1-2.sto',
            },
        ],
    },
};
export const BRANDS_HATCH = {
    title: 'Brands Hatch',

    setups: {
        "audi90gto": [
            {
                file: 'brands-hatch/A90_Brands_25S1_Y_Gijsen_R.sto',
            },
            {
                file: 'brands-hatch/Brands3.sto',
            },
            {
                file: 'brands-hatch/Brandshatch22c.sto',
            },
            {
                file: 'brands-hatch/DWC_25S1_BrandsGP_Q3.sto',
                comment: QUAL,
            },
            {
                file: 'brands-hatch/DWC_25S1_BrandsGP_R3.sto',
            },
            {
                file: 'brands-hatch/Silverstone_-_R_-_JDS.sto',
            },
            {
                file: 'brands-hatch/maf_brands_25s1_q5.sto',
                comment: QUAL,
            },
            {
                file: 'brands-hatch/maf_brands_25s1_r5.sto',
            },
        ],
        "nissangtpzxt": [
        ],
    }};
export const CHARLOTTE_ROVAL = {
    title: 'Charlotte - Roval',
    aliases: ['Charlotte Motor Speedway'],
    setups: {
        audi90gto: [
            {
                file: 'charlotte/maf_charlotte_23s4_q2b.sto',
                comment: QUAL,
            },
            {
                file: 'charlotte/maf_charlotte_23s4_r2b.sto',
            },
            {
                file: 'charlotte/A90_Charlotte_22S3_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'charlotte/A90_Charlotte_22S3_Y_Gijsen_R.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const COTA = {
    title: 'COTA',
    alternateTitle: 'Circuit of the Americas',
    setups: {
        audi90gto: [
            {
                file: 'cota/maf_cota_26s2_q2.sto',
                comment: QUAL,
            },
            {
                file: 'cota/maf_cota_26s2_r2.sto',
            },
            {
                file: 'cota/audrius_26s2-30c_ascQ_butCotaGears_rideheight.sto',
                comment: QUAL,
            },
            {
                file: 'cota/audrius_26s2-30c_ascR_butCotaGears_rideheight.sto',
            },
            {
                file: 'cota/A90_COTA_21S2_Y_Gijsen_R.sto',
            },
            {
                file: 'cota/26s2COTA_Q.sto',
                comment: QUAL,
            },
            {
                file: 'cota/26s2COTA_R.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'cota/F122_NZXT_COTA_1-6.sto',
            },
            {
                file: 'cota/F122_NZXT_COTA_1-3.sto',
            },
        ],
    },
};
export const DAYTONA = {
    title: 'Daytona',
    abbreviations: ['Nightona'],
    setups: {
        audi90gto: [
            {
                file: 'daytona/Daytona4.4buena.sto',
            },
            {
                file: 'daytona/maf_daytona_24s4_q1.sto',
                comment: QUAL,
            },
            {
                file: 'daytona/maf_daytona_24s4_r1.sto',
            },
            {
                file: 'daytona/nightona.sto',
            },
            {
                file: 'daytona/A90_DaytonaRC_23S1_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'daytona/A90_DaytonaRC_23S1_Y_Gijsen_R.sto',
            },
        ],
        nissangtpzxt: [            {
                file: 'daytona/Lgo26S4_Daytona_RC_Q20.sto',
                comment: QUAL,
            },
            {
                file: 'daytona/Lgo26S4_Daytona_RC_R21.sto',
            },
],
    },
};
export const DAYTONA_ROAD = {
    title: 'Daytona - Road',
    setups: DAYTONA.setups,
};
export const DAYTONA_2007_ROAD = {
    title: 'Daytona 2007 - Road',
    setups: DAYTONA.setups,
};
export const DAYTONA_NASCAR_ROAD = {
    title: 'Daytona - NASCAR Road',
    setups: DAYTONA.setups,
};
export const DONINGTON_PARK = {
    title: 'Donington Park',
    setups: {
        audi90gto: [
            {
                file: 'donington/26s2-Donington30c.sto',
            },
            {
                file: 'donington/maf_donington_26s2_r2.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'donington/2026S2 Donington National 2q.sto',
                comment: QUAL,
            },
            {
                file: 'donington/2026S2 Donington National 2.sto',
            },
            {
                file: 'donington/Lgo26S2_Donington_Nat_Q03.sto',
                comment: QUAL,
            },
            {
                file: 'donington/Lgo26S2_Donington_Nat_R03.sto',
            },
        ],
    },
};
export const FUJI_NO_CHICANE = {
    title: 'Fuji - No Chicane',
    setups: {
        audi90gto: [
            {
                file: 'fuji/JdelOlmoFujie22S4_26S1A.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const HOCKENHEIM_GP = {
    title: 'Hockenheim GP',
    alternateTitle: 'Hockenheimring Baden-Württemberg - Grand Prix',
    setups: {
        audi90gto: [
            {
                file: 'hockenheimring/Hockenheim21c.sto',
            },
            {
                file: 'hockenheimring/maf_hockenheim_25s1_q0.sto',
                comment: QUAL,
            },
            {
                file: 'hockenheimring/maf_hockenheim_25s1_r0.sto',
            },
            {
                file: 'hockenheimring/A90_Hockenheim_23S4_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'hockenheimring/A90_Hockenheim_23S4_Y_Gijsen_R.sto',
            },
            {
                file: 'hockenheimring/iB_HockOut_23s4_Q1.sto',
                comment: QUAL,
            },
            {
                file: 'hockenheimring/iB_HockOut_23s4_r1.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const HOCKENHEIM_OUTER = {
    title: 'Hockenheim - Outer',
    alternateTitle: 'Hockenheimring Baden-Württemberg - Outer',
    setups: HOCKENHEIM_GP.setups,
};
export const HOMESTEAD_MIAMI_ROAD_A = {
    title: 'Homestead Miami - Road A',
    alternateTitle: 'Homestead Miami Speedway - Road Course A',
    setups: {
        audi90gto: [
            {
                file: 'homestead/A90_HomesteadA_24S3_Y_Gijsen_R.sto',
            },
            {
                file: 'homestead/A90_Homestead_23S3_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'homestead/A90_Homestead_23S3_Y_Gijsen_R.sto',
            },
            {
                file: 'homestead/HOMESTEAD_50c.sto',
            },
            {
                file: 'homestead/maf_homesteadb_25s3_q3.sto',
                comment: QUAL,
            },
            {
                file: 'homestead/maf_homesteadb_25s3_r3.sto',
            },
            {
                file: 'homestead/homestead-22-S2-r-03.sto',
            },
            {
                file: 'homestead/homestead-23S3-r1.sto',
            },
            {
                file: 'homestead/Miami2022S2b.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const HOMESTEAD_MIAMI_ROAD_B = {
    title: 'Homestead Miami - Road B',
    alternateTitle: 'Homestead Miami Speedway - Road Course B',
    setups: HOMESTEAD_MIAMI_ROAD_A.setups,
};
export const HUNGARORING = {
    title: 'Hungaroring',
};
export const IMOLA = {
    title: 'Imola',
    alternateTitle: 'Autodromo Internazionale Enzo e Dino Ferrari',
    setups: {
        audi90gto: [
            {
                file: 'imola/Imola22c.sto',
            },
            {
                file: 'imola/JdelOlmoImola22S4D.sto',
            },
            {
                file: 'imola/maf_imola_24s1_q0.sto',
                comment: QUAL,
            },
            {
                file: 'imola/maf_imola_24s1_r0p.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const INDY_ROAD = {
    title: 'Indy - Road',
    alternateTitle: 'Indianapolis Motor Speedway - Road',
    aliases: ['IMS', 'Brickyard'],
    setups: {
        audi90gto: [
            {
                file: 'indy-road/IndyRoval20c.sto',
            },
            {
                file: 'indy-road/NX_A90GTO_IndyRoad_Q4.sto',
                comment: QUAL,
            },
            {
                file: 'indy-road/NX_A90GTO_IndyRoad_R4.sto',
            },
            {
                file: 'indy-road/maf_indy_26s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'indy-road/maf_indy_26s3_r1.sto',
            },
            {
                file: 'indy-road/maf_indy_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'indy-road/maf_indy_26s3_r0.sto',
            },
            {
                file: 'indy-road/JdelOlmoIndi23S1E.sto',
            },
        ],
        nissangtpzxt: [            {
                file: 'indy-road/2026S4_indy_rd_q03.sto',
                comment: QUAL,
            },
            {
                file: 'indy-road/2026S4_indy_rd_02.sto',
            },
            {
                file: 'indy-road/F122_NZXT_Indianapolis22_1-3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'indy-road/F122_NZXT_Indianapolis22_1-3.sto',
            },
            {
                file: 'indy-road/Lgo26S4_Indy_RC_Q60.sto',
                comment: QUAL,
            },
            {
                file: 'indy-road/Lgo26S4_Indy_RC_R60.sto',
            },
],
    },
};
export const INDY_ROAD_2009 = {
    title: 'Indy - Road 2009',
    alternateTitle: 'Indianapolis Motor Speedway - Road 2009',
    aliases: ['IMS', 'Brickyard'],
    setups: INDY_ROAD.setups,
};
export const INTERLAGOS = {
    title: 'Interlagos',
    alternateTitle: 'Autódromo José Carlos Pace',
};
export const JEREZ = {
    title: 'Jerez',
    alternateTitle: 'Circuito de Jerez - Ángel Nieto',
    setups: {
        audi90gto: [
            {
                file: 'jerez/A90_Jerez_23S4_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'jerez/A90_Jerez_23S4_Y_Gijsen_R.sto',
            },
            {
                file: 'jerez/DWC_23S2_Jerez_R2.sto',
            },
            {
                file: 'jerez/IH-Jerez.sto',
            },
            {
                file: 'jerez/A90_23S1w13_jerez_andreas.sto',
            },
            {
                file: 'jerez/JdelOlmoAudiJerez23S2RACE.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const JEREZ_MOTO = {
    title: 'Jerez - Moto',
    alternateTitle: 'Circuito de Jerez - Ángel Nieto - Moto',
    setups: JEREZ.setups,
};
export const LAGUNA_SECA = {
    title: 'Laguna Seca',
    aliases: ['WeatherTech Raceway', 'Mazda Raceway'],
    setups: {
        audi90gto: [
            {
                file: 'laguna-seca/26s2-LagunaSeca500.sto',
            },
            {
                file: 'laguna-seca/KB_2022-S2_Laguna_seca_Race.sto',
            },
            {
                file: 'laguna-seca/maf_laguna_24s4_q1.sto',
                comment: QUAL,
            },
            {
                file: 'laguna-seca/maf_laguna_24s4_r1.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'laguna-seca/F122_NZXT_LagunaSeca_1-5_Q.sto',
                comment: QUAL,
            },
            {
                file: 'laguna-seca/F122_NZXT_LagunaSeca_1-5_R.sto',
            },
            {
                file: 'laguna-seca/2026S2_Laguna_Dry_2q.sto',
                comment: QUAL,
            },
            {
                file: 'laguna-seca/Lgo26S2_Laguna_Seca_Q04.sto',
                comment: QUAL,
            },
            {
                file: 'laguna-seca/Lgo26S2_Laguna_Seca_R04.sto',
            },
        ],
    },
};
export const LE_MANS = {
    title: 'Le Mans',
    alternateTitle: 'Circuit des 24 Heures du Mans',
    aliases: ['Circuit de la Sarthe'],
};
export const LE_MANS_HISTORIC = {
    title: 'Le Mans Historic',
    alternateTitle: 'Circuit des 24 Heures du Mans - Historic',
    aliases: ['Circuit de la Sarthe'],
    setups: {
        audi90gto: [
            {
                file: 'lemans/A90_23S3_LeMansH_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'lemans/A90_23S3_LeMansH_Y_Gijsen_R.sto',
            },
            {
                file: 'lemans/A90_kb_lemans_q.sto',
                comment: QUAL,
            },
            {
                file: 'lemans/A90_kb_lemans_r.sto',
            },
            {
                file: 'lemans/GTO_LeMans_H_Q5.sto',
                comment: QUAL,
            },
            {
                file: 'lemans/GTO_LeMans_H_R1.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const LIME_ROCK = {
    title: 'Lime Rock Park - GP',
    abbreviations: ['LRP'],
    setups: {
        audi90gto: [
            {
                file: 'lime-rock/26s2-Limerock30c.sto',
            },
            {
                file: 'lime-rock/A90_LimeRockC_21S2_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'lime-rock/A90_LimeRockC_21S2_Y_Gijsen_R.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'lime-rock/2026S2_Lime_Rock_Dry_1.sto',
            },
            {
                file: 'lime-rock/F122_NZXT_LimeRock_1-2.sto',
            },
            {
                file: 'lime-rock/Lgo26S2_LRP_Q80.sto',
                comment: QUAL,
            },
            {
                file: 'lime-rock/Lgo26S2_LRP_R81.sto',
            },
        ],
    },
};
export const LIME_ROCK_CLASSIC = {
    title: 'Lime Rock Park - Classic',
    setups: LIME_ROCK.setups,
};
export const LIME_ROCK_WEST_BEND = {
    title: 'Lime Rock Park - West Bend Chicane',
    setups: LIME_ROCK.setups,
};
export const LONG_BEACH = {
    title: 'Long Beach',
    abbreviations: ['LB'],
    setups: {
        audi90gto: [
            {
                file: 'long-beach/26S2-JK-LongBeach_Q.sto',
                comment: QUAL,
            },
            {
                file: 'long-beach/26S2-JK-LongBeach.sto',
            },
            {
                file: 'long-beach/26s2-LongBeach34c_HDF.sto',
            },
            {
                file: 'long-beach/LongBeach_2026.sto',
            },
            {
                file: 'long-beach/maf_longbeach_25s2_q4.sto',
                comment: QUAL,
            },
            {
                file: 'long-beach/maf_longbeach_25s2_r4.sto',
            },
            {
                file: 'long-beach/A90_23S4_LongBeach_Y_Gijsen_R.sto',
            },
            {
                file: 'long-beach/A90_23S4_LongBeach_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
        ],
        nissangtpzxt: [
            {
                file: 'long-beach/Lgo26S2_Long_Beach_Q92.sto',
                comment: QUAL,
            },
            {
                file: 'long-beach/Lgo26S2_Long_Beach_R82.sto',
            },
            {
                file: 'long-beach/longbeachQ.sto',
                comment: QUAL,
            },
            {
                file: 'long-beach/longbeachR70.sto',
            },
        ],
    },
};
export const MAGNY_COURS = {
    title: 'Magny-Cours',
    aliases: ['Circuit de Nevers Magny-Cours'],
    setups: {
        audi90gto: [
            {
                file: 'magny-cours/A90_23S1_Magny_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'magny-cours/A90_23S1_Magny_Y_Gijsen_R.sto',
            },
            {
                file: 'magny-cours/A90_23S1_magnycours_andreas_Rtues.sto',
            },
            {
                file: 'magny-cours/JdelOlmoMagnyCourse23S1C.sto',
            },
            {
                file: 'magny-cours/KB_2023-S1_Magny_Cours.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const HERMANOS_RODRIGUEZ_NATIONAL_HISTORIC = {
    title: 'Autódromo Hermanos Rodríguez - National Historic',
    alternateTitle: 'Mexico City - National Historic',
};
export const HERMANOS_RODRIGUEZ_GP_HISTORIC = {
    title: 'Autódromo Hermanos Rodríguez - Grand Prix Historic',
    alternateTitle: 'Mexico City - Grand Prix Historic',
};
export const MIAMI_INTERNATIONAL_AUTODROME = {
    title: 'Miami International Autodrome - Grand Prix',
    aliases: ['MIA'],
    setups: {
        audi90gto: [
            {
                file: 'mia/26s2-MIA46c_03.sto',
            },
            {
                file: 'mia/26s2-MIA46c.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'mia/F122_NZXT_MiamiF1_1-3.sto',
            },
            {
                file: 'mia/Lgo26S2_Miami_GP_Q01.sto',
                comment: QUAL,
            },
            {
                file: 'mia/Lgo26S2_Miami_GP_R02.sto',
            },
        ],
    },
};
export const MID_OHIO = {
    title: 'Mid-Ohio',
    setups: {
        audi90gto: [
            {
                file: 'mid-ohio/maf_midohio_26s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'mid-ohio/maf_midohio_26s3_r1.sto',
            },
            {
                file: 'mid-ohio/audrius_Mid-Ohio30c_24s4_asc26s3.sto',
            },
            {
                file: 'mid-ohio/A90_MidOhio_25S3_Y_Gijsen_R.sto',
            },
            {
                file: 'mid-ohio/JdelOlmoAudiMidOhio23S1d_25S3.sto',
            },
            {
                file: 'mid-ohio/maf_midohio_24s4_q1.sto',
                comment: QUAL,
            },
            {
                file: 'mid-ohio/maf_midohio_24s4_r1.sto',
            },
            {
                file: 'mid-ohio/A90_MidOhio_23S1_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'mid-ohio/A90_MidOhio_23S1_Y_Gijsen_R.sto',
            },
            {
                file: 'mid-ohio/maf_midohio_24s4_q0.sto',
                comment: QUAL,
            },
            {
                file: 'mid-ohio/maf_midohio_24s4_r0.sto',
            },
            {
                file: 'mid-ohio/Mid-Ohio30c.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'mid-ohio/Lgo26S3_MidOhio_Full_Q91.sto',
                comment: QUAL,
            },
            {
                file: 'mid-ohio/Lgo26S3_MidOhio_Full_R91.sto',
            },
            {
                file: 'mid-ohio/F122_NZXT_Mid-Ohio_1-4_Q.sto',
                comment: QUAL,
            },
            {
                file: 'mid-ohio/F122_NZXT_Mid-Ohio_1-4.sto',
            },
        ],
    },
};
export const MID_OHIO_CHICANE = {
    title: 'Mid-Ohio - Chicane',
};
export const MISANO = {
    title: 'Misano World Circuit Marco Simoncelli - Grand Prix',
    setups: {
        audi90gto: [
            {
                file: 'misano/26s2-Misano45c.sto',
            },
            {
                file: 'misano/A90_Misano_24S2_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'misano/A90_Misano_24S2_Y_Gijsen_R.sto',
            },
            {
                file: 'misano/maf_misano_24s2_q3.sto',
                comment: QUAL,
            },
            {
                file: 'misano/maf_misano_24s2_r3.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'misano/Lgo26S2_Misano_GP_Q81.sto',
                comment: QUAL,
            },
            {
                file: 'misano/Lgo26S2_Misano_GP_R81.sto',
            },
        ],
    },
};
export const MONTREAL = {
    title: 'Montreal',
    alternateTitle: 'Circuit Gilles Villeneuve',
    setups: {
        audi90gto: [
            {
                file: 'montreal/A90_Montreal_24S1_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'montreal/A90_Montreal_24S1_Y_Gijsen_R.sto',
            },
            {
                file: 'montreal/JdelOlmoAudiVilleneuve23S2.sto',
            },
            {
                file: 'montreal/KB_Montreal_23_v1.sto',
            },
            {
                file: 'montreal/maf_montreal_24s1_q1.sto',
                comment: QUAL,
            },
            {
                file: 'montreal/maf_montreal_24s1_r1.sto',
            },
            {
                file: 'montreal/Montreal_BR-GTO_v2-race.sto',
            },
            {
                file: 'montreal/Montreal_23_v1.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const MONZA = {
    title: 'Monza',
    alternateTitle: 'Autodromo Nazionale Monza',
};
export const MONZA_WITHOUT_FIRST_CHICANE = {
    title: 'Monza without first chicane',
    alternateTitle: 'Autodromo Nazionale Monza - GP without first chicane',
};
export const MONZA_COMBINED_WITHOUT_FIRST_CHICANE = {
    title: 'Monza - Combined without first chicane',
    alternateTitle: 'Autodromo Nazionale di Monza - Combined without first chicane',
};
export const MOSPORT = {
    title: 'Canadian Tire Motorsport Park',
    alternateTitle: "CTMP 'Mosport'",
    abbreviations: ['Mosporteh'],
    setups: {
        audi90gto: [
            {
                file: 'ctmp/A90_Mosport__25S3_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'ctmp/A90_Mosport__25S3_Y_Gijsen_R.sto',
            },
            {
                file: 'ctmp/Mosporteh26c.sto',
            },
            {
                file: 'ctmp/asc_mosport_26s4_q1b.sto',
                comment: QUAL,
            },
            {
                file: 'ctmp/asc_mosport_26s4_r1b.sto',
            },
            {
                file: 'ctmp/maf_mosport_26s4_q0.sto',
                comment: QUAL,
            },
            {
                file: 'ctmp/maf_mosport_26s4_r0.sto',
            },
        ],
        nissangtpzxt: [            {
                file: 'ctmp/2026S4_Mosport_B_3.sto',
            },
            {
                file: 'ctmp/F122_NZXT_Mosport_1-7.sto',
            },
            {
                file: 'ctmp/Lgo26S4_Mosport_Q60.sto',
                comment: QUAL,
            },
            {
                file: 'ctmp/Lgo26S4_Mosport_R61.sto',
            },
],
    },
};
export const MUGELLO = {
    title: 'Mugello',
    alternateTitle: 'Autodromo Internazionale del Mugello - Grand Prix',
    setups: {
        audi90gto: [
            {
                file: 'mugello/26s4-Mugello19c.sto',
            },
            {
                file: 'mugello/JdelOlmoAudiMugello25S4.sto',
            },
            {
                file: 'mugello/maf_mugello_25s1_q1.sto',
                comment: QUAL,
            },
            {
                file: 'mugello/maf_mugello_25s1_r1.sto',
            },
            {
                file: 'mugello/mugelloQ.sto',
                comment: QUAL,
            },
            {
                file: 'mugello/mugello.sto',
            },
            {
                file: 'mugello/Mugello_BR-GTO_v3.1_Q.sto',
                comment: QUAL,
            },
        ],
        nissangtpzxt: [
            {
                file: 'mugello/Lgo26S4_Mugello_Q50.sto',
                comment: QUAL,
            },
            {
                file: 'mugello/Lgo26S4_Mugello_R50.sto',
            },
            {
                file: 'mugello/maf_mugello_26s4_q0.sto',
                comment: QUAL,
            },
            {
                file: 'mugello/maf_mugello_26s4_r0.sto',
            },
            {
                file: 'mugello/mugelloQ5.sto',
                comment: QUAL,
            },
            {
                file: 'mugello/mugelloR5.sto',
            },
            {
                file: 'mugello/F122_NZXT_Mugello_1-6asgmod.sto',
            },
        ],
    },
};
export const NAVARRA = {
    title: 'Circuito de Navarra',

    setups: {
        "audi90gto": [
            {
                file: 'navarra/Navarra22c.sto',
            },
            {
                file: 'navarra/Navarra_weird_gearing.sto',
            },
        ],
        "nissangtpzxt": [
        ],
    }};
export const NORDSCHLEIFE_INDUSTRIEFAHRTEN = {
    title: 'Nordschleife - Industriefahrten',
    alternateTitle: 'Nürburgring Nordschleife - Industriefahrten',
};
export const NURBURGRING_COMBINED_24H = {
    title: 'Nürburgring Combined - 24H',
    aliases: ['Nordschleife', 'Green Hell'],
};
export const NURBURGRING_COMBINED_GESAMTSTRECKE_VLN = {
    title: 'Nürburgring Combined - Gesamtstrecke VLN',
    aliases: ['Nordschleife', 'Green Hell', 'NLS'],
};
export const NURBURGRING_GP = {
    title: 'Nürburgring GP',
    abbreviations: ['NurbGP', 'NurburgGP'],
    setups: {
        audi90gto: [
            {
                file: 'nurburgring-gp/maf_nurbgp_26s3_q2.sto',
                comment: QUAL,
            },
            {
                file: 'nurburgring-gp/maf_nurbgp_26s3_r2.sto',
            },
            {
                file: 'nurburgring-gp/A90_NurbGP_24S1_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'nurburgring-gp/A90_NurbGP_24S1_Y_Gijsen_R.sto',
            },
            {
                file: 'nurburgring-gp/maf_nurbgp_24s1_q1.sto',
                comment: QUAL,
            },
            {
                file: 'nurburgring-gp/maf_nurbgp_24s1_r1.sto',
            },
            {
                file: 'nurburgring-gp/NurbGP_BR-GTO_Q_v1.2.sto',
                comment: QUAL,
            },
            {
                file: 'nurburgring-gp/NurbGP_BR-GTO_race_v1.2.sto',
            },
            {
                file: 'nurburgring-gp/nurburgring-gp-22S3_andreas.sto',
            },
            {
                file: 'nurburgring-gp/nurburgring-gp-22S3_JavierNurg4.1.sto',
            },
        ],
        nissangtpzxt: [            {
                file: 'nurburgring-gp/F122_NZXT_NurburgGP_1-2.sto',
            },
            {
                file: 'nurburgring-gp/Lgo26S3_Nur_BES_WEC_Q71.sto',
                comment: QUAL,
            },
            {
                file: 'nurburgring-gp/Lgo26S3_Nur_BES_WEC_R71.sto',
            },
],
    },
};
export const NURBURGRING_GP_BES_WEC = {
    title: 'Nürburgring GP BES/WEC',
    setups: NURBURGRING_GP.setups,
};
export const NURBURGRING_GP_WITHOUT_ARENA = {
    title: 'Nürburgring GP without arena',
    setups: NURBURGRING_GP.setups,
};
export const OKAYAMA = {
    title: 'Okayama',
    aliases: ['Okayama International Circuit', 'TI Circuit Aida'],
    setups: {
        audi90gto: [
            {
                file: 'okayama/Okayama_BR-GTO_race_v1.2.sto',
            },
            {
                file: 'okayama/A90_Okayama_24S1_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'okayama/A90_Okayama_24S1_Y_Gijsen_R.sto',
            },
            {
                file: 'okayama/maf_okayama_24s1_q2.sto',
                comment: QUAL,
            },
            {
                file: 'okayama/maf_okayama_24s1_r2.sto',
            },
            {
                file: 'okayama/A90 - 22S4 - Okayama - J Del Olmo - R.sto',
            },
            {
                file: 'okayama/A90 - 22S4 - Okayama - J Leskela - Q.sto',
                comment: QUAL,
            },
            {
                file: 'okayama/A90 - 22S4 - Okayama - J Leskela - R2.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const ORAN_PARK = {
    title: 'Oran Park',
};
export const OSCHERSLEBEN = {
    title: 'Oschersleben',
    aliases: ['Motorsport Arena Oschersleben'],
    abbreviations: ['Oscher'],
    setups: {
        audi90gto: [
            {
                file: 'oschersleben/DWC_26S3_Oscher_Q3.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/DWC_26S3_Oscher_R3.sto',
            },
            {
                file: 'oschersleben/maf_oschers_26s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/maf_oschers_26s3_r1.sto',
            },
            {
                file: 'oschersleben/A90_Oschersleben_26S3_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/A90_Oschersleben_26S3_Y_Gijsen_R.sto',
            },
            {
                file: 'oschersleben/DWC_26S3_Oscher_Q2.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/DWC_26S3_Oscher_R2.sto',
            },
            {
                file: 'oschersleben/Oschersleben_2026.sto',
            },
            {
                file: 'oschersleben/maf_oschers_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/maf_oschers_26s3_r0.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'oschersleben/Lgo26S3_Oschersleben_Q62.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/Lgo26S3_Oschersleben_R62.sto',
            },
            {
                file: 'oschersleben/FRM_Oschersleben_26s3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/FRM_Oschersleben_26s3_R.sto',
            },
            {
                file: 'oschersleben/Lgo26S3_Oschersleben_Q81.sto',
                comment: QUAL,
            },
            {
                file: 'oschersleben/Lgo26S3_Oschersleben_R82.sto',
            },
        ],
    },
};
export const OULTON_PARK_INTL_WOUT_HISLOP = {
    title: 'Oulton Park - Intl w/out Hislop',
};
export const OULTON_PARK_INTL_NO_CHICANES = {
    title: 'Oulton Park - Intl w/no Chicanes',
    abbreviations: ['OultonLongNC'],
    setups: {
        audi90gto: [
            {
                file: 'oulton-park-intl-no-chicanes/maf_oulton_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'oulton-park-intl-no-chicanes/maf_oulton_26s3_r0.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'oulton-park-intl-no-chicanes/F122_NZXT_OultonLongNC_1-3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'oulton-park-intl-no-chicanes/F122_NZXT_OultonLongNC_1-3.sto',
            },
            {
                file: 'oulton-park-intl-no-chicanes/Lgo26S3_Oulton_NoCh_Q60.sto',
                comment: QUAL,
            },
            {
                file: 'oulton-park-intl-no-chicanes/Lgo26S3_Oulton_NoCh_R61.sto',
            },
        ],
    },
};
export const PHILLIP_ISLAND = {
    title: 'Phillip Island',
    abbreviations: ['PI'],
    setups: {
        audi90gto: [
            {
                file: 'phillip-island/DWC_26S3_PI_Q5.sto',
                comment: QUAL,
            },
            {
                file: 'phillip-island/DWC_26S3_PI_R5.sto',
            },
            {
                file: 'phillip-island/maf_phillip_26s3_q3.sto',
                comment: QUAL,
            },
            {
                file: 'phillip-island/maf_phillip_26s3_r3.sto',
            },
            {
                file: 'phillip-island/DWC_26S3_PI_Q4a.sto',
                comment: QUAL,
            },
            {
                file: 'phillip-island/DWC_26S3_PI_R4.sto',
            },
            {
                file: 'phillip-island/maf_phillip_26s3_q2.sto',
                comment: QUAL,
            },
            {
                file: 'phillip-island/maf_phillip_26s3_r2.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'phillip-island/F122_NZXT_PhilipIsland_1-3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'phillip-island/F122_NZXT_PhilipIsland_1-3.sto',
            },
            {
                file: 'phillip-island/Lgo26S3_Phillip_Island_Q55.sto',
                comment: QUAL,
            },
            {
                file: 'phillip-island/Lgo26S3_Phillip_Island_R55.sto',
            },
        ],
    },
};
export const POCONO_RACEWAY_2009_INTERNATIONAL = {
    title: 'Pocono Raceway - 2009 - International',
    abbreviations: ['PoconoRoadL'],
};
export const PORTLAND = {
    title: 'Portland International Raceway',
    aliases: ['PIR'],
    setups: {
        audi90gto: [
            {
                file: 'portland/A90_Portland_26S3_Y_Gijsen_R.sto',
            },
            {
                file: 'portland/maf_portland_26s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'portland/maf_portland_26s3_r1.sto',
            },
            {
                file: 'portland/A90_Portland_25S3_Y_Gijsen_R.sto',
            },
            {
                file: 'portland/maf_portland_25s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'portland/maf_portland_25s3_r1.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'portland/F122_NZXT_Portland_1-7B.sto',
            },
            {
                file: 'portland/Lgo26S3_Portland_Q43.sto',
                comment: QUAL,
            },
            {
                file: 'portland/Lgo26S3_Portland_R43.sto',
            },
        ],
    },
};
export const PORTLAND_NO_CHICANE = {
    title: 'Portland International Raceway - No Chicane',
    aliases: ['PIR'],
    setups: PORTLAND.setups,
};
export const PHOENIX_2008_OVAL = {
    title: 'Phoenix Oval',
    alternateTitle: 'Phoenix Raceway 2008 - Oval',
    aliases: ['ISM Raceway'],
};
export const QUALCOMM_CIRCUIT = {
    title: 'Qualcomm Circuit',
    alternateTitle: 'Qualcomm Circuit (Naval Base Coronado)',
    setups: {
        audi90gto: [            {
                file: 'qualcomm-circuit/maf_qualcomm_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'qualcomm-circuit/maf_qualcomm_26s3_r0.sto',
            },
],
        nissangtpzxt: [
            {
                file: 'qualcomm-circuit/F122_NZXT_Qualcomm_1-3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'qualcomm-circuit/F122_NZXT_Qualcomm_1-3.sto',
            },
            {
                file: 'qualcomm-circuit/Lgo26S4_Qualcomm_Q02.sto',
                comment: QUAL,
            },
            {
                file: 'qualcomm-circuit/Lgo26S4_Qualcomm_R02.sto',
            },
            {
                file: 'qualcomm-circuit/F122_NZXT_Qualcomm_1-2.sto',
            },
            {
                file: 'qualcomm-circuit/Lgo26S4_Qualcomm_Q01.sto',
                comment: QUAL,
            },
            {
                file: 'qualcomm-circuit/Lgo26S4_Qualcomm_R01.sto',
            },
        ],
    },
};
export const RED_BULL_RING = {
    title: 'Red Bull Ring',
    aliases: ['Spielberg', 'A1-Ring', 'Österreichring'],
    abbreviations: ['RBR', 'RBRing', 'A1Ring'],
};
export const ROAD_AMERICA = {
    title: 'Road America',
    aliases: ['Elkhart Lake'],
    abbreviations: ['RoadAm', 'Ramerica', 'RAm'],
    setups: {
        audi90gto: [
            {
                file: 'road-america/26s4-RoadAmerica27cQ.sto',
                comment: QUAL,
            },
            {
                file: 'road-america/26s4-RoadAmerica27c.sto',
            },
            {
                file: 'road-america/JdelOlmoAudiRoadAmerica23S2C_25S4.sto',
            },
            {
                file: 'road-america/maf_roadam_24s2_q2.sto',
                comment: QUAL,
            },
            {
                file: 'road-america/maf_roadam_24s2_r4.sto',
            },
            {
                file: 'road-america/A90_RoadAmerica_24S2_Y_Gijsen_R60_asc4r24s4.sto',
            },
            {
                file: 'road-america/A90_RoadAmerica_25S2_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'road-america/A90_RoadAmerica_25S2_Y_Gijsen_R500.sto',
            },
        ],
        nissangtpzxt: [            {
                file: 'road-america/F122_NZXT_RoadAmerica_2-1_Q.sto',
                comment: QUAL,
            },
            {
                file: 'road-america/F122_NZXT_RoadAmerica_2-2.sto',
            },
            {
                file: 'road-america/Lag500.sto',
            },
],
    },
};
export const ROAD_AMERICA_500 = {
    title: 'Road America 500',
    abbreviations: ['RA500'],
    setups: {
        audi90gto: [
            {
                file: 'road-america/maf_RA500_24s2_R.sto',
                comment: 'RA500 setup',
            },
            {
                file: 'road-america/RA500_2023_1.2_120L_RACE_1.sto',
                comment: 'RA500 setup',
            },
            {
                file: 'road-america/A90_RoadAmerica_24S2_Y_Gijsen_R500.sto',
                comment: 'RA500 setup',
            },
            ...ROAD_AMERICA.setups.audi90gto,
        ],
        nissangtpzxt: [],
    },
};
export const ROAD_ATLANTA = {
    title: 'Road Atlanta',
    aliases: ['Michelin Raceway'],
    abbreviations: ['RAtlanta', 'RAtl', 'Road Atl'],
    setups: {
        audi90gto: [
            {
                file: 'road-atlanta/DWC_26S2_RAtl_R1b.sto',
            },
            {
                file: 'road-atlanta/RoadAtlanta23S3D2.sto',
            },
            {
                file: 'road-atlanta/A90 - 22S4 - RoadAtlanta - J Del Olmo - R.sto',
            },
            {
                file: 'road-atlanta/A90 - 22S4 - RoadAtlanta - Y Gijsen - 221129 - R.sto',
            },
            {
                file: 'road-atlanta/A90_RoadAtlanta_23S3__Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'road-atlanta/26s2-RoadAtlanta26c_Q.sto',
                comment: QUAL,
            },
            {
                file: 'road-atlanta/26s2-RoadAtlanta26c.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'road-atlanta/Lgo26S2_Road_Atlanta_Q81.sto',
                comment: QUAL,
            },
            {
                file: 'road-atlanta/Lgo26S2_Road_Atlanta_R81.sto',
            },
            {
                file: 'road-atlanta/2026S2_RAtlanta_5.sto',
            },
            {
                file: 'road-atlanta/F122_NZXT_RoadAtlanta_1-6_Q_asgmod.sto',
                comment: QUAL,
            },
            {
                file: 'road-atlanta/F122_NZXT_RoadAtlanta_1-6_R_asgmod.sto',
            },
            {
                file: 'road-atlanta/roadatlantaR2b.sto',
            },
        ],
    },
};
export const SACHSENRING = {
    title: 'Sachsenring',
};
export const SANDOWN = {
    title: 'Sandown',
    alternateTitle: 'Sandown International Motor Raceway',

    setups: {
        "audi90gto": [
            {
                file: 'sandown/maf_sandown_26s4_q0.sto',
                comment: QUAL,
            },
            {
                file: 'sandown/maf_sandown_26s4_r0.sto',
            },
        ],
        "nissangtpzxt": [
            {
                file: 'sandown/2026S4_sandown_02.sto',
            },
            {
                file: 'sandown/Lgo26S4_Sandown_Q72.sto',
                comment: QUAL,
            },
            {
                file: 'sandown/Lgo26S4_Sandown_R72.sto',
            },
        ],
    }};
export const SEBRING = {
    title: 'Sebring',
    aliases: ['Sebring International Raceway'],
    setups: {
        audi90gto: [
            {
                file: 'sebring/JdelOlmoAudiSebring25S4.sto',
            },
            {
                file: 'sebring/maf_sebring_23s3_r.sto',
            },
            {
                file: 'sebring/maf_sebring_23s4_q3p.sto',
                comment: QUAL,
            },
            {
                file: 'sebring/maf_sebring_23s4_q3.sto',
                comment: QUAL,
            },
            {
                file: 'sebring/maf_sebring_23s4_r3.sto',
            },
            {
                file: 'sebring/DWC_26S2W13_Sebring_R1wet.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'sebring/F122_NZXT_Sebring_2-1_Q.sto',
                comment: QUAL,
            },
            {
                file: 'sebring/F122_NZXT_Sebring_2-1.sto',
            },
            {
                file: 'sebring/Lgo26S4_Sebring_Q60.sto',
                comment: QUAL,
            },
            {
                file: 'sebring/Lgo26S4_Sebring_R61.sto',
            },
            {
                file: 'sebring/F122_NZXT_Sebring_1-6.sto',
            },
            {
                file: 'sebring/F122_NZXT_Sebring_1-7asgmod.sto',
            },
            {
                file: 'sebring/Sebring34c_R2.sto',
            },
        ],
    },
};
export const SILVERSTONE_GP = {
    title: 'Silverstone - Grand Prix',
};
export const SILVERSTONE_INTERNATIONAL = {
    title: 'Silverstone - International',
};
export const SILVERSTONE_2008_HISTORICAL_GP = {
    title: 'Silverstone 2008 - Historical Grand Prix',
    setups: {
        audi90gto: [
            {
                file: 'silverstone-2008/maf_silver_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'silverstone-2008/maf_silver_26s3_r0.sto',
            },
            {
                file: 'silverstone-2008/silvoHistoric_quali_izzydok.sto',
                comment: QUAL,
            },
            {
                file: 'silverstone-2008/silvoHistoric_race_izzydok.sto',
            },
            {
                file: 'silverstone-2008/A90_23S2_Silverstone08H_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'silverstone-2008/A90_23S2_Silverstone08H_Y_Gijsen_R.sto',
            },
            {
                file: 'silverstone-2008/A90_-_22S3_-_Silverstone_H_-_Y_Gijsen_-_220719_-_R.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'silverstone-2008/2026S2_Silverstone_historic_1q.sto',
                comment: QUAL,
            },
            {
                file: 'silverstone-2008/2026S2_Silverstone_historic_1.sto',
            },
            {
                file: 'silverstone-2008/F122_NZXT_SilverstoneH_1-5_Q.sto',
                comment: QUAL,
            },
            {
                file: 'silverstone-2008/F122_NZXT_SilverstoneH_1-5.sto',
            },
            {
                file: 'silverstone-2008/Lgo26S3_Silverstone_Hist_Q52.sto',
                comment: QUAL,
            },
            {
                file: 'silverstone-2008/Lgo26S3_Silverstone_Hist_R52.sto',
            },
        ],
    },
};
export const SNETTERTON_200 = {
    title: 'Snetterton 200',
    alternateTitle: 'Snetterton Circuit - 200',
    setups: {
        "audi90gto": [
            {
                file: 'snetterton/26s4-Snetterton21c.sto',
            },
            {
                file: 'snetterton/asc_snet_26s4_r1_esports.sto',
            },
            {
                file: 'snetterton/maf_snet_26s4_q0.sto',
                comment: QUAL,
            },
            {
                file: 'snetterton/maf_snet_26s4_r0.sto',
            },
            {
                file: 'snetterton/maf_snet_24s3_r2.sto',
            },
        ],
        "nissangtpzxt": [
            {
                file: 'snetterton/Lgo26S4_Snetterton_200_Q61.sto',
                comment: QUAL,
            },
            {
                file: 'snetterton/Lgo26S4_Snetterton_200_R61.sto',
            },
        ],
    }};
export const ST_PETERSBURG = {
    title: 'St. Petersburg - Grand Prix',
    abbreviations: ['StPete'],
    setups: {
        audi90gto: [
            {
                file: 'st-petersburg/DWC_26S3_StPete_Q3.sto',
                comment: QUAL,
            },
            {
                file: 'st-petersburg/DWC_26S3_StPete_R3.sto',
            },
            {
                file: 'st-petersburg/maf_stpete_26s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'st-petersburg/maf_stpete_26s3_r1.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'st-petersburg/Lgo26S3_St_Petersburg__Q80.sto',
                comment: QUAL,
            },
            {
                file: 'st-petersburg/Lgo26S3_St_Petersburg__R81.sto',
            },
            {
                file: 'st-petersburg/petersburgQ.sto',
                comment: QUAL,
            },
            {
                file: 'st-petersburg/petersburgR.sto',
            },
        ],
    },
};
export const SONOMA = {
    title: 'Sonoma',
    aliases: ['Sears Point', 'Infineon Raceway'],
    setups: {
        audi90gto: [
            {
                file: 'sonoma/JdelOlmoAudiSonoma_26S1C.sto',
            },
            {
                file: 'sonoma/Sonoma22c.sto',
            },
            {
                file: 'sonoma/maf_sonoma_26s1_q0.sto',
                comment: QUAL,
            },
            {
                file: 'sonoma/maf_sonoma_26s1_r0.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const SONOMA_CUP = {
    title: 'Sonoma - Cup',
    aliases: ['Sears Point', 'Infineon Raceway'],
};
export const SONOMA_CUP_LONG = {
    title: 'Sonoma - Cup Long',
    aliases: ['Sears Point', 'Infineon Raceway'],
};
export const SONOMA_NASCAR_LONG = {
    title: 'Sonoma - NASCAR Long',
    aliases: ['Sears Point', 'Infineon Raceway'],
};
export const SPA_CLASSIC_PITS = {
    title: 'Spa',
    alternateTitle: 'Circuit de Spa-Francorchamps - Classic Pits',
    setups: {
        audi90gto: [
            {
                file: 'spa/26s2-Spa36c_Q.sto',
                comment: QUAL,
            },
            {
                file: 'spa/26s2-Spa36c.sto',
            },
            {
                file: 'spa/26s2-Spa_DoningtonmodifiedQ.sto',
                comment: QUAL,
            },
            {
                file: 'spa/26s2-Spa_DoningtonmodifiedR.sto',
            },
            {
                file: 'spa/maf_spa_r326.sto',
            },
            {
                file: 'spa/maf_spa_r3.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'spa/Lgo26S2_Spa_Q50.sto',
                comment: QUAL,
            },
            {
                file: 'spa/Lgo26S2_Spa_R50.sto',
            },
        ],
    },
};
export const SPA_ENDURANCE_PITS = {
    title: 'Spa',
    alternateTitle: 'Circuit de Spa-Francorchamps - Endurance Pits',
    setups: { ...SPA_CLASSIC_PITS.setups },
};
export const SPA_GRAND_PRIX_PITS = {
    title: 'Spa',
    alternateTitle: 'Circuit de Spa-Francorchamps - Grand Prix Pits',
    setups: { ...SPA_CLASSIC_PITS.setups },
};
export const SUMMIT_POINT = {
    title: 'Summit Point',
    setups: {
        audi90gto: [
            {
                file: 'summit-point/A90_SummitPoint_25S2_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'summit-point/A90_SummitPoint_25S2_Y_Gijsen_R.sto',
            },
            {
                file: 'summit-point/JdelOlmoSummitPointR.sto',
            },
            {
                file: 'summit-point/maf_summit_25s2_q1.sto',
                comment: QUAL,
            },
            {
                file: 'summit-point/maf_summit_25s2_r1.sto',
            },
            {
                file: 'summit-point/maf_summit_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'summit-point/maf_summit_26s3_r0.sto',
            },
        ],
        nissangtpzxt: [            {
                file: 'summit-point/F122_NZXT_Summit_1-3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'summit-point/F122_NZXT_Summit_1-3.sto',
            },
            {
                file: 'summit-point/Lgo26S4_Summit_Point_Q60.sto',
                comment: QUAL,
            },
            {
                file: 'summit-point/Lgo26S4_Summit_Point_R61.sto',
            },
],
    },
};
export const SUZUKA = {
    title: 'Suzuka',
    setups: {
        audi90gto: [
            {
                file: 'suzuka/JdelOlmoAudiSuzuka25S3.sto',
            },
            {
                file: 'suzuka/Suzuka_2026.sto',
            },
            {
                file: 'suzuka/maf_suzuka_25s3_r0.sto',
            },
            {
                file: 'suzuka/A90_Suzuka_23S4_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'suzuka/A90_Suzuka_23S4_Y_Gijsen_R.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'suzuka/F122_NZXT_Suzuka_1-3_Q.sto',
                comment: QUAL,
            },
            {
                file: 'suzuka/F122_NZXT_Suzuka_1-3.sto',
            },
            {
                file: 'suzuka/Lgo26S4_Suzuka_Q70.sto',
                comment: QUAL,
            },
            {
                file: 'suzuka/Lgo26S4_Suzuka_R71.sto',
            },
        ],
    },
};
export const THE_BEND_GT_CIRCUIT = {
    title: 'The Bend',
    alternateTitle: 'Shell V-Power Motorsport Park at The Bend - GT Circuit',
    abbreviations: ['SVPMPTB'],
    setups: {
        audi90gto: [],
        nissangtpzxt: [],
    },
};
export const THRUXTON = {
    title: 'Thruxton Circuit',
    setups: {
        audi90gto: [
            {
                file: 'thruxton/A90_Thruxton_25S2_Y_Gijsen_R.sto',
            },
            {
                file: 'thruxton/A90_Thruxton_25S2_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'thruxton/maf_thruxton_25s2_r3.sto',
            },
            {
                file: 'thruxton/maf_thruxton_25s2_q3.sto',
                comment: QUAL,
            },
            {
                file: 'thruxton/DWC_25S2_Thruxton_R3.sto',
            },
            {
                file: 'thruxton/Thruxton27c.sto',
                comment: 'From audriusv',
            },
        ],
        nissangtpzxt: [],
    },
};
export const TSUKUBA = {
    title: 'Tsukuba',
    alternateTitle: 'Tsukuba Circuit',
    setups: {
        audi90gto: [
            {
                file: 'tsukuba/maf_tsukuba_26s3_q3.sto',
                comment: QUAL,
            },
            {
                file: 'tsukuba/maf_tsukuba_26s3_r3.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'tsukuba/F122_NZXT_Tsukuba_1-4_Q.sto',
                comment: QUAL,
            },
            {
                file: 'tsukuba/F122_NZXT_Tsukuba_1-4.sto',
            },
            {
                file: 'tsukuba/Lgo26S3_Tsukuba_2k_full_Q81.sto',
                comment: QUAL,
            },
            {
                file: 'tsukuba/Lgo26S3_Tsukuba_2k_full_R81.sto',
            },
            {
                file: 'tsukuba/FRM_Tsukuba_26s3_Q_3.sto',
                comment: QUAL,
            },
            {
                file: 'tsukuba/FRM_Tsukuba_26s3_R_3.sto',
            },
        ],
    },
};
export const TWIN_RING_MOTEGI = {
    title: 'Mobility Resort Motegi',
    alternateTitle: 'Twin Ring Motegi',
    setups: {
        audi90gto: [
            {
                file: 'motegi/26s2-Motegi20c_Q.sto',
                comment: QUAL,
            },
            {
                file: 'motegi/26s2-Motegi20c.sto',
            },
            {
                file: 'motegi/maf_motegi_26s2_r0.1.sto',
            },
            {
                file: 'motegi/dwc_26S2_Motegi_20C_R1.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'motegi/2026S2 Motegi 3.1.sto',
            },
            {
                file: 'motegi/Lgo26S2_Motegi_GP_Q80.sto',
                comment: QUAL,
            },
            {
                file: 'motegi/Lgo26S2_Motegi_GP_R80.sto',
            },
            {
                file: 'motegi/SDC_26s1_ZXT_TwinRing_R1.0.0.sto',
            },
            {
                file: 'motegi/2026S2_Motegi_3.1.sto',
            },
            {
                file: 'motegi/26S2-McPlane-Motegi-Test-R1.sto',
            },
            {
                file: 'motegi/F122_NZXT_Motegi_1-7_Q.sto',
                comment: QUAL,
            },
            {
                file: 'motegi/F122_NZXT_Motegi_1-7.sto',
            },
        ],
    },
};
export const VIR = {
    title: 'VIR',
    alternateTitle: 'Virginia International Raceway',
    setups: {
        audi90gto: [
            {
                file: 'vir/27s1-Vir-Rain.sto',
            },
            {
                file: 'vir/JdelOlmoVir22S4E.sto',
            },
            {
                file: 'vir/maf_vir_24s4_q0.sto',
                comment: QUAL,
            },
            {
                file: 'vir/maf_vir_24s4_r0.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'vir/F122_NZXT_VIR_1-3_RAIN_Q.sto',
                comment: QUAL,
            },
            {
                file: 'vir/F122_NZXT_VIR_1-3_RAIN.sto',
            },
            {
                file: 'vir/F122_NZXT_VIR_1-1_Q.sto',
                comment: QUAL,
            },
            {
                file: 'vir/F122_NZXT_VIR_1-1.sto',
            },
        ],
    },
};
export const WATKINS_GLEN_BOOT = {
    title: 'Watkins Glen - Boot',
    alternateTitle: 'Watkins Glen International - Boot',
    aliases: ['The Glen'],
    abbreviations: ['WG'],
    setups: {
        audi90gto: [
            {
                file: 'watkins-glen/DWC_26S3_WatkinsNoBus_Q1_dryish.sto',
                comment: QUAL,
            },
            {
                file: 'watkins-glen/DWC_26S3_WatkinsNoBus_R1_dry.sto',
            },
            {
                file: 'watkins-glen/maf_watkins_boot_26s3_q0.sto',
                comment: QUAL,
            },
            {
                file: 'watkins-glen/maf_watkins_boot_26s3_r0.sto',
            },
            {
                file: 'watkins-glen/Watkins32c.sto',
            },
            {
                file: 'watkins-glen/WatkinsClassicBoot_BR-GTO_Q_v1.0.sto',
                comment: QUAL,
            },
            {
                file: 'watkins-glen/WatkinsClassicBoot_BR-GTO_60min_v1.1.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'watkins-glen/F122_NZXT_WatkinsNCBoot_1-3.sto',
            },
            {
                file: 'watkins-glen/FRM_Watkins_26s3_Q_wet.sto',
                comment: QUAL,
            },
            {
                file: 'watkins-glen/FRM_Watkins_26s3_R_wet.sto',
            },
        ],
    },
};
export const WATKINS_GLEN_CLASSIC = {
    title: 'Watkins Glen - Classic',
    alternateTitle: 'Watkins Glen International - Classic',
    aliases: ['The Glen'],
    abbreviations: ['WG', 'WatkinsNoBus', 'WatkinsNC'],
    setups: WATKINS_GLEN_BOOT.setups,
};
export const WATKINS_GLEN_CLASSIC_BOOT = {
    title: 'Watkins Glen - Classic Boot',
    alternateTitle: 'Watkins Glen International - Classic Boot',
    aliases: ['The Glen'],
    abbreviations: ['WG', 'WatkinsNCBoot'],
    setups: WATKINS_GLEN_BOOT.setups,
};
export const WATKINS_GLEN_CUP = {
    title: 'Watkins Glen - Cup',
    alternateTitle: 'Watkins Glen International - Cup',
    setups: WATKINS_GLEN_BOOT.setups,
};
export const WILLOW_SPRINGS = {
    title: 'Willow Springs',
    aliases: ['Big Willow'],
    setups: {
        audi90gto: [
            {
                file: 'willow-springs/maf_willow_26s3_q2.sto',
                comment: QUAL,
            },
            {
                file: 'willow-springs/maf_willow_26s3_r2.sto',
            },
            {
                file: 'willow-springs/maf_willow_26s3_q1.sto',
                comment: QUAL,
            },
            {
                file: 'willow-springs/maf_willow_26s3_r1.sto',
            },
        ],
        nissangtpzxt: [
            {
                file: 'willow-springs/2026S2_Willow_q.sto',
                comment: QUAL,
            },
            {
                file: 'willow-springs/2026S2_Willow.sto',
            },
        ],
    },
};
export const ZANDVOORT = {
    title: 'Zandvoort',
    setups: {
        audi90gto: [
            {
                file: 'zandvoort/A90_Zandvoort_23S4_Y_Gijsen_Q.sto',
                comment: QUAL,
            },
            {
                file: 'zandvoort/A90_Zandvoort_23S4_Y_Gijsen_R.sto',
            },
            {
                file: 'zandvoort/Zandvoort_S3_2021_1.3_34oC_RACE.sto',
            },
            {
                file: 'zandvoort/zandvoort-21S3-r4.sto',
            },
        ],
        nissangtpzxt: [],
    },
};
export const ZOLDER = {
    title: 'Zolder',
    alternateTitle: 'Circuit Zolder',

    setups: {
        "audi90gto": [
            {
                file: 'zolder/26s4-Zoldergp19cQ.sto',
                comment: QUAL,
            },
            {
                file: 'zolder/26s4-Zoldergp19c.sto',
            },
            {
                file: 'zolder/JdelOlmoZolder26S4.sto',
            },
            {
                file: 'zolder/Zoldergp20c.sto',
            },
            {
                file: 'zolder/maf_zolder_24s4_q2.sto',
                comment: QUAL,
            },
            {
                file: 'zolder/maf_zolder_24s4_r2.sto',
            },
        ],
        "nissangtpzxt": [
            {
                file: 'zolder/BL26S4_Zolder_Q1.sto',
                comment: QUAL,
            },
            {
                file: 'zolder/BL26S4_Zolder_R1.sto',
            },
            {
                file: 'zolder/Lgo26S4_Zolder_GP_Q80.sto',
                comment: QUAL,
            },
            {
                file: 'zolder/Lgo26S4_Zolder_GP_R81.sto',
            },
        ],
    }};
export const ZOLDER_ALTERNATE = {
    title: 'Zolder Alternate',
    alternateTitle: 'Circuit Zolder - Alternate',
};

const trackData = {
    ADELAIDE_STREET_CIRCUIT,
    ARAGON_OUTER,
    ARAGON_MOTORCYCLE_GP,
    ALGARVE,
    ATLANTA_2008_ROAD,
    AUTO_CLUB_COMPETITION,
    BARBER,
    BARCELONA,
    BARCELONA_HISTORIC,
    BATHURST,
    BELLE_ISLE,
    BRANDS_HATCH,
    CHARLOTTE_ROVAL,
    COTA,
    DAYTONA,
    DAYTONA_ROAD,
    DAYTONA_2007_ROAD,
    DAYTONA_NASCAR_ROAD,
    DONINGTON_PARK,
    FUJI_NO_CHICANE,
    HOCKENHEIM_GP,
    HOCKENHEIM_OUTER,
    HOMESTEAD_MIAMI_ROAD_A,
    HOMESTEAD_MIAMI_ROAD_B,
    HUNGARORING,
    IMOLA,
    INDY_ROAD_2009,
    INDY_ROAD,
    INTERLAGOS,
    JEREZ,
    JEREZ_MOTO,
    LAGUNA_SECA,
    LE_MANS,
    LE_MANS_HISTORIC,
    LIME_ROCK_CLASSIC,
    LIME_ROCK,
    LIME_ROCK_WEST_BEND,
    LONG_BEACH,
    MAGNY_COURS,
    HERMANOS_RODRIGUEZ_NATIONAL_HISTORIC,
    HERMANOS_RODRIGUEZ_GP_HISTORIC,
    MIAMI_INTERNATIONAL_AUTODROME,
    MID_OHIO,
    MID_OHIO_CHICANE,
    MISANO,
    MONTREAL,
    MONZA,
    MONZA_WITHOUT_FIRST_CHICANE,
    MONZA_COMBINED_WITHOUT_FIRST_CHICANE,
    MOSPORT,
    MUGELLO,
    NAVARRA,
    NORDSCHLEIFE_INDUSTRIEFAHRTEN,
    NURBURGRING_COMBINED_24H,
    NURBURGRING_COMBINED_GESAMTSTRECKE_VLN,
    NURBURGRING_GP,
    NURBURGRING_GP_BES_WEC,
    NURBURGRING_GP_WITHOUT_ARENA,
    OKAYAMA,
    ORAN_PARK,
    OSCHERSLEBEN,
    OULTON_PARK_INTL_WOUT_HISLOP,
    OULTON_PARK_INTL_NO_CHICANES,
    PHILLIP_ISLAND,
    POCONO_RACEWAY_2009_INTERNATIONAL,
    PORTLAND,
    PORTLAND_NO_CHICANE,
    PHOENIX_2008_OVAL,
    QUALCOMM_CIRCUIT,
    RED_BULL_RING,
    ROAD_AMERICA,
    ROAD_ATLANTA,
    SACHSENRING,
    SANDOWN,
    SEBRING,
    SILVERSTONE_GP,
    SILVERSTONE_INTERNATIONAL,
    SILVERSTONE_2008_HISTORICAL_GP,
    SNETTERTON_200,
    ST_PETERSBURG,
    SONOMA,
    SONOMA_CUP,
    SONOMA_CUP_LONG,
    SONOMA_NASCAR_LONG,
    SPA_CLASSIC_PITS,
    SPA_ENDURANCE_PITS,
    SPA_GRAND_PRIX_PITS,
    SUMMIT_POINT,
    SUZUKA,
    THE_BEND_GT_CIRCUIT,
    THRUXTON,
    TSUKUBA,
    TWIN_RING_MOTEGI,
    VIR,
    WATKINS_GLEN_BOOT,
    WATKINS_GLEN_CLASSIC,
    WATKINS_GLEN_CLASSIC_BOOT,
    WILLOW_SPRINGS,
    ZANDVOORT,
    ZOLDER,
    ZOLDER_ALTERNATE,
};
export default trackData;
