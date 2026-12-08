const SIZE = 4
const PLAYERS = {
  red: 'red',
  blue: 'blue'
}

function createBoard() {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => null)
    )
  )
}

function cloneBoard(board) {
  return board.map((plane) => plane.map((row) => row.slice()))
}

function getCell(board, x, y, z) {
  if (!isInside(x, y, z)) {
    return null
  }
  return board[z][y][x]
}

function setCell(board, x, y, z, player) {
  board[z][y][x] = player
}

function isInside(x, y, z) {
  return x >= 0 && x < SIZE && y >= 0 && y < SIZE && z >= 0 && z < SIZE
}

function getDropLevel(board, x, y) {
  for (let z = 0; z < SIZE; z += 1) {
    if (!getCell(board, x, y, z)) {
      return z
    }
  }
  return -1
}

function dropPiece(board, x, y, player) {
  const z = getDropLevel(board, x, y)
  if (z < 0) {
    return {
      ok: false,
      reason: 'FULL_COLUMN',
      board
    }
  }

  const nextBoard = cloneBoard(board)
  setCell(nextBoard, x, y, z, player)

  return {
    ok: true,
    board: nextBoard,
    move: { x, y, z, player }
  }
}

// No-gravity placement: directly place on any cell in any layer
function placeAt(board, x, y, z, player) {
  if (getCell(board, x, y, z) !== null) {
    return { ok: false }
  }
  const nextBoard = cloneBoard(board)
  setCell(nextBoard, x, y, z, player)
  return { ok: true, board: nextBoard, move: { x, y, z, player } }
}

function getDirections() {
  const directions = []

  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (dx === 0 && dy === 0 && dz === 0) {
          continue
        }

        // Keep one direction from each opposite pair.
        if (dx < 0 || (dx === 0 && dy < 0) || (dx === 0 && dy === 0 && dz < 0)) {
          continue
        }

        directions.push({ dx, dy, dz })
      }
    }
  }

  return directions
}

function checkWin(board, move) {
  if (!move) {
    return null
  }

  const { x, y, z, player } = move

  for (const direction of getDirections()) {
    const line = collectLine(board, x, y, z, player, direction)
    if (line.length >= SIZE) {
      return {
        player,
        line
      }
    }
  }

  return null
}

function collectLine(board, x, y, z, player, direction) {
  const backward = collectCells(board, x, y, z, player, {
    dx: -direction.dx,
    dy: -direction.dy,
    dz: -direction.dz
  }).reverse()

  const forward = collectCells(board, x, y, z, player, direction)

  return backward.concat([{ x, y, z }], forward)
}

function collectCells(board, x, y, z, player, direction) {
  const cells = []
  let nx = x + direction.dx
  let ny = y + direction.dy
  let nz = z + direction.dz

  while (isInside(nx, ny, nz) && getCell(board, nx, ny, nz) === player) {
    cells.push({ x: nx, y: ny, z: nz })
    nx += direction.dx
    ny += direction.dy
    nz += direction.dz
  }

  return cells
}

function isBoardFull(board) {
  for (let z = 0; z < SIZE; z += 1) {
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        if (!getCell(board, x, y, z)) {
          return false
        }
      }
    }
  }

  return true
}

function getNextPlayer(player) {
  return player === PLAYERS.red ? PLAYERS.blue : PLAYERS.red
}

module.exports = {
  SIZE,
  PLAYERS,
  createBoard,
  cloneBoard,
  getCell,
  setCell,
  placeAt,
  dropPiece,
  checkWin,
  getDropLevel,
  getNextPlayer,
  isBoardFull
}
