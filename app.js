/**
 * Редактор мультиков — продвинутая версия
 * Слои, кисть/ластик, цвет/толщина, экспорт GIF/видео, звук
 */

(function () {
  'use strict';

  const canvas = document.getElementById('canvas');
  const ctx = (function () {
    try {
      return canvas.getContext('2d', { alpha: false, desynchronized: true });
    } catch (e0) {
      return canvas.getContext('2d');
    }
  })();
  try {
    ctx.imageSmoothingEnabled = false;
  } catch (e1) {}
  const framesContainer = document.getElementById('frames');
  const playhead = document.getElementById('playhead');
  const frameCountEl = document.getElementById('frame-count');
  const btnPlay = document.getElementById('btn-play');
  const btnPause = document.getElementById('btn-pause');
  const btnAddFrame = document.getElementById('btn-add-frame');
  const fpsInput = document.getElementById('fps');
  const toolBrushMain = document.getElementById('tool-brush-main');
  const toolBrushLabel = document.getElementById('tool-brush-label');
  const brushSubmenu = document.getElementById('brush-submenu');
  const toolShapeMain = document.getElementById('tool-shape-main');
  const toolShapeLabel = document.getElementById('tool-shape-label');
  const shapeSubmenu = document.getElementById('shape-submenu');
  const toolFill = document.getElementById('tool-fill');
  const toolRemoveBg = document.getElementById('tool-remove-bg');
  const toolCut = document.getElementById('tool-cut');
  const toolEraser = document.getElementById('tool-eraser');
  const toolPipette = document.getElementById('tool-pipette');
  const toolPick = document.getElementById('tool-pick');
  const btnPickScanAll = document.getElementById('btn-pick-scan-all');
  const pickToolHintEl = document.getElementById('pick-tool-hint');
  const removeBgOptions = document.getElementById('remove-bg-options');
  const cutOptions = document.getElementById('cut-options');
  const removeBgToleranceInput = document.getElementById('remove-bg-tolerance');
  const removeBgToleranceValueEl = document.getElementById('remove-bg-tolerance-value');
  const canvasPreview = document.getElementById('canvas-preview');
  const shapeFillModeEl = document.getElementById('shape-fill-mode');
  const shapeFillStrokeBtn = document.getElementById('shape-fill-stroke');
  const shapeFillFillBtn = document.getElementById('shape-fill-fill');
  const btnUndo = document.getElementById('btn-undo');
  const btnClearFrame = document.getElementById('btn-clear-frame');
  const btnInsertPrevFrame = document.getElementById('btn-insert-prev-frame');
  const brushColor = document.getElementById('brush-color');
  const brushOpacityInput = document.getElementById('brush-opacity');
  const brushOpacityValueEl = document.getElementById('brush-opacity-value');
  const brushSize = document.getElementById('brush-size');
  const brushSizeValue = document.getElementById('brush-size-value');
  const layersList = document.getElementById('layers-list');
  const btnAddLayer = document.getElementById('btn-add-layer');
  const audioFileInput = document.getElementById('audio-file');
  const btnLoadAudio = document.getElementById('btn-load-audio');
  const btnRecordVoice = document.getElementById('btn-record-voice');
  const audioNameEl = document.getElementById('audio-name');
  const audioInputSelect = document.getElementById('audio-input-select');
  const btnRefreshMics = document.getElementById('btn-refresh-mics');
  const btnExportGif = document.getElementById('btn-export-gif');
  const btnExportVideo = document.getElementById('btn-export-video');
  const exportStatus = document.getElementById('export-status');
  const exportStatusMsg = document.getElementById('export-status-msg');
  let exportStatusHideTimer = null;
  function clearExportStatusHideTimer() {
    if (exportStatusHideTimer) {
      clearTimeout(exportStatusHideTimer);
      exportStatusHideTimer = null;
    }
  }
  function dismissExportStatusToast() {
    clearExportStatusHideTimer();
    if (exportStatus) exportStatus.classList.add('hidden');
  }
  function scheduleExportStatusHide(ms) {
    clearExportStatusHideTimer();
    exportStatusHideTimer = setTimeout(function () {
      exportStatusHideTimer = null;
      if (exportStatus) exportStatus.classList.add('hidden');
    }, ms);
  }
  const correctionPanel = document.getElementById('correction-panel');
  const rotateAngleInput = document.getElementById('rotate-angle');
  const btnApplyRotate = document.getElementById('btn-apply-rotate');
  const colorFromInput = document.getElementById('color-from');
  const colorToInput = document.getElementById('color-to');
  const btnPipetteFrom = document.getElementById('btn-pipette-from');
  const colorToleranceInput = document.getElementById('color-tolerance');
  const toleranceValueEl = document.getElementById('tolerance-value');
  const toleranceSliderWrap = document.getElementById('tolerance-slider-wrap');
  const btnToleranceToggle = document.getElementById('btn-tolerance-toggle');
  const btnReplaceColor = document.getElementById('btn-replace-color');
  const replaceOpacityInput = document.getElementById('replace-opacity');
  const replaceOpacityValueEl = document.getElementById('replace-opacity-value');
  const colorPickerModal = document.getElementById('color-picker-modal');
  const colorModalInput = document.getElementById('color-modal-input');
  const colorModalPreview = document.getElementById('color-modal-preview');
  const colorModalTitle = document.getElementById('color-modal-title');
  const paletteSwatches = document.getElementById('palette-swatches');
  const colorModalAddPalette = document.getElementById('color-modal-add-palette');
  const colorModalOk = document.getElementById('color-modal-ok');
  const colorModalCancel = document.getElementById('color-modal-cancel');
  const brushColorSwatch = document.getElementById('brush-color-swatch');
  const colorFromSwatch = document.getElementById('color-from-swatch');
  const colorToSwatch = document.getElementById('color-to-swatch');
  const canvasArea = document.getElementById('canvas-area');
  const canvasGlowBtns = document.querySelectorAll('.canvas-glow-btn');
  const curveApplyBar = document.getElementById('curve-apply-bar');
  const btnCurveApply = document.getElementById('btn-curve-apply');
  const btnCurveCancel = document.getElementById('btn-curve-cancel');
  const curveInstructionToast = document.getElementById('curve-instruction-toast');
  const shapeFixBar = document.getElementById('shape-fix-bar');
  const btnShapeFix = document.getElementById('btn-shape-fix');
  const btnShapeCancel = document.getElementById('btn-shape-cancel');
  const shapeEditTools = document.getElementById('shape-edit-tools');
  const shapeEditStrokeBtn = document.getElementById('shape-edit-stroke');
  const shapeEditFillBtn = document.getElementById('shape-edit-fill');
  const shapeEditFillOnlyBtn = document.getElementById('shape-edit-fill-only');
  const shapeEditColorInput = document.getElementById('shape-edit-color');
  const shapeEditOpacityInput = document.getElementById('shape-edit-opacity');
  const shapeEditOpacityValue = document.getElementById('shape-edit-opacity-value');
  const shapeEditStrokeWidthInput = document.getElementById('shape-edit-stroke-width');
  const shapeEditStrokeColorInput = document.getElementById('shape-edit-stroke-color');
  const shapeGradientEnableInput = document.getElementById('shape-gradient-enable');
  const shapeGradientColor2Input = document.getElementById('shape-gradient-color2');
  const fillToolExtra = document.getElementById('fill-tool-extra');
  const fillGradientEnableInput = document.getElementById('fill-gradient-enable');
  const fillGradientColor2Input = document.getElementById('fill-gradient-color2');
  const fillGradientRadialInput = document.getElementById('fill-gradient-radial');
  const fillToleranceInput = document.getElementById('fill-tolerance');
  const fillToleranceValueEl = document.getElementById('fill-tolerance-value');
  const fillOpacityInput = document.getElementById('fill-opacity');
  const fillOpacityValueEl = document.getElementById('fill-opacity-value');
  const fillOpacityRegionInput = document.getElementById('fill-opacity-region');
  const fillFollowGradientInput = document.getElementById('fill-follow-gradient');
  const fillToolExtraHomeParent = fillToolExtra ? fillToolExtra.parentElement : null;
  const fillToolExtraHomeNextSibling = fillToolExtra ? fillToolExtra.nextSibling : null;
  const btnShapeDuplicate = document.getElementById('btn-shape-duplicate');
  const shapeCompassTooltipEl = document.getElementById('shape-compass-tooltip');
  const shapeInstructionToast = document.getElementById('shape-instruction-toast');
  const canvasViewport = document.getElementById('canvas-viewport');
  const canvasZoomSizer = document.getElementById('canvas-zoom-sizer');
  const canvasZoomInner = document.getElementById('canvas-zoom-inner');
  const canvasZoomLabel = document.getElementById('canvas-zoom-label');
  const btnCanvasZoomIn = document.getElementById('btn-canvas-zoom-in');
  const btnCanvasZoomOut = document.getElementById('btn-canvas-zoom-out');
  const btnCanvasZoomReset = document.getElementById('btn-canvas-zoom-reset');
  const btnCanvasHint = document.getElementById('btn-canvas-hint');
  const btnCanvasExpand = document.getElementById('btn-canvas-expand');
  const expandedLockBanner = document.getElementById('expanded-lock-banner');

  const W = canvas.width;
  const H = canvas.height;
  if (canvasPreview) {
    canvasPreview.width = W;
    canvasPreview.height = H;
    try {
      canvasPreview.getContext('2d').imageSmoothingEnabled = false;
    } catch (e2) {}
  }

  // Состояние
  let frames = []; // массив { layers: [ { name, visible, imageData } ] }
  let currentFrameIndex = 0;
  let currentLayerIndex = 0;
  let layerCanvases = []; // offscreen canvases для текущего кадра (по одному на слой)
  let isDrawing = false;
  let lastX = 0, lastY = 0;
  let tool = 'pen'; // 'pen' | 'eraser' | 'pipette' | 'pick' | 'shape' | 'fill' | 'removeBg' | 'cut'
  let fillToolExtraOpen = false; // доп-меню "Заливка": toggle по клику на кнопку
  let removeBgOptionsOpen = false; // доп-меню "Прозрачность": toggle по клику на кнопку
  let drawMode = 'brush'; // 'brush' | 'pencil' | 'pen' (при tool === 'pen')
  let shapeKind = 'rect'; // 'rect' | 'ellipse' | 'line' | 'star' | 'starVertical' | 'starMany' | ...
  let shapeFillMode = 'stroke'; // 'stroke' = только контур, 'fill' = контур и заливка, 'fillOnly' = заливка без рамки
  let shapeStartX = 0, shapeStartY = 0;
  let shapeEndX = 0, shapeEndY = 0;
  let shapePendingMove = false;
  let shapePendingIsDuplicate = false; // копия после «Размножить» — показываем крестик удаления клона
  let shapeMoving = false;
  let shapeResizing = false;
  let resizeHandle = ''; // 'nw'|'n'|'ne'|'e'|'se'|'s'|'sw'|'w'|'heartDip'|'rotate'
  let moveStartMouseX = 0, moveStartMouseY = 0, moveStartShapeStartX = 0, moveStartShapeStartY = 0, moveStartShapeEndX = 0, moveStartShapeEndY = 0;
  let lastPointerX = 0, lastPointerY = 0;
  /** Указатель над холстом — чтобы убрать кольцо кисти при mouseleave */
  let canvasPointerInside = false;
  let overlayPreviewRaf = null;
  let shapeHeartDip = 0.1; // смещение внутреннего уголка сердца по вертикали (в долях sy); >0 — ниже
  /** Выделенный с холста фрагмент (инструмент «Рука»), как мини-холст */
  let blobPickCanvas = null;
  /** Исходные пиксели выреза (без перекраски панели) — для заливки/контура и масштаба */
  let blobPickSourceCanvas = null;
  let blobResizeBaseCanvas = null;
  /** Прямоугольное вырезание/копия: не гоняем через applyBitmapShapeColorsFromSource (иначе сплошной прямоугольник = заливка цветом кисти). */
  let bitmapFragmentPreserveSource = false;
  /** Результат «Найти все области» на текущем слое (связные по α); только подсказка-оверлей */
  let pickScanRegions = [];
  const SHAPE_EDIT_STROKE_WIDTH_MAX = 50;
  const SHAPE_HANDLE_R = 6;
  const SHAPE_CLOSE_BTN_R = 12; // зона клика по крестику «убрать клон»
  const SHAPE_COMPASS_ARM = 44; // ручка поворота над фигурой (как в офисных редакторах)
  const SHAPE_COMPASS_DIAL_R = 32;
  const SHAPE_COMPASS_RING_HIT = 12;
  const SHAPE_COMPASS_KNOB_R = 14;
  const SHAPE_COMPASS_KNOB_HIT = 22;
  const SHAPE_COMPASS_RESET_R = 18;
  const SHAPE_COMPASS_STEM_HALF_W = 18;
  const SHAPE_ROT_SNAP_TO_AXES_RAD = 0.095; // ~5.4° — привязка к кратным 90° (Alt отключает)
  /** До ближайшей «ровной» оси: внутри этой дуги подсветка плавно нарастает 0→1 (smoothstep). */
  const SHAPE_ROT_ALIGN_GLOW_ZONE = 0.32; // ~18.3°
  let shapePendingRotation = 0; // рад: поворот вокруг центра габарита
  let shapeRotationGuideIntervalId = null; // «линейка» при повороте — пульсирующие оси через центр
  let shapeEditColor = '#7c6ef6'; // цвет заливки в режиме правки
  let shapeEditOpacity = 1; // непрозрачность заливки фигуры [0..1]
  let shapeEditStrokeColor = '#4c1d95'; // цвет контура (рамки) при фигуре с заливкой
  let shapeEditStrokeWidth = 2; // толщина контура при фигуре с заливкой (px)
  /* Кривая линия: прямая, затем 1–3 точки изгиба; перетаскивание в реальном времени */
  let curveState = ''; // '' | 'drawing' | 'hasLine' | 'hasOneBend' | 'hasTwoBends' | 'hasThreeBends' | 'draggingControl1' | 'draggingControl2' | 'draggingControl3'
  let curveStartX = 0, curveStartY = 0, curveEndX = 0, curveEndY = 0;
  let curveControl1X = 0, curveControl1Y = 0, curveControl2X = 0, curveControl2Y = 0, curveControl3X = 0, curveControl3Y = 0;
  let animationId = null;
  const UNDO_MAX = 30;
  let undoStacks = {}; // [frameIndex][layerIndex] = ImageData[]
  let pickingForReplaceColor = false; // пипетка для «исходный цвет»
  let currentColorTarget = null; // 'brush' | 'colorFrom' | 'colorTo'
  let canvasZoomScale = 1;
  const CANVAS_ZOOM_MIN = 0.25;
  const CANVAS_ZOOM_MAX = 4;
  const CANVAS_ZOOM_STEP = 1.12;

  const PALETTE_KEY = 'cartoon-editor-palette';
  const PALETTE_MAX = 16;
  const CANVAS_GLOW_KEY = 'cartoon-editor-canvas-glow';
  const PROJECT_KEY = 'cartoon-editor-project';
  const IDB_NAME = 'cartoon-editor-db';
  const IDB_STORE = 'projects';
  const IDB_KEY = 'current';
  const AUTOSAVE_PREV_KEYS = ['autosave-prev-1', 'autosave-prev-2', 'autosave-prev-3', 'autosave-prev-4', 'autosave-prev-5'];
  let lastAutosaveAt = 0;
  let autosaveStatusTimer = null;
  let saveProjectTimer = null;
  const SAVE_DEBOUNCE_MS = 400;
  /** Слияние слоёв на главный canvas не чаще одного раза за кадр (убирает лаги при движении мыши). */
  let compositeRafId = null;
  /** Переиспользуемый буфер при живом масштабе вырезанного bitmap — без createElement на каждый mousemove. */
  let bitmapScaleScratch = null;
  /** Один буфер для сборки превью кадра в таймлайне (слои как на основном холсте — через drawImage). */
  let timelineLayerScratch = null;
  let audioTracks = []; // [ { id, name, clips: [ { startTime, duration, buffer, mimeType, name } ] } ]
  let selectedAudioClip = null; // { trackIndex, clipIndex }
  let savedPalette = []; // массив hex-цветов
  let hasShownFirstDrawSurprise = false;
  let hasShownReplaceColorSurprise = false;
  let hasShownAddLayerSurprise = false;
  const appEl = document.getElementById('app');
  const DARK_THEMES = ['theme-terra', 'theme-strict-dark', 'theme-universal-warm', 'theme-universal-neutral'];
  function getCanvasBackgroundColor() {
    const el = appEl || document.body;
    const isDark = DARK_THEMES.some(function (t) { return el.classList.contains(t); });
    return isDark ? '#1a1830' : '#fff';
  }

  let canvasGlowLevel = 0;
  let canvasGlowPrimary = 'none';
  let canvasGlowSecondary = null; /* null = один цвет, иначе второй цвет для комбо */

  var GLOW_COLOR_RGB = {
    purple: '168, 85, 247',
    white: '255, 255, 255',
    blue: '100, 200, 255',
    red: '255, 100, 100',
    yellow: '255, 230, 120'
  };

  function applyCanvasGlow(primary, level, secondary) {
    if (!canvasArea) return;
    level = level === undefined ? canvasGlowLevel : level;
    secondary = secondary === undefined ? canvasGlowSecondary : secondary;
    if (primary === 'none') { level = 0; secondary = null; }
    canvasArea.classList.remove('canvas-glow-none', 'canvas-glow-combo');
    canvasArea.classList.remove('canvas-glow-purple', 'canvas-glow-white', 'canvas-glow-blue', 'canvas-glow-red', 'canvas-glow-yellow');
    canvasArea.classList.remove('canvas-glow-level-0', 'canvas-glow-level-1', 'canvas-glow-level-2', 'canvas-glow-level-3');
    canvasArea.style.removeProperty('--glow-primary-rgb');
    canvasArea.style.removeProperty('--glow-secondary-rgb');
    if (primary && primary !== 'none') {
      canvasGlowLevel = level;
      canvasGlowPrimary = primary;
      canvasGlowSecondary = secondary;
      if (secondary && secondary !== primary) {
        canvasArea.classList.add('canvas-glow-combo');
        canvasArea.classList.add('canvas-glow-level-' + level);
        canvasArea.style.setProperty('--glow-primary-rgb', GLOW_COLOR_RGB[primary] || GLOW_COLOR_RGB.purple);
        canvasArea.style.setProperty('--glow-secondary-rgb', GLOW_COLOR_RGB[secondary] || GLOW_COLOR_RGB.white);
      } else {
        canvasArea.classList.add('canvas-glow-' + primary);
        canvasArea.classList.add('canvas-glow-level-' + level);
      }
      try {
        localStorage.setItem(CANVAS_GLOW_KEY, primary + '|' + (secondary || '') + '|' + level);
      } catch (e) {}
    } else {
      canvasArea.classList.add('canvas-glow-none');
      canvasGlowPrimary = 'none';
      canvasGlowSecondary = null;
      try { localStorage.setItem(CANVAS_GLOW_KEY, 'none||0'); } catch (e) {}
    }
  }

  function setCanvasGlowActive(primary, secondary) {
    canvasGlowBtns.forEach(function (btn) {
      var c = btn.getAttribute('data-glow');
      btn.classList.remove('active', 'active-secondary');
      if (primary && c === primary) btn.classList.add('active');
      if (secondary && c === secondary) btn.classList.add('active', 'active-secondary');
    });
  }

  let lastPlayTime = 0;
  let backgroundAudio = null; // HTMLAudioElement
  let isRecordingVoice = false;
  let voiceMediaRecorder = null;
  let voiceStream = null;
  let voiceChunks = [];

  // --- Вспомогательные ---
  function getRelativeCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const t = (e.touches && e.touches.length) ? e.touches[0] : (e.changedTouches && e.changedTouches.length) ? e.changedTouches[0] : null;
    const clientX = t ? t.clientX : e.clientX;
    const clientY = t ? t.clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  let canvasSpaceKeyDown = false;
  let canvasViewportPanning = false;
  let canvasViewportPanLastX = 0;
  let canvasViewportPanLastY = 0;
  let expandedCanvasChannel = null;
  let expandedCanvasBroadcastTimer = null;
  let expandedCanvasWindowRef = null;
  let expandedCanvasLockOwner = '';
  let expandedCanvasLockLastSeen = 0;
  let expandedCanvasLastBlockedToastAt = 0;
  let expandedCanvasLockWatchdogTimer = null;

  const EXPANDED_CANVAS_CHANNEL_NAME = 'cartoon-editor-expanded-canvas';
  const EXPANDED_CANVAS_LOCK_STALE_MS = 4500;
  const EXPANDED_CANVAS_WINDOW_NAME = 'cartoon-editor-expanded-canvas-window';

  function getExpandedCanvasUrl() {
    return new URL('canvas-expanded.html', window.location.href).toString();
  }

  function focusExistingExpandedCanvasOnly() {
    try {
      if (expandedCanvasWindowRef && !expandedCanvasWindowRef.closed) {
        expandedCanvasWindowRef.focus();
        return true;
      }
    } catch (e) {}
    return false;
  }

  function openOrFocusExpandedCanvas() {
    if (focusExistingExpandedCanvasOnly()) return expandedCanvasWindowRef;
    expandedCanvasWindowRef = window.open(getExpandedCanvasUrl(), EXPANDED_CANVAS_WINDOW_NAME);
    return expandedCanvasWindowRef;
  }

  function hasActiveExpandedCanvasLock() {
    return !!expandedCanvasLockOwner && Date.now() - expandedCanvasLockLastSeen <= EXPANDED_CANVAS_LOCK_STALE_MS;
  }

  function refreshExpandedLockUi() {
    var locked = hasActiveExpandedCanvasLock();
    if (expandedLockBanner) expandedLockBanner.classList.toggle('hidden', !locked);
    [btnAddFrame, btnClearFrame, btnInsertPrevFrame, btnAddLayer, btnApplyRotate, btnReplaceColor].forEach(function (btn) {
      if (!btn) return;
      if (!btn.dataset.lockPrevTitle) btn.dataset.lockPrevTitle = btn.title || '';
      btn.disabled = locked;
      if (locked) btn.title = 'Недоступно: кадр редактируется в расширенной вкладке';
      else btn.title = btn.dataset.lockPrevTitle || '';
    });
  }

  function guardFrameEditLockToast() {
    if (!hasActiveExpandedCanvasLock()) return false;
    var now = Date.now();
    if (now - expandedCanvasLastBlockedToastAt > 1700) {
      expandedCanvasLastBlockedToastAt = now;
      showSurpriseToast(
        'Кадр редактируется в (расширенной) <a href="' + getExpandedCanvasUrl() + '" data-focus-expanded="1"><strong>дополнительной вкладке</strong></a>. Для продолжения работы в текущей главной вкладке, - закройте <a href="' + getExpandedCanvasUrl() + '" data-focus-expanded="1"><strong>Дополнительную</strong></a>.',
        'canvas-top'
      );
    }
    return true;
  }

  function initExpandedCanvasChannel() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      expandedCanvasChannel = new BroadcastChannel(EXPANDED_CANVAS_CHANNEL_NAME);
      expandedCanvasChannel.addEventListener('message', function (ev) {
        const data = ev && ev.data ? ev.data : null;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'lock-acquire' && data.sessionId) {
          expandedCanvasLockOwner = data.sessionId;
          expandedCanvasLockLastSeen = Date.now();
          refreshExpandedLockUi();
          if (expandedCanvasChannel) expandedCanvasChannel.postMessage({ type: 'lock-granted', sessionId: data.sessionId, ts: Date.now() });
          broadcastExpandedCanvasFrame(true);
          return;
        }
        if (data.type === 'lock-heartbeat' && data.sessionId && data.sessionId === expandedCanvasLockOwner) {
          expandedCanvasLockLastSeen = Date.now();
          refreshExpandedLockUi();
          return;
        }
        if (data.type === 'lock-release' && data.sessionId && data.sessionId === expandedCanvasLockOwner) {
          expandedCanvasLockOwner = '';
          expandedCanvasLockLastSeen = 0;
          refreshExpandedLockUi();
          return;
        }
        if (data.type === 'close-no-save' && data.sessionId && data.sessionId === expandedCanvasLockOwner) {
          expandedCanvasLockOwner = '';
          expandedCanvasLockLastSeen = 0;
          refreshExpandedLockUi();
          return;
        }
        if (data.type === 'apply-edit-and-close' && data.sessionId && data.sessionId === expandedCanvasLockOwner) {
          applyExpandedCanvasPngToProject(data.png, false, data.targetMode || 'layer');
          expandedCanvasLockOwner = '';
          expandedCanvasLockLastSeen = 0;
          refreshExpandedLockUi();
          return;
        }
        if (data.type === 'save-new-and-close' && data.sessionId && data.sessionId === expandedCanvasLockOwner) {
          applyExpandedCanvasPngToProject(data.png, true, data.targetMode || 'layer');
          expandedCanvasLockOwner = '';
          expandedCanvasLockLastSeen = 0;
          refreshExpandedLockUi();
          return;
        }
        if (data.type === 'request-frame') {
          broadcastExpandedCanvasFrame(true);
        }
      });
      expandedCanvasLockWatchdogTimer = setInterval(function () {
        if (!expandedCanvasLockOwner) return;
        if (Date.now() - expandedCanvasLockLastSeen > EXPANDED_CANVAS_LOCK_STALE_MS) {
          expandedCanvasLockOwner = '';
          expandedCanvasLockLastSeen = 0;
          refreshExpandedLockUi();
        }
      }, 1000);
      refreshExpandedLockUi();
    } catch (e) {
      expandedCanvasChannel = null;
    }
  }

  function getExpandedMappedToolState() {
    var out = {
      drawMode: drawMode,
      brushColor: brushColor ? brushColor.value : '#7c6ef6',
      brushOpacity: getBrushOpacity(),
      brushSize: Math.max(1, Math.min(50, parseInt(brushSize && brushSize.value, 10) || 4)),
      shapeFillMode: shapeFillMode,
      shapeEditColor: typeof shapeEditColor === 'string' ? shapeEditColor : (brushColor ? brushColor.value : '#7c6ef6'),
      shapeEditOpacity: Math.max(0, Math.min(1, Number(shapeEditOpacity) || 1)),
      shapeEditStrokeColor: typeof shapeEditStrokeColor === 'string' ? shapeEditStrokeColor : '#4c1d95',
      shapeEditStrokeWidth: Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, parseInt(shapeEditStrokeWidth, 10) || 2)),
      shapeGradientEnabled: !!(shapeGradientEnableInput && shapeGradientEnableInput.checked),
      shapeGradientColor2: shapeGradientColor2Input ? shapeGradientColor2Input.value : '#fbcfe8',
      fillToolGradient: !!(fillGradientEnableInput && fillGradientEnableInput.checked),
      fillToolGradientColor2: fillGradientColor2Input ? fillGradientColor2Input.value : '#fbcfe8',
      fillToolGradientRadial: !!(fillGradientRadialInput && fillGradientRadialInput.checked),
      fillTolerance: getFillTolerance(),
      fillOpacity: getFillOpacity(),
      fillUseOpacityRegion: !!(fillOpacityRegionInput && fillOpacityRegionInput.checked),
      fillFollowGradient: !!(fillFollowGradientInput && fillFollowGradientInput.checked),
      currentLayerIndex: currentLayerIndex
    };
    if (tool === 'pen') out.tool = 'pen';
    else if (tool === 'eraser') out.tool = 'eraser';
    else if (tool === 'pipette') out.tool = 'pipette';
    else if (tool === 'pick') out.tool = 'pick';
    else if (tool === 'fill') out.tool = 'fill';
    else if (tool === 'shape') {
      var sk = shapeKind;
      var allowed = 'rect ellipse line triangle star starVertical starMany heart arrow arrow3d polygon curve'.split(' ');
      out.tool = allowed.indexOf(sk) >= 0 ? sk : 'rect';
    }
    return out;
  }

  function broadcastExpandedCanvasFrame(forceNow) {
    if (!expandedCanvasChannel || !canvas) return;
    function postNow() {
      try {
        const png = canvas.toDataURL('image/png');
        var layerPng = null;
        try {
          if (layerCanvases[currentLayerIndex]) layerPng = layerCanvases[currentLayerIndex].toDataURL('image/png');
        } catch (e2) {}
        expandedCanvasChannel.postMessage({
          type: 'frame',
          width: W,
          height: H,
          png: png,
          layerPng: layerPng,
          state: getExpandedMappedToolState(),
          ts: Date.now()
        });
      } catch (e) {
        // ignore cross-tab preview errors silently
      }
    }
    if (forceNow) {
      if (expandedCanvasBroadcastTimer) {
        clearTimeout(expandedCanvasBroadcastTimer);
        expandedCanvasBroadcastTimer = null;
      }
      postNow();
      return;
    }
    if (expandedCanvasBroadcastTimer) return;
    expandedCanvasBroadcastTimer = setTimeout(function () {
      expandedCanvasBroadcastTimer = null;
      postNow();
    }, 120);
  }

  function applyExpandedCanvasPngToProject(pngDataUrl, saveAsNewFrame, targetMode) {
    if (!pngDataUrl) return;
    var img = new Image();
    img.onload = function () {
      saveLayerCanvasesToFrame();
      if (saveAsNewFrame) addFrame();
      pushUndoState();
      if (targetMode === 'composite') {
        for (var i = 0; i < layerCanvases.length; i++) {
          var cctx = layerCanvases[i].getContext('2d');
          cctx.clearRect(0, 0, W, H);
        }
      }
      var dctx = getDrawingContext();
      dctx.clearRect(0, 0, W, H);
      dctx.drawImage(img, 0, 0, W, H);
      saveLayerCanvasesToFrame();
      compositeToMain();
      renderTimeline();
      renderLayersList();
      scheduleSaveProject();
    };
    img.src = pngDataUrl;
  }

  function applyCanvasZoom() {
    if (!canvasZoomSizer || !canvasZoomInner || !canvasZoomLabel) return;
    const s = canvasZoomScale;
    const prevText = canvasZoomLabel.textContent || '';
    const nextText = Math.round(s * 100) + '%';
    canvasZoomSizer.style.width = 800 * s + 'px';
    canvasZoomSizer.style.height = 450 * s + 'px';
    canvasZoomInner.style.transform = 'scale(' + s + ')';
    canvasZoomLabel.textContent = nextText;
    if (prevText !== nextText) {
      canvasZoomLabel.classList.remove('pulse');
      // restart CSS animation class
      void canvasZoomLabel.offsetWidth;
      canvasZoomLabel.classList.add('pulse');
      setTimeout(function () {
        canvasZoomLabel.classList.remove('pulse');
      }, 240);
    }
  }

  function clampCanvasViewportScroll() {
    if (!canvasViewport || !canvasZoomSizer) return;
    const maxL = Math.max(0, canvasZoomSizer.offsetWidth - canvasViewport.clientWidth);
    const maxT = Math.max(0, canvasZoomSizer.offsetHeight - canvasViewport.clientHeight);
    canvasViewport.scrollLeft = Math.max(0, Math.min(maxL, canvasViewport.scrollLeft));
    canvasViewport.scrollTop = Math.max(0, Math.min(maxT, canvasViewport.scrollTop));
  }

  /**
   * @param {number} nextScale
   * @param {{ clientX: number, clientY: number } | null} focalClient — точка экрана (для колёсика); null = центр окна просмотра
   */
  function setCanvasZoomScale(nextScale, focalClient) {
    const oldS = canvasZoomScale;
    const newS = Math.max(CANVAS_ZOOM_MIN, Math.min(CANVAS_ZOOM_MAX, nextScale));
    if (!canvasViewport || !canvasZoomSizer) {
      canvasZoomScale = newS;
      applyCanvasZoom();
      return;
    }
    const rect = canvasViewport.getBoundingClientRect();
    const mx = focalClient != null ? focalClient.clientX - rect.left : rect.width * 0.5;
    const my = focalClient != null ? focalClient.clientY - rect.top : rect.height * 0.5;
    const oldScrollLeft = canvasViewport.scrollLeft;
    const oldScrollTop = canvasViewport.scrollTop;
    const contentX = oldScrollLeft + mx;
    const contentY = oldScrollTop + my;
    const ratio = oldS > 1e-9 ? newS / oldS : 1;
    canvasZoomScale = newS;
    applyCanvasZoom();
    requestAnimationFrame(function () {
      const newScrollLeft = contentX * ratio - mx;
      const newScrollTop = contentY * ratio - my;
      const maxL = Math.max(0, canvasZoomSizer.offsetWidth - canvasViewport.clientWidth);
      const maxT = Math.max(0, canvasZoomSizer.offsetHeight - canvasViewport.clientHeight);
      canvasViewport.scrollLeft = Math.max(0, Math.min(maxL, newScrollLeft));
      canvasViewport.scrollTop = Math.max(0, Math.min(maxT, newScrollTop));
    });
  }

  function onCanvasViewportPanMove(e) {
    if (!canvasViewportPanning || !canvasViewport) return;
    const dx = e.clientX - canvasViewportPanLastX;
    const dy = e.clientY - canvasViewportPanLastY;
    canvasViewportPanLastX = e.clientX;
    canvasViewportPanLastY = e.clientY;
    canvasViewport.scrollLeft -= dx;
    canvasViewport.scrollTop -= dy;
    clampCanvasViewportScroll();
  }

  function onCanvasViewportPanEnd() {
    if (!canvasViewportPanning) return;
    canvasViewportPanning = false;
    document.removeEventListener('mousemove', onCanvasViewportPanMove);
    window.removeEventListener('mouseup', onCanvasViewportPanEnd);
    setCanvasCursor();
  }

  function onCanvasViewportPanStart(e) {
    if (!canvasViewport) return;
    const panWithSpace = e.button === 0 && canvasSpaceKeyDown;
    const panWithMiddle = e.button === 1;
    if (!panWithSpace && !panWithMiddle) return;
    if (!canvasViewport.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    canvasViewportPanning = true;
    canvasViewportPanLastX = e.clientX;
    canvasViewportPanLastY = e.clientY;
    document.addEventListener('mousemove', onCanvasViewportPanMove);
    window.addEventListener('mouseup', onCanvasViewportPanEnd);
    if (canvas) canvas.style.cursor = 'grabbing';
  }

  function hexToRgba(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
  }

  /** Затемнение hex-цвета для псевдо-3D граней (стрелка arrow3d). */
  function scaleRgbHex(hex, factor) {
    if (!hex || String(hex)[0] !== '#') return 'rgb(90,70,200)';
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * factor);
    const g = Math.round(((n >> 8) & 255) * factor);
    const b = Math.round((n & 255) * factor);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function colorsMatch(a, b, tolerance) {
    return Math.abs(a[0] - b[0]) <= tolerance && Math.abs(a[1] - b[1]) <= tolerance && Math.abs(a[2] - b[2]) <= tolerance && Math.abs(a[3] - b[3]) <= tolerance;
  }

  function floodFill(layerCtx, startX, startY, fillRgba, tolerance) {
    const idata = layerCtx.getImageData(0, 0, W, H);
    const data = idata.data;
    const startIdx = (Math.floor(startY) * W + Math.floor(startX)) * 4;
    const targetR = data[startIdx], targetG = data[startIdx + 1], targetB = data[startIdx + 2], targetA = data[startIdx + 3];
    const target = [targetR, targetG, targetB, targetA];
    if (colorsMatch(fillRgba, target, FILL_COLOR_MATCH_SKIP)) return;
    const stack = [[Math.floor(startX), Math.floor(startY)]];
    const seen = new Uint8Array(W * H);
    seen[Math.floor(startY) * W + Math.floor(startX)] = 1;
    while (stack.length) {
      const [cx, cy] = stack.pop();
      const idx = (cy * W + cx) * 4;
      data[idx] = fillRgba[0];
      data[idx + 1] = fillRgba[1];
      data[idx + 2] = fillRgba[2];
      data[idx + 3] = fillRgba[3];
      [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]].forEach(function (p) {
        const [nx, ny] = p;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) return;
        const i = ny * W + nx;
        if (seen[i]) return;
        seen[i] = 1;
        const nidx = i * 4;
        if (colorsMatch([data[nidx], data[nidx + 1], data[nidx + 2], data[nidx + 3]], target, tolerance)) stack.push([nx, ny]);
      });
    }
    layerCtx.putImageData(idata, 0, 0);
  }

  /** Маска связной области для заливки (без изменения пикселей). */
  function floodFillMaskOnly(data, sx, sy, tolerance) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= W || sy < 0 || sy >= H) return null;
    const si = (sy * W + sx) * 4;
    const target = [data[si], data[si + 1], data[si + 2], data[si + 3]];
    const stack = [[sx, sy]];
    const seen = new Uint8Array(W * H);
    seen[sy * W + sx] = 1;
    let minX = sx, maxX = sx, minY = sy, maxY = sy, count = 0;
    while (stack.length) {
      const p = stack.pop();
      const cx = p[0], cy = p[1];
      count++;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]].forEach(function (nb) {
        const nx = nb[0], ny = nb[1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) return;
        const i = ny * W + nx;
        if (seen[i]) return;
        const nidx = i * 4;
        if (colorsMatch([data[nidx], data[nidx + 1], data[nidx + 2], data[nidx + 3]], target, tolerance)) {
          seen[i] = 1;
          stack.push([nx, ny]);
        }
      });
    }
    return { seen, minX, maxX, minY, maxY, count, target };
  }

  /** Маска заливки: сосед по цвету как у «Руки» (шаг по RGB), без привязки только к цвету клика. */
  function floodFillMaskRelativeRgbFromData(data, w, h, sx, sy, relTolSq, minAlpha, minArea, maxCount) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= w || sy < 0 || sy >= h) return null;
    const si = (sy * w + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    const target = [data[si], data[si + 1], data[si + 2], data[si + 3]];
    const visited = new Uint8Array(w * h);
    const stack = [[sx, sy]];
    visited[sy * w + sx] = 1;
    let minX = sx, maxX = sx, minY = sy, maxY = sy;
    let count = 0;
    while (stack.length) {
      const p = stack.pop();
      const x = p[0], y = p[1];
      const ii = y * w + x;
      const di = ii * 4;
      count++;
      if (count > maxCount) return null;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      const cr = data[di], cg = data[di + 1], cb = data[di + 2];
      [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].forEach(function (nb) {
        const nx = nb[0], ny = nb[1];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) return;
        const ni = ny * w + nx;
        if (visited[ni]) return;
        const nidx = ni * 4;
        if (data[nidx + 3] < minAlpha) return;
        const dr = data[nidx] - cr, dg = data[nidx + 1] - cg, db = data[nidx + 2] - cb;
        if (dr * dr + dg * dg + db * db > relTolSq) return;
        visited[ni] = 1;
        stack.push([nx, ny]);
      });
    }
    if (count < minArea) return null;
    return { seen: visited, minX, maxX, minY, maxY, count, target };
  }

  /** Связная область по непрозрачности (α ≥ minAlpha) — заливка игнорирует перепады цвета градиента внутри слоя. */
  function floodFillMaskAlphaConnected(data, sx, sy, minAlpha) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= W || sy < 0 || sy >= H) return null;
    const si = (sy * W + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    const target = [data[si], data[si + 1], data[si + 2], data[si + 3]];
    const stack = [[sx, sy]];
    const seen = new Uint8Array(W * H);
    seen[sy * W + sx] = 1;
    let minX = sx, maxX = sx, minY = sy, maxY = sy, count = 0;
    while (stack.length) {
      const p = stack.pop();
      const cx = p[0], cy = p[1];
      count++;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;
      [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]].forEach(function (nb) {
        const nx = nb[0], ny = nb[1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) return;
        const i = ny * W + nx;
        if (seen[i]) return;
        const nidx = i * 4;
        if (data[nidx + 3] < minAlpha) return;
        seen[i] = 1;
        stack.push([nx, ny]);
      });
    }
    return { seen, minX, maxX, minY, maxY, count, target };
  }

  function applySolidToMaskedRegion(data, seen, fillRgba) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const vi = y * W + x;
        if (!seen[vi]) continue;
        const di = vi * 4;
        data[di] = fillRgba[0];
        data[di + 1] = fillRgba[1];
        data[di + 2] = fillRgba[2];
        data[di + 3] = fillRgba[3];
      }
    }
  }

  function applyFillGradientToMaskedPixels(data, seen, minX, minY, maxX, maxY, rgb1, rgb2) {
    const ddx = maxX - minX;
    const ddy = maxY - minY;
    let len2 = ddx * ddx + ddy * ddy;
    if (len2 < 1) len2 = 1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const vi = y * W + x;
        if (!seen[vi]) continue;
        const di = vi * 4;
        let t = ((x - minX) * ddx + (y - minY) * ddy) / len2;
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        data[di] = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * t);
        data[di + 1] = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * t);
        data[di + 2] = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * t);
        data[di + 3] = 255;
      }
    }
  }

  /** Радиальный градиент от точки клика (внутри маски заливки). */
  function applyFillRadialToMaskedPixels(data, seen, cx, cy, rgb1, rgb2) {
    let maxR = 1e-6;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const vi = y * W + x;
        if (!seen[vi]) continue;
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > maxR) maxR = r;
      }
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const vi = y * W + x;
        if (!seen[vi]) continue;
        const di = vi * 4;
        const dx = x - cx;
        const dy = y - cy;
        let t = Math.sqrt(dx * dx + dy * dy) / maxR;
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        data[di] = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * t);
        data[di + 1] = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * t);
        data[di + 2] = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * t);
        data[di + 3] = 255;
      }
    }
  }

  /** Расширить маску выделения «Руки» на 1–2 px: захватить антиалиас контура, иначе фрагмент визуально «обрезан». */
  function expandPickVisitedMaskForAntialias(visited, data, passes) {
    const p = passes != null ? passes : 2;
    const minA = 8;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let pass = 0; pass < p; pass++) {
      const add = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const vi = y * W + x;
          if (visited[vi]) continue;
          if (data[vi * 4 + 3] < minA) continue;
          let nbr = false;
          for (let d = 0; d < 4; d++) {
            const nx = x + dirs[d][0];
            const ny = y + dirs[d][1];
            if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
            if (visited[ny * W + nx]) {
              nbr = true;
              break;
            }
          }
          if (nbr) add[vi] = 1;
        }
      }
      for (let i = 0; i < W * H; i++) {
        if (add[i]) visited[i] = 1;
      }
    }
  }

  function recomputeVisitedBounds(visited) {
    let minX = W,
      minY = H,
      maxX = 0,
      maxY = 0;
    let any = false;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const vi = y * W + x;
        if (!visited[vi]) continue;
        any = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (!any) return null;
    return { minX, minY, maxX, maxY };
  }

  /** Цвет «заплатки» на месте выреза: доминирующий оттенок среди соседей снаружи (не среднее по фигуре под звездой). */
  function computePickHoleMatteRGBA(visited, data) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const buckets = Object.create(null);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const vi = y * W + x;
        if (!visited[vi]) continue;
        for (let d = 0; d < 4; d++) {
          const nx = x + dirs[d][0], ny = y + dirs[d][1];
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const ni = ny * W + nx;
          if (visited[ni]) continue;
          const idx = ni * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
          const key = ((r >> 5) << 10) | ((g >> 5) << 5) | (b >> 5);
          let B = buckets[key];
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
    let best = null;
    for (const k in buckets) {
      const B = buckets[k];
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

  /** Квадрат расстояния в RGB до эталона (как в applyColorReplaceToCurrentLayer). */
  function rgbDistanceSqFromRef(data, idx, r, g, b) {
    const dr = data[idx] - r;
    const dg = data[idx + 1] - g;
    const db = data[idx + 2] - b;
    return dr * dr + dg * dg + db * db;
  }

  function getRemoveBgToleranceSq() {
    if (!removeBgToleranceInput) return 40 * 40;
    const raw = parseInt(removeBgToleranceInput.value, 10);
    const tol = Number.isNaN(raw) ? 40 : Math.max(0, Math.min(150, raw));
    return tol * tol;
  }

  /** Фиксированный порог: «кисть уже совпадает с пикселем» — не зависит от ползунка допуска (иначе при 150 заливка «не работает»). */
  const FILL_COLOR_MATCH_SKIP = 10;

  /** Допуск заливки (RGB+α), как у «Убрать фон» — ползунок 0…150. */
  function getFillTolerance() {
    if (!fillToleranceInput) return 32;
    const raw = parseInt(fillToleranceInput.value, 10);
    return Number.isNaN(raw) ? 32 : Math.max(0, Math.min(150, raw));
  }

  /**
   * Квадрат порога RGB между соседними пикселями для режима «шаг цвета» (и автоперехода с «по непрозрачности»).
   * Зависит от допуска заливки и толщины линии кисти — можно сужать/расширять «полосы» на градиентном фоне.
   */
  function getFillRelativeNeighborTolSq() {
    const fillTol = getFillTolerance();
    const brushSz = Math.max(1, Math.min(50, parseInt(brushSize && brushSize.value, 10) || 4));
    const step = Math.max(12, Math.min(260, 35 + fillTol * 1.4 + brushSz * 2.5));
    return step * step;
  }

  function updateFillToleranceValueLabel() {
    if (fillToleranceValueEl) fillToleranceValueEl.textContent = String(getFillTolerance());
  }

  function getBrushOpacity() {
    if (!brushOpacityInput) return 1;
    const raw = parseInt(brushOpacityInput.value, 10);
    const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
    return p / 100;
  }
  function updateBrushOpacityValueLabel() {
    if (!brushOpacityValueEl) return;
    const raw = brushOpacityInput ? parseInt(brushOpacityInput.value, 10) : 100;
    const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
    brushOpacityValueEl.textContent = String(p) + '%';
  }
  function getFillOpacity() {
    if (!fillOpacityInput) return 1;
    const raw = parseInt(fillOpacityInput.value, 10);
    const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
    return p / 100;
  }
  function updateFillOpacityValueLabel() {
    if (!fillOpacityValueEl) return;
    const raw = fillOpacityInput ? parseInt(fillOpacityInput.value, 10) : 100;
    const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
    fillOpacityValueEl.textContent = String(p) + '%';
  }
  function getReplaceOpacity() {
    if (!replaceOpacityInput) return 1;
    const raw = parseInt(replaceOpacityInput.value, 10);
    const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
    return p / 100;
  }
  function updateReplaceOpacityValueLabel() {
    if (!replaceOpacityValueEl) return;
    const raw = replaceOpacityInput ? parseInt(replaceOpacityInput.value, 10) : 100;
    const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
    replaceOpacityValueEl.textContent = String(p) + '%';
  }

  function getRemoveBgModeAll() {
    const el = document.querySelector('input[name="remove-bg-mode"]:checked');
    return !!(el && el.value === 'all');
  }
  function getCutMode() {
    const el = document.querySelector('input[name="cut-mode"]:checked');
    return (el && el.value) || 'move'; // move | copy | erase
  }

  /** Убрать фон: везде на слое, пиксели с похожим RGB → прозрачные. */
  function replaceColorWithTransparentGlobally(layerCtx, r, g, b, tolSq) {
    const idata = layerCtx.getImageData(0, 0, W, H);
    const data = idata.data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 10) continue;
      if (rgbDistanceSqFromRef(data, i, r, g, b) <= tolSq) data[i + 3] = 0;
    }
    layerCtx.putImageData(idata, 0, 0);
  }

  /**
   * Только связная область от клика: заливка в прозрачность по 4-соседству,
   * совпадение с цветом старта — евклидово расстояние в RGB.
   */
  function floodFillToTransparent(layerCtx, startX, startY, tolSq) {
    const idata = layerCtx.getImageData(0, 0, W, H);
    const data = idata.data;
    const sx = Math.floor(startX);
    const sy = Math.floor(startY);
    if (sx < 0 || sx >= W || sy < 0 || sy >= H) return;
    const si = (sy * W + sx) * 4;
    if (data[si + 3] < 10) return;
    const r0 = data[si];
    const g0 = data[si + 1];
    const b0 = data[si + 2];
    const stack = [[sx, sy]];
    const seen = new Uint8Array(W * H);
    seen[sy * W + sx] = 1;
    while (stack.length) {
      const p = stack.pop();
      const cx = p[0];
      const cy = p[1];
      const idx = (cy * W + cx) * 4;
      if (rgbDistanceSqFromRef(data, idx, r0, g0, b0) > tolSq) continue;
      if (data[idx + 3] < 10) continue;
      data[idx + 3] = 0;
      [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]].forEach(function (nb) {
        const nx = nb[0];
        const ny = nb[1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) return;
        const ii = ny * W + nx;
        if (seen[ii]) return;
        seen[ii] = 1;
        const nidx = ii * 4;
        if (data[nidx + 3] < 10) return;
        if (rgbDistanceSqFromRef(data, nidx, r0, g0, b0) <= tolSq) stack.push([nx, ny]);
      });
    }
    layerCtx.putImageData(idata, 0, 0);
  }

  function drawShapePath(dctx, kind, x0, y0, x1, y1, strokeOnly, colorOverride, strokeColorOverride, strokeWidthOverride) {
    if (kind === 'curve' || kind === 'bitmap') return;
    const fillColor = colorOverride != null ? colorOverride : brushColor.value;
    const strokeColor = strokeColorOverride != null ? strokeColorOverride : fillColor;
    const lw = strokeWidthOverride != null ? Math.max(1, strokeWidthOverride) : Math.max(1, parseInt(brushSize.value, 10) || 4);
    /* Непрозрачность кисти (панель слева) × слайдер заливки фигуры над холстом — как у штриха кисти */
    const brushOp = getBrushOpacity();
    const shapeEditOp = Math.max(0, Math.min(1, Number(shapeEditOpacity) || 1));
    const shapeOp = brushOp * shapeEditOp;
    dctx.lineWidth = lw;
    dctx.strokeStyle = withAlpha(strokeColor, shapeOp);
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
    const x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
    const cx = x + w / 2, cy = y + h / 2;
    function applyLinearGradientFill() {
      if (strokeOnly) return;
      const fillAlpha = shapeOp;
      const gEn = shapeGradientEnableInput && shapeGradientEnableInput.checked;
      const g2 = shapeGradientColor2Input && shapeGradientColor2Input.value;
      if (gEn && g2 && /^#[0-9a-fA-F]{6}$/i.test(g2)) {
        const lg = dctx.createLinearGradient(x, y, x + w, y + h);
        lg.addColorStop(0, withAlpha(fillColor, fillAlpha));
        lg.addColorStop(1, withAlpha(g2, fillAlpha));
        dctx.fillStyle = lg;
      } else {
        dctx.fillStyle = withAlpha(fillColor, fillAlpha);
      }
    }
    if (kind === 'rect') {
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fillRect(x, y, w, h);
      }
      dctx.strokeRect(x, y, w, h);
      return;
    }
    if (kind === 'ellipse') {
      dctx.beginPath();
      dctx.ellipse(cx, cy, w / 2 || 1, h / 2 || 1, 0, 0, Math.PI * 2);
      if (!strokeOnly) {
        applyLinearGradientFill();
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
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'star') {
      const rays = 5;
      const rx = w / 2 || 1, ry = h / 2 || 1;
      const outerX = rx, outerY = ry;
      const innerX = rx * 0.4, innerY = ry * 0.4;
      dctx.beginPath();
      for (let i = 0; i < rays * 2; i++) {
        const ox = i % 2 === 0 ? outerX : innerX, oy = i % 2 === 0 ? outerY : innerY;
        const a = (i * Math.PI) / rays - Math.PI / 2;
        const px = cx + ox * Math.cos(a), py = cy + oy * Math.sin(a);
        if (i === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.closePath();
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'starVertical') {
      const rays = 4;
      const rx = w / 2 || 1, ry = h / 2 || 1;
      const outerX = rx, outerY = ry;
      const innerX = rx * 0.36, innerY = ry * 0.36;
      dctx.beginPath();
      for (let i = 0; i < rays * 2; i++) {
        const ox = i % 2 === 0 ? outerX : innerX, oy = i % 2 === 0 ? outerY : innerY;
        const a = (i * Math.PI) / rays - Math.PI / 2;
        const px = cx + ox * Math.cos(a), py = cy + oy * Math.sin(a);
        if (i === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.closePath();
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'starMany') {
      const rays = 16;
      const rx = w / 2 || 1, ry = h / 2 || 1;
      const outerX = rx, outerY = ry;
      const innerX = rx * 0.48, innerY = ry * 0.48;
      dctx.beginPath();
      for (let i = 0; i < rays * 2; i++) {
        const ox = i % 2 === 0 ? outerX : innerX, oy = i % 2 === 0 ? outerY : innerY;
        const a = (i * Math.PI) / rays - Math.PI / 2;
        const px = cx + ox * Math.cos(a), py = cy + oy * Math.sin(a);
        if (i === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.closePath();
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'heart') {
      const sx = w / 2 || 1, sy = h / 2 || 1;
      const dip = typeof shapeHeartDip === 'number' ? shapeHeartDip : 0.1;
      const dipNear = dip - 0.02;
      dctx.beginPath();
      dctx.moveTo(cx, cy + sy);
      dctx.bezierCurveTo(cx - sx * 0.18, cy + sy * 0.92, cx - sx * 1.38, cy + sy * 0.02, cx - sx * 0.62, cy - sy * 0.24);
      dctx.bezierCurveTo(cx - sx * 0.328, cy - sy * 0.344, cx - sx * 0.06, cy + sy * dipNear, cx, cy + sy * dip);
      dctx.bezierCurveTo(cx + sx * 0.06, cy + sy * dipNear, cx + sx * 0.328, cy - sy * 0.344, cx + sx * 0.62, cy - sy * 0.24);
      dctx.bezierCurveTo(cx + sx * 1.38, cy + sy * 0.02, cx + sx * 0.18, cy + sy * 0.92, cx, cy + sy);
      dctx.closePath();
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
      return;
    }
    if (kind === 'arrow') {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len;
      const ax = -uy * lw * 2, ay = ux * lw * 2;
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
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len;
      const px = -uy, py = ux;
      const shaftHalf = Math.max(lw * 1.15, Math.min(len * 0.065, 22));
      const headLen = Math.min(len * 0.42, Math.max(shaftHalf * 4, 22));
      const tipX = x1, tipY = y1;
      const neckX = tipX - ux * headLen;
      const neckY = tipY - uy * headLen;
      const dep = shaftHalf * 0.78;
      const ox = (-ux + px) * dep * 0.55;
      const oy = (-uy + py) * dep * 0.55;

      const L0 = { x: x0 + px * shaftHalf, y: y0 + py * shaftHalf };
      const R0 = { x: x0 - px * shaftHalf, y: y0 - py * shaftHalf };
      const L1 = { x: neckX + px * shaftHalf, y: neckY + py * shaftHalf };
      const R1 = { x: neckX - px * shaftHalf, y: neckY - py * shaftHalf };
      const L0b = { x: L0.x + ox, y: L0.y + oy };
      const R0b = { x: R0.x + ox, y: R0.y + oy };
      const L1b = { x: L1.x + ox, y: L1.y + oy };
      const R1b = { x: R1.x + ox, y: R1.y + oy };
      const Tb = { x: tipX + ox, y: tipY + oy };

      const base = fillColor;
      const darkBack = scaleRgbHex(base, 0.4);
      const darkSideL = scaleRgbHex(base, 0.58);
      const darkSideR = scaleRgbHex(base, 0.66);
      const darkTail = scaleRgbHex(base, 0.48);

      dctx.lineJoin = 'round';
      dctx.lineCap = 'round';

      function fillPoly(pts, fill) {
        if (!fill) return;
        dctx.beginPath();
        dctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) dctx.lineTo(pts[i].x, pts[i].y);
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
        dctx.strokeStyle = strokeColor;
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

      dctx.strokeStyle = strokeColor;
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
      dctx.strokeStyle = scaleRgbHex(strokeColor, 0.85);
      dctx.globalAlpha = 0.45;
      dctx.stroke();
      dctx.globalAlpha = 1;
      return;
    }
    if (kind === 'polygon') {
      const sides = 6;
      const rx = w / 2 || 1, ry = h / 2 || 1;
      dctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = (i * Math.PI * 2) / sides - Math.PI / 2;
        const px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a);
        if (i === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.closePath();
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
    }
  }

  function clearPreview() {
    stopShapeRotationGuideLoop();
    if (!canvasPreview) return;
    const pctx = canvasPreview.getContext('2d');
    pctx.clearRect(0, 0, W, H);
  }

  /** Показывать сетку-линейку: тянем поворот или угол уже не ноль. */
  function shouldShowShapeRotationGuide(kind) {
    if (!shapePendingMove || kind === 'curve') return false;
    if (shapeResizing && resizeHandle === 'rotate') return true;
    return Math.abs(shapePendingRotation) > 0.001;
  }

  function stopShapeRotationGuideLoop() {
    if (shapeRotationGuideIntervalId != null) {
      clearInterval(shapeRotationGuideIntervalId);
      shapeRotationGuideIntervalId = null;
    }
  }

  function startShapeRotationGuideLoopIfNeeded() {
    if (!shouldShowShapeRotationGuide(shapeKind)) {
      stopShapeRotationGuideLoop();
      return;
    }
    if (shapeRotationGuideIntervalId != null) return;
    shapeRotationGuideIntervalId = setInterval(function () {
      if (!shouldShowShapeRotationGuide(shapeKind)) {
        stopShapeRotationGuideLoop();
        return;
      }
      drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
      compositeToMain();
    }, 40);
  }

  function smoothstep01(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t * t * (3 - 2 * t);
  }

  /** Кратчайшее расстояние до ближайшего угла, кратного 90° (для любого числа радиан). */
  function shapeRotationDistanceToNearestAxisRad(rad) {
    const step = Math.PI / 2;
    const nearest = Math.round(rad / step) * step;
    return Math.abs(rad - nearest);
  }

  /** 0..1 — плавное приближение к оси: далеко — 0, у самой оси — 1 (без скачка на границе зоны). */
  function getShapeRotationAxisAlignmentStrength() {
    if (!shapePendingMove || shapeKind === 'curve') return 0;
    const dist = shapeRotationDistanceToNearestAxisRad(shapePendingRotation);
    if (dist >= SHAPE_ROT_ALIGN_GLOW_ZONE) return 0;
    var t = 1 - dist / SHAPE_ROT_ALIGN_GLOW_ZONE;
    return smoothstep01(t);
  }

  function snapShapeRotationToAxes(rawRad, altKey) {
    if (altKey) return rawRad;
    const dist = shapeRotationDistanceToNearestAxisRad(rawRad);
    if (dist <= SHAPE_ROT_SNAP_TO_AXES_RAD + 1e-6) {
      const step = Math.PI / 2;
      return Math.round(rawRad / step) * step;
    }
    return rawRad;
  }

  function lineThroughCenterToCanvasEdges(cx, cy, angleRad) {
    const dx = Math.cos(angleRad), dy = Math.sin(angleRad);
    function maxT(dirx, diry) {
      var t = Infinity;
      if (dirx > 1e-9) t = Math.min(t, (W - cx) / dirx);
      if (dirx < -1e-9) t = Math.min(t, (0 - cx) / dirx);
      if (diry > 1e-9) t = Math.min(t, (H - cy) / diry);
      if (diry < -1e-9) t = Math.min(t, (0 - cy) / diry);
      return t;
    }
    var tp = maxT(dx, dy), tn = maxT(-dx, -dy);
    if (!isFinite(tp) || !isFinite(tn) || tp < 0 || tn < 0) return { x0: cx, y0: cy, x1: cx, y1: cy };
    return { x0: cx - tn * dx, y0: cy - tn * dy, x1: cx + tp * dx, y1: cy + tp * dy };
  }

  /** Много тусклых лучей из центра + чуть заметнее горизонталь/вертикаль; при выравнивании — усиление. */
  function drawShapeRotationAlignmentGuide(pctx) {
    const b = getShapeBounds();
    // При перетаскивании фигуры — «линейка» холста в центре экрана, не едет вместе с фигурой.
    const cx = shapeMoving ? W * 0.5 : b.cx;
    const cy = shapeMoving ? H * 0.5 : b.cy;
    const now = performance.now();
    const pulse = (Math.sin(now / 260) + 1) * 0.5;
    const align = getShapeRotationAxisAlignmentStrength();
    const boost = 1 + align * 0.85;
    pctx.save();
    pctx.lineCap = 'round';
    var i, seg, a, alphaRay, alphaHV;
    alphaRay = (0.095 + pulse * 0.065) * boost;
    pctx.lineWidth = 1;
    pctx.setLineDash([3, 6]);
    pctx.lineDashOffset = -(now / 50) % 60;
    pctx.shadowBlur = 0;
    for (i = 0; i < 16; i++) {
      a = (i * Math.PI) / 8;
      seg = lineThroughCenterToCanvasEdges(cx, cy, a);
      pctx.strokeStyle = 'rgba(120, 140, 255, ' + alphaRay + ')';
      pctx.beginPath();
      pctx.moveTo(seg.x0, seg.y0);
      pctx.lineTo(seg.x1, seg.y1);
      pctx.stroke();
    }
    pctx.setLineDash([5, 8]);
    pctx.lineDashOffset = -(now / 38) % 80;
    alphaHV = (0.17 + pulse * 0.22) * boost;
    pctx.lineWidth = 1.35;
    pctx.strokeStyle = 'rgba(99, 102, 241, ' + alphaHV + ')';
    pctx.shadowBlur = 6 + align * 20;
    pctx.shadowColor = 'rgba(129, 140, 248, ' + (0.14 + pulse * 0.2 + align * 0.38) + ')';
    pctx.beginPath();
    pctx.moveTo(0, cy + 0.5);
    pctx.lineTo(W, cy + 0.5);
    pctx.moveTo(cx + 0.5, 0);
    pctx.lineTo(cx + 0.5, H);
    pctx.stroke();
    pctx.shadowBlur = 0;
    pctx.restore();
  }

  /** Локальная точка габарита → экран (тот же поворот, что и у фигуры). */
  function shapeLocalPointToScreen(px, py, rcx, rcy) {
    const vx = px - rcx, vy = py - rcy;
    const c = Math.cos(shapePendingRotation), s = Math.sin(shapePendingRotation);
    return { x: rcx + vx * c - vy * s, y: rcy + vx * s + vy * c };
  }

  /**
   * Оси габарита — рисуются ПОСЛЕ внешних линейок, в экранных координатах, другим цветом (бирюза),
   * чтобы не сливаться с фиолетово-синей сеткой холста.
   */
  function drawShapeLocalBboxAxesScreenSpace(pctx, kind, x0, y0, x1, y1, rcx, rcy) {
    var align = getShapeRotationAxisAlignmentStrength();
    var alpha = 0.55 + align * 0.4;
    pctx.save();
    pctx.setLineDash([2, 5]);
    pctx.lineDashOffset = 0;
    pctx.lineWidth = 1.75;
    pctx.lineCap = 'round';
    pctx.strokeStyle = 'rgba(45, 212, 191, ' + alpha + ')';
    pctx.shadowBlur = 3 + align * 6;
    pctx.shadowColor = 'rgba(45, 212, 191, ' + (0.25 + align * 0.35) + ')';
    if (kind === 'line') {
      var dx = x1 - x0, dy = y1 - y0;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len < 1e-6) {
        pctx.restore();
        return;
      }
      var mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
      var nx = -dy / len, ny = dx / len;
      var span = Math.min(48, Math.max(24, len * 0.35));
      var a1 = shapeLocalPointToScreen(mx - nx * span, my - ny * span, rcx, rcy);
      var a2 = shapeLocalPointToScreen(mx + nx * span, my + ny * span, rcx, rcy);
      pctx.beginPath();
      pctx.moveTo(a1.x, a1.y);
      pctx.lineTo(a2.x, a2.y);
      pctx.stroke();
      pctx.shadowBlur = 0;
      pctx.restore();
      return;
    }
    var x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
    var cx = x + w / 2, cy = y + h / 2;
    if (w < 2 && h < 2) {
      pctx.restore();
      return;
    }
    var p1 = shapeLocalPointToScreen(x, cy, rcx, rcy);
    var p2 = shapeLocalPointToScreen(x + w, cy, rcx, rcy);
    var p3 = shapeLocalPointToScreen(cx, y, rcx, rcy);
    var p4 = shapeLocalPointToScreen(cx, y + h, rcx, rcy);
    pctx.beginPath();
    pctx.moveTo(p1.x, p1.y);
    pctx.lineTo(p2.x, p2.y);
    pctx.moveTo(p3.x, p3.y);
    pctx.lineTo(p4.x, p4.y);
    pctx.stroke();
    pctx.shadowBlur = 0;
    pctx.restore();
  }

  function getShapeBounds() {
    const left = Math.min(shapeStartX, shapeEndX);
    const right = Math.max(shapeStartX, shapeEndX);
    const top = Math.min(shapeStartY, shapeEndY);
    const bottom = Math.max(shapeStartY, shapeEndY);
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    return { left, top, right, bottom, cx, cy };
  }

  /**
   * Экран → координаты «как у невращённой фигуры» (для ручек и компаса).
   * Нужна обратная матрица R(-θ), не R(θ) — иначе после 1–2 поворотов хиты «уезжают».
   */
  function screenToShapeLocal(mx, my) {
    const b = getShapeBounds();
    const cx = b.cx, cy = b.cy;
    if (!shapePendingMove || shapeKind === 'curve' || shapePendingRotation === 0) return { x: mx, y: my };
    const dx = mx - cx, dy = my - cy;
    const c = Math.cos(shapePendingRotation), s = Math.sin(shapePendingRotation);
    const lx = dx * c + dy * s;
    const ly = -dx * s + dy * c;
    return { x: cx + lx, y: cy + ly };
  }

  function getShapeCompassCenter() {
    const b = getShapeBounds();
    return { x: b.cx, y: b.top - SHAPE_COMPASS_ARM, top: b.top };
  }

  function getShapeCompassKnob() {
    const c = getShapeCompassCenter();
    return {
      x: c.x + Math.sin(shapePendingRotation) * SHAPE_COMPASS_DIAL_R,
      y: c.y - Math.cos(shapePendingRotation) * SHAPE_COMPASS_DIAL_R
    };
  }

  /** Ножка от верхнего края bbox к центру круга (в «локальных» координатах). */
  function shapeCompassStemContains(loc) {
    const b = getShapeBounds();
    const c = getShapeCompassCenter();
    if (Math.abs(loc.x - b.cx) > SHAPE_COMPASS_STEM_HALF_W) return false;
    return loc.y >= c.y - 4 && loc.y <= b.top + 6;
  }

  function hitTestShapeRotateReset(x, y) {
    if (!shapePendingMove || shapeKind === 'curve') return false;
    const loc = screenToShapeLocal(x, y);
    const c = getShapeCompassCenter();
    const dx = loc.x - c.x, dy = loc.y - c.y;
    return dx * dx + dy * dy <= SHAPE_COMPASS_RESET_R * SHAPE_COMPASS_RESET_R;
  }

  /** Вся область компаса (кроме сброса в середине) — можно тянуть за круг, не только за точку. */
  function hitTestShapeRotateHandle(x, y) {
    if (!shapePendingMove || shapeKind === 'curve') return false;
    if (hitTestShapeRotateReset(x, y)) return false;
    const loc = screenToShapeLocal(x, y);
    const c = getShapeCompassCenter();
    const dx = loc.x - c.x, dy = loc.y - c.y;
    const r2 = dx * dx + dy * dy;
    const outer = SHAPE_COMPASS_DIAL_R + SHAPE_COMPASS_RING_HIT;
    if (r2 > outer * outer) return shapeCompassStemContains(loc);
    const k = getShapeCompassKnob();
    const kdx = loc.x - k.x, kdy = loc.y - k.y;
    if (kdx * kdx + kdy * kdy <= SHAPE_COMPASS_KNOB_HIT * SHAPE_COMPASS_KNOB_HIT) return true;
    if (r2 >= SHAPE_COMPASS_RESET_R * SHAPE_COMPASS_RESET_R) return true;
    return false;
  }

  function hitTestShapeCompassArea(x, y) {
    if (!shapePendingMove || shapeKind === 'curve') return false;
    const loc = screenToShapeLocal(x, y);
    const c = getShapeCompassCenter();
    const dx = loc.x - c.x, dy = loc.y - c.y;
    const outer = SHAPE_COMPASS_DIAL_R + SHAPE_COMPASS_RING_HIT;
    if (dx * dx + dy * dy <= outer * outer) return true;
    return shapeCompassStemContains(loc);
  }

  /** Прямоугольник пунктирной рамки и ручек (для сердца — плотная обводка). */
  function getShapeEditFrameRect(x0, y0, x1, y1, kind) {
    const x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
    const cx = x + w / 2, cy = y + h / 2;
    if (kind === 'heart') {
      const f = getHeartEditFrame({ left: x, top: y, right: x + w, bottom: y + h, cx, cy });
      return { frameX: f.frameLeft, frameY: f.frameTop, frameW: f.frameRight - f.frameLeft, frameH: f.frameBottom - f.frameTop };
    }
    return { frameX: x, frameY: y, frameW: w, frameH: h };
  }

  function hitTestShapeDuplicateClose(x, y) {
    if (!shapePendingIsDuplicate) return false;
    const loc = screenToShapeLocal(x, y);
    const fr = getShapeEditFrameRect(shapeStartX, shapeStartY, shapeEndX, shapeEndY, shapeKind);
    const inset = 10;
    const closeCx = fr.frameX + fr.frameW - inset;
    const closeCy = fr.frameY + inset;
    const dx = loc.x - closeCx, dy = loc.y - closeCy;
    return dx * dx + dy * dy <= SHAPE_CLOSE_BTN_R * SHAPE_CLOSE_BTN_R;
  }

  /** Визуальная рамка редактирования сердца (совпадает с пунктиром и реальным контуром). */
  function getHeartEditFrame(b) {
    const w = b.right - b.left;
    const h = b.bottom - b.top;
    const sx = w / 2 || 1;
    const sy = h / 2 || 1;
    const frameLeft = b.cx - sx * 1.38;
    const frameTop = b.cy - sy * 0.24;
    const frameRight = b.cx + sx * 1.38;
    const frameBottom = b.cy + sy;
    const frameCx = b.cx;
    const frameCy = (frameTop + frameBottom) / 2;
    return { frameLeft, frameTop, frameRight, frameBottom, frameCx, frameCy };
  }

  function hitTestShapeHandle(x, y) {
    const loc = screenToShapeLocal(x, y);
    const lx = loc.x, ly = loc.y;
    const b = getShapeBounds();
    const r = SHAPE_HANDLE_R;
    let corners;
    let edges;
    if (shapeKind === 'heart') {
      const f = getHeartEditFrame(b);
      corners = [
        ['nw', f.frameLeft, f.frameTop],
        ['ne', f.frameRight, f.frameTop],
        ['se', f.frameRight, f.frameBottom],
        ['sw', f.frameLeft, f.frameBottom]
      ];
      edges = [['n', f.frameCx, f.frameTop], ['e', f.frameRight, f.frameCy], ['s', f.frameCx, f.frameBottom], ['w', f.frameLeft, f.frameCy]];
    } else {
      corners = [
        ['nw', b.left, b.top],
        ['ne', b.right, b.top],
        ['se', b.right, b.bottom],
        ['sw', b.left, b.bottom]
      ];
      edges = [['n', b.cx, b.top], ['e', b.right, b.cy], ['s', b.cx, b.bottom], ['w', b.left, b.cy]];
    }
    for (let i = 0; i < corners.length; i++) {
      const [h, hx, hy] = corners[i];
      if ((lx - hx) * (lx - hx) + (ly - hy) * (ly - hy) <= r * r) return h;
    }
    for (let i = 0; i < edges.length; i++) {
      const [h, hx, hy] = edges[i];
      if ((lx - hx) * (lx - hx) + (ly - hy) * (ly - hy) <= r * r) return h;
    }
    if (shapeKind === 'heart') {
      const sy = (b.bottom - b.top) / 2;
      const dipY = b.cy + sy * shapeHeartDip;
      if ((lx - b.cx) * (lx - b.cx) + (ly - dipY) * (ly - dipY) <= r * r) return 'heartDip';
    }
    return '';
  }

  function getResizeCursor(handle) {
    const cursors = { nw: 'nwse-resize', n: 'n-resize', ne: 'nesw-resize', e: 'e-resize', se: 'nwse-resize', s: 's-resize', sw: 'nesw-resize', w: 'w-resize', heartDip: 'ns-resize', rotate: 'grab' };
    return handle ? (cursors[handle] || 'move') : 'move';
  }

  function updateShapeEditCursor(x, y) {
    var canEdit = (tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') || (tool === 'pick' && shapeKind === 'bitmap');
    if (!shapePendingMove || !canEdit || shapeKind === 'curve') return;
    var cur = 'default';
    if (shapeMoving) cur = 'grabbing';
    else if (shapeResizing) {
      if (resizeHandle === 'rotate') cur = 'grabbing';
      else cur = getResizeCursor(resizeHandle);
    } else if (hitTestShapeDuplicateClose(x, y)) cur = 'pointer';
    else if (hitTestShapeRotateReset(x, y)) cur = 'pointer';
    else if (hitTestShapeRotateHandle(x, y)) cur = 'grab';
    else {
      var h = hitTestShapeHandle(x, y);
      if (h) cur = getResizeCursor(h);
      else if (hitTestShapeBody(x, y)) cur = 'move';
      else cur = 'default';
    }
    canvas.style.cursor = cur;
  }

  const SHAPE_COMPASS_TIP_ROTATE =
    'Потяни фиолетовый круг или оранжевую точку с ↻. Alt — без прилипания к 90°.';
  const SHAPE_COMPASS_TIP_RESET = 'Центр «0» — сброс угла в ноль.';

  function hideShapeCompassTooltip() {
    if (shapeCompassTooltipEl) shapeCompassTooltipEl.hidden = true;
  }

  function canvasPointToClient(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    const sx = rect.width / canvas.width;
    const sy = rect.height / canvas.height;
    return { x: rect.left + cx * sx, y: rect.top + cy * sy };
  }

  function updateShapeCompassTooltip(x, y) {
    if (!shapeCompassTooltipEl) return;
    var canEditTip = (tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') || (tool === 'pick' && shapeKind === 'bitmap');
    if (!shapePendingMove || !canEditTip || shapeKind === 'curve' || shapeMoving || shapeResizing) {
      hideShapeCompassTooltip();
      return;
    }
    if (hitTestShapeRotateReset(x, y)) {
      shapeCompassTooltipEl.textContent = SHAPE_COMPASS_TIP_RESET;
      const c = getShapeCompassCenter();
      const pos = canvasPointToClient(c.x, c.y);
      shapeCompassTooltipEl.style.left = pos.x + 'px';
      shapeCompassTooltipEl.style.top = pos.y + 'px';
      shapeCompassTooltipEl.hidden = false;
      return;
    }
    if (hitTestShapeRotateHandle(x, y)) {
      shapeCompassTooltipEl.textContent = SHAPE_COMPASS_TIP_ROTATE;
      const k = getShapeCompassKnob();
      const pos = canvasPointToClient(k.x, k.y);
      shapeCompassTooltipEl.style.left = pos.x + 'px';
      shapeCompassTooltipEl.style.top = pos.y + 'px';
      shapeCompassTooltipEl.hidden = false;
      return;
    }
    hideShapeCompassTooltip();
  }

  function hitTestShapeBody(x, y) {
    if (hitTestShapeCompassArea(x, y)) return false;
    if (hitTestShapeHandle(x, y)) return false;
    const loc = screenToShapeLocal(x, y);
    const b = getShapeBounds();
    const margin = Math.max(SHAPE_HANDLE_R * 2, 8);
    return loc.x >= b.left - margin && loc.x <= b.right + margin && loc.y >= b.top - margin && loc.y <= b.bottom + margin;
  }

  function showShapeFixBar() {
    if (shapeFixBar) {
      shapeFixBar.classList.remove('hidden');
      shapeFixBar.classList.add('need-action');
    }
  }
  function hideShapeFixBar() {
    if (shapeFixBar) {
      shapeFixBar.classList.add('hidden');
      shapeFixBar.classList.remove('need-action');
    }
    hideShapeEditTools();
  }
  function showShapeEditTools() {
    if (!shapeEditTools) return;
    shapeEditTools.classList.remove('hidden');
    if (shapeEditColorInput) shapeEditColorInput.value = shapeEditColor;
    if (shapeEditOpacityInput) shapeEditOpacityInput.value = String(Math.round(Math.max(0, Math.min(1, shapeEditOpacity)) * 100));
    if (shapeEditOpacityValue) shapeEditOpacityValue.textContent = String(Math.round(Math.max(0, Math.min(1, shapeEditOpacity)) * 100)) + '%';
    if (shapeEditStrokeWidthInput) shapeEditStrokeWidthInput.value = String(shapeEditStrokeWidth);
    if (shapeEditStrokeColorInput) shapeEditStrokeColorInput.value = shapeEditStrokeColor;
    if (shapeEditStrokeBtn) shapeEditStrokeBtn.classList.toggle('active', shapeFillMode === 'stroke');
    if (shapeEditFillBtn) shapeEditFillBtn.classList.toggle('active', shapeFillMode === 'fill');
    if (shapeEditFillOnlyBtn) shapeEditFillOnlyBtn.classList.toggle('active', shapeFillMode === 'fillOnly');
  }
  function hideShapeEditTools() {
    if (shapeEditTools) {
      shapeEditTools.classList.add('hidden');
    }
  }
  function showShapeInstructionToast() {
    if (!shapeInstructionToast) return;
    if (shapeKind === 'bitmap') {
      if (bitmapFragmentPreserveSource) {
        shapeInstructionToast.innerHTML = 'Фрагмент скопирован <strong>как на слое</strong> (без перекраски). Перетащи, при необходимости измени размер/поворот. <strong>Зафиксировать фигуру</strong> — вставить, <strong>Отмена</strong> — отменить. Если нужна обводка/перекраска как у «Руки» — нажми в панели <strong>Контур</strong> или <strong>Заливка</strong>.';
      } else {
        shapeInstructionToast.innerHTML = 'Это кусок <strong>растрового рисунка</strong> с текущего слоя. Сверху: <strong>Контур</strong> — только обводка, <strong>Заливка</strong> — заливка и рамка; цвета и толщина контура — как у фигур. Тяни за середину — двигать, углы — размер, круг с ↻ — крутить. <strong>Зафиксировать</strong> — на холст, <strong>Отмена</strong> — вернуть как было.';
      }
    } else {
      shapeInstructionToast.innerHTML = 'Потяни фигуру за середину, тяни углы рамки для размера. <strong>Крутить</strong> — фиолетовый круг над фигурой и оранжевая точка с ↻ (наведи на них — подсказка на холсте). <strong>Синие</strong> линии — сетка холста, <strong>бирюзовые</strong> — оси габарита. Угол <strong>прилипает</strong> к 90°; <strong>Alt</strong> — без прилипания. В центре круга <strong>0</strong> — ровно. Дальше — <strong>«Зафиксировать фигуру»</strong> или <strong>«Отмена»</strong>.';
    }
    shapeInstructionToast.classList.remove('hidden');
  }
  function hideShapeInstructionToast() {
    if (shapeInstructionToast) shapeInstructionToast.classList.add('hidden');
  }
  function cancelPendingShape() {
    if (!shapePendingMove) return;
    if (shapeKind === 'bitmap' && blobPickCanvas) {
      const dctx = getDrawingContext();
      const bx = Math.min(shapeStartX, shapeEndX);
      const by = Math.min(shapeStartY, shapeEndY);
      const srcCan = blobPickSourceCanvas || blobPickCanvas;
      dctx.drawImage(srcCan, bx, by);
      blobPickCanvas = null;
      blobPickSourceCanvas = null;
      blobResizeBaseCanvas = null;
    }
    shapePendingIsDuplicate = false;
    shapePendingRotation = 0;
    shapePendingMove = false;
    shapeMoving = false;
    shapeResizing = false;
    resizeHandle = '';
    isDrawing = false;
    shapeKind = 'rect';
    bitmapFragmentPreserveSource = false;
    clearPreview();
    compositeToMain();
    hideShapeFixBar();
    hideShapeInstructionToast();
    hideShapeCompassTooltip();
    dismissExportStatusToast();
    setCanvasCursor();
    setToolActiveStates();
  }

  function drawPreviewShape(kind, x0, y0, x1, y1, showHandles) {
    if (!canvasPreview) return;
    const pctx = canvasPreview.getContext('2d');
    pctx.clearRect(0, 0, W, H);
    if (kind === 'bitmap' && blobPickCanvas) {
      const bx = Math.min(x0, x1), bw = Math.abs(x1 - x0), by = Math.min(y0, y1), bh = Math.abs(y1 - y0);
      const rcx = bx + bw / 2, rcy = by + bh / 2;
      const applyRot = shapePendingMove && kind !== 'curve';
      pctx.save();
      if (applyRot) {
        pctx.translate(rcx, rcy);
        pctx.rotate(shapePendingRotation);
        pctx.translate(-rcx, -rcy);
      }
      pctx.drawImage(blobPickCanvas, bx, by);
      if (showHandles) {
        const x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
        const cx = x + w / 2, cy = y + h / 2;
        const fr = getShapeEditFrameRect(x0, y0, x1, y1, kind);
        const frameX = fr.frameX, frameY = fr.frameY, frameW = fr.frameW, frameH = fr.frameH;
        const hx0 = x, hy0 = y, hx1 = x + w, hy1 = y + h, hcx = cx, hcy = cy;
        /* Внешняя «подсветка», чтобы фрагмент не сливался с фоном сразу после вырезания */
        pctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        pctx.lineWidth = 4;
        pctx.setLineDash([]);
        pctx.strokeRect(frameX - 3, frameY - 3, frameW + 6, frameH + 6);
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.95)';
        pctx.lineWidth = 2;
        pctx.setLineDash([4, 4]);
        pctx.strokeRect(frameX, frameY, frameW, frameH);
        pctx.setLineDash([]);
        pctx.fillStyle = 'rgba(255,255,255,0.95)';
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
        pctx.lineWidth = 1;
        const hr = 4;
        const pts = [[hx0, hy0], [hcx, hy0], [hx1, hy0], [hx1, hcy], [hx1, hy1], [hcx, hy1], [hx0, hy1], [hx0, hcy]];
        pts.forEach(function (p) {
          pctx.fillRect(p[0] - hr, p[1] - hr, hr * 2, hr * 2);
          pctx.strokeRect(p[0] - hr, p[1] - hr, hr * 2, hr * 2);
        });
        if (shapePendingIsDuplicate) {
          const inset = 10;
          const closeCx = frameX + frameW - inset;
          const closeCy = frameY + inset;
          const closeR = 9;
          pctx.beginPath();
          pctx.arc(closeCx, closeCy, closeR, 0, Math.PI * 2);
          pctx.fillStyle = 'rgba(255,255,255,0.98)';
          pctx.fill();
          pctx.strokeStyle = 'rgba(124, 110, 246, 0.95)';
          pctx.lineWidth = 1.5;
          pctx.stroke();
          pctx.strokeStyle = 'rgba(90, 70, 200, 0.95)';
          pctx.lineWidth = 1.5;
          const d = 4;
          pctx.beginPath();
          pctx.moveTo(closeCx - d, closeCy - d);
          pctx.lineTo(closeCx + d, closeCy + d);
          pctx.moveTo(closeCx + d, closeCy - d);
          pctx.lineTo(closeCx - d, closeCy + d);
          pctx.stroke();
        }
        const bTop = by;
        const compCx = rcx, compCy = bTop - SHAPE_COMPASS_ARM;
        const compKx = compCx + Math.sin(shapePendingRotation) * SHAPE_COMPASS_DIAL_R;
        const compKy = compCy - Math.cos(shapePendingRotation) * SHAPE_COMPASS_DIAL_R;
        pctx.setLineDash([]);
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.5)';
        pctx.lineWidth = 2;
        pctx.lineCap = 'round';
        pctx.beginPath();
        pctx.moveTo(rcx, bTop);
        pctx.lineTo(compCx, compCy);
        pctx.stroke();
        pctx.beginPath();
        pctx.arc(compCx, compCy, SHAPE_COMPASS_DIAL_R, 0, Math.PI * 2);
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.88)';
        pctx.lineWidth = 2.5;
        pctx.stroke();
        pctx.beginPath();
        pctx.moveTo(compCx, compCy);
        pctx.lineTo(compKx, compKy);
        pctx.strokeStyle = 'rgba(90, 70, 200, 0.75)';
        pctx.lineWidth = 2;
        pctx.stroke();
        pctx.beginPath();
        pctx.arc(compKx, compKy, SHAPE_COMPASS_KNOB_R, 0, Math.PI * 2);
        pctx.fillStyle = '#fb923c';
        pctx.fill();
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
        pctx.lineWidth = 1.5;
        pctx.stroke();
        pctx.fillStyle = '#ffffff';
        pctx.font = 'bold 14px "Segoe UI Symbol", "Apple Symbols", system-ui, sans-serif';
        pctx.textAlign = 'center';
        pctx.textBaseline = 'middle';
        pctx.fillText('\u21BB', compKx, compKy + 0.5);
        pctx.beginPath();
        pctx.arc(compCx, compCy, SHAPE_COMPASS_RESET_R, 0, Math.PI * 2);
        pctx.fillStyle = 'rgba(255,255,255,0.98)';
        pctx.fill();
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.75)';
        pctx.lineWidth = 1.5;
        pctx.stroke();
        pctx.fillStyle = 'rgba(90, 70, 200, 0.95)';
        pctx.font = 'bold 13px system-ui,Segoe UI,sans-serif';
        pctx.textAlign = 'center';
        pctx.textBaseline = 'middle';
        pctx.fillText('0', compCx, compCy + 1);
      }
      pctx.restore();
      if (showHandles && shouldShowShapeRotationGuide(kind)) {
        drawShapeRotationAlignmentGuide(pctx);
        drawShapeLocalBboxAxesScreenSpace(pctx, kind, x0, y0, x1, y1, rcx, rcy);
      }
      startShapeRotationGuideLoopIfNeeded();
      return;
    }
    const bx = Math.min(x0, x1), bw = Math.abs(x1 - x0), by = Math.min(y0, y1), bh = Math.abs(y1 - y0);
    const rcx = bx + bw / 2, rcy = by + bh / 2;
    const applyRot = shapePendingMove && kind !== 'curve';
    const rotAlign = applyRot && showHandles ? getShapeRotationAxisAlignmentStrength() : 0;
    pctx.save();
    if (applyRot) {
      pctx.translate(rcx, rcy);
      pctx.rotate(shapePendingRotation);
      pctx.translate(-rcx, -rcy);
    }
    if (showHandles && shapeEditColor) {
      var effectiveFillMode = (kind === 'line' && shapeFillMode === 'fillOnly') ? 'stroke' : shapeFillMode;
      var strokeCol = effectiveFillMode === 'fill' ? shapeEditStrokeColor : (effectiveFillMode === 'fillOnly' ? 'rgba(0,0,0,0)' : null);
      var strokeW = effectiveFillMode === 'fill' ? shapeEditStrokeWidth : (effectiveFillMode === 'fillOnly' ? 1 : shapeEditStrokeWidth);
      drawShapePath(pctx, kind, x0, y0, x1, y1, effectiveFillMode === 'stroke', shapeEditColor, strokeCol, strokeW);
    } else {
      pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
      pctx.lineWidth = 2;
      pctx.setLineDash([4, 4]);
      drawShapePath(pctx, kind, x0, y0, x1, y1, true);
      pctx.setLineDash([]);
    }
    if (applyRot && showHandles && rotAlign > 0.004) {
      var baseLw = shapeFillMode === 'fill' || shapeFillMode === 'stroke' ? shapeEditStrokeWidth : Math.max(1, parseInt(brushSize.value, 10) || 4);
      pctx.save();
      var ra = rotAlign;
      var blurPow = Math.pow(ra, 1.35);
      pctx.shadowBlur = 3 + blurPow * 32;
      pctx.shadowColor = 'rgba(253, 224, 130, ' + (0.2 + ra * 0.65) + ')';
      var glowStroke = 'rgba(255, 252, 235, ' + (0.12 + ra * 0.58) + ')';
      drawShapePath(pctx, kind, x0, y0, x1, y1, true, shapeEditColor, glowStroke, Math.max(1.5, baseLw * 0.4 + ra * ra * 3 + ra * 2));
      pctx.restore();
    }
    if (showHandles) {
      const x = Math.min(x0, x1), w = Math.abs(x1 - x0), y = Math.min(y0, y1), h = Math.abs(y1 - y0);
      const cx = x + w / 2, cy = y + h / 2;
      const fr = getShapeEditFrameRect(x0, y0, x1, y1, kind);
      const frameX = fr.frameX, frameY = fr.frameY, frameW = fr.frameW, frameH = fr.frameH;
      let hx0 = x, hy0 = y, hx1 = x + w, hy1 = y + h, hcx = cx, hcy = cy;
      if (kind === 'heart') {
        const f = getHeartEditFrame({ left: x, top: y, right: x + w, bottom: y + h, cx, cy });
        hx0 = f.frameLeft;
        hy0 = f.frameTop;
        hx1 = f.frameRight;
        hy1 = f.frameBottom;
        hcx = f.frameCx;
        hcy = f.frameCy;
      }
      pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
      pctx.lineWidth = 2;
      pctx.setLineDash([4, 4]);
      pctx.strokeRect(frameX, frameY, frameW, frameH);
      pctx.setLineDash([]);
      pctx.fillStyle = 'rgba(255,255,255,0.95)';
      pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
      pctx.lineWidth = 1;
      pctx.setLineDash([]);
      const hr = 4;
      const pts = [[hx0, hy0], [hcx, hy0], [hx1, hy0], [hx1, hcy], [hx1, hy1], [hcx, hy1], [hx0, hy1], [hx0, hcy]];
      pts.forEach(function (p) {
        pctx.fillRect(p[0] - hr, p[1] - hr, hr * 2, hr * 2);
        pctx.strokeRect(p[0] - hr, p[1] - hr, hr * 2, hr * 2);
      });
      if (kind === 'heart') {
        const sy = h / 2;
        const dipY = cy + sy * shapeHeartDip;
        pctx.fillRect(cx - hr, dipY - hr, hr * 2, hr * 2);
        pctx.strokeRect(cx - hr, dipY - hr, hr * 2, hr * 2);
      }
      if (shapePendingIsDuplicate) {
        const inset = 10;
        const closeCx = frameX + frameW - inset;
        const closeCy = frameY + inset;
        const closeR = 9;
        pctx.beginPath();
        pctx.arc(closeCx, closeCy, closeR, 0, Math.PI * 2);
        pctx.fillStyle = 'rgba(255,255,255,0.98)';
        pctx.fill();
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.95)';
        pctx.lineWidth = 1.5;
        pctx.stroke();
        pctx.strokeStyle = 'rgba(90, 70, 200, 0.95)';
        pctx.lineWidth = 1.5;
        const d = 4;
        pctx.beginPath();
        pctx.moveTo(closeCx - d, closeCy - d);
        pctx.lineTo(closeCx + d, closeCy + d);
        pctx.moveTo(closeCx + d, closeCy - d);
        pctx.lineTo(closeCx - d, closeCy + d);
        pctx.stroke();
      }
      if (kind !== 'curve') {
        const bTop = by;
        const compCx = rcx, compCy = bTop - SHAPE_COMPASS_ARM;
        const compKx = compCx + Math.sin(shapePendingRotation) * SHAPE_COMPASS_DIAL_R;
        const compKy = compCy - Math.cos(shapePendingRotation) * SHAPE_COMPASS_DIAL_R;
        pctx.setLineDash([]);
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.5)';
        pctx.lineWidth = 2;
        pctx.lineCap = 'round';
        pctx.beginPath();
        pctx.moveTo(rcx, bTop);
        pctx.lineTo(compCx, compCy);
        pctx.stroke();
        pctx.beginPath();
        pctx.arc(compCx, compCy, SHAPE_COMPASS_DIAL_R, 0, Math.PI * 2);
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.88)';
        pctx.lineWidth = 2.5;
        pctx.stroke();
        pctx.beginPath();
        pctx.moveTo(compCx, compCy);
        pctx.lineTo(compKx, compKy);
        pctx.strokeStyle = 'rgba(90, 70, 200, 0.75)';
        pctx.lineWidth = 2;
        pctx.stroke();
        pctx.beginPath();
        pctx.arc(compKx, compKy, SHAPE_COMPASS_KNOB_R, 0, Math.PI * 2);
        pctx.fillStyle = '#fb923c';
        pctx.fill();
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
        pctx.lineWidth = 1.5;
        pctx.stroke();
        pctx.fillStyle = '#ffffff';
        pctx.font = 'bold 14px "Segoe UI Symbol", "Apple Symbols", system-ui, sans-serif';
        pctx.textAlign = 'center';
        pctx.textBaseline = 'middle';
        pctx.fillText('\u21BB', compKx, compKy + 0.5);
        pctx.beginPath();
        pctx.arc(compCx, compCy, SHAPE_COMPASS_RESET_R, 0, Math.PI * 2);
        pctx.fillStyle = 'rgba(255,255,255,0.98)';
        pctx.fill();
        pctx.strokeStyle = 'rgba(124, 110, 246, 0.75)';
        pctx.lineWidth = 1.5;
        pctx.stroke();
        pctx.fillStyle = 'rgba(90, 70, 200, 0.95)';
        pctx.font = 'bold 13px system-ui,Segoe UI,sans-serif';
        pctx.textAlign = 'center';
        pctx.textBaseline = 'middle';
        pctx.fillText('0', compCx, compCy + 1);
      }
    }
    pctx.restore();
    if (showHandles && shouldShowShapeRotationGuide(kind)) {
      drawShapeRotationAlignmentGuide(pctx);
      if (kind !== 'curve') {
        drawShapeLocalBboxAxesScreenSpace(pctx, kind, x0, y0, x1, y1, rcx, rcy);
      }
    }
    startShapeRotationGuideLoopIfNeeded();
  }
  function commitPendingShape() {
    if (!shapePendingMove) return;
    pushUndoState();
    const dctx = getDrawingContext();
    const kindCommit = shapeKind;
    const cb = getShapeBounds();
    const rcx = cb.cx, rcy = cb.cy;
    dctx.save();
    dctx.translate(rcx, rcy);
    dctx.rotate(shapePendingRotation);
    dctx.translate(-rcx, -rcy);
    if (kindCommit === 'bitmap' && blobPickCanvas) {
      var needSC = !blobPickSourceCanvas ||
        blobPickSourceCanvas.width !== blobPickCanvas.width ||
        blobPickSourceCanvas.height !== blobPickCanvas.height;
      if (needSC) blobPickSourceCanvas = cloneCanvas(blobPickCanvas);
      if (!bitmapFragmentPreserveSource) {
        applyBitmapShapeColorsFromSource();
      }
      const bx = Math.min(shapeStartX, shapeEndX);
      const by = Math.min(shapeStartY, shapeEndY);
      dctx.drawImage(blobPickCanvas, bx, by);
    } else {
      var effectiveFillModeCommit = (kindCommit === 'line' && shapeFillMode === 'fillOnly') ? 'stroke' : shapeFillMode;
      var strokeCol = effectiveFillModeCommit === 'fill' ? shapeEditStrokeColor : (effectiveFillModeCommit === 'fillOnly' ? 'rgba(0,0,0,0)' : null);
      var strokeW = effectiveFillModeCommit === 'fill' ? shapeEditStrokeWidth : (effectiveFillModeCommit === 'fillOnly' ? 1 : shapeEditStrokeWidth);
      drawShapePath(dctx, kindCommit, shapeStartX, shapeStartY, shapeEndX, shapeEndY, effectiveFillModeCommit === 'stroke', shapeEditColor, strokeCol, strokeW);
    }
    dctx.restore();
    blobPickCanvas = null;
    blobPickSourceCanvas = null;
    blobResizeBaseCanvas = null;
    bitmapFragmentPreserveSource = false;
    clearPreview();
    saveLayerCanvasesToFrame();
    compositeToMain();
    renderTimeline();
    scheduleSaveProject();
    shapePendingIsDuplicate = false;
    shapePendingRotation = 0;
    shapePendingMove = false;
    shapeMoving = false;
    shapeResizing = false;
    resizeHandle = '';
    isDrawing = false;
    shapeKind = 'rect';
    hideShapeFixBar();
    hideShapeInstructionToast();
    hideShapeCompassTooltip();
    dismissExportStatusToast();
    paintCanvasPreviewOverlays();
    setToolActiveStates();
  }

  function drawCurvePath(dctx, x0, y0, x1, y1, c1x, c1y, c2x, c2y, c3x, c3y) {
    var lw = Math.max(1, parseInt(brushSize.value, 10) || 4);
    dctx.strokeStyle = brushColor.value;
    dctx.lineWidth = lw;
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
    dctx.beginPath();
    dctx.moveTo(x0, y0);
    if (c3x !== undefined && c3y !== undefined) {
      var mid1x = (c1x + c2x) * 0.5, mid1y = (c1y + c2y) * 0.5;
      var mid2x = (c2x + c3x) * 0.5, mid2y = (c2y + c3y) * 0.5;
      dctx.quadraticCurveTo(c1x, c1y, mid1x, mid1y);
      dctx.quadraticCurveTo(c2x, c2y, mid2x, mid2y);
      dctx.quadraticCurveTo(c3x, c3y, x1, y1);
    } else if (c2x !== undefined && c2y !== undefined) {
      dctx.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1);
    } else if (c1x !== undefined && c1y !== undefined) {
      dctx.quadraticCurveTo(c1x, c1y, x1, y1);
    } else {
      dctx.lineTo(x1, y1);
    }
    dctx.stroke();
  }

  function drawCurvePreview(pctx, mouseX, mouseY) {
    if (!pctx) return;
    pctx.clearRect(0, 0, W, H);
    pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
    pctx.lineWidth = 2;
    pctx.setLineDash([4, 4]);
    if (curveState === 'drawing') {
      pctx.beginPath();
      pctx.moveTo(curveStartX, curveStartY);
      pctx.lineTo(mouseX, mouseY);
      pctx.stroke();
    } else if (curveState === 'hasLine') {
      pctx.beginPath();
      pctx.moveTo(curveStartX, curveStartY);
      pctx.lineTo(curveEndX, curveEndY);
      pctx.stroke();
    } else if (curveState === 'hasOneBend' || curveState === 'draggingControl1') {
      pctx.beginPath();
      pctx.moveTo(curveStartX, curveStartY);
      pctx.quadraticCurveTo(curveControl1X, curveControl1Y, curveEndX, curveEndY);
      pctx.stroke();
      pctx.fillStyle = 'rgba(124, 110, 246, 0.5)';
      pctx.beginPath();
      pctx.arc(curveControl1X, curveControl1Y, 6, 0, Math.PI * 2);
      pctx.fill();
      pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
      pctx.stroke();
    } else if (curveState === 'hasTwoBends' || curveState === 'draggingControl2') {
      pctx.beginPath();
      pctx.moveTo(curveStartX, curveStartY);
      pctx.bezierCurveTo(curveControl1X, curveControl1Y, curveControl2X, curveControl2Y, curveEndX, curveEndY);
      pctx.stroke();
      pctx.fillStyle = 'rgba(124, 110, 246, 0.5)';
      pctx.beginPath();
      pctx.arc(curveControl1X, curveControl1Y, 6, 0, Math.PI * 2);
      pctx.fill();
      pctx.beginPath();
      pctx.arc(curveControl2X, curveControl2Y, 6, 0, Math.PI * 2);
      pctx.fill();
      pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
      pctx.stroke();
    } else if (curveState === 'hasThreeBends' || curveState === 'draggingControl3') {
      var m1x = (curveControl1X + curveControl2X) * 0.5, m1y = (curveControl1Y + curveControl2Y) * 0.5;
      var m2x = (curveControl2X + curveControl3X) * 0.5, m2y = (curveControl2Y + curveControl3Y) * 0.5;
      pctx.beginPath();
      pctx.moveTo(curveStartX, curveStartY);
      pctx.quadraticCurveTo(curveControl1X, curveControl1Y, m1x, m1y);
      pctx.quadraticCurveTo(curveControl2X, curveControl2Y, m2x, m2y);
      pctx.quadraticCurveTo(curveControl3X, curveControl3Y, curveEndX, curveEndY);
      pctx.stroke();
      pctx.fillStyle = 'rgba(124, 110, 246, 0.5)';
      pctx.beginPath();
      pctx.arc(curveControl1X, curveControl1Y, 6, 0, Math.PI * 2);
      pctx.fill();
      pctx.beginPath();
      pctx.arc(curveControl2X, curveControl2Y, 6, 0, Math.PI * 2);
      pctx.fill();
      pctx.beginPath();
      pctx.arc(curveControl3X, curveControl3Y, 6, 0, Math.PI * 2);
      pctx.fill();
      pctx.strokeStyle = 'rgba(124, 110, 246, 0.9)';
      pctx.stroke();
    }
    pctx.setLineDash([]);
  }

  function isCurvePending() {
    return curveState === 'hasLine' || curveState === 'hasOneBend' || curveState === 'hasTwoBends' || curveState === 'hasThreeBends';
  }
  function showCurveApplyBar() {
    if (curveApplyBar) curveApplyBar.classList.remove('hidden');
  }
  function hideCurveApplyBar() {
    if (curveApplyBar) curveApplyBar.classList.add('hidden');
    if (curveApplyBar) curveApplyBar.classList.remove('need-action');
  }
  function hideCurveInstructionToast() {
    if (curveInstructionToast) curveInstructionToast.classList.add('hidden');
  }
  function cancelCurve() {
    curveState = '';
    curveStartX = curveStartY = curveEndX = curveEndY = 0;
    curveControl1X = curveControl1Y = curveControl2X = curveControl2Y = curveControl3X = curveControl3Y = 0;
    clearPreview();
    hideCurveApplyBar();
    hideCurveInstructionToast();
    if (curveApplyBar) curveApplyBar.classList.remove('need-action');
    dismissExportStatusToast();
  }

  function commitCurveAndReset() {
    if (curveState === '') return;
    if (curveState === 'drawing') {
      curveState = '';
      clearPreview();
      hideCurveApplyBar();
      return;
    }
    pushUndoState();
    var dctx = getDrawingContext();
    if (curveState === 'hasLine') {
      drawCurvePath(dctx, curveStartX, curveStartY, curveEndX, curveEndY);
    } else if (curveState === 'hasOneBend') {
      drawCurvePath(dctx, curveStartX, curveStartY, curveEndX, curveEndY, curveControl1X, curveControl1Y);
    } else if (curveState === 'hasTwoBends') {
      drawCurvePath(dctx, curveStartX, curveStartY, curveEndX, curveEndY, curveControl1X, curveControl1Y, curveControl2X, curveControl2Y);
    } else if (curveState === 'hasThreeBends') {
      drawCurvePath(dctx, curveStartX, curveStartY, curveEndX, curveEndY, curveControl1X, curveControl1Y, curveControl2X, curveControl2Y, curveControl3X, curveControl3Y);
    }
    curveState = '';
    curveStartX = curveStartY = curveEndX = curveEndY = 0;
    curveControl1X = curveControl1Y = curveControl2X = curveControl2Y = curveControl3X = curveControl3Y = 0;
    clearPreview();
    hideCurveApplyBar();
    hideCurveInstructionToast();
    if (curveApplyBar) curveApplyBar.classList.remove('need-action');
    saveLayerCanvasesToFrame();
    compositeToMain();
    renderTimeline();
    scheduleSaveProject();
    dismissExportStatusToast();
  }

  function createEmptyImageData() {
    const data = ctx.createImageData(W, H);
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] = 255;
      data.data[i + 1] = 255;
      data.data[i + 2] = 255;
      data.data[i + 3] = 255;
    }
    return data;
  }

  function createLayer(name) {
    return { name: name || 'Слой', visible: true, imageData: null };
  }

  function cloneImageData(src) {
    if (!src) return null;
    const dst = ctx.createImageData(src.width, src.height);
    dst.data.set(src.data);
    return dst;
  }

  // --- Сохранение и загрузка проекта (IndexedDB + музыка) ---
  function openDB() {
    return new Promise(function (resolve, reject) {
      try {
        const r = indexedDB.open(IDB_NAME, 1);
        r.onerror = function () { reject(r.error); };
        r.onsuccess = function () { resolve(r.result); };
        r.onupgradeneeded = function (e) {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        };
      } catch (e) {
        reject(e);
      }
    });
  }

  function idbReqToPromise(req) {
    return new Promise(function (resolve, reject) {
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function imageDataToStorable(idata) {
    if (!idata || !idata.data) return null;
    const buf = idata.data.buffer.slice(idata.data.byteOffset, idata.data.byteOffset + idata.data.byteLength);
    return { w: idata.width, h: idata.height, data: buf };
  }

  function storableToImageData(obj) {
    if (!obj || !obj.data) return null;
    const img = ctx.createImageData(obj.w, obj.h);
    img.data.set(new Uint8ClampedArray(obj.data));
    return img;
  }

  function saveProject() {
    saveLayerCanvasesToFrame();
    const payload = {
      v: 1,
      savedAt: Date.now(),
      frames: frames.map(function (fr) {
        return {
          layers: fr.layers.map(function (ly) {
            return {
              name: ly.name,
              visible: ly.visible,
              imageData: imageDataToStorable(ly.imageData)
            };
          })
        };
      }),
      currentFrameIndex: currentFrameIndex,
      currentLayerIndex: currentLayerIndex,
      fps: fpsInput ? parseInt(fpsInput.value, 10) || 12 : 12,
      audioTracks: audioTracks
    };
    return openDB().then(function (db) {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const keysToRead = [IDB_KEY].concat(AUTOSAVE_PREV_KEYS);
      const readPromises = keysToRead.map(function (key) {
        return idbReqToPromise(store.get(key)).then(function (value) {
          return { key: key, value: value };
        });
      });
      return Promise.all(readPromises).then(function (readList) {
        const map = {};
        readList.forEach(function (entry) { map[entry.key] = entry.value; });
        for (let i = AUTOSAVE_PREV_KEYS.length - 1; i >= 1; i--) {
          const srcKey = AUTOSAVE_PREV_KEYS[i - 1];
          const dstKey = AUTOSAVE_PREV_KEYS[i];
          if (map[srcKey]) store.put(map[srcKey], dstKey);
          else store.delete(dstKey);
        }
        if (map[IDB_KEY]) store.put(map[IDB_KEY], AUTOSAVE_PREV_KEYS[0]);
        else store.delete(AUTOSAVE_PREV_KEYS[0]);
        store.put(payload, IDB_KEY);
        return new Promise(function (resolve, reject) {
          tx.oncomplete = function () {
            db.close();
            lastAutosaveAt = Date.now();
            if (typeof updateRestoreAutosaveButtonState === 'function') updateRestoreAutosaveButtonState();
            if (typeof updateAutosaveMiniStatus === 'function') updateAutosaveMiniStatus();
            resolve();
          };
          tx.onerror = function () {
            db.close();
            reject(tx.error);
          };
        });
      });
    }).catch(function (e) {
      console.warn('Редактор: не удалось сохранить проект.', e);
    });
  }

  function scheduleSaveProject() {
    if (saveProjectTimer) clearTimeout(saveProjectTimer);
    saveProjectTimer = setTimeout(saveProject, SAVE_DEBOUNCE_MS);
  }

  function applyLoadedPayload(payload) {
    if (!payload || !payload.frames || !Array.isArray(payload.frames) || payload.frames.length === 0) return false;
    frames = payload.frames.map(function (fr) {
      return {
        layers: fr.layers.map(function (ly) {
          return {
            name: ly.name || 'Слой',
            visible: ly.visible !== false,
            imageData: storableToImageData(ly.imageData || null)
          };
        })
      };
    });
    currentFrameIndex = Math.min(payload.currentFrameIndex || 0, Math.max(0, frames.length - 1));
    currentLayerIndex = 0;
    if (frames[currentFrameIndex] && frames[currentFrameIndex].layers.length) {
      currentLayerIndex = Math.min(payload.currentLayerIndex || 0, frames[currentFrameIndex].layers.length - 1);
    }
    if (fpsInput && typeof payload.fps === 'number') fpsInput.value = Math.max(1, Math.min(60, payload.fps));
    if (payload.audioTracks && Array.isArray(payload.audioTracks)) {
      audioTracks = payload.audioTracks.map(function (tr) {
        return {
          id: tr.id || 't' + Math.random().toString(36).slice(2),
          name: tr.name || 'Дорожка',
          muted: tr.muted === true,
          clips: (tr.clips || []).map(function (c) {
            return {
              startTime: typeof c.startTime === 'number' ? c.startTime : 0,
              duration: typeof c.duration === 'number' ? c.duration : 0,
              playbackRate: typeof c.playbackRate === 'number' ? Math.max(0.25, Math.min(4, c.playbackRate)) : 1,
              buffer: c.buffer || null,
              mimeType: c.mimeType || '',
              name: c.name || 'Клип'
            };
          })
        };
      });
    } else if (payload.audio && payload.audio.byteLength) {
      audioTracks = [{
        id: 't1',
        name: 'Дорожка 1',
        muted: false,
        clips: [{
          startTime: 0,
          duration: 0,
          playbackRate: 1,
          buffer: payload.audio,
          mimeType: payload.audioMimeType || 'audio/mpeg',
          name: payload.audioFileName || 'Музыка'
        }]
      }];
    } else {
      audioTracks = [];
    }
    selectedAudioClip = null;
    ensureLayerCanvases();
    compositeToMain();
    renderTimeline();
    renderLayersList();
    updatePlayhead();
    if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
    updateUndoButtonState();
    updateInsertPrevButtonState();
    if (frameCountEl) frameCountEl.textContent = frames.length;
    if (typeof renderAudioTimeline === 'function') renderAudioTimeline();
    return true;
  }

  function loadProject() {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.get(IDB_KEY);
        req.onsuccess = function () {
          const payload = req.result;
          db.close();
          if (payload && applyLoadedPayload(payload)) {
            resolve(true);
            return;
          }
          try {
            const raw = localStorage.getItem(PROJECT_KEY);
            if (raw) {
              const old = JSON.parse(raw);
              if (old && old.frames && Array.isArray(old.frames) && old.frames.length > 0) {
                const migrated = {
                  v: 1,
                  frames: old.frames.map(function (fr) {
                    return {
                      layers: fr.layers.map(function (ly) {
                        return {
                          name: ly.name || 'Слой',
                          visible: ly.visible !== false,
                          imageData: ly.imageData && ly.imageData.d
                            ? { w: ly.imageData.w, h: ly.imageData.h, data: base64ChunksToArrayBuffer(ly.imageData.d) }
                            : null
                        };
                      })
                    };
                  }),
                  currentFrameIndex: old.currentFrameIndex || 0,
                  currentLayerIndex: old.currentLayerIndex || 0,
                  fps: old.fps || 12,
                  audio: null,
                  audioFileName: '',
                  audioMimeType: ''
                };
                if (applyLoadedPayload(migrated)) {
                  saveProject();
                  try { localStorage.removeItem(PROJECT_KEY); } catch (e) {}
                  resolve(true);
                  return;
                }
              }
            }
          } catch (e) {}
          resolve(false);
        };
        req.onerror = function () {
          db.close();
          resolve(false);
        };
      });
    }).catch(function () {
      return Promise.resolve(false);
    });
  }

  function base64ChunksToArrayBuffer(chunks) {
    if (!Array.isArray(chunks)) return new ArrayBuffer(0);
    let totalLen = 0;
    const decoded = chunks.map(function (str) {
      const raw = atob(str);
      const arr = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
      totalLen += arr.length;
      return arr;
    });
    const out = new Uint8Array(totalLen);
    let offset = 0;
    decoded.forEach(function (arr) {
      out.set(arr, offset);
      offset += arr.length;
    });
    return out.buffer;
  }

  function clearProjectStorage() {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(IDB_KEY);
        tx.oncomplete = function () {
          db.close();
          resolve();
        };
        tx.onerror = function () {
          db.close();
          resolve();
        };
      });
    }).catch(function () {
      return Promise.resolve();
    });
  }

  function startEmptyProject() {
    audioTracks = [];
    selectedAudioClip = null;
    const layer0 = createLayer('Слой 1');
    layer0.imageData = null;
    frames = [{ layers: [layer0] }];
    currentFrameIndex = 0;
    currentLayerIndex = 0;
    undoStacks = {};
    ensureLayerCanvases();
    ctx.fillStyle = getCanvasBackgroundColor();
    ctx.fillRect(0, 0, W, H);
    compositeToMain();
    renderTimeline();
    renderLayersList();
    updatePlayhead();
    if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
    updateUndoButtonState();
    updateInsertPrevButtonState();
    if (frameCountEl) frameCountEl.textContent = frames.length;
    if (typeof renderAudioTimeline === 'function') renderAudioTimeline();
    if (typeof updateRestoreAutosaveButtonState === 'function') updateRestoreAutosaveButtonState();
  }

  // --- Слои: создание канвасов для текущего кадра ---
  function ensureLayerCanvases() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    const n = frame.layers.length;
    while (layerCanvases.length < n) {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      try {
        c.getContext('2d').imageSmoothingEnabled = false;
      } catch (e3) {}
      layerCanvases.push(c);
    }
    while (layerCanvases.length > n) layerCanvases.pop();
    for (let i = 0; i < n; i++) {
      const lctx = layerCanvases[i].getContext('2d');
      try {
        lctx.imageSmoothingEnabled = false;
      } catch (e4) {}
      if (frame.layers[i].imageData) {
        lctx.putImageData(frame.layers[i].imageData, 0, 0);
      } else {
        lctx.clearRect(0, 0, W, H);
      }
    }
  }

  function saveLayerCanvasesToFrame() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    for (let i = 0; i < frame.layers.length; i++) {
      frame.layers[i].imageData = layerCanvases[i].getContext('2d').getImageData(0, 0, W, H);
    }
  }

  function compositeToMain() {
    ctx.fillStyle = getCanvasBackgroundColor();
    ctx.fillRect(0, 0, W, H);
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    for (let i = 0; i < frame.layers.length; i++) {
      if (!frame.layers[i].visible) continue;
      ctx.drawImage(layerCanvases[i], 0, 0);
    }
    paintCanvasPreviewOverlays();
    // toDataURL в broadcast — очень тяжёлый; во время штриха не шлём превью во вторую вкладку
    if (!isDrawing) {
      broadcastExpandedCanvasFrame(false);
    }
  }

  function flushCompositeToMain() {
    if (compositeRafId != null) {
      cancelAnimationFrame(compositeRafId);
      compositeRafId = null;
    }
    compositeToMain();
  }

  function scheduleCompositeToMain() {
    if (compositeRafId != null) return;
    compositeRafId = requestAnimationFrame(function () {
      compositeRafId = null;
      compositeToMain();
    });
  }

  /** Превью на canvas-preview: скан «Руки» или кольцо размера кисти/ластика (не трогать во время фигуры/кривой/вырезания). */
  function isCanvasPreviewHeldByTransientDrawing() {
    if (tool === 'shape' && shapeKind === 'curve' && curveState !== '') return true;
    if (tool === 'shape' && isDrawing) return true;
    if (tool === 'cut' && isDrawing) return true;
    return false;
  }

  function getBrushCursorRadiusPx() {
    let size = Math.max(1, parseInt(brushSize && brushSize.value, 10) || 4);
    if (tool === 'pen' && drawMode === 'pen') size = Math.max(1, Math.floor(size * 0.5));
    return size / 2;
  }

  function shouldShowBrushCursorRing() {
    if (!canvasPreview) return false;
    if (hasActiveExpandedCanvasLock()) return false;
    if (!(tool === 'pen' || tool === 'eraser')) return false;
    if (canvasSpaceKeyDown || canvasViewportPanning) return false;
    if (!canvasPointerInside) return false;
    const r = getBrushCursorRadiusPx();
    const x = lastPointerX;
    const y = lastPointerY;
    if (x < -r - 2 || x > W + r + 2 || y < -r - 2 || y > H + r + 2) return false;
    return true;
  }

  function drawBrushCursorRing(pctx) {
    const x = lastPointerX;
    const y = lastPointerY;
    const r = getBrushCursorRadiusPx();
    if (r < 0.25) return;
    pctx.save();
    pctx.beginPath();
    pctx.arc(x, y, r, 0, Math.PI * 2);
    if (tool === 'eraser') {
      pctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      pctx.fill();
      pctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      pctx.lineWidth = 2;
      pctx.setLineDash([5, 4]);
      pctx.stroke();
      pctx.setLineDash([]);
      pctx.strokeStyle = 'rgba(25, 30, 42, 0.78)';
      pctx.lineWidth = 1;
      pctx.stroke();
    } else {
      const hex = brushColor && brushColor.value ? brushColor.value : '#7c6ef6';
      const rgb = hexToRgba(hex);
      const op = getBrushOpacity();
      pctx.fillStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (op * 0.2) + ')';
      pctx.fill();
      pctx.strokeStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + Math.min(1, op * 0.9 + 0.15) + ')';
      pctx.lineWidth = 1.5;
      pctx.stroke();
      pctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.38 + op * 0.28) + ')';
      pctx.lineWidth = 1;
      pctx.stroke();
    }
    pctx.restore();
  }

  function paintCanvasPreviewOverlays() {
    if (!canvasPreview || shapePendingMove) return;
    if (isCanvasPreviewHeldByTransientDrawing()) return;
    const pctx = canvasPreview.getContext('2d');
    pctx.clearRect(0, 0, W, H);
    if (tool === 'pick' && pickScanRegions.length > 0) {
      drawPickScanRectsOn(pctx);
      return;
    }
    if (shouldShowBrushCursorRing()) {
      drawBrushCursorRing(pctx);
    }
  }

  function schedulePaintCanvasPreviewOverlays() {
    if (overlayPreviewRaf != null) return;
    overlayPreviewRaf = requestAnimationFrame(function () {
      overlayPreviewRaf = null;
      paintCanvasPreviewOverlays();
    });
  }

  function drawPickScanRectsOn(pctx) {
    pctx.save();
    pctx.setLineDash([5, 4]);
    pctx.lineWidth = 1.5;
    pctx.font = 'bold 11px system-ui,Segoe UI,sans-serif';
    pctx.textBaseline = 'top';
    pickScanRegions.forEach(function (r, i) {
      const hue = (i * 47) % 360;
      pctx.strokeStyle = 'hsla(' + hue + ', 75%, 62%, 0.92)';
      pctx.fillStyle = 'hsla(' + hue + ', 70%, 40%, 0.92)';
      const rw = r.maxX - r.minX + 1;
      const rh = r.maxY - r.minY + 1;
      pctx.strokeRect(r.minX + 0.5, r.minY + 0.5, rw - 1, rh - 1);
      pctx.fillText(String(i + 1), r.minX + 3, r.minY + 2);
    });
    pctx.restore();
  }

  /**
   * Все связные области непрозрачности на слое (4-соседство), max ~600. Порциями через rAF, чтобы не блокировать UI.
   */
  function scanAllAlphaRegionsOnLayerAsync(layerCtx, minAlpha, minArea, onDone) {
    let idata;
    try {
      idata = layerCtx.getImageData(0, 0, W, H);
    } catch (eScan) {
      onDone([]);
      return;
    }
    const data = idata.data;
    const seen = new Uint8Array(W * H);
    const out = [];
    const MAX_REGIONS = 600;
    const MIN_AREA = minArea != null ? minArea : 12;
    const FLOOD_BUDGET = 16000;
    let y = 0;
    let x = 0;
    let flood = null;

    function finishRegion() {
      if (flood.count >= MIN_AREA) {
        out.push({ minX: flood.minX, minY: flood.minY, maxX: flood.maxX, maxY: flood.maxY, count: flood.count });
      }
      flood = null;
      if (out.length >= MAX_REGIONS) {
        onDone(out);
        return true;
      }
      x++;
      if (x >= W) {
        x = 0;
        y++;
      }
      return false;
    }

    function drainFlood() {
      const stack = flood.stack;
      let ops = 0;
      while (stack.length && ops < FLOOD_BUDGET) {
        const c = stack.pop();
        const cx = c[0];
        const cy = c[1];
        const i = cy * W + cx;
        if (seen[i]) continue;
        if (data[i * 4 + 3] < minAlpha) continue;
        seen[i] = 1;
        flood.count++;
        if (cx < flood.minX) flood.minX = cx;
        if (cx > flood.maxX) flood.maxX = cx;
        if (cy < flood.minY) flood.minY = cy;
        if (cy > flood.maxY) flood.maxY = cy;
        stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
        ops++;
      }
      if (stack.length) {
        requestAnimationFrame(drainFlood);
        return;
      }
      if (finishRegion()) return;
      scanStep();
    }

    function scanStep() {
      if (flood) {
        drainFlood();
        return;
      }
      const t0 = performance.now();
      while (y < H) {
        while (x < W) {
          const idx = y * W + x;
          if (seen[idx]) {
            x++;
            if (performance.now() - t0 > 14) {
              requestAnimationFrame(scanStep);
              return;
            }
            continue;
          }
          if (data[idx * 4 + 3] < minAlpha) {
            x++;
            if (performance.now() - t0 > 14) {
              requestAnimationFrame(scanStep);
              return;
            }
            continue;
          }
          flood = {
            stack: [[x, y]],
            minX: x,
            maxX: x,
            minY: y,
            maxY: y,
            count: 0
          };
          requestAnimationFrame(drainFlood);
          return;
        }
        x = 0;
        y++;
        if (performance.now() - t0 > 14) {
          requestAnimationFrame(scanStep);
          return;
        }
      }
      onDone(out);
    }

    requestAnimationFrame(scanStep);
  }

  function runPickScanAllRegions() {
    if (tool !== 'pick' || shapePendingMove) {
      if (shapePendingMove) showSurpriseToast('Сначала нажми <strong>«Зафиксировать»</strong> или <strong>«Отмена»</strong> для текущего выделения.', 'shape-left');
      return;
    }
    if (btnPickScanAll) btnPickScanAll.disabled = true;
    showSurpriseToast(
      '<strong>Что делает кнопка:</strong> на <strong>текущем слое</strong> ищутся все отдельные «островка» непрозрачности; на холсте появятся <strong>рамки и номера</strong> — так видно, сколько кусков и куда кликать «Рукой». Слипшиеся фигуры = одна область. На большом холсте подсчёт идёт по шагам, окно не должно «замирать».',
      'shape-left'
    );
    const layerCtx = getDrawingContext();
    window.setTimeout(function () {
      requestAnimationFrame(function () {
        scanAllAlphaRegionsOnLayerAsync(layerCtx, 18, 12, function (regions) {
          try {
            pickScanRegions = regions;
            compositeToMain();
            var n = pickScanRegions.length;
            var msg = 'Готово: на слое <strong>' + n + '</strong> отдельных «островков» по непрозрачности (см. номера на холсте). ';
            if (n >= 600) msg += '<strong>Лимит 600</strong> — очень много мелочи. ';
            msg += 'Если фигуры <strong>соприкасаются</strong> — это <strong>одна</strong> область.';
            showSurpriseToast(msg, 'shape-left');
          } finally {
            if (btnPickScanAll) btnPickScanAll.disabled = false;
          }
        });
      });
    }, 0);
  }

  function getDrawingContext() {
    return layerCanvases[currentLayerIndex].getContext('2d');
  }

  function cloneCanvas(canvasEl) {
    const c2 = document.createElement('canvas');
    c2.width = canvasEl.width;
    c2.height = canvasEl.height;
    c2.getContext('2d').drawImage(canvasEl, 0, 0);
    return c2;
  }

  /**
   * Связная область по непрозрачности (4-соседство) на текущем слое — «замкнутый» островок рисунка.
   */
  function floodFillAlphaIsland(layerCtx, sx, sy, minAlpha, minArea) {
    const idata = layerCtx.getImageData(0, 0, W, H);
    const data = idata.data;
    const si = (sy * W + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    const visited = new Uint8Array(W * H);
    let minX = sx, maxX = sx, minY = sy, maxY = sy;
    let count = 0;
    const stack = [[sx, sy]];
    while (stack.length) {
      const [x, y] = stack.pop();
      if (x < 0 || x >= W || y < 0 || y >= H) continue;
      const ii = y * W + x;
      if (visited[ii]) continue;
      const di = ii * 4;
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
    return { visited, data, idata, minX, minY, maxX, maxY, count };
  }

  /** Связная область по цвету точки клика (допуск к seed RGB), 4-соседство. Иначе заливка «ползёт» по градиенту/антиалиасингу на весь фон. */
  function floodFillColorIslandRelativeRgbSq(layerCtx, sx, sy, relTolSq, minAlpha, minArea, maxCount) {
    sx = Math.floor(sx);
    sy = Math.floor(sy);
    if (sx < 0 || sx >= W || sy < 0 || sy >= H) return null;
    const idata = layerCtx.getImageData(0, 0, W, H);
    const data = idata.data;
    const si = (sy * W + sx) * 4;
    if (data[si + 3] < minAlpha) return null;
    const sr = data[si], sg = data[si + 1], sb = data[si + 2];
    const visited = new Uint8Array(W * H);
    const stack = [[sx, sy]];
    visited[sy * W + sx] = 1;
    let minX = sx, maxX = sx, minY = sy, maxY = sy;
    let count = 0;
    while (stack.length) {
      const p = stack.pop();
      const x = p[0], y = p[1];
      const ii = y * W + x;
      const di = ii * 4;
      count++;
      if (count > maxCount) return null;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].forEach(function (nb) {
        const nx = nb[0], ny = nb[1];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) return;
        const ni = ny * W + nx;
        if (visited[ni]) return;
        const nidx = ni * 4;
        if (data[nidx + 3] < minAlpha) return;
        const dr = data[nidx] - sr, dg = data[nidx + 1] - sg, db = data[nidx + 2] - sb;
        if (dr * dr + dg * dg + db * db > relTolSq) return;
        visited[ni] = 1;
        stack.push([nx, ny]);
      });
    }
    if (count < minArea) return null;
    return { visited, data, idata, minX, minY, maxX, maxY, count };
  }

  function beginBlobPickFromCanvas(mx, my) {
    const px = Math.floor(mx);
    const py = Math.floor(my);
    if (px < 0 || px >= W || py < 0 || py >= H) return;
    const layerCtx = getDrawingContext();
    const pixels = W * H;
    const maxIsland = 250000;
    const relTol = 90 * 90;
    let hitA = floodFillAlphaIsland(layerCtx, px, py, 18, 20);
    const alphaTooBig = hitA && (hitA.count > maxIsland || hitA.count > pixels * 0.38);
    if (alphaTooBig) hitA = null;
    const hitC = floodFillColorIslandRelativeRgbSq(layerCtx, px, py, relTol, 18, 8, maxIsland);
    let hit = null;
    if (hitA && hitC) {
      /* Цветовой остров заметно меньше альфа-связного — типично фигура на сплошном непрозрачном фоне (один alpha-компонент). */
      if (hitC.count < hitA.count * 0.78) {
        hit = hitC;
      } else {
        hit = hitA;
      }
    } else if (hitA) {
      hit = hitA;
    } else {
      hit = hitC;
    }
    if (!hit) {
      showSurpriseToast('Нажми на <strong>непрозрачный</strong> рисунок. Ищем связную область по касанию пикселей (только <strong>текущий слой</strong>).', 'shape-left');
      return;
    }
    if (hit.count > 250000) {
      showSurpriseToast('Область слишком большая — попробуй выделить меньший фрагмент.', 'shape-left');
      return;
    }
    pickScanRegions = [];
    paintCanvasPreviewOverlays();
    /* Как при вырезании «перенести»: сохраняем исходные цвета фрагмента; перекраска — только после выбора Контур/Заливка в панели */
    bitmapFragmentPreserveSource = true;
    pushUndoState();
    const visited = hit.visited;
    const data = hit.data;
    const idata = hit.idata;
    expandPickVisitedMaskForAntialias(visited, data, 2);
    const b = recomputeVisitedBounds(visited);
    if (!b) {
      showSurpriseToast('Не удалось построить область выделения.', 'shape-left');
      return;
    }
    const holeMatte = computePickHoleMatteRGBA(visited, data);
    const minX = b.minX,
      minY = b.minY,
      maxX = b.maxX,
      maxY = b.maxY;
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    blobPickCanvas = document.createElement('canvas');
    blobPickCanvas.width = bw;
    blobPickCanvas.height = bh;
    const bctx = blobPickCanvas.getContext('2d');
    const out = bctx.createImageData(bw, bh);
    const od = out.data;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const vi = y * W + x;
        if (!visited[vi]) continue;
        const srci = vi * 4;
        const di = ((y - minY) * bw + (x - minX)) * 4;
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
    layerCtx.putImageData(idata, 0, 0);
    bctx.putImageData(out, 0, 0);
    shapeStartX = minX;
    shapeStartY = minY;
    shapeEndX = maxX + 1;
    shapeEndY = maxY + 1;
    shapeKind = 'bitmap';
    shapePendingRotation = 0;
    shapePendingMove = true;
    shapePendingIsDuplicate = false;
    blobResizeBaseCanvas = null;
    shapeEditColor = brushColor ? brushColor.value : '#7c6ef6';
    shapeEditStrokeColor = brushColor ? brushColor.value : '#4c1d95';
    shapeEditStrokeWidth = Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, parseInt(brushSize && brushSize.value, 10) || 2));
    blobPickSourceCanvas = cloneCanvas(blobPickCanvas);
    showShapeFixBar();
    showShapeEditTools();
    showShapeInstructionToast();
    drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
    compositeToMain();
    setToolActiveStates();
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (c) {
      const h = Math.max(0, Math.min(255, Math.round(c))).toString(16);
      return h.length === 1 ? '0' + h : h;
    }).join('');
  }

  function pushUndoState() {
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) return;
    if (!undoStacks[currentFrameIndex]) undoStacks[currentFrameIndex] = {};
    if (!undoStacks[currentFrameIndex][currentLayerIndex]) undoStacks[currentFrameIndex][currentLayerIndex] = [];
    const stack = undoStacks[currentFrameIndex][currentLayerIndex];
    const idata = layerCanvases[currentLayerIndex].getContext('2d').getImageData(0, 0, W, H);
    const clone = ctx.createImageData(W, H);
    clone.data.set(idata.data);
    stack.push(clone);
    if (stack.length > UNDO_MAX) stack.shift();
    if (btnUndo) btnUndo.disabled = false;
  }

  /** Сохранить в стек отмены текущее состояние слоя из frame (как после последнего сохранения). Нужно для замены цвета и поворота, чтобы откатывать только это действие, а не рисование. */
  function pushUndoStateFromFrame() {
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) return;
    if (!undoStacks[currentFrameIndex]) undoStacks[currentFrameIndex] = {};
    if (!undoStacks[currentFrameIndex][currentLayerIndex]) undoStacks[currentFrameIndex][currentLayerIndex] = [];
    const stack = undoStacks[currentFrameIndex][currentLayerIndex];
    const src = frame.layers[currentLayerIndex].imageData;
    const clone = ctx.createImageData(W, H);
    if (src && src.data) {
      clone.data.set(src.data);
    } else {
      clone.data.fill(0);
    }
    stack.push(clone);
    if (stack.length > UNDO_MAX) stack.shift();
    if (btnUndo) btnUndo.disabled = false;
  }

  function undo() {
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) return;
    const stack = undoStacks[currentFrameIndex] && undoStacks[currentFrameIndex][currentLayerIndex];
    if (!stack || stack.length === 0) return;
    const prev = stack.pop();
    layerCanvases[currentLayerIndex].getContext('2d').putImageData(prev, 0, 0);
    frame.layers[currentLayerIndex].imageData = prev;
    compositeToMain();
    renderTimeline();
    updateUndoButtonState();
  }

  function updateUndoButtonState() {
    if (!btnUndo) return;
    const stack = undoStacks[currentFrameIndex] && undoStacks[currentFrameIndex][currentLayerIndex];
    btnUndo.disabled = !stack || stack.length === 0;
  }

  // --- Рисование ---
  function startDraw(e) {
    if (hasActiveExpandedCanvasLock()) {
      e.preventDefault();
      guardFrameEditLockToast();
      return;
    }
    e.preventDefault();
    const { x, y } = getRelativeCoords(e);
    const px = Math.floor(x);
    const py = Math.floor(y);

    if (shapePendingMove) {
      var editingVectorShape0 = tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap';
      var editingBitmapPick0 = tool === 'pick' && shapeKind === 'bitmap';
      const editingShapeLike = editingVectorShape0 || editingBitmapPick0;
      if (!editingShapeLike) {
        commitPendingShape();
        return;
      }
      if (tool === 'shape' && shapeKind === 'curve') {
        commitPendingShape();
        return;
      }
      if (hitTestShapeRotateReset(x, y)) {
        shapePendingRotation = 0;
        drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
        compositeToMain();
        return;
      }
      if (hitTestShapeDuplicateClose(x, y)) {
        cancelPendingShape();
        return;
      }
      if (hitTestShapeRotateHandle(x, y)) {
        shapeResizing = true;
        resizeHandle = 'rotate';
        blobResizeBaseCanvas = null;
        moveStartMouseX = x;
        moveStartMouseY = y;
        moveStartShapeStartX = shapeStartX;
        moveStartShapeStartY = shapeStartY;
        moveStartShapeEndX = shapeEndX;
        moveStartShapeEndY = shapeEndY;
        isDrawing = true;
        return;
      }
      const handle = hitTestShapeHandle(x, y);
      if (handle) {
        shapeResizing = true;
        resizeHandle = handle;
        if (shapeKind === 'bitmap' && blobPickCanvas && handle !== 'heartDip') {
          blobResizeBaseCanvas = cloneCanvas(blobPickSourceCanvas || blobPickCanvas);
        }
        moveStartMouseX = x;
        moveStartMouseY = y;
        moveStartShapeStartX = shapeStartX;
        moveStartShapeStartY = shapeStartY;
        moveStartShapeEndX = shapeEndX;
        moveStartShapeEndY = shapeEndY;
        isDrawing = true;
        return;
      }
      if (!hitTestShapeBody(x, y)) return;
      shapeMoving = true;
      moveStartMouseX = x;
      moveStartMouseY = y;
      moveStartShapeStartX = shapeStartX;
      moveStartShapeStartY = shapeStartY;
      moveStartShapeEndX = shapeEndX;
      moveStartShapeEndY = shapeEndY;
      isDrawing = true;
      return;
    }

    if (pickingForReplaceColor) {
      if (px >= 0 && px < W && py >= 0 && py < H && colorFromInput) {
        const pixel = ctx.getImageData(px, py, 1, 1).data;
        colorFromInput.value = rgbToHex(pixel[0], pixel[1], pixel[2]);
        if (colorFromSwatch) colorFromSwatch.style.backgroundColor = colorFromInput.value;
      }
      pickingForReplaceColor = false;
      if (btnPipetteFrom) btnPipetteFrom.classList.remove('picking');
      canvas.style.cursor = '';
      return;
    }

    if (tool === 'pick' && !shapePendingMove) {
      if (e.button !== 0) return;
      const frame = frames[currentFrameIndex];
      if (!frame || currentLayerIndex >= frame.layers.length) return;
      beginBlobPickFromCanvas(x, y);
      return;
    }

    if (tool === 'pipette') {
      if (px < 0 || px >= W || py < 0 || py >= H) return;
      const pixel = ctx.getImageData(px, py, 1, 1).data;
      const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
      if (brushColor) {
        brushColor.value = hex;
        if (brushColorSwatch) brushColorSwatch.style.backgroundColor = hex;
        syncPendingShapeColorFromBrush();
      }
      return;
    }

    if (tool === 'fill' && px >= 0 && px < W && py >= 0 && py < H) {
      const frame = frames[currentFrameIndex];
      if (!frame || currentLayerIndex >= frame.layers.length) return;
      const dctx = getDrawingContext();
      const idata = dctx.getImageData(0, 0, W, H);
      const data = idata.data;
      const fillRgb = hexToRgba(brushColor.value);
      fillRgb[3] = Math.round(255 * getFillOpacity());
      const fillTol = getFillTolerance();
      const useOpacity = !!(fillOpacityRegionInput && fillOpacityRegionInput.checked);
      const useFollow = !!(fillFollowGradientInput && fillFollowGradientInput.checked);
      const relRgbSq = getFillRelativeNeighborTolSq();
      const fillOpacityMaxFrac = 0.26;
      let mask;
      let opacityAutoFallback = false;
      if (useFollow) {
        mask = floodFillMaskRelativeRgbFromData(data, W, H, x, y, relRgbSq, 18, 4, 250000);
      } else if (useOpacity) {
        mask = floodFillMaskAlphaConnected(data, x, y, 18);
        if (mask && mask.count > W * H * fillOpacityMaxFrac) {
          opacityAutoFallback = true;
          mask = floodFillMaskRelativeRgbFromData(data, W, H, x, y, relRgbSq, 18, 4, 250000);
          if (!mask || mask.count < 1) {
            mask = floodFillMaskOnly(data, x, y, fillTol);
          }
        }
      } else {
        mask = floodFillMaskOnly(data, x, y, fillTol);
      }
      if (!mask || mask.count < 1) return;
      if (opacityAutoFallback) {
        showSurpriseToast(
          'Слой почти весь непрозрачен — «по непрозрачности» залил бы весь холст. Использована заливка <strong>по шагу цвета</strong> (как «Рука»). Чувствительность к границам цвета на градиенте настраиваются <strong>допуском заливки</strong> и <strong>толщиной линии</strong> кисти.',
          'shape-left'
        );
      }
      if (colorsMatch(fillRgb, mask.target, FILL_COLOR_MATCH_SKIP)) return;
      pushUndoState();
      const useGrad = fillGradientEnableInput && fillGradientEnableInput.checked &&
        fillGradientColor2Input && /^#[0-9a-fA-F]{6}$/i.test(fillGradientColor2Input.value);
      if (useGrad) {
        const rgb2 = hexToRgba(fillGradientColor2Input.value);
        rgb2[3] = fillRgb[3];
        if (fillGradientRadialInput && fillGradientRadialInput.checked) {
          applyFillRadialToMaskedPixels(data, mask.seen, px, py, fillRgb, rgb2);
        } else {
          applyFillGradientToMaskedPixels(data, mask.seen, mask.minX, mask.minY, mask.maxX, mask.maxY, fillRgb, rgb2);
        }
      } else {
        applySolidToMaskedRegion(data, mask.seen, fillRgb);
      }
      dctx.putImageData(idata, 0, 0);
      saveLayerCanvasesToFrame();
      compositeToMain();
      renderTimeline();
      scheduleSaveProject();
      return;
    }

    if (tool === 'removeBg' && px >= 0 && px < W && py >= 0 && py < H) {
      const frame = frames[currentFrameIndex];
      if (!frame || currentLayerIndex >= frame.layers.length) return;
      const layerCtx = getDrawingContext();
      const pixel = layerCtx.getImageData(px, py, 1, 1).data;
      if (pixel[3] < 10) {
        showSurpriseToast('Нажми на <strong>непрозрачный</strong> фон.', 'shape-left');
        return;
      }
      pushUndoStateFromFrame();
      const dctx = getDrawingContext();
      const tolSq = getRemoveBgToleranceSq();
      if (getRemoveBgModeAll()) {
        replaceColorWithTransparentGlobally(dctx, pixel[0], pixel[1], pixel[2], tolSq);
      } else {
        floodFillToTransparent(dctx, px, py, tolSq);
      }
      saveLayerCanvasesToFrame();
      compositeToMain();
      renderTimeline();
      scheduleSaveProject();
      return;
    }

    if (tool === 'shape' && shapeKind === 'curve') {
      const frame = frames[currentFrameIndex];
      if (!frame || frame.layers.length === 0 || currentLayerIndex >= frame.layers.length) return;
      if (curveState === 'hasLine' && e.button !== 2) {
        e.preventDefault();
        curveControl1X = x;
        curveControl1Y = y;
        curveState = 'draggingControl1';
        isDrawing = true;
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (curveState === 'hasOneBend' && e.button !== 2) {
        e.preventDefault();
        curveControl2X = x;
        curveControl2Y = y;
        curveState = 'draggingControl2';
        isDrawing = true;
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (curveState === 'hasTwoBends' && e.button !== 2) {
        e.preventDefault();
        curveControl3X = x;
        curveControl3Y = y;
        curveState = 'draggingControl3';
        isDrawing = true;
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (curveState === '') {
        e.preventDefault();
        curveStartX = x;
        curveStartY = y;
        curveState = 'drawing';
        isDrawing = true;
        clearPreview();
        return;
      }
    }
    if (tool === 'cut') {
      if (e.button !== 0) return;
      const frame = frames[currentFrameIndex];
      if (!frame || frame.layers.length === 0 || currentLayerIndex >= frame.layers.length) return;
      isDrawing = true;
      shapeStartX = x;
      shapeStartY = y;
      lastX = x;
      lastY = y;
      clearPreview();
      return;
    }
    if (tool === 'shape') {
      const frame = frames[currentFrameIndex];
      if (!frame || frame.layers.length === 0 || currentLayerIndex >= frame.layers.length) return;
      pushUndoState();
      isDrawing = true;
      shapeStartX = x;
      shapeStartY = y;
      lastX = x;
      lastY = y;
      if (shapeKind === 'heart') shapeHeartDip = 0.1;
      shapePendingRotation = 0;
      clearPreview();
      return;
    }

    if (tool === 'shape' && shapeKind === 'curve') return;
    const frame = frames[currentFrameIndex];
    if (!frame || frame.layers.length === 0 || currentLayerIndex >= frame.layers.length) return;
    pushUndoState();
    isDrawing = true;
    lastX = x;
    lastY = y;
  }

  var curvePreviewRaf = null;
  function scheduleCurvePreviewRedraw(mouseX, mouseY) {
    if (curvePreviewRaf) return;
    var px = mouseX, py = mouseY;
    curvePreviewRaf = requestAnimationFrame(function () {
      curvePreviewRaf = null;
      var pctx = canvasPreview && canvasPreview.getContext('2d');
      drawCurvePreview(pctx, px, py);
    });
  }
  function moveDraw(e) {
    e.preventDefault();
    const { x, y } = getRelativeCoords(e);
    lastPointerX = x;
    lastPointerY = y;
    if (tool === 'cut' && isDrawing && typeof e.buttons === 'number' && (e.buttons & 1) === 0) {
      isDrawing = false;
      clearPreview();
      return;
    }

    if (shapePendingMove && ((tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') || (tool === 'pick' && shapeKind === 'bitmap'))) {
      updateShapeEditCursor(x, y);
      updateShapeCompassTooltip(x, y);
      if (!shapeMoving && !shapeResizing) return;
    } else {
      hideShapeCompassTooltip();
    }

    if (shapeMoving) {
      var dx = x - moveStartMouseX, dy = y - moveStartMouseY;
      shapeStartX = moveStartShapeStartX + dx;
      shapeStartY = moveStartShapeStartY + dy;
      shapeEndX = moveStartShapeEndX + dx;
      shapeEndY = moveStartShapeEndY + dy;
      drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
      scheduleCompositeToMain();
      return;
    }

    if (shapeResizing) {
      if (resizeHandle === 'rotate') {
        const b = getShapeBounds();
        // Только экран + центр фигуры: не используем screenToShapeLocal здесь — иначе при движении мыши угол «пляшет».
        var rawRot = Math.atan2(y - b.cy, x - b.cx) + Math.PI / 2;
        shapePendingRotation = snapShapeRotationToAxes(rawRot, !!e.altKey);
        drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
        scheduleCompositeToMain();
        return;
      }
      if (resizeHandle === 'heartDip') {
        const b = getShapeBounds();
        const sy = (b.bottom - b.top) / 2;
        if (sy > 0) {
          const loc = screenToShapeLocal(x, y);
          shapeHeartDip = (loc.y - b.cy) / sy;
          shapeHeartDip = Math.max(-0.5, Math.min(0.5, shapeHeartDip));
        }
        drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
        scheduleCompositeToMain();
        return;
      }
      // При повороте меняем размеры в локальных осях фигуры, иначе ручки после поворота "не отзываются".
      const loc0 = screenToShapeLocal(moveStartMouseX, moveStartMouseY);
      const loc1 = screenToShapeLocal(x, y);
      var dx = loc1.x - loc0.x, dy = loc1.y - loc0.y;
      var L = Math.min(moveStartShapeStartX, moveStartShapeEndX);
      var R = Math.max(moveStartShapeStartX, moveStartShapeEndX);
      var T = Math.min(moveStartShapeStartY, moveStartShapeEndY);
      var B = Math.max(moveStartShapeStartY, moveStartShapeEndY);
      var minSz = 4;
      switch (resizeHandle) {
        case 'nw': L = L + dx; T = T + dy; break;
        case 'n':  T = T + dy; break;
        case 'ne': R = R + dx; T = T + dy; break;
        case 'e':  R = R + dx; break;
        case 'se': R = R + dx; B = B + dy; break;
        case 's':  B = B + dy; break;
        case 'sw': L = L + dx; B = B + dy; break;
        case 'w':  L = L + dx; break;
      }
      if (R - L < minSz) { if (resizeHandle === 'e' || resizeHandle === 'ne' || resizeHandle === 'se') L = R - minSz; else R = L + minSz; }
      if (B - T < minSz) { if (resizeHandle === 's' || resizeHandle === 'se' || resizeHandle === 'sw') T = B - minSz; else B = T + minSz; }
      shapeStartX = L;
      shapeStartY = T;
      shapeEndX = R;
      shapeEndY = B;
      if (shapeKind === 'bitmap' && blobPickCanvas && blobResizeBaseCanvas && resizeHandle !== 'rotate' && resizeHandle !== 'heartDip') {
        const b = getShapeBounds();
        const nw = Math.max(4, Math.round(b.right - b.left));
        const nh = Math.max(4, Math.round(b.bottom - b.top));
        const src = blobResizeBaseCanvas;
        if (!bitmapScaleScratch) bitmapScaleScratch = document.createElement('canvas');
        if (bitmapScaleScratch.width !== nw || bitmapScaleScratch.height !== nh) {
          bitmapScaleScratch.width = nw;
          bitmapScaleScratch.height = nh;
        }
        const sc = bitmapScaleScratch.getContext('2d');
        try {
          sc.imageSmoothingEnabled = true;
        } catch (e5) {}
        sc.clearRect(0, 0, nw, nh);
        sc.drawImage(src, 0, 0, src.width, src.height, 0, 0, nw, nh);
        blobPickCanvas = bitmapScaleScratch;
        // Перекраска из панели — один раз при отпускании мыши (см. endDraw), иначе каждый mousemove копирует все пиксели
      }
      drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
      scheduleCompositeToMain();
      return;
    }

    if (tool === 'shape' && shapeKind === 'curve') {
      if (curveState === 'draggingControl1') {
        curveControl1X = x;
        curveControl1Y = y;
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (curveState === 'draggingControl2') {
        curveControl2X = x;
        curveControl2Y = y;
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (curveState === 'draggingControl3') {
        curveControl3X = x;
        curveControl3Y = y;
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (curveState === 'drawing') {
        scheduleCurvePreviewRedraw(x, y);
        return;
      }
    }
    if (tool === 'shape' && isDrawing) {
      drawPreviewShape(shapeKind, shapeStartX, shapeStartY, x, y);
      return;
    }
    if (tool === 'cut' && isDrawing) {
      drawPreviewShape('rect', shapeStartX, shapeStartY, x, y);
      return;
    }

    /* Кольцо кисти — только для pen/eraser; иначе (Рука, заливка…) rAF на каждом mousemove грузит страницу */
    if (tool === 'pipette' || !isDrawing) {
      if (tool === 'pen' || tool === 'eraser') {
        schedulePaintCanvasPreviewOverlays();
      }
      return;
    }
    if (tool === 'shape' && shapeKind === 'curve') return;
    const dctx = getDrawingContext();
    let size = Math.max(1, parseInt(brushSize.value, 10) || 4);
    if (tool === 'pen' && drawMode === 'pen') size = Math.max(1, Math.floor(size * 0.5));

    if (tool === 'eraser') {
      dctx.globalCompositeOperation = 'destination-out';
      dctx.strokeStyle = 'rgba(0,0,0,1)';
      dctx.lineWidth = size;
      dctx.lineCap = 'round';
      dctx.beginPath();
      dctx.moveTo(lastX, lastY);
      dctx.lineTo(x, y);
      dctx.stroke();
      dctx.globalCompositeOperation = 'source-over';
    } else {
      dctx.strokeStyle = brushColor.value;
      dctx.globalAlpha = getBrushOpacity();
      dctx.lineWidth = size;
      dctx.lineCap = 'round';
      if (tool === 'pen' && drawMode === 'brush') {
        // Сильный shadowBlur на каждом сегменте линии сильно тормозит 2D-контекст
        dctx.shadowBlur = Math.min(14, size * 0.38);
        dctx.shadowColor = brushColor.value;
      }
      dctx.beginPath();
      dctx.moveTo(lastX, lastY);
      dctx.lineTo(x, y);
      dctx.stroke();
      dctx.globalAlpha = 1;
      dctx.shadowBlur = 0;
      dctx.shadowColor = 'transparent';
    }
    lastX = x;
    lastY = y;
    scheduleCompositeToMain();
  }

  function isChildTheme() {
    return appEl && (appEl.classList.contains('theme-mimimitr') || appEl.classList.contains('theme-terra'));
  }

  function showSurpriseToast(msg, place) {
    if (!exportStatus) return;
    clearExportStatusHideTimer();
    if (exportStatusMsg) exportStatusMsg.innerHTML = msg;
    else exportStatus.innerHTML = msg;
    var cls = 'export-status surprise';
    if (place === 'curve-reminder') cls += ' curve-toast-left curve-reminder-toast';
    else if (place === 'curve-left') cls += ' curve-toast-left';
    else if (place === 'shape-reminder') cls += ' shape-toast-left shape-reminder-toast';
    else if (place === 'shape-left') cls += ' shape-toast-left';
    else if (place === 'canvas-top') cls += ' canvas-top-center';
    exportStatus.className = cls;
    exportStatus.classList.remove('hidden');
    // Дольше для детей и длинных подсказок (чтение с экрана)
    var duration =
      place === 'curve-reminder' || place === 'curve-left' || place === 'shape-reminder' || place === 'shape-left'
        ? 14000
        : 9000;
    scheduleExportStatusHide(duration);
  }
  function showCurveInstructionToast() {
    if (!curveInstructionToast) return;
    curveInstructionToast.innerHTML = 'Кривая: можно изогнуть <strong>до 3 раз</strong> — кликай по холсту и тяни точки изгиба. Когда закончишь, нажми <strong>«Применить кривую»</strong> или <strong>«Отмена»</strong> вверху.';
    curveInstructionToast.classList.remove('hidden');
  }

  function endDraw(e) {
    e.preventDefault();
    if (shapeMoving || shapeResizing) {
      shapeMoving = false;
      shapeResizing = false;
      resizeHandle = '';
      blobResizeBaseCanvas = null;
      isDrawing = false;
      if (shapeKind === 'bitmap' && blobPickCanvas) {
        var needSrc = !blobPickSourceCanvas ||
          blobPickSourceCanvas.width !== blobPickCanvas.width ||
          blobPickSourceCanvas.height !== blobPickCanvas.height;
        if (needSrc) blobPickSourceCanvas = cloneCanvas(blobPickCanvas);
        if (!bitmapFragmentPreserveSource) {
          applyBitmapShapeColorsFromSource();
        }
      }
      drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
      compositeToMain();
      if (shapePendingMove && ((tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') || (tool === 'pick' && shapeKind === 'bitmap'))) updateShapeEditCursor(lastPointerX, lastPointerY);
      return;
    }
    if (tool === 'shape' && isDrawing) {
      if (shapeKind === 'curve' && curveState === 'drawing') {
        var co = getRelativeCoords(e);
        curveEndX = co.x;
        curveEndY = co.y;
        curveState = 'hasLine';
        isDrawing = false;
        showCurveApplyBar();
        showCurveInstructionToast();
        var pctx = canvasPreview && canvasPreview.getContext('2d');
        drawCurvePreview(pctx, curveEndX, curveEndY);
        return;
      }
      if (shapeKind === 'curve' && curveState === 'draggingControl1') {
        curveState = 'hasOneBend';
        isDrawing = false;
        showCurveApplyBar();
        var pctxC1 = canvasPreview && canvasPreview.getContext('2d');
        drawCurvePreview(pctxC1, curveEndX, curveEndY);
        return;
      }
      if (shapeKind === 'curve' && curveState === 'draggingControl2') {
        curveState = 'hasTwoBends';
        isDrawing = false;
        showCurveApplyBar();
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      if (shapeKind === 'curve' && curveState === 'draggingControl3') {
        curveState = 'hasThreeBends';
        isDrawing = false;
        showCurveApplyBar();
        scheduleCurvePreviewRedraw(curveEndX, curveEndY);
        return;
      }
      var xy = getRelativeCoords(e);
      shapeEndX = xy.x;
      shapeEndY = xy.y;
      shapePendingMove = true;
      shapeEditColor = brushColor ? brushColor.value : '#7c6ef6';
      shapeEditStrokeColor = brushColor ? brushColor.value : '#4c1d95';
      shapeEditStrokeWidth = Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, parseInt(brushSize && brushSize.value, 10) || 2));
      drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
      compositeToMain();
      showShapeFixBar();
      showShapeEditTools();
      showShapeInstructionToast();
      isDrawing = false;
      return;
    }
    if (tool === 'cut' && isDrawing) {
      const { x, y } = getRelativeCoords(e);
      const x0 = Math.min(shapeStartX, x), x1 = Math.max(shapeStartX, x);
      const y0 = Math.min(shapeStartY, y), y1 = Math.max(shapeStartY, y);
      const sx = Math.floor(x0);
      const sy = Math.floor(y0);
      const w = Math.max(1, Math.floor(x1 - x0));
      const h = Math.max(1, Math.floor(y1 - y0));
      const mode = getCutMode();
      const dctx = getDrawingContext();
      if (mode === 'erase') {
        pushUndoState();
        dctx.clearRect(sx, sy, w, h);
      } else {
        const src = dctx.getImageData(sx, sy, w, h);
        blobPickCanvas = document.createElement('canvas');
        blobPickCanvas.width = w;
        blobPickCanvas.height = h;
        blobPickCanvas.getContext('2d').putImageData(src, 0, 0);
        blobPickSourceCanvas = cloneCanvas(blobPickCanvas);
        blobResizeBaseCanvas = null;
        bitmapFragmentPreserveSource = true;
        shapeStartX = sx;
        shapeStartY = sy;
        shapeEndX = sx + w;
        shapeEndY = sy + h;
        shapeKind = 'bitmap';
        shapePendingRotation = 0;
        shapePendingMove = true;
        shapePendingIsDuplicate = false;
        shapeEditColor = brushColor ? brushColor.value : '#7c6ef6';
        shapeEditStrokeColor = brushColor ? brushColor.value : '#4c1d95';
        shapeEditStrokeWidth = Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, parseInt(brushSize && brushSize.value, 10) || 2));
        if (mode === 'move') {
          pushUndoState();
          dctx.clearRect(sx, sy, w, h);
        }
        tool = 'pick';
        showShapeFixBar();
        showShapeEditTools();
        showShapeInstructionToast();
      }
      if (mode === 'erase') {
        clearPreview();
      } else {
        // Сразу показать рамку/ручки на превью — иначе фрагмент «сливается» с картинкой, пока не сдвинуть мышь
        drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
      }
      saveLayerCanvasesToFrame();
      setToolActiveStates();
      compositeToMain();
      renderTimeline();
      scheduleSaveProject();
      isDrawing = false;
      return;
    }
    if (isChildTheme() && !hasShownFirstDrawSurprise && isDrawing) {
      hasShownFirstDrawSurprise = true;
      showSurpriseToast('Молодец!');
    }
    var wasPenStroke = isDrawing && (tool === 'pen' || tool === 'eraser');
    isDrawing = false;
    saveLayerCanvasesToFrame();
    if (wasPenStroke) {
      flushCompositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
    }
    scheduleSaveProject();
  }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', moveDraw);
  canvas.addEventListener('mouseup', endDraw);
  canvas.addEventListener('mouseenter', function () {
    canvasPointerInside = true;
    if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
    setCanvasCursor();
  });
  canvas.addEventListener('mouseleave', function (e) {
    canvasPointerInside = false;
    endDraw(e);
    if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
    setCanvasCursor();
  });
  function isCurveBent() {
    return curveState === 'hasOneBend' || curveState === 'hasTwoBends' || curveState === 'hasThreeBends';
  }
  canvas.addEventListener('mouseleave', function (e) {
    hideShapeCompassTooltip();
    var to = e.relatedTarget;
    if (to) {
      if (shapeFixBar && shapeFixBar.contains(to)) return;
      if (curveApplyBar && curveApplyBar.contains(to)) return;
      var panelLeft = document.querySelector('.panel-left');
      if (panelLeft && panelLeft.contains(to)) return;
      var canvasAreaEl = document.getElementById('canvas-area');
      if (canvasAreaEl && canvasAreaEl.contains(to) && canvas && !canvas.contains(to)) return;
    }
    if (tool === 'shape' && shapeKind === 'curve' && isCurvePending() && isCurveBent() && curveApplyBar && !curveApplyBar.classList.contains('hidden')) {
      curveApplyBar.classList.add('need-action');
      showSurpriseToast('Нажмите «Применить кривую» или «Отмена»', 'curve-reminder');
    }
    if (shapePendingMove && shapeFixBar && !shapeFixBar.classList.contains('hidden')) {
      showSurpriseToast('Нажмите «Зафиксировать фигуру» или «Отмена»', 'shape-reminder');
    }
  });
  document.addEventListener('click', function (e) {
    if (tool === 'shape' && shapeKind === 'curve' && isCurvePending() && isCurveBent() && curveApplyBar && !curveApplyBar.classList.contains('hidden')) {
      var t = e.target;
      if (t === btnCurveApply || t === btnCurveCancel || (curveApplyBar && curveApplyBar.contains(t))) return;
      curveApplyBar.classList.add('need-action');
      showSurpriseToast('Нажмите «Применить кривую» или «Отмена»', 'curve-reminder');
      return;
    }
    if (shapePendingMove && shapeFixBar && !shapeFixBar.classList.contains('hidden')) {
      var t = e.target;
      if (t === btnShapeFix || t === btnShapeCancel || (shapeFixBar && shapeFixBar.contains(t))) return;
      if (canvas.contains(t)) return;
      showSurpriseToast('Нажмите «Зафиксировать фигуру» или «Отмена»', 'shape-reminder');
    }
  });
  canvas.addEventListener('contextmenu', function (e) {
    if (tool === 'shape' && shapeKind === 'curve' && curveState !== '') e.preventDefault();
  });
  canvas.addEventListener('touchstart', function () {
    canvasPointerInside = true;
    if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
  }, { passive: true });
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', moveDraw, { passive: false });
  canvas.addEventListener('touchend', function (e) {
    if (!e.touches || e.touches.length === 0) {
      canvasPointerInside = false;
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
      setCanvasCursor();
    }
  }, { passive: true });
  canvas.addEventListener('touchend', endDraw, { passive: false });

  // --- Инструменты и кисть ---
  brushSize.addEventListener('input', () => {
    brushSizeValue.textContent = brushSize.value;
    broadcastExpandedCanvasFrame(false);
    if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
    syncPendingShapeStrokeWidthFromBrush();
  });
  if (brushOpacityInput) {
    brushOpacityInput.addEventListener('input', function () {
      updateBrushOpacityValueLabel();
      broadcastExpandedCanvasFrame(false);
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
      if (shapePendingMove && tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') refreshPendingShapePreview();
    });
  }
  if (brushColor) {
    brushColor.addEventListener('input', function () {
      broadcastExpandedCanvasFrame(false);
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
    });
    brushColor.addEventListener('change', function () {
      broadcastExpandedCanvasFrame(false);
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
    });
  }

  function setCanvasCursor(cursorOverride) {
    if (cursorOverride != null) {
      canvas.style.cursor = cursorOverride;
      return;
    }
    if (canvasSpaceKeyDown && !canvasViewportPanning) {
      canvas.style.cursor = 'grab';
      return;
    }
    if (shapePendingMove && ((tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') || (tool === 'pick' && shapeKind === 'bitmap'))) {
      updateShapeEditCursor(lastPointerX, lastPointerY);
      return;
    }
    if (tool === 'pick' && !shapePendingMove) {
      canvas.style.cursor = 'pointer';
      return;
    }
    if (shouldShowBrushCursorRing()) {
      canvas.style.cursor = 'none';
      return;
    }
    canvas.style.cursor = (tool === 'pipette' || tool === 'fill' || tool === 'removeBg' || tool === 'shape' || tool === 'cut') ? 'crosshair' : 'crosshair';
  }

  let fillExtraPositionRaf = null;
  function schedulePositionFillToolExtra() {
    if (fillExtraPositionRaf != null) return;
    fillExtraPositionRaf = requestAnimationFrame(function () {
      fillExtraPositionRaf = null;
      positionFillToolExtraPanel();
    });
  }
  function clearFillToolExtraPanelPosition() {
    if (!fillToolExtra) return;
    if (fillToolExtraHomeParent && fillToolExtra.parentElement === document.body) {
      fillToolExtraHomeParent.insertBefore(fillToolExtra, fillToolExtraHomeNextSibling);
    }
    fillToolExtra.style.removeProperty('position');
    fillToolExtra.style.removeProperty('left');
    fillToolExtra.style.removeProperty('top');
    fillToolExtra.style.removeProperty('right');
    fillToolExtra.style.removeProperty('max-width');
    fillToolExtra.style.removeProperty('z-index');
  }
  function positionFillToolExtraPanel() {
    if (!toolFill || !fillToolExtra || fillToolExtra.classList.contains('hidden')) {
      clearFillToolExtraPanelPosition();
      return;
    }
    // Плавающая панель рендерится в body, чтобы не обрезаться контейнерами панели.
    if (fillToolExtra.parentElement !== document.body) {
      document.body.appendChild(fillToolExtra);
    }
    const r = toolFill.getBoundingClientRect();
    const margin = 10;
    const vw = document.documentElement.clientWidth;
    const maxW = Math.min(300, vw - 2 * margin);
    let left = r.left - 10;
    if (left + maxW > vw - margin) left = Math.max(margin, vw - margin - maxW);
    if (left < margin) left = margin;
    fillToolExtra.style.position = 'fixed';
    fillToolExtra.style.left = left + 'px';
    fillToolExtra.style.top = (r.bottom + 6) + 'px';
    fillToolExtra.style.right = 'auto';
    fillToolExtra.style.maxWidth = maxW + 'px';
    fillToolExtra.style.zIndex = '10050';
  }

  function refreshFillGradientOptionsUi() {
    updateFillToleranceValueLabel();
    updateFillOpacityValueLabel();
    if (fillToolExtra && fillOpacityRegionInput && fillFollowGradientInput) {
      fillToolExtra.classList.toggle('fill-opacity-mode', !!fillOpacityRegionInput.checked && !fillFollowGradientInput.checked);
      fillToolExtra.classList.toggle('fill-follow-mode', !!fillFollowGradientInput.checked);
    }
    if (fillGradientRadialInput) {
      const gradOn = !!(fillGradientEnableInput && fillGradientEnableInput.checked);
      fillGradientRadialInput.disabled = !gradOn;
      fillGradientRadialInput.title = gradOn
        ? 'Радиальный градиент: от точки клика к краю залитой области'
        : 'Сначала включите «Градиент»';
    }
  }

  function setToolActiveStates() {
    if (tool !== 'pick') pickScanRegions = [];
    var editingVectorShape = tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap';
    var editingBitmapPick = tool === 'pick' && shapeKind === 'bitmap';
    if (shapePendingMove && !(editingVectorShape || editingBitmapPick)) {
      commitPendingShape();
    }
    if ((tool !== 'shape' || shapeKind !== 'curve') && !shapePendingMove) {
      curveState = '';
      clearPreview();
      hideCurveApplyBar();
      hideCurveInstructionToast();
    }
    [toolBrushMain, toolShapeMain, toolFill, toolRemoveBg, toolCut, toolEraser, toolPipette, toolPick].forEach(function (btn) {
      if (btn) btn.classList.remove('active');
    });
    if (tool === 'pen' && toolBrushMain) toolBrushMain.classList.add('active');
    if (tool === 'shape' && toolShapeMain) toolShapeMain.classList.add('active');
    if (tool === 'pick' && toolPick) toolPick.classList.add('active');
    if (btnPickScanAll) btnPickScanAll.classList.toggle('hidden', tool !== 'pick');
    if (pickToolHintEl) pickToolHintEl.classList.toggle('hidden', tool !== 'pick' || shapePendingMove);
    if (removeBgOptions) removeBgOptions.classList.toggle('hidden', !(tool === 'removeBg' && removeBgOptionsOpen));
    if (cutOptions) cutOptions.classList.toggle('hidden', tool !== 'cut');
    if (shapeFillStrokeBtn) shapeFillStrokeBtn.classList.toggle('active', shapeFillMode === 'stroke');
    if (shapeFillFillBtn) shapeFillFillBtn.classList.toggle('active', shapeFillMode === 'fill' || shapeFillMode === 'fillOnly');
    if (tool === 'fill' && toolFill) toolFill.classList.add('active');
    if (fillToolExtra) fillToolExtra.classList.toggle('hidden', !(tool === 'fill' && fillToolExtraOpen));
    if (tool === 'fill' && fillToolExtraOpen) {
      refreshFillGradientOptionsUi();
      schedulePositionFillToolExtra();
    } else {
      if (tool !== 'fill') fillToolExtraOpen = false;
      clearFillToolExtraPanelPosition();
    }
    if (tool === 'removeBg' && toolRemoveBg) toolRemoveBg.classList.add('active');
    if (tool !== 'removeBg') removeBgOptionsOpen = false;
    if (tool === 'cut' && toolCut) toolCut.classList.add('active');
    if (tool === 'eraser' && toolEraser) toolEraser.classList.add('active');
    if (tool === 'pipette' && toolPipette) toolPipette.classList.add('active');
    if (brushSubmenu) {
      brushSubmenu.querySelectorAll('.tool-dropdown-item').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-draw-mode') === drawMode);
      });
    }
    if (toolBrushLabel) {
      toolBrushLabel.textContent = drawMode === 'brush' ? 'Кисть' : drawMode === 'pencil' ? 'Карандаш' : 'Ручка';
    }
    if (shapeSubmenu) {
      shapeSubmenu.querySelectorAll('.tool-dropdown-item').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-shape') === shapeKind);
      });
    }
    paintCanvasPreviewOverlays();
    if (toolShapeLabel) {
      var shapeStroke = { rect: '\u25A2', ellipse: '\u25EF', line: '\u2215', triangle: '\u25B3', star: '\u2606', starVertical: '\u2726', starMany: '\u2734', heart: '\u2661', arrow: '\u2192', arrow3d: '\u27A4', polygon: '\u2B21', curve: '\u223F' };
      var shapeFill = { rect: '\u25A3', ellipse: '\u2B24', line: '\u2215', triangle: '\u25B2', star: '\u2605', starVertical: '\u2726', starMany: '\u2734', heart: '\u2665', arrow: '\u2192', arrow3d: '\u27A4', polygon: '\u2B22', curve: '\u223F' };
      var symbols = (shapeFillMode === 'fill' || shapeFillMode === 'fillOnly') ? shapeFill : shapeStroke;
      toolShapeLabel.textContent = symbols[shapeKind] || shapeStroke.rect;
    }
    if (brushColorSwatch) brushColorSwatch.classList.toggle('shape-color-attention', tool === 'shape');
    setCanvasCursor();
    broadcastExpandedCanvasFrame(false);
  }

  function closeDropdowns() {
    if (brushSubmenu) brushSubmenu.classList.remove('open');
    if (shapeSubmenu) shapeSubmenu.classList.remove('open');
  }

  if (toolBrushMain) {
    toolBrushMain.addEventListener('click', function (ev) {
      ev.stopPropagation();
      tool = 'pen';
      if (shapeSubmenu) shapeSubmenu.classList.remove('open');
      brushSubmenu.classList.toggle('open');
      setToolActiveStates();
    });
  }
  if (brushSubmenu) {
    brushSubmenu.querySelectorAll('.tool-dropdown-item').forEach(function (el) {
      el.addEventListener('click', function () {
        drawMode = el.getAttribute('data-draw-mode') || 'brush';
        closeDropdowns();
        setToolActiveStates();
      });
    });
  }
  if (toolShapeMain) {
    toolShapeMain.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
      tool = 'shape';
      if (brushSubmenu) brushSubmenu.classList.remove('open');
      shapeSubmenu.classList.toggle('open');
      setToolActiveStates();
    });
  }
  if (shapeSubmenu) {
    shapeSubmenu.querySelectorAll('.tool-dropdown-item').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
        tool = 'shape';
        shapeKind = el.getAttribute('data-shape') || 'rect';
        /* меню не закрываем — остаётся одно цельное меню до выбора Контур/Заливка */
        setToolActiveStates();
      });
    });
  }
  if (shapeFillStrokeBtn) {
    shapeFillStrokeBtn.addEventListener('click', function () {
      shapeFillMode = 'stroke';
      setToolActiveStates();
      closeDropdowns();
    });
  }
  if (shapeFillFillBtn) {
    shapeFillFillBtn.addEventListener('click', function () {
      shapeFillMode = 'fill';
      setToolActiveStates();
      closeDropdowns();
    });
  }
  if (toolFill) {
    toolFill.addEventListener('click', function () {
      if (tool === 'fill') {
        fillToolExtraOpen = !fillToolExtraOpen;
      } else {
        tool = 'fill';
        fillToolExtraOpen = true;
      }
      closeDropdowns();
      setToolActiveStates();
    });
  }
  if (toolRemoveBg) {
    toolRemoveBg.addEventListener('click', function () {
      if (tool === 'removeBg') {
        removeBgOptionsOpen = !removeBgOptionsOpen;
      } else {
        tool = 'removeBg';
        removeBgOptionsOpen = true;
      }
      closeDropdowns();
      setToolActiveStates();
    });
  }
  if (removeBgToleranceInput && removeBgToleranceValueEl) {
    removeBgToleranceInput.addEventListener('input', function () {
      removeBgToleranceValueEl.textContent = removeBgToleranceInput.value;
    });
  }
  if (toolCut) {
    toolCut.addEventListener('click', function () {
      tool = 'cut';
      closeDropdowns();
      setToolActiveStates();
    });
  }
  toolEraser.addEventListener('click', () => {
    tool = 'eraser';
    closeDropdowns();
    setToolActiveStates();
  });
  if (toolPipette) {
    toolPipette.addEventListener('click', () => {
      tool = 'pipette';
      closeDropdowns();
      setToolActiveStates();
    });
  }
  if (toolPick) {
    toolPick.addEventListener('click', function () {
      tool = 'pick';
      closeDropdowns();
      setToolActiveStates();
    });
  }
  if (btnPickScanAll) {
    btnPickScanAll.addEventListener('click', function (e) {
      e.preventDefault();
      runPickScanAllRegions();
    });
  }
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('.tool-dropdown-wrap')) closeDropdowns();
    if (
      fillToolExtraOpen &&
      !(toolFill && toolFill.contains(ev.target)) &&
      !(fillToolExtra && fillToolExtra.contains(ev.target))
    ) {
      fillToolExtraOpen = false;
      setToolActiveStates();
    }
    if (
      removeBgOptionsOpen &&
      !(toolRemoveBg && toolRemoveBg.contains(ev.target)) &&
      !(removeBgOptions && removeBgOptions.contains(ev.target))
    ) {
      removeBgOptionsOpen = false;
      setToolActiveStates();
    }
  });

  initExpandedCanvasChannel();
  (function bindFillToolExtraReposition() {
    window.addEventListener('resize', schedulePositionFillToolExtra);
    var pl = document.querySelector('.panel.panel-left');
    if (pl) pl.addEventListener('scroll', schedulePositionFillToolExtra, { passive: true });
  })();
  refreshFillGradientOptionsUi();
  updateBrushOpacityValueLabel();
  updateReplaceOpacityValueLabel();
  setToolActiveStates();

  applyCanvasZoom();
  if (btnCanvasHint) {
    btnCanvasHint.addEventListener('click', function () {
      showSurpriseToast('Чтобы рисовать: выбери инструмент слева и цвет. <strong>Пробел</strong> + тащи по холсту — сдвинуть вид; колёсико — масштаб к курсору.', 'canvas-top');
    });
  }
  if (btnCanvasExpand) {
    btnCanvasExpand.addEventListener('click', function () {
      openOrFocusExpandedCanvas();
      setTimeout(function () { broadcastExpandedCanvasFrame(true); }, 160);
    });
  }
  if (exportStatus) {
    exportStatus.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('.toast-close-btn')) {
        ev.preventDefault();
        dismissExportStatusToast();
        return;
      }
      var el = ev.target && ev.target.closest ? ev.target.closest('a[data-focus-expanded]') : null;
      if (!el) return;
      ev.preventDefault();
      if (!focusExistingExpandedCanvasOnly()) {
        showSurpriseToast('Дополнительная вкладка не найдена. Нажми <strong>«Расширить»</strong> в шапке.', 'canvas-top');
      }
    });
  }
  if (canvasViewport) {
    canvasViewport.addEventListener('mousedown', onCanvasViewportPanStart, true);
  }
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.code !== 'Space' && e.key !== ' ') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      canvasSpaceKeyDown = true;
      if (canvas && (t === canvas || (canvas.contains && canvas.contains(t)))) e.preventDefault();
      setCanvasCursor();
    },
    true
  );
  window.addEventListener(
    'keyup',
    function (e) {
      if (e.code !== 'Space' && e.key !== ' ') return;
      canvasSpaceKeyDown = false;
      setCanvasCursor();
    },
    true
  );
  window.addEventListener('blur', function () {
    canvasSpaceKeyDown = false;
    setCanvasCursor();
  });
  if (btnCanvasZoomIn) {
    btnCanvasZoomIn.addEventListener('click', function (e) {
      e.preventDefault();
      setCanvasZoomScale(canvasZoomScale * CANVAS_ZOOM_STEP, null);
    });
  }
  if (btnCanvasZoomOut) {
    btnCanvasZoomOut.addEventListener('click', function (e) {
      e.preventDefault();
      setCanvasZoomScale(canvasZoomScale / CANVAS_ZOOM_STEP, null);
    });
  }
  if (btnCanvasZoomReset) {
    btnCanvasZoomReset.addEventListener('click', function (e) {
      e.preventDefault();
      setCanvasZoomScale(1, null);
      if (canvasViewport) {
        canvasViewport.scrollLeft = 0;
        canvasViewport.scrollTop = 0;
      }
    });
  }
  if (canvasViewport) {
    canvasViewport.addEventListener(
      'wheel',
      function (e) {
        e.preventDefault();
        const z = e.deltaY > 0 ? canvasZoomScale / CANVAS_ZOOM_STEP : canvasZoomScale * CANVAS_ZOOM_STEP;
        setCanvasZoomScale(z, { clientX: e.clientX, clientY: e.clientY });
      },
      { passive: false }
    );
  }

  if (btnUndo) {
    btnUndo.disabled = true;
    btnUndo.addEventListener('click', undo);
  }
  if (btnCurveApply) btnCurveApply.addEventListener('click', commitCurveAndReset);
  if (btnCurveCancel) btnCurveCancel.addEventListener('click', cancelCurve);
  if (btnShapeFix) btnShapeFix.addEventListener('click', commitPendingShape);
  if (btnShapeCancel) btnShapeCancel.addEventListener('click', cancelPendingShape);

  function refreshPendingShapePreview() {
    if (!shapePendingMove) return;
    if (shapeKind === 'bitmap' && blobPickCanvas && blobPickSourceCanvas) {
      if (!bitmapFragmentPreserveSource) {
        applyBitmapShapeColorsFromSource();
      }
    }
    drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
    compositeToMain();
  }
  function syncPendingShapeColorFromBrush() {
    if (!shapePendingMove || !brushColor) return;
    var hex = brushColor.value;
    shapeEditColor = hex;
    /* Рамка в режиме «Заливка» берётся из shapeEditStrokeColor — без этого цвет кисти менял только заливку */
    shapeEditStrokeColor = hex;
    if (shapeEditColorInput) shapeEditColorInput.value = hex;
    if (shapeEditStrokeColorInput) shapeEditStrokeColorInput.value = hex;
    refreshPendingShapePreview();
  }
  /** Толщина контура: как у ползунка «Толщина линии» слева (и превью «Контур», и поле над холстом). */
  function syncPendingShapeStrokeWidthFromBrush() {
    if (!shapePendingMove || !brushSize) return;
    if (shapeKind === 'curve') return;
    var w = Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, parseInt(brushSize.value, 10) || 4));
    shapeEditStrokeWidth = w;
    if (shapeEditStrokeWidthInput) shapeEditStrokeWidthInput.value = String(w);
    refreshPendingShapePreview();
  }
  if (brushColor) {
    brushColor.addEventListener('input', syncPendingShapeColorFromBrush);
    brushColor.addEventListener('change', syncPendingShapeColorFromBrush);
  }
  if (shapeEditStrokeBtn) shapeEditStrokeBtn.addEventListener('click', function () {
    bitmapFragmentPreserveSource = false;
    shapeFillMode = 'stroke';
    if (shapeEditStrokeBtn) shapeEditStrokeBtn.classList.add('active');
    if (shapeEditFillBtn) shapeEditFillBtn.classList.remove('active');
    if (shapeEditFillOnlyBtn) shapeEditFillOnlyBtn.classList.remove('active');
    if (shapeFillStrokeBtn) shapeFillStrokeBtn.classList.add('active');
    if (shapeFillFillBtn) shapeFillFillBtn.classList.remove('active');
    refreshPendingShapePreview();
  });
  if (shapeEditFillBtn) shapeEditFillBtn.addEventListener('click', function () {
    bitmapFragmentPreserveSource = false;
    shapeFillMode = 'fill';
    if (shapeEditFillBtn) shapeEditFillBtn.classList.add('active');
    if (shapeEditStrokeBtn) shapeEditStrokeBtn.classList.remove('active');
    if (shapeEditFillOnlyBtn) shapeEditFillOnlyBtn.classList.remove('active');
    if (shapeFillFillBtn) shapeFillFillBtn.classList.add('active');
    if (shapeFillStrokeBtn) shapeFillStrokeBtn.classList.remove('active');
    refreshPendingShapePreview();
  });
  if (shapeEditFillOnlyBtn) shapeEditFillOnlyBtn.addEventListener('click', function () {
    bitmapFragmentPreserveSource = false;
    shapeFillMode = 'fillOnly';
    if (shapeEditFillOnlyBtn) shapeEditFillOnlyBtn.classList.add('active');
    if (shapeEditFillBtn) shapeEditFillBtn.classList.remove('active');
    if (shapeEditStrokeBtn) shapeEditStrokeBtn.classList.remove('active');
    if (shapeFillFillBtn) shapeFillFillBtn.classList.add('active');
    if (shapeFillStrokeBtn) shapeFillStrokeBtn.classList.remove('active');
    refreshPendingShapePreview();
  });
  if (shapeEditColorInput) shapeEditColorInput.addEventListener('input', function () {
    bitmapFragmentPreserveSource = false;
    shapeEditColor = shapeEditColorInput.value;
    refreshPendingShapePreview();
  });
  if (shapeEditOpacityInput) shapeEditOpacityInput.addEventListener('input', function () {
    bitmapFragmentPreserveSource = false;
    const p = Math.max(0, Math.min(100, parseInt(shapeEditOpacityInput.value, 10) || 100));
    shapeEditOpacity = p / 100;
    if (shapeEditOpacityValue) shapeEditOpacityValue.textContent = String(p) + '%';
    refreshPendingShapePreview();
  });
  if (shapeEditStrokeWidthInput) shapeEditStrokeWidthInput.addEventListener('input', function () {
    bitmapFragmentPreserveSource = false;
    shapeEditStrokeWidth = Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, parseInt(shapeEditStrokeWidthInput.value, 10) || 2));
    refreshPendingShapePreview();
  });
  if (shapeEditStrokeColorInput) shapeEditStrokeColorInput.addEventListener('input', function () {
    bitmapFragmentPreserveSource = false;
    shapeEditStrokeColor = shapeEditStrokeColorInput.value;
    refreshPendingShapePreview();
  });
  if (shapeGradientEnableInput) shapeGradientEnableInput.addEventListener('change', function () {
    refreshPendingShapePreview();
    broadcastExpandedCanvasFrame(false);
  });
  if (shapeGradientColor2Input) shapeGradientColor2Input.addEventListener('input', function () {
    refreshPendingShapePreview();
    broadcastExpandedCanvasFrame(false);
  });
  if (fillGradientEnableInput) fillGradientEnableInput.addEventListener('change', function () {
    refreshFillGradientOptionsUi();
    schedulePositionFillToolExtra();
    broadcastExpandedCanvasFrame(false);
  });
  if (fillGradientColor2Input) fillGradientColor2Input.addEventListener('input', function () {
    broadcastExpandedCanvasFrame(false);
  });
  if (fillGradientRadialInput) fillGradientRadialInput.addEventListener('change', function () {
    broadcastExpandedCanvasFrame(false);
  });
  if (fillToleranceInput) {
    fillToleranceInput.addEventListener('input', function () {
      updateFillToleranceValueLabel();
      schedulePositionFillToolExtra();
      broadcastExpandedCanvasFrame(false);
    });
  }
  if (fillOpacityInput) {
    fillOpacityInput.addEventListener('input', function () {
      updateFillOpacityValueLabel();
      schedulePositionFillToolExtra();
      broadcastExpandedCanvasFrame(false);
    });
  }
  if (fillOpacityRegionInput) {
    fillOpacityRegionInput.addEventListener('change', function () {
      if (fillOpacityRegionInput.checked && fillFollowGradientInput && fillFollowGradientInput.checked) {
        fillFollowGradientInput.checked = false;
      }
      refreshFillGradientOptionsUi();
      schedulePositionFillToolExtra();
      broadcastExpandedCanvasFrame(false);
    });
  }
  if (fillFollowGradientInput) {
    fillFollowGradientInput.addEventListener('change', function () {
      if (fillFollowGradientInput.checked && fillOpacityRegionInput && fillOpacityRegionInput.checked) {
        fillOpacityRegionInput.checked = false;
      }
      refreshFillGradientOptionsUi();
      schedulePositionFillToolExtra();
      broadcastExpandedCanvasFrame(false);
    });
  }
  if (btnShapeDuplicate) btnShapeDuplicate.addEventListener('click', function () {
    if (!shapePendingMove) return;
    var offset = 24;
    var savedKind = shapeKind, savedSx = shapeStartX, savedSy = shapeStartY, savedEx = shapeEndX, savedEy = shapeEndY, savedColor = shapeEditColor, savedFill = shapeFillMode, savedStrokeCol = shapeEditStrokeColor, savedStrokeW = shapeEditStrokeWidth;
    var blobClone = null;
    var savedPreserveBitmap = bitmapFragmentPreserveSource;
    if (shapeKind === 'bitmap' && blobPickCanvas) blobClone = cloneCanvas(blobPickCanvas);
    commitPendingShape();
    shapeKind = savedKind;
    shapeStartX = savedSx + offset;
    shapeStartY = savedSy + offset;
    shapeEndX = savedEx + offset;
    shapeEndY = savedEy + offset;
    shapeEditColor = savedColor;
    shapeFillMode = savedFill;
    shapeEditStrokeColor = savedStrokeCol;
    shapeEditStrokeWidth = savedStrokeW;
    shapePendingMove = true;
    shapePendingIsDuplicate = true;
    if (savedKind === 'bitmap' && blobClone) {
      blobPickCanvas = blobClone;
      blobPickSourceCanvas = cloneCanvas(blobClone);
      shapeKind = 'bitmap';
      bitmapFragmentPreserveSource = savedPreserveBitmap;
      if (!bitmapFragmentPreserveSource) {
        applyBitmapShapeColorsFromSource();
      }
    }
    drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
    compositeToMain();
    showShapeFixBar();
    showShapeEditTools();
  });

  // --- Кадры и таймлайн ---
  function loadFrame(index) {
    if (index < 0 || index >= frames.length) return;
    saveLayerCanvasesToFrame();
    currentFrameIndex = index;
    ensureLayerCanvases();
    compositeToMain();
    renderTimeline();
    renderLayersList();
    updatePlayhead();
    if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
    updateUndoButtonState();
    updateInsertPrevButtonState();
  }

  function addFrame() {
    saveLayerCanvasesToFrame();
    const prev = frames[currentFrameIndex];
    const layerCount = prev ? prev.layers.length : 1;
    const newLayers = [];
    for (let i = 0; i < layerCount; i++) {
      newLayers.push(createLayer(prev ? prev.layers[i].name : 'Слой ' + (i + 1)));
    }
    frames.push({ layers: newLayers });
    currentFrameIndex = frames.length - 1;
    ensureLayerCanvases();
    compositeToMain();
    renderTimeline();
    renderLayersList();
    updatePlayhead();
    if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
    updateInsertPrevButtonState();
    frameCountEl.textContent = frames.length;
    if (isChildTheme()) {
      var n = frames.length;
      if (n === 3) showSurpriseToast('Уже 3 кадра! Здорово!');
      else if (n === 5) showSurpriseToast('Пять кадров! Супер!');
      else if (n === 10) showSurpriseToast('Десять кадров! Ты молодец!');
    }
    scheduleSaveProject();
  }

  function insertPreviousFrameIntoCurrent() {
    if (currentFrameIndex === 0) return;
    const prevFrame = frames[currentFrameIndex - 1];
    const currFrame = frames[currentFrameIndex];
    if (!prevFrame || !currFrame) return;
    saveLayerCanvasesToFrame();
    const n = Math.min(prevFrame.layers.length, currFrame.layers.length);
    for (let i = 0; i < n; i++) {
      currFrame.layers[i].imageData = prevFrame.layers[i].imageData
        ? cloneImageData(prevFrame.layers[i].imageData)
        : null;
    }
    ensureLayerCanvases();
    compositeToMain();
    renderTimeline();
    scheduleSaveProject();
  }

  function updateInsertPrevButtonState() {
    if (btnInsertPrevFrame) btnInsertPrevFrame.disabled = currentFrameIndex === 0;
  }

  function clearCurrentFrame() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    if (frames.length === 0) return;
    saveLayerCanvasesToFrame();
    for (let i = 0; i < frame.layers.length; i++) {
      frame.layers[i].imageData = null;
    }
    ensureLayerCanvases();
    compositeToMain();
    renderTimeline();
    if (undoStacks[currentFrameIndex]) undoStacks[currentFrameIndex] = {};
    if (btnUndo) btnUndo.disabled = true;
    scheduleSaveProject();
  }

  function getCompositeImageDataForFrame(frameIndex) {
    const frame = frames[frameIndex];
    if (!frame) return null;
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const octx = off.getContext('2d');
    try {
      octx.imageSmoothingEnabled = false;
    } catch (eTL) {}
    octx.fillStyle = getCanvasBackgroundColor();
    octx.fillRect(0, 0, W, H);
    // Как compositeToMain: каждый слой — отдельная текстура с альфой, не цепочка putImageData на один битмап
    if (!timelineLayerScratch) timelineLayerScratch = document.createElement('canvas');
    timelineLayerScratch.width = W;
    timelineLayerScratch.height = H;
    const sctx = timelineLayerScratch.getContext('2d');
    try {
      sctx.imageSmoothingEnabled = false;
    } catch (eTLS) {}
    for (let i = 0; i < frame.layers.length; i++) {
      if (!frame.layers[i].visible) continue;
      const id = frame.layers[i].imageData;
      if (!id || id.width !== W || id.height !== H) continue;
      sctx.clearRect(0, 0, W, H);
      try {
        sctx.putImageData(id, 0, 0);
      } catch (ePut) {
        continue;
      }
      octx.drawImage(timelineLayerScratch, 0, 0);
    }
    return off;
  }

  /** Обновить одну миниатюру (после рисования без полной пересборки таймлайна). */
  function updateTimelineThumbForFrame(frameIndex) {
    if (!framesContainer || frameIndex < 0 || frameIndex >= frames.length) return;
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    if (thumbs.length !== frames.length) {
      renderTimeline();
      return;
    }
    const thumb = thumbs[frameIndex];
    if (!thumb) return;
    let c = thumb.querySelector('canvas');
    if (!c) {
      renderTimeline();
      return;
    }
    c.width = 80;
    c.height = 45;
    const tctx = c.getContext('2d');
    try {
      tctx.imageSmoothingEnabled = true;
    } catch (eTT) {}
    const off = getCompositeImageDataForFrame(frameIndex);
    if (off) {
      tctx.drawImage(off, 0, 0, W, H, 0, 0, 80, 45);
    } else {
      tctx.fillStyle = '#333';
      tctx.fillRect(0, 0, 80, 45);
    }
  }

  function renderTimeline() {
    framesContainer.innerHTML = '';
    frames.forEach((frame, i) => {
      const thumb = document.createElement('div');
      thumb.className = 'frame-thumb' + (i === currentFrameIndex ? ' active' : '');
      const c = document.createElement('canvas');
      c.width = 80;
      c.height = 45;
      const tctx = c.getContext('2d');
      const off = getCompositeImageDataForFrame(i);
      if (off) {
        tctx.drawImage(off, 0, 0, W, H, 0, 0, 80, 45);
      } else {
        tctx.fillStyle = '#333';
        tctx.fillRect(0, 0, 80, 45);
      }
      thumb.appendChild(c);
      thumb.addEventListener('click', () => loadFrame(i));
      framesContainer.appendChild(thumb);
    });
    frameCountEl.textContent = frames.length;
  }

  /** Без пересборки миниатюр — только подсветка кадра (для воспроизведения). */
  function updateTimelineActiveOnly() {
    if (!framesContainer) return;
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    if (thumbs.length !== frames.length) {
      renderTimeline();
      return;
    }
    thumbs.forEach(function (thumb, i) {
      thumb.classList.toggle('active', i === currentFrameIndex);
    });
    if (frameCountEl) frameCountEl.textContent = String(frames.length);
  }

  function updatePlayhead() {
    const thumbWidth = 74;
    const padding = 4;
    const left = padding + currentFrameIndex * thumbWidth;
    playhead.style.left = left + 'px';
  }

  function updateAudioPlayhead() {
    const durationSec = Math.max(0.1, getProjectDurationSeconds());
    const t = getCurrentTimeSeconds();
    const pct = Math.max(0, Math.min(100, (t / durationSec) * 100));
    document.querySelectorAll('.audio-strip-playhead').forEach(function (el) {
      el.style.left = pct + '%';
    });
  }

  btnAddFrame.addEventListener('click', function () {
    if (guardFrameEditLockToast()) return;
    addFrame();
  });

  if (btnInsertPrevFrame) {
    btnInsertPrevFrame.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      insertPreviousFrameIntoCurrent();
    });
    updateInsertPrevButtonState();
  }

  if (btnClearFrame) {
    btnClearFrame.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      clearCurrentFrame();
      updateInsertPrevButtonState();
    });
  }

  if (colorToleranceInput) {
    colorToleranceInput.addEventListener('input', () => {
      if (toleranceValueEl) toleranceValueEl.textContent = colorToleranceInput.value;
    });
  }

  function applyRotationToCurrentLayer() {
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) return;
    const raw = String(rotateAngleInput.value).trim();
    const angleDeg = raw === '' ? 0 : parseFloat(raw, 10);
    if (Number.isNaN(angleDeg) || angleDeg === 0) return;
    saveLayerCanvasesToFrame();
    pushUndoStateFromFrame();
    const layer = frame.layers[currentLayerIndex];
    const src = layer.imageData;
    if (!src) return;
    const layerCanvas = layerCanvases[currentLayerIndex];
    const lctx = layerCanvas.getContext('2d');
    const temp = document.createElement('canvas');
    temp.width = W;
    temp.height = H;
    const tctx = temp.getContext('2d');
    tctx.putImageData(src, 0, 0);
    lctx.clearRect(0, 0, W, H);
    const rad = (angleDeg * Math.PI) / 180;
    lctx.save();
    lctx.translate(W / 2, H / 2);
    lctx.rotate(rad);
    lctx.translate(-W / 2, -H / 2);
    lctx.drawImage(temp, 0, 0);
    lctx.restore();
    saveLayerCanvasesToFrame();
    compositeToMain();
    renderTimeline();
    scheduleSaveProject();
  }

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return [0, 0, 0];
    const str = hex.replace(/^#/, '').trim();
    if (str.length === 6) {
      const r = parseInt(str.slice(0, 2), 16);
      const g = parseInt(str.slice(2, 4), 16);
      const b = parseInt(str.slice(4, 6), 16);
      return [Number.isNaN(r) ? 0 : r, Number.isNaN(g) ? 0 : g, Number.isNaN(b) ? 0 : b];
    }
    return [0, 0, 0];
  }

  function withAlpha(color, alpha) {
    const a = Math.max(0, Math.min(1, Number(alpha) || 1));
    if (typeof color !== 'string') return 'rgba(0,0,0,' + a + ')';
    const s = color.trim();
    const mRgba = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)/i.exec(s);
    if (mRgba) {
      const ar = Math.max(0, Math.min(1, parseFloat(mRgba[4], 10)));
      return 'rgba(' + mRgba[1] + ',' + mRgba[2] + ',' + mRgba[3] + ',' + (ar * a) + ')';
    }
    const mRgb = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i.exec(s);
    if (mRgb) {
      return 'rgba(' + mRgb[1] + ',' + mRgb[2] + ',' + mRgb[3] + ',' + a + ')';
    }
    const rgb = hexToRgb(color);
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
  }

  /** Расстояние от непрозрачного пикселя до ближайшего прозрачного (BFS). */
  function distanceOpaqueToTransparent(mask, w, h) {
    const INF = 1e9;
    const dist = new Int32Array(w * h);
    const q = [];
    for (let i = 0; i < w * h; i++) {
      if (!mask[i]) {
        dist[i] = 0;
        q.push(i);
      } else dist[i] = INF;
    }
    let qi = 0;
    while (qi < q.length) {
      const i = q[qi++];
      const nd = dist[i] + 1;
      const x = i % w;
      const y = (i / w) | 0;
      if (x > 0) {
        const nb = i - 1;
        if (mask[nb] && dist[nb] > nd) {
          dist[nb] = nd;
          q.push(nb);
        }
      }
      if (x < w - 1) {
        const nb = i + 1;
        if (mask[nb] && dist[nb] > nd) {
          dist[nb] = nd;
          q.push(nb);
        }
      }
      if (y > 0) {
        const nb = i - w;
        if (mask[nb] && dist[nb] > nd) {
          dist[nb] = nd;
          q.push(nb);
        }
      }
      if (y < h - 1) {
        const nb = i + w;
        if (mask[nb] && dist[nb] > nd) {
          dist[nb] = nd;
          q.push(nb);
        }
      }
    }
    return dist;
  }

  /** Перекраска вырезанного фрагмента по панели «Контур/Заливка» (из blobPickSourceCanvas → blobPickCanvas). */
  function applyBitmapShapeColorsFromSource() {
    if (!blobPickCanvas || !blobPickSourceCanvas) return;
    const w = blobPickCanvas.width;
    const h = blobPickCanvas.height;
    if (blobPickSourceCanvas.width !== w || blobPickSourceCanvas.height !== h) return;
    const sctx = blobPickSourceCanvas.getContext('2d');
    const src = sctx.getImageData(0, 0, w, h);
    const sd = src.data;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      mask[i] = sd[i * 4 + 3] >= 10 ? 1 : 0;
    }
    const dist = distanceOpaqueToTransparent(mask, w, h);
    const fill = hexToRgb(shapeEditColor);
    const stroke = hexToRgb(shapeEditStrokeColor);
    const sw = Math.max(1, Math.min(SHAPE_EDIT_STROKE_WIDTH_MAX, shapeEditStrokeWidth));
    const out = blobPickCanvas.getContext('2d').createImageData(w, h);
    const od = out.data;
    const INF = 1e9;
    for (let i = 0; i < w * h; i++) {
      const di = i * 4;
      if (!mask[i]) {
        od[di] = 0;
        od[di + 1] = 0;
        od[di + 2] = 0;
        od[di + 3] = 0;
        continue;
      }
      const d = dist[i];
      const a = sd[di + 3];
      if (d >= INF) {
        od[di] = fill[0];
        od[di + 1] = fill[1];
        od[di + 2] = fill[2];
        od[di + 3] = a;
        continue;
      }
      if (shapeFillMode === 'fill' || shapeFillMode === 'fillOnly') {
        if (d <= sw) {
          if (shapeFillMode === 'fillOnly') {
            od[di] = fill[0];
            od[di + 1] = fill[1];
            od[di + 2] = fill[2];
          } else {
            od[di] = stroke[0];
            od[di + 1] = stroke[1];
            od[di + 2] = stroke[2];
          }
        } else {
          od[di] = fill[0];
          od[di + 1] = fill[1];
          od[di + 2] = fill[2];
        }
        od[di + 3] = a;
      } else {
        if (d >= 1 && d <= sw) {
          od[di] = stroke[0];
          od[di + 1] = stroke[1];
          od[di + 2] = stroke[2];
          od[di + 3] = a;
        } else {
          od[di] = 0;
          od[di + 1] = 0;
          od[di + 2] = 0;
          od[di + 3] = 0;
        }
      }
    }
    blobPickCanvas.getContext('2d').putImageData(out, 0, 0);
  }

  function applyColorReplaceToCurrentLayer() {
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) return;
    if (!colorFromInput || !colorToInput || !colorToleranceInput) return;
    saveLayerCanvasesToFrame();
    pushUndoStateFromFrame();
    const lctx = layerCanvases[currentLayerIndex].getContext('2d');
    const idata = lctx.getImageData(0, 0, W, H);
    const data = idata.data;
    const from = hexToRgb(colorFromInput.value);
    const to = hexToRgb(colorToInput.value);
    const replaceAlpha = Math.round(255 * getReplaceOpacity());
    const tolRaw = parseInt(colorToleranceInput.value, 10);
    const tol = Number.isNaN(tolRaw) ? 40 : Math.max(0, Math.min(150, tolRaw));
    const tolSq = tol * tol;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 10) continue;
      const dr = data[i] - from[0];
      const dg = data[i + 1] - from[1];
      const db = data[i + 2] - from[2];
      if (dr * dr + dg * dg + db * db <= tolSq) {
        data[i] = to[0];
        data[i + 1] = to[1];
        data[i + 2] = to[2];
        data[i + 3] = replaceAlpha;
      }
    }
    lctx.putImageData(idata, 0, 0);
    frame.layers[currentLayerIndex].imageData = idata;
    compositeToMain();
    renderTimeline();
    if (isChildTheme() && !hasShownReplaceColorSurprise) {
      hasShownReplaceColorSurprise = true;
      showSurpriseToast('Заменил цвет — красота!');
    }
    scheduleSaveProject();
  }

  if (btnApplyRotate) btnApplyRotate.addEventListener('click', function () {
    if (guardFrameEditLockToast()) return;
    applyRotationToCurrentLayer();
  });
  if (btnReplaceColor) btnReplaceColor.addEventListener('click', function () {
    if (guardFrameEditLockToast()) return;
    applyColorReplaceToCurrentLayer();
  });

  if (btnPipetteFrom) {
    btnPipetteFrom.addEventListener('click', function () {
      pickingForReplaceColor = true;
      btnPipetteFrom.classList.add('picking');
      canvas.style.cursor = 'crosshair';
    });
  }

  if (btnToleranceToggle && toleranceSliderWrap) {
    btnToleranceToggle.addEventListener('click', function () {
      toleranceSliderWrap.classList.toggle('hidden');
    });
  }
  if (replaceOpacityInput) {
    replaceOpacityInput.addEventListener('input', function () {
      updateReplaceOpacityValueLabel();
    });
  }

  // --- Модальное окно выбора цвета с Ок и палитрой ---
  function loadSavedPalette() {
    try {
      const raw = localStorage.getItem(PALETTE_KEY);
      savedPalette = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(savedPalette)) savedPalette = [];
      savedPalette = savedPalette.slice(0, PALETTE_MAX).filter(function (c) {
        return typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);
      });
    } catch (e) {
      savedPalette = [];
    }
  }

  function savePaletteToStorage() {
    try {
      localStorage.setItem(PALETTE_KEY, JSON.stringify(savedPalette));
    } catch (e) {}
  }

  function updateColorPreview() {
    if (colorModalPreview && colorModalInput) colorModalPreview.style.backgroundColor = colorModalInput.value;
  }

  function getTargetInput() {
    if (currentColorTarget === 'brush') return brushColor;
    if (currentColorTarget === 'colorFrom') return colorFromInput;
    if (currentColorTarget === 'colorTo') return colorToInput;
    return null;
  }

  function updateTargetSwatch() {
    const input = getTargetInput();
    if (!input) return;
    const hex = input.value;
    const swatch = currentColorTarget === 'brush' ? brushColorSwatch : currentColorTarget === 'colorFrom' ? colorFromSwatch : colorToSwatch;
    if (swatch) swatch.style.backgroundColor = hex;
  }

  function refreshAllSwatches() {
    if (brushColor && brushColorSwatch) brushColorSwatch.style.backgroundColor = brushColor.value;
    if (colorFromInput && colorFromSwatch) colorFromSwatch.style.backgroundColor = colorFromInput.value;
    if (colorToInput && colorToSwatch) colorToSwatch.style.backgroundColor = colorToInput.value;
  }

  function openColorModal(target) {
    currentColorTarget = target;
    const input = getTargetInput();
    if (input && colorModalInput) {
      colorModalInput.value = input.value;
      updateColorPreview();
    }
    if (colorModalTitle) {
      colorModalTitle.textContent = target === 'brush' ? 'Выбери цвет кисти' : target === 'colorFrom' ? 'Выбери цвет, который хочешь заменить' : 'Выбери цвет, на который заменить';
    }
    renderPaletteSwatches();
    if (colorPickerModal) colorPickerModal.classList.remove('hidden');
  }

  function closeColorModal() {
    if (colorPickerModal) colorPickerModal.classList.add('hidden');
    currentColorTarget = null;
  }

  function applyColorAndClose() {
    const input = getTargetInput();
    if (input && colorModalInput) {
      input.value = colorModalInput.value;
      updateTargetSwatch();
      if (currentColorTarget === 'brush') syncPendingShapeColorFromBrush();
    }
    closeColorModal();
  }

  function renderPaletteSwatches() {
    if (!paletteSwatches) return;
    paletteSwatches.innerHTML = '';
    savedPalette.forEach(function (hex) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-swatch';
      btn.style.backgroundColor = hex;
      btn.title = hex;
      btn.addEventListener('click', function () {
        if (colorModalInput) {
          colorModalInput.value = hex;
          updateColorPreview();
        }
      });
      paletteSwatches.appendChild(btn);
    });
  }

  function addCurrentColorToPalette() {
    if (!colorModalInput) return;
    const hex = colorModalInput.value;
    if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    if (savedPalette.indexOf(hex) !== -1) return;
    if (savedPalette.length >= PALETTE_MAX) savedPalette.shift();
    savedPalette.push(hex);
    savePaletteToStorage();
    renderPaletteSwatches();
  }

  loadSavedPalette();

  if (colorModalInput) colorModalInput.addEventListener('input', updateColorPreview);
  if (colorModalOk) colorModalOk.addEventListener('click', applyColorAndClose);
  if (colorModalCancel) colorModalCancel.addEventListener('click', closeColorModal);
  if (colorModalAddPalette) colorModalAddPalette.addEventListener('click', addCurrentColorToPalette);
  if (colorPickerModal) {
    colorPickerModal.addEventListener('click', function (e) {
      if (e.target === colorPickerModal) closeColorModal();
    });
  }

  if (brushColorSwatch) {
    brushColorSwatch.addEventListener('click', function () { openColorModal('brush'); });
  }
  if (colorFromSwatch) {
    colorFromSwatch.addEventListener('click', function () { openColorModal('colorFrom'); });
  }
  if (colorToSwatch) {
    colorToSwatch.addEventListener('click', function () { openColorModal('colorTo'); });
  }

  // --- Слои UI ---
  function renderLayersList() {
    layersList.innerHTML = '';
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    frame.layers.forEach((layer, i) => {
      const div = document.createElement('div');
      div.className = 'layer-item' + (i === currentLayerIndex ? ' active' : '');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = layer.visible;
      check.title = 'Видимость';
      check.addEventListener('change', () => {
        layer.visible = check.checked;
        compositeToMain();
        scheduleSaveProject();
      });
      const label = document.createElement('span');
      label.textContent = layer.name;
      label.style.flex = '1';
      div.appendChild(check);
      div.appendChild(label);
      div.addEventListener('click', (e) => {
        if (e.target === check) return;
        currentLayerIndex = i;
        renderLayersList();
        compositeToMain();
        updateUndoButtonState();
      });
      layersList.appendChild(div);
    });
  }

  /** Обновить галочки видимости и активный слой без пересоздания DOM (при смене кадра в плеере). */
  function updateLayersListForCurrentFrameLite() {
    if (!layersList) return;
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    const items = layersList.querySelectorAll('.layer-item');
    if (items.length !== frame.layers.length) {
      renderLayersList();
      return;
    }
    items.forEach(function (div, i) {
      const layer = frame.layers[i];
      div.classList.toggle('active', i === currentLayerIndex);
      const check = div.querySelector('input[type="checkbox"]');
      if (check) check.checked = layer.visible;
    });
  }

  function addLayer() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    saveLayerCanvasesToFrame();
    const name = 'Слой ' + (frame.layers.length + 1);
    frame.layers.push(createLayer(name));
    // Во всех остальных кадрах тоже добавить слой с тем же именем
    frames.forEach((f, fi) => {
      if (fi !== currentFrameIndex) f.layers.push(createLayer(name));
    });
    currentLayerIndex = frame.layers.length - 1;
    ensureLayerCanvases();
    compositeToMain();
    renderLayersList();
    renderTimeline();
    if (isChildTheme() && frame.layers.length >= 2 && !hasShownAddLayerSurprise) {
      hasShownAddLayerSurprise = true;
      showSurpriseToast('Ещё один слой! Класс!');
    }
    scheduleSaveProject();
  }

  btnAddLayer.addEventListener('click', function () {
    if (guardFrameEditLockToast()) return;
    addLayer();
  });

  function getFps() {
    return Math.max(1, parseInt(fpsInput.value, 10) || 12);
  }

  function getCurrentTimeSeconds() {
    const fps = getFps();
    return frames.length ? currentFrameIndex / fps : 0;
  }

  function getProjectDurationSeconds() {
    const fps = getFps();
    return frames.length ? frames.length / fps : 1;
  }

  function ensureFirstTrack() {
    if (audioTracks.length === 0) {
      audioTracks.push({ id: 't' + Date.now(), name: 'Дорожка 1', muted: false, clips: [] });
    }
    return 0;
  }

  let audioContextForPlay = null;

  function play() {
    if (frames.length === 0) return;
    saveLayerCanvasesToFrame();
    let index = currentFrameIndex;
    const fps = getFps();
    const interval = 1000 / fps;
    const durationSec = getProjectDurationSeconds();

    if (audioTracks.length > 0) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        audioContextForPlay = ctx;
        const startAt = ctx.currentTime;
        const toDecode = [];
        audioTracks.forEach(function (tr, ti) {
          if (tr.muted) return;
          tr.clips.forEach(function (c, ci) {
            if (c.buffer && c.buffer.byteLength && c.startTime < durationSec) {
              toDecode.push({ trackIndex: ti, clipIndex: ci, clip: c });
            }
          });
        });
        Promise.all(toDecode.map(function (item) {
          return ctx.decodeAudioData(item.clip.buffer.slice(0)).then(function (buf) {
            if (item.clip.duration <= 0) item.clip.duration = buf.duration;
            const rate = item.clip.playbackRate > 0 ? item.clip.playbackRate : 1;
            return { buf: buf, startTime: item.clip.startTime, duration: item.clip.duration, playbackRate: rate };
          });
        })).then(function (decoded) {
          decoded.forEach(function (d) {
            if (d.startTime >= durationSec) return;
            const source = ctx.createBufferSource();
            source.buffer = d.buf;
            source.connect(ctx.destination);
            const rate = d.playbackRate || 1;
            source.playbackRate.value = rate;
            const offset = Math.max(0, 0 - d.startTime);
            const maxBufDur = (durationSec - d.startTime) * rate;
            const dur = Math.min(d.buf.duration - offset, maxBufDur);
            if (dur > 0) source.start(startAt + d.startTime, offset, dur);
          });
        }).catch(function () {});
      } catch (e) {}
    }

    function tick(timestamp) {
      if (!lastPlayTime) lastPlayTime = timestamp;
      const elapsed = timestamp - lastPlayTime;
      if (elapsed >= interval) {
        lastPlayTime = timestamp;
        index = (index + 1) % frames.length;
        currentFrameIndex = index;
        ensureLayerCanvases();
        compositeToMain();
        updateTimelineActiveOnly();
        updateLayersListForCurrentFrameLite();
        updatePlayhead();
        if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
      }
      animationId = requestAnimationFrame(tick);
    }

    lastPlayTime = 0;
    animationId = requestAnimationFrame(tick);
  }

  function pause() {
    var hadAnim = !!animationId;
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    if (audioContextForPlay) {
      try { audioContextForPlay.close(); } catch (e) {}
      audioContextForPlay = null;
    }
    if (hadAnim) {
      renderTimeline();
      renderLayersList();
    }
  }

  btnPlay.addEventListener('click', () => { pause(); play(); });
  btnPause.addEventListener('click', pause);

  function getInsertTimeForNewClip(trackIndex, desiredStartTime) {
    const track = audioTracks[trackIndex];
    if (!track || !track.clips.length) return desiredStartTime;
    const gap = 0.5;
    let maxEnd = desiredStartTime;
    track.clips.forEach(function (c) {
      const effDur = (c.duration || 0) / (c.playbackRate || 1);
      const end = c.startTime + effDur;
      if (c.startTime <= desiredStartTime && end > desiredStartTime && end > maxEnd) maxEnd = end;
    });
    if (maxEnd > desiredStartTime) return maxEnd + gap;
    return desiredStartTime;
  }

  function addClip(trackIndex, startTime, buffer, mimeType, displayName) {
    if (!audioTracks[trackIndex]) return;
    const insertTime = getInsertTimeForNewClip(trackIndex, startTime);
    const clip = { startTime: insertTime, duration: 0, playbackRate: 1, buffer: buffer, mimeType: mimeType || '', name: displayName || 'Клип' };
    audioTracks[trackIndex].clips.push(clip);
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.decodeAudioData(buffer.slice(0)).then(function (buf) {
        clip.duration = buf.duration;
        if (typeof renderAudioTimeline === 'function') renderAudioTimeline();
        scheduleSaveProject();
      }).catch(function () {
        clip.duration = 1;
        if (typeof renderAudioTimeline === 'function') renderAudioTimeline();
        scheduleSaveProject();
      });
    } catch (e) {
      clip.duration = 1;
      if (typeof renderAudioTimeline === 'function') renderAudioTimeline();
      scheduleSaveProject();
    }
    if (typeof renderAudioTimeline === 'function') renderAudioTimeline();
    scheduleSaveProject();
  }

  // --- Звук: загрузка добавляет клип на дорожку (обработчик change ниже, после replacingAudioClip) ---
  btnLoadAudio.addEventListener('click', function () {
    replacingAudioClip = null;
    addingToTrackIndex = null;
    audioFileInput.click();
  });

  function applyRecordedAudioAsProject(blob) {
    const reader = new FileReader();
    reader.onload = function () {
      const trackIndex = recordingToTrackIndex !== null ? recordingToTrackIndex : ensureFirstTrack();
      recordingToTrackIndex = null;
      addClip(trackIndex, getCurrentTimeSeconds(), reader.result, blob.type || 'audio/webm', 'Озвучка');
      if (btnRecordVoice) {
        btnRecordVoice.textContent = 'Записать озвучку';
        btnRecordVoice.classList.remove('recording');
      }
      if (audioNameEl) audioNameEl.textContent = 'Добавлено: Озвучка';
    };
    reader.readAsArrayBuffer(blob);
  }

  // --- Аудио-таймлайн: рендер и кнопки ---
  const audioTracksEl = document.getElementById('audio-tracks');
  const btnAddAudioTrack = document.getElementById('btn-add-audio-track');
  const audioClipActionsEl = document.getElementById('audio-clip-actions');
  const audioClipStartFrameInput = document.getElementById('audio-clip-start-frame');
  const audioClipSpeedInput = document.getElementById('audio-clip-speed');
  const btnAudioClipDelete = document.getElementById('btn-audio-clip-delete');
  const btnAudioClipReplace = document.getElementById('btn-audio-clip-replace');
  const btnAudioClipDuplicate = document.getElementById('btn-audio-clip-duplicate');
  let replacingAudioClip = null;
  let addingToTrackIndex = null;
  let recordingToTrackIndex = null;
  let draggingClip = false;

  function getAudioConstraints() {
    const deviceId = audioInputSelect && audioInputSelect.value ? audioInputSelect.value : undefined;
    const base = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    return { audio: deviceId ? { deviceId: { exact: deviceId }, ...base } : { ...base } };
  }

  function fillAudioInputs() {
    if (!audioInputSelect || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (devices) {
      const current = audioInputSelect.value;
      audioInputSelect.innerHTML = '';
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'По умолчанию';
      audioInputSelect.appendChild(opt);
      devices.filter(function (d) { return d.kind === 'audioinput'; }).forEach(function (d, i) {
        const o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || ('Микрофон ' + (i + 1));
        if (d.deviceId === current) o.selected = true;
        audioInputSelect.appendChild(o);
      });
    }).catch(function () {});
  }

  if (btnRefreshMics) {
    btnRefreshMics.addEventListener('click', function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        fillAudioInputs();
      }).catch(function () {});
    });
  }
  fillAudioInputs();

  function renderAudioTimeline() {
    if (!audioTracksEl) return;
    if (audioClipActionsEl && audioClipActionsEl.parentNode) {
      if (!audioClipActionsEl._defaultParent) audioClipActionsEl._defaultParent = audioClipActionsEl.parentNode;
      audioClipActionsEl.parentNode.removeChild(audioClipActionsEl);
    }
    const durationSec = Math.max(0.1, getProjectDurationSeconds());
    audioTracksEl.innerHTML = '';
    audioTracks.forEach(function (track, trackIndex) {
      const row = document.createElement('div');
      row.className = 'audio-track-row';
      const btnMute = document.createElement('button');
      btnMute.type = 'button';
      btnMute.className = 'audio-track-mute-btn' + (track.muted ? ' muted' : '');
      btnMute.title = track.muted ? 'Включить дорожку' : 'Выключить звук дорожки';
      btnMute.textContent = track.muted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
      btnMute.addEventListener('click', function () {
        track.muted = !track.muted;
        renderAudioTimeline();
        scheduleSaveProject();
      });
      const label = document.createElement('span');
      label.className = 'audio-track-label';
      label.textContent = track.name;
      const strip = document.createElement('div');
      strip.className = 'audio-track-strip';
      const numFrames = Math.max(1, frames.length);
      const gridStep = 100 / numFrames;
      const grid = document.createElement('div');
      grid.className = 'audio-strip-grid';
      grid.style.backgroundImage = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0, rgba(255,255,255,0.12) 1px, transparent 1px, transparent ' + gridStep + '%)';
      strip.appendChild(grid);
      strip.addEventListener('click', function () {
        if (selectedAudioClip) {
          selectedAudioClip = null;
          if (audioClipActionsEl) audioClipActionsEl.classList.add('hidden');
          renderAudioTimeline();
        }
      });
      track.clips.forEach(function (clip, clipIndex) {
        if (!clip.buffer) return;
        const rate = clip.playbackRate || 1;
        const effectiveDur = clip.duration > 0 ? clip.duration / rate : 0.1;
        const left = (clip.startTime / durationSec) * 100;
        const w = (effectiveDur / durationSec) * 100;
        const width = Math.max(2, w);
        const block = document.createElement('div');
        block.className = 'audio-clip-block' + (selectedAudioClip && selectedAudioClip.trackIndex === trackIndex && selectedAudioClip.clipIndex === clipIndex ? ' selected' : '');
        block.style.left = left + '%';
        block.style.width = width + '%';
        block.title = clip.name + ' (' + clip.startTime.toFixed(1) + ' с)' + (rate !== 1 ? ', скорость ' + rate + '×' : '');
        block.textContent = width < 8 ? '♪' : (clip.name.length > 12 ? clip.name.slice(0, 10) + '…' : clip.name);
        block.addEventListener('click', function (e) {
          e.stopPropagation();
          e.preventDefault();
          if (draggingClip) return;
          selectedAudioClip = { trackIndex: trackIndex, clipIndex: clipIndex };
          renderAudioTimeline();
          updateAudioClipActionsPanel();
        });
        (function (blk, strp, durSec, cl) {
          var DRAG_THRESHOLD_PX = 10;
          blk.addEventListener('mousedown', function (ev) {
            if (ev.button !== 0) return;
            draggingClip = false;
            var startX = ev.clientX;
            var dragStarted = false;
            function onMove(e) {
              if (!dragStarted && Math.abs(e.clientX - startX) < DRAG_THRESHOLD_PX) return;
              dragStarted = true;
              draggingClip = true;
              const rect = strp.getBoundingClientRect();
              const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
              const newTime = (pct / 100) * durSec;
              const effD = (cl.duration || 0) / (cl.playbackRate || 1);
              cl.startTime = Math.max(0, Math.min(durSec - effD, newTime));
              blk.style.left = (cl.startTime / durSec) * 100 + '%';
              var frameNum = Math.round(1 + cl.startTime * getFps());
              frameNum = Math.max(1, Math.min(frames.length || 1, frameNum));
              if (exportStatus) {
                if (exportStatusMsg) exportStatusMsg.textContent = 'Кадр ' + frameNum;
                else exportStatus.textContent = 'Кадр ' + frameNum;
                exportStatus.className = 'export-status';
                exportStatus.classList.remove('hidden');
              }
            }
            function onUp() {
              document.removeEventListener('mousemove', onMove);
              document.removeEventListener('mouseup', onUp);
              if (draggingClip) {
                var frameNum = Math.round(1 + cl.startTime * getFps());
                frameNum = Math.max(1, Math.min(frames.length || 1, frameNum));
                if (exportStatus) {
                  if (exportStatusMsg) exportStatusMsg.textContent = 'Клип перемещён на кадр ' + frameNum;
                  else exportStatus.textContent = 'Клип перемещён на кадр ' + frameNum;
                  exportStatus.className = 'export-status success';
                  exportStatus.classList.remove('hidden');
                  scheduleExportStatusHide(6000);
                }
                scheduleSaveProject();
                renderAudioTimeline();
                updateAudioClipActionsPanel();
              }
              setTimeout(function () { draggingClip = false; }, 0);
            }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
          });
        })(block, strip, durationSec, clip);
        strip.appendChild(block);
      });
      const playheadLine = document.createElement('div');
      playheadLine.className = 'audio-strip-playhead';
      playheadLine.style.left = (getCurrentTimeSeconds() / durationSec) * 100 + '%';
      strip.appendChild(playheadLine);
      const actions = document.createElement('div');
      actions.className = 'audio-track-actions';
      const btnRec = document.createElement('button');
      btnRec.type = 'button';
      btnRec.textContent = '+ Записать';
      btnRec.title = 'Записать с микрофона в текущее время';
      const btnLoad = document.createElement('button');
      btnLoad.type = 'button';
      btnLoad.textContent = '+ Файл';
      btnLoad.title = 'Загрузить файл в текущее время';
      btnRec.addEventListener('click', function () {
        if (isRecordingVoice) {
          if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') voiceMediaRecorder.stop();
          if (voiceStream) voiceStream.getTracks().forEach(function (t) { t.stop(); });
          isRecordingVoice = false;
          btnRec.textContent = '+ Записать';
          btnRec.classList.remove('recording');
          return;
        }
        ensureFirstTrack();
        recordingToTrackIndex = trackIndex;
        voiceChunks = [];
        navigator.mediaDevices.getUserMedia(getAudioConstraints()).then(function (stream) {
          voiceStream = stream;
          const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
          voiceMediaRecorder = new MediaRecorder(stream);
          voiceMediaRecorder.ondataavailable = function (e) { if (e.data && e.data.size) voiceChunks.push(e.data); };
          voiceMediaRecorder.onstop = function () {
            if (voiceChunks.length) {
              const blob = new Blob(voiceChunks, { type: mime });
              applyRecordedAudioAsProject(blob);
            }
            if (voiceStream) voiceStream.getTracks().forEach(function (t) { t.stop(); });
            voiceMediaRecorder = null;
            isRecordingVoice = false;
            renderAudioTimeline();
          };
          voiceMediaRecorder.start(100);
          isRecordingVoice = true;
          btnRec.textContent = 'Стоп';
          btnRec.classList.add('recording');
        }).catch(function () {});
      });
      btnLoad.addEventListener('click', function () {
        replacingAudioClip = null;
        addingToTrackIndex = trackIndex;
        audioFileInput.click();
      });
      const btnDelTrack = document.createElement('button');
      btnDelTrack.type = 'button';
      btnDelTrack.className = 'audio-track-delete-btn';
      btnDelTrack.textContent = '✕';
      btnDelTrack.title = 'Удалить дорожку';
      btnDelTrack.addEventListener('click', function () {
        audioTracks.splice(trackIndex, 1);
        audioTracks.forEach(function (track, i) {
          track.name = 'Дорожка ' + (i + 1);
        });
        if (selectedAudioClip) {
          if (selectedAudioClip.trackIndex === trackIndex) {
            selectedAudioClip = null;
            if (audioClipActionsEl) audioClipActionsEl.classList.add('hidden');
          } else if (selectedAudioClip.trackIndex > trackIndex) {
            selectedAudioClip.trackIndex -= 1;
          }
        }
        renderAudioTimeline();
        scheduleSaveProject();
      });
      actions.appendChild(btnRec);
      actions.appendChild(btnLoad);
      actions.appendChild(btnDelTrack);
      row.appendChild(btnMute);
      row.appendChild(label);
      row.appendChild(strip);
      if (selectedAudioClip && selectedAudioClip.trackIndex === trackIndex && audioClipActionsEl) {
        row.appendChild(audioClipActionsEl);
        audioClipActionsEl.classList.remove('hidden');
      }
      row.appendChild(actions);
      audioTracksEl.appendChild(row);
    });
    var numFramesForRuler = Math.max(1, frames.length);
    var rulerRow = document.createElement('div');
    rulerRow.className = 'audio-track-row audio-frame-ruler';
    var rulerLabel = document.createElement('span');
    rulerLabel.className = 'audio-track-label';
    rulerLabel.textContent = 'Кадр';
    var rulerStrip = document.createElement('div');
    rulerStrip.className = 'audio-strip-ruler';
    for (var f = 1; f <= numFramesForRuler; f++) {
      var span = document.createElement('span');
      span.className = 'audio-ruler-num';
      span.textContent = f;
      span.style.left = ((f - 0.5) / numFramesForRuler * 100) + '%';
      rulerStrip.appendChild(span);
    }
    var rulerSpacer = document.createElement('div');
    rulerSpacer.className = 'audio-track-actions';
    rulerSpacer.style.visibility = 'hidden';
    rulerRow.appendChild(rulerLabel);
    rulerRow.appendChild(rulerStrip);
    rulerRow.appendChild(rulerSpacer);
    audioTracksEl.appendChild(rulerRow);
    if (audioClipActionsEl && !audioClipActionsEl.parentNode && audioClipActionsEl._defaultParent) {
      audioClipActionsEl._defaultParent.appendChild(audioClipActionsEl);
      audioClipActionsEl.classList.add('hidden');
    }
  }

  if (btnAddAudioTrack) {
    btnAddAudioTrack.addEventListener('click', function () {
      audioTracks.push({ id: 't' + Date.now(), name: 'Дорожка ' + (audioTracks.length + 1), muted: false, clips: [] });
      renderAudioTimeline();
      scheduleSaveProject();
    });
  }

  function updateAudioClipActionsPanel() {
    if (!selectedAudioClip || !audioClipStartFrameInput || !audioClipSpeedInput) return;
    const tr = audioTracks[selectedAudioClip.trackIndex];
    const clip = tr && tr.clips[selectedAudioClip.clipIndex];
    if (!clip) return;
    const fps = getFps();
    const startFrame = Math.max(1, Math.min(frames.length || 1, Math.round(1 + clip.startTime * fps)));
    audioClipStartFrameInput.value = String(startFrame);
    audioClipStartFrameInput.min = 1;
    audioClipStartFrameInput.removeAttribute('max');
    const rate = clip.playbackRate || 1;
    const rateRounded = Math.round(rate * 100) / 100;
    audioClipSpeedInput.value = rateRounded === 1 ? '1' : rateRounded.toFixed(2);
  }

  if (audioClipStartFrameInput) {
    audioClipStartFrameInput.addEventListener('change', function () {
      if (!selectedAudioClip) return;
      const tr = audioTracks[selectedAudioClip.trackIndex];
      const clip = tr && tr.clips[selectedAudioClip.clipIndex];
      if (!clip) return;
      const frame = parseInt(audioClipStartFrameInput.value, 10);
      if (isNaN(frame) || frame < 1) return;
      const fps = getFps();
      const durationSec = getProjectDurationSeconds();
      const exactTime = (frame - 1) / fps;
      clip.startTime = Math.max(0, Math.min(durationSec, exactTime));
      let appliedFrame = Math.round(1 + clip.startTime * fps);
      appliedFrame = Math.max(1, Math.min(frames.length || 1, appliedFrame));
      audioClipStartFrameInput.value = String(appliedFrame);
      renderAudioTimeline();
      scheduleSaveProject();
    });
  }
  if (audioClipSpeedInput) {
    audioClipSpeedInput.addEventListener('change', function () {
      if (!selectedAudioClip) return;
      const tr = audioTracks[selectedAudioClip.trackIndex];
      const clip = tr && tr.clips[selectedAudioClip.clipIndex];
      if (!clip) return;
      const rate = parseFloat(audioClipSpeedInput.value.replace(',', '.'));
      if (isNaN(rate)) return;
      const clamped = Math.max(0.25, Math.min(4, rate));
      clip.playbackRate = Math.round(clamped * 100) / 100;
      audioClipSpeedInput.value = clip.playbackRate === 1 ? '1' : clip.playbackRate.toFixed(2);
      renderAudioTimeline();
      scheduleSaveProject();
    });
  }

  if (btnAudioClipDelete) {
    btnAudioClipDelete.addEventListener('click', function () {
      if (!selectedAudioClip) return;
      const tr = audioTracks[selectedAudioClip.trackIndex];
      if (tr && tr.clips[selectedAudioClip.clipIndex]) {
        tr.clips.splice(selectedAudioClip.clipIndex, 1);
        selectedAudioClip = null;
        if (audioClipActionsEl) audioClipActionsEl.classList.add('hidden');
        renderAudioTimeline();
        scheduleSaveProject();
      }
    });
  }

  if (btnAudioClipReplace) {
    btnAudioClipReplace.addEventListener('click', function () {
      if (!selectedAudioClip) return;
      replacingAudioClip = { trackIndex: selectedAudioClip.trackIndex, clipIndex: selectedAudioClip.clipIndex };
      audioFileInput.click();
    });
  }

  if (btnAudioClipDuplicate) {
    btnAudioClipDuplicate.addEventListener('click', function () {
      if (!selectedAudioClip) return;
      const tr = audioTracks[selectedAudioClip.trackIndex];
      const clip = tr && tr.clips[selectedAudioClip.clipIndex];
      if (!clip || !clip.buffer) return;
      const copy = {
        startTime: getCurrentTimeSeconds(),
        duration: clip.duration || 0,
        playbackRate: clip.playbackRate || 1,
        buffer: clip.buffer,
        mimeType: clip.mimeType || '',
        name: (clip.name || 'Клип').replace(/\s*\(\s*копия\s*\d*\s*\)\s*$/, '') + ' (копия)'
      };
      tr.clips.push(copy);
      const frameNum = Math.round(1 + copy.startTime * getFps());
      if (exportStatus) {
        if (exportStatusMsg) exportStatusMsg.textContent = 'Копия добавлена на кадр ' + frameNum;
        else exportStatus.textContent = 'Копия добавлена на кадр ' + frameNum;
        exportStatus.className = 'export-status success';
        exportStatus.classList.remove('hidden');
        scheduleExportStatusHide(6000);
      }
      renderAudioTimeline();
      updateAudioClipActionsPanel();
      scheduleSaveProject();
    });
  }

  audioFileInput.addEventListener('change', function () {
    const file = audioFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      if (replacingAudioClip !== null) {
        const tr = audioTracks[replacingAudioClip.trackIndex];
        if (tr && tr.clips[replacingAudioClip.clipIndex]) {
          const clip = tr.clips[replacingAudioClip.clipIndex];
          const startTime = clip.startTime;
          const playbackRate = clip.playbackRate || 1;
          tr.clips[replacingAudioClip.clipIndex] = { startTime: startTime, duration: 0, playbackRate: playbackRate, buffer: reader.result, mimeType: file.type || '', name: file.name };
          try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            ctx.decodeAudioData(reader.result.slice(0)).then(function (buf) {
              tr.clips[replacingAudioClip.clipIndex].duration = buf.duration;
              renderAudioTimeline();
              scheduleSaveProject();
            }).catch(function () {
              tr.clips[replacingAudioClip.clipIndex].duration = 1;
              renderAudioTimeline();
              scheduleSaveProject();
            });
          } catch (e) {
            tr.clips[replacingAudioClip.clipIndex].duration = 1;
            renderAudioTimeline();
            scheduleSaveProject();
          }
        }
        replacingAudioClip = null;
      } else {
        const trackIndex = addingToTrackIndex !== null ? addingToTrackIndex : ensureFirstTrack();
        addingToTrackIndex = null;
        addClip(trackIndex, getCurrentTimeSeconds(), reader.result, file.type || '', file.name);
        if (audioNameEl) audioNameEl.textContent = 'Добавлено: ' + file.name;
      }
    };
    reader.readAsArrayBuffer(file);
  });

  if (btnRecordVoice) {
    btnRecordVoice.addEventListener('click', function () {
      if (isRecordingVoice) {
        isRecordingVoice = false;
        if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
          voiceMediaRecorder.stop();
        }
        if (voiceStream) {
          voiceStream.getTracks().forEach(function (t) { t.stop(); });
          voiceStream = null;
        }
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (exportStatus) {
          if (exportStatusMsg) exportStatusMsg.textContent = 'Микрофон не поддерживается в этом браузере';
          else exportStatus.textContent = 'Микрофон не поддерживается в этом браузере';
          exportStatus.className = 'export-status error';
          exportStatus.classList.remove('hidden');
          scheduleExportStatusHide(6000);
        }
        return;
      }
      voiceChunks = [];
      navigator.mediaDevices.getUserMedia(getAudioConstraints()).then(function (stream) {
        voiceStream = stream;
        const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm';
        voiceMediaRecorder = new MediaRecorder(stream);
        voiceMediaRecorder.ondataavailable = function (e) {
          if (e.data && e.data.size) voiceChunks.push(e.data);
        };
        voiceMediaRecorder.onstop = function () {
          if (voiceChunks.length) {
            const blob = new Blob(voiceChunks, { type: mime });
            applyRecordedAudioAsProject(blob);
          } else if (btnRecordVoice) {
            btnRecordVoice.textContent = 'Записать озвучку';
            btnRecordVoice.classList.remove('recording');
          }
          voiceMediaRecorder = null;
        };
        voiceMediaRecorder.start(100);
        isRecordingVoice = true;
        btnRecordVoice.textContent = 'Остановить запись';
        btnRecordVoice.classList.add('recording');
      }).catch(function (err) {
        if (exportStatus) {
          if (exportStatusMsg) exportStatusMsg.textContent = 'Нет доступа к микрофону. Разрешите доступ в настройках браузера.';
          else exportStatus.textContent = 'Нет доступа к микрофону. Разрешите доступ в настройках браузера.';
          exportStatus.className = 'export-status error';
          exportStatus.classList.remove('hidden');
          scheduleExportStatusHide(8000);
        }
      });
    });
  }

  // --- Экспорт ---
  function showExportStatus(msg, type) {
    if (!exportStatus) return;
    clearExportStatusHideTimer();
    if (exportStatusMsg) exportStatusMsg.textContent = msg;
    else exportStatus.textContent = msg;
    exportStatus.className = 'export-status ' + (type || '');
    exportStatus.classList.remove('hidden');
    scheduleExportStatusHide(8000);
  }

  btnExportGif.addEventListener('click', () => {
    if (frames.length === 0) {
      showExportStatus('Добавьте хотя бы один кадр', 'error');
      return;
    }
    btnExportGif.disabled = true;
    showExportStatus('Создаём GIF…', '');

    const fps = getFps();
    const images = [];
    for (let i = 0; i < frames.length; i++) {
      const off = getCompositeImageDataForFrame(i);
      if (off) images.push(off.toDataURL('image/png'));
    }

    if (typeof gifshot === 'undefined') {
      showExportStatus('Библиотека GIF не загружена. Проверьте интернет.', 'error');
      btnExportGif.disabled = false;
      return;
    }

    gifshot.createGIF({
      images: images,
      gifWidth: W,
      gifHeight: H,
      interval: 1 / fps
    }, (obj) => {
      btnExportGif.disabled = false;
      if (obj.error) {
        showExportStatus('Ошибка: ' + obj.error, 'error');
        return;
      }
      const a = document.createElement('a');
      a.href = obj.image;
      a.download = 'mult.gif';
      a.click();
      showExportStatus('GIF сохранён!', 'success');
    });
  });

  btnExportVideo.addEventListener('click', () => {
    if (frames.length === 0) {
      showExportStatus('Добавьте хотя бы один кадр', 'error');
      return;
    }
    btnExportVideo.disabled = true;
    showExportStatus('Запись видео…', '');

    const fps = getFps();
    const stream = canvas.captureStream(fps);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 2500000 });
    const chunks = [];

    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mult.webm';
      a.click();
      URL.revokeObjectURL(a.href);
      btnExportVideo.disabled = false;
      showExportStatus('Видео сохранено (WebM)!', 'success');
    };

    recorder.start(100);
    let idx = 0;
    const totalFrames = frames.length;
    const interval = 1000 / fps;

    function advance() {
      if (idx >= totalFrames) {
        recorder.stop();
        return;
      }
      currentFrameIndex = idx;
      ensureLayerCanvases();
      compositeToMain();
      idx++;
      setTimeout(advance, interval);
    }

    advance();
  });

  // --- Инициализация ---
  function init() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('new') === '1') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash || '');
      } catch (e) {}
      return clearProjectStorage().then(function () {
        startEmptyProject();
      });
    }
    return loadProject().then(function (loaded) {
      if (!loaded) startEmptyProject();
    });
  }

  function initHintAutoClose() {
    const HINT_AUTO_CLOSE_MS = 120000; // 120 секунд
    const hintTimers = new WeakMap();
    const hintDetailsList = Array.prototype.slice.call(document.querySelectorAll('.hint-details'));
    hintDetailsList.forEach(function (detailsEl) {
      if (!detailsEl || detailsEl.dataset.autoCloseInit === '1') return;
      detailsEl.dataset.autoCloseInit = '1';
      detailsEl.addEventListener('toggle', function () {
        const oldTimer = hintTimers.get(detailsEl);
        if (oldTimer) {
          clearTimeout(oldTimer);
          hintTimers.delete(detailsEl);
        }
        if (!detailsEl.open) return;
        const timerId = setTimeout(function () {
          if (detailsEl.open) detailsEl.open = false;
          hintTimers.delete(detailsEl);
        }, HINT_AUTO_CLOSE_MS);
        hintTimers.set(detailsEl, timerId);
      });
    });
  }

  // --- Кнопка «Новый мультфильм» и модальное окно ---
  const btnNewProject = document.getElementById('btn-new-project');
  const btnRestoreAutosave = document.getElementById('btn-restore-autosave');
  const autosaveMiniStatusEl = document.getElementById('autosave-mini-status');
  const autosaveRestoreModal = document.getElementById('autosave-restore-modal');
  const autosaveListEl = document.getElementById('autosave-list');
  const autosaveRestoreCancel = document.getElementById('autosave-restore-cancel');
  const newProjectModal = document.getElementById('new-project-modal');
  const newProjectSave = document.getElementById('new-project-save');
  const newProjectDiscard = document.getElementById('new-project-discard');
  const newProjectNewTab = document.getElementById('new-project-new-tab');
  const newProjectCancel = document.getElementById('new-project-cancel');

  function openNewProjectModal() {
    if (newProjectModal) newProjectModal.classList.remove('hidden');
  }

  function closeNewProjectModal() {
    if (newProjectModal) newProjectModal.classList.add('hidden');
  }

  function getAutosaveEntries() {
    const keys = [IDB_KEY].concat(AUTOSAVE_PREV_KEYS);
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const out = [];
        let pending = keys.length;
        keys.forEach(function (key, idx) {
          const req = store.get(key);
          req.onsuccess = function () {
            const payload = req.result || null;
            if (payload) {
              out.push({
                key: key,
                payload: payload,
                order: idx,
                savedAt: typeof payload.savedAt === 'number' ? payload.savedAt : 0
              });
            }
            pending--;
            if (pending === 0) {
              db.close();
              out.sort(function (a, b) {
                if (b.savedAt !== a.savedAt) return b.savedAt - a.savedAt;
                return a.order - b.order;
              });
              resolve(out);
            }
          };
          req.onerror = function () {
            pending--;
            if (pending === 0) {
              db.close();
              resolve(out);
            }
          };
        });
      });
    }).catch(function () {
      return Promise.resolve([]);
    });
  }

  function updateRestoreAutosaveButtonState() {
    if (!btnRestoreAutosave) return Promise.resolve(false);
    return getAutosaveEntries().then(function (entries) {
      const ok = entries.length > 0;
      btnRestoreAutosave.disabled = !ok;
      btnRestoreAutosave.title = ok ? 'Открыть список автосейвов' : 'Пока нет автосейва';
      return ok;
    });
  }

  function formatAutosaveAgoText(msAgo) {
    if (msAgo < 5000) return 'только что';
    const sec = Math.floor(msAgo / 1000);
    if (sec < 60) return sec + ' сек назад';
    const min = Math.floor(sec / 60);
    if (min < 60) return min + ' мин назад';
    const h = Math.floor(min / 60);
    return h + ' ч назад';
  }

  function updateAutosaveMiniStatus() {
    if (!autosaveMiniStatusEl) return;
    if (!lastAutosaveAt) {
      autosaveMiniStatusEl.textContent = 'Автосейв: —';
      return;
    }
    const ago = Math.max(0, Date.now() - lastAutosaveAt);
    autosaveMiniStatusEl.textContent = 'Автосейв: ' + formatAutosaveAgoText(ago);
  }

  function formatAbsoluteTime(ts) {
    try {
      return new Date(ts).toLocaleString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: '2-digit'
      });
    } catch (e) {
      return '';
    }
  }

  function openAutosaveRestoreModal() {
    if (!autosaveRestoreModal || !autosaveListEl) return;
    autosaveListEl.innerHTML = '';
    getAutosaveEntries().then(function (entries) {
      if (!entries.length) {
        const empty = document.createElement('div');
        empty.className = 'modal-subtitle';
        empty.textContent = 'Пока нет автосейвов для восстановления.';
        autosaveListEl.appendChild(empty);
      } else {
        entries.forEach(function (entry, i) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'autosave-item';
          const when = entry.savedAt ? formatAbsoluteTime(entry.savedAt) : 'время неизвестно';
          const ago = entry.savedAt ? formatAutosaveAgoText(Math.max(0, Date.now() - entry.savedAt)) : 'без времени';
          const label = i === 0 ? 'Самый свежий' : 'Снапшот #' + (i + 1);
          btn.textContent = label + ' - ' + when + ' (' + ago + ')';
          btn.addEventListener('click', function () {
            if (!window.confirm('Восстановить этот автосейв? Текущее состояние тоже попадет в историю снапшотов.')) return;
            if (!entry.payload || !applyLoadedPayload(entry.payload)) {
              window.alert('Не удалось восстановить выбранный автосейв.');
              return;
            }
            saveProject().then(function () {
              updateRestoreAutosaveButtonState();
              updateAutosaveMiniStatus();
              if (autosaveRestoreModal) autosaveRestoreModal.classList.add('hidden');
            });
          });
          autosaveListEl.appendChild(btn);
        });
      }
      autosaveRestoreModal.classList.remove('hidden');
    });
  }

  if (btnNewProject) {
    btnNewProject.addEventListener('click', function () {
      if (frames.length > 0) {
        openNewProjectModal();
      } else {
        startEmptyProject();
      }
    });
  }

  if (btnRestoreAutosave) {
    btnRestoreAutosave.addEventListener('click', function () {
      openAutosaveRestoreModal();
    });
  }

  if (autosaveRestoreCancel) {
    autosaveRestoreCancel.addEventListener('click', function () {
      if (autosaveRestoreModal) autosaveRestoreModal.classList.add('hidden');
    });
  }

  if (newProjectSave) {
    newProjectSave.addEventListener('click', function () {
      saveProject().then(function () {
        startEmptyProject();
        closeNewProjectModal();
      });
    });
  }

  if (newProjectDiscard) {
    newProjectDiscard.addEventListener('click', function () {
      clearProjectStorage().then(function () {
        startEmptyProject();
        closeNewProjectModal();
      });
    });
  }

  if (newProjectNewTab) {
    newProjectNewTab.addEventListener('click', function () {
      const url = window.location.pathname + '?new=1' + (window.location.hash || '');
      window.open(url, '_blank');
      closeNewProjectModal();
    });
  }

  if (newProjectCancel) {
    newProjectCancel.addEventListener('click', closeNewProjectModal);
  }

  if (canvasGlowBtns.length && canvasArea) {
    try {
      const saved = localStorage.getItem(CANVAS_GLOW_KEY);
      let primary = 'none';
      let secondary = null;
      let level = 0;
      if (saved) {
        const parts = saved.split('|');
        if (['none', 'purple', 'white', 'blue', 'red', 'yellow'].indexOf(parts[0]) !== -1) primary = parts[0];
        if (parts[1] && ['purple', 'white', 'blue', 'red', 'yellow'].indexOf(parts[1]) !== -1) {
          secondary = parts[1];
          if (parts[2] === '1' || parts[2] === '2' || parts[2] === '3') level = parseInt(parts[2], 10);
        } else if (parts[1] === '1' || parts[1] === '2' || parts[1] === '3') {
          level = parseInt(parts[1], 10);
        }
      }
      applyCanvasGlow(primary, level, secondary);
      setCanvasGlowActive(primary, secondary);
    } catch (e) {}
    canvasGlowBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const value = btn.getAttribute('data-glow') || 'none';
        if (value === 'none') return;
        const hasPrimary = canvasGlowPrimary && canvasGlowPrimary !== 'none';
        const isPrimary = value === canvasGlowPrimary;
        const isSecondary = value === canvasGlowSecondary;
        let nextPrimary = canvasGlowPrimary;
        let nextSecondary = canvasGlowSecondary;
        let nextLevel = canvasGlowLevel;
        if (!hasPrimary) {
          nextPrimary = value;
          nextSecondary = null;
          nextLevel = 0;
        } else if (isPrimary) {
          if (canvasGlowLevel === 3) {
            nextPrimary = 'none';
            nextSecondary = null;
            nextLevel = 0;
          } else {
            nextLevel = canvasGlowLevel + 1;
          }
        } else if (isSecondary) {
          nextSecondary = null;
        } else {
          nextSecondary = value;
        }
        applyCanvasGlow(nextPrimary, nextLevel, nextSecondary);
        setCanvasGlowActive(nextPrimary, nextSecondary);
      });
    });
  }

  init().then(function () {
    refreshAllSwatches();
    initHintAutoClose();
    updateRestoreAutosaveButtonState().then(function () {
      return getAutosaveEntries().then(function (entries) {
        if (entries.length && entries[0].savedAt) lastAutosaveAt = entries[0].savedAt;
      });
    });
    updateAutosaveMiniStatus();
    if (autosaveStatusTimer) clearInterval(autosaveStatusTimer);
    autosaveStatusTimer = setInterval(updateAutosaveMiniStatus, 1000);
  });
})();
