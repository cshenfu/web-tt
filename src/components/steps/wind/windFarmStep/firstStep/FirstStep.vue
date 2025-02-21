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
            <a-form-item
                label="项目总规划装机容量"
                name="totalProjectCapacity"
                v-if="!isDistributed"
            >
                <a-input
                    autocomplete="off"
                    placeholder="请输入总装机容量"
                    suffix="MW"
                    v-model:value="formState.totalProjectCapacity"
                />
            </a-form-item>
            <a-form-item label="本期规划装机容量" name="currentProjectCapacity">
                <a-input
                    autocomplete="off"
                    placeholder="请输入本期装机容量"
                    suffix="MW"
                    v-model:value="formState.currentProjectCapacity"
                    @blur="sessionSaveCapacity"
                />
            </a-form-item>
            <a-form-item label="储能系统" name="energyStorage">
                <a-radio-group v-model:value="formState.energyStorage" :options="storageOptions" />
            </a-form-item>
            <div
                style="margin-bottom: 10px; padding-left: 0px"
                v-if="formState.energyStorage === 2"
            >
                <a-form-item class="auto-form-item" label="租借单价" name="rentalUnitPrice">
                    <a-row type="flex" align="middle">
                        <a-input-number
                            style="width: 160px"
                            v-model:value="formState.rentalUnitPrice"
                            :controls="false"
                        ></a-input-number>
                        <span style="margin-left: 12px">万元 MWH/年</span>
                    </a-row>
                </a-form-item>
            </div>
            <div
                style="margin-bottom: 10px; padding-left: 28px"
                v-if="formState.energyStorage === 2"
            >
                <a-form-item class="auto-form-item" label="费用支付方式" name="rentalPayType">
                    <a-select
                        class="special-select"
                        style="width: 230px"
                        v-model:value="formState.rentalPayType"
                        placeholder=""
                    >
                        <a-select-option v-for="item in payTypeOptions" :value="item['value']">{{
                            item['label']
                        }}</a-select-option>
                    </a-select>
                </a-form-item>
            </div>
            <div
                style="margin-bottom: 0; padding-left: 70px"
                v-if="formState.energyStorage == 1 || formState.energyStorage == 2"
            >
                <a-form-item class="auto-form-item" label="配置容量占本期比例" name="storageRatio">
                    <a-select
                        class="special-select"
                        v-model:value="formState.select"
                        @change="onChangeSelectStorageRatio"
                        placeholder=""
                    >
                        <a-select-option
                            v-for="item in selectStorageRatio"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
                </a-form-item>
            </div>
            <a-form-item label="场区坐标" name="pointType">
                <a-radio-group v-model:value="formState.pointType" :options="pointOptions" />
            </a-form-item>
            <fieldPoint
                ref="fieldPointRef"
                :pointType="formState.pointType"
                @checkFormValidateFields="checkFormValidateFields"
            ></fieldPoint>
            <div class="line-break"></div>
            <!-- 高级参数设置 -->
            <div v-show="showMoreKey">
                <a-form-item label="倾向使用的风机类型" name="fanClassify" class="self-input-width">
                    <fanClassify @checkValue="validateFanClassify()" ref="fanClassifyRef" />
                </a-form-item>
                <a-form-item class="auto-form-item" label="倾向轮毂高度" name="preferHubHeight">
                    <a-select
                        class="special-select"
                        v-model:value="formState.preferHubHeight"
                        placeholder=""
                    >
                        <a-select-option
                            v-for="item in preferHubHeightOptions"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
                </a-form-item>
                <a-form-item label="风机点位" name="fanLocation">
                    <a-radio-group
                        v-model:value="formState.fanLocation"
                        :options="fanLocationOptions"
                    />
                </a-form-item>
                <!-- 批量导入逻辑 -->
                <fanPoint
                    ref="fanPointRef"
                    v-if="formState.fanLocation"
                    :pointType="formState.pointType"
                    :handleDisabled="handleDisabled"
                    @checkFormValidateFields="checkFormValidateFieldsFan"
                    @clearValidateFan="clearValidateFan"
                ></fanPoint>
                <a-form-item label="升压站点位" name="boosterLocation" v-if="!isDistributed">
                    <a-radio-group
                        :class="formState.boosterLocation == 1 ? 'position-margin' : ''"
                        v-model:value="formState.boosterLocation"
                        :options="boosterLocationOptions"
                    />
                    <div class="handle-point-component" v-if="formState.boosterLocation == 1">
                        <p class="handle-point-content">
                            <a-select
                                class="handle-point-control-left"
                                v-model:value="formState.boosterLocationHandleType"
                                size="small"
                                :getPopupContainer="(trigger) => trigger.parentNode"
                                @change="changeBoosterLocationHandleType"
                                style="width: 100px"
                                :options="[
                                    {
                                        value: 0,
                                        label: '手动录入',
                                    },
                                    {
                                        value: 1,
                                        label: '导入数据',
                                    },
                                ]"
                            ></a-select>
                            <span class="handle-point-control-other">
                                <i
                                    :class="handlePointCount == 1 ? 'active' : ''"
                                    @click="changePointCount(1)"
                                    >1</i
                                >
                                <i
                                    :class="handlePointCount == 2 ? 'active' : ''"
                                    @click="changePointCount(2)"
                                    >2</i
                                >
                            </span>
                            <span>个升压站点位</span>
                            <a-radio-group
                                class="handle-point-control-right"
                                style="top: 38px; z-index: 0"
                                button-style="solid"
                                v-model:value="formState.boosterLocationHandleForm"
                                @change="changeBoosterLocationHandleForm"
                                size="small"
                            >
                                <a-radio-button :value="0">中心点</a-radio-button>
                                <a-radio-button
                                    :disabled="formState.boosterLocationHandleType == 0"
                                    :value="1"
                                    >封闭区域</a-radio-button
                                >
                            </a-radio-group>
                        </p>
                        <!-- 手动录入形式——升压站 -->
                        <div
                            class="boosterStationLocations-group boosterStationLocations-group-dark"
                            v-show="formState.boosterLocationHandleType == 0"
                        >
                            <a-flex
                                justify="flex-start"
                                class="booster-list"
                                v-for="(item, itemIndex) in formState.boosterStationLocations"
                            >
                                <a-form-item
                                    :rules="[
                                        {
                                            required: true,
                                            trigger: 'blur',
                                            validator: validateCheckLng,
                                        },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'lng']"
                                    class="booster-list-item"
                                >
                                    <a-input-number
                                        :disabled="!fieldFanDataStore.pointData.length"
                                        :step="0.000001"
                                        :controls="false"
                                        placeholder="请输入经度坐标"
                                        v-model:value="item.lng"
                                        autocomplete="off"
                                        @blur="checkStationLocations(itemIndex)"
                                    />
                                </a-form-item>
                                <a-form-item
                                    :rules="[
                                        {
                                            required: true,
                                            trigger: 'blur',
                                            validator: validateCheckLat,
                                        },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'lat']"
                                    class="booster-list-item"
                                >
                                    <a-input-number
                                        :disabled="!fieldFanDataStore.pointData.length"
                                        :step="0.000001"
                                        :controls="false"
                                        placeholder="请输入纬度坐标"
                                        v-model:value="item.lat"
                                        autocomplete="off"
                                        @blur="checkStationLocations(itemIndex)"
                                    />
                                </a-form-item>
                                <a-form-item
                                    :rules="[
                                        { required: true, validator: validateCheckBestIsSelect },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'isBest']"
                                    class="booster-list-item"
                                >
                                    <a-select
                                        class="booster-select"
                                        v-model:value="item.isBest"
                                        placeholder="是否最优"
                                        :disabled="!fieldFanDataStore.pointData.length"
                                    >
                                        <a-select-option
                                            v-for="item in selectbestRatio"
                                            :value="item['value']"
                                            >{{ item['label'] }}</a-select-option
                                        >
                                    </a-select>
                                </a-form-item>
                            </a-flex>
                            <p class="booster-error-msg" v-if="boosterErrorMsg.length">{{
                                boosterErrorMsg
                            }}</p>
                        </div>

                        <!-- 文件导入形式——升压站 -->
                        <div
                            class="boosterStationLocations-group"
                            v-show="formState.boosterLocationHandleType == 1"
                        >
                            <div v-for="(item, itemIndex) in formState.boosterStationLocations">
                                <a-form-item
                                    :rules="[
                                        { required: true, validator: validateCheckBestIsSelect },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'isBest']"
                                    class="booster-list-item"
                                >
                                    <div class="boosterStationLocations-group-item">
                                        <a-form-item
                                            :rules="[
                                                {
                                                    required: true,
                                                    validator: validateCheckFileIsIntegrity,
                                                },
                                            ]"
                                            has-feedback
                                            label=""
                                            :name="[
                                                'boosterStationLocations',
                                                itemIndex,
                                                'isFileIntegrity',
                                            ]"
                                            class="booster-list-item"
                                        >
                                            <fanBooster
                                                ref="fanBoosterRef"
                                                :pointType="formState.pointType"
                                                :handleDisabled="handleDisabled"
                                                :boosterLocationHandleForm="
                                                    formState.boosterLocationHandleForm
                                                "
                                                :mapKey="itemIndex"
                                                @checkFormValidateFields="
                                                    checkFormValidateFieldsBooster
                                                "
                                                @clearValidateFan="clearValidateFan"
                                                @clearBooster="clearBoosterDataEvent"
                                            ></fanBooster>
                                        </a-form-item>
                                        <a-select
                                            class="booster-select"
                                            v-model:value="item.isBest"
                                            placeholder="是否最优"
                                        >
                                            <a-select-option
                                                v-for="item in selectbestRatio"
                                                :value="item['value']"
                                                >{{ item['label'] }}</a-select-option
                                            >
                                        </a-select>
                                    </div>
                                </a-form-item>
                            </div>
                        </div>
                    </div>
                </a-form-item>
                <!-- 开关站 -->
                <a-form-item label="开关站点位" name="boosterLocation" v-else>
                    <a-radio-group
                        :class="formState.boosterLocation == 1 ? 'position-margin' : ''"
                        v-model:value="formState.boosterLocation"
                        :options="boosterLocationOptions"
                    />
                    <div
                        class="handle-point-component"
                        style="margin: 24px 0 -16px 0"
                        v-if="formState.boosterLocation == 1"
                    >
                        <p class="handle-point-content">
                            <a-select
                                class="handle-point-control-left"
                                v-model:value="formState.boosterLocationHandleType"
                                size="small"
                                :getPopupContainer="(trigger) => trigger.parentNode"
                                @change="changeBoosterLocationHandleType"
                                style="width: 100px"
                                :options="[
                                    {
                                        value: 0,
                                        label: '手动录入',
                                    },
                                    {
                                        value: 1,
                                        label: '导入数据',
                                    },
                                ]"
                            ></a-select>
                            <!-- <span class="handle-point-control-other">
                                <i
                                    :class="handlePointCount == 1 ? 'active' : ''"
                                    @click="changePointCount(1)"
                                    >1</i
                                >
                                <i
                                    :class="handlePointCount == 2 ? 'active' : ''"
                                    @click="changePointCount(2)"
                                    >2</i
                                >
                            </span>
                            <span>个升压站点位</span> -->
                            <a-radio-group
                                class="handle-point-control-right"
                                style="top: 50px; z-index: 0"
                                button-style="solid"
                                v-model:value="formState.boosterLocationHandleForm"
                                size="small"
                                @change="changeBoosterLocationHandleForm"
                            >
                                <a-radio-button :value="0">中心点</a-radio-button>
                                <a-radio-button
                                    :disabled="formState.boosterLocationHandleType == 0"
                                    :value="1"
                                    >封闭区域</a-radio-button
                                >
                            </a-radio-group>
                        </p>
                        <div
                            class="boosterStationLocations-group boosterStationLocations-group-dark"
                            v-if="formState.boosterLocationHandleType == 0"
                        >
                            <a-flex
                                justify="flex-start"
                                class="booster-list"
                                v-for="(item, itemIndex) in formState.boosterStationLocations"
                            >
                                <a-form-item
                                    :rules="[
                                        {
                                            required: true,
                                            trigger: 'blur',
                                            validator: validateCheckLng,
                                        },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'lng']"
                                    class="booster-list-item"
                                >
                                    <a-input-number
                                        :step="0.000001"
                                        :controls="false"
                                        :disabled="!fieldFanDataStore.pointData.length"
                                        placeholder="请输入经度坐标"
                                        v-model:value="item.lng"
                                        autocomplete="off"
                                        @blur="checkStationLocations(itemIndex)"
                                    />
                                </a-form-item>
                                <a-form-item
                                    :rules="[
                                        {
                                            required: true,
                                            trigger: 'blur',
                                            validator: validateCheckLat,
                                        },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'lat']"
                                    class="booster-list-item"
                                >
                                    <a-input-number
                                        :step="0.000001"
                                        :controls="false"
                                        :disabled="!fieldFanDataStore.pointData.length"
                                        placeholder="请输入纬度坐标"
                                        v-model:value="item.lat"
                                        autocomplete="off"
                                        @blur="checkStationLocations(itemIndex)"
                                    />
                                </a-form-item>
                                <a-form-item
                                    :rules="[
                                        { required: true, validator: validateCheckBestIsSelect },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'isBest']"
                                    class="booster-list-item"
                                >
                                    <!-- <a-select
                                        class="booster-select"
                                        v-model:value="item.isBest"
                                        placeholder="是否最优"
                                    >
                                        <a-select-option
                                            v-for="item in selectbestRatio"
                                            :value="item['value']"
                                            >{{ item['label'] }}</a-select-option
                                        >
                                    </a-select> -->
                                </a-form-item>
                            </a-flex>
                        </div>
                        <div class="boosterStationLocations-group" v-else>
                            <div v-for="(item, itemIndex) in formState.boosterStationLocations">
                                <a-form-item
                                    :rules="[
                                        { required: true, validator: validateCheckBestIsSelect },
                                    ]"
                                    has-feedback
                                    label=""
                                    :name="['boosterStationLocations', itemIndex, 'isBest']"
                                    class="booster-list-item"
                                >
                                    <div class="boosterStationLocations-group-item">
                                        <a-form-item
                                            :rules="[
                                                {
                                                    required: true,
                                                    validator: validateCheckFileIsIntegrity,
                                                },
                                            ]"
                                            has-feedback
                                            label=""
                                            :name="[
                                                'boosterStationLocations',
                                                itemIndex,
                                                'isFileIntegrity',
                                            ]"
                                            class="booster-list-item"
                                        >
                                            <!-- <fanBooster
                                                ref="fanBoosterRef"
                                                :pointType="formState.pointType"
                                                :handleDisabled="handleDisabled"
                                                @checkFormValidateFields="
                                                    checkFormValidateFieldsFan
                                                "
                                                @clearValidateFan="clearValidateFan"
                                                @clearBooster="clearBoosterDataEvent"
                                            ></fanBooster> -->
                                            <fanBooster
                                                ref="fanBoosterRef"
                                                :pointType="formState.pointType"
                                                :handleDisabled="handleDisabled"
                                                :boosterLocationHandleForm="
                                                    formState.boosterLocationHandleForm
                                                "
                                                :mapKey="0"
                                                @checkFormValidateFields="
                                                    checkFormValidateFieldsBooster
                                                "
                                                @clearValidateFan="clearValidateFan"
                                                @clearBooster="clearBoosterDataEvent"
                                            ></fanBooster>
                                        </a-form-item>
                                        <!-- <a-select
                                            class="booster-select"
                                            v-model:value="item.isBest"
                                            placeholder="是否最优"
                                        >
                                            <a-select-option
                                                v-for="item in selectbestRatio"
                                                :value="item['value']"
                                                >{{ item['label'] }}</a-select-option
                                            >
                                        </a-select> -->
                                    </div>
                                </a-form-item>
                            </div>
                        </div>
                    </div>
                </a-form-item>
                <a-form-item label="地形现场照片">
                    <uploadImg ref="uploadImgLandformRef" :obsFilePath="obsFilePath"></uploadImg>
                    <p class="form-item-illustrate">
                        非必填，支持 JPG、PNG格式，上限2个，单文件最大5M。用于报告中展示
                    </p>
                </a-form-item>
            </div>
            <div class="show-more" v-show="!showMoreKey" @click="showMoreKey = true">
                <span>高级参数设置</span>
                <iconpark-icon :size="10" name="shuangjiantoushouqi"></iconpark-icon>
                <div class="show-more-illustrate">
                    <i>!</i>
                    <span>点击这里可进行更详细数据参数设置</span>
                </div>
            </div>
            <div class="retract-more" v-show="showMoreKey" @click="showMoreKey = false">
                <span>收起</span>
                <iconpark-icon
                    :size="10"
                    class="retract-icon"
                    name="shuangjiantoushouqi"
                ></iconpark-icon>
            </div>
            <div class="handle-submit-group">
                <a-button
                    v-softDog="{
                        callback: onSubmitForm,
                        params: 1,
                        packageType:
                            publicDataStore.createProjectMode == 1
                                ? PACKAGE_TYPE.default
                                : PACKAGE_TYPE.distributedDefault,
                    }"
                    v-if="route.query.type !== 'edit'"
                    >保存草稿</a-button
                >
                <a-button
                    v-softDog="{
                        callback: onSubmitForm,
                        params: 2,
                        packageType:
                            publicDataStore.createProjectMode == 1
                                ? PACKAGE_TYPE.default
                                : PACKAGE_TYPE.distributedDefault,
                    }"
                    class="step-next"
                    >下一步</a-button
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
    import fanClassify from '../../../components/fanClassify/fanClassify.vue';
    import uploadImg from '../../../components/uploadImg/uploadImg.vue';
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
    import fieldPoint from '@/components/steps/components/fieldPoint/fieldPoint.vue';
    import fanPoint from '@/components/steps/components/fanPoint/fanPoint.vue';
    import fanBooster from '@/components/steps/components/fanBooster/fanBooster.vue';
    import usefieldFanDataStore from '@/pinia/modules/fieldFanData.js';
    import usePublicDataStore from '@/pinia/modules/public.js';
    import { useObsUpload } from '@/components/obsClient/obsUpload.js';
    import shp from '@/assets/js/shp.esm.js';
    import { obsClientInfo } from '@/assets/js/static.js';
    import { checkPointInArea } from '@/utils/checkPointInArea.js';
    import { checkPointInAreaUtils } from '@/utils/checkPointInAreaUtils';
    const obsClient = useObsUpload();
    const publicDataStore = usePublicDataStore();
    const fieldFanDataStore = usefieldFanDataStore();
    const fieldPointRef = ref(null);
    const fanPointRef = ref(null);
    const fanBoosterRef = ref(null);
    const route = useRoute();
    const router = useRouter();
    const isDistributed = ref(false);
    // 表单REF
    const formRef = ref(); // 整体表单
    const fanClassifyRef = ref(null); // 风机类型填写组件
    const uploadImgLandformRef = ref(null); // 上传地形图组件
    const labelCol = { style: { width: '270px', marginRight: '16px' } };
    // 表单数据变量
    let formState = ref({
        step: 1, // step第一步
        projectName: '',
        totalProjectCapacity: '', // 总装机容量
        currentProjectCapacity: '', // 本期装机容量
        energyStorage: 3, // 储能系统
        storageRatio: null, // 配置容量占本期比例
        rentalUnitPrice: '', // 配置容量租借单价
        pointType: 0, // 场区坐标类型 0批量导入 1手动录入
        fanLocation: 0, // 风机点位
        boosterLocation: 0, // 升压站点位
        boosterStationLocations: [{}], // 升压站点的形式数据
        userBoosterStationAreaPoint: [], // 升压站封闭区域的数据
        boosterStationFilesList: [], // 升压站文件数据
        preferHubHeight: 120, // 倾向轮毂高度v
        rentalPayType: null, // 费用支付方式
        boosterLocationHandleType: 0, // 升压站、开关站数据录入方式
        boosterLocationHandleForm: 0, // 升压站、开关站数据形式
    });
    // 倾向轮毂高度数据
    const preferHubHeightOptions = ref([
        {
            label: '100m',
            value: 100,
        },
        {
            label: '105m',
            value: 105,
        },
        {
            label: '110m',
            value: 110,
        },
        {
            label: '115m',
            value: 115,
        },
        {
            label: '120m',
            value: 120,
        },
        {
            label: '125m',
            value: 125,
        },
        {
            label: '130m',
            value: 130,
        },
        {
            label: '135m',
            value: 135,
        },
        {
            label: '140m',
            value: 140,
        },
    ]);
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
    // 用户输入本期容量先临时存储
    const sessionSaveCapacity = async () => {
        if (!formState.value.currentProjectCapacity) {
            return false;
        }
        sessionStorage.setItem('currentProjectCapacity', formState.value.currentProjectCapacity);
        console.log(fieldFanDataStore.pointData);
        // 手动录入一个坐标情况下，生成圆的半径与本期规划容量大小有关联
        if (fieldFanDataStore.pointData.length == 1 && formState.value.pointType == 1) {
            console.log(fieldFanDataStore.pointData);
            const originData = JSON.parse(JSON.stringify(fieldFanDataStore.pointData));
            originData.length &&
                originData.map((ele) => {
                    ele.lng = ele.longitude * 1;
                    ele.lat = ele.latitude * 1;
                });
            let formatData = [];
            const resultData = [];
            fieldFanDataStore.pointData = [];
            const res = await formatLatLng(originData, 'lng', 'lat');
            formatData = res;
            formatData.length &&
                formatData.map((ele) => {
                    resultData.push([ele.lat * 1, ele.lng * 1]);
                    fieldFanDataStore.pointData.push({
                        regionCode: 1,
                        longitude: ele.lng,
                        latitude: ele.lat,
                    });
                });
            console.log(resultData, 'resultData');
            eventBus.emit('uploadPoint', [resultData]);
            eventBus.emit('fanDisabled', false);
        }
    };
    onBeforeMount(() => {
        sessionStorage.getItem('createProjectMode');
        isDistributed.value = publicDataStore.createProjectMode == 2; // 1是集中式 2是分散式
        console.log(publicDataStore.createProjectMode); // 1是集中式 2是分散式
        getPayDictionary();
    });
    // 客服信息
    const customInfos = ref();
    onMounted(() => {
        fieldFanDataStore.pointData = [];
        fieldFanDataStore.fanFile = [];
        fieldFanDataStore.pointFile = [];
        fieldFanDataStore.boosterFile = [];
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
                '/fd/pro-' +
                createRandom(6) +
                '/' +
                getProjectRandom() +
                '/od/';
            sessionStorage.setItem('obsFilePath', obsFilePath.value);
            // 新增情况下，直接生成一个新的唯一标识
            fieldFanDataStore.uniqueIdentificationUUID = uniqueIdentification();
        }
        // setTimeout(() => {
        //     eventBus.emit('uploadLine', true);
        // }, 800);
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
    let validateTotalCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.value.totalProjectCapacity = '';
            return Promise.reject('请输入总装机容量');
        } else {
            if (formateValue < 5 || formateValue > 200) {
                return Promise.reject('总装机容量范围为5~200,可输入2位小数点');
            } else {
                formState.value.totalProjectCapacity = formateValue.toFixed(2);
                formState.value.currentProjectCapacity &&
                    formRef.value.validateFields(['currentProjectCapacity']) &&
                    formRef.value.validateFields(['energyStorage']);
                return Promise.resolve();
            }
        }
    };
    let validateCurrentCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.value.currentProjectCapacity = '';
            return Promise.reject('请输入本期装机容量');
        } else {
            if (
                formateValue < (isDistributed.value ? 5 : 30) ||
                formateValue > (isDistributed.value ? 40 : 200)
            ) {
                return Promise.reject(
                    `本期装机容量范围为${isDistributed.value ? 5 : 30}~${
                        isDistributed.value ? 40 : 200
                    },若您有需要可联系平台客服处理`,
                );
            } else {
                if (
                    formState.value.totalProjectCapacity &&
                    formState.value.totalProjectCapacity < formateValue
                ) {
                    // 只有在集中式情况下才验证本期与总装机之间关系
                    if (publicDataStore.createProjectMode == 1) {
                        return Promise.reject('本期装机容量不能大于总装机容量');
                    }
                } else if (formState.value.totalProjectCapacity >= formateValue) {
                    // 总规划容量-本期规划容量的值需等于0或大于50
                    const differenceValue =
                        formState.value.totalProjectCapacity -
                        formState.value.currentProjectCapacity;
                    if (differenceValue <= 50 && differenceValue !== 0) {
                        return Promise.reject('总规划容量-本期规划容量的值,需等于0或大于50');
                    }
                }
                formState.value.currentProjectCapacity = formateValue.toFixed(2);

                formRef.value.validateFields(['energyStorage']);
                return Promise.resolve();
            }
        }
    };
    let validateEnergyStorage = async (_rule, value) => {
        if (formState.value.currentProjectCapacity) {
            if (
                formState.value.currentProjectCapacity <= 40 &&
                formState.value.energyStorage == 1
            ) {
                return Promise.reject('暂不支持小于等于40MW自建储能，如有问题可联系平台客服');
            } else {
                return Promise.resolve();
            }
        } else {
            return Promise.resolve();
        }
    };
    let validateStorageRatio = async (_rule, value) => {
        if (formState.value.energyStorage !== 3 && formState.value.select == null) {
            return Promise.reject('请选择配置容量占本期比例');
        } else {
            return Promise.resolve();
        }
    };
    let validateStoragePrice = async (_rule, value) => {
        if (formState.value.energyStorage == 2 && !formState.value.rentalUnitPrice) {
            return Promise.reject('请输入租借单价');
        } else {
            return Promise.resolve();
        }
    };
    let validateCheckFileIsIntegrity = async (_rule, value) => {
        console.log(111111, fanBoosterRef.value, value, _rule.fullField);
        let fileIsIntegrityKey = true;
        const fileIsIntegrityKeyIndex = _rule.fullField.split('.')[1];
        console.log(fileIsIntegrityKeyIndex);
        // 如果是手动录入形式需要直接放行
        if (formState.value.boosterLocationHandleType == 0) {
            return Promise.resolve();
        }
        if (fanBoosterRef.value) {
            fileIsIntegrityKey = fanBoosterRef.value[fileIsIntegrityKeyIndex].boosterFile.length;
        }
        if (!fileIsIntegrityKey) {
            return Promise.reject('请完整上传所需升压站文件');
        } else {
            return Promise.resolve();
        }
    };
    let validateCheckBestIsSelect = async (_rule, value) => {
        console.log('手动触发进来了吗？', formState.value.boosterStationLocations);
        // 检查formState.boosterStationLocations中best为1的，返回数组
        const bestValue = formState.value.boosterStationLocations.filter(
            (item) => item.isBest === 1,
        );
        console.log(value);
        if (!value && value !== 0) {
            if (publicDataStore.createProjectMode == 1) {
                return Promise.reject('请选择是否最优');
            } else {
                formRef.value.validateFields(['checkBestIsSelect']);
                return Promise.resolve();
            }
        } else {
            // 检查
            if (bestValue.length > 1) {
                return Promise.reject('最优只能选择一个');
            } else if (bestValue.length == 0) {
                return Promise.reject('请选择一个最优项');
            } else {
                formRef.value.validateFields(['checkBestIsSelect']);
                return Promise.resolve();
            }
        }
        
    };
    let validateFanClassify = async (_rule, value) => {
        formRef.value.clearValidate(['fanClassify']);
        // 检查风机类型
        if (fanClassifyRef.value.existType * 1 && !fanClassifyRef.value.getData().length) {
            return Promise.reject('请至少输入一组有效的风机类型信息');
        } else {
            let errorKey = false;
            const data = fanClassifyRef.value.getData();
            let messgFlag = data.some((m) => m.errorMsg);
            if (messgFlag) {
                return Promise.reject('');
            }
            data.map((ele) => {
                const filterResult = data.filter(
                    (item) => item.classify === ele.classify && item.power === ele.power,
                );
                if (filterResult.length > 1) {
                    errorKey = true;
                }
            });
            if (errorKey) {
                return Promise.reject('风机类型信息中存在重复项');
            } else {
                let resultStr = '';
                data.map((ele, eleIndex) => {
                    resultStr += ele.classify + ',' + ele.power;
                    if (eleIndex !== data.length - 1) {
                        resultStr += ';';
                    }
                });
                formState.value.preferDeviceCodes = resultStr;
                return Promise.resolve();
            }
        }
    };
    // 风机点位文件验证
    let validateFanLocation = async (_rule, value) => {
        if (formState.value.fanLocation) {
            console.log(fieldFanDataStore);
            if (fieldFanDataStore.fanFile && fieldFanDataStore.fanFile.length > 0) {
                if (fanPointRef.value.fanPointFileInfo[0]['filePath']) {
                    return Promise.resolve();
                } else {
                    return Promise.reject('风机点位文件上传异常，请删除后重新上传！');
                }
            } else {
                if (!formState.value.pointType) {
                    // 批量导入文件形式
                    if (fieldFanDataStore.pointFile && fieldFanDataStore.pointFile.length > 0) {
                        return Promise.reject('请上传风机点位文件！');
                    } else {
                        return Promise.reject('请先完善场区坐标后再上传风机点位文件！');
                    }
                } else {
                    // 手动录入场区坐标形式
                    if (fieldFanDataStore.pointData.length > 0) {
                        return Promise.reject('请上传风机点位文件！');
                    } else {
                        return Promise.reject('请先完善场区坐标后再上传风机点位文件！');
                    }
                }
            }
        } else {
            return Promise.resolve();
        }
    };
    // 场区坐标文件验证
    let validatePointType = async (_rule, value) => {
        if (formState.value.pointType == 0) {
            if (fieldFanDataStore.pointFile && fieldFanDataStore.pointFile.length > 0) {
                if (
                    fieldPointRef.value.pointFileInfo.length &&
                    fieldPointRef.value.pointFileInfo[0]['filePath']
                ) {
                    return Promise.resolve();
                } else {
                    return Promise.reject('场区坐标文件上传异常，请删除后重新上传！');
                }
            } else {
                return Promise.reject('请上传场区坐标文件！');
            }
        } else {
            if (
                fieldPointRef.value.handlePointRef.getData() &&
                fieldPointRef.value.handlePointRef.getData().length > 0
            ) {
                return Promise.resolve();
            } else {
                // return Promise.reject('请录入场区拐点坐标！');
                return Promise.reject('');
            }
        }
    };
    // 验证经度坐标
    let validateCheckLng = async (_rule, value) => {
        console.log(value);
        if (value) {
            if (
                (value <= 135.05 && value >= 73.33) ||
                (value <= 45503314.048 && value >= 20727653.648)
            ) {
                return Promise.resolve();
            } else {
                return Promise.reject('经度坐标格式有误！');
            }
        } else {
            if (formState.value.boosterLocationHandleType == 0) {
                // 手动录入需要验证坐标是否填写
                return Promise.reject(
                    `请录入${
                        publicDataStore.createProjectMode == 2 ? '开关站' : '升压站'
                    }经度坐标！`,
                );
            } else {
                // 数据导入形式不需要验证
                return Promise.resolve();
            }
        }
    };
    // 验证纬度坐标
    let validateCheckLat = async (_rule, value) => {
        if (value) {
            if ((value <= 53.33 && value >= 3.51) || (value <= 5935831.83 && value >= 453351.689)) {
                return Promise.resolve();
            } else {
                return Promise.reject('纬度坐标格式有误！');
            }
        } else {
            return Promise.reject(
                `请录入${publicDataStore.createProjectMode == 2 ? '开关站' : '升压站'}纬度坐标！`,
            );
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
        totalProjectCapacity: [
            {
                required: true,
                validator: validateTotalCapacity,
                trigger: 'blur',
            },
        ],
        // 本期规划装机容量
        currentProjectCapacity: [
            {
                required: true,
                validator: validateCurrentCapacity,
                trigger: 'blur',
            },
        ],
        // 储能
        energyStorage: [
            {
                required: true,
                validator: validateEnergyStorage,
            },
        ],
        // 场区坐标导入类型
        pointType: [
            {
                required: true,
                validator: validatePointType,
                trigger: 'change',
            },
        ],
        // 风机类型
        fanClassify: [
            {
                required: false,
                validator: validateFanClassify,
                trigger: 'change',
            },
        ],
        // 风机点位
        fanLocation: [
            {
                required: true,
                validator: validateFanLocation,
                trigger: 'change',
            },
        ],
        // 配置容量占本期比例
        storageRatio: [
            {
                required: true,
                validator: validateStorageRatio,
                trigger: 'change',
            },
        ],
        // 储能系统租借单价
        rentalUnitPrice: [
            {
                required: true,
                validator: validateStoragePrice,
                trigger: 'blur',
            },
        ],
        // 升压站点位
        boosterLocation: [
            {
                required: true,
            },
        ],
        // 倾向轮毂高度
        preferHubHeight: [
            {
                required: true,
            },
        ],
        // 支付方式
        rentalPayType: [
            {
                required: true,
            },
        ],
    });
    // 是否显示高级参数
    let showMoreKey = ref(false);
    // 储能系统常量
    const storageOptions = [
        {
            label: '自建',
            value: 1,
        },
        {
            label: '租借',
            value: 2,
        },
        {
            label: '不配置',
            value: 3,
        },
    ];
    // 储能下拉框常量
    const selectStorageRatio = [
        {
            value: 0,
            label: '占10%，1个小时储电',
        },
        {
            value: 1,
            label: '占10%，2个小时储电',
        },
        {
            value: 2,
            label: '占20%，1个小时储电',
        },
        {
            value: 3,
            label: '占20%，2个小时储电',
        },
    ];
    // 场区坐标常量
    const pointOptions = [
        {
            label: '批量导入',
            value: 0,
        },
        {
            label: '手动录入',
            value: 1,
        },
    ];
    // 支付方式
    const payTypeOptions = ref([]);
    // 场区坐标手动录入结果验证，用于控制风机点位上传disabled
    const handleDisabled = ref(false);
    // 场区对应的腾讯地图数据变量
    const tdMapPointData = ref([]);
    // 风机点位常量
    const fanLocationOptions = [
        {
            label: '有',
            value: 1,
        },
        {
            label: '系统自动布机',
            value: 0,
        },
    ];
    // 升压站点位常量
    const boosterLocationOptions = [
        {
            label: '有',
            value: 1,
        },
        {
            label: '系统自动选址',
            value: 0,
        },
    ];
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
                            publicDataStore.createProjectMode == 1
                                ? formState.value.boosterStationLocations[eleIndex]['isBest']
                                : 1;
                    });
            } else {
                // 如果是导入数据形式
                if(formState.value.boosterStationFilesList.length) {
                    for (let index = 0; index < formState.value.handlePointCount; index++ ) {
                        let fileEle = formState.value.boosterStationFilesList[index];
                        console.log(fileEle,formState.value.boosterStationLocations, formState.value.boosterStationLocations[index]);
                        fileEle.isBest = formState.value.boosterStationLocations[index]['isBest'];
                    }
                }
                console.log(formState.value.boosterStationFilesList);
                formatBoosterLocationData = formatBoosterLocationData.concat(
                    formState.value.boosterStationLocations,
                );
                console.log('导入形式最后升压站点位数据', formState.value.boosterStationLocations);
                // }
            }

            if (JSON.parse(fanPoint).length) {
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
                    itemType: publicDataStore.createProjectMode == 2 ? 4 : 1,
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
            itemType: publicDataStore.createProjectMode == 2 ? 4 : 1, // 1集中式 4分散式
            step: 1, // 当前步骤
            projectAdjustOneStepFlag: true, // 是否是第一步
            projectAdjustFlag: !!route.query.type, // 项目调整标识
            uniqueIdentification: fieldFanDataStore.uniqueIdentificationUUID, // 用于绑定场区和风机文件关联性的唯一标识
            projectName: checkProjectName(formState.value.projectName), // 项目名称
            totalProjectCapacity:
                publicDataStore.createProjectMode == 2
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
            userBoosterStationAreaPoint: formState.value.boosterLocation && formState.value.boosterLocationHandleForm == 1 ? (formState.value.userBoosterStationAreaPoint.length
                ? JSON.stringify(formState.value.userBoosterStationAreaPoint)
                : '[]') : '[]',
            boosterStationFilePath: formState.value.boosterLocation ? JSON.stringify(formState.value.boosterStationFilesList) : '[]', // 升压站点位文件
            preferDeviceCodes: '',
            obsPath: obsFilePath.value,
            preferHubHeight: formState.value.preferHubHeight, // 倾向轮毂高度
        };
        // if (publicDataStore.createProjectMode == 2) {
        //     // 分散式需要把升压站数据转成开关站数据
        //     params.switchingStationLocations = params.boosterStationLocations;
        //     params.boosterStationLocations = '[]';
        //     fieldFanDataStore.switchStationData = JSON.parse(params.switchingStationLocations); // 存储开关站数据，用于第二步逻辑处理
        // }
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
                str += ele.classify + ',' + ele.power;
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
                console.log('------', result);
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
                console.log(resFormat);
                if (resFormat.length) {
                    ele = {
                        lng: resFormat[0]['lng'] * 1,
                        lat: resFormat[0]['lat'] * 1,
                    };
                    // 验证是否在场区范围内
                    const isInAreaResult = await checkBoosterInArea(ele, index);
                    console.log(isInAreaResult, '是否在场区范围内结果');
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
    // 切换配置容量占本期比例事件
    const onChangeSelectStorageRatio = () => {
        switch (formState.value.select) {
            case 0:
                formState.value.capacityProportion = 10;
                formState.value.storageHours = 1;
                break;
            case 1:
                formState.value.capacityProportion = 10;
                formState.value.storageHours = 2;
                break;
            case 2:
                formState.value.capacityProportion = 20;
                formState.value.storageHours = 1;
                break;
            case 3:
                formState.value.capacityProportion = 20;
                formState.value.storageHours = 2;
                break;
            default:
                break;
        }
    };
    // 手动触发表单场区验证\风机验证
    const checkFormValidateFields = () => {
        formRef.value.validateFields(['pointType']);
    };
    const checkFormValidateFieldsFan = () => {
        formRef.value.validateFields(['fanLocation']);
    };
    const checkFormValidateFieldsBooster = () => {
        console.log('验证升压站数据', formState.value.boosterStationLocations);
        formState.value.userBoosterStationAreaPoint = [];
        if (fanBoosterRef.value && fanBoosterRef.value.length) {
            // 拿到数据渲染到 formState.value.boosterStationLocations中
            for (let index = 0; index < fanBoosterRef.value.length; index++) {
                const fanBoosterRefEle = fanBoosterRef.value[index];
                console.log('每个升压站组件里面的数据', fanBoosterRefEle);
                console.log(fieldFanDataStore.boosterFile);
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
                    };
                } else {
                    obj = {
                        lng: '',
                        lat: '',
                    };
                }
                if (publicDataStore.createProjectMode == 2) {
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
                        console.log(subElement);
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
                        console.log(formState.value.boosterStationLocations[index]);
                        // 代表封闭区域，需要把多边形数据传给后台
                        formState.value.userBoosterStationAreaPoint[index] = {
                            boosterStationPointList: polygonPoints,
                            isBest: formState.value.boosterStationLocations[index]['isBest'] || (publicDataStore.createProjectMode == 2 ? 1 : 0) ,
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
    // 清除风机表单验证
    const clearValidateFan = () => {
        formRef.value.clearValidate('fanLocation');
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

            // 配置容量占本期比例下拉框回显
            if (infos.storageHours && infos.capacityProportion) {
                const energyStorageValue = infos.storageHours + ',' + infos.capacityProportion;
                switch (energyStorageValue) {
                    case '1,10':
                        formState.value.select = 0;
                        break;
                    case '2,10':
                        formState.value.select = 1;
                        break;
                    case '1,20':
                        formState.value.select = 2;
                        break;
                    case '2,20':
                        formState.value.select = 3;
                        break;
                    default:
                        break;
                }
            } else {
                formState.value.select = null;
            }

            // 场区坐标点存放到pinia
            fieldFanDataStore.pointData = infos.coordinate ? JSON.parse(infos.coordinate) : [];
            console.log('fieldFanDataStore.pointData', fieldFanDataStore.pointData);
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
                    const boosterFile = boosterOriginFile.length ? JSON.parse(boosterOriginFile[0]['filePath']) : [];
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
                                    // 给升压站组件回显封闭区域数据
                                    fanBoosterRef.value[eleIndex].boosterPointPolygonFileData =
                                        JSON.parse(infos.userBoosterStationAreaPoint)[eleIndex][
                                            'boosterStationPointList'
                                        ];
                                    console.log(
                                        fanBoosterRef.value[eleIndex].boosterPointPolygonFileData,
                                    );
                                    const formatPolygonData = [];
                                    for (
                                        let polygonIndex = 0;
                                        polygonIndex <
                                        fanBoosterRef.value[eleIndex].boosterPointPolygonFileData
                                            .length;
                                        polygonIndex++
                                    ) {
                                        const polygonEle =
                                            fanBoosterRef.value[eleIndex]
                                                .boosterPointPolygonFileData[polygonIndex];
                                        formatPolygonData.push([polygonEle.lat, polygonEle.lng]);
                                    }
                                    console.log(formatPolygonData);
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
                            fanPointRef.value.fanPointPolygonFileData = infos.devicePointsPlane ? JSON.parse(infos.devicePointsPlane) : [];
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
                        console.log(element.files[subIndex]['filePath']);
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
                    console.log(index);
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

    //升压站数据录入方式事件切换（手动录入还是导入数据）
    const changeBoosterLocationHandleType = (value) => {
        let key = true;
        if (value == 1) {
            // 代表切换到导入数据，需要判断原来是否手动录入过点位
            console.log(formState.value.boosterStationLocations);
            const effectiveData = formState.value.boosterStationLocations.filter(
                (ele) => ele && ele.lng && ele.lat,
            );
            console.log(effectiveData);
            if (effectiveData.length) {
                key = false;
            }
        } else {
            formState.value.boosterLocationHandleForm = 0;
            // 代表切换到手动录入，需要判断原来是否导入过点位
            if (fanBoosterRef.value && fanBoosterRef.value.length) {
                for (let index = 0; index < fanBoosterRef.value.length; index++) {
                    const fanBoosterRefEle = fanBoosterRef.value[index];
                    console.log(fanBoosterRefEle.boosterPointFileData);
                    if (
                        fanBoosterRefEle.boosterPointFileData &&
                        fanBoosterRefEle.boosterPointFileData.length
                    ) {
                        key = false;
                    }
                }
            }
        }
        console.log(value);
        // 切换前先判断是否已经有数据，如果有需要提醒用户。
        !key &&
            Modal.confirm({
                title: '温馨提醒',
                content: createVNode(
                    'div',
                    {
                        style: '',
                    },
                    '切换后，已有数据将会置空，确定切换吗？',
                ),
                autoFocusButton: null,
                cancelText: '再考虑下',
                cancelButtonProps: { style: 'background: #fff !important' },
                okText: '确定',
                onOk() {
                    // 需要清空所有升压站数据
                    eventBus.emit('clearBoosterData');
                    formRef.value.validateFields();
                    console.log(formState.value.boosterStationLocations);
                    formState.value.boosterStationLocations.forEach((ele) => {
                        ele = {
                            lat: '',
                            lng: '',
                            isBest: null,
                        };
                    });
                },
                onCancel() {
                    formState.value.boosterLocationHandleType = value == 1 ? 0 : 1;
                    // formState.value.boosterLocationHandleForm = value.target.value == 0 ? 1 : 0;
                    console.log('Cancel');
                },
            });
    };
    // 升压站数据格式事件切换（中心点还是封闭区域）
    const changeBoosterLocationHandleForm = (value) => {
        const fieldFanDataStoreBoosterFiles = fieldFanDataStore.boosterFile.filter((ele) => !!ele);
        console.log(fieldFanDataStore.boosterFile);
        if (fieldFanDataStoreBoosterFiles.length) {
            // 代表原来已经传过文件了，切换后需要重新上传文件，需要提醒用户
            Modal.confirm({
                title: '温馨提醒',
                content: createVNode(
                    'div',
                    {
                        style: '',
                    },
                    '切换后，需要重新上传文件，确定切换吗？',
                ),
                cancelText: '再考虑下',
                cancelButtonProps: { style: 'background: #fff !important' },
                okText: '确定',
                onOk() {
                    // 需要清空所有升压站数据
                    formState.value.boosterStationLocations.forEach((ele) => {
                        ele = {
                            lat: '',
                            lng: '',
                            isBest: null,
                        };
                    });
                    eventBus.emit('clearBoosterData');
                },
                onCancel() {
                    formState.value.boosterLocationHandleForm = value.target.value == 0 ? 1 : 0;
                    console.log('Cancel');
                },
            });
            eventBus.emit('uploadBooster', { data: [], key: 'boosterMap0' });
        }
    };
    // 删除场区文件数据，升压站数据需要手动清空
    const clearBoosterDataEvent = () => {
        fieldFanDataStore.boosterFile = [];
        const arrs = JSON.parse(JSON.stringify(formState.value.boosterStationLocations));
        for (let index = 0; index < arrs.length; index++) {
            let element = arrs[index];
            console.log(element);
            element = {};
        }
        formState.value.boosterStationLocations = [...arrs];
        console.log(formState.value.boosterStationLocations, '处理完的值');
    };
    watch([() => formState.value.fanLocation], () => {
        console.log('进来风机验证阶段');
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
    @import './FirstStep.scss';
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
