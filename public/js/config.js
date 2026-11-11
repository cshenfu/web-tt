const $config_api = {
    development: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
        publicServiceUrl2: 'https://testmapi.wh-ge.com/',
        // publicServiceUrl: 'http://172.16.12.14:10008/' // 晓勇本地
    },
    test: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
        publicServiceUrl2: 'https://testmapi.wh-ge.com/',
        // publicServiceUrl: 'http://47.94.242.53:10000/',
    },
    production: {
        // publicServiceUrl: 'https://api.wh-ge.com/',
        publicServiceUrl: 'https://api.wh-ge.com/',
        publicServiceUrl2: 'https://mapi.wh-ge.com/',
    }
};

const $config_oss = {
    development: {
        bucketname: 'whln-test-private',
        region: 'rustfs.wh-ge',
        publicBucketname: 'whln-test-public',
    },
    test: {
        bucketname: 'whln-test-private',
        region: 'rustfs.wh-ge',
        publicBucketname: 'whln-test-public',
    },
    production: {
        bucketname: 'whln-prod-private',
        region: 'rustfs.wh-ge',
        publicBucketname: 'whln-prod-public',
    },
}

const $config_tdKey = '429657aadca28e2e467243852a0b388d';