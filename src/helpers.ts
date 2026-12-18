import now from './now';

// ISO weekday: 1=Mon … 7=Sun  (getUTCDay returns 0=Sun … 6=Sat)
const toIsoWeekday = (d: Date): number => d.getUTCDay() || 7;

// Parses 'YYYY-MM-DD HH:MM' as UTC without constructing from a string (avoids timezone-mock issues)
const parseGMTString = (s: string): Date => {
    const [datePart, timePart] = s.split(' ');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    return new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
};

/**
 * Next Race Day
 * @param {integer} dayIndex ISO weekday: 1=Mon … 7=Sun (2=Tue, 3=Wed, …, 6=Sat)
 * @param {string} timeSlot eg: '17:00' a timeslot token
 * @param {string} nowString eg: '2022-08-01 12:00' used for testing (treated as GMT)
 * @returns JavaScript date object
 */
const nextRaceDay = (dayIndex: number, timeSlot: string, nowString: string | null = null) => {
    const nowDate = nowString !== null ? parseGMTString(nowString) : now();

    const today = toIsoWeekday(nowDate);
    const nowHour = nowDate.getUTCHours();
    const nowMinute = nowDate.getUTCMinutes();
    const raceHour = parseInt(timeSlot.split(':')[0], 10);
    const raceMinute = parseInt(timeSlot.split(':')[1], 10);

    const baseDate = new Date(nowDate);

    if (today === dayIndex) {
        // race is today — compare as total minutes to avoid the &&-trap where
        // e.g. 17:30 after a 17:00 race gives (17>17 && 30>0) = false
        if (nowHour * 60 + nowMinute > raceHour * 60 + raceMinute) {
            // race was today
            baseDate.setUTCDate(baseDate.getUTCDate() + 7);
        }
    } else if (today > dayIndex) {
        // race has passed
        baseDate.setUTCDate(baseDate.getUTCDate() + 7);
    }
    // else: race is upcoming this week

    // set to the target ISO weekday and time within the (possibly advanced) week
    const diff = dayIndex - toIsoWeekday(baseDate);
    baseDate.setUTCDate(baseDate.getUTCDate() + diff);
    baseDate.setUTCHours(raceHour, raceMinute, 0, 0);

    return baseDate;
};

const isEasternDST = (date: Date): boolean => {
    return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        timeZoneName: 'short',
    })
        .format(date)
        .includes('EDT');
};

/**
 * Get Current Week Data
 * @param {array} seasonSetups the array of season events and setup files
 * @param {integer} rolloverDay 5 is after the broadcast; 7 is on Mon/Tues
 * @returns {object} a single week number, label & notes
 */
const getCurrentWeekData = (
    seasonSetups: Array<SetupWeek>,
    rolloverDay: number = 7,
): CurrentWeek => {
    const sortedRounds = seasonSetups.sort((a, b) => {
        return new Date(a.weekStart).valueOf() - new Date(b.weekStart).valueOf();
    });
    var currentWeek = {};

    sortedRounds.some((round, i) => {
        let weekStartGmt = new Date(round.weekStart + 'T00:00+00:00');

        // rolloverDay +7 days is for Monday/Tuesday rollover
        // rolloverDay +5 days is for the week to end after the broadcast
        let weekEndGmt = new Date(weekStartGmt.setDate(weekStartGmt.getDate() + rolloverDay));

        if (weekEndGmt > now()) {
            currentWeek = {
                week: i + 1,
                label: round.title,
                notes: round.notes,
            };
            return true;
        }
        return false;
    });

    if (!('week' in currentWeek)) {
        const lastRound = sortedRounds[sortedRounds.length - 1];
        const lastWeekStart = new Date(lastRound.weekStart + 'T00:00+00:00');
        const testingWeekEnd = new Date(
            lastWeekStart.setDate(lastWeekStart.getDate() + rolloverDay + 7),
        );
        if (now() < testingWeekEnd) {
            currentWeek = { isTestingWeek: true };
        }
    }

    return currentWeek;
};

/**
 * Get Current Broadcast Season
 * @param broadcasts array of broadcast seasons
 * @returns {object} a single season of broadcasts
 */
const getCurrentBroadcastSeason = (broadcasts: any[]) => {
    return broadcasts
        .slice()
        .reverse()
        .find((season) => {
            return season.startDate < now().toISOString().substring(0, 10);
        });
};

/**
 * Local Date From String
 * @param {string} dateString input date: 2023-03-28
 * @returns {string} as a local date: 28. März 2023
 */
const localDateFromString = (dateString: string): string => {
    const dateStringParts = dateString.split('-');
    const year = parseInt(dateStringParts[0], 10);
    const month = parseInt(dateStringParts[1], 10);
    const day = parseInt(dateStringParts[2], 10);

    const event: Date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
    // Format in UTC too: the date is a calendar day, and in local time
    // midnight UTC is the previous evening anywhere west of UTC.
    const options: object = { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };

    return event.toLocaleDateString(undefined, options);
};

/**
 * Date From String with Time
 * @param {String} dateString date in format 'YYYY-MM-DD'
 * @param {String} timeString time in GMT 24h format '17:00'
 * @returns Date
 */
const dateTimeFromString = (dateString: string, timeString: string): Date => {
    const dateStringParts = dateString.split('-');
    const year = parseInt(dateStringParts[0], 10);
    const month = parseInt(dateStringParts[1], 10);
    const day = parseInt(dateStringParts[2], 10);

    const timeStringParts = timeString.split(':');
    const hour = parseInt(timeStringParts[0], 10);
    const minute = parseInt(timeStringParts[1], 10);

    return new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
};

/**
 * Add Days to Date
 * https://stackoverflow.com/a/19691491/24559
 * @param {Date} date input date
 * @param {integer} days number of days to add
 * @returns Date
 */
const addDaysToDate = (date: Date, days: number): Date => {
    var result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

/**
 * Add Days to Date String
 * Given an ISO style date, add a positive number of
 * days and return the same format
 * @param dateString date in format 'YYYY-MM-DD'
 * @param days integer of days to add
 * @returns date in format 'YYYY-MM-DD' with days added
 */
const addDaysToDateString = (dateString: string, days: number): string => {
    const date = dateTimeFromString(dateString, '00:00');
    const newDate = addDaysToDate(date, days);

    return newDate.toISOString().substring(0, 10);
};

const getYouTubeId = (url: string): string | null => {
    let matches = url.match(/.*(?:youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#&?]*).*/);
    if (matches) {
        return matches[1];
    }
    return null;
};

const toLocaleStringIfNumber = (input: any): string => {
    if (isNaN(input)) {
        return input;
    }
    return Number(input).toLocaleString();
};

/**
 * Number as K notation with one decimal
 *
 * This is to replicate the Race Labs display of iRating as
 * 2.2K for 2,280 etc.
 * @param {integer} input
 * @returns string
 */
const numberAsK = (input: number): string => {
    return `${(input / 1000).toFixed(1)}K`;
};

const getSeasonTag = (firstWeekDate: Date): string => {
    const month = firstWeekDate.getUTCMonth() + 1;
    const year = firstWeekDate.getUTCFullYear();
    if (month === 12) {
        return `${String((year + 1) % 100).padStart(2, '0')}S1`;
    }
    return `${String(year % 100).padStart(2, '0')}S${Math.ceil(month / 3) + 1}`;
};

export {
    getYouTubeId,
    nextRaceDay,
    getCurrentWeekData,
    localDateFromString,
    addDaysToDate,
    toLocaleStringIfNumber,
    numberAsK,
    getSeasonTag,
    dateTimeFromString,
    getCurrentBroadcastSeason,
    addDaysToDateString,
    isEasternDST,
};
