/* ══════════════════════════════════════════
   Constants & DOM refs
══════════════════════════════════════════ */
const SIZE = 4
const RED  = 'red'
const BLUE = 'blue'

const $ = id => document.getElementById(id)

const boardWrap       = $('boardWrap')
const bigBoard        = $('bigBoard')
const boardTitle      = $('boardTitle')
const topBar          = $('topBar')
const leftRail        = $('leftRail')
const actionRowBottom = $('actionRowBottom')
const sidebar         = $('sidebar')
const sidebarGrip     = $('sidebarGrip')
const sidebarLabels   = $('sidebarLabels')
const sidebarThumbs   = $('sidebarThumbs')

const playerPillTop   = $('playerPillTop')
const playerPillRail  = $('playerPillRail')
const pillGlyphTop    = $('pillGlyphTop')
const pillGlyphRail   = $('pillGlyphRail')
const pillLabelTop    = $('pillLabelTop')
const pillLabelRail   = $('pillLabelRail')

const timerTop        = $('timerTop')
const timerRail       = $('timerRail')
const timerBarTop     = $('timerBarTop')
const timerBarRail    = $('timerBarRail')
const timerNumTop     = $('timerNumTop')
const timerNumRail    = $('timerNumRail')

const undoBtn         = $('undoBtn')
const hintBtn         = $('hintBtn')
const view3dBtn       = $('view3dBtn')
const restartBtn      = $('restartBtn')
const undoBtnRail     = $('undoBtnRail')
const hintBtnRail     = $('hintBtnRail')
const view3dBtnRail   = $('view3dBtnRail')
const restartBtnRail  = $('restartBtnRail')

const view3dOverlay   = $('view3dOverlay')
const view3dBoard     = $('view3dBoard')
const view3dCloseBtn  = $('view3dCloseBtn')

const skinOverlay     = $('skinOverlay')
const skinStartBtn    = $('skinStartBtn')

const winOverlay      = $('winOverlay')
const winEyebrow      = $('winEyebrow')
const winTitle        = $('winTitle')
const winBoard3d      = $('winBoard3d')
const winHintEl       = $('winHint')
const winRestartBtn   = $('winRestartBtn')

/* ══════════════════════════════════════════
   Emoji skin system
══════════════════════════════════════════ */

// Individual emoji → win phrase
const EMOJI_WIN = {
  '💩':'臭味相投',   '🌹':'花香满园',   '🔥':'烈火焚天',
  '💧':'水漫金山',   '🐱':'猫皇驾临',   '🐶':'狗哥称霸',
  '☀️':'艳阳高照',  '🌙':'月光如水',   '🍕':'西方称霸',
  '🍣':'东方不败',   '👾':'外星入侵',   '🤖':'机器觉醒',
  '💎':'钻石永恒',   '👑':'王者归来',   '🚀':'火箭升空',
  '💀':'死神降临',   '🦁':'狮王称霸',   '🐉':'神龙降世',
  '⚡':'雷霆万钧',   '🌈':'彩虹当空',   '🎯':'一击即中',
  '🍀':'四叶草显灵', '🦄':'独角兽现身', '🐼':'国宝出击',
  '🐺':'孤狼制胜',   '🦊':'狐狸智胜',   '🎮':'游戏结束',
  '🌊':'浪涛汹涌',   '❄️':'冰封万里',  '💪':'无坚不摧',
}

// Pair-specific win phrase (winner|loser)
const PAIR_WIN = {
  '🔥|💧':'以火制水，烈焰终胜',   '💧|🔥':'以柔克刚，水灭烈火',
  '🐱|🐶':'猫皇驾临，狗哥臣服',   '🐶|🐱':'狗哥称霸，猫皇俯首',
  '☀️|🌙':'艳阳驱散月色',        '🌙|☀️':'月华掩日，夜主天明',
  '🍕|🍣':'西方称霸，东方折服',   '🍣|🍕':'东方不败，西方退场',
  '👾|🤖':'外星入侵，机器臣服',   '🤖|👾':'机器觉醒，外星撤退',
  '💩|🌹':'臭味盖过花香',         '🌹|💩':'花香驱散臭气',
  '🦁|🐶':'百兽之王，犬不能敌',   '🐉|🦄':'真龙破独角之梦',
  '⚡|💧':'电流入水，万物皆导',   '❄️|🔥':'寒冰镇灭烈焰',
}

// Pair-specific draw phrase
const PAIR_DRAW = {
  '🔥|💧':'水火相激，旗鼓相当',  '🐱|🐶':'世仇暂息，握爪言和',
  '☀️|🌙':'昼夜轮回，阴阳平衡', '🍕|🍣':'东西合并，美食无界',
  '👾|🤖':'硅基生命，握手言和',
}

// Quick-select emoji palette
const QUICK_EMOJI = [
  '💩','🌹','🔥','💧','🐱','🐶','☀️','🌙',
  '🍕','🍣','👾','🤖','💎','👑','🚀','💀',
  '🦁','🐉','⚡','🌈','🎯','🍀','🦄','🐼',
]

let p1Emoji    = '○'
let p2Emoji    = '✕'
let activeSlot = 1   // which player slot is being edited (1 or 2)

function getWinMsg(winnerPlayer) {
  const we = winnerPlayer === RED ? p1Emoji : p2Emoji
  const le = winnerPlayer === RED ? p2Emoji : p1Emoji
  return PAIR_WIN[`${we}|${le}`] || EMOJI_WIN[we] || (we + ' 获胜！')
}

function getDrawMsg() {
  return PAIR_DRAW[`${p1Emoji}|${p2Emoji}`]
      || PAIR_DRAW[`${p2Emoji}|${p1Emoji}`]
      || '势均力敌'
}

function isClassicGlyph(e) { return e === '○' || e === '✕' }
let isAIMode     = false
let isAIThinking = false

/* Precompute every valid 4-in-a-row line in the 4×4×4 grid (76 total) */
const ALL_LINES = (() => {
  const dirs = [
    [1,0,0],[0,1,0],[0,0,1],
    [1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1],
    [1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],
  ]
  const lines = [], inB = v => v >= 0 && v < SIZE
  for (const [dx,dy,dz] of dirs)
    for (let z = 0; z < SIZE; z++)
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const pts = []; let ok = true
          for (let s = 0; s < SIZE; s++) {
            const nx=x+s*dx, ny=y+s*dy, nz=z+s*dz
            if (!inB(nx)||!inB(ny)||!inB(nz)) { ok=false; break }
            pts.push([nx,ny,nz])
          }
          if (ok) lines.push(pts)
        }
  return lines
})()

/* ══════════════════════════════════════════
   Timer config
══════════════════════════════════════════ */
const TURN_SECONDS = 30
const TIMER_C      = 2 * Math.PI * 20   // circumference of r=20 circle

let timerInterval = null
let turnStartedAt = Date.now()

/* ══════════════════════════════════════════
   State
══════════════════════════════════════════ */
let state        = initialState()
let winRotate    = { rx: 56, rz: -40 }
let view3dRotate = { rx: 56, rz: -40 }
let hintCell     = null
let hintTimer    = null

/* ── Emoji picker ── */
function buildEmojiPicker() {
  const grid = $('emojiQuickGrid')
  grid.innerHTML = ''
  QUICK_EMOJI.forEach(e => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'emoji-quick-btn'
    btn.textContent = e
    btn.title = EMOJI_WIN[e] || ''
    btn.addEventListener('click', () => setActiveEmoji(e))
    grid.appendChild(btn)
  })
}

function setActiveEmoji(e) {
  if (!e) return
  if (activeSlot === 1) {
    p1Emoji = e
    $('slotEmojiP1').textContent = e
  } else {
    p2Emoji = e
    $('slotEmojiP2').textContent = e
  }
}

function setActiveSlot(n) {
  activeSlot = n
  $('slotP1').classList.toggle('active', n === 1)
  $('slotP2').classList.toggle('active', n === 2)
}

function openSkinPicker() {
  buildEmojiPicker()
  // reset display to current values
  $('slotEmojiP1').textContent = p1Emoji
  $('slotEmojiP2').textContent = p2Emoji
  setActiveSlot(1)
  skinOverlay.classList.remove('hidden')
}

function closeSkinPicker() {
  skinOverlay.classList.add('hidden')
}

function initialState() {
  return {
    board:       makeBoard(),
    current:     RED,
    winner:      null,
    draw:        false,
    over:        false,
    moves:       0,
    lastMove:    null,
    layer:       0,
    sidebarOpen: true,    // true = sidebar visible, board dimmed
    moveHistory: [],
  }
}

/* ══════════════════════════════════════════
   Board helpers
══════════════════════════════════════════ */
function makeBoard() {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => null)
    )
  )
}
function cloneBoard(b)            { return b.map(z => z.map(y => y.slice())) }
function getCell(b, x, y, z)     {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE || z < 0 || z >= SIZE) return undefined
  return b[z][y][x]
}
function setCell(b, x, y, z, p)  { b[z][y][x] = p }
function isFull(b)                { return b.every(z => z.every(y => y.every(Boolean))) }
function toKey({ x, y, z })      { return `${x},${y},${z}` }

/* ══════════════════════════════════════════
   Win checking
══════════════════════════════════════════ */
function directions() {
  const dirs = []
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++)
      for (let dz = -1; dz <= 1; dz++) {
        if (dx === 0 && dy === 0 && dz === 0) continue
        if (dx < 0 || (dx === 0 && dy < 0) || (dx === 0 && dy === 0 && dz < 0)) continue
        dirs.push({ dx, dy, dz })
      }
  return dirs
}

function walkDir(board, x, y, z, player, dx, dy, dz) {
  const cells = []
  let nx = x + dx, ny = y + dy, nz = z + dz
  while (getCell(board, nx, ny, nz) === player) {
    cells.push({ x: nx, y: ny, z: nz })
    nx += dx; ny += dy; nz += dz
  }
  return cells
}

function checkWin(board, move) {
  if (!move) return null
  const { x, y, z, player } = move
  for (const { dx, dy, dz } of directions()) {
    const fwd  = walkDir(board, x, y, z, player,  dx,  dy,  dz)
    const back = walkDir(board, x, y, z, player, -dx, -dy, -dz).reverse()
    const line = [...back, { x, y, z }, ...fwd]
    if (line.length >= SIZE) return { player, line }
  }
  return null
}

/* ══════════════════════════════════════════
   Sound
══════════════════════════════════════════ */
function playWriteSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const dur = type === 'circle' ? 0.14 : 0.11
    const sr  = ctx.sampleRate
    const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr)
    const d   = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length
      let amp = Math.exp(-t * 4) * (1 - t)
      if (type === 'circle') amp *= 0.75 + 0.25 * Math.sin(t * Math.PI * 3.5)
      else {
        const s1 = Math.exp(-Math.pow((t - 0.22) / 0.14, 2))
        const s2 = Math.exp(-Math.pow((t - 0.72) / 0.14, 2))
        amp *= (s1 + s2) * 1.6
      }
      d[i] = (Math.random() * 2 - 1) * amp * 0.45
    }
    const src = ctx.createBufferSource(); src.buffer = buf
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'
    bp.frequency.value = 3200 + Math.random() * 800; bp.Q.value = 1
    const gain = ctx.createGain(); gain.gain.value = 0.28
    src.connect(bp); bp.connect(gain); gain.connect(ctx.destination)
    src.start(); src.stop(ctx.currentTime + dur + 0.04)
    src.addEventListener('ended', () => ctx.close())
  } catch (_) {}
}

/* ══════════════════════════════════════════
   Timer
══════════════════════════════════════════ */
function startTimer() {
  stopTimer()
  if (state.over) return
  turnStartedAt = Date.now()
  timerInterval = setInterval(() => {
    const elapsed   = (Date.now() - turnStartedAt) / 1000
    const remaining = Math.max(0, TURN_SECONDS - elapsed)
    renderTimer(remaining)
    if (remaining <= 0) {
      state = { ...state, current: state.current === RED ? BLUE : RED }
      turnStartedAt = Date.now()
      renderTimer(TURN_SECONDS)
      renderHeader()
    }
  }, 100)
}

function stopTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
}

function renderTimer(remaining) {
  const danger  = remaining <= 10
  const seconds = Math.max(0, Math.ceil(remaining))
  const pct     = Math.max(0, Math.min(1, remaining / TURN_SECONDS))
  const offset  = String(TIMER_C * (1 - pct))
  const color   = state.current === RED ? '#9b4053' : '#6e78bf'

  ;[
    { bar: timerBarTop,  num: timerNumTop,  el: timerTop  },
    { bar: timerBarRail, num: timerNumRail, el: timerRail },
  ].forEach(({ bar, num, el }) => {
    bar.setAttribute('stroke-dashoffset', offset)
    bar.setAttribute('stroke', color)
    num.textContent = String(seconds)
    num.className   = 'circle-timer-num' + (danger ? ' danger' : '')
    el.classList.toggle('danger', danger)
  })
}

/* ══════════════════════════════════════════
   Drop piece
══════════════════════════════════════════ */
function dropAt(x, y, z) {
  if (state.over || state.sidebarOpen) return
  if (isAIThinking) return
  if (isAIMode && state.current === BLUE) return   // block human from playing AI's side
  if (getCell(state.board, x, y, z) !== null) return
  _executeDrop(x, y, z)
}

function _executeDrop(x, y, z) {
  playWriteSound(state.current === RED ? 'circle' : 'cross')
  clearHint()

  const snapshot = {
    board:    cloneBoard(state.board),
    current:  state.current,
    moves:    state.moves,
    lastMove: state.lastMove,
  }

  const nextBoard = cloneBoard(state.board)
  setCell(nextBoard, x, y, z, state.current)

  const move   = { x, y, z, player: state.current }
  const winner = checkWin(nextBoard, move)
  const draw   = !winner && isFull(nextBoard)
  const over   = Boolean(winner || draw)

  state = {
    ...state,
    board:       nextBoard,
    current:     over ? state.current : (state.current === RED ? BLUE : RED),
    winner,
    draw,
    over,
    moves:       state.moves + 1,
    lastMove:    move,
    moveHistory: [...state.moveHistory, snapshot],
  }

  if (over) stopTimer()
  else      startTimer()

  render()
  if (over) renderWin()

  // Trigger AI move after human drops
  if (isAIMode && !over && state.current === BLUE) scheduleAIMove()
}

/* ══════════════════════════════════════════
   Undo
══════════════════════════════════════════ */
function undo() {
  if (state.moveHistory.length === 0 || state.over) return
  if (isAIThinking) return
  clearHint()

  function undoOnce(s) {
    const prev = s.moveHistory[s.moveHistory.length - 1]
    return { ...s, board: prev.board, current: prev.current, moves: prev.moves,
      lastMove: prev.lastMove, winner: null, draw: false, over: false,
      moveHistory: s.moveHistory.slice(0, -1) }
  }

  state = undoOnce(state)
  // In AI mode, if it's now AI's turn after undo, undo one more so human can play
  if (isAIMode && state.current === BLUE && state.moveHistory.length > 0)
    state = undoOnce(state)

  startTimer()
  render()
}

/* ══════════════════════════════════════════
   Hint
══════════════════════════════════════════ */
function computeHint(board, player) {
  const opp = player === RED ? BLUE : RED

  // 1. Win in one
  for (let z = 0; z < SIZE; z++)
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        if (getCell(board, x, y, z) !== null) continue
        const nb = cloneBoard(board); setCell(nb, x, y, z, player)
        if (checkWin(nb, { x, y, z, player })) return { x, y, z }
      }

  // 2. Block opponent win
  for (let z = 0; z < SIZE; z++)
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        if (getCell(board, x, y, z) !== null) continue
        const nb = cloneBoard(board); setCell(nb, x, y, z, opp)
        if (checkWin(nb, { x, y, z, player: opp })) return { x, y, z }
      }

  // 3. Prefer interior cells
  const preferred = [
    {x:1,y:1,z:1},{x:2,y:1,z:1},{x:1,y:2,z:1},{x:2,y:2,z:1},
    {x:1,y:1,z:2},{x:2,y:1,z:2},{x:1,y:2,z:2},{x:2,y:2,z:2},
  ]
  for (const c of preferred)
    if (getCell(board, c.x, c.y, c.z) === null) return c

  // 4. Any empty
  for (let z = 0; z < SIZE; z++)
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++)
        if (getCell(board, x, y, z) === null) return { x, y, z }

  return null
}

function showHint() {
  if (state.over) return
  if (isAIThinking || (isAIMode && state.current === BLUE)) return
  const hint = computeHint(state.board, state.current)
  if (!hint) return

  // Open sidebar at the hint layer so user sees blinking mini-cell
  state = { ...state, sidebarOpen: true, layer: hint.z }
  hintCell = hint
  render()

  if (hintTimer) clearTimeout(hintTimer)
  hintTimer = setTimeout(() => { clearHint(); render() }, 3000)
}

function clearHint() {
  if (hintTimer) { clearTimeout(hintTimer); hintTimer = null }
  hintCell = null
}

/* ══════════════════════════════════════════
   Restart
══════════════════════════════════════════ */
function restart() {
  stopTimer()
  clearHint()
  state     = initialState()
  winRotate = { rx: 56, rz: -40 }
  render()
  startTimer()
}

/* ══════════════════════════════════════════
   Sidebar toggle
══════════════════════════════════════════ */
function toggleSidebar() {
  const wasOpen = state.sidebarOpen
  state = { ...state, sidebarOpen: !wasOpen }
  if (wasOpen) clearHint()   // closing sidebar also clears hint
  render()
}

/* ══════════════════════════════════════════
   AI — Minimax + Alpha-Beta pruning
══════════════════════════════════════════ */
function evaluateBoard(board, aiPlayer) {
  const human = aiPlayer === RED ? BLUE : RED
  let score = 0
  for (const line of ALL_LINES) {
    let ai = 0, hu = 0
    for (const [x,y,z] of line) {
      const c = getCell(board,x,y,z)
      if (c === aiPlayer) ai++
      else if (c === human) hu++
    }
    if (ai > 0 && hu > 0) continue        // blocked — useless line
    if (ai > 0) score += ai===4?100000 : ai===3?500 : ai===2?10 : 1
    if (hu > 0) score -= hu===4?100000 : hu===3?500 : hu===2?10 : 1
  }
  return score
}

function getOrderedMoves(board) {
  const c = 1.5   // center of 0–3 range
  const ms = []
  for (let z=0;z<SIZE;z++)
    for (let y=0;y<SIZE;y++)
      for (let x=0;x<SIZE;x++)
        if (getCell(board,x,y,z) === null)
          ms.push([x,y,z, Math.abs(x-c)+Math.abs(y-c)+Math.abs(z-c)])
  ms.sort((a,b) => a[3]-b[3])
  return ms.map(([x,y,z]) => [x,y,z])
}

function minimax(board, depth, alpha, beta, isMax, aiPlayer, lastMove) {
  if (lastMove && checkWin(board, lastMove))
    return lastMove.player === aiPlayer ? 100000+depth : -100000-depth
  if (isFull(board)) return 0
  if (depth === 0) return evaluateBoard(board, aiPlayer)

  const human = aiPlayer===RED ? BLUE : RED
  const cur   = isMax ? aiPlayer : human
  const moves = getOrderedMoves(board)

  if (isMax) {
    let best = -Infinity
    for (const [x,y,z] of moves) {
      const nb = cloneBoard(board); setCell(nb,x,y,z,cur)
      best = Math.max(best, minimax(nb,depth-1,alpha,beta,false,aiPlayer,{x,y,z,player:cur}))
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const [x,y,z] of moves) {
      const nb = cloneBoard(board); setCell(nb,x,y,z,cur)
      best = Math.min(best, minimax(nb,depth-1,alpha,beta,true,aiPlayer,{x,y,z,player:cur}))
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}

function getBestMove(board, aiPlayer, depth) {
  const human = aiPlayer===RED ? BLUE : RED
  const moves = getOrderedMoves(board)
  if (!moves.length) return null

  // Immediate win / block — skip deep search
  for (const [x,y,z] of moves) {
    const nb=cloneBoard(board); setCell(nb,x,y,z,aiPlayer)
    if (checkWin(nb,{x,y,z,player:aiPlayer})) return {x,y,z}
  }
  for (const [x,y,z] of moves) {
    const nb=cloneBoard(board); setCell(nb,x,y,z,human)
    if (checkWin(nb,{x,y,z,player:human})) return {x,y,z}
  }

  let bestMove=null, bestScore=-Infinity
  for (const [x,y,z] of moves) {
    const nb=cloneBoard(board); setCell(nb,x,y,z,aiPlayer)
    const s = minimax(nb, depth-1, -Infinity, Infinity, false, aiPlayer, {x,y,z,player:aiPlayer})
    if (s > bestScore) { bestScore=s; bestMove={x,y,z} }
  }
  return bestMove ?? {x:moves[0][0], y:moves[0][1], z:moves[0][2]}
}

function scheduleAIMove() {
  isAIThinking = true
  render()   // show thinking state immediately
  setTimeout(() => {
    if (state.over) { isAIThinking=false; return }
    const move = getBestMove(state.board, BLUE, 3)
    isAIThinking = false
    if (move && !state.over) _executeDrop(move.x, move.y, move.z)
  }, 350)
}

/* ══════════════════════════════════════════
   3D View
══════════════════════════════════════════ */
function showView3D() {
  view3dRotate = { rx: 56, rz: -40 }
  view3dBoard.innerHTML = ''

  const board3d = document.createElement('div')
  board3d.className = 'view3d-space-board'
  board3d.style.transform = `translate(-50%,-18%) rotateX(${view3dRotate.rx}deg) rotateZ(${view3dRotate.rz}deg)`

  for (let z = 0; z < SIZE; z++) {
    const layerEl = document.createElement('div')
    layerEl.className = 'win-layer'
    layerEl.style.transform = `translateZ(${(SIZE - 1 - z) * 42}px)`
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const player = getCell(state.board, x, y, z)
        const slot   = document.createElement('div')
        slot.className = 'win-slot' + (player ? ' ' + player : '')
        if (player) slot.appendChild(tinyPieceEl(player))
        layerEl.appendChild(slot)
      }
    board3d.appendChild(layerEl)
  }

  setupView3DDrag(board3d)
  view3dBoard.appendChild(board3d)
  view3dOverlay.classList.remove('hidden')
}

function closeView3D() {
  view3dOverlay.classList.add('hidden')
}

function setupView3DDrag(el) {
  let drag = null
  el.addEventListener('pointerdown', e => {
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, rx: view3dRotate.rx, rz: view3dRotate.rz }
    el.setPointerCapture(e.pointerId)
    e.preventDefault()
  })
  el.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    view3dRotate.rx = Math.max(20, Math.min(82, drag.rx - (e.clientY - drag.sy) * 0.3))
    view3dRotate.rz = drag.rz + (e.clientX - drag.sx) * 0.4
    el.style.transform =
      `translate(-50%,-18%) rotateX(${view3dRotate.rx.toFixed(1)}deg) rotateZ(${view3dRotate.rz.toFixed(1)}deg)`
    e.preventDefault()
  })
  const end = e => { if (drag?.id === e.pointerId) drag = null }
  el.addEventListener('pointerup',     end)
  el.addEventListener('pointercancel', end)
}

/* ══════════════════════════════════════════
   Event listeners
══════════════════════════════════════════ */
sidebarGrip.addEventListener('click', toggleSidebar)

undoBtn.addEventListener('click',           undo)
undoBtnRail.addEventListener('click',       undo)
hintBtn.addEventListener('click',           showHint)
hintBtnRail.addEventListener('click',      showHint)
view3dBtn.addEventListener('click',         showView3D)
view3dBtnRail.addEventListener('click',     showView3D)
view3dCloseBtn.addEventListener('click',    closeView3D)
view3dOverlay.addEventListener('click', e => { if (e.target === view3dOverlay) closeView3D() })
restartBtn.addEventListener('click',        restart)
restartBtnRail.addEventListener('click',    restart)
winRestartBtn.addEventListener('click',     restart)
$('winSkinBtn').addEventListener('click', () => {
  winOverlay.classList.add('hidden')
  openSkinPicker()
})

// Emoji picker interactions
$('slotP1').addEventListener('click', () => setActiveSlot(1))
$('slotP2').addEventListener('click', () => setActiveSlot(2))

$('emojiConfirmBtn').addEventListener('click', () => {
  const val = $('emojiTextInput').value.trim()
  if (val) { setActiveEmoji(val); $('emojiTextInput').value = '' }
})
$('emojiTextInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('emojiConfirmBtn').click()
})

skinStartBtn.addEventListener('click', () => {
  closeSkinPicker()
  isAIThinking = false
  stopTimer(); clearHint()
  state = initialState(); winRotate = { rx: 56, rz: -40 }
  render(); startTimer()
  // If AI goes first (shouldn't happen — AI is always BLUE/second), handle it
})
$('modePvP').addEventListener('click', () => {
  isAIMode = false
  $('modePvP').classList.add('active')
  $('modePvAI').classList.remove('active')
})
$('modePvAI').addEventListener('click', () => {
  isAIMode = true
  $('modePvAI').classList.add('active')
  $('modePvP').classList.remove('active')
})

/* ══════════════════════════════════════════
   Render — main
══════════════════════════════════════════ */
function render() {
  renderHeader()
  renderBigBoard()
  renderSidebar()
  renderActions()
  winOverlay.classList.toggle('hidden', !state.over)
}

/* ── Header ── */
function renderHeader() {
  const { current, winner, draw, over, sidebarOpen } = state

  let pillClass = current
  let text, glyph
  if (over && winner) {
    pillClass = winner.player
    text  = getWinMsg(winner.player)
    glyph = winner.player === RED ? p1Emoji : p2Emoji
  } else if (over && draw) {
    pillClass = 'draw'
    text  = getDrawMsg()
    glyph = p1Emoji
  } else {
    const emoji = current === RED ? p1Emoji : p2Emoji
    text  = isClassicGlyph(emoji) ? (current === RED ? '红方回合' : '蓝方回合') : '出棋'
    glyph = emoji
  }

  // AI thinking override
  if (isAIMode && isAIThinking) text = 'AI 思考中…'

  ;[playerPillTop, playerPillRail].forEach((pill, i) => {
    pill.className = 'player-pill ' + pillClass + (isAIMode && isAIThinking ? ' ai-thinking' : '')
    ;(i === 0 ? pillLabelTop : pillLabelRail).textContent = text
    ;(i === 0 ? pillGlyphTop : pillGlyphRail).textContent = glyph
  })

  // Show/hide layout sections based on sidebar state
  topBar.classList.toggle('hidden',          sidebarOpen)
  leftRail.classList.toggle('visible',       sidebarOpen)
  actionRowBottom.classList.toggle('hidden', sidebarOpen)

  const elapsed = (Date.now() - turnStartedAt) / 1000
  renderTimer(Math.max(0, TURN_SECONDS - elapsed))
}

/* ── Big board ── */
function renderBigBoard() {
  const { board, layer, winner, sidebarOpen, over, lastMove } = state
  const z       = layer
  const winKeys = new Set((winner?.line ?? []).map(toKey))

  boardTitle.textContent = String(z + 1)
  boardWrap.classList.toggle('dimmed', sidebarOpen)

  bigBoard.innerHTML = ''

  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const player = getCell(board, x, y, z)
      const key    = toKey({ x, y, z })
      const isWin  = winKeys.has(key)
      const isLast = lastMove && lastMove.x === x && lastMove.y === y && lastMove.z === z

      const cell    = document.createElement('button')
      cell.type     = 'button'
      cell.disabled = Boolean(player) || over || sidebarOpen

      const classic = isClassicGlyph(p1Emoji) && isClassicGlyph(p2Emoji)
      let cls = 'board-cell'
      if (classic && player === RED)  cls += ' cell-red'
      if (classic && player === BLUE) cls += ' cell-blue'
      if (!classic && player)         cls += ' cell-emoji'
      if (isWin)                      cls += ' cell-win'
      if (isLast)                     cls += ' cell-last'
      cell.className = cls

      if (player) cell.appendChild(pieceEl(player, isLast))

      cell.addEventListener('click', () => dropAt(x, y, z))
      bigBoard.appendChild(cell)
    }
}

/* ── Glyph piece elements ── */
function pieceEl(player, animate) {
  const span  = document.createElement('span')
  const emoji = player === RED ? p1Emoji : p2Emoji
  const cls   = isClassicGlyph(emoji) ? 'tinted ' + player : 'emoji'
  span.className  = 'piece ' + cls + (animate ? ' pop' : '')
  span.textContent = emoji
  return span
}

function tinyPieceEl(player) {
  const span  = document.createElement('span')
  const emoji = player === RED ? p1Emoji : p2Emoji
  const cls   = isClassicGlyph(emoji) ? 'tinted ' + player : 'emoji'
  span.className  = 'tiny-piece ' + cls
  span.textContent = emoji
  return span
}

/* ── Sidebar ── */
function renderSidebar() {
  const { board, layer, sidebarOpen, current, lastMove, winner } = state

  sidebar.classList.toggle('closed', !sidebarOpen)

  const winKeys = new Set((winner?.line ?? []).map(toKey))

  sidebarLabels.innerHTML = ''
  sidebarThumbs.innerHTML = ''

  for (let z = 0; z < SIZE; z++) {
    // Label circle
    const lbl    = document.createElement('div')
    const isActive = z === layer
    lbl.className = 'sidebar-label' +
      (isActive ? (' active ' + (current === RED ? 'red-turn' : 'blue-turn')) : '')
    lbl.innerHTML = `<span class="sl-z">L</span><span class="sl-n">${z + 1}</span>`
    sidebarLabels.appendChild(lbl)

    // Thumb
    const thumb = document.createElement('div')
    thumb.className = 'thumb' +
      (isActive ? (' active ' + (current === RED ? 'red-turn' : 'blue-turn')) : '')
    thumb.setAttribute('role', 'button')
    thumb.setAttribute('tabindex', '0')
    thumb.setAttribute('aria-label', `第 ${z + 1} 层`)

    const grid = document.createElement('div')
    grid.className = 'mini-grid'

    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const p   = getCell(board, x, y, z)
        const key = toKey({ x, y, z })
        const mc  = document.createElement('div')
        let mcls = 'mini-cell'
        if (p) mcls += ' ' + p
        if (winKeys.has(key)) mcls += ' win-cell'
        if (lastMove && lastMove.x === x && lastMove.y === y && lastMove.z === z && !state.over)
          mcls += ' recent'
        if (hintCell && hintCell.x === x && hintCell.y === y && hintCell.z === z)
          mcls += ' hint'
        mc.className = mcls
        grid.appendChild(mc)
      }

    thumb.appendChild(grid)

    const goToLayer = () => {
      if (state.over) return
      clearHint()
      state = { ...state, layer: z, sidebarOpen: false }
      render()
    }
    thumb.addEventListener('click', goToLayer)
    thumb.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToLayer() }
    })
    sidebarThumbs.appendChild(thumb)
  }
}

/* ── Actions (undo/hint buttons) ── */
function renderActions() {
  const canUndo = state.moveHistory.length > 0 && !state.over && !isAIThinking
  const canHint = !state.over && !isAIThinking && !(isAIMode && state.current === BLUE)
  ;[undoBtn, undoBtnRail].forEach(b => { b.disabled = !canUndo })
  ;[hintBtn, hintBtnRail].forEach(b => { b.disabled = !canHint })
}

/* ══════════════════════════════════════════
   Win screen
══════════════════════════════════════════ */
function renderWin() {
  const { winner, draw, board, moves } = state
  const winKeys = new Set((winner?.line ?? []).map(toKey))

  winEyebrow.textContent = `GAME · 共 ${moves} 手`

  if (winner) {
    winTitle.className   = 'win-title ' + winner.player
    winTitle.textContent = getWinMsg(winner.player)
  } else {
    winTitle.className   = 'win-title draw'
    winTitle.textContent = getDrawMsg()
  }

  winHintEl.textContent = ''
  winBoard3d.innerHTML  = ''

  const board3d = document.createElement('div')
  board3d.className = 'win-space-board auto-spin'

  for (let z = 0; z < SIZE; z++) {
    const layerEl = document.createElement('div')
    layerEl.className = 'win-layer'
    // Layer z=0 at top (highest Z), z=3 at bottom (z=0)
    layerEl.style.transform = `translateZ(${(SIZE - 1 - z) * 42}px)`

    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const player = getCell(board, x, y, z)
        const isWin  = winKeys.has(toKey({ x, y, z }))
        const slot   = document.createElement('div')
        let cls = 'win-slot'
        if (player) cls += ' ' + player
        if (isWin)  cls += ' win-cell'
        slot.className = cls
        if (player) slot.appendChild(tinyPieceEl(player))
        layerEl.appendChild(slot)
      }
    board3d.appendChild(layerEl)
  }
  winBoard3d.appendChild(board3d)

  board3d.addEventListener('animationend', () => {
    board3d.classList.remove('auto-spin')
    winRotate = { rx: 56, rz: 320 }
    board3d.style.transform =
      `translate(-50%,-18%) rotateX(${winRotate.rx}deg) rotateZ(${winRotate.rz}deg)`
    winHintEl.textContent = '← 拖动旋转 →'
    setupWinDrag(board3d)
  }, { once: true })

  if (winner) spawnParticles(winBoard3d, winner.player)
}

function setupWinDrag(el) {
  let drag = null
  el.addEventListener('pointerdown', e => {
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, rx: winRotate.rx, rz: winRotate.rz }
    el.setPointerCapture(e.pointerId)
    e.preventDefault()
  })
  el.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy
    winRotate.rx = Math.max(20, Math.min(82, drag.rx - dy * 0.3))
    winRotate.rz = drag.rz + dx * 0.4
    el.style.transform =
      `translate(-50%,-18%) rotateX(${winRotate.rx}deg) rotateZ(${winRotate.rz}deg)`
    e.preventDefault()
  })
  const end = e => { if (drag?.id === e.pointerId) drag = null }
  el.addEventListener('pointerup',     end)
  el.addEventListener('pointercancel', end)
}

function spawnParticles(container, player) {
  const isRed = player === RED
  const colors = isRed
    ? ['#ff8fa3', '#ffb3c1', '#ffd4dc']
    : ['#b8c0ff', '#cdd2ff', '#dde0ff']

  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3
    const dist  = 60 + Math.random() * 90
    const color = colors[Math.floor(Math.random() * colors.length)]
    const p     = document.createElement('span')
    p.className = `confetti-particle ${isRed ? 'p-circle' : 'p-cross'}`
    p.style.cssText = [
      `left:${28 + Math.random() * 44}%`,
      `top:${30 + Math.random() * 40}%`,
      `width:${6 + Math.floor(Math.random() * 5)}px`,
      `height:${6 + Math.floor(Math.random() * 5)}px`,
      `color:${color}`,
      `animation-delay:${(Math.random() * 0.45).toFixed(2)}s`,
      `--dx:${(Math.cos(angle) * dist).toFixed(0)}px`,
      `--dy:${(Math.sin(angle) * dist).toFixed(0)}px`,
      `--rot:${(300 + Math.random() * 220).toFixed(0)}deg`,
    ].join(';')
    container.appendChild(p)
    setTimeout(() => p.remove(), 2600)
  }
}

/* ══════════════════════════════════════════
   Init
══════════════════════════════════════════ */
render()
openSkinPicker()   // show skin picker; timer starts after user clicks 开始游戏
