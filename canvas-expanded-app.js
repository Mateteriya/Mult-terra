(function () {
  'use strict';

  var CHANNEL_NAME = 'cartoon-editor-expanded-canvas';
  var statusEl = document.getElementById('status');
  var stage = document.getElementById('stage');
  var canvas = document.getElementById('view-canvas');
  var ctx = canvas.getContext('2d');
  var zoomSizer = document.getElementById('zoom-sizer');
  var zoomInner = document.getElementById('zoom-inner');
  var zoomLabel = document.getElementById('zoom-label');
  var btnZoomIn = document.getElementById('btn-zoom-in');
  var btnZoomOut = document.getElementById('btn-zoom-out');
  var btnZoomReset = document.getElementById('btn-zoom-reset');
  var btnUndo = document.getElementById('btn-undo');
  var btnOpenTools = document.getElementById('btn-open-tools');
  var btnReturnProject = document.getElementById('btn-return-project');
  var btnFullscreen = document.getElementById('btn-fullscreen');
  var returnMenu = document.getElementById('return-menu');
  var btnApplyClose = document.getElementById('btn-apply-close');
  var btnCloseNoSave = document.getElementById('btn-close-no-save');
  var btnSaveNew = document.getElementById('btn-save-new');
  var toolPanel = document.getElementById('tool-panel');
  var toolButtons = [].slice.call(document.querySelectorAll('.tool-btn-mini'));
  var brushModeButtons = [].slice.call(document.querySelectorAll('#brush-mode-group .mode-btn[data-draw-mode]'));
  var toolColor = document.getElementById('tool-color');
  var toolSize = document.getElementById('tool-size');
  var toolSizeVal = document.getElementById('tool-size-val');
  var viewLayerBtn = document.getElementById('view-layer');
  var viewCompositeBtn = document.getElementById('view-composite');
  var shapeStyleBar = document.getElementById('shape-style-bar');
  var pendingShapeBar = document.getElementById('pending-shape-bar');
  var unsavedBanner = document.getElementById('unsaved-banner');
  var barShapeStroke = document.getElementById('bar-shape-stroke');
  var barShapeFill = document.getElementById('bar-shape-fill');
  var shapeEditFillColor = document.getElementById('shape-edit-fill-color');
  var shapeEditStrokeWidth = document.getElementById('shape-edit-stroke-width');
  var shapeEditStrokeColor = document.getElementById('shape-edit-stroke-color');
  var shapeGradientEnable = document.getElementById('shape-gradient-enable');
  var shapeGradientColor2 = document.getElementById('shape-gradient-color2');
  var fillToolOptionsRow = document.getElementById('fill-tool-options-row');
  var expandedBrushColorRow = document.getElementById('expanded-brush-color-row');
  var fillGradientEnable = document.getElementById('fill-gradient-enable');
  var fillGradientColor2 = document.getElementById('fill-gradient-color2');
  var fillGradientRadial = document.getElementById('fill-gradient-radial');
  var fillToleranceInput = document.getElementById('fill-tolerance');
  var fillToleranceValueEl = document.getElementById('fill-tolerance-value');
  var fillOpacityRegion = document.getElementById('fill-opacity-region');
  var fillFollowGradient = document.getElementById('fill-follow-gradient');
  var shapeFrameGroup = document.getElementById('shape-frame-group');
  var btnPendingFix = document.getElementById('btn-pending-fix');
  var btnPendingCancel = document.getElementById('btn-pending-cancel');
  var draftRestoreBanner = document.getElementById('draft-restore-banner');
  var draftRestoreTimeEl = document.getElementById('draft-restore-time');
  var btnDraftRestore = document.getElementById('btn-draft-restore');
  var btnDraftRestoreDismiss = document.getElementById('btn-draft-restore-dismiss');

  var zoomScale = 1;
  var ZOOM_MIN = 0.25, ZOOM_MAX = 4, ZOOM_STEP = 1.12;
  var hasCenteredOnce = false;
  var userMovedView = false;
  var viewPanX = 0, viewPanY = 0;
  var panning = false, panX = 0, panY = 0;
  var spacePanDown = false;
  var isDrawing = false;
  var tool = 'pick';
  var drawMode = 'brush';
  var shapeMode = 'stroke';
  var startX = 0, startY = 0, lastX = 0, lastY = 0;
  var shapeBaseImage = null;
  var draftDirty = false;
  var viewMode = 'composite';
  var lastCompositePng = '';
  var lastLayerPng = '';
  var history = [];
  var historyIndex = -1;
  var MAX_HISTORY = 40;
  var allowUnloadWithoutPrompt = false;
  var EXPANDED_AUTOSAVE_KEY = 'cartoon-editor-expanded-autosave-v1';
  var expandedDraftSaveTimer = null;
  var expandedDraftRestoreDismissed = false;

  var pendingShape = null;
  var tf = null;
  var lastAltKey = false;

  var SHAPE_HANDLE_R = 6;
  var SHAPE_COMPASS_ARM = 44;
  var SHAPE_COMPASS_DIAL_R = 32;
  var SHAPE_COMPASS_RING_HIT = 12;
  var SHAPE_COMPASS_KNOB_R = 14;
  var SHAPE_COMPASS_KNOB_HIT = 22;
  var SHAPE_COMPASS_RESET_R = 18;
  var SHAPE_COMPASS_STEM_HALF_W = 18;
  var SHAPE_ROT_SNAP_TO_AXES_RAD = 0.095;

  function cloneImageData(id) {
    return new ImageData(new Uint8ClampedArray(id.data), id.width, id.height);
  }

  /** После восстановления из localStorage холст отличается от кадра родителя при historyIndex === 0 */
  var expandedCanvasDirtyHint = false;

  function hasUnsavedChanges() {
    return pendingShape != null || historyIndex > 0 || expandedCanvasDirtyHint;
  }

  function updateUnsavedBanner() {
    if (unsavedBanner) unsavedBanner.classList.toggle('hidden', !hasUnsavedChanges());
  }

  function updateDraftStatus() {
    draftDirty = hasUnsavedChanges();
    if (draftDirty) statusEl.textContent = 'Черновик изменён';
    else if (historyIndex >= 0) statusEl.textContent = 'Связь активна';
    updateUnsavedBanner();
  }

  function updateUndoButton() {
    if (btnUndo) btnUndo.disabled = historyIndex <= 0 || pendingShape != null;
  }

  function refreshShapeBars() {
    var shapeUi = isShapeToolName(tool) || (pendingShape != null && pendingShape.kind !== 'bitmap');
    if (shapeStyleBar) shapeStyleBar.classList.toggle('hidden', !shapeUi);
    if (pendingShapeBar) pendingShapeBar.classList.toggle('hidden', pendingShape == null);
    if (shapeFrameGroup) shapeFrameGroup.classList.toggle('dimmed', shapeMode === 'stroke');
  }

  function resetHistoryFromCanvas() {
    try {
      var s = ctx.getImageData(0, 0, canvas.width, canvas.height);
      history = [cloneImageData(s)];
      historyIndex = 0;
    } catch (e) {
      history = [];
      historyIndex = -1;
    }
    updateUndoButton();
    updateDraftStatus();
  }

  function ensureHistoryReady() {
    if (historyIndex < 0 || history.length === 0) resetHistoryFromCanvas();
  }

  function recordHistoryAfterEdit() {
    if (historyIndex < 0 || history.length === 0) return;
    var s = cloneImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyIndex < history.length - 1) history = history.slice(0, historyIndex + 1);
    history.push(s);
    historyIndex = history.length - 1;
    while (history.length > MAX_HISTORY) {
      history.shift();
      historyIndex--;
    }
    updateDraftStatus();
    updateUndoButton();
    scheduleExpandedDraftSave();
  }

  function undoLast() {
    if (pendingShape) {
      cancelPendingShape();
      return;
    }
    if (historyIndex <= 0) return;
    historyIndex--;
    ctx.putImageData(history[historyIndex], 0, 0);
    updateDraftStatus();
    updateUndoButton();
    scheduleExpandedDraftSave();
  }

  function scaleRgbHex(hex, factor) {
    if (!hex || String(hex)[0] !== '#') return 'rgb(90,70,200)';
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * factor);
    var g = Math.round(((n >> 8) & 255) * factor);
    var b = Math.round((n & 255) * factor);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function brushLw() {
    return Math.max(1, parseInt(toolSize.value, 10) || 4);
  }

  function effectiveBrushSizeForStroke() {
    var size = brushLw();
    if (tool === 'pen' && drawMode === 'pen') size = Math.max(1, Math.floor(size * 0.5));
    return size;
  }

  function setDrawMode(mode) {
    drawMode = mode === 'pencil' || mode === 'pen' ? mode : 'brush';
    brushModeButtons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-draw-mode') === drawMode);
    });
  }

  function cloneCanvas(c) {
    var n = document.createElement('canvas');
    n.width = c.width;
    n.height = c.height;
    n.getContext('2d').drawImage(c, 0, 0);
    return n;
  }

  function rgbDistSqAt(data, idx, r, g, b) {
    var dr = data[idx] - r, dg = data[idx + 1] - g, db = data[idx + 2] - b;
    return dr * dr + dg * dg + db * db;
  }

  /**
   * Выделение по композиту: сосед входит, если RGB близок к **текущему** пикселю шага (а не только к клику).
   * Так захватывается вся градиентная заливка (звезда, овал и т.д.), оставаясь по 4-соседству.
   */
  function floodFillColorIslandRelativeRgbSq(layerCtx, sx, sy, relTolSq, minAlpha, minArea, maxCount) {
    var W = canvas.width, H = canvas.height;
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= W || sy < 0 || sy >= H) return null;
    var idata = layerCtx.getImageData(0, 0, W, H);
    var data = idata.data;
    var si = (sy * W + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    var visited = new Uint8Array(W * H);
    var stack = [[sx, sy]];
    visited[sy * W + sx] = 1;
    var minX = sx, maxX = sx, minY = sy, maxY = sy;
    var count = 0;
    while (stack.length) {
      var pair = stack.pop();
      var x = pair[0], y = pair[1];
      var ii = y * W + x;
      var di = ii * 4;
      count++;
      if (count > maxCount) return null;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      var cr = data[di], cg = data[di + 1], cb = data[di + 2];
      var nbs = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
      for (var k = 0; k < 4; k++) {
        var nx = nbs[k][0], ny = nbs[k][1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        var ni = ny * W + nx;
        if (visited[ni]) continue;
        var nidx = ni * 4;
        if (data[nidx + 3] < minAlpha) continue;
        if (rgbDistSqAt(data, nidx, cr, cg, cb) > relTolSq) continue;
        visited[ni] = 1;
        stack.push([nx, ny]);
      }
    }
    if (count < minArea) return null;
    return { visited: visited, data: data, idata: idata, minX: minX, minY: minY, maxX: maxX, maxY: maxY, count: count };
  }

  /** Доминирующий цвет соседей снаружи выреза — ближе к фону, чем среднее «звезда + фигура под ней». */
  function computePickHoleMatteRGBA(visited, data, W, H) {
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var buckets = Object.create(null);
    var y, x, d, vi, nx, ny, ni, idx, r, g, b, a, key, B;
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        vi = y * W + x;
        if (!visited[vi]) continue;
        for (d = 0; d < 4; d++) {
          nx = x + dirs[d][0];
          ny = y + dirs[d][1];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          ni = ny * W + nx;
          if (visited[ni]) continue;
          idx = ni * 4;
          r = data[idx];
          g = data[idx + 1];
          b = data[idx + 2];
          a = data[idx + 3];
          key = ((r >> 5) << 10) | ((g >> 5) << 5) | (b >> 5);
          B = buckets[key];
          if (!B) {
            B = { n: 0, r: 0, g: 0, b: 0, a: 0 };
            buckets[key] = B;
          }
          B.n++;
          B.r += r;
          B.g += g;
          B.b += b;
          B.a += a;
        }
      }
    }
    var best = null;
    for (key in buckets) {
      B = buckets[key];
      if (!best || B.n > best.n) best = B;
    }
    if (!best || best.n === 0) return { r: 255, g: 255, b: 255, a: 255 };
    return {
      r: Math.round(best.r / best.n),
      g: Math.round(best.g / best.n),
      b: Math.round(best.b / best.n),
      a: Math.round(best.a / best.n)
    };
  }

  var FILL_COLOR_MATCH_SKIP = 10;

  function expandedHexToRgba(hex) {
    var n = parseInt(String(hex).slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }

  function expandedRgbToHex(r, g, b) {
    function h(x) {
      var n = Math.max(0, Math.min(255, x | 0));
      var s = n.toString(16);
      return s.length < 2 ? '0' + s : s;
    }
    return '#' + h(r) + h(g) + h(b);
  }

  function expandedColorsMatchRgba(a, b, tol) {
    return Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol &&
      Math.abs(a[2] - b[2]) <= tol && Math.abs(a[3] - b[3]) <= tol;
  }

  function floodFillMaskExpanded(data, Wc, Hc, sx, sy, tolerance) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= Wc || sy < 0 || sy >= Hc) return null;
    var si = (sy * Wc + sx) * 4;
    var tr = data[si], tg = data[si + 1], tb = data[si + 2], ta = data[si + 3];
    var target = [tr, tg, tb, ta];
    var stack = [[sx, sy]];
    var seen = new Uint8Array(Wc * Hc);
    seen[sy * Wc + sx] = 1;
    var minX = sx, maxX = sx, minY = sy, maxY = sy, count = 0;
    while (stack.length) {
      var pair = stack.pop();
      var cx = pair[0], cy = pair[1];
      count++;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      var nbs = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
      for (var k = 0; k < 4; k++) {
        var nx = nbs[k][0], ny = nbs[k][1];
        if (nx < 0 || nx >= Wc || ny < 0 || ny >= Hc) continue;
        var i = ny * Wc + nx;
        if (seen[i]) continue;
        var nidx = i * 4;
        if (expandedColorsMatchRgba([data[nidx], data[nidx + 1], data[nidx + 2], data[nidx + 3]], target, tolerance)) {
          seen[i] = 1;
          stack.push([nx, ny]);
        }
      }
    }
    return { seen: seen, minX: minX, maxX: maxX, minY: minY, maxY: maxY, count: count, target: target };
  }

  function floodFillMaskAlphaExpanded(data, Wc, Hc, sx, sy, minAlpha) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= Wc || sy < 0 || sy >= Hc) return null;
    var si = (sy * Wc + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    var target = [data[si], data[si + 1], data[si + 2], data[si + 3]];
    var stack = [[sx, sy]];
    var seen = new Uint8Array(Wc * Hc);
    seen[sy * Wc + sx] = 1;
    var minX = sx, maxX = sx, minY = sy, maxY = sy, count = 0;
    while (stack.length) {
      var pair = stack.pop();
      var cx = pair[0], cy = pair[1];
      count++;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      var nbs = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
      for (var k = 0; k < 4; k++) {
        var nx = nbs[k][0], ny = nbs[k][1];
        if (nx < 0 || nx >= Wc || ny < 0 || ny >= Hc) continue;
        var i = ny * Wc + nx;
        if (seen[i]) continue;
        var nidx = i * 4;
        if (data[nidx + 3] < minAlpha) continue;
        seen[i] = 1;
        stack.push([nx, ny]);
      }
    }
    return { seen: seen, minX: minX, maxX: maxX, minY: minY, maxY: maxY, count: count, target: target };
  }

  function floodFillMaskRelativeRgbExpanded(data, Wc, Hc, sx, sy, relTolSq, minAlpha, minArea, maxCount) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= Wc || sy < 0 || sy >= Hc) return null;
    var si = (sy * Wc + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    var target = [data[si], data[si + 1], data[si + 2], data[si + 3]];
    var visited = new Uint8Array(Wc * Hc);
    var stack = [[sx, sy]];
    visited[sy * Wc + sx] = 1;
    var minX = sx, maxX = sx, minY = sy, maxY = sy;
    var count = 0;
    while (stack.length) {
      var pair = stack.pop();
      var x = pair[0], y = pair[1];
      var ii = y * Wc + x;
      var di = ii * 4;
      count++;
      if (count > maxCount) return null;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      var cr = data[di], cg = data[di + 1], cb = data[di + 2];
      var nbs = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
      for (var k = 0; k < 4; k++) {
        var nx = nbs[k][0], ny = nbs[k][1];
        if (nx < 0 || nx >= Wc || ny < 0 || ny >= Hc) continue;
        var ni = ny * Wc + nx;
        if (visited[ni]) continue;
        var nidx = ni * 4;
        if (data[nidx + 3] < minAlpha) continue;
        var dr = data[nidx] - cr, dg = data[nidx + 1] - cg, db = data[nidx + 2] - cb;
        if (dr * dr + dg * dg + db * db > relTolSq) continue;
        visited[ni] = 1;
        stack.push([nx, ny]);
      }
    }
    if (count < minArea) return null;
    return { seen: visited, minX: minX, maxX: maxX, minY: minY, maxY: maxY, count: count, target: target };
  }

  function applyExpandedFillGradientToMask(data, Wc, Hc, seen, minX, minY, maxX, maxY, rgb1, rgb2) {
    var ddx = maxX - minX;
    var ddy = maxY - minY;
    var len2 = ddx * ddx + ddy * ddy;
    if (len2 < 1) len2 = 1;
    for (var y = 0; y < Hc; y++) {
      for (var x = 0; x < Wc; x++) {
        var vi = y * Wc + x;
        if (!seen[vi]) continue;
        var di = vi * 4;
        var t = ((x - minX) * ddx + (y - minY) * ddy) / len2;
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        data[di] = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * t);
        data[di + 1] = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * t);
        data[di + 2] = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * t);
        data[di + 3] = 255;
      }
    }
  }

  function applyExpandedFillRadialToMask(data, Wc, Hc, seen, cx, cy, rgb1, rgb2) {
    var maxR = 1e-6;
    var y, x, vi, dx, dy, r, di, t;
    for (y = 0; y < Hc; y++) {
      for (x = 0; x < Wc; x++) {
        vi = y * Wc + x;
        if (!seen[vi]) continue;
        dx = x - cx;
        dy = y - cy;
        r = Math.sqrt(dx * dx + dy * dy);
        if (r > maxR) maxR = r;
      }
    }
    for (y = 0; y < Hc; y++) {
      for (x = 0; x < Wc; x++) {
        vi = y * Wc + x;
        if (!seen[vi]) continue;
        di = vi * 4;
        dx = x - cx;
        dy = y - cy;
        t = Math.sqrt(dx * dx + dy * dy) / maxR;
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        data[di] = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * t);
        data[di + 1] = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * t);
        data[di + 2] = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * t);
        data[di + 3] = 255;
      }
    }
  }

  function getExpandedFillTolerance() {
    if (!fillToleranceInput) return 32;
    var raw = parseInt(fillToleranceInput.value, 10);
    return Number.isNaN(raw) ? 32 : Math.max(0, Math.min(150, raw));
  }

  /** Как на основной вкладке: шаг RGB для «по шагу цвета» и автоперехода с «по непрозрачности». */
  function getExpandedFillRelativeNeighborTolSq() {
    var fillTol = getExpandedFillTolerance();
    var brushSz = brushLw();
    var step = Math.max(12, Math.min(260, 35 + fillTol * 1.4 + brushSz * 2.5));
    return step * step;
  }

  function collectExpandedDraftPayload() {
    var o = {
      v: 1,
      ts: Date.now(),
      w: canvas.width,
      h: canvas.height,
      png: canvas.toDataURL('image/png'),
      viewMode: viewMode,
      tool: tool,
      drawMode: drawMode,
      shapeMode: shapeMode,
      toolColor: toolColor && toolColor.value ? toolColor.value : '#000000',
      brushSize: toolSize ? (parseInt(toolSize.value, 10) || 4) : 4,
      zoomScale: zoomScale,
      viewPanX: viewPanX,
      viewPanY: viewPanY
    };
    if (shapeEditFillColor) o.sef = shapeEditFillColor.value;
    if (shapeEditStrokeColor) o.ses = shapeEditStrokeColor.value;
    if (shapeEditStrokeWidth) o.sew = parseInt(shapeEditStrokeWidth.value, 10) || 2;
    if (shapeGradientEnable) o.sge = shapeGradientEnable.checked;
    if (shapeGradientColor2) o.sg2 = shapeGradientColor2.value;
    if (fillGradientEnable) o.fge = fillGradientEnable.checked;
    if (fillGradientColor2) o.fg2 = fillGradientColor2.value;
    if (fillGradientRadial) o.fgr = fillGradientRadial.checked;
    o.ftol = getExpandedFillTolerance();
    if (fillOpacityRegion) o.fop = fillOpacityRegion.checked;
    if (fillFollowGradient) o.ffg = fillFollowGradient.checked;
    return o;
  }

  function applyExpandedDraftMeta(payload) {
    if (!payload || payload.v !== 1) return;
    if (payload.toolColor && toolColor && /^#[0-9a-fA-F]{6}$/i.test(payload.toolColor)) toolColor.value = payload.toolColor;
    if (typeof payload.brushSize === 'number' && toolSize) {
      toolSize.value = String(Math.max(1, Math.min(50, Math.round(payload.brushSize))));
      if (toolSizeVal) toolSizeVal.textContent = toolSize.value;
    }
    if (payload.drawMode === 'brush' || payload.drawMode === 'pencil' || payload.drawMode === 'pen') setDrawMode(payload.drawMode);
    if (payload.shapeMode === 'fill' || payload.shapeMode === 'stroke') setShapeMode(payload.shapeMode);
    if (typeof payload.sef === 'string' && shapeEditFillColor && /^#[0-9a-fA-F]{6}$/i.test(payload.sef)) shapeEditFillColor.value = payload.sef;
    if (typeof payload.ses === 'string' && shapeEditStrokeColor && /^#[0-9a-fA-F]{6}$/i.test(payload.ses)) shapeEditStrokeColor.value = payload.ses;
    if (typeof payload.sew === 'number' && shapeEditStrokeWidth) shapeEditStrokeWidth.value = String(Math.max(1, Math.min(24, Math.round(payload.sew))));
    if (typeof payload.sge === 'boolean' && shapeGradientEnable) shapeGradientEnable.checked = payload.sge;
    if (typeof payload.sg2 === 'string' && shapeGradientColor2 && /^#[0-9a-fA-F]{6}$/i.test(payload.sg2)) shapeGradientColor2.value = payload.sg2;
    if (typeof payload.fge === 'boolean' && fillGradientEnable) fillGradientEnable.checked = payload.fge;
    if (typeof payload.fg2 === 'string' && fillGradientColor2 && /^#[0-9a-fA-F]{6}$/i.test(payload.fg2)) fillGradientColor2.value = payload.fg2;
    if (typeof payload.fgr === 'boolean' && fillGradientRadial) fillGradientRadial.checked = payload.fgr;
    if (typeof payload.ftol === 'number' && fillToleranceInput) fillToleranceInput.value = String(Math.max(0, Math.min(150, Math.round(payload.ftol))));
    if (typeof payload.fop === 'boolean' && fillOpacityRegion) fillOpacityRegion.checked = payload.fop;
    if (typeof payload.ffg === 'boolean' && fillFollowGradient) fillFollowGradient.checked = payload.ffg;
    refreshExpandedFillGradientUi();
    if (typeof payload.viewMode === 'string') {
      viewMode = payload.viewMode === 'layer' ? 'layer' : 'composite';
      if (viewLayerBtn) viewLayerBtn.classList.toggle('active', viewMode === 'layer');
      if (viewCompositeBtn) viewCompositeBtn.classList.toggle('active', viewMode === 'composite');
    }
    if (typeof payload.zoomScale === 'number' && isFinite(payload.zoomScale)) {
      zoomScale = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, payload.zoomScale));
      viewPanX = typeof payload.viewPanX === 'number' ? payload.viewPanX : 0;
      viewPanY = typeof payload.viewPanY === 'number' ? payload.viewPanY : 0;
      applyZoom();
    }
    if (typeof payload.tool === 'string') {
      if (payload.tool === 'pipette' || payload.tool === 'pen' || payload.tool === 'eraser' || payload.tool === 'fill' || payload.tool === 'pick' || isShapeToolName(payload.tool)) {
        setTool(payload.tool);
      }
    }
  }

  function scheduleExpandedDraftSave() {
    if (expandedDraftSaveTimer) clearTimeout(expandedDraftSaveTimer);
    expandedDraftSaveTimer = setTimeout(function () {
      expandedDraftSaveTimer = null;
      try {
        if (!canvas || canvas.width < 1 || canvas.height < 1) return;
        localStorage.setItem(EXPANDED_AUTOSAVE_KEY, JSON.stringify(collectExpandedDraftPayload()));
      } catch (err) {}
    }, 480);
  }

  function clearExpandedDraft() {
    try { localStorage.removeItem(EXPANDED_AUTOSAVE_KEY); } catch (e) {}
  }

  function hideDraftRestoreBanner() {
    if (draftRestoreBanner) draftRestoreBanner.classList.add('hidden');
  }

  function maybeOfferDraftRestore() {
    if (expandedDraftRestoreDismissed || !draftRestoreBanner) return;
    var raw = null;
    try { raw = localStorage.getItem(EXPANDED_AUTOSAVE_KEY); } catch (e) {}
    if (!raw) return;
    var payload = null;
    try { payload = JSON.parse(raw); } catch (e2) { return; }
    if (!payload || payload.v !== 1 || !payload.png || typeof payload.w !== 'number' || typeof payload.h !== 'number') return;
    if (payload.w !== canvas.width || payload.h !== canvas.height) return;
    if (Date.now() - (payload.ts || 0) > 7 * 86400000) return;
    if (draftRestoreTimeEl) {
      try {
        draftRestoreTimeEl.textContent = new Date(payload.ts).toLocaleString();
      } catch (e3) {
        draftRestoreTimeEl.textContent = '';
      }
    }
    draftRestoreBanner.classList.remove('hidden');
  }

  function refreshExpandedFillGradientUi() {
    if (fillToleranceValueEl) fillToleranceValueEl.textContent = String(getExpandedFillTolerance());
    if (fillToolOptionsRow && fillOpacityRegion && fillFollowGradient) {
      fillToolOptionsRow.classList.toggle('fill-opacity-mode', !!fillOpacityRegion.checked && !fillFollowGradient.checked);
      fillToolOptionsRow.classList.toggle('fill-follow-mode', !!fillFollowGradient.checked);
    }
    if (fillGradientRadial) {
      var gradOn = !!(fillGradientEnable && fillGradientEnable.checked);
      fillGradientRadial.disabled = !gradOn;
      fillGradientRadial.title = gradOn
        ? 'Радиальный: от точки клика к краю залитой области'
        : 'Сначала включите «Градиент»';
    }
  }

  function performExpandedFillAt(px, py) {
    var Wc = canvas.width, Hc = canvas.height;
    var sx = Math.floor(px), sy = Math.floor(py);
    if (sx < 0 || sx >= Wc || sy < 0 || sy >= Hc) return;
    ensureHistoryReady();
    var idata = ctx.getImageData(0, 0, Wc, Hc);
    var data = idata.data;
    var fillRgb = expandedHexToRgba(toolColor.value);
    var fillTol = getExpandedFillTolerance();
    var useOp = !!(fillOpacityRegion && fillOpacityRegion.checked);
    var useFollow = !!(fillFollowGradient && fillFollowGradient.checked);
    var relSq = getExpandedFillRelativeNeighborTolSq();
    var opMaxFrac = 0.26;
    var opacityFallbackUsed = false;
    var mask;
    if (useFollow) {
      mask = floodFillMaskRelativeRgbExpanded(data, Wc, Hc, sx, sy, relSq, 18, 4, 250000);
    } else if (useOp) {
      mask = floodFillMaskAlphaExpanded(data, Wc, Hc, sx, sy, 18);
      if (mask && mask.count > Wc * Hc * opMaxFrac) {
        opacityFallbackUsed = true;
        mask = floodFillMaskRelativeRgbExpanded(data, Wc, Hc, sx, sy, relSq, 18, 4, 250000);
        if (!mask || mask.count < 1) {
          mask = floodFillMaskExpanded(data, Wc, Hc, sx, sy, fillTol);
        }
      }
    } else {
      mask = floodFillMaskExpanded(data, Wc, Hc, sx, sy, fillTol);
    }
    if (!mask || mask.count < 1) return;
    if (expandedColorsMatchRgba(mask.target, fillRgb, FILL_COLOR_MATCH_SKIP)) {
      statusEl.textContent = 'Заливка: цвет кисти уже совпадает с этим пикселем.';
      return;
    }
    var useGrad = fillGradientEnable && fillGradientEnable.checked &&
      fillGradientColor2 && /^#[0-9a-fA-F]{6}$/i.test(fillGradientColor2.value);
    if (useGrad) {
      var rgb2 = expandedHexToRgba(fillGradientColor2.value);
      if (fillGradientRadial && fillGradientRadial.checked) {
        applyExpandedFillRadialToMask(data, Wc, Hc, mask.seen, sx, sy, fillRgb, rgb2);
      } else {
        applyExpandedFillGradientToMask(data, Wc, Hc, mask.seen, mask.minX, mask.minY, mask.maxX, mask.maxY, fillRgb, rgb2);
      }
    } else {
      for (var i = 0; i < Wc * Hc; i++) {
        if (!mask.seen[i]) continue;
        var di = i * 4;
        data[di] = fillRgb[0];
        data[di + 1] = fillRgb[1];
        data[di + 2] = fillRgb[2];
        data[di + 3] = fillRgb[3];
      }
    }
    ctx.putImageData(idata, 0, 0);
    recordHistoryAfterEdit();
    updateDraftStatus();
    updateUndoButton();
    statusEl.textContent = opacityFallbackUsed
      ? 'Заливка применена. Автопереход на шаг цвета — границы на градиенте настраивайте допуском и толщиной линии.'
      : 'Заливка применена.';
  }

  /** Связная область по непрозрачности (как на основной вкладке «Рука» — хорошо для слоя с прозрачностью). */
  function floodFillAlphaIsland(layerCtx, sx, sy, minAlpha, minArea) {
    var W = canvas.width, H = canvas.height;
    var idata = layerCtx.getImageData(0, 0, W, H);
    var data = idata.data;
    var visited = new Uint8Array(W * H);
    var minX = sx, maxX = sx, minY = sy, maxY = sy;
    var count = 0;
    var stack = [[sx, sy]];
    while (stack.length) {
      var pair = stack.pop();
      var x = pair[0], y = pair[1];
      if (x < 0 || x >= W || y < 0 || y >= H) continue;
      var ii = y * W + x;
      if (visited[ii]) continue;
      var di = ii * 4;
      if (data[di + 3] < minAlpha) continue;
      visited[ii] = 1;
      count++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (count < (minArea || 10)) return null;
    return { visited: visited, data: data, idata: idata, minX: minX, minY: minY, maxX: maxX, maxY: maxY, count: count };
  }

  function beginBlobPickFromCanvas(mx, my) {
    var px = Math.floor(mx);
    var py = Math.floor(my);
    if (px < 0 || px >= canvas.width || py < 0 || py >= canvas.height) return;
    var W = canvas.width, H = canvas.height;
    var maxIsland = 250000;
    var pixels = W * H;
    var relTol = getExpandedFillRelativeNeighborTolSq();
    var hitA = floodFillAlphaIsland(ctx, px, py, 18, 10);
    var alphaTooBig = hitA && (hitA.count > maxIsland || hitA.count > pixels * 0.38);
    if (alphaTooBig) hitA = null;
    var hitC = floodFillColorIslandRelativeRgbSq(ctx, px, py, relTol, 18, 8, maxIsland);
    var hit = null;
    if (hitA && hitC && hitA.count > pixels * 0.12 && hitC.count < hitA.count * 0.52) {
      hit = hitC;
    } else if (hitA) {
      hit = hitA;
    } else {
      hit = hitC;
    }
    if (!hit) {
      statusEl.textContent = 'Рука: кликните по рисунку (область похожего цвета или непрозрачности).';
      return;
    }
    if (hit.count > maxIsland) {
      statusEl.textContent = 'Область слишком большая — кликните по меньшему фрагменту.';
      return;
    }
    ensureHistoryReady();
    var fullUndoSnapshot = cloneImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
    var visited = hit.visited;
    var data = hit.data;
    var idata = hit.idata;
    var holeMatte = computePickHoleMatteRGBA(visited, data, W, H);
    var minX = hit.minX, minY = hit.minY, maxX = hit.maxX, maxY = hit.maxY;
    var bw = maxX - minX + 1;
    var bh = maxY - minY + 1;
    var blobCanvas = document.createElement('canvas');
    blobCanvas.width = bw;
    blobCanvas.height = bh;
    var bctx = blobCanvas.getContext('2d');
    var out = bctx.createImageData(bw, bh);
    var od = out.data;
    for (var y = minY; y <= maxY; y++) {
      for (var x = minX; x <= maxX; x++) {
        var vi = y * W + x;
        if (!visited[vi]) continue;
        var srci = vi * 4;
        var di = ((y - minY) * bw + (x - minX)) * 4;
        od[di] = data[srci];
        od[di + 1] = data[srci + 1];
        od[di + 2] = data[srci + 2];
        od[di + 3] = data[srci + 3];
        data[srci] = holeMatte.r;
        data[srci + 1] = holeMatte.g;
        data[srci + 2] = holeMatte.b;
        data[srci + 3] = holeMatte.a;
      }
    }
    ctx.putImageData(idata, 0, 0);
    bctx.putImageData(out, 0, 0);
    var blobSourceCanvas = cloneCanvas(blobCanvas);
    pendingShape = {
      kind: 'bitmap',
      x0: minX,
      y0: minY,
      x1: maxX + 1,
      y1: maxY + 1,
      blobCanvas: blobCanvas,
      blobSourceCanvas: blobSourceCanvas,
      fullUndoSnapshot: fullUndoSnapshot,
      baseSnapshot: cloneImageData(ctx.getImageData(0, 0, canvas.width, canvas.height)),
      rotation: 0,
      heartDip: 0
    };
    renderPendingShape();
    refreshShapeBars();
    updateDraftStatus();
    updateUndoButton();
    statusEl.textContent = 'Фрагмент выделен — двигайте, углы, компас. Зафиксируйте или отмените.';
  }

  function strokeWFrame() {
    return Math.max(1, Math.min(24, parseInt(shapeEditStrokeWidth && shapeEditStrokeWidth.value, 10) || 2));
  }

  function applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, bx, by, bw, bh) {
    if (strokeOnly) return;
    var en = shapeGradientEnable && shapeGradientEnable.checked;
    var c2 = shapeGradientColor2 && shapeGradientColor2.value;
    if (en && c2 && /^#[0-9a-fA-F]{6}$/i.test(c2)) {
      var lg = dctx.createLinearGradient(bx, by, bx + bw, by + bh);
      lg.addColorStop(0, fillCol);
      lg.addColorStop(1, c2);
      dctx.fillStyle = lg;
    } else {
      dctx.fillStyle = fillCol;
    }
  }

  function drawExpandedShapeOnto(dctx, kind, x0, y0, x1, y1, strokeOnly, fillColor, strokeColorOpt, strokeWidthOpt, brushLineW, heartDipNum) {
    if (kind === 'curve' || kind === 'bitmap') return;
    var fillCol = fillColor || '#000000';
    var strokeCol = strokeColorOpt != null ? strokeColorOpt : fillCol;
    var lw = strokeWidthOpt != null ? Math.max(1, strokeWidthOpt) : Math.max(1, brushLineW || 4);
    dctx.lineWidth = lw;
    dctx.strokeStyle = strokeCol;
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
    var x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
    var cx = x + w / 2, cy = y + h / 2;

    if (kind === 'rect') {
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fillRect(x, y, w, h);
      }
      dctx.strokeRect(x, y, w, h);
      return;
    }
    if (kind === 'ellipse') {
      dctx.beginPath();
      dctx.ellipse(cx, cy, w / 2 || 1, h / 2 || 1, 0, 0, Math.PI * 2);
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'line') {
      dctx.beginPath();
      dctx.moveTo(x0, y0);
      dctx.lineTo(x1, y1);
      dctx.stroke();
      return;
    }
    if (kind === 'triangle') {
      dctx.beginPath();
      dctx.moveTo(cx, y);
      dctx.lineTo(x + w, y + h);
      dctx.lineTo(x, y + h);
      dctx.closePath();
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fill();
      }
      dctx.stroke();
      return;
    }

    function multiRayStar(rays, innerScale) {
      var rx = w / 2 || 1, ry = h / 2 || 1;
      var outerX = rx, outerY = ry;
      var innerX = rx * innerScale, innerY = ry * innerScale;
      dctx.beginPath();
      for (var i = 0; i < rays * 2; i++) {
        var ox = i % 2 === 0 ? outerX : innerX;
        var oy = i % 2 === 0 ? outerY : innerY;
        var a = (i * Math.PI) / rays - Math.PI / 2;
        var px = cx + ox * Math.cos(a), py = cy + oy * Math.sin(a);
        if (i === 0) dctx.moveTo(px, py); else dctx.lineTo(px, py);
      }
      dctx.closePath();
    }
    if (kind === 'star') {
      multiRayStar(5, 0.4);
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'starVertical') {
      multiRayStar(4, 0.36);
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'starMany') {
      multiRayStar(16, 0.48);
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'heart') {
      var sx = w / 2 || 1, sy = h / 2 || 1;
      var dip = typeof heartDipNum === 'number' ? heartDipNum : 0.1;
      var dipNear = dip - 0.02;
      dctx.beginPath();
      dctx.moveTo(cx, cy + sy);
      dctx.bezierCurveTo(cx - sx * 0.18, cy + sy * 0.92, cx - sx * 1.38, cy + sy * 0.02, cx - sx * 0.62, cy - sy * 0.24);
      dctx.bezierCurveTo(cx - sx * 0.328, cy - sy * 0.344, cx - sx * 0.06, cy + sy * dipNear, cx, cy + sy * dip);
      dctx.bezierCurveTo(cx + sx * 0.06, cy + sy * dipNear, cx + sx * 0.328, cy - sy * 0.344, cx + sx * 0.62, cy - sy * 0.24);
      dctx.bezierCurveTo(cx + sx * 1.38, cy + sy * 0.02, cx + sx * 0.18, cy + sy * 0.92, cx, cy + sy);
      dctx.closePath();
      if (!strokeOnly) {
        applyExpandedShapeFillStyle(dctx, strokeOnly, fillCol, x, y, w, h);
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'arrow') {
      var dx = x1 - x0, dy = y1 - y0;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len;
      var ax = -uy * lw * 2, ay = ux * lw * 2;
      dctx.beginPath();
      dctx.moveTo(x0, y0);
      dctx.lineTo(x1, y1);
      dctx.moveTo(x1 - ux * lw * 4 + ax, y1 - uy * lw * 4 + ay);
      dctx.lineTo(x1, y1);
      dctx.lineTo(x1 - ux * lw * 4 - ax, y1 - uy * lw * 4 - ay);
      dctx.stroke();
      return;
    }
    if (kind === 'arrow3d') {
      var dx = x1 - x0, dy = y1 - y0;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len;
      var px = -uy, py = ux;
      var shaftHalf = Math.max(lw * 1.15, Math.min(len * 0.065, 22));
      var headLen = Math.min(len * 0.42, Math.max(shaftHalf * 4, 22));
      var tipX = x1, tipY = y1;
      var neckX = tipX - ux * headLen;
      var neckY = tipY - uy * headLen;
      var dep = shaftHalf * 0.78;
      var ox = (-ux + px) * dep * 0.55;
      var oy = (-uy + py) * dep * 0.55;

      var L0 = { x: x0 + px * shaftHalf, y: y0 + py * shaftHalf };
      var R0 = { x: x0 - px * shaftHalf, y: y0 - py * shaftHalf };
      var L1 = { x: neckX + px * shaftHalf, y: neckY + py * shaftHalf };
      var R1 = { x: neckX - px * shaftHalf, y: neckY - py * shaftHalf };
      var L0b = { x: L0.x + ox, y: L0.y + oy };
      var R0b = { x: R0.x + ox, y: R0.y + oy };
      var L1b = { x: L1.x + ox, y: L1.y + oy };
      var R1b = { x: R1.x + ox, y: R1.y + oy };
      var Tb = { x: tipX + ox, y: tipY + oy };

      var base = fillCol;
      var darkBack = scaleRgbHex(base, 0.4);
      var darkSideL = scaleRgbHex(base, 0.58);
      var darkSideR = scaleRgbHex(base, 0.66);
      var darkTail = scaleRgbHex(base, 0.48);

      dctx.lineJoin = 'round';
      dctx.lineCap = 'round';

      function fillPoly(pts, fill) {
        if (!fill) return;
        dctx.beginPath();
        dctx.moveTo(pts[0].x, pts[0].y);
        for (var i = 1; i < pts.length; i++) dctx.lineTo(pts[i].x, pts[i].y);
        dctx.closePath();
        dctx.fillStyle = fill;
        dctx.fill();
      }

      if (!strokeOnly) {
        fillPoly([L0b, L1b, Tb, R1b, R0b], darkBack);
        fillPoly([L0b, L0, L1, L1b], darkSideL);
        fillPoly([R0b, R0, R1, R1b], darkSideR);
        fillPoly([R0b, L0b, L0, R0], darkTail);
        fillPoly([L0, L1, { x: tipX, y: tipY }, R1, R0], base);
      } else {
        dctx.strokeStyle = strokeCol;
        dctx.lineWidth = lw;
        dctx.beginPath();
        dctx.moveTo(L0.x, L0.y);
        dctx.lineTo(L1.x, L1.y);
        dctx.lineTo(tipX, tipY);
        dctx.lineTo(R1.x, R1.y);
        dctx.lineTo(R0.x, R0.y);
        dctx.closePath();
        dctx.stroke();
        dctx.beginPath();
        dctx.moveTo(L0.x, L0.y);
        dctx.lineTo(L0b.x, L0b.y);
        dctx.moveTo(R0.x, R0.y);
        dctx.lineTo(R0b.x, R0b.y);
        dctx.moveTo(L1.x, L1.y);
        dctx.lineTo(L1b.x, L1b.y);
        dctx.moveTo(R1.x, R1.y);
        dctx.lineTo(R1b.x, R1b.y);
        dctx.moveTo(tipX, tipY);
        dctx.lineTo(Tb.x, Tb.y);
        dctx.stroke();
        dctx.setLineDash([3, 4]);
        dctx.globalAlpha = 0.75;
        dctx.beginPath();
        dctx.moveTo(L0b.x, L0b.y);
        dctx.lineTo(L1b.x, L1b.y);
        dctx.lineTo(Tb.x, Tb.y);
        dctx.lineTo(R1b.x, R1b.y);
        dctx.lineTo(R0b.x, R0b.y);
        dctx.closePath();
        dctx.stroke();
        dctx.setLineDash([]);
        dctx.globalAlpha = 1;
        return;
      }

      dctx.strokeStyle = strokeCol;
      dctx.lineWidth = Math.max(1, lw * 0.9);
      dctx.beginPath();
      dctx.moveTo(L0.x, L0.y);
      dctx.lineTo(L1.x, L1.y);
      dctx.lineTo(tipX, tipY);
      dctx.lineTo(R1.x, R1.y);
      dctx.lineTo(R0.x, R0.y);
      dctx.closePath();
      dctx.stroke();
      dctx.lineWidth = Math.max(1, lw * 0.35);
      dctx.strokeStyle = scaleRgbHex(strokeCol, 0.85);
      dctx.globalAlpha = 0.45;
      dctx.stroke();
      dctx.globalAlpha = 1;
      return;
    }
    if (kind === 'polygon') {
      var sides = 6;
      var rx = w / 2 || 1, ry = h / 2 || 1;
      dctx.beginPath();
      for (var j = 0; j <= sides; j++) {
        var a = (j * Math.PI * 2) / sides - Math.PI / 2;
        var ppx = cx + rx * Math.cos(a), ppy = cy + ry * Math.sin(a);
        if (j === 0) dctx.moveTo(ppx, ppy);
        else dctx.lineTo(ppx, ppy);
      }
      dctx.closePath();
      if (!strokeOnly) dctx.fill();
      dctx.stroke();
    }
  }

  function drawShapeWithCurrentStyle(dctx, kind, x0, y0, x1, y1, heartDipNum) {
    var strokeOnly = shapeMode === 'stroke';
    var fillC = shapeMode === 'fill' ? shapeEditFillColor.value : toolColor.value;
    var strokeC = shapeMode === 'fill' ? shapeEditStrokeColor.value : toolColor.value;
    var sw = shapeMode === 'fill' ? strokeWFrame() : null;
    drawExpandedShapeOnto(dctx, kind, x0, y0, x1, y1, strokeOnly, fillC, strokeC, sw, brushLw(), heartDipNum);
  }

  function getPendingBoundsObj(p) {
    var left = Math.min(p.x0, p.x1), right = Math.max(p.x0, p.x1);
    var top = Math.min(p.y0, p.y1), bottom = Math.max(p.y0, p.y1);
    return { left: left, right: right, top: top, bottom: bottom, cx: (left + right) / 2, cy: (top + bottom) / 2 };
  }

  function screenToShapeLocal(mx, my, p) {
    var b = getPendingBoundsObj(p);
    var cx = b.cx, cy = b.cy;
    if (!p.rotation || Math.abs(p.rotation) < 1e-9) return { x: mx, y: my };
    var dx = mx - cx, dy = my - cy;
    var c = Math.cos(p.rotation), s = Math.sin(p.rotation);
    var lx = dx * c + dy * s;
    var ly = -dx * s + dy * c;
    return { x: cx + lx, y: cy + ly };
  }

  function getHeartEditFrame(b) {
    var w = b.right - b.left;
    var h = b.bottom - b.top;
    var sx = w / 2 || 1;
    var sy = h / 2 || 1;
    return {
      frameLeft: b.cx - sx * 1.38,
      frameTop: b.cy - sy * 0.24,
      frameRight: b.cx + sx * 1.38,
      frameBottom: b.cy + sy,
      frameCx: b.cx,
      frameCy: (b.cy - sy * 0.24 + b.cy + sy) / 2
    };
  }

  function getShapeEditFrameRect(x0, y0, x1, y1, kind) {
    var x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
    var cx = x + w / 2, cy = y + h / 2;
    if (kind === 'heart') {
      var b = { left: x, top: y, right: x + w, bottom: y + h, cx: cx, cy: cy };
      var f = getHeartEditFrame(b);
      return { frameX: f.frameLeft, frameY: f.frameTop, frameW: f.frameRight - f.frameLeft, frameH: f.frameBottom - f.frameTop };
    }
    return { frameX: x, frameY: y, frameW: w, frameH: h };
  }

  function getShapeCompassCenter(p) {
    var b = getPendingBoundsObj(p);
    return { x: b.cx, y: b.top - SHAPE_COMPASS_ARM, top: b.top };
  }

  function getShapeCompassKnob(p) {
    var c = getShapeCompassCenter(p);
    return {
      x: c.x + Math.sin(p.rotation) * SHAPE_COMPASS_DIAL_R,
      y: c.y - Math.cos(p.rotation) * SHAPE_COMPASS_DIAL_R
    };
  }

  function shapeCompassStemContains(loc, p) {
    var b = getPendingBoundsObj(p);
    var c = getShapeCompassCenter(p);
    if (Math.abs(loc.x - b.cx) > SHAPE_COMPASS_STEM_HALF_W) return false;
    return loc.y >= c.y - 4 && loc.y <= b.top + 6;
  }

  function hitTestRotateReset(px, py, p) {
    var loc = screenToShapeLocal(px, py, p);
    var c = getShapeCompassCenter(p);
    var dx = loc.x - c.x, dy = loc.y - c.y;
    return dx * dx + dy * dy <= SHAPE_COMPASS_RESET_R * SHAPE_COMPASS_RESET_R;
  }

  function hitTestRotateHandle(px, py, p) {
    if (hitTestRotateReset(px, py, p)) return false;
    var loc = screenToShapeLocal(px, py, p);
    var c = getShapeCompassCenter(p);
    var dx = loc.x - c.x, dy = loc.y - c.y;
    var r2 = dx * dx + dy * dy;
    var outer = SHAPE_COMPASS_DIAL_R + SHAPE_COMPASS_RING_HIT;
    if (r2 > outer * outer) return shapeCompassStemContains(loc, p);
    var k = getShapeCompassKnob(p);
    var kdx = loc.x - k.x, kdy = loc.y - k.y;
    if (kdx * kdx + kdy * kdy <= SHAPE_COMPASS_KNOB_HIT * SHAPE_COMPASS_KNOB_HIT) return true;
    if (r2 >= SHAPE_COMPASS_RESET_R * SHAPE_COMPASS_RESET_R) return true;
    return false;
  }

  function hitTestCompassArea(px, py, p) {
    var loc = screenToShapeLocal(px, py, p);
    var c = getShapeCompassCenter(p);
    var dx = loc.x - c.x, dy = loc.y - c.y;
    var outer = SHAPE_COMPASS_DIAL_R + SHAPE_COMPASS_RING_HIT;
    if (dx * dx + dy * dy <= outer * outer) return true;
    return shapeCompassStemContains(loc, p);
  }

  function snapShapeRotationToAxes(rawRad, altKey) {
    if (altKey) return rawRad;
    var step = Math.PI / 2;
    var nearest = Math.round(rawRad / step) * step;
    var dist = Math.abs(rawRad - nearest);
    if (dist <= SHAPE_ROT_SNAP_TO_AXES_RAD + 1e-6) return nearest;
    return rawRad;
  }

  function hitShapeHandles(px, py, p) {
    var loc = screenToShapeLocal(px, py, p);
    var lx = loc.x, ly = loc.y;
    var b = getPendingBoundsObj(p);
    var r = SHAPE_HANDLE_R;
    var corners, edges;
    if (p.kind === 'heart') {
      var f = getHeartEditFrame(b);
      corners = [['nw', f.frameLeft, f.frameTop], ['ne', f.frameRight, f.frameTop], ['se', f.frameRight, f.frameBottom], ['sw', f.frameLeft, f.frameBottom]];
      edges = [['n', f.frameCx, f.frameTop], ['e', f.frameRight, f.frameCy], ['s', f.frameCx, f.frameBottom], ['w', f.frameLeft, f.frameCy]];
    } else {
      corners = [['nw', b.left, b.top], ['ne', b.right, b.top], ['se', b.right, b.bottom], ['sw', b.left, b.bottom]];
      edges = [['n', b.cx, b.top], ['e', b.right, b.cy], ['s', b.cx, b.bottom], ['w', b.left, b.cy]];
    }
    var i, h, hx, hy, d;
    for (i = 0; i < corners.length; i++) {
      h = corners[i][0]; hx = corners[i][1]; hy = corners[i][2];
      d = (lx - hx) * (lx - hx) + (ly - hy) * (ly - hy);
      if (d <= r * r) return h;
    }
    for (i = 0; i < edges.length; i++) {
      h = edges[i][0]; hx = edges[i][1]; hy = edges[i][2];
      d = (lx - hx) * (lx - hx) + (ly - hy) * (ly - hy);
      if (d <= r * r) return h;
    }
    if (p.kind === 'heart') {
      var sy = (b.bottom - b.top) / 2;
      var dipY = b.cy + sy * p.heartDip;
      if ((lx - b.cx) * (lx - b.cx) + (ly - dipY) * (ly - dipY) <= r * r) return 'heartDip';
    }
    return '';
  }

  function hitShapeBody(px, py, p) {
    if (hitTestCompassArea(px, py, p)) return false;
    if (hitShapeHandles(px, py, p)) return false;
    var loc = screenToShapeLocal(px, py, p);
    var b = getPendingBoundsObj(p);
    var margin = Math.max(SHAPE_HANDLE_R * 2, 8);
    return loc.x >= b.left - margin && loc.x <= b.right + margin && loc.y >= b.top - margin && loc.y <= b.bottom + margin;
  }

  function resolveHitPending(px, py) {
    var p = pendingShape;
    if (!p) return null;
    if (hitTestRotateReset(px, py, p)) return 'rotateReset';
    if (hitTestRotateHandle(px, py, p)) return 'rotate';
    var h = hitShapeHandles(px, py, p);
    if (h) return h;
    if (hitShapeBody(px, py, p)) return 'move';
    return null;
  }

  function drawSquareHandle(dctx, hx, hy, hr) {
    dctx.fillStyle = 'rgba(255,255,255,0.95)';
    dctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
    dctx.lineWidth = 1;
    dctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    dctx.strokeRect(hx - hr, hy - hr, hr * 2, hr * 2);
  }

  function drawPendingHandlesAndCompass(dctx, p, bx, by, bw, bh, rcx, rcy) {
    var x = Math.min(p.x0, p.x1), w = Math.abs(p.x1 - p.x0), y = Math.min(p.y0, p.y1), h = Math.abs(p.y1 - p.y0);
    var cx = x + w / 2, cy = y + h / 2;
    var fr = getShapeEditFrameRect(p.x0, p.y0, p.x1, p.y1, p.kind);
    var frameX = fr.frameX, frameY = fr.frameY, frameW = fr.frameW, frameH = fr.frameH;
    var hx0 = x, hy0 = y, hx1 = x + w, hy1 = y + h, hcx = cx, hcy = cy;
    if (p.kind === 'heart') {
      var b = getPendingBoundsObj(p);
      var f = getHeartEditFrame(b);
      hx0 = f.frameLeft; hy0 = f.frameTop; hx1 = f.frameRight; hy1 = f.frameBottom;
      hcx = f.frameCx; hcy = f.frameCy;
    }
    dctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
    dctx.lineWidth = 2;
    dctx.setLineDash([4, 4]);
    dctx.strokeRect(frameX, frameY, frameW, frameH);
    dctx.setLineDash([]);
    var hr = 4;
    [[hx0, hy0], [hcx, hy0], [hx1, hy0], [hx1, hcy], [hx1, hy1], [hcx, hy1], [hx0, hy1], [hx0, hcy]].forEach(function (pt) {
      drawSquareHandle(dctx, pt[0], pt[1], hr);
    });
    if (p.kind === 'heart') {
      var sy = h / 2;
      var dipY = cy + sy * p.heartDip;
      drawSquareHandle(dctx, cx, dipY, hr);
    }
    var bTop = by;
    var compCx = rcx, compCy = bTop - SHAPE_COMPASS_ARM;
    var compKx = compCx + Math.sin(p.rotation) * SHAPE_COMPASS_DIAL_R;
    var compKy = compCy - Math.cos(p.rotation) * SHAPE_COMPASS_DIAL_R;
    dctx.strokeStyle = 'rgba(124, 110, 246, 0.5)';
    dctx.lineWidth = 2;
    dctx.lineCap = 'round';
    dctx.setLineDash([]);
    dctx.beginPath();
    dctx.moveTo(rcx, bTop);
    dctx.lineTo(compCx, compCy);
    dctx.stroke();
    dctx.beginPath();
    dctx.arc(compCx, compCy, SHAPE_COMPASS_DIAL_R, 0, Math.PI * 2);
    dctx.strokeStyle = 'rgba(124, 110, 246, 0.88)';
    dctx.lineWidth = 2.5;
    dctx.stroke();
    dctx.beginPath();
    dctx.moveTo(compCx, compCy);
    dctx.lineTo(compKx, compKy);
    dctx.strokeStyle = 'rgba(90, 70, 200, 0.75)';
    dctx.lineWidth = 2;
    dctx.stroke();
    dctx.beginPath();
    dctx.arc(compKx, compKy, SHAPE_COMPASS_KNOB_R, 0, Math.PI * 2);
    dctx.fillStyle = '#fb923c';
    dctx.fill();
    dctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
    dctx.lineWidth = 1.5;
    dctx.stroke();
    dctx.fillStyle = '#ffffff';
    dctx.font = 'bold 14px "Segoe UI Symbol", "Apple Symbols", system-ui, sans-serif';
    dctx.textAlign = 'center';
    dctx.textBaseline = 'middle';
    dctx.fillText('\u21BB', compKx, compKy + 0.5);
    dctx.beginPath();
    dctx.arc(compCx, compCy, SHAPE_COMPASS_RESET_R, 0, Math.PI * 2);
    dctx.fillStyle = 'rgba(255,255,255,0.98)';
    dctx.fill();
    dctx.strokeStyle = 'rgba(124, 110, 246, 0.75)';
    dctx.lineWidth = 1.5;
    dctx.stroke();
    dctx.fillStyle = 'rgba(90, 70, 200, 0.95)';
    dctx.font = 'bold 13px system-ui,Segoe UI,sans-serif';
    dctx.fillText('0', compCx, compCy + 1);
  }

  function renderPendingShape() {
    if (!pendingShape) return;
    var p = pendingShape;
    ctx.putImageData(p.baseSnapshot, 0, 0);
    var bx = Math.min(p.x0, p.x1), bw = Math.abs(p.x1 - p.x0);
    var by = Math.min(p.y0, p.y1), bh = Math.abs(p.y1 - p.y0);
    var rcx = bx + bw / 2, rcy = by + bh / 2;
    var hd = p.kind === 'heart' ? p.heartDip : undefined;
    ctx.save();
    ctx.translate(rcx, rcy);
    ctx.rotate(p.rotation || 0);
    ctx.translate(-rcx, -rcy);
    if (p.kind === 'bitmap' && p.blobCanvas) {
      ctx.drawImage(p.blobCanvas, bx, by);
    } else {
      drawShapeWithCurrentStyle(ctx, p.kind, p.x0, p.y0, p.x1, p.y1, hd);
    }
    drawPendingHandlesAndCompass(ctx, p, bx, by, bw, bh, rcx, rcy);
    ctx.restore();
  }

  function bboxOf(x0, y0, x1, y1) {
    return { l: Math.min(x0, x1), t: Math.min(y0, y1), r: Math.max(x0, x1), b: Math.max(y0, y1) };
  }

  function applyTransformMove(px, py) {
    if (!tf || !pendingShape) return;
    var p = pendingShape;
    if (tf.mode === 'rotate') {
      var b = getPendingBoundsObj(p);
      var rawRot = Math.atan2(py - b.cy, px - b.cx) + Math.PI / 2;
      p.rotation = snapShapeRotationToAxes(rawRot, lastAltKey);
      return;
    }
    if (tf.mode === 'heartDip') {
      var bb = getPendingBoundsObj(p);
      var sy = (bb.bottom - bb.top) / 2;
      if (sy > 0) {
        var loc = screenToShapeLocal(px, py, p);
        p.heartDip = (loc.y - bb.cy) / sy;
        p.heartDip = Math.max(-0.5, Math.min(0.5, p.heartDip));
      }
      return;
    }
    if (tf.mode === 'move') {
      var dx = px - tf.sx, dy = py - tf.sy;
      p.x0 = tf.ox0 + dx;
      p.y0 = tf.oy0 + dy;
      p.x1 = tf.ox1 + dx;
      p.y1 = tf.oy1 + dy;
      return;
    }
    var loc0 = screenToShapeLocal(tf.mmx, tf.mmy, p);
    var loc1 = screenToShapeLocal(px, py, p);
    var ddx = loc1.x - loc0.x, ddy = loc1.y - loc0.y;
    var L = tf.startL, R = tf.startR, T = tf.startT, B = tf.startB;
    var minSz = 4;
    var mode = tf.mode;
    if (mode === 'nw') { L += ddx; T += ddy; }
    else if (mode === 'n') { T += ddy; }
    else if (mode === 'ne') { R += ddx; T += ddy; }
    else if (mode === 'e') { R += ddx; }
    else if (mode === 'se') { R += ddx; B += ddy; }
    else if (mode === 's') { B += ddy; }
    else if (mode === 'sw') { L += ddx; B += ddy; }
    else if (mode === 'w') { L += ddx; }
    if (R - L < minSz) {
      if (mode === 'e' || mode === 'ne' || mode === 'se') L = R - minSz; else R = L + minSz;
    }
    if (B - T < minSz) {
      if (mode === 's' || mode === 'se' || mode === 'sw') T = B - minSz; else B = T + minSz;
    }
    p.x0 = L;
    p.y0 = T;
    p.x1 = R;
    p.y1 = B;
    if (p.kind === 'bitmap' && p.blobResizeBase && mode !== 'rotate' && mode !== 'move' && mode !== 'heartDip') {
      var nw = Math.max(4, Math.round(Math.abs(p.x1 - p.x0)));
      var nh = Math.max(4, Math.round(Math.abs(p.y1 - p.y0)));
      var src = p.blobResizeBase;
      var tmp = document.createElement('canvas');
      tmp.width = nw;
      tmp.height = nh;
      tmp.getContext('2d').drawImage(src, 0, 0, src.width, src.height, 0, 0, nw, nh);
      p.blobCanvas = tmp;
    }
  }

  function fixPendingShape() {
    if (!pendingShape) return;
    var p = pendingShape;
    ctx.putImageData(p.baseSnapshot, 0, 0);
    var bx = Math.min(p.x0, p.x1), bw = Math.abs(p.x1 - p.x0);
    var by = Math.min(p.y0, p.y1), bh = Math.abs(p.y1 - p.y0);
    var rcx = bx + bw / 2, rcy = by + bh / 2;
    var hd = p.kind === 'heart' ? p.heartDip : undefined;
    ctx.save();
    ctx.translate(rcx, rcy);
    ctx.rotate(p.rotation || 0);
    ctx.translate(-rcx, -rcy);
    if (p.kind === 'bitmap' && p.blobCanvas) {
      ctx.drawImage(p.blobCanvas, bx, by);
    } else {
      drawShapeWithCurrentStyle(ctx, p.kind, p.x0, p.y0, p.x1, p.y1, hd);
    }
    ctx.restore();
    pendingShape = null;
    tf = null;
    canvas.style.cursor = '';
    refreshShapeBars();
    recordHistoryAfterEdit();
    updateUndoButton();
  }

  function cancelPendingShape() {
    if (!pendingShape) return;
    var p = pendingShape;
    if (p.kind === 'bitmap' && p.fullUndoSnapshot) {
      ctx.putImageData(p.fullUndoSnapshot, 0, 0);
    } else {
      ctx.putImageData(p.baseSnapshot, 0, 0);
    }
    pendingShape = null;
    tf = null;
    canvas.style.cursor = '';
    refreshShapeBars();
    updateDraftStatus();
    updateUndoButton();
    scheduleExpandedDraftSave();
  }

  function drawCreatePreview(x, y) {
    if (!shapeBaseImage) return;
    ctx.putImageData(shapeBaseImage, 0, 0);
    var hd = tool === 'heart' ? 0.1 : undefined;
    drawShapeWithCurrentStyle(ctx, tool, startX, startY, x, y, hd);
  }

  function cursorForResizeHandle(h) {
    var map = { nw: 'nwse-resize', n: 'n-resize', ne: 'nesw-resize', e: 'e-resize', se: 'nwse-resize', s: 's-resize', sw: 'nesw-resize', w: 'w-resize' };
    return map[h] || 'crosshair';
  }

  function updatePendingHoverCursor(e) {
    if (!pendingShape || tf) return;
    var p = canvasPointFromEvent(e);
    var hit = resolveHitPending(p.x, p.y);
    var cur = 'crosshair';
    if (hit === 'rotateReset') cur = 'pointer';
    else if (hit === 'rotate') cur = 'grab';
    else if (hit === 'heartDip') cur = 'ns-resize';
    else if (hit === 'move') cur = 'move';
    else if (hit) cur = cursorForResizeHandle(hit);
    canvas.style.cursor = cur;
  }

  function isShapeToolName(name) {
    return name === 'rect' || name === 'ellipse' || name === 'line' || name === 'triangle' ||
      name === 'star' || name === 'starVertical' || name === 'starMany' || name === 'heart' ||
      name === 'arrow' || name === 'arrow3d' || name === 'polygon';
  }

  function applyZoom() {
    var prev = zoomLabel.textContent || '';
    var next = Math.round(zoomScale * 100) + '%';
    var cw = canvas.width || 800;
    var ch = canvas.height || 450;
    zoomSizer.style.width = cw * zoomScale + 'px';
    zoomSizer.style.height = ch * zoomScale + 'px';
    zoomInner.style.transform = 'translate(' + viewPanX + 'px,' + viewPanY + 'px) scale(' + zoomScale + ')';
    zoomLabel.textContent = next;
    if (prev !== next) {
      zoomLabel.classList.remove('pulse');
      void zoomLabel.offsetWidth;
      zoomLabel.classList.add('pulse');
      setTimeout(function () { zoomLabel.classList.remove('pulse'); }, 240);
    }
  }

  function setZoomScale(nextScale, focalClient) {
    var old = zoomScale;
    var next = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, nextScale));
    var rect = stage.getBoundingClientRect();
    var mx = focalClient ? (focalClient.clientX - rect.left) : rect.width * 0.5;
    var my = focalClient ? (focalClient.clientY - rect.top) : rect.height * 0.5;
    var contentX = stage.scrollLeft + mx;
    var contentY = stage.scrollTop + my;
    var ratio = old > 1e-9 ? (next / old) : 1;
    zoomScale = next;
    applyZoom();
    requestAnimationFrame(function () {
      stage.scrollLeft = contentX * ratio - mx;
      stage.scrollTop = contentY * ratio - my;
    });
    userMovedView = true;
  }

  function centerCanvasInStage() {
    stage.scrollLeft = Math.max(0, (stage.scrollWidth - stage.clientWidth) / 2);
    stage.scrollTop = Math.max(0, (stage.scrollHeight - stage.clientHeight) / 2);
  }

  function canvasPointFromEvent(e) {
    var rect = canvas.getBoundingClientRect();
    var x = (e.clientX - rect.left) * (canvas.width / rect.width);
    var y = (e.clientY - rect.top) * (canvas.height / rect.height);
    return {
      x: Math.max(0, Math.min(canvas.width, x)),
      y: Math.max(0, Math.min(canvas.height, y))
    };
  }

  function setStageCursor() {
    if (panning) {
      stage.style.cursor = 'grabbing';
      canvas.style.cursor = 'grabbing';
      return;
    }
    if (spacePanDown) {
      stage.style.cursor = 'grab';
      canvas.style.cursor = 'grab';
      return;
    }
    stage.style.cursor = '';
    canvas.style.cursor = '';
    if (tool === 'pick' && !pendingShape) {
      canvas.style.cursor = 'pointer';
      return;
    }
    if (tool === 'eraser') {
      stage.style.cursor = 'cell';
      canvas.style.cursor = 'cell';
      return;
    }
    if (tool === 'fill') {
      canvas.style.cursor = 'crosshair';
      return;
    }
    if (tool === 'pipette') {
      canvas.style.cursor = 'crosshair';
      return;
    }
    if (tool === 'pen' || isShapeToolName(tool)) {
      canvas.style.cursor = 'crosshair';
      return;
    }
    canvas.style.cursor = 'default';
  }

  function beginPan(e) {
    e.preventDefault();
    userMovedView = true;
    panning = true;
    panX = e.clientX; panY = e.clientY;
    setStageCursor();
    document.addEventListener('mousemove', onPanMove);
    window.addEventListener('mouseup', endPan);
  }
  function onPanMove(e) {
    if (!panning) return;
    var dx = e.clientX - panX, dy = e.clientY - panY;
    panX = e.clientX; panY = e.clientY;
    viewPanX += dx;
    viewPanY += dy;
    applyZoom();
  }
  function endPan() {
    panning = false;
    document.removeEventListener('mousemove', onPanMove);
    window.removeEventListener('mouseup', endPan);
    setStageCursor();
  }

  function strokeLine(x0, y0, x1, y1, erase) {
    var size = effectiveBrushSizeForStroke();
    ctx.save();
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = toolColor.value;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'pen' && drawMode === 'brush' && !erase) {
      ctx.shadowBlur = size * 0.8;
      ctx.shadowColor = toolColor.value;
    }
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.restore();
  }

  function onCanvasDown(e) {
    if (e.button === 1) { beginPan(e); return; }
    if (e.button !== 0) return;
    if (spacePanDown) { beginPan(e); return; }
    if (pendingShape) {
      var p = canvasPointFromEvent(e);
      var hit = resolveHitPending(p.x, p.y);
      if (hit === 'rotateReset') {
        e.preventDefault();
        pendingShape.rotation = 0;
        renderPendingShape();
        return;
      }
      if (hit === 'rotate') {
        e.preventDefault();
        tf = { mode: 'rotate' };
        return;
      }
      if (hit === 'heartDip') {
        e.preventDefault();
        tf = { mode: 'heartDip' };
        return;
      }
      if (hit === 'move') {
        e.preventDefault();
        tf = {
          mode: 'move',
          sx: p.x, sy: p.y,
          ox0: pendingShape.x0, oy0: pendingShape.y0,
          ox1: pendingShape.x1, oy1: pendingShape.y1
        };
        return;
      }
      var resizeModes = { nw: 1, n: 1, ne: 1, e: 1, se: 1, s: 1, sw: 1, w: 1 };
      if (hit && resizeModes[hit]) {
        e.preventDefault();
        var bb = getPendingBoundsObj(pendingShape);
        if (pendingShape.kind === 'bitmap') {
          pendingShape.blobResizeBase = cloneCanvas(pendingShape.blobCanvas);
        }
        tf = {
          mode: hit,
          mmx: p.x, mmy: p.y,
          startL: bb.left, startR: bb.right, startT: bb.top, startB: bb.bottom
        };
        return;
      }
      statusEl.textContent = 'Сначала зафиксируйте или отмените фигуру (кнопки над холстом).';
      return;
    }
    if (tool === 'curve') {
      statusEl.textContent = 'Кривая — пока только в основной вкладке редактора.';
      return;
    }
    if (tool === 'fill') {
      e.preventDefault();
      var fpt = canvasPointFromEvent(e);
      performExpandedFillAt(fpt.x, fpt.y);
      return;
    }
    if (tool === 'pick') {
      e.preventDefault();
      var pickPt = canvasPointFromEvent(e);
      beginBlobPickFromCanvas(pickPt.x, pickPt.y);
      return;
    }
    if (tool === 'pipette') {
      e.preventDefault();
      var pipPt = canvasPointFromEvent(e);
      var pixX = Math.floor(pipPt.x);
      var pixY = Math.floor(pipPt.y);
      if (pixX < 0 || pixX >= canvas.width || pixY < 0 || pixY >= canvas.height) return;
      var pd = ctx.getImageData(pixX, pixY, 1, 1).data;
      var phex = expandedRgbToHex(pd[0], pd[1], pd[2]);
      if (toolColor) toolColor.value = phex;
      statusEl.textContent = 'Пипетка: цвет кисти ' + phex;
      scheduleExpandedDraftSave();
      return;
    }
    e.preventDefault();
    if (tool === 'pen' || tool === 'eraser') ensureHistoryReady();
    if (isShapeToolName(tool)) ensureHistoryReady();
    isDrawing = true;
    var pt = canvasPointFromEvent(e);
    startX = pt.x; startY = pt.y; lastX = pt.x; lastY = pt.y;
    if (isShapeToolName(tool)) {
      shapeBaseImage = cloneImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
    } else {
      shapeBaseImage = null;
      strokeLine(pt.x, pt.y, pt.x + 0.01, pt.y + 0.01, tool === 'eraser');
    }
  }

  function onCanvasMove(e) {
    lastAltKey = !!e.altKey;
    if (tf && pendingShape) {
      var p = canvasPointFromEvent(e);
      applyTransformMove(p.x, p.y);
      renderPendingShape();
      return;
    }
    if (pendingShape) {
      updatePendingHoverCursor(e);
      return;
    }
    if (!isDrawing) return;
    var p = canvasPointFromEvent(e);
    if (tool === 'pen' || tool === 'eraser') {
      strokeLine(lastX, lastY, p.x, p.y, tool === 'eraser');
      lastX = p.x; lastY = p.y;
      return;
    }
    if (isShapeToolName(tool)) {
      drawCreatePreview(p.x, p.y);
    }
  }

  function onGlobalMove(e) {
    lastAltKey = !!e.altKey;
    if (tf && pendingShape) {
      var p = canvasPointFromEvent(e);
      applyTransformMove(p.x, p.y);
      renderPendingShape();
      return;
    }
    if (isDrawing && isShapeToolName(tool) && !pendingShape) {
      var p2 = canvasPointFromEvent(e);
      drawCreatePreview(p2.x, p2.y);
    }
  }

  function onGlobalUp(e) {
    if (tf) {
      tf = null;
      if (pendingShape) renderPendingShape();
      return;
    }
    if (!isDrawing) return;
    var p = canvasPointFromEvent(e);
    var t = tool;
    if (isShapeToolName(t)) {
      var dx = Math.abs(p.x - startX);
      var dy = Math.abs(p.y - startY);
      if (dx + dy < 4) {
        ctx.putImageData(shapeBaseImage, 0, 0);
      } else {
        pendingShape = {
          kind: t,
          x0: startX, y0: startY, x1: p.x, y1: p.y,
          baseSnapshot: cloneImageData(shapeBaseImage),
          rotation: 0,
          heartDip: t === 'heart' ? 0.1 : 0
        };
        renderPendingShape();
        refreshShapeBars();
        updateDraftStatus();
        updateUndoButton();
      }
      shapeBaseImage = null;
    } else if (t === 'pen' || t === 'eraser') {
      recordHistoryAfterEdit();
    }
    isDrawing = false;
  }

  function setShapeMode(nextMode) {
    shapeMode = nextMode;
    if (barShapeStroke) barShapeStroke.classList.toggle('active', shapeMode === 'stroke');
    if (barShapeFill) barShapeFill.classList.toggle('active', shapeMode === 'fill');
    if (shapeFrameGroup) shapeFrameGroup.classList.toggle('dimmed', shapeMode === 'stroke');
    if (pendingShape) renderPendingShape();
  }

  function setTool(nextTool) {
    if (nextTool === 'curve') {
      statusEl.textContent = 'Кривая — пока только в основной вкладке редактора.';
      return;
    }
    if (pendingShape && nextTool !== tool) {
      statusEl.textContent = 'Сначала зафиксируйте или отмените фигуру.';
      return;
    }
    tool = nextTool;
    toolButtons.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tool') === tool); });
    if (fillToolOptionsRow) fillToolOptionsRow.style.display = tool === 'fill' ? 'flex' : 'none';
    if (expandedBrushColorRow) {
      var hlBrush = tool === 'fill' || tool === 'pen' || tool === 'eraser' || isShapeToolName(tool);
      expandedBrushColorRow.classList.toggle('expanded-fill-active-highlight', hlBrush);
    }
    if (tool === 'fill') refreshExpandedFillGradientUi();
    setStageCursor();
    refreshShapeBars();
  }

  function setViewMode(nextMode) {
    viewMode = nextMode === 'layer' ? 'layer' : 'composite';
    viewLayerBtn.classList.toggle('active', viewMode === 'layer');
    viewCompositeBtn.classList.toggle('active', viewMode === 'composite');
    if (!hasUnsavedChanges()) {
      var src = viewMode === 'layer' ? (lastLayerPng || lastCompositePng) : (lastCompositePng || lastLayerPng);
      if (src) {
        var im = new Image();
        im.onload = function () {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
          resetHistoryFromCanvas();
        };
        im.src = src;
      }
    }
  }

  function applyIncomingEditorState(state) {
    if (!state || typeof state !== 'object') return;
    if (pendingShape) return;
    if (typeof state.brushColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.brushColor)) toolColor.value = state.brushColor;
    if (typeof state.brushSize === 'number' && isFinite(state.brushSize)) {
      toolSize.value = String(Math.max(1, Math.min(50, Math.round(state.brushSize))));
      toolSizeVal.textContent = toolSize.value;
    }
    if (state.shapeFillMode === 'fill' || state.shapeFillMode === 'stroke') setShapeMode(state.shapeFillMode);
    if (typeof state.shapeEditColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.shapeEditColor) && shapeEditFillColor) shapeEditFillColor.value = state.shapeEditColor;
    if (typeof state.shapeEditStrokeColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.shapeEditStrokeColor) && shapeEditStrokeColor) shapeEditStrokeColor.value = state.shapeEditStrokeColor;
    if (typeof state.shapeEditStrokeWidth === 'number' && isFinite(state.shapeEditStrokeWidth) && shapeEditStrokeWidth) {
      shapeEditStrokeWidth.value = String(Math.max(1, Math.min(24, Math.round(state.shapeEditStrokeWidth))));
    }
    if (state.drawMode === 'brush' || state.drawMode === 'pencil' || state.drawMode === 'pen') setDrawMode(state.drawMode);
    if (typeof state.shapeGradientEnabled === 'boolean' && shapeGradientEnable) shapeGradientEnable.checked = state.shapeGradientEnabled;
    if (typeof state.shapeGradientColor2 === 'string' && /^#[0-9a-fA-F]{6}$/i.test(state.shapeGradientColor2) && shapeGradientColor2) {
      shapeGradientColor2.value = state.shapeGradientColor2;
    }
    if (typeof state.fillToolGradient === 'boolean' && fillGradientEnable) fillGradientEnable.checked = state.fillToolGradient;
    if (typeof state.fillToolGradientColor2 === 'string' && /^#[0-9a-fA-F]{6}$/i.test(state.fillToolGradientColor2) && fillGradientColor2) {
      fillGradientColor2.value = state.fillToolGradientColor2;
    }
    if (typeof state.fillToolGradientRadial === 'boolean' && fillGradientRadial) fillGradientRadial.checked = state.fillToolGradientRadial;
    if (typeof state.fillTolerance === 'number' && isFinite(state.fillTolerance) && fillToleranceInput) {
      fillToleranceInput.value = String(Math.max(0, Math.min(150, Math.round(state.fillTolerance))));
    }
    if (typeof state.fillUseOpacityRegion === 'boolean' && fillOpacityRegion) fillOpacityRegion.checked = state.fillUseOpacityRegion;
    if (typeof state.fillFollowGradient === 'boolean' && fillFollowGradient) fillFollowGradient.checked = state.fillFollowGradient;
    refreshExpandedFillGradientUi();
    if (typeof state.tool === 'string' && state.tool.length) {
      if (state.tool === 'pick' || state.tool === 'hand') setTool('pick');
      else if (state.tool === 'pipette') setTool('pipette');
      else if (state.tool === 'pen' || state.tool === 'eraser' || state.tool === 'fill' || isShapeToolName(state.tool)) setTool(state.tool);
    }
  }

  function commitAndClose(kind, channel, sessionId) {
    allowUnloadWithoutPrompt = true;
    expandedCanvasDirtyHint = false;
    clearExpandedDraft();
    if (pendingShape) {
      if (kind === 'close-no-save') cancelPendingShape();
      else fixPendingShape();
    }
    if (kind === 'close-no-save') {
      channel.postMessage({ type: 'close-no-save', sessionId: sessionId, ts: Date.now() });
    } else if (kind === 'save-new') {
      channel.postMessage({ type: 'save-new-and-close', sessionId: sessionId, png: canvas.toDataURL('image/png'), targetMode: viewMode, ts: Date.now() });
    } else {
      channel.postMessage({ type: 'apply-edit-and-close', sessionId: sessionId, png: canvas.toDataURL('image/png'), targetMode: viewMode, ts: Date.now() });
    }
    try { channel.postMessage({ type: 'lock-release', sessionId: sessionId, ts: Date.now() }); } catch (err) {}
    window.close();
  }

  if (typeof BroadcastChannel === 'undefined') {
    statusEl.textContent = 'BroadcastChannel не поддерживается в браузере';
    return;
  }

  var sessionId = 'exp-' + Math.random().toString(36).slice(2);
  var channel = new BroadcastChannel(CHANNEL_NAME);

  applyZoom();
  setTool('pick');
  setShapeMode('stroke');
  if (brushModeButtons.length) setDrawMode(drawMode);
  if (toolSizeVal) toolSizeVal.textContent = toolSize.value;
  if (fillToolOptionsRow) fillToolOptionsRow.style.display = tool === 'fill' ? 'flex' : 'none';
  if (expandedBrushColorRow) {
    var hl0 = tool === 'fill' || tool === 'pen' || tool === 'eraser' || tool === 'pipette' || isShapeToolName(tool);
    expandedBrushColorRow.classList.toggle('expanded-fill-active-highlight', hl0);
  }
  refreshExpandedFillGradientUi();
  refreshShapeBars();

  if (btnUndo) btnUndo.addEventListener('click', function () { undoLast(); });
  btnZoomIn.addEventListener('click', function () { setZoomScale(zoomScale * ZOOM_STEP, null); });
  btnZoomOut.addEventListener('click', function () { setZoomScale(zoomScale / ZOOM_STEP, null); });
  btnZoomReset.addEventListener('click', function () {
    userMovedView = false;
    viewPanX = 0;
    viewPanY = 0;
    setZoomScale(1, null);
    requestAnimationFrame(centerCanvasInStage);
  });
  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    var z = e.deltaY > 0 ? zoomScale / ZOOM_STEP : zoomScale * ZOOM_STEP;
    setZoomScale(z, { clientX: e.clientX, clientY: e.clientY });
  }, { passive: false });
  window.addEventListener('resize', function () { if (!panning && !userMovedView) requestAnimationFrame(centerCanvasInStage); });

  toolButtons.forEach(function (btn) {
    btn.addEventListener('click', function () { setTool(btn.getAttribute('data-tool')); });
  });
  brushModeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setDrawMode(btn.getAttribute('data-draw-mode') || 'brush');
      scheduleExpandedDraftSave();
    });
  });
  if (barShapeStroke) barShapeStroke.addEventListener('click', function () { setShapeMode('stroke'); });
  if (barShapeFill) barShapeFill.addEventListener('click', function () { setShapeMode('fill'); });
  if (shapeEditFillColor) shapeEditFillColor.addEventListener('input', function () { if (pendingShape) renderPendingShape(); scheduleExpandedDraftSave(); });
  if (shapeEditStrokeColor) shapeEditStrokeColor.addEventListener('input', function () { if (pendingShape) renderPendingShape(); scheduleExpandedDraftSave(); });
  if (shapeEditStrokeWidth) shapeEditStrokeWidth.addEventListener('input', function () { if (pendingShape) renderPendingShape(); scheduleExpandedDraftSave(); });
  if (shapeGradientEnable) shapeGradientEnable.addEventListener('change', function () { if (pendingShape) renderPendingShape(); scheduleExpandedDraftSave(); });
  if (shapeGradientColor2) shapeGradientColor2.addEventListener('input', function () { if (pendingShape) renderPendingShape(); scheduleExpandedDraftSave(); });
  if (fillGradientEnable) fillGradientEnable.addEventListener('change', function () { refreshExpandedFillGradientUi(); scheduleExpandedDraftSave(); });
  if (fillGradientColor2) fillGradientColor2.addEventListener('input', function () { scheduleExpandedDraftSave(); });
  if (fillGradientRadial) fillGradientRadial.addEventListener('change', function () { scheduleExpandedDraftSave(); });
  if (fillOpacityRegion) {
    fillOpacityRegion.addEventListener('change', function () {
      if (fillOpacityRegion.checked && fillFollowGradient && fillFollowGradient.checked) fillFollowGradient.checked = false;
      refreshExpandedFillGradientUi();
      scheduleExpandedDraftSave();
    });
  }
  if (fillFollowGradient) {
    fillFollowGradient.addEventListener('change', function () {
      if (fillFollowGradient.checked && fillOpacityRegion && fillOpacityRegion.checked) fillOpacityRegion.checked = false;
      refreshExpandedFillGradientUi();
      scheduleExpandedDraftSave();
    });
  }
  if (fillToleranceInput) fillToleranceInput.addEventListener('input', function () { refreshExpandedFillGradientUi(); scheduleExpandedDraftSave(); });

  viewLayerBtn.addEventListener('click', function () { setViewMode('layer'); scheduleExpandedDraftSave(); });
  viewCompositeBtn.addEventListener('click', function () { setViewMode('composite'); scheduleExpandedDraftSave(); });
  toolSize.addEventListener('input', function () {
    toolSizeVal.textContent = toolSize.value;
    if (pendingShape) renderPendingShape();
    scheduleExpandedDraftSave();
  });
  if (toolColor) toolColor.addEventListener('input', function () { scheduleExpandedDraftSave(); });
  if (btnDraftRestore) {
    btnDraftRestore.addEventListener('click', function () {
      var raw = null;
      try { raw = localStorage.getItem(EXPANDED_AUTOSAVE_KEY); } catch (e) {}
      if (!raw) return;
      var payload = null;
      try { payload = JSON.parse(raw); } catch (e2) { return; }
      if (!payload || !payload.png) return;
      var im = new Image();
      im.onload = function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
        applyExpandedDraftMeta(payload);
        expandedCanvasDirtyHint = true;
        resetHistoryFromCanvas();
        expandedDraftRestoreDismissed = true;
        hideDraftRestoreBanner();
        updateDraftStatus();
        updateUndoButton();
        scheduleExpandedDraftSave();
        statusEl.textContent = 'Черновик восстановлен из автосохранения';
      };
      im.src = payload.png;
    });
  }
  if (btnDraftRestoreDismiss) {
    btnDraftRestoreDismiss.addEventListener('click', function () {
      expandedDraftRestoreDismissed = true;
      hideDraftRestoreBanner();
    });
  }

  if (btnPendingFix) btnPendingFix.addEventListener('click', function () { fixPendingShape(); });
  if (btnPendingCancel) btnPendingCancel.addEventListener('click', function () { cancelPendingShape(); });

  btnOpenTools.addEventListener('click', function () { toolPanel.classList.toggle('hidden'); returnMenu.classList.add('hidden'); });
  btnReturnProject.addEventListener('click', function () { returnMenu.classList.toggle('hidden'); toolPanel.classList.add('hidden'); });
  btnFullscreen.addEventListener('click', function () {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen().catch(function () {});
  });
  btnApplyClose.addEventListener('click', function () { commitAndClose('apply', channel, sessionId); });
  btnCloseNoSave.addEventListener('click', function () { commitAndClose('close-no-save', channel, sessionId); });
  btnSaveNew.addEventListener('click', function () { commitAndClose('save-new', channel, sessionId); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.top-btn') && !e.target.closest('#return-menu')) returnMenu.classList.add('hidden');
    if (!e.target.closest('.top-btn') && !e.target.closest('#tool-panel')) {
      if (e.target !== btnOpenTools) toolPanel.classList.add('hidden');
    }
  });

  stage.addEventListener('mousedown', function (e) {
    if (!spacePanDown || e.button !== 0) return;
    if (e.target.closest && e.target.closest('#view-canvas')) return;
    beginPan(e);
  });

  canvas.addEventListener('mousedown', onCanvasDown);
  canvas.addEventListener('mousemove', onCanvasMove);
  window.addEventListener('mousemove', onGlobalMove);
  window.addEventListener('mouseup', onGlobalUp);

  window.addEventListener('keydown', function (e) {
    if (e.code === 'Space' && !e.repeat) {
      var t = e.target;
      var tag = t && t.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && tag !== 'BUTTON') {
        spacePanDown = true;
        e.preventDefault();
        setStageCursor();
      }
    }
    if (e.key === 'Escape' && pendingShape) {
      e.preventDefault();
      cancelPendingShape();
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space') {
      spacePanDown = false;
      setStageCursor();
    }
  });

  channel.addEventListener('message', function (ev) {
    var data = ev && ev.data ? ev.data : null;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'lock-granted' && data.sessionId === sessionId) {
      statusEl.textContent = draftDirty ? 'Черновик изменён' : 'Связь активна';
      updateUndoButton();
      return;
    }
    if (data.type !== 'frame' || !data.png) return;
    if (data.state) applyIncomingEditorState(data.state);
    lastCompositePng = data.png || '';
    lastLayerPng = data.layerPng || '';
    if (hasUnsavedChanges()) return;
    var img = new Image();
    img.onload = function () {
      if (typeof data.width === 'number' && typeof data.height === 'number' && data.width > 0 && data.height > 0) {
        if (canvas.width !== data.width || canvas.height !== data.height) {
          canvas.width = data.width;
          canvas.height = data.height;
        }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      zoomInner.style.width = canvas.width + 'px';
      zoomInner.style.height = canvas.height + 'px';
      viewPanX = 0;
      viewPanY = 0;
      applyZoom();
      resetHistoryFromCanvas();
      expandedCanvasDirtyHint = false;
      maybeOfferDraftRestore();
      statusEl.textContent = 'Связь активна';
      if (!hasCenteredOnce || !userMovedView) {
        hasCenteredOnce = true;
        requestAnimationFrame(function () { centerCanvasInStage(); setTimeout(centerCanvasInStage, 40); });
      }
    };
    img.src = viewMode === 'layer' ? (data.layerPng || data.png) : data.png;
  });

  channel.postMessage({ type: 'lock-acquire', sessionId: sessionId, ts: Date.now() });
  channel.postMessage({ type: 'request-frame', ts: Date.now() });
  var lockHeartbeat = setInterval(function () {
    channel.postMessage({ type: 'lock-heartbeat', sessionId: sessionId, ts: Date.now() });
  }, 1200);
  window.addEventListener('focus', function () {
    channel.postMessage({ type: 'lock-acquire', sessionId: sessionId, ts: Date.now() });
    channel.postMessage({ type: 'request-frame', ts: Date.now() });
  });

  window.addEventListener('beforeunload', function (e) {
    if (allowUnloadWithoutPrompt || !hasUnsavedChanges()) return;
    e.preventDefault();
    e.returnValue = 'Есть несохранённые изменения на холсте.';
  });

  window.addEventListener('pagehide', function () {
    try { channel.postMessage({ type: 'lock-release', sessionId: sessionId, ts: Date.now() }); } catch (err) {}
    clearInterval(lockHeartbeat);
  });
})();
