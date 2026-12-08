const assert = require('assert')
const game = require('../utils/game')

function fillMove(board, move, player = game.PLAYERS.red) {
  const result = game.dropPiece(board, move.x, move.y, player)
  assert.equal(result.ok, true)
  return result
}

function testVerticalWin() {
  let board = game.createBoard()
  let lastMove = null

  for (let i = 0; i < 4; i += 1) {
    const result = fillMove(board, { x: 0, y: 0 })
    board = result.board
    lastMove = result.move
  }

  const winner = game.checkWin(board, lastMove)
  assert.equal(winner.player, game.PLAYERS.red)
  assert.equal(winner.line.length, 4)
}

function testHorizontalWin() {
  let board = game.createBoard()
  let lastMove = null

  for (let x = 0; x < 4; x += 1) {
    const result = fillMove(board, { x, y: 2 })
    board = result.board
    lastMove = result.move
  }

  const winner = game.checkWin(board, lastMove)
  assert.equal(winner.player, game.PLAYERS.red)
}

function testSpaceDiagonalWin() {
  let board = game.createBoard()
  let lastMove = null

  for (let i = 0; i < 4; i += 1) {
    for (let support = 0; support < i; support += 1) {
      board = fillMove(board, { x: i, y: i }, game.PLAYERS.blue).board
    }

    const result = fillMove(board, { x: i, y: i }, game.PLAYERS.red)
    board = result.board
    lastMove = result.move
  }

  const winner = game.checkWin(board, lastMove)
  assert.equal(winner.player, game.PLAYERS.red)
}

function testFullColumn() {
  let board = game.createBoard()

  for (let i = 0; i < 4; i += 1) {
    board = fillMove(board, { x: 1, y: 1 }).board
  }

  const result = game.dropPiece(board, 1, 1, game.PLAYERS.blue)
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'FULL_COLUMN')
}

testVerticalWin()
testHorizontalWin()
testSpaceDiagonalWin()
testFullColumn()

console.log('All game tests passed')
