Page({
  data: {
    currentLevel: 1,
    cols: 8,
    rows: 8,
    gameBoard: [],
    score: 0,
    targetScore: 20,
    timeLeft: 90,
    selectedIndices: [],
    gameActive: true,
    timerInterval: null,
    isAnimating: false,
    animals: ['mao', 'gou', 'tuzi', 'xiong', 'laohu', 'huli'],
    lastExchangeIndices: [],  // 记录最后一次交换的两个索引
  },

  onLoad(query) {
    const level = parseInt(query.level || 1);
    this.initializeGame(level);
  },

  onUnload() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }
  },

  initializeGame(level) {
    const levelConfig = {
      1: { targetScore: 10, timeLimit: 60, cols: 6, rows: 6 },
      2: { targetScore: 100, timeLimit: 90, cols: 8, rows: 8 }
    };

    const config = levelConfig[level] || levelConfig[1];

    this.setData({
      currentLevel: level,
      targetScore: config.targetScore,
      timeLeft: config.timeLimit,
      cols: config.cols,
      rows: config.rows
    });

    this.generateGameBoard(config.cols, config.rows, level);
    this.startTimer();
  },

  generateGameBoard(cols, rows, level = 1) {
    let board;
    let isValidBoard = false;
    let attempts = 0;
    const maxAttempts = 100;

    // 不断生成直到得到一个开局没有可消除的棋盘
    while (!isValidBoard && attempts < maxAttempts) {
      board = [];
      const totalCells = cols * rows;
      
      // 创建棋盘，铺满所有格子
      for (let i = 0; i < totalCells; i++) {
        let animal;
        let validAnimal = false;
        
        // 确保不会与相邻的方块形成3个连续
        while (!validAnimal) {
          animal = this.data.animals[Math.floor(Math.random() * this.data.animals.length)];
          
          const row = Math.floor(i / cols);
          const col = i % cols;
          
          // 检查左边
          if (col >= 2) {
            const leftIdx = i - 2;
            if (board[leftIdx].animal === animal && board[i - 1].animal === animal) {
              continue;
            }
          }
          
          // 检查上边
          if (row >= 2) {
            const topIdx = i - cols * 2;
            if (board[topIdx].animal === animal && board[i - cols].animal === animal) {
              continue;
            }
          }
          
          validAnimal = true;
        }
        
        board.push({
          animal: animal,
          selected: false,
          eliminating: false,
        });
      }
      
      // 检查这个棋盘是否有可消除的方块
      const hasElimination = this.checkBoardForElimination(board, cols, rows);
      // 检查这个棋盘是否有可能的交换方案
      const hasPossibleMoves = this.checkForPossibleMoves(board, cols, rows);
      
      // 第一关需要至少两个可消除的机会
      let meetsRequirement = !hasElimination && hasPossibleMoves;
      if (level === 1) {
        const moveCount = this.countPossibleMoves(board, cols, rows);
        meetsRequirement = !hasElimination && moveCount >= 2;
      }
      
      if (meetsRequirement) {
        isValidBoard = true;
      }
      
      attempts++;
    }

    this.setData({
      gameBoard: board,
      selectedIndices: [],
      score: 0,
      gameActive: true,
      isAnimating: false,
    });
  },

  checkBoardForElimination(board, cols, rows) {
    // 检查棋盘是否有可以消除的动物
    for (let i = 0; i < board.length; i++) {
      if (!board[i].animal) continue;

      const row = Math.floor(i / cols);
      const col = i % cols;
      const animal = board[i].animal;

      // 检查横向
      let horizontalCount = 1;
      for (let c = col + 1; c < cols; c++) {
        const idx = row * cols + c;
        if (board[idx].animal === animal) {
          horizontalCount++;
        } else {
          break;
        }
      }
      for (let c = col - 1; c >= 0; c--) {
        const idx = row * cols + c;
        if (board[idx].animal === animal) {
          horizontalCount++;
        } else {
          break;
        }
      }

      // 检查纵向
      let verticalCount = 1;
      for (let r = row + 1; r < rows; r++) {
        const idx = r * cols + col;
        if (board[idx].animal === animal) {
          verticalCount++;
        } else {
          break;
        }
      }
      for (let r = row - 1; r >= 0; r--) {
        const idx = r * cols + col;
        if (board[idx].animal === animal) {
          verticalCount++;
        } else {
          break;
        }
      }

      if (horizontalCount >= 3 || verticalCount >= 3) {
        return true;
      }
    }

    return false;
  },

  checkForPossibleMoves(board, cols, rows) {
    // 检查是否存在任何交换可以消除的方案
    for (let i = 0; i < board.length; i++) {
      if (!board[i].animal) continue;

      const row = Math.floor(i / cols);
      const col = i % cols;

      // 检查右边
      if (col < cols - 1) {
        const rightIdx = i + 1;
        if (board[rightIdx].animal) {
          // 临时交换
          const temp = board[i].animal;
          board[i].animal = board[rightIdx].animal;
          board[rightIdx].animal = temp;

          // 检查交换后是否有消除
          if (this.checkBoardForElimination(board, cols, rows)) {
            // 换回
            board[rightIdx].animal = board[i].animal;
            board[i].animal = temp;
            return true;
          }

          // 换回
          board[rightIdx].animal = board[i].animal;
          board[i].animal = temp;
        }
      }

      // 检查下边
      if (row < rows - 1) {
        const downIdx = i + cols;
        if (board[downIdx].animal) {
          // 临时交换
          const temp = board[i].animal;
          board[i].animal = board[downIdx].animal;
          board[downIdx].animal = temp;

          // 检查交换后是否有消除
          if (this.checkBoardForElimination(board, cols, rows)) {
            // 换回
            board[downIdx].animal = board[i].animal;
            board[i].animal = temp;
            return true;
          }

          // 换回
          board[downIdx].animal = board[i].animal;
          board[i].animal = temp;
        }
      }
    }

    return false;
  },

  countPossibleMoves(board, cols, rows) {
    // 计数有多少个不同的交换可以消除
    let moveCount = 0;

    for (let i = 0; i < board.length; i++) {
      if (!board[i].animal) continue;

      const row = Math.floor(i / cols);
      const col = i % cols;

      // 检查右边
      if (col < cols - 1) {
        const rightIdx = i + 1;
        if (board[rightIdx].animal) {
          // 临时交换
          const temp = board[i].animal;
          board[i].animal = board[rightIdx].animal;
          board[rightIdx].animal = temp;

          // 检查交换后是否有消除
          if (this.checkBoardForElimination(board, cols, rows)) {
            moveCount++;
          }

          // 换回
          board[rightIdx].animal = board[i].animal;
          board[i].animal = temp;
        }
      }

      // 检查下边
      if (row < rows - 1) {
        const downIdx = i + cols;
        if (board[downIdx].animal) {
          // 临时交换
          const temp = board[i].animal;
          board[i].animal = board[downIdx].animal;
          board[downIdx].animal = temp;

          // 检查交换后是否有消除
          if (this.checkBoardForElimination(board, cols, rows)) {
            moveCount++;
          }

          // 换回
          board[downIdx].animal = board[i].animal;
          board[i].animal = temp;
        }
      }
    }

    return moveCount;
  },

  startTimer() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }

    const timerInterval = setInterval(() => {
      let timeLeft = this.data.timeLeft - 1;
      
      this.setData({ timeLeft });

      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        this.endGame(false);
      }
    }, 1000);

    this.setData({ timerInterval });
  },

  selectCell(e) {
    if (!this.data.gameActive || this.data.isAnimating) return;

    const index = parseInt(e.currentTarget.dataset.index);
    const board = this.data.gameBoard;
    const cell = board[index];

    // 如果已经消除，不能选择
    if (!cell.animal) return;

    // 如果点击的是已选中的，取消选择
    if (cell.selected) {
      cell.selected = false;
      this.setData({ gameBoard: board, selectedIndices: [] });
      return;
    }

    const selectedIndices = this.data.selectedIndices;

    // 第一次选择
    if (selectedIndices.length === 0) {
      cell.selected = true;
      this.setData({ gameBoard: board, selectedIndices: [index] });
    }
    // 第二次选择 - 交换位置
    else if (selectedIndices.length === 1) {
      const firstIndex = selectedIndices[0];
      const firstCell = board[firstIndex];
      
      // 检查是否相邻
      const cols = this.data.cols;
      const firstRow = Math.floor(firstIndex / cols);
      const firstCol = firstIndex % cols;
      const secondRow = Math.floor(index / cols);
      const secondCol = index % cols;
      
      const isAdjacent = (
        (firstRow === secondRow && Math.abs(firstCol - secondCol) === 1) ||
        (firstCol === secondCol && Math.abs(firstRow - secondRow) === 1)
      );
      
      // 如果不相邻，提示并取消选择
      if (!isAdjacent) {
        firstCell.selected = false;
        this.setData({ gameBoard: board, selectedIndices: [] });
        this.showMessage('只能交换相邻的方块');
        return;
      }
      
      // 取消第一个的选择状态
      firstCell.selected = false;

      // 交换动物
      const temp = board[firstIndex].animal;
      board[firstIndex].animal = board[index].animal;
      board[index].animal = temp;

      this.setData({
        gameBoard: board,
        selectedIndices: [],
        isAnimating: true,
        lastExchangeIndices: [firstIndex, index],  // 记录交换的索引
      });

      // 等待交换动画完成后，检查消除
      setTimeout(() => {
        this.checkAndEliminate(true);  // 标记为用户操作
      }, 300);
    }
  },

  checkAndEliminate(isUserAction = false) {
    const board = this.data.gameBoard;
    const cols = this.data.cols;
    let eliminatedIndices = [];

    // 检查所有可以消除的动物
    for (let i = 0; i < board.length; i++) {
      if (!board[i].animal) continue;

      const row = Math.floor(i / cols);
      const col = i % cols;
      const animal = board[i].animal;

      // 检查横向
      let horizontalCount = 1;
      let horizontalIndices = [i];

      // 向右检查
      for (let c = col + 1; c < cols; c++) {
        const idx = row * cols + c;
        if (board[idx].animal === animal) {
          horizontalCount++;
          horizontalIndices.push(idx);
        } else {
          break;
        }
      }

      // 向左检查
      for (let c = col - 1; c >= 0; c--) {
        const idx = row * cols + c;
        if (board[idx].animal === animal) {
          horizontalCount++;
          horizontalIndices.unshift(idx);
        } else {
          break;
        }
      }

      // 检查纵向
      let verticalCount = 1;
      let verticalIndices = [i];

      // 向下检查
      for (let r = row + 1; r < this.data.rows; r++) {
        const idx = r * cols + col;
        if (board[idx].animal === animal) {
          verticalCount++;
          verticalIndices.push(idx);
        } else {
          break;
        }
      }

      // 向上检查
      for (let r = row - 1; r >= 0; r--) {
        const idx = r * cols + col;
        if (board[idx].animal === animal) {
          verticalCount++;
          verticalIndices.unshift(idx);
        } else {
          break;
        }
      }

      // 记录可消除的
      if (horizontalCount >= 3) {
        horizontalIndices.forEach(idx => {
          if (!eliminatedIndices.includes(idx)) {
            eliminatedIndices.push(idx);
          }
        });
      }

      if (verticalCount >= 3) {
        verticalIndices.forEach(idx => {
          if (!eliminatedIndices.includes(idx)) {
            eliminatedIndices.push(idx);
          }
        });
      }
    }

    // 如果有可消除的，执行消除
    if (eliminatedIndices.length > 0) {
      eliminatedIndices.forEach(idx => {
        board[idx].eliminating = true;
      });

      this.setData({ gameBoard: board });

      setTimeout(() => {
        eliminatedIndices.forEach(idx => {
          board[idx].animal = null;
          board[idx].eliminating = false;
        });

        // 计算分数 - 按照消除数量：3个=1分，4个或以上=2分
        let points = 0;
        if (eliminatedIndices.length === 3) {
          points = 1;
        } else if (eliminatedIndices.length >= 4) {
          points = 2;
        }
        const newScore = this.data.score + points;

        this.setData({
          gameBoard: board,
          score: newScore,
        });

        // 消除后重力效应 - 动物下落
        setTimeout(() => {
          this.applyGravity();
          
          // 再次检查是否有自动消除的动物（可能形成新的连续）
          this.checkAndEliminate(false);
          
          // 检查是否达到目标
          if (newScore >= this.data.targetScore) {
            this.setData({ gameActive: false });
            this.endGame(true);
          } else {
            this.setData({ isAnimating: false });
          }
        }, 300);
      }, 600);
    } else {
      // 只在用户交换时才提示无法消除，并将位置换回
      if (isUserAction) {
        const board = this.data.gameBoard;
        const exchangeIndices = this.data.lastExchangeIndices;
        
        // 如果有记录的交换索引，就换回去
        if (exchangeIndices && exchangeIndices.length === 2) {
          const [idx1, idx2] = exchangeIndices;
          const temp = board[idx1].animal;
          board[idx1].animal = board[idx2].animal;
          board[idx2].animal = temp;
          
          this.setData({ gameBoard: board });
        }
        
        this.showMessage('无法消除，已还原位置');
      }
      this.setData({ isAnimating: false, lastExchangeIndices: [] });
    }
  },

  applyGravity() {
    const board = this.data.gameBoard;
    const cols = this.data.cols;
    const rows = this.data.rows;

    // 按列处理重力
    for (let col = 0; col < cols; col++) {
      let writePos = rows - 1;
      
      // 从下往上扫描
      for (let row = rows - 1; row >= 0; row--) {
        const idx = row * cols + col;
        if (board[idx].animal !== null) {
          if (writePos !== row) {
            const targetIdx = writePos * cols + col;
            board[targetIdx].animal = board[idx].animal;
            board[targetIdx].falling = true; // 标记为掉落
            board[targetIdx].fallDistance = writePos - row; // 记录掉落距离
            board[idx].animal = null;
          }
          writePos--;
        }
      }

      // 补充空位 - 随机生成新动物
      for (let row = 0; row < rows; row++) {
        const idx = row * cols + col;
        if (board[idx].animal === null) {
          let animal;
          let validAnimal = false;
          
          // 确保不会与相邻的方块形成3个连续
          while (!validAnimal) {
            animal = this.data.animals[Math.floor(Math.random() * this.data.animals.length)];
            
            // 检查左边
            if (col >= 2) {
              const leftIdx = idx - 2;
              if (board[leftIdx] && board[leftIdx].animal === animal && 
                  board[idx - 1] && board[idx - 1].animal === animal) {
                continue;
              }
            }
            
            // 检查上边
            if (row >= 2) {
              const topIdx = idx - cols * 2;
              if (board[topIdx] && board[topIdx].animal === animal && 
                  board[idx - cols] && board[idx - cols].animal === animal) {
                continue;
              }
            }
            
            validAnimal = true;
          }
          
          board[idx].animal = animal;
          board[idx].falling = true; // 新生成的也标记为掉落
          board[idx].fallDistance = rows - row; // 从顶部掉下来
        }
      }
    }

    this.setData({ gameBoard: board });

    // 掉落动画完成后移除falling标记，并检查是否有可能的移动
    setTimeout(() => {
      board.forEach(cell => {
        cell.falling = false;
        cell.fallDistance = 0;
      });
      
      // 检查是否还有可能的移动
      if (!this.checkForPossibleMoves(board, this.data.cols, this.data.rows)) {
        // 如果没有可能的移动，重新生成这些格子
        this.regenerateDeadlock(board);
      }
      
      this.setData({ gameBoard: board });
    }, 500);
  },

  regenerateDeadlock(board) {
    // 如果棋盘处于死局，重新生成所有方块直到可行
    let attempts = 0;
    const maxAttempts = 50;
    
    while (!this.checkForPossibleMoves(board, this.data.cols, this.data.rows) && attempts < maxAttempts) {
      // 清空整个棋盘
      for (let i = 0; i < board.length; i++) {
        board[i].animal = null;
      }
      
      // 重新生成所有方块
      const cols = this.data.cols;
      const rows = this.data.rows;
      
      for (let i = 0; i < board.length; i++) {
        let animal;
        let validAnimal = false;
        
        while (!validAnimal) {
          animal = this.data.animals[Math.floor(Math.random() * this.data.animals.length)];
          
          const row = Math.floor(i / cols);
          const col = i % cols;
          
          // 检查左边
          if (col >= 2) {
            const leftIdx = i - 2;
            if (board[leftIdx].animal === animal && board[i - 1].animal === animal) {
              continue;
            }
          }
          
          // 检查上边
          if (row >= 2) {
            const topIdx = i - cols * 2;
            if (board[topIdx].animal === animal && board[i - cols].animal === animal) {
              continue;
            }
          }
          
          validAnimal = true;
        }
        
        board[i].animal = animal;
      }
      
      attempts++;
    }
  },

  resetGame() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }
    this.initializeGame(this.data.currentLevel);
  },

  goBack() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }
    my.navigateBack();
  },

  endGame(isWin) {
    this.setData({ gameActive: false });
    
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }

    // 更新游戏数据
    my.getStorage({
      key: 'gameData',
      success: (res) => {
        const gameData = res.data || { highScore: 0, completedLevels: 0 };
        
        if (isWin) {
          gameData.completedLevels = Math.max(
            gameData.completedLevels,
            this.data.currentLevel
          );
        }
        
        gameData.highScore = Math.max(gameData.highScore, this.data.score);
        
        my.setStorage({
          key: 'gameData',
          data: gameData,
        });
      },
    });

    const title = isWin ? '恭喜！' : '游戏结束';
    const content = isWin 
      ? `你通关了第 ${this.data.currentLevel} 关！\n得分：${this.data.score}/${this.data.targetScore}`
      : `很遗憾！\n你的得分：${this.data.score}/${this.data.targetScore}`;

    my.showModal({
      title: title,
      content: content,
      confirmText: isWin ? '下一关' : '重试',
      cancelText: '返回',
      success: (result) => {
        if (result.confirm) {
          if (isWin && this.data.currentLevel < 2) {
            my.navigateTo({
              url: `/pages/game/game?level=${this.data.currentLevel + 1}`,
            });
          } else if (!isWin) {
            this.resetGame();
          } else {
            my.navigateBack();
          }
        } else {
          my.navigateBack();
        }
      },
    });
  },

  showMessage(message) {
    my.showToast({
      content: message,
      duration: 1,
      type: 'none',
    });
  },
});
