/**
 * 游戏工具函数
 */

/**
 * 获取本地存储的游戏数据
 */
export function getGameData() {
  return new Promise((resolve) => {
    my.getStorage({
      key: 'gameData',
      success: (res) => {
        resolve(res.data || { highScore: 0, completedLevels: 0 });
      },
      fail: () => {
        resolve({ highScore: 0, completedLevels: 0 });
      }
    });
  });
}

/**
 * 保存游戏数据
 */
export function saveGameData(data) {
  return new Promise((resolve) => {
    my.setStorage({
      key: 'gameData',
      data: data,
      success: () => {
        resolve(true);
      },
      fail: () => {
        resolve(false);
      }
    });
  });
}

/**
 * 更新最高分
 */
export function updateHighScore(score) {
  return getGameData().then(data => {
    if (score > data.highScore) {
      data.highScore = score;
      return saveGameData(data);
    }
    return true;
  });
}

/**
 * 标记关卡为已完成
 */
export function markLevelCompleted(level) {
  return getGameData().then(data => {
    if (level > data.completedLevels) {
      data.completedLevels = level;
    }
    return saveGameData(data);
  });
}

/**
 * 生成随机数
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 随机打乱数组
 */
export function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * 显示提示信息
 */
export function showToast(message, duration = 2) {
  my.showToast({
    content: message,
    duration: duration,
    type: 'none'
  });
}

/**
 * 显示模态对话框
 */
export function showConfirm(title, content) {
  return new Promise((resolve) => {
    my.showModal({
      title: title,
      content: content,
      success: (result) => {
        resolve(result.confirm);
      }
    });
  });
}

/**
 * 检查两个位置是否相邻
 */
export function isAdjacent(index1, index2, cols) {
  const row1 = Math.floor(index1 / cols);
  const col1 = index1 % cols;
  const row2 = Math.floor(index2 / cols);
  const col2 = index2 % cols;
  
  const rowDiff = Math.abs(row1 - row2);
  const colDiff = Math.abs(col1 - col2);
  
  return (rowDiff === 0 && colDiff === 1) || (rowDiff === 1 && colDiff === 0) || 
         (rowDiff === 1 && colDiff === 1);
}

export default {
  getGameData,
  saveGameData,
  updateHighScore,
  markLevelCompleted,
  randomInt,
  shuffleArray,
  showToast,
  showConfirm,
  isAdjacent
};
