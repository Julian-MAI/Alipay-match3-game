Page({
  data: {
    level1Status: '未完成',
    level2Status: '未完成',
  },

  onLoad() {
    this.loadLevelStatus();
  },

  loadLevelStatus() {
    my.getStorage({
      key: 'gameData',
      success: (res) => {
        if (res.data && res.data.completedLevels >= 1) {
          this.setData({ level1Status: '已完成 ✓' });
        }
        if (res.data && res.data.completedLevels >= 2) {
          this.setData({ level2Status: '已完成 ✓' });
        }
      },
    });
  },

  selectLevel(e) {
    const level = e.currentTarget.dataset.level;
    my.navigateTo({
      url: `/pages/game/game?level=${level}`,
    });
  },

  goBack() {
    my.navigateBack();
  },
});
