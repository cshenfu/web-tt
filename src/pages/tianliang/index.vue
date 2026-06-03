<template>
    <div class="tianliang-wrap" :style="bgStyle">
      <!-- 自研顶部导航栏（复刻原有样式，无引入公共Head） -->
      <div class="top-header">
        <div class="header-left">
          <img class="logo" src="@/assets/img/login/login-logo.png" @click="goTianTong()" alt="logo" />
          <a-popover v-model:open="popOpen" trigger="click" placement="bottomLeft">
            <template #content>
              <div class="pop-list">
                <div class="pop-item" @click="goHome()">
                  <img src="@/assets/img/head/tianji.png" alt="" />
                </div>
                <div class="pop-item" @click="goTianTong()">
                  <img src="@/assets/img/head/tiantong.png" alt="" />
                </div>
                <div class="pop-item">
                  <img src="@/assets/img/head/tianliang.png" alt="" />
                </div>
              </div>
            </template>
            <div class="platform-select">
              <img src="@/assets/img/head/tianliang.png" alt="" />
              <iconpark-icon name="sanjiaoxiala" size="8"></iconpark-icon>
            </div>
          </a-popover>
        </div>
        <div class="header-right">
          <a-dropdown :trigger="['click']" @openChange="dropShow = $event">
            <div class="user-name">{{ userName }}</div>
            <template #overlay>
              <a-menu>
                <a-menu-item key="logout" @click="logoutHandle()">退出系统</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
  
      <!-- 主体内容 -->
      <div class="content-box">
        <div class="title-row">
          <h1>五环绿能天梁平台</h1>
          <span class="tag">敬请期待</span>
        </div>
        <div class="desc-text">
          <p>聚焦建设期的智能监理场景，通过AI数字监理系统实现施工过程数据化采集、异常识别与智能预警，构建</p>
          <p>标准化、可视化、可回溯的工程管理体系。</p>
        </div>
        <div class="img-container">
          <div class="img-card"><img src="@/assets/img/tianliang/pic-1.jpg" /></div>
          <div class="img-card"><img src="@/assets/img/tianliang/pic-2.jpg" /></div>
          <div class="img-card"><img src="@/assets/img/tianliang/pic-3.jpg" /></div>
          <div class="img-card"><img src="@/assets/img/tianliang/pic-4.jpg" /></div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { logout } from '@/api/modules/login'
  
  const router = useRouter()
  const popOpen = ref(false)
  const dropShow = ref(false)
  const userName = ref('')
  const isDevelopment = ref(true);
  import { TJPlatform } from '@/assets/js/static';
  const platFormPath = {
      wind: TJPlatform['wind'][process.env.NODE_ENV] + '?origin=weather&to=wind',
      light: TJPlatform['light'][process.env.NODE_ENV] + '?origin=weather&to=light',
  }
  let targetWindow = null;
  // 渐变背景、固定满屏高度
  const bgStyle = computed(() => ({
    background: 'linear-gradient(#B6CDFA, #ffffff)',
    height: '100vh'
  }))
  
  // 跳转
  const goHome = () => {
    targetWindow = window.open(platFormPath[item]);
  }
  const goTianTong = () => {
    router.push({
      path:'/platform/home'
    })
  }
  const postMessage = () => {
        targetWindow.postMessage(JSON.stringify(sessionStorage), '*');
    }
    const getMessageEvent = (e) => {
        if (e.data == 'wh') {
            // 来自五环的消息
            postMessage();
        }
    }
  // 退出登录
  const logoutHandle = () => {
    logout().then(() => {
      sessionStorage.clear()
      router.push('/wh/login')
    })
  }
  
  onMounted(() => {
    window.addEventListener('message', getMessageEvent);
    isDevelopment.value = process.env.NODE_ENV === 'development';
    // 获取用户信息
    userName.value = sessionStorage.getItem('userName') || '';
    // 获取当前路由
    const currentRoute = router.currentRoute.value.path;
    // findParentRoute(menu.value, currentRoute, null);
  })
  </script>
  
  <style scoped lang="scss">
  .tianliang-wrap {
    overflow: hidden; // 整页禁止滚动、无滚动条
  }
  
  // 顶部头部 白底
  .top-header {
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
  
    .header-left {
      display: flex;
      align-items: center;
      gap: 30px;
      .logo {
        height: 34px;
        cursor: pointer;
      }
      .platform-select {
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        img {
          height: 16px;
        }
      }
    }
    .header-right {
      .user-name {
        cursor: pointer;
      }
    }
  }
  
  // 下拉弹窗
  .pop-list {
    padding: 6px;
    .pop-item {
      width: 80px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      img {
        height: 14px;
      }
    }
  }
  
  // 主体内容
  .content-box {
    width: 1260px;
    margin: 10px auto 0;
    text-align: center;
  
    .title-row {
  /* 关键：去掉 flex 居中，改成相对定位 */
  position: relative;
  justify-content: center;
  margin-bottom: 15px;
  height: 48px; /* 给个固定高度保证布局稳定 */
  
  h1 {
    font-size: 35px;
    margin: 0;
    font-weight: 500;
    /* 核心：让标题单独居中 */
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    line-height: 48px;
  }
  
  .tag {
    border: 1px solid #555;
    padding: 6px;
    border-radius: 2px;
    font-size: 12px;
    /* 标签正常放在标题后面，不参与居中 */
    position: absolute;
    left: 50%;
    transform: translateX(0);
    margin-left: 160px; /* 控制距离标题的间距 */
    top: 50%;
    transform: translateY(-50%);
    white-space: nowrap;
  }
}
  
    .desc-text {
      font-size: 16px;
      line-height: 1.8;
      margin-bottom: 35px;
    }
  
    .img-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 26px;
  .img-card {
    width: 100%;
    img {
      width: 100%;
      border-radius: 8px;
      display: block;
    }
    /* 左列：1、3 只右边padding */
    &:nth-child(even) {
      padding-right: 5%;
    }
    /* 右列：2、4 只左边padding */
    &:nth-child(odd) {
      padding-left: 5%;
    }
  }
}
  }
  </style>