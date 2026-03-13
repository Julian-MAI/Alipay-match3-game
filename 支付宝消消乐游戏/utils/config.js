/**
 * 游戏动物配置
 */

const ANIMALS = {
  cat: {
    name: '猫',
    emoji: '🐱',
    description: '可爱的小猫咪'
  },
  dog: {
    name: '狗',
    emoji: '🐕',
    description: '忠诚的小狗'
  },
  rabbit: {
    name: '兔子',
    emoji: '🐰',
    description: '跳跳的兔子'
  },
  bear: {
    name: '熊',
    emoji: '🐻',
    description: '憨厚的小熊'
  },
  tiger: {
    name: '老虎',
    emoji: '🐯',
    description: '威武的老虎'
  },
  fox: {
    name: '狐狸',
    emoji: '🦊',
    description: '狡猾的狐狸'
  }
};

const LEVELS = {
  1: {
    name: '关卡 1 - 简单',
    cols: 8,
    rows: 8,
    timeLimit: 90,  // 1分30秒
    targetScore: 20,
    difficulty: 'easy',
    goal: '1分30秒内达到20分'
  },
  2: {
    name: '关卡 2 - 困难',
    cols: 8,
    rows: 8,
    timeLimit: 90,  // 1分30秒
    targetScore: 100,
    difficulty: 'hard',
    goal: '1分30秒内达到100分'
  }
};

const RULES = {
  selection: '点击两个动物进行交换',
  swap: '交换位置后检查是否能消除',
  elimination: '连续的3个或以上相同动物自动消除',
  pattern: '可以是横向或纵向',
  gravity: '消除后上方动物下落，空位补充新动物',
  scoring: '3个动物=1分，4个或以上=2分',
  win: '时间内达到目标分数即可过关'
};

module.exports = {
  ANIMALS,
  LEVELS,
  RULES
};
