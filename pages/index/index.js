const game = require('../../utils/game')

const RED  = 'red'
const BLUE = 'blue'
const SIZE = game.SIZE

const TIMER_ENABLED = true
const TURN_SECONDS  = 30

Page({
  data: {
    // layout state
    sidebarOpen:        true,
    over:               false,
    // header
    playerPillClass:    'red',
    playerText:         '红方回合',
    glyphChar:          '○',
    moveCount:          0,
    // timer
    timerEnabled:       TIMER_ENABLED,
    timerDisplay:       String(TURN_SECONDS),
    timerDanger:        false,
    // board
    currentLayerIndex:  0,
    layerCells:         [],
    // sidebar thumbnails
    sidebarThumbs:      [],
    // preview action bar
    hasPreview:         false,
    // win screen
    winTitle:           '',
    winTitleClass:      '',
    winSubtitle:        '',
    winMoveCount:       0,
    winLayers:          [],
    winAutoSpin:        false,
    winBoardStyle:      '',
    winDragHintVisible: false,
    particles:          [],
    // action availability
    canUndo:            false,
    // 3D view overlay
    view3dOpen:         false,
    view3dLayers:       [],
    view3dBoardStyle:   '',
  },

  onLoad() {
    this._state         = this._makeInitialState()
    this._winRotate     = { rx: 56, rz: -40 }
    this._winDrag       = null
    this._view3dRotate  = { rx: 56, rz: -40 }
    this._view3dDrag    = null
    this._particleTimer = null
    this._timerInterval = null
    this._turnStartedAt = Date.now()
    this._render()
    this._startTimer()
  },

  onUnload() {
    this._stopTimer()
    if (this._particleTimer) clearTimeout(this._particleTimer)
  },

  // ── State ────────────────────────────────────────────────────

  _makeInitialState() {
    return {
      board:            game.createBoard(),
      current:          RED,
      winner:           null,
      draw:             false,
      over:             false,
      moves:            0,
      lastMove:         null,
      sidebarOpen:      true,      // true = layer overview visible; false = board active
      layer:            0,
      previewCell:      null,      // {x,y,z} pending confirmation
      hintCell:         null,      // {x,y,z} suggestion (auto-clears)
      opponentLastMove: null,
      lastEditedLayer:  -1,
      moveHistory:      [],
    }
  },

  // ── Timer ────────────────────────────────────────────────────

  _startTimer() {
    this._stopTimer()
    if (!TIMER_ENABLED || this._state.over) return
    this._turnStartedAt = Date.now()
    this._timerInterval = setInterval(() => {
      const elapsed   = (Date.now() - this._turnStartedAt) / 1000
      const remaining = Math.max(0, TURN_SECONDS - elapsed)
      const display   = String(Math.ceil(remaining))
      const danger    = remaining <= 10
      this.setData({ timerDisplay: display, timerDanger: danger })
      if (remaining <= 0) {
        this._state = {
          ...this._state,
          current:     this._state.current === RED ? BLUE : RED,
          previewCell: null,
          hintCell:    null,
        }
        this._turnStartedAt = Date.now()
        this.setData({ timerDisplay: String(TURN_SECONDS), timerDanger: false, hasPreview: false })
        this._renderHeader()
      }
    }, 200)
  },

  _stopTimer() {
    if (this._timerInterval) {
      clearInterval(this._timerInterval)
      this._timerInterval = null
    }
  },

  // ── Actions ──────────────────────────────────────────────────

  restart() {
    this._stopTimer()
    if (this._particleTimer) { clearTimeout(this._particleTimer); this._particleTimer = null }
    this._state     = this._makeInitialState()
    this._winRotate = { rx: 56, rz: -40 }
    this._winDrag   = null
    this._render()
    this._startTimer()
  },

  // Open sidebar and select a layer to view
  selectLayer(e) {
    const z = Number(e.currentTarget.dataset.z)
    this._state = { ...this._state, sidebarOpen: false, layer: z, previewCell: null, hintCell: null }
    this._render()
  },

  // Toggle sidebar open/closed (player-pill tap, grip tap)
  toggleSidebar() {
    const s = this._state
    if (s.over) return
    this._state = {
      ...s,
      sidebarOpen: !s.sidebarOpen,
      previewCell: null,
      hintCell:    s.sidebarOpen ? null : s.hintCell,  // clear hint when closing sidebar
    }
    this._render()
  },

  handleCellTap(e) {
    const s = this._state
    if (s.over || s.sidebarOpen) return
    const x = Number(e.currentTarget.dataset.x)
    const y = Number(e.currentTarget.dataset.y)
    const z = Number(e.currentTarget.dataset.z)
    if (game.getCell(s.board, x, y, z) !== null) return

    if (s.previewCell && s.previewCell.x === x && s.previewCell.y === y && s.previewCell.z === z) {
      this._state = { ...s, previewCell: null }
    } else {
      this._state = { ...s, previewCell: { x, y, z }, hintCell: null }
    }
    this._render()
  },

  cancelPreview() {
    this._state = { ...this._state, previewCell: null }
    this._render()
  },

  confirmDrop() {
    const s = this._state
    if (!s.previewCell || s.over) return
    const { x, y, z } = s.previewCell
    this._drop(x, y, z)
  },

  // ── Drop ─────────────────────────────────────────────────────

  _drop(x, y, z) {
    const s = this._state
    if (s.over || game.getCell(s.board, x, y, z) !== null) return

    const result = game.placeAt(s.board, x, y, z, s.current)
    if (!result.ok) return

    const winner = game.checkWin(result.board, result.move)
    const draw   = !winner && game.isBoardFull(result.board)
    const over   = Boolean(winner || draw)

    const snapshot = {
      board:            s.board,
      current:          s.current,
      moves:            s.moves,
      lastMove:         s.lastMove,
      opponentLastMove: s.opponentLastMove,
      lastEditedLayer:  s.lastEditedLayer,
    }

    this._state = {
      ...s,
      board:            result.board,
      current:          over ? s.current : (s.current === RED ? BLUE : RED),
      winner,
      draw,
      over,
      moves:            s.moves + 1,
      lastMove:         result.move,
      sidebarOpen:      s.sidebarOpen,   // unchanged; win overlay covers when over=true
      previewCell:      null,
      hintCell:         null,
      opponentLastMove: result.move,
      lastEditedLayer:  z,
      moveHistory:      [...s.moveHistory, snapshot],
    }

    if (over) this._stopTimer()
    else      this._startTimer()

    this._render()
  },

  // ── Undo ─────────────────────────────────────────────────────

  undoMove() {
    const s = this._state
    if (s.moveHistory.length === 0) return

    const prev       = s.moveHistory[s.moveHistory.length - 1]
    const newHistory = s.moveHistory.slice(0, -1)

    this._state = {
      ...s,
      board:            prev.board,
      current:          prev.current,
      moves:            prev.moves,
      lastMove:         prev.lastMove,
      opponentLastMove: prev.opponentLastMove,
      lastEditedLayer:  prev.lastEditedLayer,
      winner:           null,
      draw:             false,
      over:             false,
      sidebarOpen:      s.over ? true : s.sidebarOpen,  // if undoing win, open sidebar
      previewCell:      null,
      hintCell:         null,
      moveHistory:      newHistory,
    }

    this._startTimer()
    this._render()
  },

  // ── Hint ─────────────────────────────────────────────────────

  showHint() {
    const s = this._state
    if (s.over) return
    const hint = this._computeHint(s.board, s.current)
    if (!hint) return

    this._state = { ...s, hintCell: hint, previewCell: null, sidebarOpen: true, layer: hint.z }
    this._render()

    setTimeout(() => {
      if (this._state.hintCell &&
          this._state.hintCell.x === hint.x &&
          this._state.hintCell.y === hint.y &&
          this._state.hintCell.z === hint.z) {
        this._state = { ...this._state, hintCell: null }
        this._render()
      }
    }, 2500)
  },

  _computeHint(board, player) {
    const opp = player === RED ? BLUE : RED

    for (let z = 0; z < SIZE; z++)
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          if (game.getCell(board, x, y, z) !== null) continue
          const r = game.placeAt(board, x, y, z, player)
          if (r.ok && game.checkWin(r.board, r.move)) return { x, y, z }
        }

    for (let z = 0; z < SIZE; z++)
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          if (game.getCell(board, x, y, z) !== null) continue
          const r = game.placeAt(board, x, y, z, opp)
          if (r.ok && game.checkWin(r.board, r.move)) return { x, y, z }
        }

    const preferred = [
      {x:1,y:1,z:1},{x:2,y:1,z:1},{x:1,y:2,z:1},{x:2,y:2,z:1},
      {x:1,y:1,z:2},{x:2,y:1,z:2},{x:1,y:2,z:2},{x:2,y:2,z:2},
    ]
    for (const c of preferred)
      if (game.getCell(board, c.x, c.y, c.z) === null) return c

    for (let z = 0; z < SIZE; z++)
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++)
          if (game.getCell(board, x, y, z) === null) return { x, y, z }

    return null
  },

  // ── 3D view ──────────────────────────────────────────────────

  showView3D() {
    const s = this._state
    const view3dLayers = []
    for (let wz = 0; wz < SIZE; wz++) {
      const slots = []
      for (let wy = 0; wy < SIZE; wy++)
        for (let wx = 0; wx < SIZE; wx++) {
          const player = game.getCell(s.board, wx, wy, wz)
          slots.push({ key: `${wx},${wy},${wz}`, player: player || '' })
        }
      view3dLayers.push({ z: wz, zOffset: (SIZE - 1 - wz) * 68, slots })
    }
    this._view3dRotate = { rx: 56, rz: -40 }
    this.setData({
      view3dOpen:       true,
      view3dLayers,
      view3dBoardStyle: 'transform: translate(-50%, -18%) rotateX(56deg) rotateZ(-40deg)',
    })
  },

  closeView3D() {
    this.setData({ view3dOpen: false })
  },

  onView3DDragStart(e) {
    const touch = e.touches[0]
    this._view3dDrag = { sx: touch.clientX, sy: touch.clientY, rx: this._view3dRotate.rx, rz: this._view3dRotate.rz }
  },

  onView3DDragMove(e) {
    if (!this._view3dDrag) return
    const touch = e.touches[0]
    this._view3dRotate.rx = Math.max(20, Math.min(82, this._view3dDrag.rx - (touch.clientY - this._view3dDrag.sy) * 0.3))
    this._view3dRotate.rz = this._view3dDrag.rz + (touch.clientX - this._view3dDrag.sx) * 0.4
    this.setData({
      view3dBoardStyle: `transform: translate(-50%, -18%) rotateX(${this._view3dRotate.rx.toFixed(1)}deg) rotateZ(${this._view3dRotate.rz.toFixed(1)}deg)`,
    })
  },

  onView3DDragEnd() { this._view3dDrag = null },

  // ── Win drag ─────────────────────────────────────────────────

  onWinAutoSpinEnd(e) {
    if (e && e.detail && e.detail.animationName !== 'winAutoSpin') return
    this._winRotate = { rx: 56, rz: 320 }
    this.setData({
      winAutoSpin:        false,
      winDragHintVisible: true,
      winBoardStyle:      'transform: translate(-50%, -18%) rotateX(56deg) rotateZ(320deg)',
    })
  },

  onWinDragStart(e) {
    if (this.data.winAutoSpin) return
    const touch = e.touches[0]
    this._winDrag = { sx: touch.clientX, sy: touch.clientY, rx: this._winRotate.rx, rz: this._winRotate.rz }
  },

  onWinDragMove(e) {
    if (!this._winDrag || this.data.winAutoSpin) return
    const touch = e.touches[0]
    this._winRotate.rx = Math.max(20, Math.min(82, this._winDrag.rx - (touch.clientY - this._winDrag.sy) * 0.3))
    this._winRotate.rz = this._winDrag.rz + (touch.clientX - this._winDrag.sx) * 0.4
    this.setData({
      winBoardStyle: `transform: translate(-50%, -18%) rotateX(${this._winRotate.rx.toFixed(1)}deg) rotateZ(${this._winRotate.rz.toFixed(1)}deg)`,
    })
  },

  onWinDragEnd() { this._winDrag = null },

  // ── Render ───────────────────────────────────────────────────

  _render() {
    const s       = this._state
    const wasOver = this.data.over
    const winLine = s.winner ? s.winner.line : []
    const winKeys = new Set(winLine.map(c => `${c.x},${c.y},${c.z}`))

    const update = {
      sidebarOpen: s.sidebarOpen,
      over:        s.over,
      moveCount:   s.moves,
      canUndo:     s.moveHistory.length > 0 && !s.over,
      hasPreview:  Boolean(s.previewCell),
    }

    this._renderHeader(update)

    // Layer cells (the always-visible big board)
    const lz         = s.layer
    const previewKey = s.previewCell ? `${s.previewCell.x},${s.previewCell.y},${s.previewCell.z}` : ''
    const layerCells = []
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const player = game.getCell(s.board, x, y, lz)
        const key    = `${x},${y},${lz}`
        layerCells.push({
          key, x, y, z: lz,
          player:    player || '',
          winCell:   winKeys.has(key),
          isLast:    Boolean(s.lastMove && s.lastMove.x === x && s.lastMove.y === y && s.lastMove.z === lz),
          isPreview: key === previewKey,
        })
      }
    }
    update.currentLayerIndex = s.layer
    update.layerCells        = layerCells

    // Sidebar thumbnails (all 4 layers)
    const hintKey      = s.hintCell  ? `${s.hintCell.x},${s.hintCell.y},${s.hintCell.z}` : ''
    const lastKey      = s.lastMove  ? `${s.lastMove.x},${s.lastMove.y},${s.lastMove.z}`  : ''
    const sidebarThumbs = []
    for (let sz = 0; sz < SIZE; sz++) {
      const cells = []
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const player = game.getCell(s.board, x, y, sz)
          const key    = `${x},${y},${sz}`
          cells.push({
            key,
            player: player || '',
            recent: key === lastKey,
            hint:   key === hintKey,
          })
        }
      sidebarThumbs.push({ z: sz, active: sz === s.layer, cells })
    }
    update.sidebarThumbs = sidebarThumbs

    // Win screen data
    if (s.over) {
      update.winTitle      = s.winner ? (s.winner.player === RED ? '红方获胜' : '蓝方获胜') : '平局'
      update.winTitleClass = s.winner ? s.winner.player : 'draw'
      update.winSubtitle   = s.winner ? '连成 4 子' : '棋盘已满'
      update.winMoveCount  = s.moves
    }

    // 3-D win board layers
    const winLayers = []
    for (let wz = 0; wz < SIZE; wz++) {
      const slots = []
      for (let wy = 0; wy < SIZE; wy++)
        for (let wx = 0; wx < SIZE; wx++) {
          const player = game.getCell(s.board, wx, wy, wz)
          const key    = `${wx},${wy},${wz}`
          slots.push({ key, player: player || '', winCell: winKeys.has(key) })
        }
      // Reversed z-order: L1 on top. 68rpx = 34px layer spacing.
      winLayers.push({ z: wz, zOffset: (SIZE - 1 - wz) * 68, slots })
    }
    update.winLayers = winLayers

    // Start win animation only on transition into win state
    if (s.over && !wasOver) {
      this._winRotate           = { rx: 56, rz: -40 }
      update.winAutoSpin        = true
      update.winDragHintVisible = false
      update.winBoardStyle      = ''
    }

    this.setData(update)

    if (s.over && !wasOver && s.winner) this._spawnParticles(s.winner.player)
  },

  _renderHeader(update = null) {
    const s = this._state
    let playerPillClass = s.current
    let playerText      = s.current === RED ? '红方回合' : '蓝方回合'
    let glyphChar       = s.current === RED ? '○' : '✕'
    if (s.over && s.winner) {
      playerPillClass = s.winner.player
      playerText      = s.winner.player === RED ? '红方获胜' : '蓝方获胜'
      glyphChar       = s.winner.player === RED ? '○' : '✕'
    } else if (s.over && s.draw) {
      playerPillClass = 'draw'
      playerText      = '平局'
      glyphChar       = '○'
    }
    if (update) {
      update.playerPillClass = playerPillClass
      update.playerText      = playerText
      update.glyphChar       = glyphChar
    } else {
      this.setData({ playerPillClass, playerText, glyphChar })
    }
  },

  // ── Confetti ─────────────────────────────────────────────────

  _spawnParticles(player) {
    const isRed  = player === RED
    const colors = isRed
      ? ['#ff8fa3', '#f06080', '#ffc0cb', '#ffaabb']
      : ['#b8c0ff', '#8090d8', '#c8d0ff', '#9090d0']
    const particles = []
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2 + Math.random() * 0.3
      const dist  = 60 + Math.random() * 90
      const dx    = (Math.cos(angle) * dist).toFixed(0)
      const dy    = (Math.sin(angle) * dist - 25).toFixed(0)
      const color = colors[i % colors.length]
      const delay = (Math.random() * 0.45).toFixed(2)
      const size  = 6 + Math.floor(Math.random() * 5)
      const left  = (28 + Math.random() * 44).toFixed(1)
      const top   = (30 + Math.random() * 40).toFixed(1)
      particles.push({
        id:        i,
        className: isRed ? 'p-circle' : 'p-cross',
        styleStr:  `left:${left}%;top:${top}%;width:${size}px;height:${size}px;color:${color};animation-delay:${delay}s;--dx:${dx}px;--dy:${dy}px`,
      })
    }
    this.setData({ particles })
    this._particleTimer = setTimeout(() => {
      this.setData({ particles: [] })
      this._particleTimer = null
    }, 2600)
  },
})
