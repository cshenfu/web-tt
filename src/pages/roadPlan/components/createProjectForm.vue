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
            <a-form-item label="风机点位" name="fanLocation">
                <fanPoint
                    style="margin-top: -10px"
                    ref="fanPointRef"
                    :pointType="1"
                    :noNeedPointData="true"
                    :illustrate="''"
                    @checkFormValidateFields="checkFormValidateFieldsFan"
                    @clearValidateFan="clearValidateFan"
                ></fanPoint>
            </a-form-item>
            <a-form-item label="升压站点位" name="boosterLocation">
                <fanBooster
                    style="margin-top: -10px"
                    ref="fanBoosterRef"
                    :pointType="1"
                    :noNeedPointData="true"
                    :illustrate="''"
                    :boosterLocationHandleForm="formState.boosterLocationHandleForm"
                    :mapKey="itemIndex"
                    @checkFormValidateFields="checkFormValidateFieldsBooster"
                    @clearValidateFan="clearValidateFan"
                    @clearBooster="clearBoosterDataEvent"
                ></fanBooster>
            </a-form-item>
            <a-form-item label="规划路宽" name="roadWidth">
                <div class="road-group-template">
                    <a-form-item label="进站道路路面宽度" name="enTryRoadWidth">
                        <a-input-number
                            addon-after="m"
                            v-model:value="formState.enTryRoadWidth"
                            placeholder="请输入"
                            :controls="false"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="场内道路路面宽度" name="internalRoadWidth">
                        <a-input-number
                            addon-after="m"
                            v-model:value="formState.internalRoadWidth"
                            placeholder="请输入"
                            :controls="false"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="检修道路路面宽度" name="repairRoadWidth">
                        <a-input-number
                            addon-after="m"
                            v-model:value="formState.repairRoadWidth"
                            placeholder="请输入"
                            :controls="false"
                        ></a-input-number>
                    </a-form-item>
                </div>

                <p>说明：道路的路基宽度=道路路面宽地+1m</p>
            </a-form-item>
            <a-form-item label="地勘报告" name="isGeologicalSurveyReport" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isGeologicalSurveyReport"
                    @change="changeEmptyData('geologicalReportFile')"
                    :class="
                        formState.isGeologicalSurveyReport == 1
                            ? 'position-margin form-item-margin'
                            : ''
                    "
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>

                <template v-if="formState.isGeologicalSurveyReport == 1">
                    <a-form-item
                        label="是否本场区"
                        name="geologicalReportType"
                        class="input-margin"
                    >
                        <a-radio-group v-model:value="formState.geologicalReportType">
                            <a-radio :value="1">是本场区</a-radio>
                            <a-radio :value="2">临近场区</a-radio>
                        </a-radio-group>
                    </a-form-item>
                    <a-form-item label="" name="geologicalReportFile" class="input-margin">
                        <Upload
                            v-model:defaultFiles="formState.geologicalReportFile"
                            :fileTypes="GEOLOGY_FILE_TYPES"
                            :fileSize="500"
                            :maxCount="10"
                            :fileTypeMessage="'文件类型只支持doc、docx、pdf'"
                            fileSizeMessage="文件最大200M"
                            @upFileList="(val) => getUploadFile(val, 'geologicalReportFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >说明：目前支持 doc、docx、pdf 格式<br />
                                    pdf需非拍摄、扫描照片/图片，最多上传1个文件
                                </div>
                            </template>
                        </Upload>
                    </a-form-item>
                </template>
            </a-form-item>
            <a-form-item label="地形图" name="isTopographicMap" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isTopographicMap"
                    @change="changeEmptyData('topographicMapFile')"
                    :class="formState.isTopographicMap == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item
                    label=""
                    name="topographicMapFile"
                    v-if="formState.isTopographicMap == 1"
                    class="input-margin"
                >
                    <Upload
                        v-model:defaultFiles="formState.topographicMapFile"
                        :fileTypes="'dwg,dxf'"
                        :fileSize="500"
                        :dataObj="dataObj"
                        :maxCount="1"
                        fileTypeMessage="请选择正确的文件类型"
                        fileSizeMessage="请选择大小限制范围内的文件进行操作"
                        @upFileList="(val) => getUploadFile(val, 'topographicMapFile')"
                    >
                        <template #tip>
                            <div class="tip">
                                说明：目前支持 dwg、dxf
                                格式，最多上传1个文件，文件最大500M。如有更大文件请联系客服处理
                                <!-- 目前支持 tif、dwg 压缩的zip格式，<br />
                                最多上传一个文件，文件最大500M。如有更大文件请联系客服处理 -->
                            </div>
                        </template>
                    </Upload>
                </a-form-item>
            </a-form-item>
            <a-form-item label="场区已有道路" name="isHasRoad">
                <a-radio-group
                    v-model:value="formState.isHasRoad"
                    @change="changeEmptyData('avoidAreasDataJson')"
                    :class="formState.isAvoidAreasData == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item label="" name="avoidAreasDataJson" v-if="formState.isHasRoad == 1">
                    <uploadFolder
                        ref="avoidAreasReportRef"
                        :otherFileType="'kmz,kml,ovkml,xlsx'"
                        :isNeedRenderToMap="true"
                        :descTip="'说明：支持kmz/kml/ovkml/shp格式数据，shp格式数据必须包含.shp/.shx/.prj/.dbf文件，最多上传5个文件。道路数据需为中心线类型数据'"
                        @getCheckData="
                            (val) => getCheckAvoidData(val, 'avoidAreasDataJson', true, 'line')
                        "
                        @renderDataToMap="(val) => renderDataToMap(val)"
                    ></uploadFolder>
                </a-form-item>
            </a-form-item>
            <a-form-item label="避让区域" name="isAvoidAreasData">
                <a-radio-group
                    v-model:value="formState.isAvoidAreasData"
                    @change="changeEmptyData('avoidAreasDataJson')"
                    :class="formState.isAvoidAreasData == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item
                    label=""
                    name="avoidAreasDataJson"
                    v-if="formState.isAvoidAreasData == 1"
                >
                    <uploadFolder
                        :descTip="'说明：支持kmz/kml/ovkml/shp格式数据，shp格式数据必须包含.shp/.shx/.prj/.dbf文件，最多上传5个文件'"
                        ref="avoidAreasReportRef"
                        @getCheckData="(val) => getCheckAvoidData(val, 'avoidAreasDataJson')"
                    ></uploadFolder>
                </a-form-item>
            </a-form-item>
            <a-form-item class="form-btn-footer" :wrapperCol="{ style: { width: '100%' } }">
                <a-button
                    :disabled="disabled"
                    class="next-step"
                    v-softDog="{
                        callback: nextThreetStep,
                        params: 'next',
                        packageType: PACKAGE_TYPE_TT['anemometer'],
                    }"
                    type="primary"
                    >提交</a-button
                >
            </a-form-item>
        </a-form>
    </div>
</template>

<script setup>
    import dayjs from 'dayjs';
    import { useDebounceFn } from '@vueuse/core';
    import { ref, nextTick, onMounted, watch, h, createVNode } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import eventBus from '@/utils/eventBus';
    import Upload from '@/components/steps/components/upload/Upload.vue';
    import AnemometerTower from '@/components/steps/components/upload/AnemometerTower.vue';
    import ClimateTip from '@/components/steps/components/ClimateTip.vue';
    import { message, Modal } from 'ant-design-vue';
    import {
        checkClimateFile,
        checkMesoscaleAndWindTowerAndRegion,
    } from '@/api/modules/wind/secondStep';
    import { saveFormData } from '@/api/modules/wind/anemometer/firstStep';
    import { useOssUpload } from '@/components/ossClient/modifytUpload';
    import { cloneDeep } from 'lodash-es';
    import { templatePath, PACKAGE_TYPE, PACKAGE_TYPE_TT } from '@/assets/js/static.js';
    import { extractOssPath } from '@/utils/utils';
    import MesoscalePoint from '@/components/steps/components/mesoscalePoint/mesoscalePoint.vue';
    import MesoscaleTip from '@/components/steps/components/MesoscaleTip.vue';
    import { generateWindProfile } from '@/utils/generateWind.js';
    import fanPoint from '@/components/steps/components/fanPoint/fanPoint.vue';
    import fanBooster from '@/components/steps/components/fanBooster/fanBooster.vue';
    import uploadFolder from '@/components/steps/components/UploadFolder.vue';
    import JSZip from 'jszip';
    import { formatKMLFileEvent } from '@/utils/formatKMLFile';
    import { coverPoints } from '@/api/modules/base.js';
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
    const mesoscalePoint = ref([]); // 中尺度数据点位
    const weatherStationFileIsPass = ref(false);
    const ossUpload = useOssUpload();
    const formLoading = ref(false);
    const dataObj = ref({
        id: 1,
        val: 2,
    });
    const GEOLOGY_FILE_TYPES = 'doc,docx,pdf';
    const FILE_TYPES = 'xlsx,shp,shx,prj,dbf,kml,kmz,ovkml';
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
        fanLocation: 1,
        boosterLocation: 1,
        // 规划路宽相关参数
        enTryRoadWidth: null,
        internalRoadWidth: null,
        repairRoadWidth: null,
        isGeologicalSurveyReport: 1,
        isTopographicMap: 1,
        isHasRoad: 1,
        isAvoidAreasData: 1,
        geologicalReportType: 1,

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
    // kml文件预处理
    const proFormatKMLFile = async (file) => {
        let kmlResultData = null;
        const handleKmlFileData = (kmlResultData) => {
            // 文件存在有效数据，进行下面特殊格式处理
            let originData = kmlResultData.lineData.length ? kmlResultData.lineData : [];
            if (!originData.length) {
                message.error('导入数据需为中心线类型数据，请重新上传！');
                return false;
            }
            if (originData.length) {
                // getFileDataToHandle(file, originData, isPoint);
                eventBus.emit('uploadLine', {data: originData, name: 'kml'});
            }
        };
        // kmz格式文件处理，解压出kml文件
        const kmzFileEvent = async (fileParams) => {
            const jszip = new JSZip();
            const jszipResult = await jszip.loadAsync(fileParams);
            console.log(jszipResult);
            // 找到kmz中kml文件索引值
            const kmlFileIndex = Object.keys(jszipResult.files).findIndex(
                (ele) => ele.indexOf('.kml') > -1,
            );
            console.log(kmlFileIndex);
            if (kmlFileIndex == -1) {
                fanPointLoading.value = false;
                message.error('导入数据需为单个数据，请重新上传！');
                return false;
            }
            const kmlFile = Object.values(jszipResult.files)[kmlFileIndex];
            if (kmlFile) {
                const kmlText = await kmlFile.async('text');
                kmlResultData = formatKMLFileEvent(kmlText);
                console.log(kmlResultData, '处理完的kml数据');
                if (kmlResultData.lineData.length) {
                    handleKmlFileData(kmlResultData);
                } else {
                    message.error('导入数据需为中心线类型数据，请重新上传！');
                    // 需要删除文件数据
                }
            }
        };

        if (file.name.toLocaleLowerCase().indexOf('.kmz') > -1) {
            await kmzFileEvent(file);
            return false;
        } else if (
            file.name.toLocaleLowerCase().indexOf('.kml') > -1 ||
            file.name.toLocaleLowerCase().indexOf('.ovkml') > -1
        ) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const kmlText = e.target.result;
                kmlResultData = formatKMLFileEvent(kmlText);
                console.log(kmlResultData);
                if (
                    (kmlResultData.polygonData && kmlResultData.polygonData.length) ||
                    (kmlResultData.pointData && kmlResultData.pointData.length)
                ) {
                    handleKmlFileData(kmlResultData);
                } else {
                    fanPointLoading.value = false;
                    message.error('导入数据需为单个或多个封闭区域(点)数据，请重新上传！');
                    fanLocationRef.value.deleteItem();
                }
            };
            reader.readAsText(file);
        }
    };
    // 经纬度格式化处理，大地坐标转十进制经纬度
    const formatLatLng = async (data, lngStr, latStr) => {
        const formatData = [];
        const result = [];
        data.length &&
            data.map((ele) => {
                formatData.push({
                    longitude: (ele[lngStr] || ele[0]) + '',
                    latitude: (ele[latStr] || ele[1]) + '',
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
    // 获取避让区域数据
    const getCheckAvoidData = async (val, type, renderDataToMap, dataType) => {
        formState.value[type] = val;
        if (val.length.length) {
            formRef.value.validateFields([type]);
        }
        console.log('获取避让区域', val);
        if (renderDataToMap) {
            // 需要验证数据格式是否正确，正确渲染到地图上
            if (val.length) {
                for (let i = 0; i < val.length; i++) {
                    let shpFile, dbfFile, shxFile, prjFile;
                    for (let j = 0; j < val[i]['files'].length; j++) {
                        const ext = val[i]['files'][j]['ext'];
                        if (ext.includes('kml') || ext.includes('kmz') || ext.includes('ovkml')) {
                            val[i]['files'][j]['file'] &&
                                proFormatKMLFile(val[i]['files'][j]['file']);
                        }
                        if (ext.includes('shp')) {
                            shpFile = val[i]['files'][j]['file'];
                        } else if (ext.includes('dbf')) {
                            dbfFile = val[i]['files'][j]['file'];
                        } else if (ext.includes('shx')) {
                            shxFile = val[i]['files'][j]['file'];
                        } else if (ext.includes('prj')) {
                            prjFile = val[i]['files'][j]['file'];
                        }
                    }
                    if (shpFile && dbfFile && shxFile && prjFile) {
                        console.log(val[i]);
                        const shapefileData = [];
                        const processShapefile = (shpBuffer, dbfBuffer, shxFile, prjFile) => {
                            // 渲染线数据到地图上
                            const showDisplayResults = () => {
                                console.log('最后读出来的shp文件数据', shapefileData);
                                let notLineDataKey = false;
                                const formatRenderMapData = [];
                                for (let h = 0; h < shapefileData.length; h++) {
                                    const element = shapefileData[h];
                                    if (element['geometry']['type'] !== 'LineString') {
                                        notLineDataKey = true;
                                    }
                                    formatRenderMapData.push(element['geometry']['coordinates']);
                                }
                                if (notLineDataKey) {
                                    message.error('文件中存在非线类型数据, 请重新上传！');
                                    return false;
                                }
                                formatRenderMapData.length && eventBus.emit('uploadLine', {data: formatRenderMapData, name: 'lineType'});
                            }
                            shapefile.open(shpBuffer, dbfBuffer, shxFile, prjFile).then(source => {
                                console.log(source);
                                return source.read().then(async function log(result) {
                                    console.log(result);
                                    if (result.done) {
                                        showDisplayResults();
                                        return;
                                        console.log(result.value.geometry.coordinates);
                                        const re = await formatLatLng(
                                            result.value.geometry.coordinates,'lng','lat');
                                        const formatData = [];
                                        if (re?.length) {
                                            for( let k = 0; k < re.length; k++) {
                                                formatData.push([re[k]['lng'], re[k]['lat']])
                                            }
                                        }
                                        eventBus.emit('uploadLine', {data: [result.value.geometry.coordinates], name: val[i]['baseName']});
                                    }
                                    shapefileData.push(result.value)
                                    return source.read().then(log);
                                })
                            })
                        }


                        const shpReader = new FileReader();
                        shpReader.onload = function (e) {
                            const shpArrayBuffer = e.target.result;

                            // 如果有DBF文件，也读取它
                            if (dbfFile) {
                                const dbfReader = new FileReader();
                                dbfReader.onload = function (e) {
                                    const dbfArrayBuffer = e.target.result;
                                    processShapefile(shpArrayBuffer, dbfArrayBuffer);
                                };
                                dbfReader.readAsArrayBuffer(dbfFile);
                            } else {
                                processShapefile(shpArrayBuffer, null);
                            }
                        };
                        shpReader.readAsArrayBuffer(shpFile);
                    }
                }
            }
        }
    };
    // 转换避让区域与可布机风机区域
    const changeDataFormat = (data, type) => {
        let result = [];
        if (!data.length > 0) {
            return result;
        }
        result = formState.value[type].map((item) => {
            return {
                fileName: item.baseName,
                files: item.files.map((m) => {
                    return {
                        fileName: m.file.name,
                        filePath: m.filePath,
                        fileSuffix: m.ext,
                    };
                }),
            };
        });
        return result;
    };
    const checkIsMesoscaleFile = (_rule, value, callback) => {
        console.log(value, 'value', _rule);
        if (value) {
            if (formState.value.mesoscalePointFile.length) {
                return Promise.resolve();
            } else {
                message.error('请上传中尺度数据');
                return Promise.reject('请上传中尺度数据');
            }
        } else {
            return Promise.resolve();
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
        fanLocation: [
            {
                required: true,
            },
        ],
        boosterLocation: [
            {
                required: true,
            },
        ],
        roadWidth: [
            {
                required: true,
            },
        ],
        geologicalReportType: [
            {
                required: true,
            },
        ],
        enTryRoadWidth: [
            {
                required: true,
                message: '请输入进站道路路面宽度',
                trigger: 'blur',
            },
        ],
        internalRoadWidth: [
            {
                required: true,
                message: '请输入场内道路路面宽度',
                trigger: 'blur',
            },
        ],
        repairRoadWidth: [
            {
                required: true,
                message: '请输入检修道路路面宽度',
                trigger: 'blur',
            },
        ],
        isGeologicalSurveyReport: [
            {
                required: true,
            },
        ],
        isTopographicMap: [
            {
                required: true,
            },
        ],
        isHasRoad: [
            {
                required: true,
            },
        ],
        isAvoidAreasData: [
            {
                required: true,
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
    // 校验中尺度文件
    const checkMesoscaleFileIsPass = async () => {
        let result = true;
        console.log('进入校验事件');
        // try {
        // 校验降尺度风速数据
        const eachHeightSpeedData = mesoscalePointFileRef.value.getData();
        console.log(eachHeightSpeedData, 'eachHeightSpeedData');
        console.log(formState.value.mesoscalePointFile);
        if (!eachHeightSpeedData) {
            formState.value.mesoscalePointFile[0]['msg'] = '请至少完整填写3个降尺度风速数据';
            mesoscalePointFileRef.value.recordData(formState.value.mesoscalePointFile);
            message.error('请至少完整填写3个降尺度风速数据');
            formState.value.eachHeightSpeed = [];
            return false;
        } else {
            formState.value.mesoscalePointFile[0]['msg'] = '';
            formState.value.eachHeightSpeed = eachHeightSpeedData;
        }
        console.log(mesoscalePoint.value, '中尺度点位数据');
        // console.log(fieldFanDataStore.pointData, '场区点位数据');
        console.log(pointList.value, '测风塔点位数据');
        const mesoscaleData = JSON.parse(JSON.stringify(mesoscalePoint.value[0]));
        delete mesoscaleData.alt;
        mesoscaleData.latitude = parseFloat(mesoscaleData.latitude);
        mesoscaleData.longitude = parseFloat(mesoscaleData.longitude);
        const rew = await checkMesoscaleAndWindTowerAndRegion({
            towerPoints: pointList.value,
            mesoscalePoint: mesoscaleData,
            regionPoints: [],
        });
        if (rew.code !== 200) {
            formState.value.mesoscalePointFile[0]['msg'] = rew.msg;
            message.error(rew.msg);
            mesoscalePointFileRef.value.recordData(formState.value.mesoscalePointFile);
            return false;
        }
        console.log(rew, '结果数据');
        return true;
        // } catch (err) {
        //     return (result = false);
        // }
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

    // 校验风机文件数据
    const checkFormValidateFieldsFan = () => {
        formRef.value.validateFields(['fanLocation']);
    };
    // 校验升压站文件数据
    const checkFormValidateFieldsBooster = () => {
        formState.value.userBoosterStationAreaPoint = [];
        if (fanBoosterRef.value && fanBoosterRef.value.length) {
            // 拿到数据渲染到 formState.value.boosterStationLocations中
            for (let index = 0; index < fanBoosterRef.value.length; index++) {
                const fanBoosterRefEle = fanBoosterRef.value[index];
                if (!formState.value.boosterStationLocations[index]) {
                    formState.value.boosterStationLocations[index] = {};
                }
                let obj = {
                    lng: '',
                    lat: '',
                };
                if (fanBoosterRefEle.boosterPointFileData[0]) {
                    obj = {
                        lng: fanBoosterRefEle.boosterPointFileData[0].longitude
                            ? fanBoosterRefEle.boosterPointFileData[0].longitude
                            : fanBoosterRefEle.boosterPointFileData[0].lng
                              ? fanBoosterRefEle.boosterPointFileData[0].lng
                              : '',
                        lat: fanBoosterRefEle.boosterPointFileData[0].latitude
                            ? fanBoosterRefEle.boosterPointFileData[0].latitude
                            : fanBoosterRefEle.boosterPointFileData[0].lat
                              ? fanBoosterRefEle.boosterPointFileData[0].lat
                              : '',
                        isBest: 1,
                    };
                } else {
                    obj = {
                        lng: '',
                        lat: '',
                        isBest: 1,
                    };
                }
                if (publicDataStore.createProjectMode == PACKAGE_TYPE.distributedDefault) {
                    obj.isBest = 1;
                }
                // 多边形封闭区域
                if (fanBoosterRefEle.boosterPointPolygonFileData.length) {
                    const polygonPoints = [];
                    for (
                        let subIndex = 0;
                        subIndex < fanBoosterRefEle.boosterPointPolygonFileData.length;
                        subIndex++
                    ) {
                        const subElement = fanBoosterRefEle.boosterPointPolygonFileData[subIndex];
                        for (let itemIndex = 0; itemIndex < subElement.length; itemIndex++) {
                            const itemElement = subElement[itemIndex];
                            polygonPoints.push({
                                lng: itemElement[1],
                                lat: itemElement[0],
                            });
                        }
                    }
                    // 存放升压站封闭区域数据
                    if (formState.value.boosterLocationHandleForm == 1) {
                        // 代表封闭区域，需要把多边形数据传给后台
                        formState.value.userBoosterStationAreaPoint[index] = {
                            boosterStationPointList: polygonPoints,
                            isBest:
                                formState.value.boosterStationLocations[index]['isBest'] ||
                                (publicDataStore.createProjectMode ==
                                PACKAGE_TYPE.distributedDefault
                                    ? 1
                                    : 0),
                        };
                    }
                }
                formState.value.boosterStationLocations[index] = {
                    ...formState.value.boosterStationLocations[index],
                    ...obj,
                };
                if (fanBoosterRefEle.boosterPointFileInfo.length) {
                    formState.value.boosterStationFilesList[index] =
                        fanBoosterRefEle.boosterPointFileInfo[0];
                }
            }
            console.log(formState.value.userBoosterStationAreaPoint, '用户上传封闭');
        }
        formRef.value.validateFields(['boosterStationLocations']);
    };

    // 校验场区已有道路数据是否是线类型
    const renderDataToMap = (val) => {
        console.log(val);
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
                }
                if (formState.value.isMesoscaleFile == 1) {
                    console.log('mesoscale');
                    let result = await checkMesoscaleFileIsPass();
                    result ? (flag = true) : (flag = false);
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
                        router.push({
                            path: '/platform/reportResult',
                            query: {
                                projectType: 1,
                            },
                        });
                    } else {
                        gtag('event', 'save_draft', {
                            user_info_id: sessionStorage.getItem('userId'),
                            project_info_id: sessionStorage.getItem('projectID'),
                        });
                        // router.push({
                        //     path: router.currentRoute.value.fullPath,
                        //     query: {
                        //         type: 'draft',
                        //     },
                        // });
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
    // 项目名称格式处理，结尾没有工程、项目两个字要拼接“工程”
    const checkProjectName = (name) => {
        if (name.indexOf('项目') > -1 || name.indexOf('工程') > -1) {
            return name;
        } else {
            return name + '工程';
        }
    };
    const downMesoscaleTemplate = () => {
        window.open(templatePath['windMesoscale']);
    };
    // 提交
    const nextThreetStep = useDebounceFn(async (type) => {
        let isEdit = route.query.type;
        let result = await validateForm();
        if (!result) return;
        let checkweatherImg =
            formState.value.weatherStationImageFile &&
            formState.value.weatherStationImageFile.length > 0
                ? formState.value.weatherStationImageFile.map((item) => {
                      let pathDetail = extractOssPath(item.filePath);
                      return {
                          ...item,
                          filePath: pathDetail,
                          fileType: '12',
                      };
                  })
                : [];
        formState.value.weatherStationFile.forEach((item) => {
            item.fileType = '7';
        });

        const formatWeatherStationFileEvent = (weatherFile, weatherImgFile) => {
            console.log(weatherFile, weatherImgFile);
            const file = { ...weatherFile };
            if (weatherImgFile && weatherImgFile.length > 0) {
                file.children = [weatherImgFile[0]['filePath']];
            } else {
                file.children = [];
            }
            return JSON.stringify([file]);
        };

        let data = {
            ...transformObjToString(formState.value),
            projectName: checkProjectName(formState.value.projectName),
            preferHubHeight: formState.value.preferHubHeight,
            itemType: PACKAGE_TYPE_TT['anemometer'],
            obsPath: obsFilePath.value,
            cftPointList: JSON.stringify(pointList.value),
            mesoscalePoint: JSON.stringify(
                mesoscalePoint.value.length ? mesoscalePoint.value[0] : [],
            ), // 中尺度数据坐标
        };
        if (formState.value.isWeatherStationData) {
            data.weatherStationFile = formatWeatherStationFileEvent(
                formState.value.weatherStationFile[0],
                checkweatherImg,
            );
        } else {
            delete data.weatherStationFile;
        }
        let anemometerTowerFile = data.anemometerTowerFile.map((item) => {
            return {
                fileName: item.fileName,
                filePath: item.filePath,
                children: item?.children.map((child) => {
                    let pathDetail = extractOssPath(child);
                    return pathDetail;
                }),
            };
        });
        data.anemometerTowerFile = JSON.stringify(anemometerTowerFile);

        let mesoscaleFile = data.mesoscalePointFile.map((item) => {
            return {
                fileName: item.fileName,
                filePath: item.filePath,
                fileSuffix: item.fileName.split('.')[item.fileName.split('.').length - 1],
            };
        });
        data.mesoscaleFile = JSON.stringify(mesoscaleFile[0]); // 第一版中尺度
        delete data.mesoscalePointFile;
        if (formState.value.eachHeightSpeed?.length) {
            // 存在降尺度风速情况下，需要计算出风切变数据
            const alphaObj = generateWindProfile(formState.value.eachHeightSpeed);
            console.log(alphaObj);
            data.eachHeightSpeed = JSON.stringify(alphaObj.profile);
        } else {
            data.eachHeightSpeed = '[]';
        }
        if (!formState.value.isMesoscaleFile) {
            data.mesoscaleFile = '';
            data.mesoscalePoint = null;
            data.eachHeightSpeed = '[]';
        }
        console.log(formState.value.weatherStationFile, '提交数据', data);
        // return false;
        // 提交数据至后台
        submitFormData(data, 'next');
    });
    const getObsImgPath2 = (path, index, childIndex, type) => {
        if (type == 'anemometerTowerFile') {
            // 测风塔
            if (path.includes('http')) {
                formState.value.anemometerTowerFile[index].children[childIndex] = path;
                return;
            }
            ossUpload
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
            ossUpload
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

    const createRandom = (n) => {
        return parseInt(Math.random() * Math.pow(10, n));
    };
    // 生成项目专属随机码
    const getProjectRandom = () => {
        return dayjs(new Date()).format('YYYYMMDDHHmmss').toString() + createRandom(6);
    };
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
        // 新增项目创建一个路径地址
        obsFilePath.value =
            sessionStorage.getItem('userName') +
            '/tt/wind/pro-' +
            createRandom(6) +
            '/' +
            getProjectRandom() +
            '/od/';
        sessionStorage.setItem('obsFilePath', obsFilePath.value);
    });
</script>

<style scoped lang="scss">
    @import './createProjectForm.scss';
    :deep(.road-group-template .ant-form-item-required::before) {
        display: none !important;
    }
</style>
