// When you are adding more categories update on mm ads as well
const categoryPriorityList = ['wnba', 'swimming', 'track-and-field', 'gymnastics', 'college-football', 'college-basketball', 'olympics', 'boxing', 'ufc', 'wwe', 'tennis', 'f1',  'nba', 'golf', 'nascar', 'nfl', 'soccer', 'mlb', 'baseball', 'bodybuilding', 'us-sports']


// overrides for ad slot entity name
const getAdSlotEntity = (page, slug) => {
    const possibleEntity = categoryPriorityList.find(category => slug && slug.includes(`${category}${page !== 'category' ? '-' : ''}`))
    if (possibleEntity === 'baseball') {
        return 'mlb'
    } else if (possibleEntity === 'us-sports') {
        return 'uss'
    } else {
        return possibleEntity || page
    }
}

const getGoogleAdsCategoryMapping = (page) => {
    switch (page) {
        case 'nfl':
            return 'NFL';
        case 'nascar':
        case 'f1':
            return 'NASCAR/F1';
        case 'mlb':
        case 'baseball':
            return 'MLB';
        case 'nba':
        case 'wnba':
            return 'NBA/WNBA';
        case 'bodybuilding':
            return 'Bobybuilding';
        case 'boxing':
            return 'Boxing';
        case 'gymnastics':
            return 'Gymnastics';
        case 'ufc':
            return 'UFC';
        case 'soccer':
            return 'Soccer';
        case 'swimming':
            return 'Swimming';
        case 'tennis':
            return 'Tennis';
        case 'track-and-field':
            return 'Track and Field';
        case 'golf':
            return 'Golf';
        case 'olympics':
            return 'Olympic';
        case 'wwe':
            return 'WWE';
        case 'college-football':
            return 'College Football';
        case 'college-basketball':
            return 'College Basketball';
        default:
            return 'N/A';
    }
}

const adSlotEntityClause = (existingAdSlotEntity, slug) => {
    if(['swimming', 'olympics'].includes(existingAdSlotEntity) || (existingAdSlotEntity === 'article' && slug && slug.startsWith('us-sports'))){
        return 'uss'
    }
    return existingAdSlotEntity;
}

function formatTime(seconds) {
    if (seconds < 3600) {
        // If less than an hour, format as mm:ss
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    } else {
        // If an hour or more, format as hh:mm:ss
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}

export default getAdSlotEntity

export {formatTime, adSlotEntityClause, getGoogleAdsCategoryMapping}
