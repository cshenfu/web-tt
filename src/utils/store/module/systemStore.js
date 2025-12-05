import localforage from 'localforage';

const name = 'reStore';
const storeName = 'reWebsiteSystem';

export const systemStore = localforage.createInstance({
    driver: localforage.INDEXEDDB,
    name,
    storeName,
});
