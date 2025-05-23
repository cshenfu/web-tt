import UAParser from 'ua-parser-js';
import dayjs from 'dayjs';
import { loggerStore } from '../store/module/loggerStore.js';
import { chunk, debounce, groupBy, isString, orderBy } from 'lodash';
import { message } from 'ant-design-vue';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { nanoid } from 'nanoid';

const ua = new UAParser().getResult();

let userData = {
    role: '',
    user: '',
    taskId: '',
    recordId: '',
    batchId: '',
    batchSpotRecordId: '',
};

export function setUserData(data) {
    userData = data;
}

let preTime = 0;

function getTime() {
    let time = dayjs();
    if (time.valueOf() <= preTime) {
        time = dayjs(preTime).add(1, 'ms');
    }
    preTime = time.valueOf();
    return time.format('YYYY-MM-DD HH:mm:ss:SSS');
}

function conformityData(type, message, data) {
    data = isString(data) ? data : JSON.stringify(data);
    return {
        logTime: getTime(),
        role: userData.role,
        user: userData.user,
        taskId: userData.taskId,
        recordId: userData.recordId,
        batchId: userData.batchId,
        batchSpotRecordId: userData.batchSpotRecordId,
        osName: ua.os.name,
        osVersion: ua.os.version,
        browserName: ua.browser.name,
        browserVersion: ua.browser.version,
        cpuArchitecture: ua.cpu.architecture,
        deviceVendor: ua.device.vendor,
        deviceVendorModel: ua.device.model,
        engineName: ua.engine.name,
        engineVersion: ua.engine.version,
        logType: type,
        message,
        data: data,
    };
}

class Logger {
    // private _loggerId = nanoid(16);
    #loggerId = nanoid(16);
    get loggerId() {
        return this.#loggerId;
    }

    set loggerId(value) {
        this.#loggerId = value;
    }

    info(message, data) {
        const logData = conformityData('info', message, data);
        this.getWriteLog(logData);
    }

    success(message, data) {
        const logData = conformityData('success', message, data);
        this.getWriteLog(logData);
    }

    warning(message, data) {
        const logData = conformityData('warning', message, data);
        this.getWriteLog(logData);
    }

    error(message, data) {
        const logData = conformityData('error', message, data);
        this.getWriteLog(logData);
    }

    #writeLog(data) {
        const time = dayjs(data.logTime).valueOf();
        loggerStore.setItem(`logger-${time}`, data);
    }
    getWriteLog(data) {
        return this.#writeLog(data);
    }

    exportLog = debounce(
        async function () {
            try {
                message.info('开始导出日志文件');
                const keys = await loggerStore.keys();
                const logs = [];
                message.info('读取日志');
                for (const key of keys) {
                    const logInfo = (await loggerStore.getItem(key))
                    logs.push(logInfo);
                }
                message.info('分析日志');
                const sortLog = orderBy(logs, [(e) => dayjs(e.logTime).valueOf()], ['desc']);
                const groupLog = groupBy(
                    sortLog,
                    (e) => `${e.user}-${e.role}-${e.taskId}-${e.batchId}`,
                );
                const zipFile = new JSZip();
                message.info('解析并压缩日志');
                for (const groupLogKey in groupLog) {
                    const keys = groupLogKey.split('-');
                    const logs = chunk(groupLog[groupLogKey], 100);
                    for (let i = 0; i < logs.length; i++) {
                        let str = '';
                        let startTime = '';
                        for (let j = 0; j < logs[i].length; j++) {
                            const log = logs[i][j];
                            if (j === 0) {
                                startTime = log.logTime;
                            }
                            str += parseLog(log);
                        }
                        zipFile.file(
                            `/${keys[0] || 'noUser'}/${keys[1] || 'noRole'}/${
                                keys[2] || 'noTaskId'
                            }/${keys[3] || 'noBatch'}/log${i + 1}-${startTime}.log`,
                            str,
                        );
                    }
                }
                const name = dayjs().format('YYYY-MM-DD HH_mm_ss') + '.zip';
                zipFile.generateAsync({ type: 'blob' }).then((data) => {
                    saveAs(data, name);
                    message.success('导出日志成功');
                });
            } catch (e) {
                message.error('导出日志失败');
            }
        },
        1000,
        { leading: true, trailing: false },
    );
}


function parseLog(logInfo) {
    const logObj = logInfo;
    const keys = [
        'logTime',
        'role',
        'user',
        'osName',
        'osVersion',
        'browserName',
        'browserVersion',
        'cpuArchitecture',
        'deviceVendor',
        'deviceVendorModel',
        'engineName',
        'engineVersion',
        'logType',
        'taskId',
        'recordId',
        'batchId',
        'batchSpotRecordId',
        'message',
        'data',
    ];
    let logString = '';
    for (const key of keys) {
        logString += (key + ' : ').padStart(20, ' ');
        logString += (logObj[key] ?? '').replace(/\n/gim, ' ') + '\n';
        if (key === 'data') {
            logString += '\n\n\n';
        }
    }
    return logString;
}

export const logger = new Logger();
window.addEventListener('unhandledrejection', (e) => {
    console.log('logger.ts:203 ==> e-->', e);
    logger.error(e.reason.message, e?.reason?.oriError || e);
});

window.addEventListener('error', (e) => {
    logger.error(e.message, e.error.stack);
});
