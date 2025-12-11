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
                    style="margin-top: -12px"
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
                    style="margin-top: -12px"
                    ref="fanBoosterRef"
                    :pointType="1"
                    :noNeedPointData="true"
                    :illustrate="''"
                    :mapKey="0"
                    :boosterLocationHandleForm="2"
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
                <p class="tip">说明：道路的路基宽度=道路路面宽地+1m</p>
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

            <a-form-item label="场区已有道路" name="isHasRoad">
                <a-radio-group
                    v-model:value="formState.isHasRoad"
                    @change="changeEmptyData('avoidAreasDataJson')"
                    :class="formState.isHasRoad == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item label="" name="avoidAreasDataJson" v-if="formState.isHasRoad == 1">
                    <uploadFolder
                        ref="roadLineReportRef"
                        :otherFileType="'kmz,kml,ovkml,xlsx'"
                        :isNeedRenderToMap="true"
                        :isForRoadWidth="true"
                        :descTip="'说明：支持kmz/kml/ovkml/shp格式数据，shp格式数据必须包含.shp/.shx/.prj/.dbf文件，最多上传5个文件。道路数据需为中心线类型数据'"
                        @getCheckData="
                            (val) => getCheckAvoidData(val, 'hasRoadDataJson', true, 'roadLine')
                        "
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
                        @getCheckData="
                            (val) =>
                                getCheckAvoidData(val, 'avoidAreasDataJson', false, 'avoidAreas')
                        "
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
                        packageType: PACKAGE_TYPE_TT['roadPlan'],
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
    import { message, Modal } from 'ant-design-vue';
    import { saveFormData } from '@/api/modules/wind/anemometer/firstStep';
    import { useOssUpload } from '@/components/ossClient/modifytUpload';
    import { cloneDeep } from 'lodash-es';
    import { templatePath, PACKAGE_TYPE, PACKAGE_TYPE_TT } from '@/assets/js/static.js';
    import fanPoint from '@/components/steps/components/fanPoint/fanPoint.vue';
    import fanBooster from '@/components/steps/components/fanBooster/fanBooster.vue';
    import uploadFolder from '@/components/steps/components/UploadFolder.vue';
    import JSZip from 'jszip';
    import { formatKMLFileEvent } from '@/utils/formatKMLFile';
    import { coverPoints } from '@/api/modules/base.js';
    import { checkBoosterAndDevicePoints } from '@/api/modules/wind/firstStep.js';
    const router = useRouter();
    const route = useRoute();
    const props = defineProps({
        stepProps: {
            type: Number,
        },
    });
    const fanBoosterRef = ref(null); // 升压站上传文件组件
    const fanPointRef = ref(null); // 风机点位上传文件组件
    const roadLineReportRef = ref(null); // 已有道路上传文件组件
    const weatherStationFileIsPass = ref(false);
    const ossUpload = useOssUpload();
    const formLoading = ref(false);
    const dataObj = ref({
        id: 1,
        val: 2,
    });
    const GEOLOGY_FILE_TYPES = 'doc,docx,pdf';
    const FILE_TYPES = 'xlsx,shp,shx,prj,dbf,kml,kmz,ovkml';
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
        // 升压站相关参数
        boosterLocation: 1,
        boosterStationLocations: [],
        boosterStationFilesList: [],
        // 规划路宽相关参数
        roadWidth: 1,
        enTryRoadWidth: null,
        internalRoadWidth: null,
        repairRoadWidth: null,

        isGeologicalSurveyReport: 0, // 地勘报告
        geologicalReportType: 1, // 是否是本场区 1为本场区 2为临近场区
        isTopographicMap: 0, // 地形图
        topographicMapFile: [], // 地形图文件集合
        isHasRoad: 0, // 已有道路
        hasRoadDataJson: [], // 已有道路数据集合
        isAvoidAreasData: 0, // 避让区域
        avoidAreasDataJson: [], // 避让区域数据集合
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
    const proFormatKMLFileForLine = async (file, name) => {
        let kmlResultData = null;
        const handleKmlFileData = (kmlResultData) => {
            // 文件存在有效数据，进行下面特殊格式处理
            let originData = kmlResultData.lineData.length ? kmlResultData.lineData : [];
            if (!originData.length) {
                console.log('有问题的文件', name);
                console.log(formState.value.hasRoadDataJson);
                if (formState.value.hasRoadDataJson.length) {
                    const findIndex = formState.value.hasRoadDataJson.findIndex(
                        (item) => item.baseName == name,
                    );
                    if (findIndex > -1) {
                        roadLineReportRef.value.removeGroup(findIndex);
                    }
                }
                message.error(`${name}文件数据需为中心线类型数据，请重新上传！`);
                // message.error('导入数据需为中心线类型数据，请重新上传！');
                return false;
            }
            if (originData.length) {
                // getFileDataToHandle(file, originData, isPoint);
                eventBus.emit('uploadLine', { data: originData, name: name });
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
                // fanPointLoading.value = false;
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
                    console.log('有问题的文件', name);
                    console.log(formState.value.hasRoadDataJson);
                    if (formState.value.hasRoadDataJson.length) {
                        const findIndex = formState.value.hasRoadDataJson.findIndex(
                            (item) => item.baseName == name,
                        );
                        if (findIndex > -1) {
                            roadLineReportRef.value.removeGroup(findIndex);
                        }
                    }
                    message.error(`${name}文件数据需为中心线类型数据，请重新上传！`);
                    // message.error('导入数据需为中心线类型数据，请重新上传！');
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
                if (kmlResultData.lineData && kmlResultData.lineData.length) {
                    handleKmlFileData(kmlResultData);
                } else {
                    // fanPointLoading.value = false;
                    message.error('导入数据需为单个或多个封闭区域(点)数据，请重新上传！');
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
    // 获取避让区域(已有道路)数据
    const getCheckAvoidData = async (val, type, renderDataToMap, dataType) => {
        formState.value[type] = val;
        if (val.length.length) {
            formRef.value.validateFields([type]);
        }
        if (dataType == 'roadLine') {
            // 已有道路
            formState.value.hasRoadDataJson = val || [];
        } else if (dataType == 'avoidAreas') {
            // 避让区域
            formState.value.avoidAreasDataJson = val || [];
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
                                proFormatKMLFileForLine(val[i]['files'][j]['file'], val[i]['baseName']);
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
                        let shapefileData = [];
                        const processShapefile = (shpBuffer, dbfBuffer, shxFile, prjFile) => {
                            // 渲染线数据到地图上
                            const showDisplayResults = async () => {
                                console.log('最后读出来的shp文件数据', shapefileData);
                                if (shapefileData.length) {
                                    // 过滤掉GridLine数据
                                    shapefileData = shapefileData.filter(
                                        (item) => item['properties']['LAYER'] !== 'GridLine',
                                    );
                                }
                                let notLineDataKey = false;
                                const formatRenderMapData = [];
                                for (let h = 0; h < shapefileData.length; h++) {
                                    const element = shapefileData[h];
                                    if (element['geometry']['type'] !== 'LineString' && element['geometry']['type'] !== 'MultiLineString') {
                                        notLineDataKey = true;
                                    } else {
                                        element['properties']['LAYER'] !== 'Grid Line' &&
                                        formatRenderMapData.push(
                                            element['geometry']['coordinates'],
                                        );
                                    }
                                }
                                if (notLineDataKey) {
                                    if (formState.value.hasRoadDataJson.length) {
                                        const findIndex = formState.value.hasRoadDataJson.findIndex(
                                            (item) => item.baseName == val[i]['baseName'],
                                        );
                                        if (findIndex > -1) {
                                            roadLineReportRef.value.removeGroup(findIndex);
                                        }
                                    }
                                    message.error(
                                        `${val[i]['baseName']}.shp文件中存在非线类型数据, 请重新上传！`,
                                    );
                                    return false;
                                }
                                if (formatRenderMapData.length) {
                                    let shpMapData = [];
                                    console.log(formatRenderMapData);
                                    let isChina2000 = false;
                                    if (formatRenderMapData.length) {
                                        if (!(formatRenderMapData[0][0][0] / 10000000 > 1 || formatRenderMapData[0][0][0] < 180)) {
                                            message.error('请上传标准坐标系数据！');
                                            return false;
                                        }
                                    }
                                    for (let n = 0; n < formatRenderMapData.length; n++) {
                                        const nElement = formatRenderMapData[n];
                                        if (nElement[0][1] > 100) {
                                            isChina2000 = true;
                                            // 代表是大地坐标，需要转换成经纬度
                                            const nFormatElement = await formatLatLng(
                                                nElement,
                                                'lng',
                                                'lat',
                                            );
                                            console.log(nFormatElement);
                                            const nFormatElementResult = [];
                                            for (let m = 0; m < nFormatElement.length; m++) {
                                                const mElement = nFormatElement[m];
                                                nFormatElementResult.push([
                                                    mElement['lng'] * 1,
                                                    mElement['lat'] * 1,
                                                ]);
                                            }
                                            console.log(nFormatElementResult);
                                            shpMapData.push(nFormatElementResult);
                                        }
                                    }
                                    if (!isChina2000) {
                                        shpMapData = formatRenderMapData;
                                    }
                                    eventBus.emit('uploadLine', {
                                        data: shpMapData,
                                        name: val[i]['baseName'],
                                    });
                                }
                            };
                            shapefile
                                .open(shpBuffer, dbfBuffer, shxFile, prjFile)
                                .then((source) => {
                                    return source.read().then(async function log(result) {
                                        if (result.done) {
                                            showDisplayResults();
                                            return;
                                        }
                                        shapefileData.push(result.value);
                                        return source.read().then(log);
                                    });
                                });
                        };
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
    };
    // obs上传文件路径
    const obsFilePath = ref('');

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
        formState.value[type] = [val];
        formRef.value.validateFields([type]);
    };

    // 清除风机表单验证
    const clearValidateFan = () => {
        formRef.value.clearValidate('fanLocation');
    };

    // 校验风机文件数据
    const checkFormValidateFieldsFan = () => {
        formRef.value.validateFields(['fanLocation']);
    };
    // 校验升压站文件数据
    const checkFormValidateFieldsBooster = () => {
        formState.value.userBoosterStationAreaPoint = [];
        if (fanBoosterRef.value) {
            // 拿到数据渲染到 formState.value.boosterStationLocations中
            // 点
            if (fanBoosterRef.value.boosterPointFileData.length) {
                const fanBoosterlngLat = fanBoosterRef.value.boosterPointFileData[0];
                const obj = {
                    lng: fanBoosterlngLat.longitude
                        ? fanBoosterlngLat.longitude
                        : fanBoosterlngLat.lng
                          ? fanBoosterlngLat.lng
                          : '',
                    lat: fanBoosterlngLat.latitude
                        ? fanBoosterlngLat.latitude
                        : fanBoosterlngLat.lat
                          ? fanBoosterlngLat.lat
                          : '',
                    isBest: 1,
                };
                formState.value.boosterStationLocations = [obj];
                formState.value.boosterStationFilesList =
                    fanBoosterRef.value.boosterPointFileInfo || [];
            }
            // 多边形封闭区域
            if (fanBoosterRef.value.boosterPointPolygonFileData.length) {
                const polygonPoints = [];
                for (
                    let subIndex = 0;
                    subIndex < fanBoosterRef.value.boosterPointPolygonFileData.length;
                    subIndex++
                ) {
                    const subElement = fanBoosterRef.value.boosterPointPolygonFileData[subIndex];
                    for (let itemIndex = 0; itemIndex < subElement.length; itemIndex++) {
                        const itemElement = subElement[itemIndex];
                        polygonPoints.push({
                            lng: itemElement[1],
                            lat: itemElement[0],
                        });
                    }
                }
                // 存放升压站封闭区域数据
                // 代表封闭区域，需要把多边形数据传给后台
                formState.value.userBoosterStationAreaPoint = {
                    boosterStationPointList: polygonPoints,
                    isBest: 1,
                };
            }
            console.log(formState.value.userBoosterStationAreaPoint, '升压站多边形数据');
            // formState.value.boosterStationLocations = {
            //     ...formState.value.boosterStationLocations,
            //     ...obj,
            // };
            // if (fanBoosterRef.value.boosterPointFileInfo.length) {
            //     formState.value.boosterStationFilesList[index] =
            //         fanBoosterRefEle.boosterPointFileInfo[0];
            // }

            // console.log(formState.value.userBoosterStationAreaPoint, '用户上传封闭');
        }
        console.log(formState.value, '用户上传文件');
        formRef.value.validateFields(['boosterStationLocations']);
    };

    // 校验表单数据
    const validateForm = async () => {
        let flag = false;
        return formRef.value
            .validate()
            .then(async () => {
                flag = true;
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
        let result = await validateForm();
        if (!result) return;
        // 处理风机数据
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

        console.log(fanPoint, fanPolygon);
        console.log(fanPointRef.value.fanFile, '风机文件', fanPointRef.value.fanPointFileInfo);

        // 校验升压站和风机之间的距离
        const checkResultData = await checkBoosterAndDevicePoints({
            boosterStationLocations: JSON.stringify(formState.value.boosterStationLocations),
            itemType: PACKAGE_TYPE_TT['roadPlan'],
            devicePoints: fanPoint,
        });
        if (checkResultData.code === 200) {
            console.log('验证通过');
        } else {
            return false;
        }

        // 校验场区已有道路数据
        if (formState.value.isHasRoad) {
            const emptyData = formState.value.hasRoadDataJson.filter((ele) => !ele.roadWidth);
            if (emptyData.length) {
                message.error(`请填写${emptyData[0]['baseName']}文件所对应的道路宽度！`);
                return false;
            }
        }

        let data = {
            ...transformObjToString(formState.value),
            projectName: checkProjectName(formState.value.projectName),
            itemType: PACKAGE_TYPE_TT['roadPlan'],
            obsPath: obsFilePath.value,
            devicePoints: fanPoint,
            devicePointsPlane: fanPolygon,
            deviceWindFilePath: fanPointRef.value
                ? typeof fanPointRef.value.fanFile === 'string'
                    ? fanPointRef.value.fanFile
                    : fanPointRef.value.fanFile.length
                      ? JSON.stringify(fanPointRef.value.fanPointFileInfo)
                      : '[]'
                : '[]', // 风机点位文件
            userBoosterStationAreaPoint: formState.value.userBoosterStationAreaPoint.length
                ? JSON.stringify(formState.value.userBoosterStationAreaPoint)
                : '[]', // 升压站区域点位
        };
        console.log(formState.value, '提交数据', data);
        return false;
        // 提交数据至后台
        submitFormData(data, 'next');
    });

    const createRandom = (n) => {
        return parseInt(Math.random() * Math.pow(10, n));
    };
    // 生成项目专属随机码
    const getProjectRandom = () => {
        return dayjs(new Date()).format('YYYYMMDDHHmmss').toString() + createRandom(6);
    };

    // 根据id获取项目信息
    const getProjectInfo = async () => {
        let id = sessionStorage.getItem('projectID');
    };

    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
        if (route.query.type) {
            getProjectInfo();
        } else {
            // 新增项目创建一个路径地址
            obsFilePath.value =
                sessionStorage.getItem('userName') +
                '/tt/roadPlan/pro-' +
                createRandom(6) +
                '/' +
                getProjectRandom() +
                '/od/';
            sessionStorage.setItem('obsFilePath', obsFilePath.value);
        }
    });
</script>

<style scoped lang="scss">
    @import './createProjectForm.scss';
    :deep(.road-group-template .ant-form-item-required::before) {
        display: none !important;
    }
</style>
