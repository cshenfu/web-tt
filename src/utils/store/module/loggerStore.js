import * as localforage from 'localforage';
import dayjs from 'dayjs';

const name = 'reStore';
const storeName = 'reWebsiteLogger';

export const loggerStore = localforage.createInstance({
    driver: localforage.INDEXEDDB,
    name,
    storeName,
});

loggerStore.keys().then((r) => {
    const time = dayjs();
    for (let i = 0; i < r.length; i++) {
        const oTime = Number(r[i].replace(/^logger-/, ''));
        if (time.diff(dayjs(oTime), 'month') > 1) {
            loggerStore.removeItem(r[i]);
        }
    }
});
