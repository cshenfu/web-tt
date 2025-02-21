import localforage from 'localforage';

const name = 'reStore';
const storeName = 'reWebsiteUser';

export const userStore = localforage.createInstance({
    driver: localforage.INDEXEDDB,
    name,
    storeName,
});
