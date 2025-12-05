// 定义样式对象
const themes = {
    light: {
      '--theme': '#FF8411',
      '--themeLight': '#FDF9F0',
      '--themeGradation': 'linear-gradient(270deg, #F4C62A 0%, #FF8411 100%)',
      '--themeProgress': '#F8EBC8',
      '--themeOverall': 'linear-gradient(315deg, #FFFBF3 0%, #FFF9EE 100%)'
    },
    dark: {
      '--theme': '#0389EA',
      '--themeLight': '#F2F5F7',
      '--themeGradation': 'linear-gradient( 90deg, #0389EA 0%, #11C2E3 100%)',
      '--themeProgress': '#E5F0EF',
      '--themeOverall': 'linear-gradient( 315deg, #F4FCFF 0%, #E7F5FF 100%)'
    },
  };
  
  // 公共方法：根据主题对象设置CSS变量
const setThemeVariables = (theme)=> {
    const bodyStyle = window.document.getElementsByTagName('body')[0].style;
    Object.keys(theme).forEach(key => {
      bodyStyle.setProperty(key, theme[key]);
    });
}
export {
    themes,
    setThemeVariables
}
  
  