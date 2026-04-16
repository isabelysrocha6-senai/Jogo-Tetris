import GameManager from "./game-manager.js";

export default class Arena {
    constructor() {
        this._columns = GameManager.config.columns;
        this._lines = GameManager.config.lines;
        this._width = this._columns * GameManager.config.squareSize;
        this._height = this._lines * GameManager.config.squareSize;
        this.position = {
            top: (GameManager.config.height - this._height) / 2,
            left: (GameManager.config.width - this._width) / 2
        };
        this._squares = [...Array(this._lines)].map(() => [...Array(this._columns)]);

        this.currentPiece = GameManager.tetrominoFactory.getTetromino();
        this._setCurrentPieceInitialPosition();
        this._currentPieceFallInterval = setInterval(this._currentPieceFall, GameManager.config.initialPieceFallInMilliseconds);
    }

    _setCurrentPieceInitialPosition() {
        this.currentPiece.position = {
            x: (this._columns - 4) / 2,
            y: 0
        };
    }

    levelUp(newLevel) {
        clearInterval(this._currentPieceFallInterval);
        this._currentPieceFallInterval = setInterval(this._currentPieceFall, 
        GameManager.config.initialPieceFallInMilliseconds * Math.pow(GameManager.config.pieceFallIntervalDecay, newLevel - 1));
    }

    _currentPieceFall() {
        if (!GameManager.inPause && !GameManager.arena.currentPiece.tryMoveDown()) {
            GameManager.arena.currentPiece.mergeToArena();
            const removedLines = GameManager.arena.removeCompletedLines();
            GameManager.score.addCompletedLines(removedLines);
            
            GameManager.arena.currentPiece =  GameManager.nextPieceQueue.pop();
            GameManager.arena._setCurrentPieceInitialPosition();
        }
    }

    isOutsideBoundaries(i, j, piece) {
        return (piece.position.y + j) >= this._lines
            || (piece.position.x + i) >= this._columns
            || (piece.position.x + i) < 0;
    }

    conflicts(i, j, piece) {
        return this._squares[piece.position.y + j][piece.position.x + i];
    }

    setSquare(i, j, square) {
        this._squares[i][j] = square;
    }

    draw() {
        this._drawBorder();
        this._drawSquares();
        this._drawGrid();
        this.currentPiece.draw();
    }

    _drawBorder() {
        GameManager.context.strokeStyle = "#fff";
        GameManager.context.strokeRect(
            this.position.left,
            this.position.top,
            this._width,
            this._height
        );
    }

    _drawSquares() {
        for (let i = 0; i < this._lines; i++) {
            for (let j = 0; j < this._columns; j++) {
                if (this._squares[i][j]) {
                    this._squares[i][j].draw(
                        this.position.left + j * GameManager.config.squareSize,
                        this.position.top + i * GameManager.config.squareSize);
                }
            }
        }
    }

    _drawGrid() {
        GameManager.context.strokeStyle = "#dedede";
        GameManager.context.beginPath();
        for (let i = 1; i < this._lines; i++) {
            GameManager.context.moveTo(this.position.left, this.position.top + GameManager.config.squareSize * i);
            GameManager.context.lineTo(this.position.left + this._width, this.position.top + GameManager.config.squareSize * i);
        }
        for (let i = 1; i < this._columns; i++) {
            GameManager.context.moveTo(this.position.left + GameManager.config.squareSize * i, this.position.top);
            GameManager.context.lineTo(this.position.left + GameManager.config.squareSize * i, this.position.top + this._height);
        }
        GameManager.context.stroke();
    }

    removeCompletedLines() {
        let completedLines = [];

        for (let i = 0; i < this._lines; i++) {
            let completed = true;
            for (let j = 1; j < this._columns; j++) {
                if (!this._squares[i][j]) {
                    completed = false;
                    break;
                }
            }

            if(completed){
                completedLines.push(i);
            }
        }

        if(completedLines.length == 0) {
            return 0;
        }

        for (let i = completedLines.length - 1; i >= 0; i--) {
            this._squares.splice(completedLines[i], 1);
        }

        for (let i = 0; i < completedLines.length; i++){
            this._squares.unshift([...Array(this._columns)]);
        }

        return completedLines.length;
    }
}