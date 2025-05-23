<template>
    <div class="first-step-component" v-loading="[checkFormLoading, true]">
        <a-form
            ref="formRef"
            name="custom-validation"
            class="frist-step-form"
            :model="formState"
            :rules="rules"
            v-bind="layout"
            :label-col="labelCol"
        >
            <a-form-item label="项目名称" name="projectName">
                <a-input
                    v-model:value="formState.projectName"
                    placeholder="请输入您的项目名称"
                    autocomplete="off"
                    :maxlength="30"
                    show-count
                />
            </a-form-item>
            <a-form-item label="测风塔数据" name="isAnemometerTowerData" class="form-item-margin">
                <AnemometerTower
                    ref="anemometerTowerFileRef"
                    @upAnemomentTowerFiles="getAnemomentTowerFiles"
                ></AnemometerTower>
            </a-form-item>
            <a-form-item label="推算轮毂高度" name="preferHubHeight">
                <a-input
                    v-model:value="formState.preferHubHeight"
                    placeholder="请输入，最大支持到200m"
                    autocomplete="off"
                />
            </a-form-item>
            <a-form-item ref="name" name="isWeatherStationData">
                <template v-slot:label>
                    <div class="custom-bable">
                        <span>气象站相关数据 </span>
                        <a-popover trigger="hover" style="width: 400px">
                            <template #content>
                                <ClimateTip></ClimateTip>
                            </template>
                            <iconpark-icon
                                name="bangzhu"
                                size="14"
                                class="tip-data"
                            ></iconpark-icon>
                        </a-popover>
                    </div>
                </template>
                <a-radio-group
                    v-model:value="formState.isWeatherStationData"
                    @change="changeEmptyData('weatherStationFile')"
                    :class="formState.isWeatherStationData == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item
                    label=""
                    name="weatherStationFile"
                    v-if="formState.isWeatherStationData == 1"
                >
                    <div class="custom-content">
                        <div class="custom-btn">
                            <a href="javascript:;">点击这里先</a
                            ><span @click="downTemplate">下载导入模版.xlsx</span>
                        </div>
                        <Upload
                            ref="weatherStationFileRef"
                            v-model:defaultFiles="formState.weatherStationFile"
                            class="weather-file-content"
                            fileTypes="xlsx,xls"
                            :fileSize="200"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="文件类型只支持xlsx"
                            fileSizeMessage="文件最大200M"
                            @deleteFile="changeWeatherImgShow"
                            @upFileList="(val) => getUploadFile(val, 'weatherStationFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持 xlsx,xls格式<br />
                                    最多上传1个文件，文件最大200M
                                </div>
                            </template>
                        </Upload>
                    </div>
                </a-form-item>
                <a-form-item
                    label="气象图片"
                    v-if="formState.isWeatherStationData == 1 && weatherStationFileIsPass"
                    class="form-item-margin-zero"
                >
                    <div class="weather-content">
                        <Upload
                            v-model:defaultFiles="formState.weatherStationImageFile"
                            name="pic"
                            :showUploadList="false"
                            class="input-margin-top"
                            fileTypes="jpg,jpeg,png"
                            :fileSize="5"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="文件类型只支持jpg,jpeg,png"
                            fileSizeMessage="文件最大5M"
                            @upFileList="(val) => getUploadFile(val, 'weatherStationImageFile')"
                        >
                        </Upload>
                        <ul class="img-list">
                            <li
                                v-for="(item, childrenIndex) in formState.weatherStationImageFile"
                                :key="childrenIndex"
                            >
                                <img :src="item.filePath" alt="" />
                                <iconpark-icon
                                    name="guanbi"
                                    size="14"
                                    class="upload-img-shanchu"
                                    @click="changeEmptyData('weatherStationImageFile')"
                                ></iconpark-icon>
                            </li>
                        </ul>
                    </div>
                    <div class="tip weather-tip"
                        >目前支持jpg、jpeg、png 格式，最多上传1个文件，文件最大5M</div
                    >
                </a-form-item>
            </a-form-item>
            <div class="handle-submit-group">
                <a-button
                    v-softDog="{
                        callback: onSubmitForm,
                        params: 2,
                        packageType: publicDataStore.createProjectMode,
                    }"
                    class="step-next"
                    >提交</a-button
                >
            </div>
        </a-form>
    </div>
</template>
<script setup>
    import dayjs from 'dayjs';
    import { useDebounceFn } from '@vueuse/core';
    import { reactive, ref, onMounted, watch, h, nextTick, onBeforeMount, createVNode } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { message, Modal } from 'ant-design-vue';
    import eventBus from '@/utils/eventBus';
    import {
        uniqueIdentification, // 生成唯一标识
        saveFormData, // 保存更新提交表单（新增）
        updateFormData, // 调整保存或者更新表单（调整）
        selectProjectInfoById, //根据项目ID进行信息回显
        checkBoosterAndDevicePoints, // 验证升压站/开关站点位和风机点位的距离
    } from '@/api/modules/wind/firstStep';
    import { PACKAGE_TYPE } from '@/assets/js/static.js';
    import { coverPoints, getDictionary } from '@/api/modules/base.js';
    import usefieldFanDataStore from '@/pinia/modules/fieldFanData.js';
    import usePublicDataStore from '@/pinia/modules/public.js';
    import { useObsUpload } from '@/components/obsClient/obsUpload.js';
    import shp from '@/assets/js/shp.esm.js';
    import { obsClientInfo } from '@/assets/js/static.js';
    import { checkPointInArea } from '@/utils/checkPointInArea.js';
    import { checkPointInAreaUtils } from '@/utils/checkPointInAreaUtils';
    import AnemometerTower from '@/components/steps/components/upload/AnemometerTower.vue';
    import Upload from '@/components/steps/components/upload/Upload.vue';
    import ClimateTip from '@/components/steps/components/ClimateTip.vue';
    const obsClient = useObsUpload();
    const publicDataStore = usePublicDataStore();
    const fieldFanDataStore = usefieldFanDataStore();
    const fieldPointRef = ref(null);
    const fanPointRef = ref(null);
    const fanBoosterRef = ref(null);
    const route = useRoute();
    const router = useRouter();
    // 表单REF
    const formRef = ref(); // 整体表单
    const fanClassifyRef = ref(null); // 风机类型填写组件
    const uploadImgLandformRef = ref(null); // 上传地形图组件
    const labelCol = { style: { width: '270px', marginRight: '16px' } };
    // 表单数据变量
    let formState = ref({
        projectName: '',
        anemometerTowerFile: [], // 测风塔文件数据
        isWaterConservationReport: 0,
        preferHubHeight: 120, // 倾向轮毂高度
        isWeatherStationData: 0,
        weatherStationFile: [],
        weatherStationImageFile: [],
    });
    // 升压站、开关站点位错误信息
    const boosterErrorMsg = ref('');
    // 验证表单的loading
    const checkFormLoading = ref(false);
    // obs文件存储路径变量
    const obsFilePath = ref('');
    // 生成项目专属随机码
    const getProjectRandom = () => {
        return dayjs(new Date()).format('YYYYMMDDHHmmss').toString() + createRandom(6);
    };
    const createRandom = (n) => {
        return parseInt(Math.random() * Math.pow(10, n));
    };
    // 获取测风塔数据
    const getAnemomentTowerFiles = (val) => {
        formState.value.anemometerTowerFile = val.file;
        pointList.value = val.pointList;
        eventBus.emit('uploadTower', pointList.value);
        let isAllHasMsg = val.file.every((item) => !item.msg);
        if (isAllHasMsg) {
            formRef.value.validateFields(['anemometerTowerFile']);
        }
    };
    // 获取上传文件
    const getUploadFile = async (val, type) => {
        console.log('val', val);
        if (type == 'weatherStationImageFile') {
            let result = cloneDeep([val]);
            result.forEach((item, index) => {
                getObsImgPath2(item, index, 'weather');
            });
            formRef.value.validateFields([type]);
            return false;
        }
        if (type == 'weatherStationFile') {
            // 校验文件，联调接口
            let result = await checkWeatherFile(val);
            formState.value[type] = [val];
            if (!result.data) {
                formState.value[type][0]['isPassed'] = result.data ? `${result.data}` : 'false';
                formState.value[type][0]['msg'] = `${result.msg}` || '文件校验失败';
            } else {
                weatherStationFileIsPass.value = true;
            }
            weatherStationFileRef.value.updateFileData(formState.value[type]);
            formRef.value.validateFields([type]);

            // console.log(formState.value[type],'--校验文件---',result);
            return false;
        }
        formState.value[type] = [val];
        formRef.value.validateFields([type]);
    };
    onBeforeMount(() => {
        sessionStorage.getItem('createProjectMode');
        console.log(publicDataStore.createProjectMode); // 1是集中式 2是分散式
        getPayDictionary();
    });
    // 客服信息
    const customInfos = ref();
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
        if (!!route.query.type) {
            // 项目回显
            getProjectInfoByID(sessionStorage.getItem('projectID'));
        } else {
            // 新增项目创建一个路径地址
            obsFilePath.value =
                sessionStorage.getItem('userName') +
                '/anemometer/pro-' +
                createRandom(6) +
                '/' +
                getProjectRandom() +
                '/od/';
            sessionStorage.setItem('obsFilePath', obsFilePath.value);
            // 新增情况下，直接生成一个新的唯一标识
            fieldFanDataStore.uniqueIdentificationUUID = uniqueIdentification();
        }
    });
    // 验证反馈
    let validateName = async (_rult, value) => {
        if (!value) {
            return Promise.reject('请输入您的项目名称');
        } else {
            if (value.length < 2) {
                return Promise.reject('项目名称最少两个字符');
            } else {
                return Promise.resolve();
            }
        }
    };
    let validateAnemometerTowerData = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.value.totalProjectCapacity = '';
            return Promise.reject('请输入总装机容量');
            return Promise.resolve();
        }
    };
    
    const rules = reactive({
        projectName: [
            {
                required: true,
                validator: validateName,
                trigger: 'blur',
            },
        ],
        isAnemometerTowerData: [
            {
                required: true,
                validator: validateAnemometerTowerData,
                message: '请上传测风塔数据'
            }
        ],
        isWeatherStationData: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择气象站相关数据',
            },
        ],
        // 倾向轮毂高度
        preferHubHeight: [
            {
                required: true,
                message:'请选择轮毂高度'
            },
        ],
    });
    // 场区对应的腾讯地图数据变量
    const tdMapPointData = ref([]);
    // 表单样式变量
    const layout = {
        labelCol: {
            span: 4,
        },
        wrapperCol: {
            span: 14,
        },
    };
    // 自定义验证逻辑
    const customValidate = async () => {
        // 手动触发自己封装组件的验证情况，不通过会显示报错信息
        fanClassifyRef.value.getData();
        uploadImgLandformRef.value.getData();
        // 场区坐标导入类型
        if (formState.value.pointType == 1) {
            if (
                !fieldPointRef.value.handlePointRef.getData() ||
                fieldPointRef.value.handlePointRef.getData().length == 0
            ) {
                message.error('请先完整录入场区坐标');
                formRef.value.validateFields(['pointType']);
                return false;
            }
        } else {
            console.log(fieldFanDataStore.pointData);
            if (fieldFanDataStore.pointData.length == 0) {
                // message.error('请先上传场区坐标文件');
                formRef.value.validateFields(['pointType']);
                return false;
            }
        }
        if (formState.value.boosterLocation && fieldFanDataStore.pointData.length >= 1) {
            console.log(fanBoosterRef.value);
            if (fanBoosterRef.value) {
                for (let index = 0; index < fanBoosterRef.value.length; index++) {
                    const fanBoosterRefEle = fanBoosterRef.value[index];
                }
            } else {
                const result = await checkPointInAreaEvent();
                if (!result) {
                    message.error('升压站点位不在场区范围内，请重新录入');
                    return false;
                }
            }
        }
        // 升压站数据情况
        if (formState.value.boosterLocation) {
            console.log(formState.value.boosterStationLocations);
            function checkConsistency(arr) {
                for (let i = 0; i < arr.length; i++) {
                    for (let j = i + 1; j < arr.length; j++) {
                        if (arr[i].lng === arr[j].lng && arr[i].lat === arr[j].lat) {
                            return false;
                        }
                    }
                }
                return true;
            }
            if (formState.value.boosterStationLocations.length > 1) {
                // 多个升压站情况下，需要验证升压站点位是否存在重复情况
                const checkPropertiesResult = checkConsistency(
                    formState.value.boosterStationLocations,
                );
                if (!checkPropertiesResult) {
                    message.error('升压站点位存在重复情况，请重新录入');
                    return false;
                }
            }
            console.log(formState.value.boosterStationLocations);
            if (formState.value.boosterStationFilesList.length) {
                // 如果存在升压站文件，需要把isBest放到里面
                formState.value.boosterStationLocations.map((ele, eleIndex) => {
                    formState.value.boosterStationFilesList[eleIndex].isBest = ele['isBest'];
                    if (formState.value.userBoosterStationAreaPoint.length) {
                        formState.value.userBoosterStationAreaPoint[eleIndex].isBest =
                            ele['isBest'];
                    }
                });
            }
        }
        // 集中式总规划容量大于200MW情况下，不支持配置自建储能，需要弹窗拦截
        if (
            publicDataStore.createProjectMode == PACKAGE_TYPE.default &&
            formState.value.totalProjectCapacity > 200 &&
            formState.value.energyStorage == 1
        ) {
            Modal.warning({
                title: '温馨提示',
                content: h('div', { class: 'modal-content-div' }, [
                    h('p', `暂不支持总规划大于200MW配置自建储能，如有问题可联系平台客服处理`),
                    h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                ]),
                okText: '知道了',
                onOk: () => {},
            });

            return false;
        }
        return true;
    };
    const getDistance = (lng1, lat1, lng2, lat2) => {
        let radius = 5;
        if (sessionStorage.getItem('currentProjectCapacity')) {
            if (
                sessionStorage.getItem('currentProjectCapacity') > 50 &&
                sessionStorage.getItem('currentProjectCapacity') <= 100
            ) {
                radius = 10;
            } else if (
                sessionStorage.getItem('currentProjectCapacity') > 100 &&
                sessionStorage.getItem('currentProjectCapacity') <= 200
            ) {
                radius = 15;
            }
        }
        // 角度转弧度
        let a = Math.PI / 180;

        let t1 = Math.sin(lat1 * a) * Math.sin(lat2 * a);
        let t2 = Math.cos(lat1 * a) * Math.cos(lat2 * a);
        let t3 = Math.cos(lng1 * a - lng2 * a);
        let t4 = t2 * t3;
        let t5 = t1 + t4;
        let s = Math.atan(-t5 / Math.sqrt(-t5 * t5 + 1)) + 2 * Math.atan(1);
        s = s * 6378.137; // EARTH_RADIUS;
        s = Math.round(s * 10000) / 10000;
        console.log('两点之间的距离：', s, '半径：', radius);
        return s <= radius;
    };
    const checkPointInAreaEvent = async () => {
        return new Promise(async (resolve, reject) => {
            let pointInArea = true;
            // 如果有升压站数据,需要转坐标
            let formatBoosterLocationData = [];
            if (formState.value.boosterLocation) {
                const res = await formatLatLng(
                    formState.value.boosterStationLocations,
                    'lng',
                    'lat',
                );
                res.length &&
                    res.map((ele) => {
                        const obj = {};
                        obj['x'] = ele['lng'] * 1;
                        obj['y'] = ele['lat'] * 1;
                        formatBoosterLocationData.push(obj);
                    });
            }
            const areaData = {};
            fieldFanDataStore.pointData.length &&
                fieldFanDataStore.pointData.map((ele) => {
                    if (!areaData[ele.regionCode]) {
                        areaData[ele.regionCode] = [];
                    }
                    areaData[ele.regionCode].push([ele.longitude * 1, ele.latitude * 1]);
                });
            // 验证升压站点位是否在场区范围内
            let key = true;
            for (let i = 0; i < formatBoosterLocationData.length; i++) {
                const ele = formatBoosterLocationData[i];
                let subKey = false;
                console.log(Object.values(areaData));
                for (let index = 0; index < Object.values(areaData).length; index++) {
                    const area = Object.values(areaData)[index];
                    if (area.length == 1) {
                        console.log(area[0], ele['x'], ele['y']);
                        pointInArea = getDistance(area[0][0], area[0][1], ele['x'], ele['y']);
                        subKey = subKey || pointInArea;
                        if (index == Object.values(areaData).length - 1) {
                            key = key && subKey;
                        }
                    } else {
                        pointInArea = checkPointInArea([ele['x'], ele['y']], area);
                        subKey = subKey || pointInArea;
                        if (index == Object.values(areaData).length - 1) {
                            key = key && subKey;
                        }
                    }
                }
                if (i == formatBoosterLocationData.length - 1) {
                    resolve(key);
                }
            }
        });
    };
    // 手动提交表单
    const onSubmitForm = useDebounceFn((type) => {
        formRef.value
            .validate()
            .then(() => {
                // 如果没有通过组件自定义验证，直接拦截掉
                customValidate().then((res) => {
                    if (res) {
                        // 表单验证通过,对入参数据进行处理
                        formateSubmitFormData(type);
                    }
                });
            })
            .catch((err) => {
                // 表单验证没通过
                // formRef.value.scrollToField(err.errorFields[0].name);
                console.log('错误', err);
                setTimeout(() => {
                    const errorDiv = document.getElementsByClassName('ant-form-item-explain-error');
                    errorDiv.length &&
                        errorDiv[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 50);
            });
    }, 500);
    // 经纬度格式化处理，大地坐标转十进制经纬度
    const formatLatLng = async (data, lngStr, latStr) => {
        const formatData = [];
        const result = [];
        data.length &&
            data.map((ele) => {
                formatData.push({
                    longitude: ele[lngStr] + '',
                    latitude: ele[latStr] + '',
                });
            });
        console.log({ points: formatData });

        try {
            const res = await coverPoints({ points: formatData });
            if (res.code == 200) {
                if (res.data && JSON.parse(res.data).length) {
                    JSON.parse(res.data).map((item) => {
                        const objItem = {};
                        objItem[lngStr] = item.longitude;
                        objItem[latStr] = item.latitude;
                        result.push(objItem);
                    });
                    return result;
                }
            } else {
                return [];
            }
        } catch (error) {
            console.log(error);
            return [];
        }
    };
    // 储能输入框失去焦点验证值
    const blurCheckValue = (min, max, key) => {
        let value = formState.value[key];
        value = value ? parseInt(value) : '';
        console.log(value);
        if (!value || isNaN(value)) {
            formState.value[key] = '';
        } else {
            if (value < min) {
                value = min;
            } else if (value > max) {
                value = max;
            }
            formState.value[key] = value;
        }
        formRef.value.validateFields(['storageRatio']);
    };
    // 提交时，表单数据格式整理
    const formateSubmitFormData = async (type) => {
        console.log('---------------------');
        // 项目名称格式处理，结尾没有工程、项目两个字要拼接“工程”
        const checkProjectName = (name) => {
            if (name.indexOf('项目') > -1 || name.indexOf('工程') > -1) {
                return name;
            } else {
                return name + '工程';
            }
        };
        // 风机数据处理
        // (点或中心点数据)
        const fanPoint = fanPointRef.value
            ? typeof fanPointRef.value.fanPointFileData === 'string'
                ? fanPointRef.value.fanPointFileData
                : JSON.stringify(fanPointRef.value.fanPointFileData)
            : '[]';
        // (多边形封闭区域数据)
        const fanPolygon = fanPointRef.value
            ? JSON.stringify(fanPointRef.value.fanPointPolygonFileData)
            : '[]';
        console.log(fanPolygon, 'fanPolygon用户上传风机封闭区域数据');
        // 如果有升压站数据,需要转坐标
        console.log(formState.value.boosterStationLocations, '升压站点位数据');
        let formatBoosterLocationData = [];
        if (formState.value.boosterLocation) {
            if (formState.value.boosterLocationHandleType == 0) {
                // 如果是手动录入形式
                const res = await formatLatLng(
                    formState.value.boosterStationLocations,
                    'lng',
                    'lat',
                );
                formatBoosterLocationData = res;
                formatBoosterLocationData.length &&
                    formatBoosterLocationData.map((ele, eleIndex) => {
                        ele['lng'] = ele['lng'] * 1;
                        ele['lat'] = ele['lat'] * 1;
                        ele['isBest'] =
                            publicDataStore.createProjectMode == PACKAGE_TYPE.default
                                ? formState.value.boosterStationLocations[eleIndex]['isBest']
                                : 1;
                    });
            } else {
                // 如果是导入数据形式
                if (formState.value.boosterStationFilesList.length) {
                    for (let index = 0; index < formState.value.handlePointCount; index++) {
                        let fileEle = formState.value.boosterStationFilesList[index];
                        fileEle.isBest = formState.value.boosterStationLocations[index]['isBest'];
                    }
                }
                formatBoosterLocationData = formatBoosterLocationData.concat(
                    formState.value.boosterStationLocations,
                );
                console.log('导入形式最后升压站点位数据', formState.value.boosterStationLocations);
                // }
            }

            if (JSON.parse(fanPoint).length) {
                JSON.parse(fanPoint).map((ele) => {
                    console.log(ele, '每一条风机数据');
                });
                fieldFanDataStore.fanData = JSON.parse(fanPoint); // 存储风机点位数据，用于第二步逻辑处理
                console.log(
                    JSON.parse(fanPoint),
                    formatBoosterLocationData,
                    '风机点位数据+升压站数据',
                );
                // 同时存在升压站点位和风机点位，则判断升压站点位与风机点位直线距离
                const checkResultData = await checkBoosterAndDevicePoints({
                    boosterStationLocations: formState.value.boosterLocation
                        ? JSON.stringify(formatBoosterLocationData)
                        : '[]',
                    itemType: publicDataStore.createProjectMode,
                    devicePoints: fanPoint,
                });
                if (checkResultData.code == 200) {
                    console.log(checkResultData);
                } else {
                    return false;
                }
            }
        }
        // 基础没有高级参数设置情况下
        const params = {
            itemType: publicDataStore.createProjectMode, // 1集中式 4分散式
            step: 1, // 当前步骤
            projectAdjustOneStepFlag: true, // 是否是第一步
            projectAdjustFlag: !!route.query.type, // 项目调整标识
            uniqueIdentification: fieldFanDataStore.uniqueIdentificationUUID, // 用于绑定场区和风机文件关联性的唯一标识
            projectName: checkProjectName(formState.value.projectName), // 项目名称
            totalProjectCapacity:
                publicDataStore.createProjectMode == PACKAGE_TYPE.distributedDefault
                    ? formState.value.currentProjectCapacity
                    : formState.value.totalProjectCapacity, // 总规划装机容量(分散式需要把本期规划容量填充进去)
            currentProjectCapacity: formState.value.currentProjectCapacity, // 本期装机容量
            energyStorage: formState.value.energyStorage, // 储能系统
            rentalUnitPrice:
                formState.value.energyStorage == 2 ? formState.value.rentalUnitPrice : 0, // 储能租借单价
            capacityProportion:
                formState.value.energyStorage !== 3 ? formState.value.capacityProportion : 0, // 储能配置比例
            storageHours: formState.value.energyStorage !== 3 ? formState.value.storageHours : 0, // 储能配置电量时长
            isTerrainImage: uploadImgLandformRef.value.getData().length ? 1 : 0, // 是否存在地形现场图片 0不存在 1存在
            terrainImageFile: JSON.stringify(uploadImgLandformRef.value.getData()), // 地形现场图片文件
            isHaveDevicePoints: 0, // 是否存在风机点位文件 0不存在 1存在
            devicePoints: fanPoint, // 风机点位数据
            devicePointsPlane: fanPolygon, // 风机点位封闭区域数据
            deviceWindFilePath: fanPointRef.value
                ? typeof fanPointRef.value.fanFile === 'string'
                    ? fanPointRef.value.fanFile
                    : fanPointRef.value.fanFile.length
                      ? JSON.stringify(fanPointRef.value.fanPointFileInfo)
                      : '[]'
                : '[]', // 风机点位文件
            boosterStationLocations: formState.value.boosterLocation
                ? JSON.stringify(formatBoosterLocationData)
                : '[]', // 升压站点位数据
            userBoosterStationAreaPoint:
                formState.value.boosterLocation && formState.value.boosterLocationHandleForm == 1
                    ? formState.value.userBoosterStationAreaPoint.length
                        ? JSON.stringify(formState.value.userBoosterStationAreaPoint)
                        : '[]'
                    : '[]',
            boosterStationFilePath: formState.value.boosterLocation
                ? JSON.stringify(formState.value.boosterStationFilesList)
                : '[]', // 升压站点位文件
            preferDeviceCodes: '',
            obsPath: obsFilePath.value,
            preferHubHeight: formState.value.preferHubHeight, // 倾向轮毂高度
            hubType: formState.value.hubType, // 轮毂类型
        };
        // 场区坐标数据格式处理
        if (formState.value.pointType == 0) {
            // 批量导入情况
            params.coordinate = JSON.stringify(fieldPointRef.value.pointFileData);
            params.regionFilePath = JSON.stringify(fieldPointRef.value.pointFileInfo);
        } else {
            // 手动录入情况
            let pointData = [];
            const res = await formatLatLng(
                fieldPointRef.value.handlePointRef.getData(),
                'lng',
                'lat',
            );
            pointData = res;
            const resultPointData = [];
            pointData &&
                pointData.map((ele) => {
                    resultPointData.push({
                        regionCode: 1,
                        longitude: ele.lng,
                        latitude: ele.lat,
                    });
                });
            params.coordinate = JSON.stringify(resultPointData);
            params.regionFilePath = JSON.stringify([]);
        }
        // 倾向使用的风机类型数据格式处理
        if (fanClassifyRef.value.existType * 1 && fanClassifyRef.value.getData().length) {
            let str = '';
            const data = fanClassifyRef.value.getData();
            data.map((ele, eleIndex) => {
                str += ele.classify + ',' + ele.power + ',' + ele.dataType;
                if (eleIndex != data.length - 1) {
                    str += ';';
                }
            });
            params.preferDeviceCodes = str;
        }
        // 如果是项目调整(或者草稿编辑)的话，需要传项目ID
        if (route.query.type) {
            // 草稿、编辑 + 用于解决用户在第一步点击保存草稿又点击下一步
            params['projectAdjustId'] = sessionStorage.getItem('projectID');
            params['projectId'] = sessionStorage.getItem('projectID');
            params['id'] = sessionStorage.getItem('projectID');
            // 把旧的项目ID存到临时缓存里面
            sessionStorage.setItem('originProjectID', sessionStorage.getItem('projectID'));
        }
        if (formState.value.energyStorage == 2) {
            params['rentalPayType'] = Number(formState.value.rentalPayType); // 支付方式
        }
        // 将整理好的入参，通过接口传给后台
        console.log(params);
        // return false;
        checkFormLoading.value = true;
        // 临时缓存 存储类型(用于第三步控制储能设备费是否显示)
        sessionStorage.setItem('energyStorage', formState.value.energyStorage);
        try {
            const data =
                route.query.type == 'edit'
                    ? await updateFormData(params)
                    : await saveFormData(params);
            if (data && data.code == 200) {
                checkFormLoading.value = false;
                message.success('保存成功');
                // 临时存储唯一标识和项目id
                sessionStorage.setItem(
                    'uniqueIdentification',
                    fieldFanDataStore.uniqueIdentificationUUID,
                );
                sessionStorage.setItem('projectID', data.data);
                sessionStorage.setItem(
                    'currentProjectCapacity',
                    formState.value.currentProjectCapacity,
                );
                // 接口保存成功
                if (type == 1) {
                    // 保存成草稿，停留在当前页面(添加草稿标识参数)
                    gtag('event', 'save_draft', {
                        user_info_id: sessionStorage.getItem('userId'),
                        project_info_id: sessionStorage.getItem('projectID'),
                    });
                    router.replace({
                        path: router.currentRoute.value.fullPath,
                        query: {
                            type: 'draft',
                        },
                    });
                } else {
                    // 点击下一步才会往下走
                    eventBus.emit('validateStep', 2);
                }
            } else {
                if (data && data.code == 400) {
                    Modal.warning({
                        title: '温馨提示',
                        content: h('div', { class: 'modal-content-div' }, [
                            h('p', `${data.msg}`),
                            // h(
                            //     'p',
                            //     { class: 'modal-content-desc' },
                            //     `您的客户经理：${customInfos.value?.name} ${customInfos.value?.phone}`,
                            // ),
                            h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                        ]),
                        okText: '知道了',
                        onOk: () => {},
                    });
                }
                checkFormLoading.value = false;
            }
        } catch (error) {
            checkFormLoading.value = false;
        }
    };
    // 升压站站点
    const selectbestRatio = [
        {
            value: 1,
            label: '最优',
        },
        {
            value: 0,
            label: '非最优',
        },
    ];
    // 升压站坐标点数据变量
    const handlePointCount = ref(1);
    // 切换拐点类型事const
    const changePointCount = (count) => {
        handlePointCount.value = count;
        boosterErrorMsg.value = '';
        if (count == 1) {
            // 升压站个数为1时候需要把后面的文件数据在地图上清空
            eventBus.emit('uploadBooster', { data: [], key: 'boosterMap1' });
            eventBus.emit('uploadBoosterPolygon', { data: [], key: 'boosterMap1' });
            formState.value.boosterStationLocations.splice(1, 1);
            formState.value.boosterStationFilesList.splice(1, 1);
            formState.value.userBoosterStationAreaPoint.splice(1, 1);
        } else {
            formState.value.boosterStationLocations[1] = {};
        }
    };
    // 验证升压站坐标点数据(为了渲染给地图)
    const checkStationLocations = async (itemIndex) => {
        const originBoosterData = [...formState.value.boosterStationLocations];
        const checkBoosterInArea = async (point) => {
            let isAllInArea = true;
            const polygonAreaData = [];
            if (fieldFanDataStore.pointData.length) {
                for (let index = 0; index < fieldFanDataStore.pointData.length; index++) {
                    const ele = fieldFanDataStore.pointData[index];
                    const polygonAreaSubData = [ele.longitude * 1, ele.latitude * 1];
                    polygonAreaData.push(polygonAreaSubData);
                }
                const result = await checkPointInAreaUtils(
                    [point['lng'], point['lat']],
                    polygonAreaData,
                );
                if (!result) {
                    isAllInArea = false;
                }
            }
            return isAllInArea;
        };

        for (let index = 0; index < originBoosterData.length; index++) {
            let ele = originBoosterData[index];
            if (ele.lng && ele.lat) {
                // 坐标转换成经纬度形式
                const resFormat = await formatLatLng([ele], 'lng', 'lat');
                if (resFormat.length) {
                    ele = {
                        lng: resFormat[0]['lng'] * 1,
                        lat: resFormat[0]['lat'] * 1,
                    };
                    // 验证是否在场区范围内
                    const isInAreaResult = await checkBoosterInArea(ele, index);
                    if (!isInAreaResult) {
                        boosterErrorMsg.value = `第${
                            index + 1
                        }个点位不在场区范围内，请重新调整点位坐标`;
                        eventBus.emit('uploadBooster', { data: [], key: 'boosterMap' + index });
                        break;
                    } else {
                        boosterErrorMsg.value = '';
                        const obj = {
                            longitude: ele.lng * 1,
                            latitude: ele.lat * 1,
                        };
                        // 代表是有效升压站点位数据，需要渲染到地图上
                        if (formState.value.boosterLocationHandleForm == 0) {
                            eventBus.emit('uploadBooster', {
                                data: [obj],
                                key: 'boosterMap' + index,
                            });
                        }
                    }
                }
            } else {
                // 不是有效数据，需要在地图上清除对应位置数据
                eventBus.emit('uploadBooster', { data: [], key: 'boosterMap' + index });
            }
        }
    };
    // 根据项目ID进行回显
    const getProjectInfoByID = async (projectID) => {
        showMoreKey.value = true;
        const data = await selectProjectInfoById({ id: projectID });
        if (data && data.code == 200) {
            const infos = data.data;
            sessionStorage.setItem('currentProjectCapacity', infos.currentProjectCapacity);
            formState.value = Object.assign(
                formState.value,
                {
                    projectName: infos.projectName,
                    totalProjectCapacity: infos.totalProjectCapacity, // 总装机容量
                    currentProjectCapacity: infos.currentProjectCapacity, // 本期装机容量
                    energyStorage: infos.energyStorage,
                    rentalUnitPrice: infos.rentalUnitPrice ? infos.rentalUnitPrice : '', // 配置容量����单价
                    capacityProportion: infos.capacityProportion,
                    storageHours: infos.storageHours,
                    isTerrainImage: infos.isTerrainImage, // 是否存在地形现场图片 0不存在 1存在
                    fanLocation: JSON.parse(infos.devicePoints).length ? 1 : 0, // 风机点位单选
                    boosterLocation: JSON.parse(infos.boosterStationLocations).length ? 1 : 0, // 升压站点位(开关站点位)单选
                    boosterStationLocations: JSON.parse(infos.boosterStationLocations), // 升压站点位数据
                    preferHubHeight: infos.preferHubHeight || 120, // 轮毂高度
                    hubType: infos.hubType || 0, // 轮毂类型
                    rentalPayType: infos.rentalPayType ? `${infos.rentalPayType}` : null, // 支付方式
                    userBoosterStationAreaPoint: infos.userBoosterStationAreaPoint
                        ? JSON.parse(infos.userBoosterStationAreaPoint)
                        : [], // 升压站点位封闭区域数据
                },
                {},
            );
            sessionStorage.setItem('oldCurrentProjectCapacity', infos.currentProjectCapacity);

            // obs文件上传路径处理（调整步骤调整第四级路径）
            if (infos.obsPath) {
                const pathArr = infos.obsPath.split('/');
                pathArr[3] = getProjectRandom();
                let str = '';
                pathArr.map((ele, eleIndex) => {
                    str += ele;
                    if (eleIndex != pathArr.length - 1) {
                        str += '/';
                    }
                });
                obsFilePath.value = str;
                sessionStorage.setItem('obsFilePath', obsFilePath.value);
            }

            // // 配置容量占本期比例下拉框回显
            // if (infos.storageHours && infos.capacityProportion) {
            //     const energyStorageValue = infos.storageHours + ',' + infos.capacityProportion;
            //     switch (energyStorageValue) {
            //         case '1,10':
            //             formState.value.select = 0;
            //             break;
            //         case '2,10':
            //             formState.value.select = 1;
            //             break;
            //         case '1,20':
            //             formState.value.select = 2;
            //             break;
            //         case '2,20':
            //             formState.value.select = 3;
            //             break;
            //         default:
            //             break;
            //     }
            // } else {
            //     formState.value.select = null;
            // }

            // 场区坐标点存放到pinia
            fieldFanDataStore.pointData = infos.coordinate ? JSON.parse(infos.coordinate) : [];
            // 往场区坐标组件里面塞数据
            if (fieldPointRef.value) {
                fieldPointRef.value.pointFileData = infos.coordinate
                    ? JSON.parse(infos.coordinate)
                    : [];
                fieldPointRef.value.pointFileList = infos.coordinate
                    ? [
                          {
                              filePath: '',
                              suffix: '',
                              fileName: '',
                          },
                      ]
                    : [];
            }

            // 推荐使用的风机类型数据回显
            formState.value.preferDeviceCodes = infos.preferDeviceCodes;
            if (infos.preferDeviceCodes) {
                const data = infos.preferDeviceCodes.split(';');
                const result = [];
                data.map((ele) => {
                    result.push({
                        classify: ele.split(',')[0],
                        power: ele.split(',')[1],
                        dataType: Number(ele.split(',')[2]),
                    });
                });
                fanClassifyRef.value.updatePointData(result);
            }

            // 拿到详情传过来的文件数组，对应模块文件数据回填
            nextTick(() => {
                if (infos.projectFileList) {
                    // 地形现场照片回显
                    const imageData = infos.projectFileList.filter((ele) => {
                        return ele.fileType == 1;
                    });
                    if (imageData.length > 0) {
                        uploadImgLandformRef.value.updateFileData(imageData);
                    }

                    // 场区文件回显
                    const pointFile = infos.projectFileList.filter((ele) => {
                        return ele.fileType == 10;
                    });
                    if (pointFile.length > 0) {
                        pointFile.forEach((element) => {
                            element.filePath = decodeURIComponent(element.filePath);
                            element.suffix = element.fileSuffix
                                ? element.fileSuffix
                                : element.fileName.split('.')[1];
                        });
                        fieldFanDataStore.pointFile = pointFile;
                        nextTick(() => {
                            fieldPointRef.value && (fieldPointRef.value.pointFileInfo = pointFile); // 用于组件文件信息提交
                        });
                    }

                    // 天地图场区数据回显
                    let pointsFormat = [];
                    if (infos.coordinate && pointFile.length > 0) {
                        formState.value.pointType = 0;
                        const pointDataObj = {};
                        const pointFileOriginData = JSON.parse(infos.coordinate);
                        pointFileOriginData.map((ele) => {
                            if (!pointDataObj[ele.regionCode]) {
                                pointDataObj[ele.regionCode] = [];
                            }
                            pointDataObj[ele.regionCode].push([ele.latitude, ele.longitude]);
                        });
                        tdMapPointData.value = Object.values(pointDataObj);
                        eventBus.emit('uploadPoint', Object.values(pointDataObj));
                    } else if (infos.coordinate && pointFile.length == 0) {
                        formState.value.pointType = 1;
                        const formateResult = [];
                        JSON.parse(infos.coordinate).map((ele) => {
                            formateResult.push({
                                lng: ele.longitude,
                                lat: ele.latitude,
                            });
                            pointsFormat.push([ele.latitude, ele.longitude]);
                        });
                        const pointDataObj = {};
                        const pointFileOriginData = JSON.parse(infos.coordinate);
                        pointFileOriginData.map((ele) => {
                            if (!pointDataObj[ele.regionCode]) {
                                pointDataObj[ele.regionCode] = [];
                            }
                            pointDataObj[ele.regionCode].push([ele.latitude, ele.longitude]);
                        });
                        tdMapPointData.value = Object.values(pointDataObj);
                        eventBus.emit('uploadPoint', Object.values(pointDataObj));
                        nextTick(() => {
                            fieldPointRef.value.handlePointRef.updatePointData(formateResult);
                            // handlePointRef.value.updatePointData(formateResult);
                        });
                    }
                    pointFile.length > 0 &&
                        fieldPointRef.value &&
                        fieldPointRef.value.pointLocationRef.updateFileData(pointFile);

                    // 升压站交互部分回显
                    const boosterOriginFile = infos.projectFileList.filter((ele) => {
                        return ele.fileType == 15;
                    });
                    let boosterFile = [];
                    if (boosterOriginFile.length) {
                        // console.log(JSON.parse(boosterOriginFile[0]['filePath']));
                        try {
                            boosterFile = JSON.parse(boosterOriginFile[0]['filePath']);
                        } catch (error) {
                            boosterFile = boosterOriginFile;
                        }
                        const isArrayString = (str) => {
                            try {
                                const arr = JSON.parse(str);
                                return Array.isArray(arr);
                            } catch (error) {
                                return false;
                            }
                        };
                        if (isArrayString(boosterOriginFile[0]['filePath'])) {
                            boosterFile = JSON.parse(boosterOriginFile[0]['filePath']);
                        } else {
                            boosterFile = boosterOriginFile;
                        }
                    }
                    console.log('boosterFile', boosterFile);
                    // boosterFile = boosterOriginFile.length ? JSON.parse(boosterOriginFile[0]['filePath']) : [];
                    formState.value.boosterLocationHandleType = boosterFile.length ? 1 : 0; // 回显-手动录入还是导入数据
                    if (JSON.parse(infos.boosterStationLocations).length > 0) {
                        const isPolygon =
                            infos.userBoosterStationAreaPoint &&
                            JSON.parse(infos.userBoosterStationAreaPoint).length > 0; // 代表之前用户传的是封闭区域
                        // console.log(isPolygon, '是否是封闭面', fanBoosterRef.value);
                        handlePointCount.value = JSON.parse(infos.boosterStationLocations).length;
                        const resultData = [];
                        for (
                            let eleIndex = 0;
                            eleIndex < JSON.parse(infos.boosterStationLocations).length;
                            eleIndex++
                        ) {
                            const ele = JSON.parse(infos.boosterStationLocations)[eleIndex];
                            formState.value.boosterLocationHandleForm = isPolygon ? 1 : 0; // 回显-中心点还是封闭区域
                            resultData.push({
                                longitude: ele.lng * 1,
                                latitude: ele.lat * 1,
                            });
                            nextTick(() => {
                                if (isPolygon) {
                                    const originPolygonData = JSON.parse(
                                        infos.userBoosterStationAreaPoint,
                                    )[eleIndex]['boosterStationPointList'];
                                    const formatOriginPolygonData = [];
                                    for (
                                        let polygonIndex = 0;
                                        polygonIndex < originPolygonData.length;
                                        polygonIndex++
                                    ) {
                                        const element = originPolygonData[polygonIndex];
                                        formatOriginPolygonData.push([element.lat, element.lng]);
                                    }
                                    fanBoosterRef.value[eleIndex].boosterPointPolygonFileData = [
                                        formatOriginPolygonData,
                                    ];

                                    const formatPolygonData = [];
                                    for (
                                        let polygonIndex = 0;
                                        polygonIndex < originPolygonData.length;
                                        polygonIndex++
                                    ) {
                                        const polygonEle = originPolygonData[polygonIndex];
                                        formatPolygonData.push([polygonEle.lat, polygonEle.lng]);
                                    }
                                    // 天地图回显封闭区域数据
                                    eventBus.emit('uploadBoosterPolygon', {
                                        data: [formatPolygonData],
                                        key: 'boosterMap' + eleIndex,
                                    });
                                } else {
                                    // 天地图回显中心点数据
                                    eventBus.emit('uploadBooster', {
                                        data: [
                                            {
                                                longitude: ele.lng * 1,
                                                latitude: ele.lat * 1,
                                            },
                                        ],
                                        key: 'boosterMap' + eleIndex,
                                    });
                                }
                            });
                        }
                    } else {
                        formState.value.boosterStationLocations = [{}];
                    }
                    // 风机文件、升压站数据回显
                    setTimeout(() => {
                        // 风机部分
                        const fanFile = infos.projectFileList.filter((ele) => {
                            return ele.fileType == 11;
                        });
                        formState.value.fanLocation = fanFile.length > 0 ? 1 : 0;
                        if (fanFile.length > 0 && fanPointRef.value) {
                            fanPointRef.value.fanFile = fanFile;
                            fanPointRef.value.fanPointFileInfo = fanFile;
                            fieldFanDataStore.fanFile = fanFile;
                            fanPointRef.value.fanPointFileData = infos.devicePoints;
                            fanPointRef.value.fanPointPolygonFileData = infos.devicePointsPlane
                                ? JSON.parse(infos.devicePointsPlane)
                                : [];
                            fanPointRef.value.fanLocationRef.updateFileData(fanFile);
                        }
                        // 风机坐标点地图回显
                        if (JSON.parse(infos.devicePoints).length) {
                            eventBus.emit('uploadFan', JSON.parse(infos.devicePoints));
                            fanPointRef.value &&
                                (fanPointRef.value.fanPointFileData = JSON.parse(
                                    infos.devicePoints,
                                ));
                        } else {
                            eventBus.emit('uploadFan', []);
                        }
                        // 风机坐标面地图回显
                        if (JSON.parse(infos.devicePointsPlane).length) {
                            eventBus.emit('uploadFanPolygon', JSON.parse(infos.devicePointsPlane));
                        } else {
                            eventBus.emit('uploadFanPolygon', []);
                        }

                        // 回显文件
                        if (boosterFile.length && fanBoosterRef.value) {
                            formState.value.boosterStationFilesList = boosterFile;
                            for (let fileIndex = 0; fileIndex < boosterFile.length; fileIndex++) {
                                const fileItem = boosterFile[fileIndex];
                                fieldFanDataStore.boosterFile[fileIndex] = fileItem;
                                if (fanBoosterRef.value[fileIndex]) {
                                    setTimeout(() => {
                                        if (fanBoosterRef.value[fileIndex].boosterLocationRef) {
                                            fanBoosterRef.value[
                                                fileIndex
                                            ].boosterLocationRef.updateFileData([fileItem]);
                                            fanBoosterRef.value[fileIndex].boosterFile = [fileItem];
                                            fanBoosterRef.value[fileIndex].boosterPointFileInfo = [
                                                fileItem,
                                            ];
                                            fanBoosterRef.value[fileIndex].boosterPointFileData = [
                                                formState.value.boosterStationLocations[fileIndex],
                                            ];
                                        }
                                    }, 500);
                                }
                            }
                        }
                    }, 300);
                    // 第二步的数据进行地图回显
                    reloadMapData(infos);
                }
            });
            console.log('文件详情',formState.value);
            
        }
    };
    // 根据项目回显数据进行天地图坐标渲染(为了显示第二步中坐标数据)
    const reloadMapData = async (infoDatas) => {
        // 变电站位置坐标回显
        if (
            infoDatas.accessSubstationPoints &&
            JSON.parse(infoDatas.accessSubstationPoints).length
        ) {
            const res = JSON.parse(infoDatas.accessSubstationPoints);
            eventBus.emit('uploadSubStation', [{ longitude: res[0], latitude: res[1] }]);
        }
        // 测风塔坐标回显
        if (infoDatas.cftPointList && JSON.parse(infoDatas.cftPointList).length) {
            eventBus.emit('uploadTower', JSON.parse(infoDatas.cftPointList));
        }
        // 避让区域回显
        if (infoDatas.avoidAreaFileGroupList) {
            for (let index = 0; index < infoDatas.avoidAreaFileGroupList.length; index++) {
                const element = infoDatas.avoidAreaFileGroupList[index];
                const subIndex = element.files.findIndex((ele) => ele.fileSuffix == 'shp');
                if (subIndex > -1) {
                    // const res = await obsClient.getFileUrl(element.files[subIndex]['filePath']);
                    try {
                        await obsClient.copyFile(
                            'shpCopy/' + element.files[subIndex]['filePath'],
                            obsClientInfo.bucketname + '/' + element.files[subIndex]['filePath'],
                        );
                        // const geojson = await shp(
                        //     'https://' +
                        //         obsClientInfo.publicBucketname +
                        //         '.obs.cn-north-4.myhuaweicloud.com/shpCopy/' +
                        //         element.files[subIndex]['filePath'],
                        // );
                        shp(
                            'https://' +
                                obsClientInfo.publicBucketname +
                                '.obs.cn-north-4.myhuaweicloud.com/shpCopy/' +
                                element.files[subIndex]['filePath'],
                        ).then((res) => {
                            console.log(res);
                        });
                        // eventBus.emit('uploadAvoid', {
                        //     data: geojson,
                        //     name: 'name',
                        //     type: 'AreaOfAvoidance',
                        // });
                        // 经纬度渲染完需要删除copy过的文件
                        const rea = await obsClient.delFile(
                            obsClientInfo.publicBucketname,
                            'shpCopy/' + element.files[subIndex]['filePath'],
                        );
                    } catch (error) {}
                }
            }
        }
        // 可布机区域回显
        if (infoDatas.canDeployableAreaGroupList) {
            for (let index = 0; index < infoDatas.canDeployableAreaGroupList.length; index++) {
                const element = infoDatas.canDeployableAreaGroupList[index];
                const subIndex = element.files.findIndex((ele) => ele.fileSuffix == 'shp');
                if (subIndex > -1) {
                    const objectKey = element.files[subIndex]['filePath'].split('?')[0];
                    try {
                        const rew = await obsClient.copyFile(
                            'shpCopy/' + objectKey,
                            obsClientInfo.bucketname + '/' + objectKey,
                        );
                        const geojson = await shp(
                            'https://' +
                                obsClientInfo.publicBucketname +
                                '.obs.cn-north-4.myhuaweicloud.com/shpCopy/' +
                                objectKey,
                        );
                        eventBus.emit('uploadAvoid', {
                            data: geojson,
                            name: 'name',
                            type: 'MachineArea',
                        });
                        const rea = await obsClient.delFile(
                            obsClientInfo.publicBucketname,
                            'shpCopy/' + objectKey,
                        );
                    } catch (error) {}
                }
            }
        }
    };
    const getPayDictionary = async () => {
        try {
            let params = {
                dictType: 'rental_pay_type',
            };
            let res = await getDictionary(params);
            if (res.code === 200 && res.data && res.data.length) {
                payTypeOptions.value = res.data;
            }
        } catch (error) {}
    };
    watch([() => formState.value.fanLocation], () => {
        if (formState.value.fanLocation == 0) {
            // 需要清除风机数据
            eventBus.emit('clearFanData');
            // 需要清除升压站数据
            eventBus.emit('clearBoosterData');
        }
    });
    watch(
        () => formState.value.boosterLocation,
        () => {
            if (formState.value.boosterLocation == 0) {
                eventBus.emit('uploadBooster', { data: [], key: 'boosterMap0' });
            } else {
                nextTick(() => {
                    checkStationLocations();
                });
            }
        },
    );
</script>
<style scoped lang="scss">
    @import './createProjectForm.scss';
</style>
<style>
    .modal-content-div p:first-child {
        margin: 8px 0 12px 0;
    }
    .modal-content-desc {
        margin-bottom: 5px;
        font-size: 12px;
        color: #7c8294;
        word-break: break-all;
    }
</style>
