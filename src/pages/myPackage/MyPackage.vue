<template>
  <div class="my-package">
    <h3 v-if="fromTypeTitle">{{ fromTypeTitle }}服务</h3>
    <template v-if="isHasBuy">
      <!-- <ul class="my-package-tab">
        <li v-for="(item,index) in tabLists" :key="index"  :class="tabIndex == item.value? 'tab-active' : ''" @click="chooseTab(item.value)">{{item.label}}</li>
      </ul> -->
      <div class="package-content">
        <div class="package-content-left">
          <div class="package-content-title">
            <img :src="weatherVertical" alt="">
            <h4>服务信息</h4>
          </div>
          <ul class="package-content-left-ul" v-if="packageInfo">
            <li>
              <span class="left-li-name">服务类型：</span>
              <span class="left-li-value">{{packageInfo.isTry == 1 ? '试用服务' : '按次付费'}}</span>
            </li>
            <li>
              <span class="left-li-name">服务总次数：</span>
              <span class="left-li-value">{{packageInfo.totalNum}}</span>
            </li>
            <li>
              <span class="left-li-name">剩余次数：</span>
              <span class="left-li-value">{{packageInfo.residueNum}}</span>
            </li>
            <li>
              <span class="left-li-name">服务期限：</span>
              <span class="left-li-value">{{dayjs(packageInfo.startTime).format('YYYY-MM-DD')}} ～ {{dayjs(packageInfo.endTime).format('YYYY-MM-DD')}}</span>
            </li>
          </ul>
        </div>
        <div class="package-content-right">
          <div class="package-content-title">
            <img :src="weatherVertical" alt="">
            <h4>使用说明</h4>
          </div>
          <ul class="package-content-right-ul">
            <li v-for="(item,index) in memoList" :key=index>
              {{ item.content }}
              <div class="li-second-list" v-for="(child,childIndex) in item.children" >
                {{ child }}<br/>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div class="package-history">
        <ul class="project-tabs-ul">
          <li class="project-tabs-li" @click="choosePackageTabs(1)" :class="activeKey == 1 ? 'active' : ''">开通记录</li>
          <li class="project-tabs-li" @click="choosePackageTabs(2)" :class="activeKey == 2 ? 'active' : ''">使用记录</li>
        </ul>
      </div>
      <package-list v-if="isHasBuy" :itemType="PACKAGE_TYPE_TT[route.query.fromType]" :activeKey="activeKey"></package-list>
    </template>
    <div class="empty-content" v-if="!isHasBuy">
      <img src="@/assets/img/empty.png" alt="">
      <div class="empty-content-memo">您所在公司暂未开通任何服务可联系平台客服进行开通</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, onBeforeMount, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PackageList from './component/PackageList.vue';
import dayjs from 'dayjs';
import {checkPackageEffective,getPackageDetailInfo,getAllPackage} from '@/api/modules/reportIndex';
import {MEMO_LIST} from './myPackage'
import { getDictionary } from '@/api/modules/base.js';
import usePublicDataStore from '@/pinia/modules/public';
import weatherVertical from '@/assets/img/weather-vertical.png';
import lightVertical from '@/assets/img/light-vertical.png';
import { PACKAGE_TYPE, PACKAGE_TYPE_TT, PACKAGE_TYPE_TT_LISTNAME } from '@/assets/js/static.js'
const publicDataStore = usePublicDataStore()
/**
* 路由对象
*/
const route = useRoute();
const isHasBuy=ref(false);
const tabIndex = ref(1);
const memoList =ref([])
// const chooseTab = (index) => {
//   tabIndex.value = index;
//   memoList.value = valueToDataMap.get(index)
//   getCompanyPackageInfo();
// }
const activeKey = ref(1);
const packageInfo = ref(null);
const choosePackageTabs = (index) => {
  activeKey.value = index;
}
const valueToDataMap = new Map([
  [PACKAGE_TYPE.default, MEMO_LIST.default],
  [PACKAGE_TYPE.distributedDefault, MEMO_LIST.default],
  [PACKAGE_TYPE.auto, MEMO_LIST.default],
  [PACKAGE_TYPE.proposal, MEMO_LIST.proposal],
  [PACKAGE_TYPE.lightDefault, MEMO_LIST.lightDefault],
  [PACKAGE_TYPE_TT.anemometer, MEMO_LIST.anemometer],
  [PACKAGE_TYPE_TT.roadPlan, MEMO_LIST.anemometer],
  [PACKAGE_TYPE_TT.weatherDownload, MEMO_LIST.weatherDownload],
])
const fromTypeTitle = ref('');
const allPackageData = ref([])
const tabLists = ref([])
// 获取所有的套餐
const getAllPackageEvent = async() => {
  try {
    let res = await getAllPackage()
    if(res.data && res.data.length) {
      console.log(res.data);
      tabLists.value = allPackageData.value.filter(item => res.data.includes(item.value));
      if (tabLists.value.length) {
        tabIndex.value = tabLists.value[0]['value']
        memoList.value = valueToDataMap.get(PACKAGE_TYPE_TT[route.query.fromType])
      }
    }else {
      memoList.value = []
    }
  }catch(e){
    console.log('套餐错误',e)
  }
}
const router = useRouter();
// 用户是否购买套餐
const getCompanyPackageInfo = () => {
  checkPackageEffective({
    companyId: sessionStorage.getItem('userId'),
    itemType: PACKAGE_TYPE_TT[route.query.fromType]
  }).then(res => {
    if (res.code == 200) {
      isHasBuy.value = !(res.data.notInitiateType == 2)
      // 如果买了套餐，去请求套餐详情接口
      if (isHasBuy.value) {
        getPackageDetailInfoEvent();
      } else {
        tabIndex.value = 0;
      }
    }
  })
}
const getPackageDetailInfoEvent = () => {
  console.log(PACKAGE_TYPE_TT[route.query.fromType])
  getPackageDetailInfo({
    companyId: sessionStorage.getItem('userId'),
    itemType: PACKAGE_TYPE_TT[route.query.fromType]
  }).then(res => {
    if (res.code == 200) {
      packageInfo.value = res.data;
    }
  })
}
// 获取到套餐字典数据
const getAllPackageData = async ()=> {
  try {
      let params = {
          dictType: 'tt_cft_type',
      }
      let res = await getDictionary(params);
      console.log(res, '字典返回的套餐');
      if((res.code === 200) && (res.data && res.data.length)){
        allPackageData.value = res.data.map(item => {
          return {
            ...item,
            value: Number(item.value)
          };
        });
        console.log('--sssss--',allPackageData.value);
      }
  } catch (error) {

  }
}

watch(() => route, () => {
  if (route.query.fromType) {
    fromTypeTitle.value = PACKAGE_TYPE_TT_LISTNAME[route.query.fromType] || '';
    // tabIndex.value = PACKAGE_TYPE_TT[route.query.fromType] || 0;
    // memoList.value = valueToDataMap.get(tabIndex.value)
    getCompanyPackageInfo();
  }
}, {
  immediate: true,
  deep: true
})

onBeforeMount(async() => {
  await getAllPackageData()
  await getAllPackageEvent()
  //console.log('2.组件挂载页面之前执行----onBeforeMount')
  // tabLists.value.length && getCompanyPackageInfo();
})
onMounted(() => {
  //console.log('3.-组件挂载到页面之后执行-------onMounted')
})


</script>
<style scoped lang='scss'>
$primary-color: var(--theme);
$primary-light-color: var(--themeLight);
$illustrate-color: #7C8294;

.my-package {
  width: 100%;
  box-sizing: border-box;
  background: #FFFFFF;
  box-shadow: 0px 0px 6px 6px rgba(235, 235, 235, 0.1);
  padding: 24px 0;
  margin: 8px 0 0 16px;
  border-radius: 16px 0 0 0;
  height: calc(100vh - 70px);
  h3 {
    margin-bottom: 16px;
    margin-left: 24px;
    font-weight: bold;
  }

  .my-package-tab {
    display: flex;
    margin: 0 24px 25px 24px;

    li {
      text-align: center;
      padding: 10px 0;
      cursor: pointer;
      color: #363B4D;
      font-size: 16px;
      font-weight: 500;
      margin-right: 24px;

      &:last-child {
        margin-right: 0;
      }

      &.tab-active {
        height: 38px;
        line-height: 38px;
        padding: 0 24px;
        background: $primary-color;
        border-radius: 4px;
        color: #fff;
      }
    }
  }

  .package-content {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    // height: 100%;
    background: $primary-light-color;
    margin: 0 24px;

    .package-content-left {
      border-right: 1px solid #E4E6EE;
      width: 45%;
      box-sizing: border-box;
      padding: 20px;

      .package-content-left-ul {
        margin-top: 24px;

        li {
          font-size: 14px;
          margin-bottom: 24px;

          &:last-child {
            margin-bottom: 12px;
          }

          .left-li-name {
            display: inline-block;
            min-width: 84px;
            color: #7C8294;
          }

          .left-li-value {
            display: inline-block;
            font-weight: bold;
            color: #363B4D;
            margin-left: 8px;

          }
        }
      }
    }

    .package-content-right {
      width: 55%;
      box-sizing: border-box;
      padding: 20px;
      flex: 1;
      padding: 20px;

      .package-content-right-ul {
        margin-top: 16px;

        li {
          font-size: 14px;
          color: #7C8294;
          line-height: 28px;

          .li-second-list {
            margin-left: 22px;
          }
        }
      }
    }
  }

  .package-content-title {
    display: flex;
    align-items: center;

    img {
      width: 4px;
      height: 14px;
    }

    h4 {
      font-weight: bold;
      font-size: 16px;
      color: #3D435D;
      margin-left: 8px;
    }
  }

  .package-history {
    width: 100%;
    box-sizing: border-box;
    margin-top: 22px;
    padding: 0 24px 0 24px;
    border-bottom: 1px solid #E8EBF6;

    .project-tabs-ul {
      display: flex;

      .project-tabs-li {
        font-size: 14px;
        color: #363B4D;
        line-height: 18px;
        cursor: pointer;

        &:hover {
          color: $primary-color;
          font-weight: 600;
        }

        &::after {
          content: '';
          display: block;
          height: 5px;
          background: transparent;
          border-radius: 2px;
          margin-top: 12px;
        }

        &:first-child {
          margin-right: 36px;
        }
      }

      .active {
        color: $primary-color;
        font-weight: 600;

        &::after {
          background: $primary-color;
          animation: fadeIn 0.3s ease-in-out;
        }
      }
    }
  }
  .empty-content {
    width: 100%;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    img {
      width: 113px;
      height: 120px;
    }
    .empty-content-memo {
      width: 190px;
      font-size: 14px;
      color: #7C8294;
      line-height: 24px;
      margin-top: 20px;
      text-align: center;
    }
  }
}
</style>