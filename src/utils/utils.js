import disableDevtool from 'disable-devtool';
const checkLogIsOpen = () => {
  if (process.env.NODE_ENV == 'production') {
    (function noDebugger() {
      function testDebugger() {
        var d = new Date();
        debugger;
        sessionStorage.clear()
        if (new Date() - d > 10) {
          window.location.replace("about:blank");
          document.body.innerHTML = '<div style="color:red;font-size:18px;margin:20px">年轻人，不要太好奇</div>';
          window.location.replace("about:blank");
          return true;
        }
        return false;
      }

      function start() {
        while (testDebugger()) {
          testDebugger();
        }
      }

      if (!testDebugger()) {
        window.onblur = function () {
          setTimeout(function () {
            start();
          }, 500);
        };
      } else {
        start();
      }
    })();
  }
}
const isDisabledDevtool = () => {
  console.log('disable devtool',process.env.NODE_ENV);
  
  if (process.env.NODE_ENV == 'production') {    
      disableDevtool({
        // 配置选项
        // md5:'47bce5c74f589f4867dbd57e9ca9f808', // 线上环境跳过校验 路径拼接ddtk=aaa
        clearIntervalWhenDevOpenTrigger: true,
        clearLog:false,
        disableMenu:false,
        rewriteHTML:'<div style="color:red;font-size:18px;margin:20px">年轻人，不要太好奇</div>',
        ondevtoolopen: (type,next) => {
            sessionStorage.clear()
            window.location.replace("about:blank");
            next()
        },
    });
  }
}
// 路径转换
/**
 * 从OSS URL中提取路径部分
 * @param {string} url - 完整的OSS URL
 * @param {string} region - OSS区域名称（可选，默认为'oss-cn-beijing'）
 * @returns {string|null} - 提取的路径部分，如果无法匹配则返回null
 */
 const extractOssPath = (url, region = 'oss-cn-beijing', isSplice) => {
  let result = null;
  let isRegion = region?region :'oss-cn-beijing'
  // 转义区域名称中的特殊字符
  const escapedRegion = isRegion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`${escapedRegion}\\.aliyuncs\\.com\\/(.*)`);
  const match = url.match(regex);
  result = match && match[1].split('?')[0]
  // isSplice ? (result = match && match[1].split('?')[0]) : (result = match&&match[1]);
  return result;
};
export {
  checkLogIsOpen,
  isDisabledDevtool,
  extractOssPath
}
