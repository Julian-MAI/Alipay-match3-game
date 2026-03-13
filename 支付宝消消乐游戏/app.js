App({
  onLaunch(options) {
    // 小程序启动时的逻辑
    console.log('小程序启动');
  },
  onShow(options) {
    // 小程序显示时的逻辑
  },
  onHide() {
    // 小程序隐藏时的逻辑
  },
  onError(msg) {
    console.log(msg);
  },
  globalData: {
    hasUserInfo: false,
    userInfo: null,
  },
});
