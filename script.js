document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const coinTossContainer = document.getElementById('coin-toss-container');
    const headsBtn = document.getElementById('heads-btn');
    const tailsBtn = document.getElementById('tails-btn');
    const tossResult = document.getElementById('toss-result');

    const gameContainer = document.getElementById('game-container');
    const statusDisplay = document.getElementById('status');
    const boardCells = document.querySelectorAll('.cell');
    const restartBtn = document.getElementById('restart-btn');

    // Game State
    const playerSymbol = 'X';
    const botSymbol = 'O';
    let board = Array(9).fill('');
    let currentPlayer;
    let gameActive = false;

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
        [0, 4, 8], [2, 4, 6]             // diagonals
    ];

    // --- Coin Toss Logic ---
    function handleCoinToss(playerChoice) {
        headsBtn.disabled = true;
        tailsBtn.disabled = true;

        const coinFlip = Math.random() < 0.5 ? 'heads' : 'tails';
        const playerWonToss = playerChoice === coinFlip;

        tossResult.textContent = `The coin landed on ${coinFlip}.`;

        setTimeout(() => {
            if (playerWonToss) {
                tossResult.textContent += ' You win the toss! You start.';
                currentPlayer = playerSymbol;
            } else {
                tossResult.textContent += ' Bot wins the toss! Bot starts.';
                currentPlayer = botSymbol;
            }
            setTimeout(startGame, 2000);
        }, 1000);
    }

    // --- Game Initialization ---
    function startGame() {
        coinTossContainer.classList.add('hidden');
        gameContainer.classList.remove('hidden');
        gameActive = true;
        updateStatus();

        if (currentPlayer === botSymbol) {
            setTimeout(botMove, 500);
        }
    }

    // --- Game Logic ---
    function handleCellClick(e) {
        const clickedCell = e.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (board[clickedCellIndex] !== '' || !gameActive || currentPlayer !== playerSymbol) {
            return;
        }

        makeMove(clickedCell, clickedCellIndex, playerSymbol);

        if (gameActive) {
            currentPlayer = botSymbol;
            updateStatus();
            setTimeout(botMove, 800); // Add a slight delay for bot's move
        }
    }

    function makeMove(cell, index, symbol) {
        board[index] = symbol;
        cell.textContent = symbol;
        cell.classList.add(symbol.toLowerCase());
        checkResult();
    }

    function botMove() {
        if (!gameActive) return;

        let move = findBestMove();
        
        if (move !== -1) {
            const cell = document.querySelector(`.cell[data-index='${move}']`);
            makeMove(cell, move, botSymbol);
            
            if (gameActive) {
                currentPlayer = playerSymbol;
                updateStatus();
            }
        }
    }

    function findBestMove() {
        // 1. Check if bot can win in the next move
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = botSymbol;
                if (isWinner(botSymbol)) {
                    board[i] = ''; // backtrack
                    return i;
                }
                board[i] = ''; // backtrack
            }
        }

        // 2. Check if player is about to win and block them
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = playerSymbol;
                if (isWinner(playerSymbol)) {
                    board[i] = ''; // backtrack
                    return i;
                }
                board[i] = ''; // backtrack
            }
        }

        // 3. Try to take the center square if it's free
        if (board[4] === '') return 4;

        // 4. Try to take a random corner
        const corners = [0, 2, 6, 8].filter(i => board[i] === '');
        if (corners.length > 0) {
            return corners[Math.floor(Math.random() * corners.length)];
        }

        // 5. Take any remaining empty cell
        const emptyCells = board.map((val, idx) => val === '' ? idx : -1).filter(val => val !== -1);
        if (emptyCells.length > 0) {
            return emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
        
        return -1; // Should not be reached in a normal game
    }

    function isWinner(player) {
        return winningConditions.some(condition => {
            return condition.every(index => board[index] === player);
        });
    }

    function checkResult() {
        if (isWinner(currentPlayer)) {
            statusDisplay.textContent = `${currentPlayer === playerSymbol ? 'You have' : 'The Bot has'} won!`;
            gameActive = false;
            return;
        }

        if (!board.includes('')) {
            statusDisplay.textContent = 'Game ended in a draw!';
            gameActive = false;
            return;
        }
    }

    function updateStatus() {
        if (gameActive) {
            statusDisplay.textContent = `It's ${currentPlayer === playerSymbol ? 'your' : "the bot's"} turn`;
        }
    }

    function restartGame() {
        board.fill('');
        gameActive = false;
        currentPlayer = undefined;

        boardCells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o');
        });

        statusDisplay.textContent = '';
        tossResult.textContent = '';
        headsBtn.disabled = false;
        tailsBtn.disabled = false;

        gameContainer.classList.add('hidden');
        coinTossContainer.classList.remove('hidden');
    }

    // Event Listeners
    headsBtn.addEventListener('click', () => handleCoinToss('heads'));
    tailsBtn.addEventListener('click', () => handleCoinToss('tails'));
    boardCells.forEach(cell => cell.addEventListener('click', handleCellClick));
    restartBtn.addEventListener('click', restartGame);
});