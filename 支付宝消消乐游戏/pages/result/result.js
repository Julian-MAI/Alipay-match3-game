Page({
  data: {
    score: 0,
    completed: false,
  },

  onLoad(query) {
    const score = parseInt(query.score || 0);
    const completed = query.completed === 'true';
    this.setData({ score, completed });
  },

  playAgain() {
    my.navigateBack({ delta: 2 });
  },

  nextLevel() {
    my.navigateBack();
  },

  goHome() {
    my.navigateTo({
      url: '/pages/index/index',
    });
  },
});
