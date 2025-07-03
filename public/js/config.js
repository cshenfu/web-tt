const $config_api = {
    development: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
        // publicServiceUrl: 'http://172.16.12.137:10011/' // 晓勇本地
    },
    test: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
    },
    production: {
        publicServiceUrl: 'https://api.wh-ge.com/',
    }
};

const $config_obs = {
    development: {
        bucketname: 'whln',
        domain: 'whln.obs.cn-north-4.myhuaweicloud.com',
        endPoint: 'https://obs.cn-north-4.myhuaweicloud.com',
        publicBucketname: 'whln-public',
    },
    test: {
        bucketname: 'whln',
        domain: 'whln.obs.cn-north-4.myhuaweicloud.com',
        endPoint: 'https://obs.cn-north-4.myhuaweicloud.com',
        publicBucketname: 'whln-public',
    },
    production: {
        bucketname: 'whln-prod-private',
        domain: 'whln.obs.cn-north-4.myhuaweicloud.com',
        endPoint: 'https://obs.cn-north-4.myhuaweicloud.com',
        publicBucketname: 'whln-prod-public',
    },
}
const $config_oss = {
    development: {
        bucketname: 'whln-test-private',
        region: 'oss-cn-beijing',
        publicBucketname: 'whln-public',
    },
    test: {
        bucketname: 'whln-test-private',
        region: 'oss-cn-beijing',
        publicBucketname: 'whln-public',
    },
    production: {
        bucketname: 'whln-prod-private',
        region: 'oss-cn-beijing',
        publicBucketname: 'whln-prod-public',
    },
}

const $config_tdKey = '429657aadca28e2e467243852a0b388d';