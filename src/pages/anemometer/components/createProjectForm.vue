<template>
    <div class="second-step" v-loading="[formLoading, true]">
        <a-form
            class="second-step-form"
            ref="formRef"
            :colon="false"
            :model="formState"
            :rules="rules"
            :label-col="labelCol"
            :wrapper-col="wrapperCol"
            :scrollToFirstError="true"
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
                <!-- <a-radio-group
                    v-model:value="formState.isAnemometerTowerData"
                    :class="formState.isAnemometerTowerData == 1 ? 'position-margin' : ''"
                    @change="changeEmptyData('anemometerTowerFile')"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group> -->
                <AnemometerTower
                    style="margin-top: -16px; margin-bottom: 8px"
                    v-if="formState.isAnemometerTowerData == 1"
                    ref="anemometerTowerFileRef"
                    @upAnemomentTowerFiles="getAnemomentTowerFiles"
                ></AnemometerTower>
            </a-form-item>
            <a-form-item label="推算轮毂高度" name="preferHubHeight">
                <a-input
                    v-model:value="formState.preferHubHeight"
                    placeholder="请输入，最大支持到200m"
                    autocomplete="off"
                    suffix="m"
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
            <a-form-item class="form-btn-footer" :wrapperCol="{ style: { width: '100%' } }">
                <a-button
                    :disabled="disabled"
                    class="next-step"
                    v-softDog="{
                        callback: nextThreetStep,
                        params: 'next',
                        packageType: publicDataStore.createProjectMode,
                    }"
                    type="primary"
                    >提交</a-button
                >
            </a-form-item>
        </a-form>
    </div>
</template>

<script setup>
    import { useDebounceFn } from '@vueuse/core';
    import { ref, nextTick, onMounted, watch, h, createVNode } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import eventBus from '@/utils/eventBus';
    import Upload from '@/components/steps/components/upload/Upload.vue';
    import AnemometerTower from '@/components/steps/components/upload/AnemometerTower.vue';
    import ClimateTip from '@/components/steps/components/ClimateTip.vue';
    import { message, Modal } from 'ant-design-vue';
    import {
        checkWindTowerFileData,
        checkRadius,
        checkClimateFile,
        checkAccessAndBooster,
    } from '@/api/modules/wind/secondStep';
    import {
        saveFormData,
        updateFormData,
        selectProjectInfoById,
    } from '@/api/modules/wind/firstStep';
    import { useObsUpload } from '@/components/obsClient/obsUpload';
    import { cloneDeep } from 'lodash-es';
    import { templatePath, PACKAGE_TYPE } from '@/assets/js/static.js';
    import { coverPoints } from '@/api/modules/base.js';
    import usefieldFanDataStore from '@/pinia/modules/fieldFanData.js';
    import usePublicDataStore from '@/pinia/modules/public.js';
    const fieldFanDataStore = usefieldFanDataStore();
    const publicDataStore = usePublicDataStore();
    const route = useRoute();
    const router = useRouter();
    const props = defineProps({
        stepProps: {
            type: Number,
        },
    });
    const anemometerTowerFileRef = ref(null);
    const weatherStationFileRef = ref(null);
    const pointList = ref([]);
    const weatherStationFileIsPass = ref(false);
    const obsUpload = useObsUpload();
    const formLoading = ref(false);
    const dataObj = ref({
        id: 1,
        val: 2,
    });
    // 本期容量超过140或者等于100能选择220V，未超过只能选110V
    const currentProjectCapacity = ref(0);
    // 对象字段对应的值
    const detailObj = {
        3: 'anemometerTowerFile',
        4: 'geologicalReportFile',
        5: 'topographicMapFile',
        6: 'systemReportFile',
        7: 'weatherStationFile',
        8: 'eiaReportFile',
        9: 'waterConservationReportFile',
        12: 'weatherStationImageFile',
    };
    const formRef = ref();
    const labelCol = {
        style: {
            width: '180px',
            marginRight: '8px',
        },
    };
    const disabled = ref(false);
    const wrapperCol = {
        style: {
            width: '534px',
        },
    };
    // 客服信息
    const customInfos = ref();
    //form表单字段
    const formState = ref({
        projectName: '',
        isAnemometerTowerData: 1,
        anemometerTowerFile: [],
        isWeatherStationData: 0,
        weatherStationFile: [],
        weatherStationImageFile: [],
    });
    const waitHandle = [
        // 'anemometerTowerFile',
        'geologicalReportFile',
        'accessSubstationPoints',
        'topographicMapFile',
        'systemReportFile',
        // 'weatherStationFile',
        // 'weatherStationImageFile',
        'eiaReportFile',
        'waterConservationReportFile',
    ];
    const checkFilePathUpload = (rule, value, callback) => {
        if (value.length > 0) {
            return new Promise((resolve, reject) => {
                let isAllHasPassed = value.some(
                    (item) => item.isPassed && item.isPassed === 'false',
                );
                if (isAllHasPassed) {
                    return reject('');
                }
                let isAllHasFilePath = value.every((item) => item.filePath);
                if (!isAllHasFilePath) {
                    return reject('请等待文件全部上传成功后再提交');
                } else {
                    resolve();
                }
            });
        } else {
            return Promise.reject(`${rule.fieldMessage}`);
        }
    };
    const validatorPreferHubHeight = (rule, value, callback) => {
        if (!value) {
            return Promise.reject('请输入推算轮毂高度');
        }
        if (isNaN(Number(value))) {
            return Promise.reject('请输入50~200之前的整数');
        } else {
            const formateValue = parseInt(Number(value));
            if (formateValue < 50 || formateValue > 200) {
                return Promise.reject('请输入50~200之间的整数');
            } else {
                formState.value.preferHubHeight = formateValue;
                return Promise.resolve();
            }
        }
    };
    // 表单校验规则
    const rules = {
        projectName: [
            {
                required: true,
                message: '请输入项目名称',
                trigger: 'blur',
            },
        ],
        preferHubHeight: [
            {
                required: true,
                trigger: 'blur',
                validator: validatorPreferHubHeight,
            },
        ],
        isAnemometerTowerData: [
            {
                required: true,
                message: '请选择测风塔数据',
                trigger: 'change',
            },
        ],
        anemometerTowerFile: [
            {
                required: true,
                trigger: ['blur'],
                fieldMessage: '请上传测风塔文件',
                validator: checkFilePathUpload,
            },
        ],
        isWeatherStationData: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择气象站相关数据',
            },
        ],
        weatherStationFile: [
            {
                required: true,
                trigger: ['blur'],
                fieldMessage: '请上传气象站文件',
                validator: checkFilePathUpload,
            },
        ],
    };
    // obs上传文件路径
    const obsFilePath = ref('');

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
    // 单选按钮更改时，需要变更数据
    const changeEmptyData = (e) => {
        formState.value[e] = [];
        if (e === 'weatherStationFile') {
            formState.value.weatherStationImageFile = [];
            weatherStationFileIsPass.value = false;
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
    // 验证变电站位置经纬度（渲染到地图）
    const checkStationLngLat = async () => {
        if (formState.value.accessSubstationLng && formState.value.accessSubstationLat) {
            const res = await formatLatLng(
                [
                    {
                        lng: formState.value.accessSubstationLng,
                        lat: formState.value.accessSubstationLat,
                    },
                ],
                'lng',
                'lat',
            );
            console.log(res);
            res.length &&
                eventBus.emit('uploadSubStation', [
                    { longitude: res[0]['lng'], latitude: res[0]['lat'] },
                ]);
        } else {
            eventBus.emit('uploadSubStation', []);
        }
    };
    // 校验测风塔文件
    const checkWindTowerFileIsPass = async () => {
        let result = false;
        try {
            let params = {
                capacityMode: 1,
                currentProjectCapacity: sessionStorage.getItem('currentProjectCapacity'),
                coordinateList: fieldFanDataStore.pointData,
                cftPointList: pointList.value,
                projectId: sessionStorage.getItem('projectID'),
            };
            let res = await checkRadius(params);
            if (res.code == 200) {
                if (res.data && res.data.length > 0) {
                    // 根据数组里面的下标值，拼接字符串
                    res.data.forEach((item, index) => {
                        formState.value.anemometerTowerFile[item]['msg'] =
                            '该塔位置导致场区计算面积超过系统计算阈值，请删除或联系客服处理';
                    });
                    anemometerTowerFileRef.value.recordData(formState.value.anemometerTowerFile);
                    Modal.warning({
                        title: '温馨提示',
                        content: h('div', { class: 'modal-content-div' }, [
                            h(
                                'p',
                                `存在测风塔位置偏离场区过远，导致场区计算面积超过系统计算阈值，请删除该塔或联系客服处理`,
                            ),
                            h('p', { class: 'modal-content-desc' }),
                            h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                        ]),
                        okText: '去查看测风塔',
                        onOk: () => {
                            anemometerTowerFileRef.value.scrollToSpecificItem(res.data[0]);
                        },
                    });
                    return result;
                } else {
                    return (result = true);
                }
            } else {
                message.error(res.msg);
                return (result = false);
            }
        } catch (err) {
            return (result = false);
        }
    };
    // 校验表单数据
    const validateForm = async () => {
        let flag = false;
        return formRef.value
            .validate()
            .then(async () => {
                if (formState.value.isAnemometerTowerData == 1) {
                    // let result = await checkWindTowerFileIsPass();
                    // result ? (flag = true) : (flag = false);
                    flag = true;
                } else {
                    flag = true;
                }
                return flag;
            })
            .catch((error) => {
                // formRef.value.scrollToField(error.errorFields[0].name); // 滚动到对应字段位置
                console.log('error', error);
                setTimeout(() => {
                    const errorDiv = document.getElementsByClassName('ant-form-item-explain-error');
                    errorDiv.length &&
                        errorDiv[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 20);
                return (flag = false);
            });
    };
    // 保存数据
    const submitFormData = (data, type) => {
        formLoading.value = true;
        saveFormData(data)
            .then((res) => {
                formLoading.value = false;
                if (res.code === 200) {
                    message.success('保存成功');
                    if (type === 'next') {
                        eventBus.emit('validateStep', 3);
                    } else {
                        gtag('event', 'save_draft', {
                            user_info_id: sessionStorage.getItem('userId'),
                            project_info_id: sessionStorage.getItem('projectID'),
                        });
                        router.push({
                            path: router.currentRoute.value.fullPath,
                            query: {
                                type: 'draft',
                            },
                        });
                    }
                } else {
                    if (res.code == 409) {
                        Modal.warning({
                            title: '温馨提示',
                            content: h('div', { class: 'modal-content-div' }, [
                                h('p', res.msg),
                                h('p', { class: 'modal-content-desc' }),
                                h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                            ]),
                            okText: '我知道了',
                            onOk: () => {
                                console.log('关闭，并回到第一步！');
                            },
                        });
                    }
                    message.error(res.msg);
                }
            })
            .catch((err) => {
                formLoading.value = false;
            });
    };
    // 更新接口
    const updateFormDataSubmit = (data, type) => {
        formLoading.value = true;
        updateFormData(data).then((res) => {
            if (res.code === 200) {
                formLoading.value = false;
                message.success('更新成功');
                if (type === 'next') {
                    eventBus.emit('validateStep', 3);
                }
            } else {
                message.error(res.msg);
            }
        });
    };

    const transformObjToString = (obj) => {
        let newObj = {};
        for (let key in obj) {
            if (waitHandle.includes(key)) {
                newObj[key] = JSON.stringify(obj[key]);
            } else {
                newObj[key] = obj[key];
            }
        }
        delete newObj.weatherStationImageFile;
        delete newObj.accessSubstationLat;
        delete newObj.accessSubstationLng;
        return newObj;
    };
    // 获取项目详情
    const getProjectInfo = async () => {
        let id = sessionStorage.getItem('projectID');
        let result = await selectProjectInfoById({ id });
        if (result.code === 200) {
            console.log(result.data);
            pointList.value = result.data.cftPointList ? JSON.parse(result.data.cftPointList) : [];
            eventBus.emit('uploadTower', pointList.value);
            let {
                projectName,
                isAnemometerTowerData,
                isTopographicMap,
                isSystemReport,
                accessSubstationName,
                isWeatherStationData,
                isEiaReport,
                isWaterConservationReport,
                id,
                isAvoidAreasData,
                isCanDeployableAreaData,
                cableLayingMethod,
                iceThickness,
                dirtyLevel,
                sendOutUnitPrice,
                sendOutType,
                landAcquisitionType,
            } = result.data;
            formState.value = {
                projectName: projectName || '',
                isAnemometerTowerData: isAnemometerTowerData || 0,
                isTopographicMap: isTopographicMap || 0,
                isSystemReport: isSystemReport || 0,
                accessSubstationName: accessSubstationName || '',
                isWeatherStationData: isWeatherStationData || 0,
                isEiaReport: isEiaReport || 0,
                isWaterConservationReport: isWaterConservationReport || 0,
                isAvoidAreasData: isAvoidAreasData || 0,
                isCanDeployableAreaData: isCanDeployableAreaData || 0,
                cableLayingMethod: cableLayingMethod || 0,
                iceThickness: iceThickness || 999,
                dirtyLevel: dirtyLevel || 0,
                id,
                sendOutUnitPrice: sendOutUnitPrice,
                sendOutType: sendOutType || 1,
                landAcquisitionType: landAcquisitionType || 0,
            };
            for (let key in detailObj) {
                let dataKey = result.data.projectFileList?.filter((item) => item.fileType == key);
                let checkData = dataKey.map((item) => {
                    let { fileName, filePath, fileSuffix: suffix, id, uid, projectId } = item;
                    return {
                        fileName,
                        filePath,
                        suffix,
                        id,
                        uid,
                        projectId,
                    };
                });
                formState.value[detailObj[key]] = dataKey ? checkData : [];
            }
            let points = result.data.accessSubstationPoints
                ? JSON.parse(result.data.accessSubstationPoints)
                : [];
            formState.value.accessSubstationLng = points?.length > 0 ? points[0] : '';
            formState.value.accessSubstationLat = points?.length > 1 ? points[1] : '';
            formState.value.anemometerTowerFile =
                formState.value.anemometerTowerFile.length > 0
                    ? JSON.parse(formState.value.anemometerTowerFile[0]['filePath'])
                    : [];
            formState.value.weatherStationFile.length > 0
                ? (weatherStationFileIsPass.value = true)
                : (weatherStationFileIsPass.value = false);
            let result1 = cloneDeep(formState.value.weatherStationImageFile);
            result1 &&
                result1.forEach((item, index) => {
                    getObsImgPath2(item, index, 'weather');
                });
            let result2 = cloneDeep(formState.value.anemometerTowerFile);
            result2.forEach((item, index) => {
                if (item.children.length > 0) {
                    item.children.forEach((child, childIndex) => {
                        getObsImgPath2(child, index, childIndex, 'anemometerTowerFile');
                    });
                }
            });
            if (formState.value.isAnemometerTowerData) {
                nextTick(() => {
                    anemometerTowerFileRef.value.recordData(formState.value.anemometerTowerFile);
                    anemometerTowerFileRef.value.recordPointList(
                        formState.value.cftPointList
                            ? JSON.parse(formState.value.cftPointList)
                            : [],
                    );
                });
            }
        }
    };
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
            console.log(res);
            if (res.code == 200) {
                if (res.data && JSON.parse(res.data).length) {
                    JSON.parse(res.data).map((item) => {
                        const objItem = {};
                        objItem[lngStr] = item.longitude;
                        objItem[latStr] = item.latitude;
                        result.push(objItem);
                    });
                    console.log(result, '转完的结果');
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
    // 项目名称格式处理，结尾没有工程、项目两个字要拼接“工程”
    const checkProjectName = (name) => {
        if (name.indexOf('项目') > -1 || name.indexOf('工程') > -1) {
            return name;
        } else {
            return name + '工程';
        }
    };
    // 提交
    const nextThreetStep = useDebounceFn(async (type) => {
        const regex = /:443\/(.*?)\?/;
        let isEdit = route.query.type;
        let result = await validateForm();
        if (!result) return;
        let checkweatherImg =
            formState.value.weatherStationImageFile &&
            formState.value.weatherStationImageFile.length > 0
                ? formState.value.weatherStationImageFile.map((item) => {
                      let pathDetail = item.filePath.match(regex);
                      return {
                          ...item,
                          filePath: pathDetail && pathDetail[1],
                          fileType: '12',
                      };
                  })
                : [];
        formState.value.weatherStationFile.forEach((item) => {
            item.fileType = '7';
        });
        let data = {
            ...transformObjToString(formState.value),
            step: 2,
            projectName: checkProjectName(formState.value.projectName),
            preferHubHeight: formState.value.preferHubHeight,
            itemType: publicDataStore.createProjectMode,
            id: sessionStorage.getItem('projectID'),
            weatherStationFile:
                formState.value.isWeatherStationData == 1
                    ? JSON.stringify([formState.value.weatherStationFile[0]])
                    : '[]',
            weatherStationImageFile: JSON.stringify(checkweatherImg),
            obsPath: obsFilePath.value,
            cftPointList: JSON.stringify(pointList.value),
        };
        let anemometerTowerFile = data.anemometerTowerFile.map((item) => {
            return {
                fileName: item.fileName,
                filePath: item.filePath,
                children: item?.children.map((child) => {
                    let pathDetail = child.match(regex);
                    return pathDetail && pathDetail[1];
                }),
            };
        });
        data.anemometerTowerFile = JSON.stringify(anemometerTowerFile);

        const submitEvent = () => {
            if (isEdit === 'edit') {
                data.projectId = sessionStorage.getItem('projectID');
                delete data.id;
            }
            console.log(formState.value.weatherStationFile, '提交数据', data);
            return;
            if (type === 'next') {
                isEdit == 'edit'
                    ? updateFormDataSubmit(data, 'next')
                    : submitFormData(data, 'next');
            } else {
                submitFormData(data, 'draft');
            }
        };
        submitEvent();
    });
    watch(
        () => props.stepProps,
        async (val) => {
            if (val === 1) {
                obsFilePath.value = sessionStorage.getItem('obsFilePath');
                if (route.query.type) {
                    if (sessionStorage.getItem('stepCountBack')) {
                        sessionStorage.removeItem('stepCountBack');
                    }
                    getProjectInfo();
                }
            }
        },
        { immediate: true },
    );
    const getObsImgPath2 = (path, index, childIndex, type) => {
        if (type == 'anemometerTowerFile') {
            // 测风塔
            if (path.includes('http')) {
                formState.value.anemometerTowerFile[index].children[childIndex] = path;
                return;
            }
            obsUpload
                .getFileUrl(decodeURIComponent(path), sessionStorage.getItem('obsFilePath') || '')
                .then((res) => {
                    formState.value.anemometerTowerFile[index].children[childIndex] = res;
                });
        } else {
            // 气象站图片
            if (path.filePath.includes('http')) {
                formState.value.weatherStationImageFile[index] = {
                    fileName: path.fileName,
                    filePath: path.filePath,
                    suffix: path.suffix || path.fileSuffix,
                };
                return;
            }
            obsUpload
                .getFileUrl(
                    decodeURIComponent(path.filePath),
                    sessionStorage.getItem('obsFilePath') || '',
                )
                .then((res) => {
                    formState.value.weatherStationImageFile[index] = {
                        fileName: path.fileName,
                        filePath: res,
                        suffix: path.suffix || path.fileSuffix,
                    };
                });
        }
    };
    const downTemplate = () => {
        window.open(templatePath['weather']);
    };
    // 删除文件之后
    const changeWeatherImgShow = () => {
        weatherStationFileIsPass.value = false;
        formState.value.weatherStationImageFile = [];
        formRef.value.validateFields(['weatherStationFile']);
    };
    // 校验气象文件
    const checkWeatherFile = async (val) => {
        weatherStationFileIsPass.value = false;
        try {
            let params = {
                objectKey: val.filePath,
            };
            let res = await checkClimateFile(params);
            return res;
        } catch (err) {}
    };
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    });
</script>

<style scoped lang="scss">
    @import './createProjectForm.scss';
</style>
