Page({
  data: {
    highScore: 0,
    completedLevels: 0,
  },

  onLoad() {
    this.loadGameData();
  },

  onShow() {
    this.loadGameData();
  },

  loadGameData() {
    // 从本地存储读取游戏数据
    my.getStorage({
      key: 'gameData',
      success: (res) => {
        if (res.data) {
          this.setData({
            highScore: res.data.highScore || 0,
            completedLevels: res.data.completedLevels || 0,
          });
        }
      },
    });
  },

  startGame() {
    // 跳转到关卡选择页面
    my.navigateTo({
      url: '/pages/level/level',
    });
  },

  viewRules() {
    my.showModal({
      title: '游戏规则',
      content: '1. 点击两个动物交换位置\n2. 交换后若有3个以上相同动物连成一线就自动消除\n3. 消除3个=1分，4个或以上=2分\n4. 时间内达到目标分数即可过关',
      cancelText: '确定',
    });
  },
});
