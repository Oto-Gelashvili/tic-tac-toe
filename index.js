//used closure here and IIFE
const Gameboard = (function () {
  const board = Array(9).fill('');

  return {
    updateCell: function (index, mark) {
      board[index] = mark;
    },
    getBoard: function () {
      return [...board];
    },
    reset: function () {
      for (let i = 0; i < board.length; i++) board[i] = '';
    },
  };
})();

//used factory functions here
const Players = {
  player1: createPlayer('Player 1', 'X'),
  player2: createPlayer('Player 2', 'O'),
};
function createPlayer(name, mark) {
  return { name: name, mark: mark };
}

const gameFlow = (function () {
  let turn = 0;

  const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  //use IIFE to make stuff private and only expose then when needed
  function makeMove(index) {
    const playerKey = Object.keys(Players)[turn % Object.keys(Players).length];
    const { mark, name } = Players[playerKey];

    Gameboard.updateCell(index, mark);

    if (turn >= 4 && checkWin(index, mark)) {
      console.log(`${name} wins!`);
      resetGame();
      return;
    }

    if (checkTie()) {
      console.log("It's a tie!");
      resetGame();
      return;
    }

    turn++;
  }

  function checkWin(lastMoveIndex, mark) {
    const board = Gameboard.getBoard();
    const affectedLines = winningLines.filter((line) =>
      line.includes(lastMoveIndex)
    );
    return affectedLines.some((line) =>
      line.every((cellIndex) => board[cellIndex] === mark)
    );
  }

  function checkTie() {
    const board = Gameboard.getBoard();
    return !board.includes('');
  }

  function resetGame() {
    turn = 0;
    Gameboard.reset();
  }

  return { makeMove };
})();

gameFlow.makeMove(0);
gameFlow.makeMove(4);
gameFlow.makeMove(2);
gameFlow.makeMove(8);
gameFlow.makeMove(7);
gameFlow.makeMove(6);
gameFlow.makeMove(3);
gameFlow.makeMove(1);
gameFlow.makeMove(5);
console.log(Gameboard.getBoard());
