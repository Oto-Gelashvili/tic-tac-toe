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
      handleDOM.renderBoard();
    },
  };
})();

//used factory functions here
const Players = {
  player1: null,
  player2: null,
};
function createPlayer(name, mark) {
  return { name: name, mark: mark, score: 0 };
}

const gameFlow = (function () {
  let turn = 0;
  let startingPlayer = 0;
  let tieCount = 0;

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
  function getCurrentPlayer() {
    const keys = Object.keys(Players);
    return Players[keys[(turn + startingPlayer) % keys.length]];
  }

  //use IIFE to make stuff private and only expose then when needed
  function makeMove(index) {
    const currentPlayer = getCurrentPlayer();
    const { mark } = currentPlayer;

    Gameboard.updateCell(index, mark);
    handleDOM.renderBoard();

    if (turn >= 4 && checkWin(index, mark)) {
      currentPlayer.score++;
      resetGame();
      return;
    }

    if (checkTie()) {
      tieCount++;
      resetGame();
      return;
    }
    turn++;
    handleDOM.updateTurnDisplay();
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
    Gameboard.reset();
    turn = 0;
    startingPlayer = 1 - startingPlayer;
    handleDOM.displayResults();
  }
  function resetScores() {
    Object.values(Players).forEach((player) => {
      player.score = 0;
    });
    tieCount = 0;
    handleDOM.displayResults();
  }
  function getTieCount() {
    return tieCount;
  }

  return { makeMove, resetGame, getCurrentPlayer, resetScores, getTieCount };
})();

const handleDOM = (function () {
  const gridCont = document.querySelector('.gridCont');
  return {
    renderBoard: function () {
      gridCont.innerHTML = Gameboard.getBoard()
        .map(
          (cell) => `
        <div class="cell ${cell === 'X' ? 'xMark' : ''}">
         ${cell}
        </div>

        `
        )
        .join('');
    },
    handleMarking: function () {
      gridCont.addEventListener('click', (e) => {
        const cell = e.target.closest('.cell');
        if (!cell) return;
        const index = [...gridCont.children].indexOf(cell);
        if (Gameboard.getBoard()[index] !== '') return;
        gameFlow.makeMove(index);
      });
    },
    updateTurnDisplay: function () {
      const currentPlayer = gameFlow.getCurrentPlayer();
      document.querySelector(
        '.turnTracker span'
      ).textContent = `${currentPlayer.mark}`;
    },
    displayResults: function () {
      const resultsCont = document.querySelector('.resultsCont');
      const xResults = document.querySelector('.xResults');
      const oResults = document.querySelector('.oResults');
      const tieResults = document.querySelector('.tieResults');
      // xResults.innerHTML = `${Players.player1.name + Players.player1.score}`;
      resultsCont.style.display = 'grid';
      xResults.innerHTML = `<p class='resultsHeading'>${Players.player1.name}</p><p class='resultsScore'>${Players.player1.score}</p>`;
      oResults.innerHTML = `<p class='resultsHeading'>${Players.player2.name}</p><p class='resultsScore'>${Players.player2.score}</p>`;
      tieResults.innerHTML = `<p class='resultsHeading'>Ties</p><p class='resultsScore'>${gameFlow.getTieCount()}</p>`;
    },
  };
})();

const formController = (function () {
  const form = document.querySelector('form');
  const nameOneInput = document.querySelector('#nameOne');
  const nameTwoInput = document.querySelector('#nameTwo');
  const legend = document.querySelector('legend');

  function init() {
    form.addEventListener('submit', handleSubmit);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const nameOne = nameOneInput.value.trim();
    const nameTwo = nameTwoInput.value.trim();

    if (!nameOne || !nameTwo) {
      legend.style.color = 'red';
      return;
    }

    // Initialize players
    Players.player1 = createPlayer(nameOne, 'X');
    Players.player2 = createPlayer(nameTwo, 'O');

    // initial render of board and event listener attachment
    handleDOM.renderBoard();
    handleDOM.handleMarking();
    handleDOM.displayResults();

    // hide form
    form.style.display = 'none';

    // show buttons
    document.querySelector('.turnTracker').style.display = 'block';
    document.querySelector('.reset').style.display = 'block';
    document.querySelector('.gameHeading').style.width = '100%';
    document.querySelector('.gameHeading').style.gridTemplateColumns =
      '1fr 1fr 1fr';
  }

  return { init };
})();
// initialize form logic
formController.init();

// reset button functionality
const resetBtn = document.querySelector('.reset');

resetBtn.addEventListener('click', () => {
  gameFlow.resetGame();
  gameFlow.resetScores();

  handleDOM.renderBoard();
});
