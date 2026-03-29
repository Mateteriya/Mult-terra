/**
 * Редактор мультиков — продвинутая версия
 * Слои, кисть/ластик, цвет/толщина, экспорт GIF/видео, звук
 */

(function () {
  'use strict';

  const canvas = document.getElementById('canvas');
  const ctx = (function () {
    try {
      /* Без desynchronized: иначе при частом composite во время перетаскивания текста на части GPU возможны «рваные» кадры и хвосты/фантомы. */
      return canvas.getContext('2d', { alpha: false });
    } catch (e0) {
      return canvas.getContext('2d');
    }
  })();
  try {
    ctx.imageSmoothingEnabled = false;
  } catch (e1) {}

  /** Слои часто читаются через getImageData (сохранение кадра, undo) — Chrome ускоряет readback при этой подсказке. */
  function getLayerCanvasContext(layerCanvas) {
    if (!layerCanvas) return null;
    try {
      return layerCanvas.getContext('2d', { alpha: true, willReadFrequently: true });
    } catch (eL) {
      try {
        return layerCanvas.getContext('2d', { willReadFrequently: true });
      } catch (eL2) {
        return layerCanvas.getContext('2d');
      }
    }
  }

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
  const shapeKindVariants = document.getElementById('shape-kind-variants');
  const toolFill = document.getElementById('tool-fill');
  const toolRemoveBg = document.getElementById('tool-remove-bg');
  const toolCutMain = document.getElementById('tool-cut-main');
  const cutSubmenu = document.getElementById('cut-submenu');
  const toolCutGlyph = document.getElementById('tool-cut-glyph');
  const toolTextMain = document.getElementById('tool-text-main');
  const textSubmenu = document.getElementById('text-submenu');
  const textFontFamily = document.getElementById('text-font-family');
  const textFontSizeInput = document.getElementById('text-font-size');
  const textFontSizeValueEl = document.getElementById('text-font-size-value');
  const textLetterSpacingInput = document.getElementById('text-letter-spacing');
  const textLetterSpacingValueEl = document.getElementById('text-letter-spacing-value');
  const textRecentListEl = document.getElementById('text-recent-list');
  const textRecentEmptyEl = document.getElementById('text-recent-empty');
  const textStyleBoldBtn = document.getElementById('text-style-bold');
  const textStyleItalicBtn = document.getElementById('text-style-italic');
  const textOutlineEnable = document.getElementById('text-outline-enable');
  const textOutlineColor = document.getElementById('text-outline-color');
  const textOutlineColorWrap = document.getElementById('text-outline-color-wrap');
  const textPathModeSelect = document.getElementById('text-path-mode');
  const textPathArcWrap = document.getElementById('text-path-arc-wrap');
  const textPathArcDegInput = document.getElementById('text-path-arc-deg');
  const textPathArcValueEl = document.getElementById('text-path-arc-value');
  const textPathArcParamTitleEl = document.getElementById('text-path-arc-param-title');
  const textPathRotateWrap = document.getElementById('text-path-rotate-wrap');
  const textPathRotateDegInput = document.getElementById('text-path-rotate-deg');
  const textPathRotateValueEl = document.getElementById('text-path-rotate-value');
  const textEditOverlay = document.getElementById('text-edit-overlay');
  const textEditTextarea = document.getElementById('text-edit-textarea');
  const textEditApplyBtn = document.getElementById('text-edit-apply');
  const textEditCancelBtn = document.getElementById('text-edit-cancel');
  const textEditDeleteBtn = document.getElementById('text-edit-delete');
  const textEditDragHandle = document.getElementById('text-edit-drag-handle');
  const textSubmenuDock = document.getElementById('text-submenu-dock');
  const textEditSubmenuMount = document.getElementById('text-edit-submenu-mount');
  const textMoveEditFab = document.getElementById('text-move-edit-fab');
  const toolEraser = document.getElementById('tool-eraser');
  const toolPipette = document.getElementById('tool-pipette');
  const toolPick = document.getElementById('tool-pick');
  const btnPickScanAll = document.getElementById('btn-pick-scan-all');
  const toolWrapPickScan = document.getElementById('tool-wrap-pick-scan');
  const pickScanConfirmModal = document.getElementById('pick-scan-confirm-modal');
  const pickScanConfirmOk = document.getElementById('pick-scan-confirm-ok');
  const pickScanConfirmCancel = document.getElementById('pick-scan-confirm-cancel');
  const pickToolHintEl = document.getElementById('pick-tool-hint');
  const pipetteToolHintEl = document.getElementById('pipette-tool-hint');
  const removeBgOptions = document.getElementById('remove-bg-options');
  const cutModeBar = document.getElementById('cut-mode-bar');
  const removeBgToleranceInput = document.getElementById('remove-bg-tolerance');
  const removeBgToleranceValueEl = document.getElementById('remove-bg-tolerance-value');
  const canvasPreview = document.getElementById('canvas-preview');
  const shapeFillModeEl = document.getElementById('shape-fill-mode');
  const shapeFillStrokeBtn = document.getElementById('shape-fill-stroke');
  const shapeFillFillBtn = document.getElementById('shape-fill-fill');
  const btnClearFrame = document.getElementById('btn-clear-frame');
  const btnInsertPrevFrame = document.getElementById('btn-insert-prev-frame');
  const brushColor = document.getElementById('brush-color');
  const brushOpacityInput = document.getElementById('brush-opacity');
  const brushOpacityValueEl = document.getElementById('brush-opacity-value');
  const brushOpacityGroupEl = document.getElementById('brush-opacity-group');
  const brushOpacityTitleEl = document.getElementById('brush-opacity-title');
  const brushOpacityScopeHintEl = document.getElementById('brush-opacity-scope-hint');
  const brushOpacityScopePrefixEl = document.getElementById('brush-opacity-scope-prefix');
  const btnOpenBgFromBrushHint = document.getElementById('btn-open-bg-from-brush-hint');
  const brushSize = document.getElementById('brush-size');
  const brushSizeValue = document.getElementById('brush-size-value');
  const layersList = document.getElementById('layers-list');
  const btnAddLayer = document.getElementById('btn-add-layer');
  const bgFileInput = document.getElementById('background-image-file');
  const btnBackgroundLoad = document.getElementById('btn-background-load');
  const btnBackgroundLoadAll = document.getElementById('btn-background-load-all');
  const btnBackgroundApplyAll = document.getElementById('btn-background-apply-all');
  const btnBackgroundReset = document.getElementById('btn-background-reset');
  const btnBackgroundClear = document.getElementById('btn-background-clear');
  const btnBackgroundClearAll = document.getElementById('btn-background-clear-all');
  const bgOpacityInput = document.getElementById('background-opacity');
  const bgOpacityValueEl = document.getElementById('background-opacity-value');
  const bgSaturationInput = document.getElementById('background-saturation');
  const bgSaturationValueEl = document.getElementById('background-saturation-value');
  const bgScaleInput = document.getElementById('background-scale');
  const bgScaleValueEl = document.getElementById('background-scale-value');
  const bgOffsetXInput = document.getElementById('background-offset-x');
  const bgOffsetXValueEl = document.getElementById('background-offset-x-value');
  const bgOffsetYInput = document.getElementById('background-offset-y');
  const bgOffsetYValueEl = document.getElementById('background-offset-y-value');
  const btnBackgroundCenter = document.getElementById('btn-background-center');
  const bgStatusEl = document.getElementById('background-status');
  const bgSummaryEl = document.getElementById('background-summary');
  const bgControlsWrap = document.querySelector('.background-controls');
  const backgroundDetails = document.getElementById('background-details');
  const objectLibraryDetails = document.getElementById('object-library-details');
  const objectFileInput = document.getElementById('object-file-input');
  const btnObjectAdd = document.getElementById('btn-object-add');
  const btnObjectRemove = document.getElementById('btn-object-remove');
  const btnObjectInsert = document.getElementById('btn-object-insert');
  const objectLibrarySelect = document.getElementById('object-library-select');
  const objectInstanceSelect = document.getElementById('object-instance-select');
  const objectInstanceCount = document.getElementById('object-instance-count');
  const btnObjectKeyframeAdd = document.getElementById('btn-object-keyframe-add');
  const btnObjectKeyframeRemove = document.getElementById('btn-object-keyframe-remove');
  const objectKeyLabelInput = document.getElementById('object-key-label-input');
  const btnFrameLabelSave = document.getElementById('btn-frame-label-save');
  const btnObjectApply = document.getElementById('btn-object-apply');
  const btnObjectInstanceDuplicate = document.getElementById('btn-object-instance-duplicate');
  const btnObjectInstanceDelete = document.getElementById('btn-object-instance-delete');
  const objectInstXInput = document.getElementById('object-inst-x');
  const objectInstYInput = document.getElementById('object-inst-y');
  const objectInstScaleInput = document.getElementById('object-inst-scale');
  const objectInstRotInput = document.getElementById('object-inst-rot');
  const objectInstNameInput = document.getElementById('object-inst-name');
  const panelRightEl = document.querySelector('.panel-right');
  const btnBackgroundCollapse = document.getElementById('btn-background-collapse');
  const bgActionMainButtons = document.querySelectorAll('.background-actions-main > button');
  const audioFileInput = document.getElementById('audio-file');
  const btnLoadAudio = document.getElementById('btn-load-audio');
  const btnRecordVoice = document.getElementById('btn-record-voice');
  const audioNameEl = document.getElementById('audio-name');
  const audioInputSelect = document.getElementById('audio-input-select');
  const btnRefreshMics = document.getElementById('btn-refresh-mics');
  const voiceRecModal = document.getElementById('voice-rec-modal');
  const voiceRecModalHeadEl = document.querySelector('#voice-rec-modal .voice-rec-modal-head');
  const voiceRecModalBoxEl = document.querySelector('#voice-rec-modal .voice-rec-modal-box');
  const voiceRecModalTitleEl = document.getElementById('voice-rec-modal-title');
  const voiceRecStatusEl = document.getElementById('voice-rec-status');
  const voiceRecTimeEl = document.getElementById('voice-rec-time');
  const btnVoiceRecStart = document.getElementById('btn-voice-rec-start');
  const btnVoiceRecPause = document.getElementById('btn-voice-rec-pause');
  const btnVoiceRecStop = document.getElementById('btn-voice-rec-stop');
  const btnVoiceRecApply = document.getElementById('btn-voice-rec-apply');
  const btnVoiceRecCancel = document.getElementById('btn-voice-rec-cancel');
  const btnVoiceRecRedo = document.getElementById('btn-voice-rec-redo');
  const btnVoiceRecExport = document.getElementById('btn-voice-rec-export');
  const voiceRecMicSelectEl = document.getElementById('voice-rec-mic-select');
  const voiceRecStartFrameSelectEl = document.getElementById('voice-rec-start-frame-select');
  const voiceRecExportFormatEl = document.getElementById('voice-rec-export-format');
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
  let frames = []; // массив { layers: [...], background: { imageData, opacity, saturation } | null }
  let backgroundFileApplyAll = false;
  let gifshotLoadPromise = null;
  let currentFrameIndex = 0;
  let currentLayerIndex = 0;
  let layerCanvases = []; // offscreen canvases для текущего кадра (по одному на слой)
  let isDrawing = false;
  let lastX = 0, lastY = 0;
  let tool = 'pen'; // 'pen' | 'eraser' | 'pipette' | 'pick' | 'shape' | 'fill' | 'text' | 'removeBg' | 'cut'
  let textEditingActive = false;
  let textEditAnchorX = 0;
  let textEditAnchorY = 0;
  /** Отступ окна ввода вправо от точки вставки (экранные px), чтобы не перекрывать превью текста на холсте. */
  const TEXT_EDIT_OVERLAY_GAP_RIGHT_PX = 192;
  /** Пользователь сдвинул окно ввода текста — не привязывать left/top к якорю на холсте. */
  let textEditOverlayUserDragged = false;
  let textEditDragActive = false;
  let textEditDragPid = null;
  let textEditDragOx = 0;
  let textEditDragOy = 0;
  let textEditDragOl = 0;
  let textEditDragOt = 0;
  /** Временный битмап для композита слоя без редактируемой надписи (живой превью-текст). */
  let textEditLayerScratch = null;
  /** Только перетаскивание надписи — не смешивать с textEditLayerScratch (иначе артефакты и дубли). */
  let textMoveDragScratch = null;
  /** Маска формы текста для снятия только букв со слоя (не clearRect по прямоугольнику). */
  let textEraseMaskScratch = null;
  let textPendingRecentPhrase = '';
  let textCanvasLetterSpacingOk = null;
  let textEditingReplaceIndex = null;
  /** Перетаскивание готовой надписи: короткий клик — редактирование, сдвиг мыши — перемещение. */
  let canvasTextDragState = null;
  let textMoveEditFabTimer = null;
  let textMeasureScratch = null;
  let fillToolExtraOpen = false; // доп-меню "Заливка": toggle по клику на кнопку
  let removeBgOptionsOpen = false; // доп-меню "Прозрачность": toggle по клику на кнопку
  let drawMode = 'brush'; // 'brush' | 'pencil' | 'pen' (при tool === 'pen')
  let shapeKind = 'rect'; // 'rect' | 'ellipse' | 'line' | 'star' | 'starVertical' | 'starMany' | ...
  /** Инструмент «Вырезать»: форма области (подменю под кнопкой). */
  let cutShapeKind = 'rect'; // 'rect' | 'ellipse' | 'star' | 'lasso'
  let cutLassoPoints = [];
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
  /** Лассо-вырез: вершины контура в координатах фрагмента (0…dim), для пунктира превью вместо прямоугольника. */
  let bitmapPickContourLocal = null;
  let bitmapPickContourDimW = 0;
  let bitmapPickContourDimH = 0;

  function clearBitmapPickContour() {
    bitmapPickContourLocal = null;
    bitmapPickContourDimW = 0;
    bitmapPickContourDimH = 0;
  }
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
  /** Хронология отмены по кадру: сначала последнее действие (рисунок на слое, «убрать фон», затем «очистить кадр» и т.д.). */
  let frameUndoHistory = {}; // frameIndex -> Array<{ kind:'layer'|'frame', ... }>
  /** Зеркальный стек «вперёд» после undo — по тому же ключу кадра. */
  let frameRedoHistory = {};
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
  const OBJECT_LIBRARY_KEY = 'cartoon-editor-object-library';
  const IDB_NAME = 'cartoon-editor-db';
  const IDB_STORE = 'projects';
  const IDB_KEY = 'current';
  const AUTOSAVE_PREV_KEYS = ['autosave-prev-1', 'autosave-prev-2', 'autosave-prev-3', 'autosave-prev-4', 'autosave-prev-5'];
  let lastAutosaveAt = 0;
  let autosaveSnapshotCount = 0;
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
  let customObjectLibrary = []; // [{ id, name, dataUrl }]
  let selectedObjectInstanceId = null;
  const objectImageCache = new Map();
  let objectManipulating = false;
  let objectManipMode = ''; // '' | 'move' | 'scale' | 'rotate'
  let objectManipStartX = 0;
  let objectManipStartY = 0;
  let objectManipStartInst = null;
  let selectedAudioClip = null; // { trackIndex, clipIndex }
  let savedPalette = []; // массив hex-цветов
  let hasShownFirstDrawSurprise = false;
  let hasShownReplaceColorSurprise = false;
  let hasShownAddLayerSurprise = false;
  let hasShownObjectManipHint = false;
  let hasShownObjectKeyframeHint = false;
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

  const OBJECT_TEMPLATES = [
    { id: 'tpl-star', name: 'Шаблон: Звезда', dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%23fde68a"/><stop offset="0.5" stop-color="%23f472b6"/><stop offset="1" stop-color="%238b5cf6"/></linearGradient></defs><path fill="url(%23g)" d="M128 14l29 63 69 8-51 49 13 68-60-34-60 34 13-68-51-49 69-8z"/></svg>' },
    { id: 'tpl-cloud', name: 'Шаблон: Облако', dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%23e0f2fe"/><stop offset="0.58" stop-color="%23bae6fd"/><stop offset="1" stop-color="%2390cdf4"/></linearGradient></defs><path fill="url(%23g)" d="M55 179h146c23 0 42-16 42-36 0-18-16-33-36-35-7-29-33-49-65-49-27 0-50 15-61 39-24 1-43 18-43 40 0 23 19 41 43 41h14z"/></svg>' },
    { id: 'tpl-character', name: 'Шаблон: Персонаж', dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="%236ee7b7"/><stop offset="1" stop-color="%2306b6d4"/></linearGradient></defs><circle cx="128" cy="74" r="38" fill="%23fde68a"/><rect x="82" y="116" width="92" height="96" rx="24" fill="url(%23b)"/><circle cx="113" cy="72" r="5" fill="%231f2937"/><circle cx="143" cy="72" r="5" fill="%231f2937"/><path d="M110 89c12 10 24 10 36 0" stroke="%231f2937" stroke-width="4" fill="none" stroke-linecap="round"/></svg>' }
  ];

  function saveCustomObjectLibraryLocal() {
    try {
      localStorage.setItem(OBJECT_LIBRARY_KEY, JSON.stringify(customObjectLibrary));
    } catch (e) {}
  }

  function loadCustomObjectLibraryLocal() {
    try {
      const raw = localStorage.getItem(OBJECT_LIBRARY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (it) {
        return it && typeof it.id === 'string' && typeof it.name === 'string' && typeof it.dataUrl === 'string';
      });
    } catch (e) {
      return [];
    }
  }

  function getSelectedObjectEntry() {
    if (!objectLibrarySelect || !objectLibrarySelect.value) return null;
    const val = objectLibrarySelect.value;
    if (val.indexOf('tpl:') === 0) {
      const tid = val.slice(4);
      return OBJECT_TEMPLATES.find(function (it) { return it.id === tid; }) || null;
    }
    if (val.indexOf('usr:') === 0) {
      const uid = val.slice(4);
      return customObjectLibrary.find(function (it) { return it.id === uid; }) || null;
    }
    return null;
  }

  function renderObjectLibrarySelect() {
    if (!objectLibrarySelect) return;
    const prev = objectLibrarySelect.value;
    objectLibrarySelect.innerHTML = '';
    const grpTpl = document.createElement('optgroup');
    grpTpl.label = 'Шаблоны';
    OBJECT_TEMPLATES.forEach(function (it) {
      const opt = document.createElement('option');
      opt.value = 'tpl:' + it.id;
      opt.textContent = it.name;
      grpTpl.appendChild(opt);
    });
    objectLibrarySelect.appendChild(grpTpl);
    const grpUsr = document.createElement('optgroup');
    grpUsr.label = 'Мои объекты';
    customObjectLibrary.forEach(function (it) {
      const opt = document.createElement('option');
      opt.value = 'usr:' + it.id;
      opt.textContent = it.name;
      grpUsr.appendChild(opt);
    });
    objectLibrarySelect.appendChild(grpUsr);
    if (prev && objectLibrarySelect.querySelector('option[value="' + prev.replace(/"/g, '\\"') + '"]')) {
      objectLibrarySelect.value = prev;
    } else if (objectLibrarySelect.options.length) {
      objectLibrarySelect.selectedIndex = 0;
    }
    if (btnObjectRemove) {
      btnObjectRemove.disabled = !(objectLibrarySelect.value && objectLibrarySelect.value.indexOf('usr:') === 0);
    }
  }

  function getSelectedObjectInstance() {
    const list = getCurrentFrameObjectInstances();
    if (!selectedObjectInstanceId && list.length) selectedObjectInstanceId = list[0].id;
    return list.find(function (it) { return it.id === selectedObjectInstanceId; }) || null;
  }

  function renderObjectInstanceControls() {
    const inst = getSelectedObjectInstance();
    const has = !!inst;
    if (objectInstXInput) objectInstXInput.disabled = !has;
    if (objectInstYInput) objectInstYInput.disabled = !has;
    if (objectInstScaleInput) objectInstScaleInput.disabled = !has;
    if (objectInstRotInput) objectInstRotInput.disabled = !has;
    if (objectInstNameInput) objectInstNameInput.disabled = !has;
    const tfCompact = document.querySelector('.object-transform-compact');
    if (tfCompact) {
      tfCompact.querySelectorAll('.object-transform-step-btn').forEach(function (b) {
        b.disabled = !has;
      });
    }
    if (btnObjectKeyframeAdd) btnObjectKeyframeAdd.disabled = !has;
    if (btnObjectKeyframeRemove) btnObjectKeyframeRemove.disabled = !has;
    if (btnObjectInstanceDuplicate) btnObjectInstanceDuplicate.disabled = !has;
    if (btnObjectInstanceDelete) btnObjectInstanceDelete.disabled = !has;
    if (!has) {
      updateBrushOpacityValueLabel();
      return;
    }
    const tr = evalObjectTransformAtFrame(inst, currentFrameIndex);
    if (objectInstXInput) objectInstXInput.value = Math.round(tr.x);
    if (objectInstYInput) objectInstYInput.value = Math.round(tr.y);
    if (objectInstScaleInput) objectInstScaleInput.value = Math.round(tr.scale * 100);
    if (objectInstRotInput) objectInstRotInput.value = Math.round(tr.rotation);
    if (objectInstNameInput) objectInstNameInput.value = inst.name || '';
    if (brushOpacityInput) {
      brushOpacityInput.value = String(Math.round(clamp01(tr.opacity, 1) * 100));
      updateBrushOpacityValueLabel();
    }
    if (objectKeyLabelInput && frames[currentFrameIndex]) objectKeyLabelInput.value = frames[currentFrameIndex].keyLabel || '';
  }

  function renderObjectInstanceSelect() {
    if (!objectInstanceSelect) return;
    const list = getCurrentFrameObjectInstances();
    const prev = selectedObjectInstanceId;
    objectInstanceSelect.innerHTML = '';
    if (!list.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Нет экземпляров';
      objectInstanceSelect.appendChild(opt);
      objectInstanceSelect.disabled = true;
      selectedObjectInstanceId = null;
      if (objectInstanceCount) objectInstanceCount.textContent = 'Экземпляров: 0';
      renderObjectInstanceControls();
      return;
    }
    objectInstanceSelect.disabled = false;
    list.forEach(function (inst, idx) {
      const opt = document.createElement('option');
      opt.value = inst.id;
      const keyCount = Array.isArray(inst.keyframes) ? inst.keyframes.length : 0;
      opt.textContent = (idx + 1) + '. ' + (inst.name || 'Объект') + ' (ключей: ' + keyCount + ')';
      objectInstanceSelect.appendChild(opt);
    });
    if (objectInstanceCount) objectInstanceCount.textContent = 'Экземпляров: ' + list.length;
    selectedObjectInstanceId = list.some(function (it) { return it.id === prev; }) ? prev : list[0].id;
    objectInstanceSelect.value = selectedObjectInstanceId;
    renderObjectInstanceControls();
  }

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
  const timelineSoundDetailsEl = document.querySelector('.timeline-sound-details');
  function syncSoundRecordingLedState() {
    if (!timelineSoundDetailsEl) return;
    timelineSoundDetailsEl.classList.toggle('sound-recording', !!isRecordingVoice);
  }
  let voiceMediaRecorder = null;
  let voiceStream = null;
  let voiceChunks = [];
  let voiceRecTimer = null;
  let voiceRecElapsedMs = 0;
  let voiceRecStartMs = 0;
  let voiceRecState = 'idle'; // idle|recording|paused|stopped
  let voiceRecDraftBlob = null;
  let voiceRecDraftMime = '';
  let voiceRecActionAfterStop = 'none'; // none|apply|cancel|redo|export
  let voiceRecTargetTrackIndex = null;
  let voiceRecTargetStartSec = 0;
  let voiceRecSavePickerHintShown = false;
  let voiceRecModalOffsetX = 0;
  let voiceRecModalOffsetY = 0;
  /** Индекс дорожки, на которой сейчас рисуется прогресс записи (для точечной очистки). */
  let voiceRecProgressLastTrackIndex = null;

  function clearVoiceRecProgressFromStrip(stripEl) {
    if (!stripEl) return;
    stripEl.style.removeProperty('--rec-zoom');
    stripEl.style.removeProperty('--rec-pan-pct');
    var inner = stripEl.querySelector('.audio-track-strip-content');
    if (inner) {
      inner.querySelectorAll('.audio-strip-rec-fill').forEach(function (n) {
        n.remove();
      });
    }
    stripEl.querySelectorAll('.audio-strip-rec-progress').forEach(function (n) {
      n.remove();
    });
  }

  function applyVoiceRecModalOffset() {
    if (!voiceRecModalBoxEl) return;
    voiceRecModalBoxEl.style.setProperty('--voice-rec-dx', Math.round(voiceRecModalOffsetX) + 'px');
    voiceRecModalBoxEl.style.setProperty('--voice-rec-dy', Math.round(voiceRecModalOffsetY) + 'px');
  }

  function formatVoiceRecordMs(ms) {
    const totalTenths = Math.floor(Math.max(0, ms) / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0') + '.' + String(tenths);
  }

  function getVoiceRecordElapsedMs() {
    if (voiceRecState === 'recording') {
      // Защита: если старт не инициализирован, не вычитаем из Unix-эпохи.
      if (!(voiceRecStartMs > 0)) return Math.max(0, voiceRecElapsedMs);
      return Math.max(0, voiceRecElapsedMs + Math.max(0, Date.now() - voiceRecStartMs));
    }
    return Math.max(0, voiceRecElapsedMs);
  }

  function renderVoiceRecordTime() {
    if (!voiceRecTimeEl) return;
    voiceRecTimeEl.textContent = formatVoiceRecordMs(getVoiceRecordElapsedMs());
    updateVoiceRecTrackProgressMarker();
  }

  function updateVoiceRecTrackProgressMarker() {
    const tracksRoot = document.getElementById('audio-tracks');
    if (!tracksRoot) return;
    const modalOpen = voiceRecModal && !voiceRecModal.classList.contains('hidden');
    const trackIdxOk = voiceRecTargetTrackIndex != null && voiceRecTargetTrackIndex >= 0;
    if (!modalOpen || !trackIdxOk) {
      if (voiceRecProgressLastTrackIndex != null) {
        var oldStripA = tracksRoot.querySelector(
          '.audio-track-strip[data-track-index="' + String(voiceRecProgressLastTrackIndex) + '"]'
        );
        clearVoiceRecProgressFromStrip(oldStripA);
        voiceRecProgressLastTrackIndex = null;
      }
      return;
    }
    const strip = tracksRoot.querySelector(
      '.audio-track-strip[data-track-index="' + String(voiceRecTargetTrackIndex) + '"]'
    );
    if (!strip) return;
    if (voiceRecProgressLastTrackIndex != null && voiceRecProgressLastTrackIndex !== voiceRecTargetTrackIndex) {
      var prevStrip = tracksRoot.querySelector(
        '.audio-track-strip[data-track-index="' + String(voiceRecProgressLastTrackIndex) + '"]'
      );
      clearVoiceRecProgressFromStrip(prevStrip);
    }
    voiceRecProgressLastTrackIndex = voiceRecTargetTrackIndex;
    const hasDraftOrActive =
      voiceRecState === 'recording' ||
      voiceRecState === 'paused' ||
      voiceRecState === 'stopped' ||
      !!voiceRecDraftBlob ||
      !!(voiceChunks && voiceChunks.length);
    if (!hasDraftOrActive) {
      clearVoiceRecProgressFromStrip(strip);
      voiceRecProgressLastTrackIndex = null;
      return;
    }
    const stripInner = strip.querySelector('.audio-track-strip-content') || strip;
    var fill = stripInner.querySelector('.audio-strip-rec-fill');
    if (!fill) {
      fill = document.createElement('div');
      stripInner.appendChild(fill);
    }
    var marker = null;
    var chIdx;
    for (chIdx = 0; chIdx < strip.children.length; chIdx++) {
      var ch = strip.children[chIdx];
      if (ch.classList && ch.classList.contains('audio-strip-rec-progress')) {
        marker = ch;
        break;
      }
    }
    if (!marker) {
      marker = document.createElement('div');
      strip.appendChild(marker);
    }
    var fillDupes = stripInner.querySelectorAll('.audio-strip-rec-fill');
    if (fillDupes.length > 1) {
      for (var fdi = 1; fdi < fillDupes.length; fdi++) {
        fillDupes[fdi].remove();
      }
      fill = stripInner.querySelector('.audio-strip-rec-fill');
    }
    marker.className =
      'audio-strip-rec-progress' + (voiceRecState === 'recording' ? ' is-live' : ' is-paused');
    fill.className =
      'audio-strip-rec-fill' + (voiceRecState === 'recording' ? ' is-live' : ' is-paused');
    const durationSec = Math.max(0.1, getProjectDurationSeconds());
    const startSec = Math.max(0, Math.min(durationSec, voiceRecTargetStartSec || 0));
    const elapsedSec = Math.max(0, getVoiceRecordElapsedMs() / 1000);
    const posSec = Math.max(0, startSec + elapsedSec);
    const startPct = (startSec / durationSec) * 100;
    const posPct = (posSec / durationSec) * 100;
    const REC_ZOOM_KEEP_PCT = 58;
    const REC_ZOOM_MIN = 0.22;
    let zoom = 1;
    if (posPct > REC_ZOOM_KEEP_PCT) {
      zoom = Math.max(REC_ZOOM_MIN, REC_ZOOM_KEEP_PCT / Math.max(posPct, 0.0001));
    }
    strip.style.removeProperty('--rec-zoom');
    strip.style.removeProperty('--rec-pan-pct');
    // Правый край заливки в координатах полосы: scaleX(zoom) от левого края → x = posPct * zoom.
    const markerUnpannedPct = posPct * zoom;
    const recPanPct = Math.max(0, markerUnpannedPct - REC_ZOOM_KEEP_PCT);
    if (zoom < 0.999) {
      strip.style.setProperty('--rec-zoom', zoom.toFixed(4));
      if (recPanPct > 0.0001) {
        strip.style.setProperty('--rec-pan-pct', recPanPct.toFixed(4));
      }
    }
    const widthPct = Math.max(0, posPct - startPct);
    fill.style.left = startPct.toFixed(4) + '%';
    fill.style.width = widthPct.toFixed(4) + '%';
    const markerLeftPct = markerUnpannedPct - recPanPct;
    marker.style.left = markerLeftPct.toFixed(4) + '%';
  }

  function stopVoiceRecordTimer() {
    if (voiceRecTimer) {
      clearInterval(voiceRecTimer);
      voiceRecTimer = null;
    }
  }

  function startVoiceRecordTimer() {
    stopVoiceRecordTimer();
    voiceRecTimer = setInterval(renderVoiceRecordTime, 100);
  }

  function setVoiceRecStatus(text, kind) {
    if (!voiceRecStatusEl) return;
    voiceRecStatusEl.textContent = text;
    voiceRecStatusEl.classList.remove('is-error', 'is-live', 'is-paused', 'is-ready', 'is-done');
    voiceRecStatusEl.classList.remove('is-done-boost');
    if (kind) voiceRecStatusEl.classList.add(kind);
    const isMimimitr =
      document.body.classList.contains('theme-mimimitr') ||
      (document.getElementById('app') && document.getElementById('app').classList.contains('theme-mimimitr'));
    if (kind === 'is-done' && isMimimitr) {
      voiceRecStatusEl.classList.add('is-done-boost');
    }
  }

  function updateVoiceRecButtons() {
    if (!btnVoiceRecStart) return;
    const active = voiceRecState === 'recording' || voiceRecState === 'paused';
    if (voiceRecModal) {
      voiceRecModal.classList.toggle('is-recording', voiceRecState === 'recording');
      voiceRecModal.classList.toggle('is-paused', voiceRecState === 'paused');
    }
    btnVoiceRecStart.innerHTML =
      (voiceRecState === 'paused' ? 'Продолжить' : 'Запись') +
      ' <span class="voice-rec-kbd">R / Space</span>';
    btnVoiceRecPause.disabled = voiceRecState !== 'recording' || !voiceMediaRecorder || typeof voiceMediaRecorder.pause !== 'function';
    btnVoiceRecStop.disabled = !active;
    btnVoiceRecApply.disabled = !voiceRecDraftBlob && !active;
    btnVoiceRecExport.disabled = !voiceRecDraftBlob && !active;
    btnVoiceRecRedo.disabled = !voiceRecDraftBlob && voiceRecState === 'idle';
    updateVoiceRecTrackProgressMarker();
  }

  function flashVoiceRecHotkey(btn) {
    if (!btn) return;
    btn.classList.remove('voice-rec-hotkey-active');
    void btn.offsetWidth;
    btn.classList.add('voice-rec-hotkey-active');
    setTimeout(function () {
      btn.classList.remove('voice-rec-hotkey-active');
    }, 320);
  }

  function closeVoiceRecModal() {
    if (!voiceRecModal) return;
    voiceRecModal.classList.add('hidden');
    voiceRecModal.setAttribute('aria-hidden', 'true');
    try {
      document.body.classList.remove('voice-rec-modal-open');
      const appEl = document.getElementById('app');
      if (appEl) appEl.classList.remove('voice-rec-modal-open');
    } catch (eCls) {}
    if (voiceStream) {
      try {
        voiceStream.getTracks().forEach(function (t) { t.stop(); });
      } catch (e) {}
      voiceStream = null;
    }
    updateVoiceRecTrackProgressMarker();
  }

  function getVoiceRecSelectedExportFormat() {
    const v = voiceRecExportFormatEl && voiceRecExportFormatEl.value
      ? String(voiceRecExportFormatEl.value).toLowerCase()
      : 'webm';
    if (v === 'ogg' || v === 'wav' || v === 'mp3' || v === 'flac') return v;
    return 'webm';
  }

  function syncVoiceRecMicSelectFromMain() {
    if (!audioInputSelect || !voiceRecMicSelectEl) return;
    const current = audioInputSelect.value || '';
    const prevModalIndex = voiceRecMicSelectEl.selectedIndex;
    const prevModalLabel =
      prevModalIndex >= 0 && voiceRecMicSelectEl.options[prevModalIndex]
        ? (voiceRecMicSelectEl.options[prevModalIndex].textContent || '').trim()
        : '';
    voiceRecMicSelectEl.innerHTML = '';
    for (let i = 0; i < audioInputSelect.options.length; i++) {
      const srcOpt = audioInputSelect.options[i];
      const opt = document.createElement('option');
      opt.value = srcOpt.value;
      opt.textContent = srcOpt.textContent || srcOpt.value || 'Микрофон';
      if (opt.value === current) opt.selected = true;
      voiceRecMicSelectEl.appendChild(opt);
    }
    voiceRecMicSelectEl.value = current;
    if (voiceRecMicSelectEl.value !== current && voiceRecMicSelectEl.options.length) {
      voiceRecMicSelectEl.selectedIndex = 0;
    }
    // Если value у нескольких пунктов одинаковый (например пустой), сохраняем выбор по подписи.
    if (
      prevModalLabel &&
      prevModalLabel !== 'По умолчанию' &&
      voiceRecMicSelectEl.options.length
    ) {
      for (let i = 0; i < voiceRecMicSelectEl.options.length; i++) {
        const t = (voiceRecMicSelectEl.options[i].textContent || '').trim();
        if (t === prevModalLabel) {
          voiceRecMicSelectEl.selectedIndex = i;
          break;
        }
      }
    }
  }

  function syncVoiceRecStartFrameSelect() {
    if (!voiceRecStartFrameSelectEl) return;
    const n = Math.max(1, frames.length || 1);
    const fps = getFps();
    let frame1 = Math.round(1 + (voiceRecTargetStartSec || 0) * fps);
    frame1 = Math.max(1, Math.min(n, frame1));
    voiceRecStartFrameSelectEl.innerHTML = '';
    for (let i = 1; i <= n; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = String(i);
      if (i === frame1) opt.selected = true;
      voiceRecStartFrameSelectEl.appendChild(opt);
    }
    const trNo =
      typeof voiceRecTargetTrackIndex === 'number' && voiceRecTargetTrackIndex >= 0
        ? voiceRecTargetTrackIndex + 1
        : 1;
    voiceRecStartFrameSelectEl.title =
      'Старт записи для дорожки ' +
      trNo +
      ': звук будет вставлен с выбранного кадра';
  }

  function downloadVoiceBlobLegacy(blob, ext) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zvukozapis-' + Date.now() + '.' + ext;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function canUseVoiceSavePicker() {
    return typeof window.showSaveFilePicker === 'function';
  }

  function saveVoiceBlobWithPicker(blob, ext) {
    if (!blob) return Promise.resolve({ saved: false, mode: 'error' });
    if (!canUseVoiceSavePicker()) return Promise.resolve({ saved: false, mode: 'unsupported' });
    const mime = blob.type || 'application/octet-stream';
    return window
      .showSaveFilePicker({
        suggestedName: 'zvukozapis-' + Date.now() + '.' + ext,
        types: [
          {
            description: 'Audio ' + ext.toUpperCase(),
            accept: { [mime]: ['.' + ext] }
          }
        ]
      })
      .then(function (handle) {
        return handle.createWritable().then(function (writable) {
          return writable
            .write(blob)
            .then(function () {
              return writable.close();
            })
            .then(function () {
              return { saved: true, mode: 'picker' };
            });
        });
      })
      .catch(function (e) {
        if (e && e.name === 'AbortError') return { saved: false, mode: 'cancelled' };
        return { saved: false, mode: 'error' };
      });
  }

  function saveVoiceBlob(blob, ext) {
    return saveVoiceBlobWithPicker(blob, ext).then(function (res) {
      if (res && res.saved) return res;
      if (res && res.mode === 'cancelled') return res;
      if (!voiceRecSavePickerHintShown) {
        voiceRecSavePickerHintShown = true;
        showExportStatus(
          'Диалог выбора папки недоступен: файл сохранён через стандартную загрузку браузера.',
          'success'
        );
      }
      downloadVoiceBlobLegacy(blob, ext);
      return { saved: true, mode: 'download' };
    });
  }

  function encodeWavFromAudioBuffer(buffer) {
    const numChannels = buffer.numberOfChannels || 1;
    const sampleRate = buffer.sampleRate || 44100;
    const samples = buffer.length;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const dataSize = samples * blockAlign;
    const out = new ArrayBuffer(44 + dataSize);
    const view = new DataView(out);
    function writeStr(offset, s) {
      for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
    }
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);
    const channels = [];
    for (let c = 0; c < numChannels; c++) channels.push(buffer.getChannelData(c));
    let offset = 44;
    for (let i = 0; i < samples; i++) {
      for (let c = 0; c < numChannels; c++) {
        const s = Math.max(-1, Math.min(1, channels[c][i] || 0));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([out], { type: 'audio/wav' });
  }

  function decodeVoiceDraftToAudioBuffer() {
    if (!voiceRecDraftBlob) return Promise.reject(new Error('no_draft'));
    return voiceRecDraftBlob.arrayBuffer().then(function (arr) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error('no_ctx');
      const ctx = new Ctx();
      return Promise.resolve(ctx.decodeAudioData(arr.slice(0)))
        .then(function (audioBuffer) {
          try {
            if (ctx && ctx.close) ctx.close();
          } catch (eClose) {}
          return audioBuffer;
        })
        .catch(function (eDec) {
          try {
            if (ctx && ctx.close) ctx.close();
          } catch (eClose2) {}
          throw eDec;
        });
    });
  }

  function floatToInt16Sample(v) {
    const s = Math.max(-1, Math.min(1, v || 0));
    return s < 0 ? (s * 0x8000) | 0 : (s * 0x7fff) | 0;
  }

  function encodeMp3FromAudioBuffer(audioBuffer) {
    if (!window.lamejs || !window.lamejs.Mp3Encoder) {
      return Promise.reject(new Error('mp3_encoder_unavailable'));
    }
    const channels = Math.min(2, Math.max(1, audioBuffer.numberOfChannels || 1));
    const sampleRate = audioBuffer.sampleRate || 44100;
    const kbps = 192;
    const encoder = new window.lamejs.Mp3Encoder(channels, sampleRate, kbps);
    const left = audioBuffer.getChannelData(0);
    const right = channels > 1 ? audioBuffer.getChannelData(1) : null;
    const block = 1152;
    const mp3Chunks = [];
    for (let i = 0; i < left.length; i += block) {
      const end = Math.min(left.length, i + block);
      const left16 = new Int16Array(end - i);
      const right16 = channels > 1 ? new Int16Array(end - i) : null;
      for (let j = i, k = 0; j < end; j++, k++) {
        left16[k] = floatToInt16Sample(left[j]);
        if (right16) right16[k] = floatToInt16Sample(right[j]);
      }
      const out = right16 ? encoder.encodeBuffer(left16, right16) : encoder.encodeBuffer(left16);
      if (out && out.length) mp3Chunks.push(new Uint8Array(out));
    }
    const flush = encoder.flush();
    if (flush && flush.length) mp3Chunks.push(new Uint8Array(flush));
    return Promise.resolve(new Blob(mp3Chunks, { type: 'audio/mpeg' }));
  }

  function waitForFlacReady(timeoutMs) {
    return new Promise(function (resolve, reject) {
      const FlacMod = window.Flac;
      if (!FlacMod) {
        reject(new Error('flac_unavailable'));
        return;
      }
      if (typeof FlacMod.isReady === 'function' && FlacMod.isReady()) {
        resolve(FlacMod);
        return;
      }
      let done = false;
      const timer = setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error('flac_timeout'));
      }, timeoutMs || 5000);
      function readyCb() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(FlacMod);
      }
      try {
        if (typeof FlacMod.onready !== 'undefined') {
          FlacMod.onready = readyCb;
        } else if (typeof FlacMod.on === 'function') {
          FlacMod.on('ready', readyCb);
        } else {
          const poll = setInterval(function () {
            if (typeof FlacMod.isReady === 'function' && FlacMod.isReady()) {
              clearInterval(poll);
              readyCb();
            }
          }, 120);
        }
      } catch (e) {
        reject(e);
      }
    });
  }

  function encodeFlacFromAudioBuffer(audioBuffer) {
    return waitForFlacReady(7000).then(function (FlacMod) {
      const channels = Math.min(2, Math.max(1, audioBuffer.numberOfChannels || 1));
      const sampleRate = audioBuffer.sampleRate || 44100;
      const totalSamples = audioBuffer.length || 0;
      const encoder = FlacMod.create_libflac_encoder(
        sampleRate,
        channels,
        16,
        5,
        totalSamples,
        false,
        0
      );
      if (!encoder && encoder !== 0) throw new Error('flac_encoder_create_failed');
      const chunks = [];
      const initStatus = FlacMod.init_encoder_stream(
        encoder,
        function (data) {
          if (data && data.length) chunks.push(new Uint8Array(data));
        },
        null,
        false
      );
      if (initStatus !== 0) {
        try {
          FlacMod.FLAC__stream_encoder_delete(encoder);
        } catch (eDel1) {}
        throw new Error('flac_encoder_init_failed_' + initStatus);
      }
      const ch0 = audioBuffer.getChannelData(0);
      const ch1 = channels > 1 ? audioBuffer.getChannelData(1) : null;
      const block = 4096;
      let ok = true;
      for (let i = 0; i < totalSamples; i += block) {
        const n = Math.min(block, totalSamples - i);
        const interleaved = new Int32Array(n * channels);
        for (let j = 0; j < n; j++) {
          interleaved[j * channels] = floatToInt16Sample(ch0[i + j]);
          if (channels > 1) interleaved[j * channels + 1] = floatToInt16Sample(ch1[i + j]);
        }
        ok = FlacMod.FLAC__stream_encoder_process_interleaved(encoder, interleaved, n);
        if (!ok) break;
      }
      try {
        FlacMod.FLAC__stream_encoder_finish(encoder);
      } catch (eFin) {}
      try {
        FlacMod.FLAC__stream_encoder_delete(encoder);
      } catch (eDel2) {}
      if (!ok || !chunks.length) throw new Error('flac_encode_failed');
      return new Blob(chunks, { type: 'audio/flac' });
    });
  }

  function downloadVoiceDraft() {
    if (!voiceRecDraftBlob) return;
    const fmt = getVoiceRecSelectedExportFormat();
    if (fmt === 'webm') {
      saveVoiceBlob(voiceRecDraftBlob, 'webm').then(function (res) {
        if (res && res.mode === 'cancelled') {
          setVoiceRecStatus('Сохранение отменено.', 'is-paused');
          return;
        }
        setVoiceRecStatus('Экспортировано в webm.', 'is-done');
      });
      return;
    }
    if (fmt === 'ogg') {
      if ((voiceRecDraftMime || '').indexOf('ogg') !== -1) {
        saveVoiceBlob(voiceRecDraftBlob, 'ogg').then(function (res) {
          if (res && res.mode === 'cancelled') {
            setVoiceRecStatus('Сохранение отменено.', 'is-paused');
            return;
          }
          setVoiceRecStatus('Экспортировано в ogg.', 'is-done');
        });
      } else {
        // Без сторонних кодеков браузер часто не умеет перекодировать в ogg.
        showExportStatus('Экспорт в ogg недоступен. Скачан webm как резерв.', 'error');
        saveVoiceBlob(voiceRecDraftBlob, 'webm').then(function (res) {
          if (res && res.mode === 'cancelled') {
            setVoiceRecStatus('Сохранение отменено.', 'is-paused');
            return;
          }
          setVoiceRecStatus('Формат ogg недоступен в этом браузере. Скачан webm.', 'is-paused');
        });
      }
      return;
    }
    if (fmt === 'mp3' || fmt === 'flac') {
      decodeVoiceDraftToAudioBuffer()
        .then(function (audioBuffer) {
          return fmt === 'mp3'
            ? encodeMp3FromAudioBuffer(audioBuffer).then(function (blob) {
                return saveVoiceBlob(blob, 'mp3').then(function (res) {
                  if (res && res.mode === 'cancelled') {
                    setVoiceRecStatus('Сохранение отменено.', 'is-paused');
                    return;
                  }
                  setVoiceRecStatus('Экспортировано в mp3.', 'is-done');
                });
              })
            : encodeFlacFromAudioBuffer(audioBuffer).then(function (blob) {
                return saveVoiceBlob(blob, 'flac').then(function (res) {
                  if (res && res.mode === 'cancelled') {
                    setVoiceRecStatus('Сохранение отменено.', 'is-paused');
                    return;
                  }
                  setVoiceRecStatus('Экспортировано в flac.', 'is-done');
                });
              });
        })
        .catch(function () {
          showExportStatus(
            'Не удалось экспортировать в ' + fmt + '. Скачан webm как резерв.',
            'error'
          );
          saveVoiceBlob(voiceRecDraftBlob, 'webm').then(function (res) {
            if (res && res.mode === 'cancelled') {
              setVoiceRecStatus('Сохранение отменено.', 'is-paused');
              return;
            }
            setVoiceRecStatus('Экспорт в ' + fmt + ' не удался. Скачан webm.', 'is-error');
          });
        });
      return;
    }
    decodeVoiceDraftToAudioBuffer()
      .then(function (audioBuffer) {
        const wavBlob = encodeWavFromAudioBuffer(audioBuffer);
        return saveVoiceBlob(wavBlob, 'wav').then(function (res) {
          if (res && res.mode === 'cancelled') {
            setVoiceRecStatus('Сохранение отменено.', 'is-paused');
            return;
          }
          setVoiceRecStatus('Экспортировано в wav.', 'is-done');
        });
      })
      .catch(function () {
        showExportStatus('Не удалось экспортировать в wav. Скачан webm как резерв.', 'error');
        saveVoiceBlob(voiceRecDraftBlob, 'webm').then(function (res) {
          if (res && res.mode === 'cancelled') {
            setVoiceRecStatus('Сохранение отменено.', 'is-paused');
            return;
          }
          setVoiceRecStatus('Не удалось экспортировать в wav. Скачан webm.', 'is-error');
        });
      });
  }

  function discardVoiceDraft() {
    voiceRecDraftBlob = null;
    voiceRecDraftMime = '';
    voiceRecElapsedMs = 0;
    voiceRecStartMs = 0;
    renderVoiceRecordTime();
  }

  function applyVoiceDraftToProject() {
    if (!voiceRecDraftBlob) return;
    recordingToTrackIndex = voiceRecTargetTrackIndex !== null ? voiceRecTargetTrackIndex : ensureFirstTrack();
    recordingClipStartSec = typeof voiceRecTargetStartSec === 'number' ? voiceRecTargetStartSec : getCurrentTimeSeconds();
    applyRecordedAudioAsProject(voiceRecDraftBlob);
    discardVoiceDraft();
    voiceRecState = 'idle';
    updateVoiceRecButtons();
    closeVoiceRecModal();
  }

  function finalizeVoiceRecorderStop() {
    isRecordingVoice = false;
    syncSoundRecordingLedState();
    stopVoiceRecordTimer();
    if (voiceRecState === 'recording' && voiceRecStartMs > 0) {
      voiceRecElapsedMs += Math.max(0, Date.now() - voiceRecStartMs);
    }
    voiceRecStartMs = 0;
    voiceRecElapsedMs = Math.max(0, voiceRecElapsedMs);
    renderVoiceRecordTime();
    voiceRecState = voiceChunks.length ? 'stopped' : 'idle';
    if (voiceChunks.length) {
      voiceRecDraftMime = voiceChunks[0].type || 'audio/webm';
      voiceRecDraftBlob = new Blob(voiceChunks, { type: voiceRecDraftMime });
      setVoiceRecStatus('Запись остановлена. Можно применить или экспортировать.', 'is-done');
    } else {
      setVoiceRecStatus('Запись не получена. Нажмите "Запись".', 'is-ready');
    }
    voiceChunks = [];
    voiceMediaRecorder = null;
    const action = voiceRecActionAfterStop;
    voiceRecActionAfterStop = 'none';
    if (action === 'apply') applyVoiceDraftToProject();
    else if (action === 'cancel') {
      discardVoiceDraft();
      closeVoiceRecModal();
    } else if (action === 'redo') {
      discardVoiceDraft();
      setVoiceRecStatus('Черновик очищен. Нажмите "Запись".', 'is-ready');
    } else if (action === 'export') {
      downloadVoiceDraft();
    }
    updateVoiceRecButtons();
  }

  function stopVoiceRecordingWithAction(action) {
    if (voiceRecState !== 'recording' && voiceRecState !== 'paused') {
      if (action === 'apply') applyVoiceDraftToProject();
      else if (action === 'cancel') {
        discardVoiceDraft();
        closeVoiceRecModal();
      } else if (action === 'redo') {
        discardVoiceDraft();
        setVoiceRecStatus('Черновик очищен. Нажмите "Запись".', 'is-ready');
      } else if (action === 'export') {
        downloadVoiceDraft();
      }
      updateVoiceRecButtons();
      return;
    }
    voiceRecActionAfterStop = action || 'none';
    try {
      if (voiceMediaRecorder && voiceMediaRecorder.state !== 'inactive') {
        voiceMediaRecorder.stop();
      }
    } catch (e) {
      voiceRecActionAfterStop = 'none';
    }
  }

  function ensureVoiceStreamReady() {
    if (voiceStream && voiceStream.active) return Promise.resolve(voiceStream);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject(new Error('not_supported'));
    }
    return navigator.mediaDevices.getUserMedia(getAudioConstraints()).then(function (stream) {
      voiceStream = stream;
      return stream;
    });
  }

  function startVoiceRecordingNow() {
    ensureVoiceStreamReady().then(function (stream) {
      if (voiceRecState === 'paused' && voiceMediaRecorder && voiceMediaRecorder.state === 'paused') {
        voiceMediaRecorder.resume();
        voiceRecStartMs = Date.now();
        voiceRecState = 'recording';
        isRecordingVoice = true;
        syncSoundRecordingLedState();
        setVoiceRecStatus('Идёт запись…', 'is-live');
        startVoiceRecordTimer();
        updateVoiceRecButtons();
        return;
      }
      voiceChunks = [];
      voiceRecDraftBlob = null;
      voiceRecDraftMime = '';
      voiceRecElapsedMs = 0;
      voiceRecStartMs = Date.now();
      renderVoiceRecordTime();
      const preferredFmt = getVoiceRecSelectedExportFormat();
      let mime = 'audio/webm';
      if (preferredFmt === 'ogg') {
        if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) mime = 'audio/ogg;codecs=opus';
        else if (MediaRecorder.isTypeSupported('audio/ogg')) mime = 'audio/ogg';
        else if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) mime = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mime = 'audio/webm;codecs=opus';
      }
      voiceMediaRecorder = new MediaRecorder(stream, { mimeType: mime });
      voiceMediaRecorder.ondataavailable = function (e) {
        if (e.data && e.data.size) voiceChunks.push(e.data);
      };
      voiceMediaRecorder.onstop = finalizeVoiceRecorderStop;
      voiceMediaRecorder.onerror = function () {
        setVoiceRecStatus('Ошибка записи микрофона.', 'is-error');
      };
      voiceMediaRecorder.start(150);
      voiceRecState = 'recording';
      isRecordingVoice = true;
      syncSoundRecordingLedState();
      setVoiceRecStatus('Идёт запись…', 'is-live');
      startVoiceRecordTimer();
      updateVoiceRecButtons();
    }).catch(function () {
      setVoiceRecStatus('Нет доступа к микрофону. Разрешите доступ в браузере.', 'is-error');
      updateVoiceRecButtons();
    });
  }

  function pauseVoiceRecordingNow() {
    if (voiceRecState !== 'recording' || !voiceMediaRecorder || voiceMediaRecorder.state !== 'recording') return;
    try {
      voiceMediaRecorder.pause();
      if (voiceRecStartMs > 0) {
        voiceRecElapsedMs += Math.max(0, Date.now() - voiceRecStartMs);
      }
      voiceRecStartMs = 0;
      voiceRecElapsedMs = Math.max(0, voiceRecElapsedMs);
      voiceRecState = 'paused';
      isRecordingVoice = false;
      syncSoundRecordingLedState();
      stopVoiceRecordTimer();
      setVoiceRecStatus('Пауза. Можно продолжить или остановить.', 'is-paused');
      updateVoiceRecButtons();
    } catch (e) {}
  }

  function openVoiceRecModal(options) {
    if (!voiceRecModal) return;
    const opts = options || {};
    voiceRecTargetTrackIndex =
      typeof opts.trackIndex === 'number' ? opts.trackIndex : ensureFirstTrack();
    voiceRecTargetStartSec =
      typeof opts.startSec === 'number' ? opts.startSec : getCurrentTimeSeconds();
    voiceRecActionAfterStop = 'none';
    if (!voiceRecDraftBlob) {
      voiceRecState = 'idle';
      voiceRecElapsedMs = 0;
      voiceRecStartMs = 0;
      renderVoiceRecordTime();
      setVoiceRecStatus('Подключаю микрофон…', 'is-ready');
    }
    if (voiceRecModalTitleEl) {
      const trackNumber =
        typeof voiceRecTargetTrackIndex === 'number' && voiceRecTargetTrackIndex >= 0
          ? voiceRecTargetTrackIndex + 1
          : 1;
      voiceRecModalTitleEl.textContent = 'Звукозапись Дорожки ' + trackNumber;
    }
    syncVoiceRecMicSelectFromMain();
    syncVoiceRecStartFrameSelect();
    try {
      document.body.classList.add('voice-rec-modal-open');
      const appEl = document.getElementById('app');
      if (appEl) appEl.classList.add('voice-rec-modal-open');
    } catch (eCls) {}
    voiceRecModal.classList.remove('hidden');
    voiceRecModal.setAttribute('aria-hidden', 'false');
    updateVoiceRecTrackProgressMarker();
    ensureVoiceStreamReady()
      .then(function () {
        if (voiceRecState === 'idle') setVoiceRecStatus('Микрофон готов. Нажмите "Запись".', 'is-ready');
        updateVoiceRecButtons();
      })
      .catch(function () {
        setVoiceRecStatus('Не удалось получить доступ к микрофону.', 'is-error');
        updateVoiceRecButtons();
      });
  }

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

  /** Обратное к getRelativeCoords: логические координаты кадра → экран (для UI поверх холста). */
  function canvasLogicalToClient(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    const cw = canvas.width || W;
    const ch = canvas.height || H;
    if (cw < 1 || ch < 1) return { x: rect.left, y: rect.top };
    return {
      x: rect.left + (cx / cw) * rect.width,
      y: rect.top + (cy / ch) * rect.height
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
    else if (tool === 'text') out.tool = 'text';
    else if (tool === 'shape') {
      var sk = shapeKind;
      var allowed = 'rect rectRounded ellipse line triangle triangleRounded star starVertical starMany heart arrow arrow3d polygon curve'.split(' ');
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
          var cctx = getLayerCanvasContext(layerCanvases[i]);
          if (cctx) cctx.clearRect(0, 0, W, H);
        }
      }
      var dctx = getDrawingContext();
      dctx.clearRect(0, 0, W, H);
      dctx.drawImage(img, 0, 0, W, H);
      saveLayerCanvasesToFrame();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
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
    if (tool === 'pick' && getSelectedObjectInstance()) {
      brushOpacityValueEl.textContent = 'Объект: ' + String(p) + '%';
    } else {
      brushOpacityValueEl.textContent = String(p) + '%';
    }
    if (brushOpacityScopePrefixEl) brushOpacityScopePrefixEl.textContent = 'Регулирует непрозрачность кисти. Непрозрачность Фона';
  }

  let brushOpacityHintPulseRaf = 0;
  let brushOpacityHintHideTimer = null;
  function frameHasBackgroundImage() {
    const bg = getCurrentFrameBackground();
    return !!(bg && bg.imageData);
  }
  function showBrushOpacityHint() {
    if (!brushOpacityScopeHintEl) return;
    brushOpacityScopeHintEl.classList.add('is-visible');
    if (brushOpacityHintHideTimer) {
      clearTimeout(brushOpacityHintHideTimer);
      brushOpacityHintHideTimer = null;
    }
  }
  function scheduleHideBrushOpacityHint(delayMs) {
    if (!brushOpacityScopeHintEl) return;
    if (brushOpacityHintHideTimer) clearTimeout(brushOpacityHintHideTimer);
    brushOpacityHintHideTimer = setTimeout(function () {
      brushOpacityScopeHintEl.classList.remove('is-visible');
      brushOpacityHintHideTimer = null;
    }, Math.max(0, delayMs || 0));
  }
  function pulseBrushOpacityHint() {
    if (!brushOpacityScopeHintEl) return;
    showBrushOpacityHint();
    if (brushOpacityHintPulseRaf) {
      cancelAnimationFrame(brushOpacityHintPulseRaf);
      brushOpacityHintPulseRaf = 0;
    }
    brushOpacityScopeHintEl.classList.remove('attention-pulse');
    brushOpacityHintPulseRaf = requestAnimationFrame(function () {
      brushOpacityScopeHintEl.classList.add('attention-pulse');
      brushOpacityHintPulseRaf = 0;
    });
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
    if (!cutModeBar) return 'move';
    const el = cutModeBar.querySelector('.cut-mode-btn.active');
    return (el && el.getAttribute('data-cut-mode')) || 'move'; // move | copy | erase
  }

  /** Быстрая маска многоугольника в локальных координатах bbox (0..w, 0..h). */
  function rasterizePolygonMaskLocal(w, h, polyCanvas) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    const mctx = c.getContext('2d');
    mctx.fillStyle = '#000';
    mctx.fillRect(0, 0, w, h);
    mctx.fillStyle = '#fff';
    mctx.beginPath();
    mctx.moveTo(polyCanvas[0][0], polyCanvas[0][1]);
    for (let i = 1; i < polyCanvas.length; i++) {
      mctx.lineTo(polyCanvas[i][0], polyCanvas[i][1]);
    }
    mctx.closePath();
    mctx.fill();
    const d = mctx.getImageData(0, 0, w, h).data;
    const out = new Uint8Array(w * h);
    for (let q = 0; q < w * h; q++) {
      out[q] = d[q * 4 + 3] > 40 ? 1 : 0;
    }
    return out;
  }

  function bboxOfPoints(pts, pad) {
    const p = pad || 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      minX = Math.min(minX, pts[i][0]);
      minY = Math.min(minY, pts[i][1]);
      maxX = Math.max(maxX, pts[i][0]);
      maxY = Math.max(maxY, pts[i][1]);
    }
    return { minX: minX - p, minY: minY - p, maxX: maxX + p, maxY: maxY + p };
  }

  function buildFivePointStarMask(w0, h0) {
    const w = Math.max(1, Math.round(w0));
    const h = Math.max(1, Math.round(h0));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const sctx = c.getContext('2d');
    sctx.fillStyle = '#000';
    sctx.fillRect(0, 0, w, h);
    sctx.fillStyle = '#fff';
    const cx = w / 2;
    const cy = h / 2;
    const rays = 5;
    const rx = w / 2 || 1;
    const ry = h / 2 || 1;
    const outerX = rx;
    const outerY = ry;
    const innerX = rx * 0.4;
    const innerY = ry * 0.4;
    sctx.beginPath();
    for (let i = 0; i < rays * 2; i++) {
      const ox = i % 2 === 0 ? outerX : innerX;
      const oy = i % 2 === 0 ? outerY : innerY;
      const a = (i * Math.PI) / rays - Math.PI / 2;
      const px = cx + ox * Math.cos(a);
      const py = cy + oy * Math.sin(a);
      if (i === 0) sctx.moveTo(px, py);
      else sctx.lineTo(px, py);
    }
    sctx.closePath();
    sctx.fill();
    const d = sctx.getImageData(0, 0, w, h).data;
    const out = new Uint8Array(w * h);
    for (let q = 0; q < w * h; q++) {
      out[q] = d[q * 4 + 3] > 40 ? 1 : 0;
    }
    return out;
  }

  function makeEllipseInsideFn(w, h) {
    const rx = w / 2;
    const ry = h / 2;
    const cx = w / 2;
    const cy = h / 2;
    if (rx < 1e-6 || ry < 1e-6) {
      return function () { return false; };
    }
    return function (i, j) {
      const px = i + 0.5 - cx;
      const py = j + 0.5 - cy;
      return (px * px) / (rx * rx) + (py * py) / (ry * ry) <= 1;
    };
  }

  function drawCutLassoPreview() {
    if (!canvasPreview || cutLassoPoints.length < 1) return;
    const pctx = canvasPreview.getContext('2d');
    pctx.clearRect(0, 0, W, H);
    const pts = cutLassoPoints;
    pctx.strokeStyle = 'rgba(124, 110, 246, 0.92)';
    pctx.lineWidth = 2;
    pctx.lineJoin = 'round';
    pctx.lineCap = 'round';
    pctx.setLineDash([5, 5]);
    pctx.beginPath();
    pctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      pctx.lineTo(pts[i][0], pts[i][1]);
    }
    pctx.stroke();
    pctx.setLineDash([2, 5]);
    pctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    pctx.beginPath();
    pctx.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    pctx.lineTo(pts[0][0], pts[0][1]);
    pctx.stroke();
    pctx.setLineDash([]);
  }

  /**
   * Вырезание по маске внутри прямоугольника [sx,sy]+w×h: isInside(i,j) в координатах относительно sx,sy.
   */
  function finishCutWithMask(sx0, sy0, w0, h0, isInside, lassoContourLocal) {
    let sx = Math.max(0, Math.floor(sx0));
    let sy = Math.max(0, Math.floor(sy0));
    let w = Math.max(1, Math.floor(w0));
    let h = Math.max(1, Math.floor(h0));
    if (sx + w > W) w = W - sx;
    if (sy + h > H) h = H - sy;
    if (w < 1 || h < 1) {
      clearPreview();
      clearBitmapPickContour();
      return;
    }
    const mode = getCutMode();
    const dctx = getDrawingContext();
    const idata = dctx.getImageData(sx, sy, w, h);
    const d = idata.data;
    const blobC = document.createElement('canvas');
    blobC.width = w;
    blobC.height = h;
    const blobCtx = blobC.getContext('2d');
    const blobImg = blobCtx.createImageData(w, h);
    const bd = blobImg.data;
    let hasAny = false;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const idx = (j * w + i) * 4;
        if (isInside(i, j)) {
          bd[idx] = d[idx];
          bd[idx + 1] = d[idx + 1];
          bd[idx + 2] = d[idx + 2];
          bd[idx + 3] = d[idx + 3];
          if (d[idx + 3] > 10) hasAny = true;
        } else {
          bd[idx + 3] = 0;
        }
      }
    }
    if (!hasAny && mode !== 'erase') {
      showSurpriseToast('В выбранной области нет непрозрачных пикселей.', 'shape-left');
      clearPreview();
      clearBitmapPickContour();
      return;
    }
    if (mode === 'erase') {
      pushUndoState();
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const idx = (j * w + i) * 4;
          if (isInside(i, j)) {
            d[idx] = 0;
            d[idx + 1] = 0;
            d[idx + 2] = 0;
            d[idx + 3] = 0;
          }
        }
      }
      dctx.putImageData(idata, sx, sy);
      saveLayerCanvasesToFrame();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
      clearPreview();
      clearBitmapPickContour();
      return;
    }
    if (Array.isArray(lassoContourLocal) && lassoContourLocal.length >= 3) {
      bitmapPickContourLocal = lassoContourLocal.map(function (p) {
        return [p[0], p[1]];
      });
      bitmapPickContourDimW = w;
      bitmapPickContourDimH = h;
    } else {
      clearBitmapPickContour();
    }
    blobCtx.putImageData(blobImg, 0, 0);
    blobPickCanvas = blobC;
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
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const idx = (j * w + i) * 4;
          if (isInside(i, j)) {
            d[idx + 3] = 0;
          }
        }
      }
      dctx.putImageData(idata, sx, sy);
    }
    tool = 'pick';
    showShapeFixBar();
    showShapeEditTools();
    showShapeInstructionToast();
    drawPreviewShape(shapeKind, shapeStartX, shapeStartY, shapeEndX, shapeEndY, true);
    saveLayerCanvasesToFrame();
    setToolActiveStates();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    scheduleSaveProject();
  }

  function updateCutToolGlyph() {
    if (!toolCutGlyph) return;
    toolCutGlyph.querySelectorAll('svg[data-cut-glyph]').forEach(function (svg) {
      svg.classList.toggle('hidden', svg.getAttribute('data-cut-glyph') !== cutShapeKind);
    });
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
    function drawRoundRectPath(rx, ry, rw, rh, r) {
      const rr = Math.max(0, Math.min(r, rw * 0.5, rh * 0.5));
      dctx.beginPath();
      dctx.moveTo(rx + rr, ry);
      dctx.lineTo(rx + rw - rr, ry);
      dctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rr);
      dctx.lineTo(rx + rw, ry + rh - rr);
      dctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rr, ry + rh);
      dctx.lineTo(rx + rr, ry + rh);
      dctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rr);
      dctx.lineTo(rx, ry + rr);
      dctx.quadraticCurveTo(rx, ry, rx + rr, ry);
      dctx.closePath();
    }
    function drawRoundedTrianglePath() {
      const p0 = { x: cx, y: y };
      const p1 = { x: x + w, y: y + h };
      const p2 = { x: x, y: y + h };
      const sideA = Math.hypot(p0.x - p1.x, p0.y - p1.y) || 1;
      const sideB = Math.hypot(p1.x - p2.x, p1.y - p2.y) || 1;
      const sideC = Math.hypot(p2.x - p0.x, p2.y - p0.y) || 1;
      const r = Math.max(1, Math.min(w, h) * 0.14, Math.min(sideA, sideB, sideC) * 0.18);
      const points = [p0, p1, p2];
      dctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const prev = points[(i + points.length - 1) % points.length];
        const cur = points[i];
        const next = points[(i + 1) % points.length];
        const inLen = Math.hypot(cur.x - prev.x, cur.y - prev.y) || 1;
        const outLen = Math.hypot(next.x - cur.x, next.y - cur.y) || 1;
        const rr = Math.min(r, inLen * 0.45, outLen * 0.45);
        const pIn = { x: cur.x + ((prev.x - cur.x) / inLen) * rr, y: cur.y + ((prev.y - cur.y) / inLen) * rr };
        const pOut = { x: cur.x + ((next.x - cur.x) / outLen) * rr, y: cur.y + ((next.y - cur.y) / outLen) * rr };
        if (i === 0) dctx.moveTo(pIn.x, pIn.y);
        else dctx.lineTo(pIn.x, pIn.y);
        dctx.quadraticCurveTo(cur.x, cur.y, pOut.x, pOut.y);
      }
      dctx.closePath();
    }
    if (kind === 'rect') {
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fillRect(x, y, w, h);
      }
      dctx.strokeRect(x, y, w, h);
      return;
    }
    if (kind === 'rectRounded') {
      drawRoundRectPath(x, y, w, h, Math.min(w, h) * 0.2);
      if (!strokeOnly) {
        applyLinearGradientFill();
        dctx.fill();
      }
      dctx.stroke();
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
    if (kind === 'triangleRounded') {
      drawRoundedTrianglePath();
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
    clearBitmapPickContour();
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
        const useLassoContour = bitmapPickContourLocal && bitmapPickContourLocal.length >= 3 && blobPickCanvas &&
          bitmapPickContourDimW === blobPickCanvas.width && bitmapPickContourDimH === blobPickCanvas.height;
        if (useLassoContour) {
          const ow = bitmapPickContourDimW;
          const oh = bitmapPickContourDimH;
          const scX = w / ow;
          const scY = h / oh;
          const cl = bitmapPickContourLocal;
          pctx.beginPath();
          pctx.moveTo(x + cl[0][0] * scX, y + cl[0][1] * scY);
          for (let ci = 1; ci < cl.length; ci++) {
            pctx.lineTo(x + cl[ci][0] * scX, y + cl[ci][1] * scY);
          }
          pctx.closePath();
          pctx.lineJoin = 'round';
          pctx.lineCap = 'round';
          /* Внешняя «подсветка» + пунктир по контуру лассо (не по прямоугольнику bbox) */
          pctx.setLineDash([]);
          pctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
          pctx.lineWidth = 4;
          pctx.stroke();
          pctx.strokeStyle = 'rgba(124, 110, 246, 0.95)';
          pctx.lineWidth = 2;
          pctx.setLineDash([4, 4]);
          pctx.stroke();
          pctx.setLineDash([]);
        } else {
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
        }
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
    clearBitmapPickContour();
    clearPreview();
    saveLayerCanvasesToFrame();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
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
    updateTimelineThumbForFrame(currentFrameIndex);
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
    return { name: name || 'Слой', visible: true, imageData: null, canvasTexts: [] };
  }

  function normalizeTextPathMode(v) {
    const m = String(v || '');
    if (m === 'arcUp' || m === 'arcDown' || m === 'wave' || m === 'waveUpright' || m === 'rotated' || m === 'verticalUpright' || m === 'verticalRotated') return m;
    return 'straight';
  }

  function clampPathArcDeg(n) {
    const x = Number(n);
    if (!Number.isFinite(x)) return 90;
    return Math.max(30, Math.min(180, Math.round(x)));
  }

  function clampPathRotateDeg(n) {
    const x = Number(n);
    if (!Number.isFinite(x)) return 0;
    return Math.max(-90, Math.min(90, Math.round(x)));
  }

  function normalizeLoadedCanvasTextEntry(e) {
    if (!e || typeof e !== 'object') return null;
    const raw = String(e.raw != null ? e.raw : '');
    if (!String(raw).trim()) return null;
    const alignIn = e.align;
    const align = alignIn === 'center' || alignIn === 'right' ? alignIn : 'left';
    return {
      anchorX: Number(e.anchorX) || 0,
      anchorY: Number(e.anchorY) || 0,
      raw: raw,
      fontFamily: typeof e.fontFamily === 'string' ? e.fontFamily : 'sans-serif',
      size: Math.max(8, Math.min(200, Number(e.size) || 28)),
      bold: !!e.bold,
      italic: !!e.italic,
      align: align,
      outline: !!e.outline,
      outlineColor: typeof e.outlineColor === 'string' ? e.outlineColor : '#1e1b4b',
      fillColor: typeof e.fillColor === 'string' ? e.fillColor : '#000000',
      opacity: clamp01(e.opacity, 1),
      letterSpacing: Math.max(-12, Math.min(40, Number(e.letterSpacing) || 0)),
      textPath: normalizeTextPathMode(e.textPath),
      pathArcDeg: clampPathArcDeg(e.pathArcDeg),
      pathRotateDeg: clampPathRotateDeg(e.pathRotateDeg)
    };
  }

  function cloneCanvasTextsArray(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(normalizeLoadedCanvasTextEntry).filter(Boolean);
  }

  function createFrame(layers) {
    return { layers: layers || [createLayer('Слой 1')], background: null, objectInstances: [], keyLabel: '' };
  }

  function cloneImageData(src) {
    if (!src) return null;
    const dst = ctx.createImageData(src.width, src.height);
    dst.data.set(src.data);
    return dst;
  }

  function clamp01(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(1, n));
  }

  function clampBgSaturation(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(2, n));
  }

  function clampBgScale(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0.5, Math.min(2, n));
  }

  function clampBgOffsetFrac(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(-0.5, Math.min(0.5, n));
  }

  function normalizeFrameBackground(frame) {
    if (!frame || !frame.background || !frame.background.imageData) return null;
    frame.background.opacity = clamp01(frame.background.opacity, 1);
    frame.background.saturation = clampBgSaturation(frame.background.saturation, 1);
    frame.background.scale = clampBgScale(frame.background.scale, 1);
    frame.background.offsetX = clampBgOffsetFrac(frame.background.offsetX, 0);
    frame.background.offsetY = clampBgOffsetFrac(frame.background.offsetY, 0);
    return frame.background;
  }

  function cloneBackground(bg) {
    if (!bg || !bg.imageData) return null;
    return {
      imageData: cloneImageData(bg.imageData),
      opacity: clamp01(bg.opacity, 1),
      saturation: clampBgSaturation(bg.saturation, 1),
      scale: clampBgScale(bg.scale, 1),
      offsetX: clampBgOffsetFrac(bg.offsetX, 0),
      offsetY: clampBgOffsetFrac(bg.offsetY, 0)
    };
  }

  function ensureBackgroundCache(bg) {
    if (!bg || !bg.imageData) return null;
    if (!bg._cacheCanvas || bg._cacheSrc !== bg.imageData) {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const cctx = c.getContext('2d');
      cctx.putImageData(bg.imageData, 0, 0);
      bg._cacheCanvas = c;
      bg._cacheSrc = bg.imageData;
    }
    return bg._cacheCanvas;
  }

  function drawFrameBackgroundToCtx(frame, targetCtx) {
    const bg = normalizeFrameBackground(frame);
    if (!bg) return false;
    const sourceCanvas = ensureBackgroundCache(bg);
    if (!sourceCanvas) return false;
    targetCtx.save();
    targetCtx.globalAlpha = clamp01(bg.opacity, 1);
    targetCtx.filter = 'saturate(' + Math.round(clampBgSaturation(bg.saturation, 1) * 100) + '%)';
    const scale = clampBgScale(bg.scale, 1);
    const ox = clampBgOffsetFrac(bg.offsetX, 0) * W;
    const oy = clampBgOffsetFrac(bg.offsetY, 0) * H;
    if (Math.abs(scale - 1) < 0.001) {
      targetCtx.drawImage(sourceCanvas, ox, oy);
    } else {
      const dw = W * scale;
      const dh = H * scale;
      const dx = (W - dw) / 2 + ox;
      const dy = (H - dh) / 2 + oy;
      targetCtx.drawImage(sourceCanvas, dx, dy, dw, dh);
    }
    targetCtx.restore();
    return true;
  }

  function normalizeObjectInstance(inst) {
    if (!inst || typeof inst !== 'object') return null;
    const out = {
      id: typeof inst.id === 'string' ? inst.id : 'inst-' + Math.random().toString(36).slice(2),
      sourceKind: inst.sourceKind === 'template' ? 'template' : 'custom',
      sourceId: typeof inst.sourceId === 'string' ? inst.sourceId : '',
      name: typeof inst.name === 'string' ? inst.name : 'Объект',
      x: Number.isFinite(Number(inst.x)) ? Number(inst.x) : W * 0.5,
      y: Number.isFinite(Number(inst.y)) ? Number(inst.y) : H * 0.5,
      scale: Number.isFinite(Number(inst.scale)) ? Math.max(0.1, Math.min(4, Number(inst.scale))) : 1,
      rotation: Number.isFinite(Number(inst.rotation)) ? Number(inst.rotation) : 0,
      opacity: Number.isFinite(Number(inst.opacity)) ? clamp01(inst.opacity, 1) : 1,
      keyframes: []
    };
    if (Array.isArray(inst.keyframes)) {
      out.keyframes = inst.keyframes.map(function (k) {
        return {
          frame: Math.max(0, parseInt(k.frame, 10) || 0),
          x: Number.isFinite(Number(k.x)) ? Number(k.x) : out.x,
          y: Number.isFinite(Number(k.y)) ? Number(k.y) : out.y,
          scale: Number.isFinite(Number(k.scale)) ? Math.max(0.1, Math.min(4, Number(k.scale))) : out.scale,
          rotation: Number.isFinite(Number(k.rotation)) ? Number(k.rotation) : out.rotation,
          opacity: Number.isFinite(Number(k.opacity)) ? clamp01(k.opacity, out.opacity) : out.opacity
        };
      }).sort(function (a, b) { return a.frame - b.frame; });
    }
    return out;
  }

  function getCurrentFrameObjectInstances() {
    const fr = frames[currentFrameIndex];
    if (!fr) return [];
    if (!Array.isArray(fr.objectInstances)) fr.objectInstances = [];
    return fr.objectInstances;
  }

  function rasterizeImageToFrameBackground(imageEl) {
    const temp = document.createElement('canvas');
    temp.width = W;
    temp.height = H;
    const tctx = temp.getContext('2d');
    const srcW = Math.max(1, imageEl.naturalWidth || imageEl.width || W);
    const srcH = Math.max(1, imageEl.naturalHeight || imageEl.height || H);
    const scale = Math.max(W / srcW, H / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const dx = (W - drawW) / 2;
    const dy = (H - drawH) / 2;
    tctx.clearRect(0, 0, W, H);
    tctx.drawImage(imageEl, dx, dy, drawW, drawH);
    return {
      imageData: tctx.getImageData(0, 0, W, H),
      opacity: 1,
      saturation: 1,
      scale: 1,
      offsetX: 0,
      offsetY: 0
    };
  }

  function focusBackgroundControls() {
    if (!bgControlsWrap) return;
    try {
      bgControlsWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {}
    bgControlsWrap.classList.add('attention');
    window.setTimeout(function () {
      if (bgControlsWrap) bgControlsWrap.classList.remove('attention');
    }, 1400);
  }

  function alignBackgroundBlockToTop() {
    if (!backgroundDetails || !panelRightEl) return;
    const targetTop = backgroundDetails.offsetTop - 8;
    try {
      panelRightEl.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    } catch (e) {
      panelRightEl.scrollTop = Math.max(0, targetTop);
    }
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
      v: 2,
      savedAt: Date.now(),
      frames: frames.map(function (fr) {
        return {
          layers: fr.layers.map(function (ly) {
            return {
              name: ly.name,
              visible: ly.visible,
              imageData: imageDataToStorable(ly.imageData),
              canvasTexts: Array.isArray(ly.canvasTexts)
                ? ly.canvasTexts.map(function (t) {
                    const n = normalizeLoadedCanvasTextEntry(t);
                    return n;
                  }).filter(Boolean)
                : []
            };
          }),
          background: fr.background && fr.background.imageData ? {
            imageData: imageDataToStorable(fr.background.imageData),
            opacity: clamp01(fr.background.opacity, 1),
            saturation: clampBgSaturation(fr.background.saturation, 1),
            scale: clampBgScale(fr.background.scale, 1),
            offsetX: clampBgOffsetFrac(fr.background.offsetX, 0),
            offsetY: clampBgOffsetFrac(fr.background.offsetY, 0)
          } : null,
          keyLabel: typeof fr.keyLabel === 'string' ? fr.keyLabel.slice(0, 22) : '',
          objectInstances: Array.isArray(fr.objectInstances) ? fr.objectInstances.map(function (inst) {
            const n = normalizeObjectInstance(inst);
            return n ? {
              id: n.id,
              sourceKind: n.sourceKind,
              sourceId: n.sourceId,
              name: n.name,
              x: n.x,
              y: n.y,
              scale: n.scale,
              rotation: n.rotation,
              keyframes: n.keyframes
            } : null;
          }).filter(Boolean) : []
        };
      }),
      currentFrameIndex: currentFrameIndex,
      currentLayerIndex: currentLayerIndex,
      fps: fpsInput ? parseInt(fpsInput.value, 10) || 12 : 12,
      audioTracks: audioTracks,
      objectLibrary: customObjectLibrary.map(function (it) {
        return { id: it.id, name: it.name, dataUrl: it.dataUrl };
      })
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
            autosaveSnapshotCount = Math.min(AUTOSAVE_PREV_KEYS.length + 1, Math.max(1, autosaveSnapshotCount + 1));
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
      const bgStored = fr.background && fr.background.imageData ? fr.background : null;
      return {
        layers: fr.layers.map(function (ly) {
          return {
            name: ly.name || 'Слой',
            visible: ly.visible !== false,
            imageData: storableToImageData(ly.imageData || null),
            canvasTexts: cloneCanvasTextsArray(ly.canvasTexts)
          };
        }),
        background: bgStored ? {
          imageData: storableToImageData(bgStored.imageData || null),
          opacity: clamp01(bgStored.opacity, 1),
          saturation: clampBgSaturation(bgStored.saturation, 1),
          scale: clampBgScale(bgStored.scale, 1),
          offsetX: clampBgOffsetFrac(bgStored.offsetX, 0),
          offsetY: clampBgOffsetFrac(bgStored.offsetY, 0)
        } : null,
        keyLabel: typeof fr.keyLabel === 'string' ? fr.keyLabel.slice(0, 22) : '',
        objectInstances: Array.isArray(fr.objectInstances) ? fr.objectInstances.map(normalizeObjectInstance).filter(Boolean) : []
      };
    });
    frameUndoHistory = {};
    frameRedoHistory = {};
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
          addFromFrame1Based:
            typeof tr.addFromFrame1Based === 'number' && tr.addFromFrame1Based >= 1
              ? Math.round(tr.addFromFrame1Based)
              : undefined,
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
    if (payload.objectLibrary && Array.isArray(payload.objectLibrary)) {
      customObjectLibrary = payload.objectLibrary.filter(function (it) {
        return it && typeof it.id === 'string' && typeof it.name === 'string' && typeof it.dataUrl === 'string';
      }).slice(0, 200);
      saveCustomObjectLibraryLocal();
    } else {
      customObjectLibrary = loadCustomObjectLibraryLocal();
    }
    renderObjectLibrarySelect();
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
    updateBackgroundControlsForCurrentFrame();
    renderObjectInstanceSelect();
    return true;
  }

  function addObjectInstanceToCurrentFrame(entry) {
    const frame = frames[currentFrameIndex];
    if (!frame) return false;
    if (!Array.isArray(frame.objectInstances)) frame.objectInstances = [];
    const inst = normalizeObjectInstance({
      id: 'inst-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      sourceKind: entry && entry.id && String(entry.id).indexOf('tpl-') === 0 ? 'template' : 'custom',
      sourceId: entry ? entry.id : '',
      name: entry && entry.name ? entry.name : 'Объект',
      x: W * 0.5,
      y: H * 0.5,
      scale: 1,
      rotation: 0,
      opacity: 1,
      keyframes: []
    });
    frame.objectInstances.push(inst);
    selectedObjectInstanceId = inst.id;
    tool = 'pick';
    setToolActiveStates();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    renderObjectInstanceSelect();
    scheduleSaveProject();
    if (exportStatus) {
      const total = getCurrentFrameObjectInstances().length;
      if (exportStatusMsg) exportStatusMsg.textContent = 'Объект добавлен: ' + (inst.name || 'без имени') + ' (в кадре: ' + total + ')';
      else exportStatus.textContent = 'Объект добавлен: ' + (inst.name || 'без имени') + ' (в кадре: ' + total + ')';
      exportStatus.className = 'export-status success';
      exportStatus.classList.remove('hidden');
      scheduleExportStatusHide(2800);
    }
    if (!hasShownObjectManipHint) {
      hasShownObjectManipHint = true;
      showSurpriseToast(
        'Объект вставлен в центр. Уже включён инструмент <strong>«Рука»</strong>: перетаскивай объект мышью, а круглые ручки на рамке — <strong>масштаб</strong> и <strong>поворот</strong>.',
        'shape-left'
      );
    }
    return true;
  }

  function ensureObjectKeyAtCurrentFrame(inst) {
    if (!inst) return null;
    if (!Array.isArray(inst.keyframes)) inst.keyframes = [];
    let k = inst.keyframes.find(function (it) { return it.frame === currentFrameIndex; });
    if (!k) {
      const tr = evalObjectTransformAtFrame(inst, currentFrameIndex);
      k = { frame: currentFrameIndex, x: tr.x, y: tr.y, scale: tr.scale, rotation: tr.rotation, opacity: clamp01(tr.opacity, 1) };
      inst.keyframes.push(k);
      inst.keyframes.sort(function (a, b) { return a.frame - b.frame; });
    }
    return k;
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
    customObjectLibrary = loadCustomObjectLibraryLocal();
    const layer0 = createLayer('Слой 1');
    layer0.imageData = null;
    frames = [createFrame([layer0])];
    currentFrameIndex = 0;
    currentLayerIndex = 0;
    frameUndoHistory = {};
    frameRedoHistory = {};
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
    updateBackgroundControlsForCurrentFrame();
    renderObjectLibrarySelect();
    renderObjectInstanceSelect();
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
        const l0 = getLayerCanvasContext(c);
        if (l0) l0.imageSmoothingEnabled = false;
      } catch (e3) {}
      layerCanvases.push(c);
    }
    while (layerCanvases.length > n) layerCanvases.pop();
    for (let i = 0; i < n; i++) {
      const lctx = getLayerCanvasContext(layerCanvases[i]);
      try {
        if (lctx) lctx.imageSmoothingEnabled = false;
      } catch (e4) {}
      if (frame.layers[i].imageData) {
        if (lctx) lctx.putImageData(frame.layers[i].imageData, 0, 0);
      } else if (lctx) {
        lctx.clearRect(0, 0, W, H);
      }
    }
  }

  function saveLayerCanvasesToFrame() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    for (let i = 0; i < frame.layers.length; i++) {
      const lx = getLayerCanvasContext(layerCanvases[i]);
      if (lx) frame.layers[i].imageData = lx.getImageData(0, 0, W, H);
    }
  }

  function getObjectSourceDataUrl(inst) {
    if (!inst) return '';
    if (inst.sourceKind === 'template') {
      const t = OBJECT_TEMPLATES.find(function (it) { return it.id === inst.sourceId; });
      return t ? t.dataUrl : '';
    }
    const u = customObjectLibrary.find(function (it) { return it.id === inst.sourceId; });
    return u ? u.dataUrl : '';
  }

  function getObjectImageByDataUrl(dataUrl) {
    if (!dataUrl) return null;
    let rec = objectImageCache.get(dataUrl);
    if (!rec) {
      const img = new Image();
      rec = { img: img, ready: false };
      img.onload = function () { rec.ready = true; compositeToMain(); };
      img.src = dataUrl;
      objectImageCache.set(dataUrl, rec);
    }
    return rec.ready ? rec.img : null;
  }

  function evalObjectTransformAtFrame(inst, frameIdx) {
    const base = { x: inst.x, y: inst.y, scale: inst.scale, rotation: inst.rotation, opacity: clamp01(inst.opacity, 1) };
    const keys = Array.isArray(inst.keyframes) ? inst.keyframes : [];
    if (!keys.length) return base;
    const sorted = keys.slice().sort(function (a, b) { return a.frame - b.frame; });
    let prev = null;
    let next = null;
    for (let i = 0; i < sorted.length; i++) {
      const k = sorted[i];
      if (k.frame <= frameIdx) prev = k;
      if (k.frame >= frameIdx) { next = k; break; }
    }
    if (!prev && next) return { x: next.x, y: next.y, scale: next.scale, rotation: next.rotation, opacity: clamp01(next.opacity, base.opacity) };
    if (prev && !next) return { x: prev.x, y: prev.y, scale: prev.scale, rotation: prev.rotation, opacity: clamp01(prev.opacity, base.opacity) };
    if (!prev || !next) return base;
    if (prev.frame === next.frame) return { x: prev.x, y: prev.y, scale: prev.scale, rotation: prev.rotation, opacity: clamp01(prev.opacity, base.opacity) };
    const t = (frameIdx - prev.frame) / (next.frame - prev.frame);
    const op0 = prev.opacity != null ? prev.opacity : base.opacity;
    const op1 = next.opacity != null ? next.opacity : base.opacity;
    return {
      x: prev.x + (next.x - prev.x) * t,
      y: prev.y + (next.y - prev.y) * t,
      scale: prev.scale + (next.scale - prev.scale) * t,
      rotation: prev.rotation + (next.rotation - prev.rotation) * t,
      opacity: clamp01(op0 + (op1 - op0) * t, base.opacity)
    };
  }

  function getObjectScreenBounds(inst, frameIdx) {
    const dataUrl = getObjectSourceDataUrl(inst);
    const img = getObjectImageByDataUrl(dataUrl);
    if (!img) return null;
    const tr = evalObjectTransformAtFrame(inst, frameIdx);
    const iw = Math.max(1, img.naturalWidth || img.width || 1);
    const ih = Math.max(1, img.naturalHeight || img.height || 1);
    const hw = (iw * tr.scale) * 0.5;
    const hh = (ih * tr.scale) * 0.5;
    return { cx: tr.x, cy: tr.y, hw: hw, hh: hh, rot: tr.rotation, tr: tr };
  }

  function objectHitTestBody(inst, frameIdx, x, y) {
    const b = getObjectScreenBounds(inst, frameIdx);
    if (!b) return false;
    const a = (-b.rot * Math.PI) / 180;
    const dx = x - b.cx;
    const dy = y - b.cy;
    const lx = dx * Math.cos(a) - dy * Math.sin(a);
    const ly = dx * Math.sin(a) + dy * Math.cos(a);
    return Math.abs(lx) <= b.hw && Math.abs(ly) <= b.hh;
  }

  function objectHandlePositions(inst, frameIdx) {
    const b = getObjectScreenBounds(inst, frameIdx);
    if (!b) return null;
    const a = (b.rot * Math.PI) / 180;
    const cos = Math.cos(a), sin = Math.sin(a);
    function toWorld(lx, ly) {
      return { x: b.cx + lx * cos - ly * sin, y: b.cy + lx * sin + ly * cos };
    }
    const scale = toWorld(b.hw, b.hh);
    const rotate = toWorld(0, -b.hh - 26);
    return { scale: scale, rotate: rotate, b: b };
  }

  function objectHitTestHandle(inst, frameIdx, x, y) {
    const hp = objectHandlePositions(inst, frameIdx);
    if (!hp) return '';
    const dScale = Math.hypot(x - hp.scale.x, y - hp.scale.y);
    if (dScale <= 10) return 'scale';
    const dRotate = Math.hypot(x - hp.rotate.x, y - hp.rotate.y);
    if (dRotate <= 10) return 'rotate';
    return '';
  }

  function drawSelectedObjectOverlay(pctx) {
    const inst = getSelectedObjectInstance();
    if (!inst) return;
    const hp = objectHandlePositions(inst, currentFrameIndex);
    if (!hp) return;
    const b = hp.b;
    pctx.save();
    pctx.translate(b.cx, b.cy);
    pctx.rotate((b.rot * Math.PI) / 180);
    pctx.strokeStyle = 'rgba(93, 227, 255, 0.95)';
    pctx.lineWidth = 1.5;
    pctx.setLineDash([6, 4]);
    pctx.strokeRect(-b.hw, -b.hh, b.hw * 2, b.hh * 2);
    pctx.setLineDash([]);
    pctx.restore();
    pctx.beginPath();
    pctx.arc(hp.scale.x, hp.scale.y, 6.5, 0, Math.PI * 2);
    pctx.fillStyle = 'rgba(125, 211, 252, 0.95)';
    pctx.fill();
    pctx.beginPath();
    pctx.arc(hp.rotate.x, hp.rotate.y, 6.5, 0, Math.PI * 2);
    pctx.fillStyle = 'rgba(244, 114, 182, 0.95)';
    pctx.fill();
  }

  function drawFrameObjectsToCtx(frame, targetCtx, frameIdx) {
    if (!frame || !Array.isArray(frame.objectInstances)) return;
    frame.objectInstances.forEach(function (inst) {
      const dataUrl = getObjectSourceDataUrl(inst);
      const img = getObjectImageByDataUrl(dataUrl);
      if (!img) return;
      const tr = evalObjectTransformAtFrame(inst, frameIdx);
      const iw = Math.max(1, img.naturalWidth || img.width || 1);
      const ih = Math.max(1, img.naturalHeight || img.height || 1);
      const dw = iw * tr.scale;
      const dh = ih * tr.scale;
      targetCtx.save();
      targetCtx.globalAlpha = clamp01(tr.opacity, 1);
      targetCtx.translate(tr.x, tr.y);
      targetCtx.rotate((tr.rotation * Math.PI) / 180);
      targetCtx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      targetCtx.restore();
    });
  }

  /**
   * Пока перетаскиваем надпись — пиксели слоя не трогаем; картинка собирается в scratch из снимка + стирание в стартовой точке + текст в новой.
   * Так на растре слоя невозможно накопить «шлейф».
   */
  function compositeDrawLayerCanvasToMain(i) {
    const frame = frames[currentFrameIndex];
    if (!frame || !layerCanvases[i]) return;
    const st = canvasTextDragState;
    if (
      st &&
      st.dragging &&
      tool === 'text' &&
      st.frameIdx === currentFrameIndex &&
      st.layerIdx === i &&
      st.layerBackupCanvas
    ) {
      const list = frame.layers[i].canvasTexts;
      const ent = list && st.textIdx < list.length ? list[st.textIdx] : null;
      if (!ent || !String(ent.raw || '').trim()) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = 'none';
        ctx.drawImage(layerCanvases[i], 0, 0);
        ctx.restore();
        return;
      }
      const scCanvas = ensureTextMoveDragScratch();
      const sctx = scCanvas.getContext('2d');
      paintCanvasTextMoveDragIntoCtx(sctx, st.layerBackupCanvas, ent, st.anchor0X, st.anchor0Y);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.filter = 'none';
      ctx.drawImage(scCanvas, 0, 0);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = 'none';
    ctx.drawImage(layerCanvases[i], 0, 0);
    ctx.restore();
  }

  function compositeToMain() {
    ctx.fillStyle = getCanvasBackgroundColor();
    ctx.fillRect(0, 0, W, H);
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    drawFrameBackgroundToCtx(frame, ctx);
    for (let i = 0; i < frame.layers.length; i++) {
      if (!frame.layers[i].visible) continue;
      const isCur = i === currentLayerIndex;
      if (textEditingActive && isCur) {
        if (textEditingReplaceIndex !== null) {
          const layer = frame.layers[i];
          const oldEnt = layer.canvasTexts && layer.canvasTexts[textEditingReplaceIndex];
          if (oldEnt) {
            const scCanvas = ensureTextEditLayerScratch();
            const sc = scCanvas.getContext('2d');
            sc.clearRect(0, 0, W, H);
            sc.drawImage(layerCanvases[i], 0, 0);
            const bOld = measureCanvasTextBounds(oldEnt);
            eraseCanvasTextRegionOnLayer(sc, bOld);
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.filter = 'none';
            ctx.drawImage(scCanvas, 0, 0);
            ctx.restore();
          } else {
            compositeDrawLayerCanvasToMain(i);
          }
        } else {
          compositeDrawLayerCanvasToMain(i);
        }
        const liveRaw = textEditTextarea ? textEditTextarea.value : '';
        if (String(liveRaw).trim()) {
          drawCanvasTextBlockOnCtx(ctx, liveRaw, textEditAnchorX, textEditAnchorY);
        }
      } else {
        compositeDrawLayerCanvasToMain(i);
      }
    }
    drawFrameObjectsToCtx(frame, ctx, currentFrameIndex);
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
    if (tool === 'pick') {
      drawSelectedObjectOverlay(pctx);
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

  function openPickScanConfirmModal() {
    if (!pickScanConfirmModal) {
      runPickScanAllRegions();
      return;
    }
    pickScanConfirmModal.classList.remove('hidden');
    pickScanConfirmModal.setAttribute('aria-hidden', 'false');
  }

  function closePickScanConfirmModal() {
    if (!pickScanConfirmModal) return;
    pickScanConfirmModal.classList.add('hidden');
    pickScanConfirmModal.setAttribute('aria-hidden', 'true');
  }

  function runPickScanAllRegions() {
    if (tool !== 'pick' || shapePendingMove) {
      if (shapePendingMove) showSurpriseToast('Сначала нажми <strong>«Зафиксировать»</strong> или <strong>«Отмена»</strong> для текущего выделения.', 'shape-left');
      return;
    }
    if (btnPickScanAll) btnPickScanAll.disabled = true;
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
    return getLayerCanvasContext(layerCanvases[currentLayerIndex]);
  }

  function cloneCanvas(canvasEl) {
    const c2 = document.createElement('canvas');
    c2.width = canvasEl.width;
    c2.height = canvasEl.height;
    const cx = getLayerCanvasContext(c2);
    if (!cx) return c2;
    try {
      cx.imageSmoothingEnabled = false;
    } catch (eCl) {}
    cx.drawImage(canvasEl, 0, 0);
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
    clearBitmapPickContour();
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

  /** Стабильный строковый ключ кадра для объекта истории (избегаем расхождений число/строка). */
  function frameUndoKey(fi) {
    const n = Number(fi);
    if (!Number.isFinite(n) || n < 0) return '0';
    return String(Math.floor(n));
  }

  function getFrameUndoList() {
    const key = frameUndoKey(currentFrameIndex);
    if (!frameUndoHistory[key]) frameUndoHistory[key] = [];
    return frameUndoHistory[key];
  }

  function trimFrameUndoList(list) {
    while (list.length > UNDO_MAX) list.shift();
  }

  function getFrameRedoList() {
    const key = frameUndoKey(currentFrameIndex);
    if (!frameRedoHistory[key]) frameRedoHistory[key] = [];
    return frameRedoHistory[key];
  }

  function trimFrameRedoList(list) {
    while (list.length > UNDO_MAX) list.shift();
  }

  function clearFrameRedoForCurrent() {
    frameRedoHistory[frameUndoKey(currentFrameIndex)] = [];
  }

  function captureLayerHistoryEntry(li) {
    const frame = frames[currentFrameIndex];
    if (!frame || li < 0 || li >= frame.layers.length) return null;
    saveLayerCanvasesToFrame();
    const lc = layerCanvases[li];
    if (!lc) return null;
    const lw = lc.width;
    const lh = lc.height;
    const lcap = getLayerCanvasContext(lc);
    if (!lcap) return null;
    const idata = lcap.getImageData(0, 0, lw, lh);
    const clone = ctx.createImageData(lw, lh);
    clone.data.set(idata.data);
    let textsSnap;
    try {
      textsSnap = cloneCanvasTextsArray(frame.layers[li].canvasTexts || []);
    } catch (eCap) {
      textsSnap = [];
    }
    return { kind: 'layer', layerIndex: li, snap: { uImage: clone, uTexts: textsSnap } };
  }

  /** Снимок текущего состояния в формате стека, симметричный только что извлечённой записи (для пары undo↔redo). */
  function captureMirrorHistoryEntry(entry) {
    if (!entry) return null;
    if (entry.kind === 'frame') {
      const snap = captureFullFrameUndoSnapshot();
      return snap ? { kind: 'frame', snap: snap } : null;
    }
    if (entry.kind === 'layer') {
      return captureLayerHistoryEntry(entry.layerIndex);
    }
    if (entry.kind === 'frameBackground') {
      const fi = entry.frameIndex;
      if (fi < 0 || fi >= frames.length) return null;
      const fr = frames[fi];
      return {
        kind: 'frameBackground',
        frameIndex: fi,
        bg: fr.background ? cloneBackground(fr.background) : null
      };
    }
    if (entry.kind === 'frameBackgroundsAll') {
      const snaps = frames.map(function (fr, i) {
        return {
          frameIndex: i,
          bg: fr.background ? cloneBackground(fr.background) : null
        };
      });
      return { kind: 'frameBackgroundsAll', snapshots: snaps };
    }
    return null;
  }

  function applyHistoryEntry(entry) {
    const frame = frames[currentFrameIndex];
    if (!frame || !entry) return false;
    if (entry.kind === 'frame') {
      restoreFullFrameUndoSnapshot(entry.snap);
      return true;
    }
    if (entry.kind === 'layer') {
      const li = entry.layerIndex;
      if (li < 0 || li >= frame.layers.length) return false;
      const prev = entry.snap;
      let idata;
      if (prev && prev.uImage && prev.uImage.data) {
        idata = prev.uImage;
        frame.layers[li].canvasTexts = cloneCanvasTextsArray(prev.uTexts);
      } else if (prev && prev.data && prev.width != null) {
        idata = prev;
      } else {
        return false;
      }
      if (!layerCanvases[li]) return false;
      const lrest = getLayerCanvasContext(layerCanvases[li]);
      if (lrest) lrest.putImageData(idata, 0, 0);
      frame.layers[li].imageData = idata;
      return true;
    }
    if (entry.kind === 'frameBackground') {
      const fi = entry.frameIndex;
      if (fi < 0 || fi >= frames.length) return false;
      frames[fi].background = entry.bg ? cloneBackground(entry.bg) : null;
      return true;
    }
    if (entry.kind === 'frameBackgroundsAll' && Array.isArray(entry.snapshots)) {
      entry.snapshots.forEach(function (s) {
        if (!s || s.frameIndex < 0 || s.frameIndex >= frames.length) return;
        frames[s.frameIndex].background = s.bg ? cloneBackground(s.bg) : null;
      });
      return true;
    }
    return false;
  }

  function finalizeUndoRedoAfterApply(entry) {
    compositeToMain();
    refreshTimelineThumbsForUndoEntry(entry);
    renderLayersList();
    if (entry && (entry.kind === 'frameBackground' || entry.kind === 'frameBackgroundsAll')) {
      updateBackgroundControlsForCurrentFrame();
    }
    updateUndoButtonState();
    scheduleSaveProject();
  }

  function cloneObjectInstancesForUndo(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (inst) {
      const n = normalizeObjectInstance(inst);
      if (!n) return null;
      return {
        id: n.id,
        sourceKind: n.sourceKind,
        sourceId: n.sourceId,
        name: n.name,
        x: n.x,
        y: n.y,
        scale: n.scale,
        rotation: n.rotation,
        opacity: n.opacity,
        keyframes: (n.keyframes || []).map(function (k) {
          return {
            frame: k.frame,
            x: k.x,
            y: k.y,
            scale: k.scale,
            rotation: k.rotation,
            opacity: k.opacity
          };
        })
      };
    }).filter(Boolean);
  }

  function captureFullFrameUndoSnapshot() {
    const frame = frames[currentFrameIndex];
    if (!frame) return null;
    saveLayerCanvasesToFrame();
    const layerSnaps = [];
    for (let i = 0; i < frame.layers.length; i++) {
      const L = frame.layers[i];
      layerSnaps.push({
        name: typeof L.name === 'string' ? L.name : 'Слой',
        visible: L.visible !== false,
        imageData: cloneImageData(L.imageData),
        canvasTexts: cloneCanvasTextsArray(L.canvasTexts || [])
      });
    }
    let objectsSnap;
    try {
      objectsSnap = cloneObjectInstancesForUndo(frame.objectInstances || []);
    } catch (eObj) {
      objectsSnap = [];
    }
    return {
      layerSnaps: layerSnaps,
      objectInstances: objectsSnap,
      selectedObjectInstanceId: selectedObjectInstanceId || null
    };
  }

  function restoreFullFrameUndoSnapshot(snap) {
    if (!snap || !Array.isArray(snap.layerSnaps)) return;
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    const snaps = snap.layerSnaps;
    while (frame.layers.length < snaps.length) {
      const idx = frame.layers.length;
      const s = snaps[idx];
      frame.layers.push(createLayer(s && typeof s.name === 'string' ? s.name : 'Слой ' + (idx + 1)));
    }
    while (frame.layers.length > snaps.length) {
      frame.layers.pop();
    }
    for (let i = 0; i < snaps.length; i++) {
      const s = snaps[i];
      frame.layers[i].name = typeof s.name === 'string' ? s.name : frame.layers[i].name;
      frame.layers[i].visible = s.visible !== false;
      frame.layers[i].imageData = cloneImageData(s.imageData);
      frame.layers[i].canvasTexts = cloneCanvasTextsArray(s.canvasTexts || []);
    }
    frame.objectInstances = (snap.objectInstances || []).map(normalizeObjectInstance).filter(Boolean);
    const list = frame.objectInstances;
    const want = snap.selectedObjectInstanceId;
    if (want && list.some(function (it) { return it.id === want; })) {
      selectedObjectInstanceId = want;
    } else {
      selectedObjectInstanceId = list.length ? list[0].id : null;
    }
    ensureLayerCanvases();
    renderObjectInstanceSelect();
  }

  function pushUndoState() {
    try {
      const frame = frames[currentFrameIndex];
      if (!frame || currentLayerIndex >= frame.layers.length) return;
      if (!layerCanvases[currentLayerIndex]) return;
      clearFrameRedoForCurrent();
      const lpu = getLayerCanvasContext(layerCanvases[currentLayerIndex]);
      if (!lpu) return;
      const idata = lpu.getImageData(0, 0, W, H);
      const clone = ctx.createImageData(W, H);
      clone.data.set(idata.data);
      const list = getFrameUndoList();
      list.push({ kind: 'layer', layerIndex: currentLayerIndex, snap: clone });
      trimFrameUndoList(list);
    } finally {
      updateUndoButtonState();
    }
  }

  /** Как pushUndoState, плюс снимок canvasTexts — чтобы отмена вернула и пиксели, и якоря надписей. */
  function pushUndoStateWithCanvasTexts() {
    try {
      const frame = frames[currentFrameIndex];
      if (!frame || currentLayerIndex >= frame.layers.length) return;
      const lc = layerCanvases[currentLayerIndex];
      if (!lc) return;
      clearFrameRedoForCurrent();
      const lw = lc.width;
      const lh = lc.height;
      const lpt = getLayerCanvasContext(lc);
      if (!lpt) return;
      const idata = lpt.getImageData(0, 0, lw, lh);
      const clone = ctx.createImageData(lw, lh);
      clone.data.set(idata.data);
      let textsSnap;
      try {
        textsSnap = cloneCanvasTextsArray(frame.layers[currentLayerIndex].canvasTexts || []);
      } catch (eTxtSnap) {
        textsSnap = [];
      }
      const list = getFrameUndoList();
      list.push({ kind: 'layer', layerIndex: currentLayerIndex, snap: { uImage: clone, uTexts: textsSnap } });
      trimFrameUndoList(list);
    } finally {
      updateUndoButtonState();
    }
  }

  /**
   * Синхронизировать модель кадра с холстами, затем снять снимок слоя с живого canvas (пиксели + надписи).
   */
  function pushUndoStateFromFrame() {
    saveLayerCanvasesToFrame();
    pushUndoStateWithCanvasTexts();
  }

  function pushUndoFrameBackgroundChange(fi) {
    try {
      const fr = frames[fi];
      if (!fr) return;
      clearFrameRedoForCurrent();
      const list = getFrameUndoList();
      list.push({
        kind: 'frameBackground',
        frameIndex: fi,
        bg: fr.background ? cloneBackground(fr.background) : null
      });
      trimFrameUndoList(list);
    } finally {
      updateUndoButtonState();
    }
  }

  function pushUndoAllFramesBackgroundsClear() {
    try {
      clearFrameRedoForCurrent();
      const snaps = frames.map(function (fr, i) {
        return {
          frameIndex: i,
          bg: fr.background ? cloneBackground(fr.background) : null
        };
      });
      const list = getFrameUndoList();
      list.push({ kind: 'frameBackgroundsAll', snapshots: snaps });
      trimFrameUndoList(list);
    } finally {
      updateUndoButtonState();
    }
  }

  function undo() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    const key = frameUndoKey(currentFrameIndex);
    const list = frameUndoHistory[key];
    if (!list || list.length === 0) return;
    const entry = list.pop();
    const mirror = captureMirrorHistoryEntry(entry);
    if (!applyHistoryEntry(entry)) {
      list.push(entry);
      updateUndoButtonState();
      return;
    }
    if (mirror) {
      const rlist = getFrameRedoList();
      rlist.push(mirror);
      trimFrameRedoList(rlist);
    }
    finalizeUndoRedoAfterApply(entry);
  }

  function redo() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    const key = frameUndoKey(currentFrameIndex);
    const rlist = frameRedoHistory[key];
    if (!rlist || rlist.length === 0) return;
    const entry = rlist.pop();
    const mirror = captureMirrorHistoryEntry(entry);
    if (!applyHistoryEntry(entry)) {
      rlist.push(entry);
      updateUndoButtonState();
      return;
    }
    if (mirror) {
      const ulist = getFrameUndoList();
      ulist.push(mirror);
      trimFrameUndoList(ulist);
    }
    finalizeUndoRedoAfterApply(entry);
  }

  function updateUndoButtonState() {
    const key = frameUndoKey(currentFrameIndex);
    const uList = frameUndoHistory[key];
    const rList = frameRedoHistory[key];
    const undoEl = document.getElementById('btn-undo');
    const redoEl = document.getElementById('btn-redo');
    if (undoEl) undoEl.disabled = !uList || uList.length === 0;
    if (redoEl) redoEl.disabled = !rList || rList.length === 0;
  }

  function getTextAlignFromToolbar() {
    const el = document.querySelector('.text-align-btn.active');
    return (el && el.getAttribute('data-text-align')) || 'left';
  }

  function textCtxSupportsLetterSpacing(ctx) {
    if (textCanvasLetterSpacingOk !== null) return textCanvasLetterSpacingOk;
    try {
      ctx.save();
      ctx.letterSpacing = '4px';
      const s = ctx.letterSpacing;
      textCanvasLetterSpacingOk = s === '4px' || s === '4' || (typeof s === 'string' && s.indexOf('4') !== -1);
      ctx.restore();
    } catch (e0) {
      textCanvasLetterSpacingOk = false;
    }
    return textCanvasLetterSpacingOk;
  }

  function measureTextLineWidthManual(ctx, line, lsPx) {
    if (!line.length) return ctx.measureText(' ').width;
    let w = 0;
    for (let j = 0; j < line.length; j++) {
      w += ctx.measureText(line.charAt(j)).width;
      if (j < line.length - 1) w += lsPx;
    }
    return w;
  }

  function drawTextLineManual(ctx, line, x, y, lsPx, outlineOn) {
    let cx = x;
    for (let j = 0; j < line.length; j++) {
      const ch = line.charAt(j);
      if (outlineOn) ctx.strokeText(ch, cx, y);
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width;
      if (j < line.length - 1) cx += lsPx;
    }
  }

  function getTextMeasureContext() {
    if (!textMeasureScratch) {
      textMeasureScratch = document.createElement('canvas');
      textMeasureScratch.width = 8;
      textMeasureScratch.height = 8;
    }
    const tctx = textMeasureScratch.getContext('2d');
    try {
      tctx.imageSmoothingEnabled = false;
    } catch (eM) {}
    return tctx;
  }

  function applyEntFontToMeasureCtx(tctx, ent) {
    const fam = ent.fontFamily || 'sans-serif';
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const bold = !!ent.bold;
    const italic = !!ent.italic;
    tctx.font = (italic ? 'italic ' : '') + (bold ? 'bold ' : '') + size + 'px ' + fam;
    tctx.textBaseline = 'top';
    tctx.textAlign = 'left';
  }

  function measureStraightCanvasTextBoundsCore(ent, tctx) {
    if (!ent || !String(ent.raw || '').trim()) return null;
    const lines = String(ent.raw).replace(/\r\n/g, '\n').split('\n');
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    const lh = size * 1.22;
    applyEntFontToMeasureCtx(tctx, ent);
    const useNativeLs = textCtxSupportsLetterSpacing(tctx);
    let minX = Infinity;
    let maxX = -Infinity;
    const top = ent.anchorY;
    let bottom = ent.anchorY;
    lines.forEach(function (ln, i) {
      const line = ln.length ? ln : ' ';
      let tw;
      if (useNativeLs) {
        tctx.letterSpacing = lsPx + 'px';
        tw = tctx.measureText(line).width;
      } else {
        tw = measureTextLineWidthManual(tctx, line, lsPx);
      }
      let lx = ent.anchorX;
      if (align === 'center') lx = ent.anchorX - tw / 2;
      else if (align === 'right') lx = ent.anchorX - tw;
      minX = Math.min(minX, lx);
      maxX = Math.max(maxX, lx + tw);
      bottom = Math.max(bottom, ent.anchorY + (i + 1) * lh);
    });
    if (!Number.isFinite(minX) || !Number.isFinite(maxX)) return null;
    const outlinePad = ent.outline ? Math.max(4, Math.round(size * 0.22)) : 6;
    return {
      left: Math.floor(minX - outlinePad),
      top: Math.floor(top - outlinePad),
      width: Math.ceil(maxX - minX + 2 * outlinePad),
      height: Math.ceil(bottom - top + 2 * outlinePad)
    };
  }

  function measureRotatedCanvasTextBoundsCore(ent, tctx) {
    const box = measureStraightCanvasTextBoundsCore(ent, tctx);
    if (!box) return null;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const rad = ((Number(ent.pathRotateDeg) || 0) * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const pts = [
      [box.left, box.top],
      [box.left + box.width, box.top],
      [box.left, box.top + box.height],
      [box.left + box.width, box.top + box.height]
    ];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    pts.forEach(function (p) {
      const dx = p[0] - ax;
      const dy = p[1] - ay;
      const rx = ax + dx * c - dy * s;
      const ry = ay + dx * s + dy * c;
      minX = Math.min(minX, rx);
      minY = Math.min(minY, ry);
      maxX = Math.max(maxX, rx);
      maxY = Math.max(maxY, ry);
    });
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const outlinePad = ent.outline ? Math.max(4, Math.round(size * 0.22)) : 6;
    return {
      left: Math.floor(minX - outlinePad),
      top: Math.floor(minY - outlinePad),
      width: Math.ceil(maxX - minX + 2 * outlinePad),
      height: Math.ceil(maxY - minY + 2 * outlinePad)
    };
  }

  function measureArcCanvasTextBoundsCore(ent, tctx, arcUp) {
    const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) return null;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    const theta = Math.max(0.25, Math.min(Math.PI - 0.25, ((Number(ent.pathArcDeg) || 90) * Math.PI) / 180));
    applyEntFontToMeasureCtx(tctx, ent);
    const useNativeLs = textCtxSupportsLetterSpacing(tctx);
    let wLine;
    if (useNativeLs) {
      tctx.letterSpacing = lsPx + 'px';
      wLine = tctx.measureText(line).width;
    } else {
      wLine = measureTextLineWidthManual(tctx, line, lsPx);
    }
    const sinHalf = Math.sin(theta / 2);
    const R = Math.max(sinHalf > 1e-6 ? wLine / (2 * sinHalf) : wLine / theta, size * 1.15);
    const chars = line.split('');
    const n = chars.length;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const padChar = 6;
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const t = n <= 1 ? 0.5 : i / (n - 1);
      let px;
      let py;
      let tang;
      if (arcUp) {
        const cx = ax;
        const cy = ay + R;
        const a = -Math.PI / 2 - theta / 2 + t * theta;
        px = cx + R * Math.cos(a);
        py = cy + R * Math.sin(a);
        tang = a + Math.PI / 2;
      } else {
        const cx = ax;
        const cy = ay - R;
        const a = Math.PI / 2 - theta / 2 + t * theta;
        px = cx + R * Math.cos(a);
        py = cy + R * Math.sin(a);
        tang = a - Math.PI / 2;
      }
      const outlineLw = ent.outline ? Math.max(2, Math.round(size * 0.14)) : 0;
      const oHalf = ent.outline ? Math.ceil(outlineLw / 2) : 0;
      const oBump = ent.outline ? Math.round(size * 0.12) + oHalf : 0;
      const cw = ch.trim() ? tctx.measureText(ch).width : size * 0.35;
      const hw = cw / 2 + padChar + oBump;
      const hh = size * 0.65 + padChar + oHalf;
      const co = Math.cos(tang);
      const si = Math.sin(tang);
      [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].forEach(function (pt) {
        const rx = px + pt[0] * co - pt[1] * si;
        const ry = py + pt[0] * si + pt[1] * co;
        minX = Math.min(minX, rx);
        minY = Math.min(minY, ry);
        maxX = Math.max(maxX, rx);
        maxY = Math.max(maxY, ry);
      });
    }
    const outlineLw0 = ent.outline ? Math.max(2, Math.round(size * 0.14)) : 0;
    const extra = ent.outline
      ? Math.max(5, Math.ceil(outlineLw0 / 2) + 6 + Math.round(size * 0.06))
      : 2;
    return {
      left: Math.floor(minX - extra),
      top: Math.floor(minY - extra),
      width: Math.ceil(maxX - minX + 2 * extra),
      height: Math.ceil(maxY - minY + 2 * extra)
    };
  }

  function measureWaveCanvasTextBoundsCore(ent, tctx) {
    const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) return null;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    const deg = clampPathArcDeg(Number(ent.pathArcDeg) || 90);
    const amp = size * (0.2 + 0.38 * (deg / 180));
    const cycles = 0.55 + ((deg - 30) / 150) * 2.45;
    applyEntFontToMeasureCtx(tctx, ent);
    const useNativeLs = textCtxSupportsLetterSpacing(tctx);
    let wLine;
    if (useNativeLs) {
      tctx.letterSpacing = lsPx + 'px';
      wLine = tctx.measureText(line).width;
    } else {
      wLine = measureTextLineWidthManual(tctx, line, lsPx);
    }
    if (wLine < 1e-6) return null;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    let lx = ax;
    if (align === 'center') lx = ax - wLine / 2;
    else if (align === 'right') lx = ax - wLine;
    const chars = line.split('');
    const n = chars.length;
    const twoPiC = 2 * Math.PI * cycles;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const padChar = 6;
    let pos = 0;
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const cw = ch.trim() ? tctx.measureText(ch).width : size * 0.35;
      const sCenter = n <= 1 ? wLine / 2 : pos + cw / 2;
      const phase = twoPiC * (sCenter / wLine);
      const px = lx + sCenter;
      const py = ay + amp * Math.sin(phase);
      const dydx = amp * (twoPiC / wLine) * Math.cos(phase);
      const tang = Math.atan2(dydx, 1);
      pos += cw;
      const outlineLw = ent.outline ? Math.max(2, Math.round(size * 0.14)) : 0;
      const oHalf = ent.outline ? Math.ceil(outlineLw / 2) : 0;
      const oBump = ent.outline ? Math.round(size * 0.12) + oHalf : 0;
      const hw = cw / 2 + padChar + oBump;
      const hh = size * 0.65 + padChar + oHalf;
      const co = Math.cos(tang);
      const si = Math.sin(tang);
      [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].forEach(function (pt) {
        const rx = px + pt[0] * co - pt[1] * si;
        const ry = py + pt[0] * si + pt[1] * co;
        minX = Math.min(minX, rx);
        minY = Math.min(minY, ry);
        maxX = Math.max(maxX, rx);
        maxY = Math.max(maxY, ry);
      });
    }
    const outlineLw0 = ent.outline ? Math.max(2, Math.round(size * 0.14)) : 0;
    const extra = ent.outline
      ? Math.max(5, Math.ceil(outlineLw0 / 2) + 6 + Math.round(size * 0.06))
      : 2;
    return {
      left: Math.floor(minX - extra),
      top: Math.floor(minY - extra),
      width: Math.ceil(maxX - minX + 2 * extra),
      height: Math.ceil(maxY - minY + 2 * extra)
    };
  }

  function measureWaveUprightCanvasTextBoundsCore(ent, tctx) {
    const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) return null;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    const deg = clampPathArcDeg(Number(ent.pathArcDeg) || 90);
    const amp = size * (0.2 + 0.38 * (deg / 180));
    const cycles = 0.55 + ((deg - 30) / 150) * 2.45;
    applyEntFontToMeasureCtx(tctx, ent);
    const useNativeLs = textCtxSupportsLetterSpacing(tctx);
    let wLine;
    if (useNativeLs) {
      tctx.letterSpacing = lsPx + 'px';
      wLine = tctx.measureText(line).width;
    } else {
      wLine = measureTextLineWidthManual(tctx, line, lsPx);
    }
    if (wLine < 1e-6) return null;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    let lx = ax;
    if (align === 'center') lx = ax - wLine / 2;
    else if (align === 'right') lx = ax - wLine;
    const chars = line.split('');
    const n = chars.length;
    const twoPiC = 2 * Math.PI * cycles;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const padChar = 6;
    let pos = 0;
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const cw = ch.trim() ? tctx.measureText(ch).width : size * 0.35;
      const sCenter = n <= 1 ? wLine / 2 : pos + cw / 2;
      const phase = twoPiC * (sCenter / wLine);
      const px = lx + sCenter;
      const py = ay + amp * Math.sin(phase);
      pos += cw;
      const outlineLw = ent.outline ? Math.max(2, Math.round(size * 0.14)) : 0;
      const oHalf = ent.outline ? Math.ceil(outlineLw / 2) : 0;
      const oBump = ent.outline ? Math.round(size * 0.12) + oHalf : 0;
      const hw = cw / 2 + padChar + oBump;
      const hh = size * 0.65 + padChar + oHalf;
      minX = Math.min(minX, px - hw);
      maxX = Math.max(maxX, px + hw);
      minY = Math.min(minY, py - hh);
      maxY = Math.max(maxY, py + hh);
    }
    const outlineLw0 = ent.outline ? Math.max(2, Math.round(size * 0.14)) : 0;
    const extra = ent.outline
      ? Math.max(5, Math.ceil(outlineLw0 / 2) + 6 + Math.round(size * 0.06))
      : 2;
    return {
      left: Math.floor(minX - extra),
      top: Math.floor(minY - extra),
      width: Math.ceil(maxX - minX + 2 * extra),
      height: Math.ceil(maxY - minY + 2 * extra)
    };
  }

  function measureVerticalUprightBounds(ent, tctx) {
    const raw = String(ent.raw || '').replace(/\r\n/g, '\n');
    if (!String(raw).trim()) return null;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lh = size * 1.22;
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    applyEntFontToMeasureCtx(tctx, ent);
    const useNativeLs = textCtxSupportsLetterSpacing(tctx);
    let yRun = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    for (let i = 0; i < raw.length; i++) {
      const u = raw.charAt(i);
      if (u === '\n') {
        yRun += lh * 0.45;
        continue;
      }
      let tw;
      if (useNativeLs) {
        tctx.letterSpacing = lsPx + 'px';
        tw = tctx.measureText(u).width;
      } else {
        tw = tctx.measureText(u).width;
      }
      let lx = ax;
      if (align === 'center') lx = ax - tw / 2;
      else if (align === 'right') lx = ax - tw;
      minX = Math.min(minX, lx);
      maxX = Math.max(maxX, lx + tw);
      yRun += lh + (lsPx > 0 ? lsPx * 0.25 : 0);
    }
    if (!Number.isFinite(minX)) return null;
    const outlinePad = ent.outline ? Math.max(4, Math.round(size * 0.22)) : 6;
    return {
      left: Math.floor(minX - outlinePad),
      top: Math.floor(ay - outlinePad),
      width: Math.ceil(maxX - minX + 2 * outlinePad),
      height: Math.ceil(yRun + 2 * outlinePad)
    };
  }

  function measureVerticalRotatedBounds(ent, tctx) {
    const raw = String(ent.raw || '').replace(/\r\n/g, '\n');
    if (!String(raw).trim()) return null;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lh = size * 1.22;
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    applyEntFontToMeasureCtx(tctx, ent);
    let total = 0;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charAt(i);
      if (ch === '\n') {
        total += lh * 0.45;
        continue;
      }
      total += tctx.measureText(ch).width + lsPx;
    }
    const outlinePad = ent.outline ? Math.max(4, Math.round(size * 0.22)) : 6;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const halfW = size * 0.9 + outlinePad;
    return {
      left: Math.floor(ax - halfW),
      top: Math.floor(ay - outlinePad),
      width: Math.ceil(2 * halfW),
      height: Math.ceil(total + lh * 0.35 + 2 * outlinePad)
    };
  }

  function measureCanvasTextBounds(ent) {
    if (!ent || !String(ent.raw || '').trim()) return null;
    const path = normalizeTextPathMode(ent.textPath);
    const tctx = getTextMeasureContext();
    switch (path) {
      case 'straight':
        return measureStraightCanvasTextBoundsCore(ent, tctx);
      case 'rotated':
        return measureRotatedCanvasTextBoundsCore(ent, tctx);
      case 'arcUp':
        return measureArcCanvasTextBoundsCore(ent, tctx, true);
      case 'arcDown':
        return measureArcCanvasTextBoundsCore(ent, tctx, false);
      case 'wave':
        return measureWaveCanvasTextBoundsCore(ent, tctx);
      case 'waveUpright':
        return measureWaveUprightCanvasTextBoundsCore(ent, tctx);
      case 'verticalUpright':
        return measureVerticalUprightBounds(ent, tctx);
      case 'verticalRotated':
        return measureVerticalRotatedBounds(ent, tctx);
      default:
        return measureStraightCanvasTextBoundsCore(ent, tctx);
    }
  }

  /** Левый верх первой строки как в drawCanvasTextStraightLines (textBaseline top). */
  function canvasTextFirstLineOriginLogical(ent) {
    if (!ent) return { lx: 0, ly: 0 };
    const lines = String(ent.raw || '').replace(/\r\n/g, '\n').split('\n');
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    const tctx = getTextMeasureContext();
    applyEntFontToMeasureCtx(tctx, ent);
    const useNativeLs = textCtxSupportsLetterSpacing(tctx);
    const line0 = lines.length && lines[0].length ? lines[0] : ' ';
    let tw;
    if (useNativeLs) {
      tctx.letterSpacing = lsPx + 'px';
      tw = tctx.measureText(line0).width;
    } else {
      tw = measureTextLineWidthManual(tctx, line0, lsPx);
    }
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    let lx = ax;
    if (align === 'center') lx = ax - tw / 2;
    else if (align === 'right') lx = ax - tw;
    return { lx: lx, ly: ay };
  }

  function rotatePointAroundLogical(px, py, ax, ay, rad) {
    const dx = px - ax;
    const dy = py - ay;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return { lx: ax + dx * c - dy * s, ly: ay + dx * s + dy * c };
  }

  /**
   * Точка для кнопки «редактировать» в логических координатах холста (как у первой строки / первого глифа, не углу огромного bbox).
   */
  function getCanvasTextMoveEditFabAnchorLogical(ent) {
    if (!ent) return { lx: 0, ly: 0 };
    const path = normalizeTextPathMode(ent.textPath);
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    if (path === 'straight') {
      return canvasTextFirstLineOriginLogical(ent);
    }
    if (path === 'rotated') {
      const p0 = canvasTextFirstLineOriginLogical(ent);
      const rad = ((Number(ent.pathRotateDeg) || 0) * Math.PI) / 180;
      return rotatePointAroundLogical(p0.lx, p0.ly, ax, ay, rad);
    }
    if (path === 'verticalUpright') {
      const raw = String(ent.raw || '').replace(/\r\n/g, '\n');
      if (!String(raw).trim()) return { lx: ax, ly: ay };
      const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
      const lh = size * 1.22;
      const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
      const tctx = getTextMeasureContext();
      applyEntFontToMeasureCtx(tctx, ent);
      let tw = tctx.measureText(raw.charAt(0) || ' ').width;
      let lx = ax;
      if (align === 'center') lx = ax - tw / 2;
      else if (align === 'right') lx = ax - tw;
      return { lx: lx, ly: ay };
    }
    if (path === 'verticalRotated') {
      return { lx: ax, ly: ay };
    }
    if (path === 'arcUp' || path === 'arcDown') {
      const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      if (!line) return { lx: ax, ly: ay };
      const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
      const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
      const theta = Math.max(0.25, Math.min(Math.PI - 0.25, ((Number(ent.pathArcDeg) || 90) * Math.PI) / 180));
      const tctx = getTextMeasureContext();
      applyEntFontToMeasureCtx(tctx, ent);
      const useNativeLs = textCtxSupportsLetterSpacing(tctx);
      let wLine;
      if (useNativeLs) {
        tctx.letterSpacing = lsPx + 'px';
        wLine = tctx.measureText(line).width;
      } else {
        wLine = measureTextLineWidthManual(tctx, line, lsPx);
      }
      const sinHalf = Math.sin(theta / 2);
      const R = Math.max(sinHalf > 1e-6 ? wLine / (2 * sinHalf) : wLine / theta, size * 1.15);
      const n = line.length;
      const tParam = n <= 1 ? 0.5 : 0;
      let px;
      let py;
      let cx;
      let cy;
      let dpx;
      let dpy;
      if (path === 'arcUp') {
        cx = ax;
        cy = ay + R;
        const a = -Math.PI / 2 - theta / 2 + tParam * theta;
        px = cx + R * Math.cos(a);
        py = cy + R * Math.sin(a);
        dpx = -R * Math.sin(a) * theta;
        dpy = R * Math.cos(a) * theta;
      } else {
        cx = ax;
        cy = ay - R;
        const a = Math.PI / 2 - theta / 2 + tParam * theta;
        px = cx + R * Math.cos(a);
        py = cy + R * Math.sin(a);
        dpx = -R * Math.sin(a) * theta;
        dpy = R * Math.cos(a) * theta;
      }
      const flen = Math.hypot(dpx, dpy) || 1;
      const fx = dpx / flen;
      const fy = dpy / flen;
      let ox = -fy;
      let oy = fx;
      const vrx = px - cx;
      const vry = py - cy;
      if (ox * vrx + oy * vry < 0) {
        ox = fy;
        oy = -fx;
      }
      const back = Math.max(3, size * 0.22);
      const out = Math.max(2, size * 0.16);
      return {
        lx: px - fx * back + ox * out,
        ly: py - fy * back + oy * out
      };
    }
    if (path === 'wave') {
      const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      if (!line) return { lx: ax, ly: ay };
      const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
      const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
      const deg = clampPathArcDeg(Number(ent.pathArcDeg) || 90);
      const amp = size * (0.2 + 0.38 * (deg / 180));
      const cycles = 0.55 + ((deg - 30) / 150) * 2.45;
      const tctx = getTextMeasureContext();
      applyEntFontToMeasureCtx(tctx, ent);
      const useNativeLs = textCtxSupportsLetterSpacing(tctx);
      let wLine;
      if (useNativeLs) {
        tctx.letterSpacing = lsPx + 'px';
        wLine = tctx.measureText(line).width;
      } else {
        wLine = measureTextLineWidthManual(tctx, line, lsPx);
      }
      if (wLine < 1e-6) return { lx: ax, ly: ay };
      const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
      let lx0 = ax;
      if (align === 'center') lx0 = ax - wLine / 2;
      else if (align === 'right') lx0 = ax - wLine;
      const chars = line.split('');
      const n = chars.length;
      const ch0 = chars[0];
      const cw = ch0.trim() ? tctx.measureText(ch0).width : size * 0.35;
      const sCenter = n <= 1 ? wLine / 2 : cw / 2;
      const twoPiC = 2 * Math.PI * cycles;
      const phase = twoPiC * (sCenter / wLine);
      const px = lx0 + sCenter;
      const py = ay + amp * Math.sin(phase);
      const dydx = amp * (twoPiC / wLine) * Math.cos(phase);
      const tang = Math.atan2(dydx, 1);
      const fx = Math.cos(tang);
      const fy = Math.sin(tang);
      let ox = -fy;
      let oy = fx;
      const vrx = 0;
      const vry = py - ay;
      if (ox * vrx + oy * vry < 0) {
        ox = fy;
        oy = -fx;
      }
      const back = Math.max(3, size * 0.22);
      const out = Math.max(2, size * 0.16);
      return {
        lx: px - fx * back + ox * out,
        ly: py - fy * back + oy * out
      };
    }
    if (path === 'waveUpright') {
      const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      if (!line) return { lx: ax, ly: ay };
      const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
      const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
      const deg = clampPathArcDeg(Number(ent.pathArcDeg) || 90);
      const amp = size * (0.2 + 0.38 * (deg / 180));
      const cycles = 0.55 + ((deg - 30) / 150) * 2.45;
      const tctx = getTextMeasureContext();
      applyEntFontToMeasureCtx(tctx, ent);
      const useNativeLs = textCtxSupportsLetterSpacing(tctx);
      let wLine;
      if (useNativeLs) {
        tctx.letterSpacing = lsPx + 'px';
        wLine = tctx.measureText(line).width;
      } else {
        wLine = measureTextLineWidthManual(tctx, line, lsPx);
      }
      if (wLine < 1e-6) return { lx: ax, ly: ay };
      const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
      let lx0 = ax;
      if (align === 'center') lx0 = ax - wLine / 2;
      else if (align === 'right') lx0 = ax - wLine;
      const chars = line.split('');
      const n = chars.length;
      const ch0 = chars[0];
      const cw = ch0.trim() ? tctx.measureText(ch0).width : size * 0.35;
      const sCenter = n <= 1 ? wLine / 2 : cw / 2;
      const twoPiC = 2 * Math.PI * cycles;
      const phase = twoPiC * (sCenter / wLine);
      const px = lx0 + sCenter;
      const py = ay + amp * Math.sin(phase);
      const back = Math.max(3, size * 0.22);
      const up = Math.max(2, size * 0.2);
      return {
        lx: px - cw / 2 - back,
        ly: py - up
      };
    }
    return canvasTextFirstLineOriginLogical(ent);
  }

  function eraseCanvasTextRegionOnLayer(dctx, bounds) {
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) return;
    const l = Math.max(0, Math.floor(bounds.left));
    const t = Math.max(0, Math.floor(bounds.top));
    const r = Math.min(W, Math.ceil(bounds.left + bounds.width));
    const b = Math.min(H, Math.ceil(bounds.top + bounds.height));
    if (r <= l || b <= t) return;
    dctx.clearRect(l, t, r - l, b - t);
  }

  function ensureTextEraseMaskScratch() {
    if (!textEraseMaskScratch) textEraseMaskScratch = document.createElement('canvas');
    if (textEraseMaskScratch.width !== W || textEraseMaskScratch.height !== H) {
      textEraseMaskScratch.width = W;
      textEraseMaskScratch.height = H;
    }
    const msx = textEraseMaskScratch.getContext('2d');
    try {
      msx.imageSmoothingEnabled = false;
    } catch (eMsk) {}
    return textEraseMaskScratch;
  }

  /** Убирает со слоя только пиксели в форме надписи (альфа маски), не трогая рисунок под «коробом» границ. */
  function eraseCanvasTextShapeFromLayer(dctx, ent) {
    if (!dctx || !ent || !String(ent.raw || '').trim()) return;
    const cwD = dctx.canvas.width;
    const chD = dctx.canvas.height;
    const box = measureCanvasTextBounds(ent);
    if (!box || box.width <= 0 || box.height <= 0) return;
    const sz = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const outlineLw = ent.outline ? Math.max(2, Math.round(sz * 0.14)) : 0;
    let pad = (ent.outline ? 5 + Math.ceil(outlineLw / 2) + 3 : 3) + (clamp01(ent.opacity, 1) < 0.998 ? 1 : 0);
    let l = Math.max(0, Math.floor(box.left - pad));
    let t = Math.max(0, Math.floor(box.top - pad));
    let r = Math.min(cwD, Math.ceil(box.left + box.width + pad));
    let b = Math.min(chD, Math.ceil(box.top + box.height + pad));
    if (r <= l || b <= t) return;
    const sc = ensureTextEraseMaskScratch();
    const sctx = sc.getContext('2d');
    try {
      sctx.imageSmoothingEnabled = true;
    } catch (eSm) {}
    sctx.save();
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalAlpha = 1;
    sctx.globalCompositeOperation = 'source-over';
    sctx.clearRect(0, 0, W, H);
    const maskEnt = Object.assign({}, ent, {
      fillColor: '#ffffff',
      outlineColor: '#ffffff',
      opacity: 1
    });
    drawCanvasTextLayout(sctx, maskEnt);
    sctx.restore();
    dctx.save();
    dctx.beginPath();
    dctx.rect(l, t, r - l, b - t);
    dctx.clip();
    dctx.globalAlpha = 1;
    dctx.globalCompositeOperation = 'destination-out';
    dctx.drawImage(sc, 0, 0);
    if (ent.outline) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx !== 0 || dy !== 0) dctx.drawImage(sc, dx, dy);
        }
      }
    }
    dctx.restore();
  }

  function ensureTextEditLayerScratch() {
    if (!textEditLayerScratch) textEditLayerScratch = document.createElement('canvas');
    if (textEditLayerScratch.width !== W || textEditLayerScratch.height !== H) {
      textEditLayerScratch.width = W;
      textEditLayerScratch.height = H;
    }
    try {
      textEditLayerScratch.getContext('2d').imageSmoothingEnabled = false;
    } catch (eScr) {}
    return textEditLayerScratch;
  }

  function ensureTextMoveDragScratch() {
    if (!textMoveDragScratch) textMoveDragScratch = document.createElement('canvas');
    if (textMoveDragScratch.width !== W || textMoveDragScratch.height !== H) {
      textMoveDragScratch.width = W;
      textMoveDragScratch.height = H;
    }
    try {
      textMoveDragScratch.getContext('2d').imageSmoothingEnabled = false;
    } catch (eMds) {}
    return textMoveDragScratch;
  }

  /**
   * Один путь для превью перетаскивания и финальной фиксации: бэкап → стирание в стартовой точке → текст в текущих anchor.
   */
  function paintCanvasTextMoveDragIntoCtx(dstCtx, backupCanvas, ent, anchor0X, anchor0Y) {
    if (!dstCtx || !backupCanvas || !ent) return;
    const cw = dstCtx.canvas.width;
    const ch = dstCtx.canvas.height;
    dstCtx.save();
    dstCtx.setTransform(1, 0, 0, 1, 0, 0);
    dstCtx.globalAlpha = 1;
    dstCtx.globalCompositeOperation = 'source-over';
    dstCtx.clearRect(0, 0, cw, ch);
    if (backupCanvas.width === cw && backupCanvas.height === ch) {
      dstCtx.drawImage(backupCanvas, 0, 0);
    } else {
      dstCtx.drawImage(backupCanvas, 0, 0, backupCanvas.width, backupCanvas.height, 0, 0, cw, ch);
    }
    if (String(ent.raw || '').trim()) {
      const entAtStart = Object.assign({}, ent, { anchorX: anchor0X, anchorY: anchor0Y });
      eraseCanvasTextShapeFromLayer(dstCtx, entAtStart);
      drawCanvasTextLayout(dstCtx, ent);
    }
    dstCtx.restore();
    dstCtx.setTransform(1, 0, 0, 1, 0, 0);
    dstCtx.globalAlpha = 1;
    dstCtx.globalCompositeOperation = 'source-over';
    dstCtx.filter = 'none';
  }

  function getTextPathFromToolbar() {
    if (!textPathModeSelect) return 'straight';
    return normalizeTextPathMode(textPathModeSelect.value);
  }

  function updateTextPathAuxVisibility() {
    if (!textPathModeSelect) return;
    const m = normalizeTextPathMode(textPathModeSelect.value);
    if (textPathArcWrap) textPathArcWrap.classList.toggle('hidden', m !== 'arcUp' && m !== 'arcDown' && m !== 'wave' && m !== 'waveUpright');
    if (textPathArcParamTitleEl) {
      textPathArcParamTitleEl.textContent = m === 'wave' || m === 'waveUpright' ? 'Сила волны' : 'Размах дуги';
    }
    if (textPathRotateWrap) textPathRotateWrap.classList.toggle('hidden', m !== 'rotated');
  }

  function drawCanvasTextStraightLines(dctx, ent, useNativeLs, lsPx, outlineOn) {
    const lines = String(ent.raw).replace(/\r\n/g, '\n').split('\n');
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lh = size * 1.22;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    lines.forEach(function (ln, i) {
      const line = ln.length ? ln : ' ';
      let tw;
      if (useNativeLs) {
        dctx.letterSpacing = lsPx + 'px';
        tw = dctx.measureText(line).width;
      } else {
        tw = measureTextLineWidthManual(dctx, line, lsPx);
      }
      let lx = ax;
      if (align === 'center') lx = ax - tw / 2;
      else if (align === 'right') lx = ax - tw;
      const ly = ay + i * lh;
      if (useNativeLs) {
        dctx.letterSpacing = lsPx + 'px';
        if (outlineOn) dctx.strokeText(line, lx, ly);
        dctx.fillText(line, lx, ly);
      } else {
        drawTextLineManual(dctx, line, lx, ly, lsPx, outlineOn);
      }
    });
  }

  function drawCanvasTextArcOnCtx(dctx, ent, arcUp, useNativeLs, lsPx, outlineOn) {
    const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) return;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const theta = Math.max(0.25, Math.min(Math.PI - 0.25, ((Number(ent.pathArcDeg) || 90) * Math.PI) / 180));
    let wLine;
    if (useNativeLs) {
      dctx.letterSpacing = lsPx + 'px';
      wLine = dctx.measureText(line).width;
    } else {
      wLine = measureTextLineWidthManual(dctx, line, lsPx);
    }
    const sinHalf = Math.sin(theta / 2);
    const R = Math.max(sinHalf > 1e-6 ? wLine / (2 * sinHalf) : wLine / theta, size * 1.15);
    const chars = line.split('');
    const n = chars.length;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const t = n <= 1 ? 0.5 : i / (n - 1);
      let px;
      let py;
      let tang;
      if (arcUp) {
        const cx = ax;
        const cy = ay + R;
        const a = -Math.PI / 2 - theta / 2 + t * theta;
        px = cx + R * Math.cos(a);
        py = cy + R * Math.sin(a);
        tang = a + Math.PI / 2;
      } else {
        const cx = ax;
        const cy = ay - R;
        const a = Math.PI / 2 - theta / 2 + t * theta;
        px = cx + R * Math.cos(a);
        py = cy + R * Math.sin(a);
        tang = a - Math.PI / 2;
      }
      dctx.save();
      dctx.translate(px, py);
      dctx.rotate(tang);
      dctx.textAlign = 'center';
      dctx.textBaseline = 'middle';
      if (ch.trim()) {
        if (outlineOn) dctx.strokeText(ch, 0, 0);
        dctx.fillText(ch, 0, 0);
      }
      dctx.restore();
    }
  }

  function drawCanvasTextWaveOnCtx(dctx, ent, useNativeLs, lsPx, outlineOn) {
    const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) return;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const deg = clampPathArcDeg(Number(ent.pathArcDeg) || 90);
    const amp = size * (0.2 + 0.38 * (deg / 180));
    const cycles = 0.55 + ((deg - 30) / 150) * 2.45;
    let wLine;
    if (useNativeLs) {
      dctx.letterSpacing = lsPx + 'px';
      wLine = dctx.measureText(line).width;
    } else {
      wLine = measureTextLineWidthManual(dctx, line, lsPx);
    }
    if (wLine < 1e-6) return;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    let lx = ax;
    if (align === 'center') lx = ax - wLine / 2;
    else if (align === 'right') lx = ax - wLine;
    const chars = line.split('');
    const n = chars.length;
    const twoPiC = 2 * Math.PI * cycles;
    let pos = 0;
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const cw = ch.trim() ? dctx.measureText(ch).width : size * 0.35;
      const sCenter = n <= 1 ? wLine / 2 : pos + cw / 2;
      const phase = twoPiC * (sCenter / wLine);
      const px = lx + sCenter;
      const py = ay + amp * Math.sin(phase);
      const dydx = amp * (twoPiC / wLine) * Math.cos(phase);
      const tang = Math.atan2(dydx, 1);
      pos += cw;
      dctx.save();
      dctx.translate(px, py);
      dctx.rotate(tang);
      dctx.textAlign = 'center';
      dctx.textBaseline = 'middle';
      if (ch.trim()) {
        if (outlineOn) dctx.strokeText(ch, 0, 0);
        dctx.fillText(ch, 0, 0);
      }
      dctx.restore();
    }
  }

  function drawCanvasTextWaveUprightOnCtx(dctx, ent, useNativeLs, lsPx, outlineOn) {
    const line = String(ent.raw).replace(/\r\n/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    if (!line) return;
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const deg = clampPathArcDeg(Number(ent.pathArcDeg) || 90);
    const amp = size * (0.2 + 0.38 * (deg / 180));
    const cycles = 0.55 + ((deg - 30) / 150) * 2.45;
    let wLine;
    if (useNativeLs) {
      dctx.letterSpacing = lsPx + 'px';
      wLine = dctx.measureText(line).width;
    } else {
      wLine = measureTextLineWidthManual(dctx, line, lsPx);
    }
    if (wLine < 1e-6) return;
    const ax = ent.anchorX;
    const ay = ent.anchorY;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    let lx = ax;
    if (align === 'center') lx = ax - wLine / 2;
    else if (align === 'right') lx = ax - wLine;
    const chars = line.split('');
    const n = chars.length;
    const twoPiC = 2 * Math.PI * cycles;
    let pos = 0;
    dctx.textAlign = 'center';
    dctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const cw = ch.trim() ? dctx.measureText(ch).width : size * 0.35;
      const sCenter = n <= 1 ? wLine / 2 : pos + cw / 2;
      const phase = twoPiC * (sCenter / wLine);
      const px = lx + sCenter;
      const py = ay + amp * Math.sin(phase);
      pos += cw;
      if (!ch.trim()) continue;
      if (outlineOn) dctx.strokeText(ch, px, py);
      dctx.fillText(ch, px, py);
    }
  }

  function drawCanvasTextRotatedBlock(dctx, ent, useNativeLs, lsPx, outlineOn) {
    const rad = ((Number(ent.pathRotateDeg) || 0) * Math.PI) / 180;
    dctx.translate(ent.anchorX, ent.anchorY);
    dctx.rotate(rad);
    dctx.translate(-ent.anchorX, -ent.anchorY);
    drawCanvasTextStraightLines(dctx, ent, useNativeLs, lsPx, outlineOn);
  }

  function drawCanvasTextVerticalUpright(dctx, ent, useNativeLs, lsPx, outlineOn) {
    const raw = String(ent.raw).replace(/\r\n/g, '\n');
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lh = size * 1.22;
    let y = ent.anchorY;
    const ax = ent.anchorX;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    for (let i = 0; i < raw.length; i++) {
      const u = raw.charAt(i);
      if (u === '\n') {
        y += lh * 0.45;
        continue;
      }
      let tw;
      if (useNativeLs) {
        dctx.letterSpacing = lsPx + 'px';
        tw = dctx.measureText(u).width;
      } else {
        tw = dctx.measureText(u).width;
      }
      let lx = ax;
      if (align === 'center') lx = ax - tw / 2;
      else if (align === 'right') lx = ax - tw;
      if (useNativeLs) {
        dctx.letterSpacing = lsPx + 'px';
        if (outlineOn) dctx.strokeText(u, lx, y);
        dctx.fillText(u, lx, y);
      } else {
        drawTextLineManual(dctx, u, lx, y, lsPx, outlineOn);
      }
      y += lh + (lsPx > 0 ? lsPx * 0.25 : 0);
    }
  }

  function drawCanvasTextVerticalRotated(dctx, ent, useNativeLs, lsPx, outlineOn) {
    const raw = String(ent.raw).replace(/\r\n/g, '\n');
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const lh = size * 1.22;
    let y = ent.anchorY;
    const ax = ent.anchorX;
    const align = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charAt(i);
      if (ch === '\n') {
        y += lh * 0.45;
        continue;
      }
      const cw = dctx.measureText(ch).width;
      dctx.save();
      dctx.translate(ax, y);
      dctx.rotate(-Math.PI / 2);
      dctx.textAlign = 'left';
      dctx.textBaseline = 'middle';
      let ox = 0;
      if (align === 'center') ox = -cw / 2;
      else if (align === 'right') ox = -cw;
      if (outlineOn) dctx.strokeText(ch, ox, 0);
      dctx.fillText(ch, ox, 0);
      dctx.restore();
      y += cw + lsPx;
    }
  }

  function drawCanvasTextLayout(dctx, ent) {
    if (!dctx || !ent || !String(ent.raw || '').trim()) return;
    const path = normalizeTextPathMode(ent.textPath);
    const fam = ent.fontFamily || 'sans-serif';
    const size = Math.max(8, Math.min(200, Number(ent.size) || 28));
    const bold = !!ent.bold;
    const italic = !!ent.italic;
    const outlineOn = !!ent.outline;
    const outlineCol = ent.outlineColor || '#1e1b4b';
    const fillHex = ent.fillColor || '#000000';
    const lsPx = Math.max(-12, Math.min(40, Number(ent.letterSpacing) || 0));
    const opacity = clamp01(ent.opacity, 1);
    dctx.save();
    dctx.font = (italic ? 'italic ' : '') + (bold ? 'bold ' : '') + size + 'px ' + fam;
    dctx.textBaseline = 'top';
    dctx.textAlign = 'left';
    const useNativeLs = textCtxSupportsLetterSpacing(dctx);
    dctx.globalAlpha = opacity;
    if (outlineOn) {
      dctx.lineJoin = 'round';
      dctx.lineCap = 'round';
      dctx.lineWidth = Math.max(2, Math.round(size * 0.14));
      dctx.strokeStyle = outlineCol;
    }
    dctx.fillStyle = fillHex;
    switch (path) {
      case 'straight':
        drawCanvasTextStraightLines(dctx, ent, useNativeLs, lsPx, outlineOn);
        break;
      case 'arcUp':
      case 'arcDown':
        drawCanvasTextArcOnCtx(dctx, ent, path === 'arcUp', useNativeLs, lsPx, outlineOn);
        break;
      case 'wave':
        drawCanvasTextWaveOnCtx(dctx, ent, useNativeLs, lsPx, outlineOn);
        break;
      case 'waveUpright':
        drawCanvasTextWaveUprightOnCtx(dctx, ent, useNativeLs, lsPx, outlineOn);
        break;
      case 'rotated':
        drawCanvasTextRotatedBlock(dctx, ent, useNativeLs, lsPx, outlineOn);
        break;
      case 'verticalUpright':
        drawCanvasTextVerticalUpright(dctx, ent, useNativeLs, lsPx, outlineOn);
        break;
      case 'verticalRotated':
        drawCanvasTextVerticalRotated(dctx, ent, useNativeLs, lsPx, outlineOn);
        break;
      default:
        drawCanvasTextStraightLines(dctx, ent, useNativeLs, lsPx, outlineOn);
    }
    dctx.globalAlpha = 1;
    dctx.restore();
  }

  function applyTextEntryToToolbar(ent) {
    if (!ent) return;
    if (textFontFamily) {
      const v = ent.fontFamily || '';
      let found = false;
      for (let i = 0; i < textFontFamily.options.length; i++) {
        if (textFontFamily.options[i].value === v) {
          found = true;
          break;
        }
      }
      textFontFamily.value = found ? v : textFontFamily.options[0].value;
    }
    if (textFontSizeInput) {
      const sz = Math.max(8, Math.min(200, Number(ent.size) || 28));
      textFontSizeInput.value = String(sz);
      if (textFontSizeValueEl) textFontSizeValueEl.textContent = String(sz);
    }
    if (textLetterSpacingInput) {
      const ls = Math.max(-4, Math.min(24, Number(ent.letterSpacing) || 0));
      textLetterSpacingInput.value = String(ls);
      if (textLetterSpacingValueEl) textLetterSpacingValueEl.textContent = String(ls);
    }
    if (textStyleBoldBtn) {
      textStyleBoldBtn.classList.toggle('active', !!ent.bold);
      textStyleBoldBtn.setAttribute('aria-pressed', ent.bold ? 'true' : 'false');
    }
    if (textStyleItalicBtn) {
      textStyleItalicBtn.classList.toggle('active', !!ent.italic);
      textStyleItalicBtn.setAttribute('aria-pressed', ent.italic ? 'true' : 'false');
    }
    const wantAlign = ent.align === 'center' || ent.align === 'right' ? ent.align : 'left';
    document.querySelectorAll('.text-align-btn').forEach(function (b) {
      const a = b.getAttribute('data-text-align');
      const on = wantAlign === a;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (textOutlineEnable) {
      textOutlineEnable.checked = !!ent.outline;
      if (textOutlineColorWrap) textOutlineColorWrap.classList.toggle('hidden', !textOutlineEnable.checked);
      if (textOutlineColor && ent.outlineColor) textOutlineColor.value = ent.outlineColor;
    }
    if (brushColor && ent.fillColor) {
      brushColor.value = ent.fillColor;
      if (brushColorSwatch) brushColorSwatch.style.backgroundColor = ent.fillColor;
      syncPendingShapeColorFromBrush();
    }
    if (brushOpacityInput && ent.opacity != null && Number.isFinite(Number(ent.opacity))) {
      const pct = Math.round(Math.max(0, Math.min(1, Number(ent.opacity))) * 100);
      brushOpacityInput.value = String(pct);
      updateBrushOpacityValueLabel();
    }
    if (textPathModeSelect) {
      textPathModeSelect.value = normalizeTextPathMode(ent.textPath);
    }
    if (textPathArcDegInput) {
      const ad = clampPathArcDeg(ent.pathArcDeg);
      textPathArcDegInput.value = String(ad);
      if (textPathArcValueEl) textPathArcValueEl.textContent = String(ad);
    }
    if (textPathRotateDegInput) {
      const rd = clampPathRotateDeg(ent.pathRotateDeg);
      textPathRotateDegInput.value = String(rd);
      if (textPathRotateValueEl) textPathRotateValueEl.textContent = String(rd);
    }
    updateTextPathAuxVisibility();
  }

  function buildCanvasTextEntryFromUi(raw, optAx, optAy) {
    const ax = optAx !== undefined && Number.isFinite(optAx) ? optAx : textEditAnchorX;
    const ay = optAy !== undefined && Number.isFinite(optAy) ? optAy : textEditAnchorY;
    const fam = textFontFamily && textFontFamily.value ? textFontFamily.value : 'sans-serif';
    const size = Math.max(8, Math.min(200, parseInt(textFontSizeInput && textFontSizeInput.value, 10) || 28));
    const bold = textStyleBoldBtn && textStyleBoldBtn.classList.contains('active');
    const italic = textStyleItalicBtn && textStyleItalicBtn.classList.contains('active');
    const align = getTextAlignFromToolbar();
    const outlineOn = textOutlineEnable && textOutlineEnable.checked;
    const outlineCol = textOutlineColor && textOutlineColor.value ? textOutlineColor.value : '#1e1b4b';
    const fillHex = brushColor ? brushColor.value : '#000000';
    const lsRaw = parseInt(textLetterSpacingInput && textLetterSpacingInput.value, 10);
    const lsPx = Number.isFinite(lsRaw) ? Math.max(-12, Math.min(40, lsRaw)) : 0;
    const pathArcDeg = textPathArcDegInput ? clampPathArcDeg(parseInt(textPathArcDegInput.value, 10)) : 90;
    const pathRotateDeg = textPathRotateDegInput ? clampPathRotateDeg(parseInt(textPathRotateDegInput.value, 10)) : 0;
    return {
      anchorX: ax,
      anchorY: ay,
      raw: String(raw),
      fontFamily: fam,
      size: size,
      bold: bold,
      italic: italic,
      align: align,
      outline: outlineOn,
      outlineColor: outlineCol,
      fillColor: fillHex,
      opacity: getBrushOpacity(),
      letterSpacing: lsPx,
      textPath: getTextPathFromToolbar(),
      pathArcDeg: pathArcDeg,
      pathRotateDeg: pathRotateDeg
    };
  }

  /** Рисует блок текста на ctx так же, как при «Вставить на слой» (живое превью / коммит). */
  function drawCanvasTextBlockOnCtx(dctx, raw, anchorX, anchorY) {
    if (!dctx || !String(raw).trim()) return;
    const ent = buildCanvasTextEntryFromUi(raw, anchorX, anchorY);
    drawCanvasTextLayout(dctx, ent);
  }

  const TEXT_RECENT_STORAGE_KEY = 'cartoon-editor-text-recent-v1';
  const TEXT_RECENT_MAX = 12;

  function loadTextRecentPhrases() {
    try {
      const raw = localStorage.getItem(TEXT_RECENT_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (s) { return String(s).trim(); }) : [];
    } catch (e1) {
      return [];
    }
  }

  function saveTextRecentPhrases(list) {
    try {
      localStorage.setItem(TEXT_RECENT_STORAGE_KEY, JSON.stringify(list.slice(0, TEXT_RECENT_MAX)));
    } catch (e2) {}
  }

  function rememberTextPhrase(text) {
    const t = String(text).trim();
    if (!t) return;
    const list = loadTextRecentPhrases().filter(function (x) { return x !== t; });
    list.unshift(t);
    saveTextRecentPhrases(list);
    renderTextRecentList();
  }

  function applyRecentPhraseToTextEditor(phrase) {
    if (textEditingActive && textEditTextarea) {
      textEditTextarea.value = phrase;
      try {
        textEditTextarea.focus();
      } catch (e3) {}
      scheduleCompositeToMain();
      return;
    }
    textPendingRecentPhrase = phrase;
  }

  function renderTextRecentList() {
    if (!textRecentListEl) return;
    const items = loadTextRecentPhrases();
    textRecentListEl.innerHTML = '';
    if (textRecentEmptyEl) {
      textRecentEmptyEl.classList.toggle('hidden', items.length > 0);
    }
    items.forEach(function (phrase) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shape-fill-btn cut-mode-btn text-recent-item';
      const preview = phrase.length > 48 ? phrase.slice(0, 46) + '…' : phrase;
      const span = document.createElement('span');
      span.className = 'cut-mode-label text-recent-item-label';
      span.textContent = preview;
      btn.appendChild(span);
      btn.title = phrase;
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        applyRecentPhraseToTextEditor(phrase);
      });
      textRecentListEl.appendChild(btn);
    });
  }

  function normalizeHex6ForUi(h) {
    const s = String(h || '').trim();
    if (!s) return '#000000';
    let m = /^#?([0-9a-f]{6})$/i.exec(s);
    if (m) return '#' + m[1].toLowerCase();
    m = /^#?([0-9a-f]{3})$/i.exec(s);
    if (m) {
      const x = m[1];
      return '#' + x[0] + x[0] + x[1] + x[1] + x[2] + x[2];
    }
    return '#000000';
  }

  function textInkBrightness01(hex) {
    const n = parseInt(normalizeHex6ForUi(hex).slice(1), 16);
    if (Number.isNaN(n)) return 0.35;
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 255000;
  }

  function paperBackdropForCanvasTextInk(inkHex) {
    return textInkBrightness01(inkHex) > 0.62 ? 'rgba(15, 23, 42, 0.97)' : 'rgba(255, 255, 255, 0.97)';
  }

  function applyTextEditTextareaInkPreview() {
    if (!textEditTextarea || !textEditingActive) return;
    const ink = normalizeHex6ForUi(brushColor && brushColor.value ? brushColor.value : '#000000');
    const paper = paperBackdropForCanvasTextInk(ink);
    textEditTextarea.style.color = ink;
    textEditTextarea.style.backgroundColor = paper;
    textEditTextarea.style.caretColor = ink;
  }

  function clampTextEditOverlayToViewport() {
    if (!textEditOverlay || !textEditingActive) return;
    const pad = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const br = textEditOverlay.getBoundingClientRect();
    let l = br.left;
    let t = br.top;
    if (br.right > vw - pad) l = Math.max(pad, l - (br.right - (vw - pad)));
    if (br.left < pad) l = pad;
    if (br.bottom > vh - pad) t = Math.max(pad, t - (br.bottom - (vh - pad)));
    if (br.top < pad) t = pad;
    textEditOverlay.style.left = Math.round(l) + 'px';
    textEditOverlay.style.top = Math.round(t) + 'px';
  }

  function syncTextEditOverlayLayout() {
    if (!textEditOverlay || !canvas || !textEditingActive) return;
    const r = canvas.getBoundingClientRect();
    const scaleY = r.height / canvas.height;
    const width = Math.round(Math.min(520, Math.max(260, r.width * 0.46)) / 1.18);
    textEditOverlay.style.position = 'fixed';
    textEditOverlay.style.width = width + 'px';
    if (!textEditOverlayUserDragged) {
      const ax = r.left + (textEditAnchorX / canvas.width) * r.width;
      const ay = r.top + (textEditAnchorY / canvas.height) * r.height;
      const left = ax + TEXT_EDIT_OVERLAY_GAP_RIGHT_PX;
      const top = ay;
      textEditOverlay.style.left = Math.round(left) + 'px';
      textEditOverlay.style.top = Math.round(top) + 'px';
    }
    if (!textEditTextarea) {
      requestAnimationFrame(function () {
        if (!textEditOverlay || !textEditingActive) return;
        clampTextEditOverlayToViewport();
      });
      return;
    }
    const fz = Math.max(8, Math.min(200, parseInt(textFontSizeInput && textFontSizeInput.value, 10) || 28));
    textEditTextarea.style.fontSize = Math.max(10, fz * scaleY) + 'px';
    textEditTextarea.style.fontFamily = textFontFamily && textFontFamily.value ? textFontFamily.value : 'system-ui, sans-serif';
    textEditTextarea.style.fontWeight = textStyleBoldBtn && textStyleBoldBtn.classList.contains('active') ? '700' : '400';
    textEditTextarea.style.fontStyle = textStyleItalicBtn && textStyleItalicBtn.classList.contains('active') ? 'italic' : 'normal';
    textEditTextarea.style.textAlign = getTextAlignFromToolbar();
    const lsPx = parseInt(textLetterSpacingInput && textLetterSpacingInput.value, 10);
    const ls = Number.isFinite(lsPx) ? lsPx : 0;
    textEditTextarea.style.letterSpacing = ls * scaleY + 'px';
    applyTextEditTextareaInkPreview();
    requestAnimationFrame(function () {
      if (!textEditOverlay || !textEditingActive) return;
      clampTextEditOverlayToViewport();
    });
    scheduleCompositeToMain();
  }

  function restoreTextSubmenuToPanel() {
    if (!textSubmenu || !textSubmenuDock) return;
    if (textSubmenu.parentNode === textSubmenuDock) return;
    textSubmenuDock.appendChild(textSubmenu);
  }

  function mountTextSubmenuIntoOverlay() {
    if (!textSubmenu || !textEditSubmenuMount) return;
    if (textSubmenu.parentNode === textEditSubmenuMount) return;
    textEditSubmenuMount.appendChild(textSubmenu);
    textSubmenu.classList.add('open');
  }

  function updateTextEditDeleteButton() {
    if (!textEditDeleteBtn) return;
    const show = textEditingReplaceIndex !== null;
    textEditDeleteBtn.classList.toggle('hidden', !show);
    textEditDeleteBtn.setAttribute('aria-hidden', show ? 'false' : 'true');
  }

  function deleteActiveCanvasTextFromEditor() {
    if (!textEditingActive || textEditingReplaceIndex === null) return;
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) {
      discardTextEditor();
      return;
    }
    const layer = frame.layers[currentLayerIndex];
    if (!layer.canvasTexts || !layer.canvasTexts[textEditingReplaceIndex]) {
      discardTextEditor();
      return;
    }
    pushUndoState();
    const dctxDel = getDrawingContext();
    const oldEnt = layer.canvasTexts[textEditingReplaceIndex];
    const bDel = measureCanvasTextBounds(oldEnt);
    eraseCanvasTextRegionOnLayer(dctxDel, bDel);
    layer.canvasTexts.splice(textEditingReplaceIndex, 1);
    discardTextEditor();
    saveLayerCanvasesToFrame();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    scheduleSaveProject();
  }

  function discardTextEditor() {
    restoreTextSubmenuToPanel();
    textEditingActive = false;
    textEditingReplaceIndex = null;
    updateTextEditDeleteButton();
    if (textEditOverlay && textEditTextarea) {
      textEditTextarea.value = '';
      textEditTextarea.style.removeProperty('color');
      textEditTextarea.style.removeProperty('background-color');
      textEditTextarea.style.removeProperty('caret-color');
      textEditOverlay.classList.add('hidden');
    }
    setCanvasCursor();
    scheduleCompositeToMain();
  }

  function showTextEditorAt(cx, cy, opts) {
    opts = opts || {};
    if (!textEditOverlay || !textEditTextarea) return;
    if (hasActiveExpandedCanvasLock()) return;
    textEditAnchorX = cx;
    textEditAnchorY = cy;
    textEditOverlayUserDragged = false;
    textEditingActive = true;
    if (opts.entry != null && opts.replaceIndex != null && Number.isInteger(opts.replaceIndex)) {
      textEditingReplaceIndex = opts.replaceIndex;
      applyTextEntryToToolbar(opts.entry);
      textEditTextarea.value = opts.entry.raw || '';
      textPendingRecentPhrase = '';
    } else {
      textEditingReplaceIndex = null;
      textEditTextarea.value = textPendingRecentPhrase || '';
      textPendingRecentPhrase = '';
    }
    mountTextSubmenuIntoOverlay();
    textEditOverlay.classList.remove('hidden');
    syncTextEditOverlayLayout();
    try {
      textEditTextarea.focus();
    } catch (e0) {}
    closeDropdowns();
    updateTextEditDeleteButton();
    setCanvasCursor();
  }

  function commitTextToCanvas() {
    if (!textEditingActive || !textEditTextarea) return;
    const raw = textEditTextarea.value;
    const frame = frames[currentFrameIndex];
    if (!frame || currentLayerIndex >= frame.layers.length) {
      discardTextEditor();
      return;
    }
    const layer = frame.layers[currentLayerIndex];
    if (!layer.canvasTexts) layer.canvasTexts = [];

    if (!String(raw).trim()) {
      if (textEditingReplaceIndex !== null && layer.canvasTexts[textEditingReplaceIndex]) {
        pushUndoState();
        const dctxDel = getDrawingContext();
        const oldEnt = layer.canvasTexts[textEditingReplaceIndex];
        const bDel = measureCanvasTextBounds(oldEnt);
        eraseCanvasTextRegionOnLayer(dctxDel, bDel);
        layer.canvasTexts.splice(textEditingReplaceIndex, 1);
        discardTextEditor();
        saveLayerCanvasesToFrame();
        compositeToMain();
        updateTimelineThumbForFrame(currentFrameIndex);
        scheduleSaveProject();
        return;
      }
      discardTextEditor();
      return;
    }

    pushUndoState();
    const dctx = getDrawingContext();
    let insertAt = null;
    const rep = textEditingReplaceIndex;
    if (rep !== null && layer.canvasTexts[rep]) {
      const oldEnt = layer.canvasTexts[rep];
      const b = measureCanvasTextBounds(oldEnt);
      eraseCanvasTextRegionOnLayer(dctx, b);
      layer.canvasTexts.splice(rep, 1);
      insertAt = rep;
    }

    drawCanvasTextBlockOnCtx(dctx, raw, textEditAnchorX, textEditAnchorY);

    const newEntry = buildCanvasTextEntryFromUi(raw);
    if (insertAt !== null) {
      layer.canvasTexts.splice(insertAt, 0, newEntry);
    } else {
      layer.canvasTexts.push(newEntry);
    }

    rememberTextPhrase(raw);
    discardTextEditor();
    saveLayerCanvasesToFrame();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    scheduleSaveProject();
  }

  function cloneCanvasTextEntryAtAnchor(ent, ax, ay) {
    return {
      anchorX: ax,
      anchorY: ay,
      raw: ent.raw,
      fontFamily: ent.fontFamily,
      size: ent.size,
      bold: ent.bold,
      italic: ent.italic,
      align: ent.align,
      outline: ent.outline,
      outlineColor: ent.outlineColor,
      fillColor: ent.fillColor,
      opacity: ent.opacity,
      letterSpacing: ent.letterSpacing,
      textPath: ent.textPath,
      pathArcDeg: ent.pathArcDeg,
      pathRotateDeg: ent.pathRotateDeg
    };
  }

  function removeCanvasTextDragDocListener(st) {
    if (st && st.docPointerUp) {
      document.removeEventListener('pointerup', st.docPointerUp, true);
      st.docPointerUp = null;
    }
  }

  function dismissCanvasTextMoveLayerBackup(st) {
    if (st && st.layerBackupCanvas) {
      try {
        st.layerBackupCanvas.width = 0;
        st.layerBackupCanvas.height = 0;
      } catch (eBk) {}
      st.layerBackupCanvas = null;
    }
  }

  function hideTextMoveEditFab() {
    if (textMoveEditFabTimer != null) {
      clearTimeout(textMoveEditFabTimer);
      textMoveEditFabTimer = null;
    }
    if (textMoveEditFab) {
      textMoveEditFab.classList.add('hidden');
      textMoveEditFab.classList.remove('text-move-edit-fab--peek');
      textMoveEditFab.removeAttribute('data-frame-idx');
      textMoveEditFab.removeAttribute('data-layer-idx');
      textMoveEditFab.removeAttribute('data-text-idx');
    }
  }

  function positionTextMoveEditFab(ent, peekOnly) {
    if (!textMoveEditFab || !canvas || !ent) return;
    const hadHidden = textMoveEditFab.classList.contains('hidden');
    if (hadHidden) {
      textMoveEditFab.classList.remove('hidden');
      textMoveEditFab.style.visibility = 'hidden';
    }
    const fabW = Math.max(18, textMoveEditFab.offsetWidth || 30);
    const fabH = Math.max(18, textMoveEditFab.offsetHeight || 30);
    if (hadHidden) {
      textMoveEditFab.style.visibility = '';
      textMoveEditFab.classList.add('hidden');
    }
    const p = getCanvasTextMoveEditFabAnchorLogical(ent);
    const cw = canvas.width || W;
    const ch = canvas.height || H;
    const wrap = canvas.parentElement;
    textMoveEditFab.style.right = 'auto';
    textMoveEditFab.style.bottom = 'auto';
    if (wrap && wrap.classList && wrap.classList.contains('canvas-wrapper')) {
      const ww = Math.max(1, wrap.clientWidth);
      const wh = Math.max(1, wrap.clientHeight);
      const sx = ww / cw;
      const sy = wh / ch;
      const inset = Math.max(2, Math.round(Math.min(fabW, fabH) * 0.22));
      const shiftL = Math.max(3, Math.round(6 * sx));
      const shiftU = Math.max(3, Math.round(5 * sy));
      let leftPx = p.lx * sx - fabW + inset - shiftL;
      let topPx = p.ly * sy - fabH + inset - shiftU;
      leftPx = Math.max(0, Math.min(ww - fabW, leftPx));
      topPx = Math.max(0, Math.min(wh - fabH, topPx));
      textMoveEditFab.style.position = 'absolute';
      textMoveEditFab.style.left = Math.round(leftPx) + 'px';
      textMoveEditFab.style.top = Math.round(topPx) + 'px';
    } else {
      const tl = canvasLogicalToClient(p.lx, p.ly);
      const inset = Math.max(2, Math.round(Math.min(fabW, fabH) * 0.22));
      const rect = canvas.getBoundingClientRect();
      const shiftL = Math.max(3, (6 / cw) * rect.width);
      const shiftU = Math.max(3, (5 / ch) * rect.height);
      let vx = tl.x - fabW + inset - shiftL;
      let vy = tl.y - fabH + inset - shiftU;
      vx = Math.max(rect.left + 1, Math.min(rect.right - fabW - 1, vx));
      vy = Math.max(rect.top + 1, Math.min(rect.bottom - fabH - 1, vy));
      textMoveEditFab.style.position = 'fixed';
      textMoveEditFab.style.left = Math.round(vx) + 'px';
      textMoveEditFab.style.top = Math.round(vy) + 'px';
    }
    textMoveEditFab.classList.remove('hidden');
    textMoveEditFab.classList.toggle('text-move-edit-fab--peek', !!peekOnly);
  }

  function armTextMoveEditFabAfterDrag(st, te) {
    if (!textMoveEditFab || !st || !te) return;
    positionTextMoveEditFab(te, false);
    textMoveEditFab.dataset.frameIdx = String(st.frameIdx);
    textMoveEditFab.dataset.layerIdx = String(st.layerIdx);
    textMoveEditFab.dataset.textIdx = String(st.textIdx);
    if (textMoveEditFabTimer != null) clearTimeout(textMoveEditFabTimer);
    textMoveEditFabTimer = setTimeout(function () {
      textMoveEditFabTimer = null;
      hideTextMoveEditFab();
    }, 5500);
  }

  function finalizeCanvasTextPointerDrag(opts) {
    opts = opts || {};
    const st = canvasTextDragState;
    if (!st || tool !== 'text') return;
    removeCanvasTextDragDocListener(st);
    hideTextMoveEditFab();
    isDrawing = false;
    flushCompositeToMain();
    const ok = st.frameIdx === currentFrameIndex && st.layerIdx === currentLayerIndex;
    const fr = frames[st.frameIdx];
    const list = ok && fr && fr.layers[st.layerIdx] ? fr.layers[st.layerIdx].canvasTexts : null;
    const te = list && list[st.textIdx];
    if (st.dragging && ok && te && st.layerBackupCanvas) {
      const lc = layerCanvases[st.layerIdx];
      const dctx = getLayerCanvasContext(lc);
      try {
        if (dctx) dctx.imageSmoothingEnabled = false;
      } catch (eFin) {}
      if (dctx) paintCanvasTextMoveDragIntoCtx(dctx, st.layerBackupCanvas, te, st.anchor0X, st.anchor0Y);
    }
    dismissCanvasTextMoveLayerBackup(st);
    canvasTextDragState = null;
    if (st.dragging && ok && te) {
      saveLayerCanvasesToFrame();
      flushCompositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
      if (opts.openEditor) {
        showTextEditorAt(te.anchorX, te.anchorY, { replaceIndex: st.textIdx, entry: te });
        return;
      }
      armTextMoveEditFabAfterDrag(st, te);
      return;
    }
    if (!st.dragging && ok && te) {
      showTextEditorAt(te.anchorX, te.anchorY, { replaceIndex: st.textIdx, entry: te });
    } else {
      flushCompositeToMain();
    }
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
      const list = getCurrentFrameObjectInstances();
      if (list.length) {
        const selected = getSelectedObjectInstance();
        const selectedHandle = selected ? objectHitTestHandle(selected, currentFrameIndex, x, y) : '';
        if (selectedHandle) {
          objectManipulating = true;
          objectManipMode = selectedHandle;
          objectManipStartX = x;
          objectManipStartY = y;
          objectManipStartInst = {
            x: selected.x, y: selected.y, scale: selected.scale, rotation: selected.rotation,
            cx: evalObjectTransformAtFrame(selected, currentFrameIndex).x,
            cy: evalObjectTransformAtFrame(selected, currentFrameIndex).y
          };
          isDrawing = true;
          return;
        }
        for (let i = list.length - 1; i >= 0; i--) {
          if (objectHitTestBody(list[i], currentFrameIndex, x, y)) {
            selectedObjectInstanceId = list[i].id;
            renderObjectInstanceSelect();
            objectManipulating = true;
            objectManipMode = 'move';
            objectManipStartX = x;
            objectManipStartY = y;
            objectManipStartInst = { x: list[i].x, y: list[i].y, scale: list[i].scale, rotation: list[i].rotation };
            isDrawing = true;
            schedulePaintCanvasPreviewOverlays();
            return;
          }
        }
      }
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

    if (tool === 'text') {
      if (e.button !== 0) return;
      if (textEditingActive) return;
      const frameT = frames[currentFrameIndex];
      if (!frameT || currentLayerIndex >= frameT.layers.length) return;
      if (x < 0 || x > W || y < 0 || y > H) return;
      const layerT = frameT.layers[currentLayerIndex];
      if (!layerT.canvasTexts) layerT.canvasTexts = [];
      const listT = layerT.canvasTexts;
      let hitIdx = -1;
      for (let ti = listT.length - 1; ti >= 0; ti--) {
        const box = measureCanvasTextBounds(listT[ti]);
        if (!box) continue;
        if (x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height) {
          hitIdx = ti;
          break;
        }
      }
      if (hitIdx >= 0) {
        hideTextMoveEditFab();
        const te = listT[hitIdx];
        canvasTextDragState = {
          frameIdx: currentFrameIndex,
          layerIdx: currentLayerIndex,
          textIdx: hitIdx,
          startX: x,
          startY: y,
          anchor0X: te.anchorX,
          anchor0Y: te.anchorY,
          pushedUndo: false,
          dragging: false
        };
        isDrawing = true;
      } else {
        showTextEditorAt(x, y);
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
      updateTimelineThumbForFrame(currentFrameIndex);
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
      /* Только пиксели слоя: надписи не меняются; так надёжнее, чем снимок с canvasTexts (не ломается из‑за редких битых записей). */
      saveLayerCanvasesToFrame();
      pushUndoState();
      const dctx = getDrawingContext();
      const tolSq = getRemoveBgToleranceSq();
      if (getRemoveBgModeAll()) {
        replaceColorWithTransparentGlobally(dctx, pixel[0], pixel[1], pixel[2], tolSq);
      } else {
        floodFillToTransparent(dctx, px, py, tolSq);
      }
      saveLayerCanvasesToFrame();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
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
      if (cutShapeKind === 'lasso') {
        cutLassoPoints = [[x, y]];
        drawCutLassoPreview();
      } else {
        clearPreview();
      }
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
    if (objectManipulating && tool === 'pick') {
      const inst = getSelectedObjectInstance();
      if (!inst || !objectManipStartInst) return;
      if (objectManipMode === 'move') {
        inst.x = objectManipStartInst.x + (x - objectManipStartX);
        inst.y = objectManipStartInst.y + (y - objectManipStartY);
      } else if (objectManipMode === 'scale') {
        const cx = evalObjectTransformAtFrame(inst, currentFrameIndex).x;
        const cy = evalObjectTransformAtFrame(inst, currentFrameIndex).y;
        const d0 = Math.hypot(objectManipStartX - cx, objectManipStartY - cy) || 1;
        const d1 = Math.hypot(x - cx, y - cy) || 1;
        inst.scale = Math.max(0.1, Math.min(4, objectManipStartInst.scale * (d1 / d0)));
      } else if (objectManipMode === 'rotate') {
        const cx = objectManipStartInst.cx;
        const cy = objectManipStartInst.cy;
        const a0 = Math.atan2(objectManipStartY - cy, objectManipStartX - cx);
        const a1 = Math.atan2(y - cy, x - cx);
        inst.rotation = objectManipStartInst.rotation + ((a1 - a0) * 180 / Math.PI);
      }
      const k = ensureObjectKeyAtCurrentFrame(inst);
      if (k) {
        k.x = inst.x;
        k.y = inst.y;
        k.scale = inst.scale;
        k.rotation = inst.rotation;
        k.opacity = clamp01(inst.opacity, 1);
      }
      renderObjectInstanceControls();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      schedulePaintCanvasPreviewOverlays();
      return;
    }
    lastPointerX = x;
    lastPointerY = y;
    if (tool === 'text') setCanvasCursor();
    if (tool === 'text' && isDrawing && canvasTextDragState) {
      const st = canvasTextDragState;
      if (st.frameIdx !== currentFrameIndex || st.layerIdx !== currentLayerIndex) {
        dismissCanvasTextMoveLayerBackup(st);
        canvasTextDragState = null;
        isDrawing = false;
        hideTextMoveEditFab();
        scheduleCompositeToMain();
        return;
      }
      const dx = x - st.startX;
      const dy = y - st.startY;
      const TEXT_DRAG_PX = 6;
      if (!st.dragging && Math.hypot(dx, dy) >= TEXT_DRAG_PX) {
        st.dragging = true;
        if (!st.pushedUndo) {
          pushUndoStateWithCanvasTexts();
          st.pushedUndo = true;
        }
      }
      if (st.dragging) {
        const fr = frames[currentFrameIndex];
        if (!fr || st.layerIdx >= fr.layers.length) return;
        const list = fr.layers[st.layerIdx].canvasTexts;
        if (!list || st.textIdx >= list.length) return;
        const ent = list[st.textIdx];
        const layerCanvas = layerCanvases[st.layerIdx];
        if (!st.layerBackupCanvas) {
          st.layerBackupCanvas = cloneCanvas(layerCanvas);
        }
        ent.anchorX = st.anchor0X + dx;
        ent.anchorY = st.anchor0Y + dy;
        scheduleCompositeToMain();
        positionTextMoveEditFab(ent, false);
        if (textMoveEditFab) {
          textMoveEditFab.dataset.frameIdx = String(st.frameIdx);
          textMoveEditFab.dataset.layerIdx = String(st.layerIdx);
          textMoveEditFab.dataset.textIdx = String(st.textIdx);
        }
        if (textMoveEditFabTimer != null) {
          clearTimeout(textMoveEditFabTimer);
          textMoveEditFabTimer = null;
        }
      }
      return;
    }
    if (tool === 'cut' && isDrawing && cutShapeKind !== 'lasso' && typeof e.buttons === 'number' && (e.buttons & 1) === 0) {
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
        clearBitmapPickContour();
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
      if (cutShapeKind === 'lasso') {
        const last = cutLassoPoints[cutLassoPoints.length - 1];
        if (!last || Math.hypot(x - last[0], y - last[1]) > 1.5) {
          cutLassoPoints.push([x, y]);
          drawCutLassoPreview();
        }
        return;
      }
      const cutPreviewKind = cutShapeKind === 'ellipse' ? 'ellipse' : (cutShapeKind === 'star' ? 'star' : 'rect');
      drawPreviewShape(cutPreviewKind, shapeStartX, shapeStartY, x, y);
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
    if (canvasTextDragState && tool === 'text') {
      finalizeCanvasTextPointerDrag({});
      return;
    }
    if (objectManipulating) {
      objectManipulating = false;
      objectManipMode = '';
      objectManipStartInst = null;
      isDrawing = false;
      scheduleSaveProject();
      schedulePaintCanvasPreviewOverlays();
      return;
    }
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
      isDrawing = false;
      const { x, y } = getRelativeCoords(e);
      if (cutShapeKind === 'lasso') {
        const last = cutLassoPoints[cutLassoPoints.length - 1];
        if (!last || Math.hypot(x - last[0], y - last[1]) > 1.5) {
          cutLassoPoints.push([x, y]);
        }
        if (cutLassoPoints.length < 3) {
          showSurpriseToast('Обведи контур: нужно хотя бы три точки; отпусти кнопку мыши, чтобы замкнуть область.', 'shape-left');
          cutLassoPoints = [];
          clearPreview();
          return;
        }
        const bb = bboxOfPoints(cutLassoPoints, 2);
        let sx = Math.floor(bb.minX);
        let sy = Math.floor(bb.minY);
        let w = Math.ceil(bb.maxX) - sx;
        let h = Math.ceil(bb.maxY) - sy;
        if (sx < 0) {
          w += sx;
          sx = 0;
        }
        if (sy < 0) {
          h += sy;
          sy = 0;
        }
        if (sx + w > W) w = W - sx;
        if (sy + h > H) h = H - sy;
        const poly = cutLassoPoints;
        cutLassoPoints = [];
        const polyLocal = poly.map(function (p) {
          return [p[0] - sx, p[1] - sy];
        });
        const lassoMask = rasterizePolygonMaskLocal(w, h, polyLocal);
        finishCutWithMask(sx, sy, w, h, function (i, j) {
          if (i < 0 || j < 0 || i >= w || j >= h) return false;
          return lassoMask[j * w + i] !== 0;
        }, polyLocal);
        return;
      }
      const x0 = Math.min(shapeStartX, x);
      const x1 = Math.max(shapeStartX, x);
      const y0 = Math.min(shapeStartY, y);
      const y1 = Math.max(shapeStartY, y);
      const sx = Math.floor(x0);
      const sy = Math.floor(y0);
      const w = Math.max(1, Math.floor(x1 - x0));
      const h = Math.max(1, Math.floor(y1 - y0));
      let isInside;
      if (cutShapeKind === 'ellipse') {
        isInside = makeEllipseInsideFn(w, h);
      } else if (cutShapeKind === 'star') {
        const starMask = buildFivePointStarMask(w, h);
        isInside = function (i, j) {
          if (i < 0 || j < 0 || i >= w || j >= h) return false;
          return starMask[j * w + i] !== 0;
        };
      } else {
        isInside = function () { return true; };
      }
      finishCutWithMask(sx, sy, w, h, isInside);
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

  if (textMoveEditFab) {
    textMoveEditFab.addEventListener('mousedown', function (ev) {
      ev.stopPropagation();
    });
    textMoveEditFab.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (canvasTextDragState && tool === 'text') {
        finalizeCanvasTextPointerDrag({ openEditor: true });
        return;
      }
      const f = parseInt(textMoveEditFab.dataset.frameIdx, 10);
      const l = parseInt(textMoveEditFab.dataset.layerIdx, 10);
      const t = parseInt(textMoveEditFab.dataset.textIdx, 10);
      if (!Number.isFinite(f) || !Number.isFinite(l) || !Number.isFinite(t)) return;
      if (f !== currentFrameIndex || l !== currentLayerIndex) return;
      const fr = frames[f];
      const list = fr && fr.layers[l] ? fr.layers[l].canvasTexts : null;
      const te = list && list[t];
      if (!te) return;
      hideTextMoveEditFab();
      showTextEditorAt(te.anchorX, te.anchorY, { replaceIndex: t, entry: te });
    });
  }

  // --- Инструменты и кисть ---
  brushSize.addEventListener('input', () => {
    brushSizeValue.textContent = brushSize.value;
    broadcastExpandedCanvasFrame(false);
    if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
    syncPendingShapeStrokeWidthFromBrush();
  });
  if (brushOpacityInput) {
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'focus', 'change'].forEach(function (evtName) {
      brushOpacityInput.addEventListener(evtName, function () {
        showBrushOpacityHint();
        if (frameHasBackgroundImage()) pulseBrushOpacityHint();
      });
    });
    brushOpacityInput.addEventListener('input', function () {
      showBrushOpacityHint();
      if (frameHasBackgroundImage()) pulseBrushOpacityHint();
      updateBrushOpacityValueLabel();
      if (tool === 'pick') {
        const inst = getSelectedObjectInstance();
        if (inst) {
          inst.opacity = getBrushOpacity();
          const k = ensureObjectKeyAtCurrentFrame(inst);
          if (k) k.opacity = inst.opacity;
          compositeToMain();
          updateTimelineThumbForFrame(currentFrameIndex);
          scheduleSaveProject();
          return;
        }
      }
      broadcastExpandedCanvasFrame(false);
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
      if (shapePendingMove && tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap') refreshPendingShapePreview();
      if (textEditingActive) scheduleCompositeToMain();
    });
    ['blur', 'pointerup', 'mouseup', 'touchend'].forEach(function (evtName) {
      brushOpacityInput.addEventListener(evtName, function () {
        scheduleHideBrushOpacityHint(1700);
      });
    });
  }
  if (brushOpacityTitleEl) {
    brushOpacityTitleEl.addEventListener('mouseenter', function () {
      showBrushOpacityHint();
      if (frameHasBackgroundImage()) pulseBrushOpacityHint();
    });
    brushOpacityTitleEl.addEventListener('mouseleave', function () {
      scheduleHideBrushOpacityHint(1200);
    });
    brushOpacityTitleEl.addEventListener('click', function () {
      showBrushOpacityHint();
      if (frameHasBackgroundImage()) pulseBrushOpacityHint();
    });
  }
  if (brushOpacityGroupEl) {
    brushOpacityGroupEl.addEventListener('mouseleave', function () {
      scheduleHideBrushOpacityHint(1200);
    });
  }
  if (brushOpacityScopeHintEl) {
    brushOpacityScopeHintEl.addEventListener('mouseenter', function () {
      showBrushOpacityHint();
    });
    brushOpacityScopeHintEl.addEventListener('mouseleave', function () {
      scheduleHideBrushOpacityHint(1200);
    });
  }
  if (btnOpenBgFromBrushHint) {
    btnOpenBgFromBrushHint.addEventListener('click', function () {
      if (backgroundDetails) backgroundDetails.open = true;
      if (objectLibraryDetails) objectLibraryDetails.open = false;
      if (bgOpacityInput) {
        bgOpacityInput.focus();
        try { bgOpacityInput.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      } else if (backgroundDetails) {
        try { backgroundDetails.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e2) {}
      }
      showExportStatus('Открыт правый блок «Фон». Здесь меняется непрозрачность фона.', 'success');
    });
  }
  if (brushColor) {
    brushColor.addEventListener('input', function () {
      broadcastExpandedCanvasFrame(false);
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
      if (textEditingActive) {
        applyTextEditTextareaInkPreview();
        scheduleCompositeToMain();
      }
    });
    brushColor.addEventListener('change', function () {
      broadcastExpandedCanvasFrame(false);
      if (tool === 'pen' || tool === 'eraser') schedulePaintCanvasPreviewOverlays();
      if (textEditingActive) {
        applyTextEditTextareaInkPreview();
        scheduleCompositeToMain();
      }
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
      const inst = getSelectedObjectInstance();
      if (inst) {
        const h = objectHitTestHandle(inst, currentFrameIndex, lastPointerX, lastPointerY);
        if (h === 'scale') { canvas.style.cursor = 'nwse-resize'; return; }
        if (h === 'rotate') { canvas.style.cursor = 'crosshair'; return; }
        if (objectHitTestBody(inst, currentFrameIndex, lastPointerX, lastPointerY)) { canvas.style.cursor = 'move'; return; }
      }
      canvas.style.cursor = 'pointer';
      return;
    }
    if (shouldShowBrushCursorRing()) {
      canvas.style.cursor = 'none';
      return;
    }
    if (tool === 'text') {
      if (textEditingActive) {
        canvas.style.cursor = 'default';
        return;
      }
      const frameT = frames[currentFrameIndex];
      const layerT = frameT && frameT.layers[currentLayerIndex];
      const listT = layerT && layerT.canvasTexts;
      if (listT && listT.length) {
        const lx = lastPointerX;
        const ly = lastPointerY;
        for (let ti = listT.length - 1; ti >= 0; ti--) {
          const box = measureCanvasTextBounds(listT[ti]);
          if (!box) continue;
          if (lx >= box.left && lx <= box.left + box.width && ly >= box.top && ly <= box.top + box.height) {
            canvas.style.cursor = 'grab';
            return;
          }
        }
      }
      canvas.style.cursor = 'text';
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

  const toolButtonsRadialHost = document.querySelector('.panel-left .tool-buttons');
  const MIMI_RADIAL_ORDER = ['shape', 'pen', 'fill', 'text', 'removeBg', 'cut', 'eraser', 'pipette', 'pick', 'pickScan'];

  function updateMimiRadialToolLayout() {
    if (!toolButtonsRadialHost) return;
    var useRadial = document.body && document.body.classList.contains('mimi-tools-compact-radial');
    var wraps = toolButtonsRadialHost.querySelectorAll(':scope > .tool-wrap');
    if (!useRadial) {
      wraps.forEach(function (w) {
        w.classList.remove('mimi-radial-center', 'mimi-radial-orbit');
        w.style.removeProperty('--mimi-orbit-deg');
      });
      return;
    }
    var activeKey = tool;
    var visibleOrbitKeys = MIMI_RADIAL_ORDER.filter(function (k) {
      if (k === activeKey) return false;
      var el = toolButtonsRadialHost.querySelector('[data-mimi-radial-key="' + k + '"]');
      if (!el || el.classList.contains('hidden')) return false;
      return true;
    });
    var step = visibleOrbitKeys.length ? 360 / visibleOrbitKeys.length : 0;
    wraps.forEach(function (w) {
      w.classList.remove('mimi-radial-center', 'mimi-radial-orbit');
      w.style.removeProperty('--mimi-orbit-deg');
    });
    for (var wi = 0; wi < wraps.length; wi++) {
      var wrap = wraps[wi];
      if (wrap.classList.contains('hidden')) continue;
      var key = wrap.getAttribute('data-mimi-radial-key');
      if (!key) continue;
      if (key === activeKey) {
        wrap.classList.add('mimi-radial-center');
      } else {
        var idx = visibleOrbitKeys.indexOf(key);
        if (idx >= 0) {
          wrap.classList.add('mimi-radial-orbit');
          wrap.style.setProperty('--mimi-orbit-deg', -90 + step * idx + 'deg');
        }
      }
    }
  }

  function setToolActiveStates() {
    if (textEditingActive && tool !== 'text') {
      discardTextEditor();
    }
    if (tool !== 'pick') pickScanRegions = [];
    var editingVectorShape = tool === 'shape' && shapeKind !== 'curve' && shapeKind !== 'bitmap';
    var editingBitmapPick = tool === 'pick' && shapeKind === 'bitmap';
    if (shapePendingMove && !(editingVectorShape || editingBitmapPick)) {
      commitPendingShape();
    }
    if ((tool !== 'shape' || shapeKind !== 'curve') && !shapePendingMove && !(tool === 'cut' && isDrawing)) {
      curveState = '';
      clearPreview();
      hideCurveApplyBar();
      hideCurveInstructionToast();
    }
    [toolBrushMain, toolShapeMain, toolFill, toolTextMain, toolRemoveBg, toolCutMain, toolEraser, toolPipette, toolPick].forEach(function (btn) {
      if (btn) btn.classList.remove('active');
    });
    if (tool === 'pen' && toolBrushMain) toolBrushMain.classList.add('active');
    if (tool === 'shape' && toolShapeMain) toolShapeMain.classList.add('active');
    if (tool === 'pick' && toolPick) toolPick.classList.add('active');
    /* Только обёртка: не дублировать .hidden на кнопке — иначе при «Руке» кнопка могла оставаться скрытой при открытом слоте */
    if (toolWrapPickScan) toolWrapPickScan.classList.toggle('hidden', tool !== 'pick');
    if (btnPickScanAll) btnPickScanAll.classList.remove('hidden');
    if (pickToolHintEl) {
      var onPickTool = tool === 'pick';
      pickToolHintEl.classList.toggle('hidden', !onPickTool);
      if (onPickTool && pickToolHintEl.tagName === 'DETAILS') {
        var pickIdleBody = pickToolHintEl.querySelector('.pick-hint-body-idle');
        var pickBusyBody = pickToolHintEl.querySelector('.pick-hint-body-busy');
        if (pickIdleBody && pickBusyBody) {
          pickIdleBody.classList.toggle('hidden', shapePendingMove);
          pickBusyBody.classList.toggle('hidden', !shapePendingMove);
        }
        /* В покое блок открыт — текст снова заметен; при активном выделении свёрнуто, чтобы не дублировать панель над холстом */
        if (shapePendingMove) pickToolHintEl.removeAttribute('open');
        else pickToolHintEl.setAttribute('open', '');
      }
    }
    if (btnPickScanAll) btnPickScanAll.classList.toggle('pick-scan-attention', tool === 'pick' && !shapePendingMove);
    if (toolWrapPickScan) toolWrapPickScan.classList.toggle('pick-scan-attention-wrap', tool === 'pick' && !shapePendingMove);
    if (pipetteToolHintEl) {
      var showPipetteHint = tool === 'pipette';
      pipetteToolHintEl.classList.toggle('hidden', !showPipetteHint);
      if (showPipetteHint && pipetteToolHintEl.tagName === 'DETAILS') pipetteToolHintEl.removeAttribute('open');
    }
    if (removeBgOptions) removeBgOptions.classList.toggle('hidden', !(tool === 'removeBg' && removeBgOptionsOpen));
    if (cutModeBar) {
      const cutModeVal = getCutMode();
      cutModeBar.querySelectorAll('.cut-mode-btn').forEach(function (b) {
        const on = b.getAttribute('data-cut-mode') === cutModeVal;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if (shapeFillStrokeBtn) shapeFillStrokeBtn.classList.toggle('active', shapeFillMode === 'stroke');
    if (shapeFillFillBtn) shapeFillFillBtn.classList.toggle('active', shapeFillMode === 'fill' || shapeFillMode === 'fillOnly');
    if (tool === 'fill' && toolFill) toolFill.classList.add('active');
    if (tool === 'text' && toolTextMain) toolTextMain.classList.add('active');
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
    if (tool === 'cut' && toolCutMain) toolCutMain.classList.add('active');
    updateCutToolGlyph();
    if (cutSubmenu) {
      cutSubmenu.querySelectorAll('[data-cut-shape]').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-cut-shape') === cutShapeKind);
      });
    }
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
    if (toolBrushMain) {
      toolBrushMain.setAttribute('data-draw-mode', drawMode);
      var brushModeLabel = drawMode === 'brush' ? 'Кисть' : drawMode === 'pencil' ? 'Карандаш' : 'Ручка';
      toolBrushMain.setAttribute('title', brushModeLabel + ' — выбрать тип');
      toolBrushMain.setAttribute('aria-label', 'Инструмент рисования: ' + brushModeLabel);
      toolBrushMain.querySelectorAll('.tool-brush-mode-svg').forEach(function (svg) {
        svg.classList.toggle('hidden', svg.getAttribute('data-mode') !== drawMode);
      });
    }
    if (shapeSubmenu) {
      var baseShapeKind = shapeKind === 'rectRounded' ? 'rect' : (shapeKind === 'triangleRounded' ? 'triangle' : shapeKind);
      shapeSubmenu.querySelectorAll('.tool-dropdown-item-shape').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-shape') === baseShapeKind);
      });
    }
    if (shapeKindVariants) {
      var baseShape = shapeKind === 'rect' || shapeKind === 'rectRounded' ? 'rect' : (shapeKind === 'triangle' || shapeKind === 'triangleRounded' ? 'triangle' : '');
      if (shapeSubmenu && shapeSubmenu.classList.contains('open') && baseShape) {
        shapeKindVariants.classList.remove('hidden');
        shapeKindVariants.setAttribute('data-base-shape', baseShape);
      } else if (!shapeSubmenu || !shapeSubmenu.classList.contains('open')) {
        shapeKindVariants.classList.add('hidden');
        shapeKindVariants.removeAttribute('data-base-shape');
      }
      shapeKindVariants.querySelectorAll('.shape-kind-variant-btn').forEach(function (el) {
        var variant = el.getAttribute('data-shape-variant') || '';
        var belongs = !baseShape || variant.indexOf(baseShape) === 0;
        el.classList.toggle('hidden', !belongs);
        el.classList.toggle('active', variant === shapeKind);
      });
    }
    paintCanvasPreviewOverlays();
    if (toolShapeLabel) {
      var shapeStroke = { rect: '\u25A2', rectRounded: '\u25A2', ellipse: '\u25EF', line: '\u2215', triangle: '\u25B3', triangleRounded: '\u25B3', star: '\u2606', starVertical: '\u2726', starMany: '\u2734', heart: '\u2661', arrow: '\u2192', arrow3d: '\u27A4', polygon: '\u2B21', curve: '\u223F' };
      var shapeFill = { rect: '\u25A3', rectRounded: '\u25A3', ellipse: '\u2B24', line: '\u2215', triangle: '\u25B2', triangleRounded: '\u25B2', star: '\u2605', starVertical: '\u2726', starMany: '\u2734', heart: '\u2665', arrow: '\u2192', arrow3d: '\u27A4', polygon: '\u2B22', curve: '\u223F' };
      var symbols = (shapeFillMode === 'fill' || shapeFillMode === 'fillOnly') ? shapeFill : shapeStroke;
      toolShapeLabel.textContent = symbols[shapeKind] || shapeStroke.rect;
    }
    if (brushColorSwatch) brushColorSwatch.classList.toggle('shape-color-attention', tool === 'shape' || tool === 'text');
    updateBrushOpacityValueLabel();
    setCanvasCursor();
    broadcastExpandedCanvasFrame(false);
    updateMimiRadialToolLayout();
  }

  function closeDropdowns() {
    if (brushSubmenu) brushSubmenu.classList.remove('open');
    if (shapeSubmenu) shapeSubmenu.classList.remove('open');
    if (cutSubmenu) cutSubmenu.classList.remove('open');
    if (textSubmenu && !(textEditOverlay && textEditOverlay.contains(textSubmenu))) {
      textSubmenu.classList.remove('open');
    }
    if (shapeKindVariants) {
      shapeKindVariants.classList.add('hidden');
      shapeKindVariants.removeAttribute('data-base-shape');
    }
  }

  if (toolBrushMain) {
    toolBrushMain.addEventListener('click', function (ev) {
      ev.stopPropagation();
      tool = 'pen';
      if (shapeSubmenu) shapeSubmenu.classList.remove('open');
      if (textSubmenu) textSubmenu.classList.remove('open');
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
      if (textSubmenu) textSubmenu.classList.remove('open');
      shapeSubmenu.classList.toggle('open');
      setToolActiveStates();
    });
  }
  if (shapeSubmenu) {
    shapeSubmenu.querySelectorAll('.tool-dropdown-item-shape').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
        tool = 'shape';
        var nextShape = el.getAttribute('data-shape') || 'rect';
        if (nextShape === 'rect' || nextShape === 'triangle') {
          if (shapeKindVariants) {
            shapeKindVariants.classList.remove('hidden');
            shapeKindVariants.setAttribute('data-base-shape', nextShape);
          }
          return;
        }
        if (shapeKindVariants) {
          shapeKindVariants.classList.add('hidden');
          shapeKindVariants.removeAttribute('data-base-shape');
        }
        shapeKind = nextShape;
        /* меню не закрываем — остаётся одно цельное меню до выбора Контур/Заливка */
        setToolActiveStates();
      });
    });
  }
  if (shapeKindVariants) {
    shapeKindVariants.querySelectorAll('.shape-kind-variant-btn').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
        tool = 'shape';
        shapeKind = el.getAttribute('data-shape-variant') || 'rect';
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
      tool = 'removeBg';
      /* Не сворачивать панель повторным кликом — иначе кажется, что «инструмент отвечает по-разному», а длинный title браузера выглядит как второй тултип */
      removeBgOptionsOpen = true;
      closeDropdowns();
      setToolActiveStates();
    });
  }
  if (removeBgToleranceInput && removeBgToleranceValueEl) {
    removeBgToleranceInput.addEventListener('input', function () {
      removeBgToleranceValueEl.textContent = removeBgToleranceInput.value;
    });
  }
  if (toolCutMain) {
    toolCutMain.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
      tool = 'cut';
      if (brushSubmenu) brushSubmenu.classList.remove('open');
      if (shapeSubmenu) shapeSubmenu.classList.remove('open');
      if (textSubmenu) textSubmenu.classList.remove('open');
      if (cutSubmenu) cutSubmenu.classList.toggle('open');
      setToolActiveStates();
    });
  }
  if (toolTextMain) {
    toolTextMain.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
      tool = 'text';
      if (brushSubmenu) brushSubmenu.classList.remove('open');
      if (shapeSubmenu) shapeSubmenu.classList.remove('open');
      if (cutSubmenu) cutSubmenu.classList.remove('open');
      if (textSubmenu) textSubmenu.classList.toggle('open');
      setToolActiveStates();
    });
  }
  if (textFontSizeInput && textFontSizeValueEl) {
    textFontSizeInput.addEventListener('input', function () {
      textFontSizeValueEl.textContent = textFontSizeInput.value;
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textLetterSpacingInput && textLetterSpacingValueEl) {
    textLetterSpacingInput.addEventListener('input', function () {
      textLetterSpacingValueEl.textContent = textLetterSpacingInput.value;
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textFontFamily) {
    textFontFamily.addEventListener('change', function () {
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textStyleBoldBtn) {
    textStyleBoldBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      textStyleBoldBtn.classList.toggle('active');
      textStyleBoldBtn.setAttribute('aria-pressed', textStyleBoldBtn.classList.contains('active') ? 'true' : 'false');
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textStyleItalicBtn) {
    textStyleItalicBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      textStyleItalicBtn.classList.toggle('active');
      textStyleItalicBtn.setAttribute('aria-pressed', textStyleItalicBtn.classList.contains('active') ? 'true' : 'false');
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  document.querySelectorAll('.text-align-btn').forEach(function (btn) {
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      document.querySelectorAll('.text-align-btn').forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  });
  if (textOutlineEnable && textOutlineColorWrap) {
    textOutlineEnable.addEventListener('change', function () {
      textOutlineColorWrap.classList.toggle('hidden', !textOutlineEnable.checked);
      if (textEditingActive) scheduleCompositeToMain();
    });
  }
  if (textOutlineColor) {
    textOutlineColor.addEventListener('input', function () {
      if (textEditingActive) scheduleCompositeToMain();
    });
  }
  if (textPathModeSelect) {
    textPathModeSelect.addEventListener('change', function () {
      updateTextPathAuxVisibility();
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textPathArcDegInput && textPathArcValueEl) {
    textPathArcDegInput.addEventListener('input', function () {
      textPathArcValueEl.textContent = String(clampPathArcDeg(parseInt(textPathArcDegInput.value, 10)));
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textPathRotateDegInput && textPathRotateValueEl) {
    textPathRotateDegInput.addEventListener('input', function () {
      textPathRotateValueEl.textContent = String(clampPathRotateDeg(parseInt(textPathRotateDegInput.value, 10)));
      if (textEditingActive) syncTextEditOverlayLayout();
    });
  }
  if (textEditOverlay) {
    textEditOverlay.addEventListener('mousedown', function (ev) {
      ev.stopPropagation();
    });
  }
  function endTextEditOverlayDrag(ev) {
    if (!textEditDragActive || (ev && ev.pointerId !== textEditDragPid)) return;
    textEditDragActive = false;
    textEditDragPid = null;
    if (textEditDragHandle && ev) {
      try {
        textEditDragHandle.releasePointerCapture(ev.pointerId);
      } catch (eRel) {}
    }
    if (textEditingActive) clampTextEditOverlayToViewport();
  }
  if (textEditDragHandle && textEditOverlay) {
    textEditDragHandle.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0) return;
      if (!textEditingActive) return;
      ev.preventDefault();
      ev.stopPropagation();
      textEditDragActive = true;
      textEditDragPid = ev.pointerId;
      const br = textEditOverlay.getBoundingClientRect();
      textEditDragOx = ev.clientX;
      textEditDragOy = ev.clientY;
      textEditDragOl = br.left;
      textEditDragOt = br.top;
      try {
        textEditDragHandle.setPointerCapture(ev.pointerId);
      } catch (eCap) {}
    });
    textEditDragHandle.addEventListener('pointermove', function (ev) {
      if (!textEditDragActive || ev.pointerId !== textEditDragPid) return;
      const dx = ev.clientX - textEditDragOx;
      const dy = ev.clientY - textEditDragOy;
      if (Math.abs(dx) + Math.abs(dy) > 2) textEditOverlayUserDragged = true;
      textEditOverlay.style.left = Math.round(textEditDragOl + dx) + 'px';
      textEditOverlay.style.top = Math.round(textEditDragOt + dy) + 'px';
    });
    textEditDragHandle.addEventListener('pointerup', endTextEditOverlayDrag);
    textEditDragHandle.addEventListener('pointercancel', endTextEditOverlayDrag);
    textEditDragHandle.addEventListener('lostpointercapture', function (ev) {
      if (textEditDragActive && ev.pointerId === textEditDragPid) endTextEditOverlayDrag(null);
    });
  }
  if (textEditApplyBtn) {
    textEditApplyBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      commitTextToCanvas();
    });
  }
  if (textEditCancelBtn) {
    textEditCancelBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      discardTextEditor();
    });
  }
  if (textEditDeleteBtn) {
    textEditDeleteBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      deleteActiveCanvasTextFromEditor();
    });
  }
  if (textEditTextarea) {
    textEditTextarea.addEventListener('input', function () {
      if (textEditingActive) scheduleCompositeToMain();
    });
    textEditTextarea.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        discardTextEditor();
        return;
      }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault();
        commitTextToCanvas();
      }
    });
  }
  window.addEventListener('resize', function () {
    if (textEditingActive) syncTextEditOverlayLayout();
  });
  renderTextRecentList();
  updateTextPathAuxVisibility();
  if (cutSubmenu) {
    cutSubmenu.querySelectorAll('[data-cut-shape]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
        tool = 'cut';
        cutShapeKind = el.getAttribute('data-cut-shape') || 'rect';
        updateCutToolGlyph();
        closeDropdowns();
        setToolActiveStates();
      });
    });
  }
  if (cutModeBar) {
    cutModeBar.querySelectorAll('.cut-mode-btn').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (shapePendingMove && shapeKind === 'bitmap') commitPendingShape();
        tool = 'cut';
        cutModeBar.querySelectorAll('.cut-mode-btn').forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        setToolActiveStates();
      });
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
      if (tool !== 'pick' || shapePendingMove) {
        if (shapePendingMove) showSurpriseToast('Сначала нажми <strong>«Зафиксировать»</strong> или <strong>«Отмена»</strong> для текущего выделения.', 'shape-left');
        return;
      }
      openPickScanConfirmModal();
    });
  }
  if (pickScanConfirmOk) {
    pickScanConfirmOk.addEventListener('click', function () {
      closePickScanConfirmModal();
      runPickScanAllRegions();
    });
  }
  if (pickScanConfirmCancel) {
    pickScanConfirmCancel.addEventListener('click', closePickScanConfirmModal);
  }
  if (pickScanConfirmModal) {
    pickScanConfirmModal.addEventListener('click', function (ev) {
      if (ev.target === pickScanConfirmModal) closePickScanConfirmModal();
    });
  }
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('.tool-dropdown-wrap') && !ev.target.closest('#text-edit-overlay')) closeDropdowns();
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
  window.addEventListener('mimimitr-tools-layout-changed', function () {
    updateMimiRadialToolLayout();
    schedulePositionFillToolExtra();
  });
  window.addEventListener('resize', function () {
    updateMimiRadialToolLayout();
  });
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

  document.addEventListener(
    'click',
    function (ev) {
      const t = ev.target && ev.target.closest ? ev.target.closest('#btn-undo, #btn-redo') : null;
      if (!t || t.disabled) return;
      ev.preventDefault();
      if (t.id === 'btn-redo') redo();
      else undo();
    },
    false
  );
  updateUndoButtonState();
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
    var savedContour = bitmapPickContourLocal ? bitmapPickContourLocal.map(function (p) { return [p[0], p[1]]; }) : null;
    var savedContourW = bitmapPickContourDimW;
    var savedContourH = bitmapPickContourDimH;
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
      if (savedContour && blobClone && blobClone.width === savedContourW && blobClone.height === savedContourH) {
        bitmapPickContourLocal = savedContour;
        bitmapPickContourDimW = savedContourW;
        bitmapPickContourDimH = savedContourH;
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
    updateTimelineActiveOnly();
    if (frames.length > TIMELINE_ACCORDION_THRESHOLD) {
      requestAnimationFrame(function () {
        requestAnimationFrame(scrollTimelineActiveThumbIntoView);
      });
    }
    renderLayersList();
    updatePlayhead();
    if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
    updateUndoButtonState();
    updateInsertPrevButtonState();
    updateBackgroundControlsForCurrentFrame();
    renderObjectInstanceSelect();
  }

  function addFrame() {
    saveLayerCanvasesToFrame();
    const prev = frames[currentFrameIndex];
    const layerCount = prev ? prev.layers.length : 1;
    const newLayers = [];
    for (let i = 0; i < layerCount; i++) {
      newLayers.push(createLayer(prev ? prev.layers[i].name : 'Слой ' + (i + 1)));
    }
    frames.push(createFrame(newLayers));
    currentFrameIndex = frames.length - 1;
    ensureLayerCanvases();
    compositeToMain();
    appendLastFrameThumbToTimeline();
    renderLayersList();
    updatePlayhead();
    if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
    updateInsertPrevButtonState();
    if (isChildTheme()) {
      var n = frames.length;
      if (n === 3) showSurpriseToast('Уже 3 кадра! Здорово!');
      else if (n === 5) showSurpriseToast('Пять кадров! Супер!');
      else if (n === 10) showSurpriseToast('Десять кадров! Ты молодец!');
    }
    updateBackgroundControlsForCurrentFrame();
    renderObjectInstanceSelect();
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
      currFrame.layers[i].canvasTexts = cloneCanvasTextsArray(prevFrame.layers[i].canvasTexts);
    }
    currFrame.background = prevFrame.background ? cloneBackground(prevFrame.background) : null;
    currFrame.objectInstances = Array.isArray(prevFrame.objectInstances)
      ? prevFrame.objectInstances.map(function (inst) {
          const ninst = normalizeObjectInstance(inst);
          return ninst ? {
            id: ninst.id,
            sourceKind: ninst.sourceKind,
            sourceId: ninst.sourceId,
            name: ninst.name,
            x: ninst.x,
            y: ninst.y,
            scale: ninst.scale,
            rotation: ninst.rotation,
            opacity: ninst.opacity,
            keyframes: Array.isArray(ninst.keyframes)
              ? ninst.keyframes.map(function (k) { return { frame: k.frame, x: k.x, y: k.y, scale: k.scale, rotation: k.rotation, opacity: k.opacity }; })
              : []
          } : null;
        }).filter(Boolean)
      : [];
    currFrame.keyLabel = prevFrame.keyLabel || '';
    ensureLayerCanvases();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    updateTimelineActiveOnly();
    renderObjectInstanceSelect();
    updateBackgroundControlsForCurrentFrame();
    scheduleSaveProject();
  }

  function updateInsertPrevButtonState() {
    if (btnInsertPrevFrame) btnInsertPrevFrame.disabled = currentFrameIndex === 0;
  }

  function clearCurrentFrame() {
    const frame = frames[currentFrameIndex];
    if (!frame) return;
    if (frames.length === 0) return;
    clearFrameRedoForCurrent();
    let snap = null;
    try {
      snap = captureFullFrameUndoSnapshot();
    } catch (eClearSnap) {
      snap = null;
    }
    if (snap) {
      const list = getFrameUndoList();
      list.push({ kind: 'frame', snap: snap });
      trimFrameUndoList(list);
    }
    for (let i = 0; i < frame.layers.length; i++) {
      frame.layers[i].imageData = null;
      frame.layers[i].canvasTexts = [];
    }
    frame.objectInstances = [];
    selectedObjectInstanceId = null;
    ensureLayerCanvases();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    updateTimelineActiveOnly();
    renderObjectInstanceSelect();
    updateUndoButtonState();
    scheduleSaveProject();
  }

  /** Размер миниатюры на ленте кадров (композит сразу в этом размере — без полного W×H). */
  var TIMELINE_THUMB_W = 80;
  var TIMELINE_THUMB_H = 45;

  /**
   * Скомпоновать кадр в canvas. Без thumbW/thumbH — полный размер (экспорт GIF и т.д.).
   * С thumbW/thumbH — только миниатюра: меньше пикселей и памяти на кадр.
   */
  function getCompositeImageDataForFrame(frameIndex, thumbW, thumbH) {
    const frame = frames[frameIndex];
    if (!frame) return null;
    const tw =
      typeof thumbW === 'number' && thumbW > 0 ? Math.max(1, Math.round(thumbW)) : W;
    const th =
      typeof thumbH === 'number' && thumbH > 0 ? Math.max(1, Math.round(thumbH)) : H;
    const useScale = tw !== W || th !== H;
    const off = document.createElement('canvas');
    off.width = tw;
    off.height = th;
    const octx = off.getContext('2d');
    try {
      octx.imageSmoothingEnabled = useScale;
    } catch (eTL) {}
    octx.save();
    if (useScale) {
      octx.scale(tw / W, th / H);
    }
    octx.fillStyle = getCanvasBackgroundColor();
    octx.fillRect(0, 0, W, H);
    drawFrameBackgroundToCtx(frame, octx);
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
    drawFrameObjectsToCtx(frame, octx, frameIndex);
    octx.restore();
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
    c.width = TIMELINE_THUMB_W;
    c.height = TIMELINE_THUMB_H;
    const tctx = c.getContext('2d');
    try {
      tctx.imageSmoothingEnabled = true;
    } catch (eTT) {}
    const off = getCompositeImageDataForFrame(frameIndex, TIMELINE_THUMB_W, TIMELINE_THUMB_H);
    if (off) {
      tctx.drawImage(off, 0, 0);
    } else {
      tctx.fillStyle = '#333';
      tctx.fillRect(0, 0, TIMELINE_THUMB_W, TIMELINE_THUMB_H);
    }
    const fr = frames[frameIndex];
    let labelEl = thumb.querySelector('.frame-thumb-key-label');
    if (fr && fr.keyLabel) {
      if (!labelEl) {
        labelEl = document.createElement('span');
        labelEl.className = 'frame-thumb-key-label';
        thumb.appendChild(labelEl);
      }
      labelEl.textContent = fr.keyLabel;
    } else if (labelEl) {
      labelEl.remove();
    }
    thumb.title =
      fr && fr.keyLabel
        ? 'Кадр ' + (frameIndex + 1) + ' — ' + fr.keyLabel
        : 'Кадр ' + (frameIndex + 1);
  }

  function syncTimelineChromeAfterDomChange() {
    if (frameCountEl) frameCountEl.textContent = String(frames.length);
    syncTimelineAccordionUi();
    ensureTimelineAccordionGrip();
    syncTimelineAccordionZIndices();
    renderFrameToc();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        updatePlayhead();
        if (frames.length > TIMELINE_ACCORDION_THRESHOLD) {
          scrollTimelineActiveThumbIntoView();
        }
      });
    });
  }

  function createFrameThumbElement(i) {
    const frame = frames[i];
    const thumb = document.createElement('div');
    thumb.className = 'frame-thumb' + (i === currentFrameIndex ? ' active' : '');
    thumb.setAttribute('data-frame-index', String(i));
    const c = document.createElement('canvas');
    c.width = TIMELINE_THUMB_W;
    c.height = TIMELINE_THUMB_H;
    const tctx = c.getContext('2d');
    try {
      tctx.imageSmoothingEnabled = true;
    } catch (eTC) {}
    const off = getCompositeImageDataForFrame(i, TIMELINE_THUMB_W, TIMELINE_THUMB_H);
    if (off) {
      tctx.drawImage(off, 0, 0);
    } else {
      tctx.fillStyle = '#333';
      tctx.fillRect(0, 0, TIMELINE_THUMB_W, TIMELINE_THUMB_H);
    }
    thumb.appendChild(c);
    if (frame && frame.keyLabel) {
      const lb = document.createElement('span');
      lb.className = 'frame-thumb-key-label';
      lb.textContent = frame.keyLabel;
      thumb.appendChild(lb);
    }
    thumb.title =
      frame && frame.keyLabel ? 'Кадр ' + (i + 1) + ' — ' + frame.keyLabel : 'Кадр ' + (i + 1);
    thumb.addEventListener('click', function () {
      loadFrame(i);
    });
    return thumb;
  }

  /** Добавить один последний кадр в ленту без пересборки всех миниатюр (много кадров). */
  function appendLastFrameThumbToTimeline() {
    if (!framesContainer) return;
    const i = frames.length - 1;
    if (i < 0) return;
    const existing = framesContainer.querySelectorAll('.frame-thumb');
    if (existing.length !== i) {
      renderTimeline();
      return;
    }
    existing.forEach(function (t) {
      t.classList.remove('active');
    });
    framesContainer.appendChild(createFrameThumbElement(i));
    syncTimelineChromeAfterDomChange();
  }

  function refreshAllTimelineThumbs() {
    if (!framesContainer) return;
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    if (thumbs.length !== frames.length) {
      renderTimeline();
      return;
    }
    for (let j = 0; j < frames.length; j++) {
      updateTimelineThumbForFrame(j);
    }
  }

  function refreshTimelineThumbsForUndoEntry(entry) {
    if (!framesContainer) return;
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    if (thumbs.length !== frames.length) {
      renderTimeline();
      return;
    }
    if (!entry || entry.kind === 'frame') {
      updateTimelineThumbForFrame(currentFrameIndex);
      return;
    }
    if (entry.kind === 'frameBackgroundsAll') {
      for (let j = 0; j < frames.length; j++) updateTimelineThumbForFrame(j);
      return;
    }
    if (entry.kind === 'frameBackground') {
      updateTimelineThumbForFrame(entry.frameIndex);
      return;
    }
    updateTimelineThumbForFrame(currentFrameIndex);
  }

  /** Более N кадров — по умолчанию компактная «гармошка»; «Полный ряд» хранится в localStorage. */
  var TIMELINE_ACCORDION_THRESHOLD = 15;
  var TIMELINE_ACC_OVERLAP_DEFAULT = 26;
  var TIMELINE_ACC_OVERLAP_MIN = 4;
  var TIMELINE_ACC_OVERLAP_MAX = 38;
  var TIMELINE_ACC_OVERLAP_STORAGE_KEY = 'cartoon-editor-timeline-acc-overlap';

  function clampAccOverlap(x) {
    const n = typeof x === 'number' ? x : parseFloat(String(x), 10);
    if (Number.isNaN(n)) return TIMELINE_ACC_OVERLAP_DEFAULT;
    return Math.max(TIMELINE_ACC_OVERLAP_MIN, Math.min(TIMELINE_ACC_OVERLAP_MAX, Math.round(n)));
  }

  /** Живая подстройка ручкой: без округления до целого, чтобы шёл 1:1 с курсором. */
  function clampAccOverlapFloat(x) {
    const n = typeof x === 'number' ? x : parseFloat(String(x), 10);
    if (Number.isNaN(n)) return TIMELINE_ACC_OVERLAP_DEFAULT;
    return Math.max(TIMELINE_ACC_OVERLAP_MIN, Math.min(TIMELINE_ACC_OVERLAP_MAX, n));
  }

  function readAccordionOverlapPx() {
    try {
      var s = localStorage.getItem(TIMELINE_ACC_OVERLAP_STORAGE_KEY);
      if (s == null || s === '') return TIMELINE_ACC_OVERLAP_DEFAULT;
      return clampAccOverlap(parseFloat(s, 10));
    } catch (e) {
      return TIMELINE_ACC_OVERLAP_DEFAULT;
    }
  }

  function getTimelineAccordionOverlapFromDom() {
    const tl = document.getElementById('timeline');
    if (!tl || !tl.classList.contains('timeline--accordion')) return TIMELINE_ACC_OVERLAP_DEFAULT;
    const v = tl.style.getPropertyValue('--timeline-acc-overlap').trim();
    if (v) {
      const n = parseFloat(v, 10);
      if (!Number.isNaN(n)) return clampAccOverlapFloat(n);
    }
    return readAccordionOverlapPx();
  }

  function setTimelineAccordionOverlapLive(px) {
    const n = clampAccOverlapFloat(px);
    const tl = document.getElementById('timeline');
    if (tl && tl.classList.contains('timeline--accordion')) {
      tl.style.setProperty('--timeline-acc-overlap', n + 'px');
    }
  }

  function persistTimelineAccordionOverlap() {
    try {
      localStorage.setItem(
        TIMELINE_ACC_OVERLAP_STORAGE_KEY,
        String(Math.round(getTimelineAccordionOverlapFromDom()))
      );
    } catch (e) {}
  }

  function setTimelineAccordionGripResizing(on) {
    const tl = document.getElementById('timeline');
    if (tl) tl.classList.toggle('timeline--accordion-resizing', !!on);
  }

  function applyTimelineAccordionOverlapStyle() {
    const tl = document.getElementById('timeline');
    if (!tl) return;
    if (!tl.classList.contains('timeline--accordion')) {
      tl.style.removeProperty('--timeline-acc-overlap');
      tl.style.removeProperty('--timeline-acc-thumb-w');
      return;
    }
    const ov = readAccordionOverlapPx();
    tl.style.setProperty('--timeline-acc-overlap', ov + 'px');
    tl.style.setProperty('--timeline-acc-thumb-w', '40px');
  }

  function svgTimelineModeIconToFull() {
    return (
      '<svg class="btn-timeline-frames-mode__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 12h4.5"/><path d="M6.5 8.5L10 12l-3.5 3.5"/>' +
      '<path d="M20 12h-4.5"/><path d="M17.5 8.5L14 12l3.5 3.5"/>' +
      '</svg>'
    );
  }

  function svgTimelineModeIconToCompact() {
    return (
      '<svg class="btn-timeline-frames-mode__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M10 12H4"/><path d="M7.5 8.5L4 12l3.5 3.5"/>' +
      '<path d="M14 12h6"/><path d="M16.5 8.5L20 12l-3.5 3.5"/>' +
      '</svg>'
    );
  }

  function refreshTimelineAccordionGripState() {
    if (!framesContainer) return;
    const grip = framesContainer.querySelector('.timeline-accordion-grip');
    if (!grip) return;
    const ov = getTimelineAccordionOverlapFromDom();
    const spreadMax = ov <= TIMELINE_ACC_OVERLAP_MIN + 0.51;
    const stackMax = ov >= TIMELINE_ACC_OVERLAP_MAX - 0.51;
    grip.classList.toggle('at-max-spread', spreadMax);
    grip.classList.toggle('at-max-stack', stackMax);
    if (spreadMax) {
      grip.title =
        'Ряд раздвинут по максимуму — вправо дальше нельзя. Тяните влево, чтобы сжать.';
    } else if (stackMax) {
      grip.title = 'Максимум «стопки» — влево дальше нельзя. Тяните вправо, чтобы раздвинуть.';
    } else {
      grip.title = 'Потяните вправо — раздвинуть ряд, влево — сжать';
    }
  }

  function ensureTimelineAccordionGrip() {
    if (!framesContainer) return;
    const many = frames.length > TIMELINE_ACCORDION_THRESHOLD;
    const compact = many && !timelineThumbsExpanded;
    let grip = framesContainer.querySelector('.timeline-accordion-grip');
    if (!compact) {
      if (grip) grip.remove();
      return;
    }
    if (!grip) {
      grip = document.createElement('div');
      grip.className = 'timeline-accordion-grip';
      grip.setAttribute('aria-hidden', 'true');
      grip.title = 'Потяните вправо — раздвинуть ряд, влево — сжать';
      bindTimelineAccordionGrip(grip);
    }
    /* После renderTimeline миниатюры пересоздаются, ручка остаётся → оказывается слева. Всегда в конец. */
    framesContainer.appendChild(grip);
    refreshTimelineAccordionGripState();
  }

  /** Pointer Events + setPointerCapture — стабильный захват даже при выходе курсора за ручку */
  function bindTimelineAccordionGrip(el) {
    if (!el || el.dataset.gripBound === '1') return;
    el.dataset.gripBound = '1';
    let startX = 0;
    let startOv = 0;
    /**
     * Сдвиг правого края «гармошки» ≈ (N−1)·Δoverlap. Чтобы курсор совпадал с краем ряда:
     * Δoverlap = −dx/(N−1) при движении мыши вправо (раздвигаем).
     */
    function move(clientX) {
      const dx = clientX - startX;
      const nFrames = frames.length;
      const spreadDiv = Math.max(1, nFrames - 1);
      const sensitivity = 1 / spreadDiv;
      const next = startOv - dx * sensitivity;
      setTimelineAccordionOverlapLive(next);
      refreshTimelineAccordionGripState();
      updatePlayhead();
    }

    function onPointerMove(e) {
      move(e.clientX);
    }

    function endDrag(e) {
      try {
        if (e && typeof e.pointerId === 'number') {
          if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) {
            el.releasePointerCapture(e.pointerId);
          }
        }
      } catch (eRel) {}
      el.dataset.gripDragging = '0';
      el.classList.remove('is-dragging');
      setTimelineAccordionGripResizing(false);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', endDrag);
      el.removeEventListener('pointercancel', endDrag);
      setTimelineAccordionOverlapLive(Math.round(getTimelineAccordionOverlapFromDom()));
      persistTimelineAccordionOverlap();
      refreshTimelineAccordionGripState();
    }

    el.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) return;
      if (el.dataset.gripDragging === '1') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try {
        e.preventDefault();
      } catch (ePv) {}
      e.stopPropagation();
      el.dataset.gripDragging = '1';
      startX = e.clientX;
      startOv = getTimelineAccordionOverlapFromDom();
      el.classList.add('is-dragging');
      setTimelineAccordionGripResizing(true);
      refreshTimelineAccordionGripState();
      try {
        el.setPointerCapture(e.pointerId);
      } catch (eCap) {}
      el.addEventListener('pointermove', onPointerMove);
      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);
    });

    el.addEventListener(
      'mousedown',
      function (e) {
        if (window.PointerEvent) return;
        if (el.dataset.gripDragging === '1') return;
        e.preventDefault();
        e.stopPropagation();
        el.dataset.gripDragging = '1';
        startX = e.clientX;
        startOv = getTimelineAccordionOverlapFromDom();
        el.classList.add('is-dragging');
        setTimelineAccordionGripResizing(true);
        refreshTimelineAccordionGripState();
        function onLegacyMove(ev) {
          move(ev.clientX);
        }
        function onLegacyUp() {
          document.removeEventListener('mousemove', onLegacyMove);
          document.removeEventListener('mouseup', onLegacyUp);
          el.dataset.gripDragging = '0';
          el.classList.remove('is-dragging');
          setTimelineAccordionGripResizing(false);
          setTimelineAccordionOverlapLive(Math.round(getTimelineAccordionOverlapFromDom()));
          persistTimelineAccordionOverlap();
          refreshTimelineAccordionGripState();
        }
        document.addEventListener('mousemove', onLegacyMove);
        document.addEventListener('mouseup', onLegacyUp);
      },
      true
    );
  }

  function readTimelineThumbsExpandedPref() {
    try {
      return localStorage.getItem('cartoon-editor-timeline-thumbs-expanded') === '1';
    } catch (e) {
      return false;
    }
  }

  var timelineThumbsExpanded = readTimelineThumbsExpandedPref();

  function syncTimelineAccordionUi() {
    const timelineEl = document.getElementById('timeline');
    const btn = document.getElementById('btn-timeline-frames-mode');
    if (!timelineEl) return;
    const many = frames.length > TIMELINE_ACCORDION_THRESHOLD;
    if (btn) {
      if (!many) {
        btn.classList.add('hidden');
        btn.setAttribute('aria-hidden', 'true');
      } else {
        btn.classList.remove('hidden');
        btn.setAttribute('aria-hidden', 'false');
      }
      btn.setAttribute('aria-pressed', many && timelineThumbsExpanded ? 'true' : 'false');
      if (timelineThumbsExpanded) {
        btn.title = 'Компактная гармошка';
        btn.setAttribute('aria-label', 'Показать компактный ряд кадров');
        btn.innerHTML = svgTimelineModeIconToCompact();
      } else {
        btn.title = 'Полный ряд миниатюр';
        btn.setAttribute('aria-label', 'Развернуть все миниатюры на полную ширину');
        btn.innerHTML = svgTimelineModeIconToFull();
      }
    }
    timelineEl.classList.toggle('timeline--accordion', many && !timelineThumbsExpanded);
    applyTimelineAccordionOverlapStyle();
  }

  function syncTimelineAccordionZIndices() {
    if (!framesContainer) return;
    const timelineEl = document.getElementById('timeline');
    if (!timelineEl || !timelineEl.classList.contains('timeline--accordion')) {
      framesContainer.querySelectorAll('.frame-thumb').forEach(function (t) {
        t.style.zIndex = '';
      });
      return;
    }
    framesContainer.querySelectorAll('.frame-thumb').forEach(function (t, i) {
      t.style.zIndex = String(i + 1);
    });
  }

  /**
   * Прокрутить полосу кадров так, чтобы активная миниатюра была видна.
   * @param {'smooth'|'auto'} scrollBehavior — при воспроизведении мультика нужен 'auto', иначе бегунок уезжает за край до конца анимации прокрутки.
   */
  function scrollTimelineActiveThumbIntoView(scrollBehavior) {
    if (!framesContainer) return;
    const timelineEl = document.getElementById('timeline');
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    const thumb = thumbs[currentFrameIndex];
    if (!timelineEl || !thumb) return;
    const beh = scrollBehavior === 'auto' ? 'auto' : 'smooth';
    try {
      thumb.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: beh });
    } catch (e1) {
      try {
        thumb.scrollIntoView(false);
      } catch (e2) {}
    }
  }

  function renderTimeline() {
    if (!framesContainer) return;
    framesContainer.querySelectorAll('.frame-thumb').forEach(function (n) {
      n.remove();
    });
    frames.forEach(function (frame, i) {
      framesContainer.appendChild(createFrameThumbElement(i));
    });
    syncTimelineChromeAfterDomChange();
  }

  /** Оглавление кадров по подписям: список + поиск → переход loadFrame(i). */
  function renderFrameToc() {
    try {
      const list = document.getElementById('frame-toc-list');
      const searchEl = document.getElementById('frame-toc-search');
      if (!list) return;
      const q = (searchEl && searchEl.value ? searchEl.value : '').trim().toLowerCase();
      list.innerHTML = '';
      if (!frames.length) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'frame-toc-empty';
        emptyLi.setAttribute('role', 'presentation');
        emptyLi.textContent = 'Нет кадров.';
        list.appendChild(emptyLi);
        return;
      }
      let any = false;
      frames.forEach(function (frame, i) {
        const label = frame && frame.keyLabel ? String(frame.keyLabel) : '';
        const displayLine = label || '— без подписи —';
        const hay = ('кадр ' + (i + 1) + ' ' + label).toLowerCase();
        if (q && hay.indexOf(q) === -1) return;
        any = true;
        const li = document.createElement('li');
        li.setAttribute('role', 'none');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'frame-toc-item' + (i === currentFrameIndex ? ' frame-toc-item--active' : '');
        btn.setAttribute('data-frame-index', String(i));
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', i === currentFrameIndex ? 'true' : 'false');
        const num = document.createElement('span');
        num.className = 'frame-toc-num';
        num.textContent = String(i + 1) + '.';
        const text = document.createElement('span');
        text.className = 'frame-toc-label' + (!label ? ' frame-toc-label--empty' : '');
        text.textContent = displayLine;
        btn.appendChild(num);
        btn.appendChild(text);
        btn.title = 'Перейти к кадру ' + (i + 1) + (label ? ' — ' + label : '');
        btn.addEventListener('click', function () {
          loadFrame(i);
          closeFrameToc();
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
      if (!any) {
        const none = document.createElement('li');
        none.className = 'frame-toc-empty';
        none.setAttribute('role', 'presentation');
        none.textContent = 'Нет совпадений.';
        list.appendChild(none);
      }
    } finally {
      applyFrameTocSyncedHoverClasses();
    }
  }

  function updateFrameTocActiveOnly() {
    const list = document.getElementById('frame-toc-list');
    if (!list) return;
    const buttons = list.querySelectorAll('.frame-toc-item');
    buttons.forEach(function (btn) {
      const i = parseInt(btn.getAttribute('data-frame-index'), 10);
      if (Number.isNaN(i)) return;
      const on = i === currentFrameIndex;
      btn.classList.toggle('frame-toc-item--active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  var frameTocSyncedHoverIndex = null;

  function applyFrameTocSyncedHoverClasses() {
    document.querySelectorAll('.frame-thumb.frame-thumb--sync-hover').forEach(function (el) {
      el.classList.remove('frame-thumb--sync-hover');
    });
    document.querySelectorAll('.frame-toc-item.frame-toc-item--sync-hover').forEach(function (el) {
      el.classList.remove('frame-toc-item--sync-hover');
    });
    if (frameTocSyncedHoverIndex === null) return;
    const idx = frameTocSyncedHoverIndex;
    if (framesContainer) {
      const thumb = framesContainer.querySelector('.frame-thumb[data-frame-index="' + idx + '"]');
      if (thumb) thumb.classList.add('frame-thumb--sync-hover');
    }
    if (isFrameTocOpen()) {
      const tocBtn = document.querySelector('#frame-toc-list .frame-toc-item[data-frame-index="' + idx + '"]');
      if (tocBtn) tocBtn.classList.add('frame-toc-item--sync-hover');
    }
  }

  function setFrameTocSyncedHover(index) {
    if (typeof index === 'number' && !Number.isNaN(index) && index >= 0) {
      frameTocSyncedHoverIndex = index;
    } else {
      frameTocSyncedHoverIndex = null;
    }
    applyFrameTocSyncedHoverClasses();
  }

  function clearFrameTocSyncedHover() {
    frameTocSyncedHoverIndex = null;
    applyFrameTocSyncedHoverClasses();
  }

  let frameTocLayoutRaf = 0;
  /** Затемнение с размытием везде, кроме полосы кадров #timeline (вырез через clip-path). */
  function updateFrameTocBackdropClip() {
    const backdrop = document.getElementById('frame-toc-backdrop');
    const timeline = document.getElementById('timeline');
    if (!backdrop) return;
    if (!isFrameTocOpen()) {
      backdrop.style.clipPath = '';
      backdrop.style.webkitClipPath = '';
      return;
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!timeline || vw <= 0 || vh <= 0) {
      backdrop.style.clipPath = '';
      backdrop.style.webkitClipPath = '';
      return;
    }
    const hole = timeline.getBoundingClientRect();
    if (hole.width < 4 || hole.height < 4) {
      backdrop.style.clipPath = '';
      backdrop.style.webkitClipPath = '';
      return;
    }
    const L = Math.max(0, hole.left);
    const T = Math.max(0, hole.top);
    const R = Math.min(vw, hole.right);
    const B = Math.min(vh, hole.bottom);
    const d =
      'M 0 0 L ' +
      vw +
      ' 0 L ' +
      vw +
      ' ' +
      vh +
      ' L 0 ' +
      vh +
      ' Z M ' +
      L +
      ' ' +
      T +
      ' L ' +
      R +
      ' ' +
      T +
      ' L ' +
      R +
      ' ' +
      B +
      ' L ' +
      L +
      ' ' +
      B +
      ' Z';
    const value = 'path(evenodd, "' + d + '")';
    backdrop.style.clipPath = value;
    backdrop.style.webkitClipPath = value;
  }

  function scheduleFrameTocLayout() {
    if (!isFrameTocOpen()) return;
    if (frameTocLayoutRaf) return;
    frameTocLayoutRaf = requestAnimationFrame(function () {
      frameTocLayoutRaf = 0;
      updateFrameTocBackdropClip();
      positionFrameTocPanel();
    });
  }

  var frameTocScrollOpts = { capture: true, passive: true };
  let frameTocLayoutHooks = false;
  function attachFrameTocLayoutHooks() {
    if (frameTocLayoutHooks) return;
    frameTocLayoutHooks = true;
    window.addEventListener('resize', scheduleFrameTocLayout);
    window.addEventListener('scroll', scheduleFrameTocLayout, frameTocScrollOpts);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleFrameTocLayout);
    }
  }

  function detachFrameTocLayoutHooks() {
    if (!frameTocLayoutHooks) return;
    frameTocLayoutHooks = false;
    window.removeEventListener('resize', scheduleFrameTocLayout);
    window.removeEventListener('scroll', scheduleFrameTocLayout, frameTocScrollOpts);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', scheduleFrameTocLayout);
    }
  }

  function positionFrameTocPanel() {
    const btn = document.getElementById('btn-frame-toc');
    const panel = document.getElementById('frame-toc-panel');
    if (!btn || !panel) return;
    const r = btn.getBoundingClientRect();
    const margin = 10;
    const w = Math.min(299, window.innerWidth - margin * 2);
    panel.style.width = w + 'px';
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - w - margin));
    panel.style.left = left + 'px';
    panel.style.right = 'auto';
    const estH = Math.min(window.innerHeight * 0.65, 440);
    const spaceAbove = r.top - margin;
    const spaceBelow = window.innerHeight - r.bottom - margin;
    const preferAbove = spaceAbove >= estH + 24 || (spaceAbove >= spaceBelow && spaceAbove > 160);
    if (preferAbove) {
      panel.style.top = (r.top - margin) + 'px';
      panel.style.bottom = 'auto';
      panel.style.transform = 'translateY(-100%)';
      panel.style.transformOrigin = 'center bottom';
      panel.style.maxHeight = Math.min(estH, Math.max(132, spaceAbove - 4)) + 'px';
    } else {
      panel.style.top = (r.bottom + margin) + 'px';
      panel.style.bottom = 'auto';
      panel.style.transform = 'none';
      panel.style.transformOrigin = 'center top';
      panel.style.maxHeight = Math.min(estH, Math.max(132, spaceBelow - 4)) + 'px';
    }
  }

  function isFrameTocOpen() {
    const overlay = document.getElementById('frame-toc-overlay');
    return !!(overlay && !overlay.classList.contains('hidden'));
  }

  function openFrameToc() {
    const overlay = document.getElementById('frame-toc-overlay');
    const btn = document.getElementById('btn-frame-toc');
    if (!overlay) return;
    renderFrameToc();
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    attachFrameTocLayoutHooks();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        updateFrameTocBackdropClip();
        positionFrameTocPanel();
      });
    });
    const searchEl = document.getElementById('frame-toc-search');
    if (searchEl) {
      setTimeout(function () {
        try {
          searchEl.focus();
        } catch (e) {}
      }, 40);
    }
  }

  function closeFrameToc() {
    const overlay = document.getElementById('frame-toc-overlay');
    const btn = document.getElementById('btn-frame-toc');
    const backdrop = document.getElementById('frame-toc-backdrop');
    if (!overlay || overlay.classList.contains('hidden')) return;
    clearFrameTocSyncedHover();
    if (frameTocLayoutRaf) {
      cancelAnimationFrame(frameTocLayoutRaf);
      frameTocLayoutRaf = 0;
    }
    detachFrameTocLayoutHooks();
    if (backdrop) {
      backdrop.style.clipPath = '';
      backdrop.style.webkitClipPath = '';
    }
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      try {
        btn.focus();
      } catch (e) {}
    }
  }

  (function frameTocUiInit() {
    const searchEl = document.getElementById('frame-toc-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        renderFrameToc();
        requestAnimationFrame(function () {
          updateFrameTocBackdropClip();
          positionFrameTocPanel();
        });
      });
    }
    const btn = document.getElementById('btn-frame-toc');
    const backdrop = document.getElementById('frame-toc-backdrop');
    const closeBtn = document.getElementById('frame-toc-close');
    if (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (isFrameTocOpen()) closeFrameToc();
        else openFrameToc();
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        closeFrameToc();
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        closeFrameToc();
      });
    }
    const timelineEl = document.getElementById('timeline');
    if (timelineEl && typeof ResizeObserver !== 'undefined') {
      var frameTocTimelineRo = new ResizeObserver(function () {
        scheduleFrameTocLayout();
      });
      frameTocTimelineRo.observe(timelineEl);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!isFrameTocOpen()) return;
      closeFrameToc();
      e.preventDefault();
    });
    if (framesContainer && framesContainer.dataset.frameTocSyncHover !== '1') {
      framesContainer.dataset.frameTocSyncHover = '1';
      framesContainer.addEventListener('mouseover', frameTocFramesMouseover);
      framesContainer.addEventListener('mouseout', frameTocFramesMouseout);
    }
    const tocListEl = document.getElementById('frame-toc-list');
    if (tocListEl && tocListEl.dataset.frameTocSyncHover !== '1') {
      tocListEl.dataset.frameTocSyncHover = '1';
      tocListEl.addEventListener('mouseover', frameTocListMouseover);
      tocListEl.addEventListener('mouseout', frameTocListMouseout);
    }
  })();

  function frameTocFramesMouseover(e) {
    const thumb = e.target.closest('.frame-thumb');
    if (!thumb || !framesContainer.contains(thumb)) return;
    const i = parseInt(thumb.getAttribute('data-frame-index'), 10);
    if (!Number.isNaN(i)) setFrameTocSyncedHover(i);
  }

  function frameTocFramesMouseout(e) {
    if (!e.relatedTarget || !framesContainer.contains(e.relatedTarget)) {
      clearFrameTocSyncedHover();
    }
  }

  function frameTocListMouseover(e) {
    const list = document.getElementById('frame-toc-list');
    if (!list) return;
    const btn = e.target.closest('.frame-toc-item');
    if (!btn || !list.contains(btn)) return;
    const i = parseInt(btn.getAttribute('data-frame-index'), 10);
    if (!Number.isNaN(i)) setFrameTocSyncedHover(i);
  }

  function frameTocListMouseout(e) {
    const list = document.getElementById('frame-toc-list');
    if (!list) return;
    if (!e.relatedTarget || !list.contains(e.relatedTarget)) {
      clearFrameTocSyncedHover();
    }
  }

  /** Без пересборки миниатюр — только подсветка кадра (для воспроизведения). */
  function updateTimelineActiveOnly() {
    if (!framesContainer) return;
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    if (thumbs.length !== frames.length) {
      renderTimeline();
      return;
    }
    thumbs.forEach(function (thumb) {
      const i = parseInt(thumb.getAttribute('data-frame-index'), 10);
      if (Number.isNaN(i)) return;
      thumb.classList.toggle('active', i === currentFrameIndex);
    });
    if (frameCountEl) frameCountEl.textContent = String(frames.length);
    syncTimelineAccordionZIndices();
    updateFrameTocActiveOnly();
    requestAnimationFrame(function () {
      updatePlayhead();
    });
  }

  function updatePlayhead() {
    if (!playhead || !framesContainer) return;
    const timelineEl = document.getElementById('timeline');
    const thumbs = framesContainer.querySelectorAll('.frame-thumb');
    const thumb = thumbs[currentFrameIndex];
    if (!timelineEl || !thumb) {
      playhead.style.left = '4px';
      return;
    }
    const th = thumb.getBoundingClientRect();
    const tl = timelineEl.getBoundingClientRect();
    /* Центр миниатюры в координатах содержимого #timeline (раньше брали только видимую дельту — при scrollLeft>0 бегунок уезжал не туда и «вылезал» за окно). */
    const centerInContent =
      timelineEl.scrollLeft + (th.left + th.width / 2 - tl.left);
    playhead.style.left = Math.max(0, centerInContent - 1.5) + 'px';
  }

  (function initTimelineAccordionControls() {
    const tl = document.getElementById('timeline');
    if (tl && !tl.dataset.timelineAccordionScroll) {
      tl.dataset.timelineAccordionScroll = '1';
      tl.addEventListener(
        'scroll',
        function () {
          updatePlayhead();
        },
        { passive: true }
      );
    }
    const modeBtn = document.getElementById('btn-timeline-frames-mode');
    if (modeBtn && !modeBtn.dataset.bound) {
      modeBtn.dataset.bound = '1';
      modeBtn.addEventListener('click', function () {
        if (frames.length <= TIMELINE_ACCORDION_THRESHOLD) return;
        timelineThumbsExpanded = !timelineThumbsExpanded;
        try {
          localStorage.setItem(
            'cartoon-editor-timeline-thumbs-expanded',
            timelineThumbsExpanded ? '1' : '0'
          );
        } catch (e) {}
        syncTimelineAccordionUi();
        syncTimelineAccordionZIndices();
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            updatePlayhead();
            scrollTimelineActiveThumbIntoView();
          });
        });
      });
    }
  })();

  function updateAudioPlayhead() {
    const durationSec = Math.max(0.1, getProjectDurationSeconds());
    const t = getCurrentTimeSeconds();
    const pct = Math.max(0, Math.min(100, (t / durationSec) * 100));
    document.querySelectorAll('.audio-strip-playhead').forEach(function (el) {
      el.style.left = pct + '%';
    });
  }

  function getCurrentFrameBackground() {
    const frame = frames[currentFrameIndex];
    if (!frame) return null;
    return normalizeFrameBackground(frame);
  }

  function updateBackgroundControlsForCurrentFrame() {
    const bg = getCurrentFrameBackground();
    const hasBg = !!(bg && bg.imageData);
    const opacityPct = Math.round(clamp01(hasBg ? bg.opacity : 1, 1) * 100);
    const satPct = Math.round(clampBgSaturation(hasBg ? bg.saturation : 1, 1) * 100);
    const scalePct = Math.round(clampBgScale(hasBg ? bg.scale : 1, 1) * 100);
    const offXPct = Math.round(clampBgOffsetFrac(hasBg ? bg.offsetX : 0, 0) * 100);
    const offYPct = Math.round(clampBgOffsetFrac(hasBg ? bg.offsetY : 0, 0) * 100);
    if (bgOpacityInput) bgOpacityInput.value = String(opacityPct);
    if (bgSaturationInput) bgSaturationInput.value = String(satPct);
    if (bgScaleInput) bgScaleInput.value = String(scalePct);
    if (bgOffsetXInput) bgOffsetXInput.value = String(offXPct);
    if (bgOffsetYInput) bgOffsetYInput.value = String(offYPct);
    if (bgOpacityValueEl) bgOpacityValueEl.textContent = String(opacityPct) + '%';
    if (bgSaturationValueEl) bgSaturationValueEl.textContent = String(satPct) + '%';
    if (bgScaleValueEl) bgScaleValueEl.textContent = String(scalePct) + '%';
    if (bgOffsetXValueEl) bgOffsetXValueEl.textContent = String(offXPct) + '%';
    if (bgOffsetYValueEl) bgOffsetYValueEl.textContent = String(offYPct) + '%';
    if (bgStatusEl) bgStatusEl.textContent = hasBg ? ('Фон задан • непрозрачность: ' + opacityPct + '%') : 'Фон не задан';
    if (bgSummaryEl) {
      bgSummaryEl.textContent = hasBg ? ('Фон • ' + opacityPct + '%') : 'Фон';
      bgSummaryEl.classList.toggle('background-summary-empty', !hasBg);
      bgSummaryEl.classList.toggle('background-summary-full', !!hasBg && opacityPct >= 100);
      bgSummaryEl.classList.toggle('background-summary-dimmed', !!hasBg && opacityPct < 100);
      bgSummaryEl.title = hasBg
        ? ('Непрозрачность фона: ' + opacityPct + '%. Откройте правый блок «Фон», чтобы изменить.')
        : 'Откройте правый блок «Фон», чтобы загрузить изображение и настроить непрозрачность.';
      bgSummaryEl.setAttribute(
        'aria-label',
        hasBg
          ? ('Фон кадра, непрозрачность ' + opacityPct + ' процентов. Разверните правый блок Фон для настройки.')
          : 'Фон кадра не задан. Разверните правый блок Фон для загрузки и настройки непрозрачности.'
      );
    }
    if (btnBackgroundClear) btnBackgroundClear.disabled = !hasBg;
    if (btnBackgroundApplyAll) btnBackgroundApplyAll.disabled = !hasBg;
    if (btnBackgroundReset) btnBackgroundReset.disabled = !hasBg;
    if (btnBackgroundCenter) btnBackgroundCenter.disabled = !hasBg;
    if (bgOpacityInput) bgOpacityInput.disabled = !hasBg;
    if (bgSaturationInput) bgSaturationInput.disabled = !hasBg;
    if (bgScaleInput) bgScaleInput.disabled = !hasBg;
    if (bgOffsetXInput) bgOffsetXInput.disabled = !hasBg;
    if (bgOffsetYInput) bgOffsetYInput.disabled = !hasBg;
    enforceBackgroundButtonsThemeSizing();
  }

  function enforceBackgroundButtonsThemeSizing() {
    if (!bgActionMainButtons || bgActionMainButtons.length === 0) return;
    const isMimi = document.body && document.body.classList.contains('theme-mimimitr');
    bgActionMainButtons.forEach(function (btn) {
      if (!btn) return;
      if (isMimi) {
        btn.style.setProperty('width', '100%', 'important');
        btn.style.setProperty('max-width', '100%', 'important');
        btn.style.setProperty('font-size', '0.72rem', 'important');
        btn.style.setProperty('line-height', '1.02', 'important');
        btn.style.setProperty('font-weight', '800', 'important');
        btn.style.setProperty('letter-spacing', '0.03em', 'important');
        btn.style.setProperty('font-stretch', 'expanded', 'important');
        btn.style.setProperty('padding', '0.14rem 0.3rem', 'important');
        btn.style.setProperty('min-height', '1.62rem', 'important');
        btn.style.setProperty('text-align', 'center', 'important');
        btn.style.setProperty('height', 'auto', 'important');
      } else {
        btn.style.removeProperty('width');
        btn.style.removeProperty('max-width');
        btn.style.removeProperty('font-size');
        btn.style.removeProperty('line-height');
        btn.style.removeProperty('font-weight');
        btn.style.removeProperty('letter-spacing');
        btn.style.removeProperty('font-stretch');
        btn.style.removeProperty('padding');
        btn.style.removeProperty('min-height');
        btn.style.removeProperty('text-align');
        btn.style.removeProperty('height');
      }
    });

    if (bgStatusEl) {
      if (isMimi) {
        bgStatusEl.style.setProperty('color', '#6f1dff', 'important');
        bgStatusEl.style.setProperty('font-weight', '700', 'important');
        bgStatusEl.style.setProperty('font-size', '0.84rem', 'important');
        bgStatusEl.style.setProperty(
          'text-shadow',
          '0 1px 0 rgba(255,255,255,0.86), 0 2px 3px rgba(55,16,92,0.28), 0 0 8px rgba(111,29,255,0.36)',
          'important'
        );
      } else {
        bgStatusEl.style.removeProperty('color');
        bgStatusEl.style.removeProperty('font-weight');
        bgStatusEl.style.removeProperty('font-size');
        bgStatusEl.style.removeProperty('text-shadow');
      }
    }
  }

  function setBackgroundToAllFrames(sourceBg) {
    for (let i = 0; i < frames.length; i++) {
      frames[i].background = sourceBg ? cloneBackground(sourceBg) : null;
    }
  }

  function applyBackgroundImageToProject(imageEl, applyAll) {
    const bg = rasterizeImageToFrameBackground(imageEl);
    if (applyAll) {
      setBackgroundToAllFrames(bg);
    } else if (frames[currentFrameIndex]) {
      frames[currentFrameIndex].background = bg;
    }
    compositeToMain();
    if (applyAll) refreshAllTimelineThumbs();
    else updateTimelineThumbForFrame(currentFrameIndex);
    updateBackgroundControlsForCurrentFrame();
    scheduleSaveProject();
    focusBackgroundControls();
    showExportStatus(
      (applyAll ? 'Фон добавлен во все кадры. ' : 'Фон добавлен в текущий кадр. ') +
      'Ползунки ниже: непрозрачность, насыщенность, масштаб.',
      'success'
    );
  }

  function openBackgroundPicker(applyAll) {
    if (!bgFileInput) return;
    backgroundFileApplyAll = !!applyAll;
    bgFileInput.value = '';
    bgFileInput.click();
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

  if (bgFileInput) {
    bgFileInput.addEventListener('change', function (e) {
      const file = e.target && e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          applyBackgroundImageToProject(img, backgroundFileApplyAll);
        };
        img.onerror = function () {
          showExportStatus('Не удалось прочитать картинку фона.', 'error');
        };
        img.src = String(reader.result || '');
      };
      reader.onerror = function () {
        showExportStatus('Не удалось загрузить файл фона.', 'error');
      };
      reader.readAsDataURL(file);
    });
  }

  if (btnObjectAdd) {
    btnObjectAdd.addEventListener('click', function () {
      if (!objectFileInput) return;
      objectFileInput.value = '';
      objectFileInput.click();
    });
  }
  if (objectFileInput) {
    objectFileInput.addEventListener('change', function (e) {
      const file = e.target && e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const dataUrl = String(reader.result || '');
        if (!/^data:image\//.test(dataUrl)) {
          showExportStatus('Поддерживаются только изображения.', 'error');
          return;
        }
        const item = {
          id: 'obj-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
          name: (file.name || 'Объект').replace(/\.[a-z0-9]+$/i, '').slice(0, 48),
          dataUrl: dataUrl
        };
        customObjectLibrary.unshift(item);
        customObjectLibrary = customObjectLibrary.slice(0, 200);
        saveCustomObjectLibraryLocal();
        renderObjectLibrarySelect();
        if (objectLibrarySelect) objectLibrarySelect.value = 'usr:' + item.id;
        scheduleSaveProject();
        showExportStatus('Объект добавлен в библиотеку.', 'success');
      };
      reader.onerror = function () {
        showExportStatus('Не удалось прочитать файл объекта.', 'error');
      };
      reader.readAsDataURL(file);
    });
  }
  if (objectLibrarySelect) {
    objectLibrarySelect.addEventListener('change', function () {
      if (btnObjectRemove) btnObjectRemove.disabled = !(objectLibrarySelect.value && objectLibrarySelect.value.indexOf('usr:') === 0);
    });
  }
  if (btnObjectRemove) {
    btnObjectRemove.addEventListener('click', function () {
      if (!objectLibrarySelect || objectLibrarySelect.value.indexOf('usr:') !== 0) return;
      const id = objectLibrarySelect.value.slice(4);
      const prevLen = customObjectLibrary.length;
      customObjectLibrary = customObjectLibrary.filter(function (it) { return it.id !== id; });
      if (customObjectLibrary.length === prevLen) return;
      saveCustomObjectLibraryLocal();
      renderObjectLibrarySelect();
      scheduleSaveProject();
      showExportStatus('Объект удалён из моей библиотеки.', 'success');
    });
  }
  if (btnObjectInsert) {
    btnObjectInsert.addEventListener('click', function () {
      const picked = getSelectedObjectEntry();
      if (!picked || !picked.dataUrl) {
        showExportStatus('Сначала выберите объект в библиотеке.', 'error');
        return;
      }
      if (!addObjectInstanceToCurrentFrame(picked)) showExportStatus('Не удалось вставить объект.', 'error');
    });
  }
  if (objectInstanceSelect) {
    objectInstanceSelect.addEventListener('change', function () {
      selectedObjectInstanceId = objectInstanceSelect.value || null;
      renderObjectInstanceControls();
      compositeToMain();
    });
  }
  function updateSelectedObjectInstanceFromInputs() {
    const inst = getSelectedObjectInstance();
    if (!inst) return;
    if (objectInstXInput) inst.x = Number(objectInstXInput.value) || 0;
    if (objectInstYInput) inst.y = Number(objectInstYInput.value) || 0;
    if (objectInstScaleInput) inst.scale = Math.max(0.1, Math.min(4, (Number(objectInstScaleInput.value) || 100) / 100));
    if (objectInstRotInput) inst.rotation = Number(objectInstRotInput.value) || 0;
    if (objectInstNameInput) inst.name = (objectInstNameInput.value || 'Объект').trim().slice(0, 40) || 'Объект';
    const k = ensureObjectKeyAtCurrentFrame(inst);
    if (k) {
      k.x = inst.x;
      k.y = inst.y;
      k.scale = inst.scale;
      k.rotation = inst.rotation;
      k.opacity = clamp01(inst.opacity, 1);
    }
    renderObjectInstanceSelect();
    compositeToMain();
    updateTimelineThumbForFrame(currentFrameIndex);
    scheduleSaveProject();
  }
  (function bindObjectTransformSteppers() {
    var compact = document.querySelector('.object-transform-compact');
    if (!compact) return;
    compact.addEventListener('click', function (e) {
      var btn = e.target.closest('.object-transform-step-btn');
      if (!btn || btn.disabled) return;
      var field = btn.closest('.object-transform-field');
      var input = field && field.querySelector('.object-transform-input[type="number"]');
      if (!input || input.disabled) return;
      var dir = btn.classList.contains('object-transform-step-up') ? 1 : -1;
      var stepAttr = Number(input.step);
      var st = Number.isFinite(stepAttr) && stepAttr > 0 ? stepAttr : 1;
      var v = parseFloat(input.value);
      if (Number.isNaN(v)) v = 0;
      v += dir * st;
      var minA = input.getAttribute('min');
      var maxA = input.getAttribute('max');
      if (minA !== null && minA !== '') {
        var nMin = Number(minA);
        if (!Number.isNaN(nMin)) v = Math.max(nMin, v);
      }
      if (maxA !== null && maxA !== '') {
        var nMax = Number(maxA);
        if (!Number.isNaN(nMax)) v = Math.min(nMax, v);
      }
      v = Math.round(v);
      input.value = String(v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  })();
  [objectInstXInput, objectInstYInput, objectInstScaleInput, objectInstRotInput, objectInstNameInput].forEach(function (inp) {
    if (!inp) return;
    inp.addEventListener('input', updateSelectedObjectInstanceFromInputs);
  });
  if (btnFrameLabelSave) {
    btnFrameLabelSave.addEventListener('click', function () {
      const fr = frames[currentFrameIndex];
      if (!fr || !objectKeyLabelInput) return;
      const label = (objectKeyLabelInput.value || '').trim();
      fr.keyLabel = label ? label.slice(0, 22) : '';
      updateTimelineThumbForFrame(currentFrameIndex);
      renderFrameToc();
      scheduleSaveProject();
      showExportStatus(fr.keyLabel ? 'Имя кадра сохранено.' : 'Имя кадра очищено.', 'success');
    });
  }
  if (btnObjectInstanceDelete) {
    btnObjectInstanceDelete.addEventListener('click', function () {
      const list = getCurrentFrameObjectInstances();
      if (!selectedObjectInstanceId) return;
      const prevLen = list.length;
      const next = list.filter(function (it) { return it.id !== selectedObjectInstanceId; });
      if (next.length === prevLen) return;
      frames[currentFrameIndex].objectInstances = next;
      selectedObjectInstanceId = next.length ? next[0].id : null;
      renderObjectInstanceSelect();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }
  if (btnObjectInstanceDuplicate) {
    btnObjectInstanceDuplicate.addEventListener('click', function () {
      const inst = getSelectedObjectInstance();
      if (!inst) return;
      const copy = normalizeObjectInstance({
        id: 'inst-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
        sourceKind: inst.sourceKind,
        sourceId: inst.sourceId,
        name: (inst.name || 'Объект') + ' (копия)',
        x: inst.x + 16,
        y: inst.y + 16,
        scale: inst.scale,
        rotation: inst.rotation,
        opacity: inst.opacity,
        keyframes: Array.isArray(inst.keyframes) ? inst.keyframes.map(function (k) { return { frame: k.frame, x: k.x, y: k.y, scale: k.scale, rotation: k.rotation, opacity: k.opacity }; }) : []
      });
      getCurrentFrameObjectInstances().push(copy);
      selectedObjectInstanceId = copy.id;
      renderObjectInstanceSelect();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }
  if (btnObjectKeyframeAdd) {
    btnObjectKeyframeAdd.addEventListener('click', function () {
      const inst = getSelectedObjectInstance();
      if (!inst) return;
      const f = currentFrameIndex;
      const fr = frames[currentFrameIndex];
      const k = ensureObjectKeyAtCurrentFrame(inst);
      if (k) {
        k.x = inst.x;
        k.y = inst.y;
        k.scale = inst.scale;
        k.rotation = inst.rotation;
        k.opacity = clamp01(inst.opacity, 1);
      }
      if (fr) {
        const customLabel = objectKeyLabelInput && objectKeyLabelInput.value ? objectKeyLabelInput.value.trim() : '';
        fr.keyLabel = customLabel ? customLabel.slice(0, 22) : '';
      }
      updateTimelineThumbForFrame(currentFrameIndex);
      renderFrameToc();
      scheduleSaveProject();
      showExportStatus('Поза зафиксирована на кадре ' + (f + 1) + '.', 'success');
      if (!hasShownObjectKeyframeHint) {
        hasShownObjectKeyframeHint = true;
        showSurpriseToast(
          '<strong>Ключи объекта:</strong><br>При любом редактировании на кадре ключ создаётся автоматически.<br><strong>Зафиксировать позу</strong> можно нажать как явное подтверждение для текущего кадра.',
          'curve-left'
        );
      }
    });
  }
  if (btnObjectKeyframeRemove) {
    btnObjectKeyframeRemove.addEventListener('click', function () {
      const inst = getSelectedObjectInstance();
      if (!inst || !Array.isArray(inst.keyframes)) return;
      const f = currentFrameIndex;
      const before = inst.keyframes.length;
      inst.keyframes = inst.keyframes.filter(function (k) { return k.frame !== f; });
      if (inst.keyframes.length === before) return;
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
      showExportStatus('Поза убрана с кадра ' + (f + 1) + '. Движение пересчитано по оставшимся позам.', 'success');
    });
  }
  if (btnObjectApply) {
    btnObjectApply.addEventListener('click', function () {
      const inst = getSelectedObjectInstance();
      if (inst) {
        const k = ensureObjectKeyAtCurrentFrame(inst);
        if (k) {
          k.x = inst.x;
          k.y = inst.y;
          k.scale = inst.scale;
          k.rotation = inst.rotation;
          k.opacity = clamp01(inst.opacity, 1);
        }
      }
      if (frames[currentFrameIndex] && objectKeyLabelInput) {
        const label = (objectKeyLabelInput.value || '').trim();
        frames[currentFrameIndex].keyLabel = label ? label.slice(0, 22) : '';
      }
      renderObjectInstanceSelect();
      renderObjectInstanceControls();
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      renderFrameToc();
      scheduleSaveProject();
      showExportStatus('Изменения применены.', 'success');
    });
  }

  if (btnBackgroundLoad) {
    btnBackgroundLoad.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      openBackgroundPicker(false);
    });
  }
  if (btnBackgroundLoadAll) {
    btnBackgroundLoadAll.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      openBackgroundPicker(true);
    });
  }
  if (btnBackgroundApplyAll) {
    btnBackgroundApplyAll.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      const bg = getCurrentFrameBackground();
      if (!bg) return;
      setBackgroundToAllFrames(bg);
      compositeToMain();
      refreshAllTimelineThumbs();
      updateBackgroundControlsForCurrentFrame();
      scheduleSaveProject();
      showExportStatus('Текущий фон применён ко всем кадрам.', 'success');
    });
  }
  if (btnBackgroundReset) {
    btnBackgroundReset.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      const bg = getCurrentFrameBackground();
      if (!bg) return;
      bg.opacity = 1;
      bg.saturation = 1;
      bg.scale = 1;
      bg.offsetX = 0;
      bg.offsetY = 0;
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      updateBackgroundControlsForCurrentFrame();
      scheduleSaveProject();
      showExportStatus('Параметры фона сброшены.', 'success');
    });
  }
  if (btnBackgroundClear) {
    btnBackgroundClear.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      if (!frames[currentFrameIndex]) return;
      pushUndoFrameBackgroundChange(currentFrameIndex);
      frames[currentFrameIndex].background = null;
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      updateBackgroundControlsForCurrentFrame();
      scheduleSaveProject();
      showExportStatus('Фон текущего кадра очищен.', 'success');
    });
  }
  if (btnBackgroundClearAll) {
    btnBackgroundClearAll.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      pushUndoAllFramesBackgroundsClear();
      setBackgroundToAllFrames(null);
      compositeToMain();
      refreshAllTimelineThumbs();
      updateBackgroundControlsForCurrentFrame();
      scheduleSaveProject();
      showExportStatus('Фон очищен во всех кадрах.', 'success');
    });
  }
  if (bgOpacityInput) {
    bgOpacityInput.addEventListener('input', function () {
      const bg = getCurrentFrameBackground();
      if (!bg) {
        updateBackgroundControlsForCurrentFrame();
        return;
      }
      const raw = parseInt(bgOpacityInput.value, 10);
      const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(100, raw));
      bg.opacity = p / 100;
      if (bgOpacityValueEl) bgOpacityValueEl.textContent = String(p) + '%';
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }
  if (bgSaturationInput) {
    bgSaturationInput.addEventListener('input', function () {
      const bg = getCurrentFrameBackground();
      if (!bg) {
        updateBackgroundControlsForCurrentFrame();
        return;
      }
      const raw = parseInt(bgSaturationInput.value, 10);
      const p = Number.isNaN(raw) ? 100 : Math.max(0, Math.min(200, raw));
      bg.saturation = p / 100;
      if (bgSaturationValueEl) bgSaturationValueEl.textContent = String(p) + '%';
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }
  if (bgScaleInput) {
    bgScaleInput.addEventListener('input', function () {
      const bg = getCurrentFrameBackground();
      if (!bg) {
        updateBackgroundControlsForCurrentFrame();
        return;
      }
      const raw = parseInt(bgScaleInput.value, 10);
      const p = Number.isNaN(raw) ? 100 : Math.max(50, Math.min(200, raw));
      bg.scale = p / 100;
      if (bgScaleValueEl) bgScaleValueEl.textContent = String(p) + '%';
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }

  if (bgOffsetXInput) {
    bgOffsetXInput.addEventListener('input', function () {
      const bg = getCurrentFrameBackground();
      if (!bg) {
        updateBackgroundControlsForCurrentFrame();
        return;
      }
      const raw = parseInt(bgOffsetXInput.value, 10);
      const p = Number.isNaN(raw) ? 0 : Math.max(-50, Math.min(50, raw));
      bg.offsetX = p / 100;
      if (bgOffsetXValueEl) bgOffsetXValueEl.textContent = String(p) + '%';
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }
  if (bgOffsetYInput) {
    bgOffsetYInput.addEventListener('input', function () {
      const bg = getCurrentFrameBackground();
      if (!bg) {
        updateBackgroundControlsForCurrentFrame();
        return;
      }
      const raw = parseInt(bgOffsetYInput.value, 10);
      const p = Number.isNaN(raw) ? 0 : Math.max(-50, Math.min(50, raw));
      bg.offsetY = p / 100;
      if (bgOffsetYValueEl) bgOffsetYValueEl.textContent = String(p) + '%';
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      scheduleSaveProject();
    });
  }

  if (btnBackgroundCenter) {
    btnBackgroundCenter.addEventListener('click', function () {
      if (guardFrameEditLockToast()) return;
      const bg = getCurrentFrameBackground();
      if (!bg) return;
      bg.offsetX = 0;
      bg.offsetY = 0;
      compositeToMain();
      updateTimelineThumbForFrame(currentFrameIndex);
      updateBackgroundControlsForCurrentFrame();
      scheduleSaveProject();
    });
  }

  if (backgroundDetails) {
    backgroundDetails.addEventListener('toggle', function () {
      if (backgroundDetails.open) {
        alignBackgroundBlockToTop();
      }
    });
  }

  function scrollPanelRightToTop() {
    if (!panelRightEl) return;
    try {
      panelRightEl.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      panelRightEl.scrollTop = 0;
    }
  }

  if (btnBackgroundCollapse) {
    btnBackgroundCollapse.addEventListener('click', function () {
      if (backgroundDetails) backgroundDetails.open = false;
      scrollPanelRightToTop();
    });
  }
  if (bgStatusEl) {
    bgStatusEl.addEventListener('click', function () {
      if (backgroundDetails) backgroundDetails.open = false;
      scrollPanelRightToTop();
    });
  }

  if (document.body && typeof MutationObserver !== 'undefined') {
    const themeObserver = new MutationObserver(function () {
      enforceBackgroundButtonsThemeSizing();
    });
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  enforceBackgroundButtonsThemeSizing();

  function ensureGifshotLoaded() {
    if (typeof gifshot !== 'undefined') return Promise.resolve();
    if (gifshotLoadPromise) return gifshotLoadPromise;
    gifshotLoadPromise = new Promise(function (resolve, reject) {
      const urls = [
        'https://cdn.jsdelivr.net/npm/gifshot@0.4.5/build/gifshot.min.js',
        'https://unpkg.com/gifshot@0.4.5/build/gifshot.min.js'
      ];
      let idx = 0;
      function tryNext() {
        if (typeof gifshot !== 'undefined') {
          resolve();
          return;
        }
        if (idx >= urls.length) {
          reject(new Error('GIF library unavailable'));
          return;
        }
        const s = document.createElement('script');
        s.src = urls[idx++];
        s.async = true;
        s.onload = function () {
          if (typeof gifshot !== 'undefined') resolve();
          else tryNext();
        };
        s.onerror = function () {
          tryNext();
        };
        document.head.appendChild(s);
      }
      tryNext();
    }).catch(function (err) {
      gifshotLoadPromise = null;
      throw err;
    });
    return gifshotLoadPromise;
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
    const lctx = getLayerCanvasContext(layerCanvas);
    if (!lctx) return;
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
    updateTimelineThumbForFrame(currentFrameIndex);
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
    const lctx = getLayerCanvasContext(layerCanvases[currentLayerIndex]);
    if (!lctx) return;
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
    updateTimelineThumbForFrame(currentFrameIndex);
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
    if (
      textEditingActive &&
      currentColorTarget === 'brush' &&
      textEditTextarea &&
      colorModalInput
    ) {
      const ink = normalizeHex6ForUi(colorModalInput.value);
      const paper = paperBackdropForCanvasTextInk(ink);
      textEditTextarea.style.color = ink;
      textEditTextarea.style.backgroundColor = paper;
      textEditTextarea.style.caretColor = ink;
    }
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
    if (textEditingActive) applyTextEditTextareaInkPreview();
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
    updateTimelineActiveOnly();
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

  /** Время начала клипа по номеру кадра (1-based), в секундах по шкале проекта. */
  function getStartTimeSecForFrame1Based(frame1) {
    const n = frames.length ? frames.length : 1;
    const raw = typeof frame1 === 'number' ? frame1 : parseInt(String(frame1), 10);
    if (Number.isNaN(raw)) return getCurrentTimeSeconds();
    const f = Math.max(1, Math.min(n, Math.round(raw)));
    return (f - 1) / getFps();
  }

  function ensureFirstTrack() {
    if (audioTracks.length === 0) {
      audioTracks.push({ id: 't' + Date.now(), name: 'Дорожка 1', muted: false, clips: [] });
    }
    return 0;
  }

  let audioContextForPlay = null;
  let audioPreviewContext = null;

  function stopAudioPreview() {
    if (audioPreviewContext) {
      try {
        audioPreviewContext.close();
      } catch (e) {}
      audioPreviewContext = null;
    }
  }

  /** Прослушивание одной дорожки (без анимации кадров); останавливает общий «Смотреть». */
  function playAudioTrackPreview(trackIndex) {
    const track = audioTracks[trackIndex];
    if (!track) return;
    const hasAudio = (track.clips || []).some(function (c) {
      return c.buffer && c.buffer.byteLength;
    });
    if (!hasAudio) return;
    stopAudioPreview();
    pause();
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioPreviewContext = ctx;
      const startAt = ctx.currentTime;
      let trackEnd = 0.1;
      (track.clips || []).forEach(function (c) {
        if (!c.buffer || !c.buffer.byteLength) return;
        const rate = c.playbackRate > 0 ? c.playbackRate : 1;
        const eff = (c.duration > 0 ? c.duration : 60) / rate;
        trackEnd = Math.max(trackEnd, c.startTime + eff);
      });
      const durationSec = Math.max(getProjectDurationSeconds(), trackEnd);
      const toDecode = [];
      (track.clips || []).forEach(function (c) {
        if (c.buffer && c.buffer.byteLength && c.startTime < durationSec) {
          toDecode.push({ clip: c });
        }
      });
      Promise.all(
        toDecode.map(function (item) {
          return ctx.decodeAudioData(item.clip.buffer.slice(0)).then(function (buf) {
            const cc = item.clip;
            if (cc.duration <= 0) cc.duration = buf.duration;
            const rate = cc.playbackRate > 0 ? cc.playbackRate : 1;
            return { buf: buf, startTime: cc.startTime, duration: cc.duration, playbackRate: rate };
          });
        })
      )
        .then(function (decoded) {
          if (!audioPreviewContext || audioPreviewContext !== ctx) return;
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
        })
        .catch(function () {
          stopAudioPreview();
        });
    } catch (e) {
      stopAudioPreview();
    }
  }

  /** Прослушивание выбранного клипа целиком. */
  function playAudioClipPreview(trackIndex, clipIndex) {
    const clip = audioTracks[trackIndex] && audioTracks[trackIndex].clips[clipIndex];
    if (!clip || !clip.buffer || !clip.buffer.byteLength) return;
    stopAudioPreview();
    pause();
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioPreviewContext = ctx;
      const startAt = ctx.currentTime;
      ctx.decodeAudioData(clip.buffer.slice(0)).then(function (buf) {
        if (!audioPreviewContext || audioPreviewContext !== ctx) return;
        if (clip.duration <= 0) clip.duration = buf.duration;
        const rate = clip.playbackRate > 0 ? clip.playbackRate : 1;
        const source = ctx.createBufferSource();
        source.buffer = buf;
        source.connect(ctx.destination);
        source.playbackRate.value = rate;
        const dur = Math.min(buf.duration, clip.duration > 0 ? clip.duration : buf.duration);
        if (dur > 0) {
          source.start(startAt, 0, dur);
          source.onended = function () {
            if (audioPreviewContext === ctx) stopAudioPreview();
          };
        } else {
          stopAudioPreview();
        }
      }).catch(function () {
        stopAudioPreview();
      });
    } catch (e) {
      stopAudioPreview();
    }
  }

  function play() {
    if (frames.length === 0) return;
    stopAudioPreview();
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
        scrollTimelineActiveThumbIntoView('auto');
        updatePlayhead();
        if (typeof updateAudioPlayhead === 'function') updateAudioPlayhead();
      }
      animationId = requestAnimationFrame(tick);
    }

    lastPlayTime = 0;
    scrollTimelineActiveThumbIntoView('auto');
    updatePlayhead();
    animationId = requestAnimationFrame(tick);
  }

  function pause() {
    var hadAnim = !!animationId;
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    stopAudioPreview();
    if (audioContextForPlay) {
      try { audioContextForPlay.close(); } catch (e) {}
      audioContextForPlay = null;
    }
    if (hadAnim) {
      updateTimelineActiveOnly();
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
    pendingAddStartSec = null;
    audioFileInput.click();
  });

  function applyRecordedAudioAsProject(blob) {
    const reader = new FileReader();
    reader.onload = function () {
      const trackIndex = recordingToTrackIndex !== null ? recordingToTrackIndex : ensureFirstTrack();
      const startSec = recordingClipStartSec !== null ? recordingClipStartSec : getCurrentTimeSeconds();
      recordingToTrackIndex = null;
      recordingClipStartSec = null;
      addClip(trackIndex, startSec, reader.result, blob.type || 'audio/webm', 'Звукозапись');
      if (btnRecordVoice) {
        btnRecordVoice.textContent = 'Записать озвучку';
        btnRecordVoice.classList.remove('recording');
      }
      syncSoundRecordingLedState();
      if (audioNameEl) audioNameEl.textContent = 'Добавлено: Звукозапись';
    };
    reader.readAsArrayBuffer(blob);
  }

  // --- Аудио-таймлайн: рендер и кнопки ---
  const audioTracksEl = document.getElementById('audio-tracks');
  const btnAddAudioTrack = document.getElementById('btn-add-audio-track');
  const audioClipActionsEl = document.getElementById('audio-clip-actions');
  const audioClipSpeedWrapEl = document.getElementById('audio-clip-speed-wrap');
  const audioClipSpeedInput = document.getElementById('audio-clip-speed');
  const btnAudioClipPlay = document.getElementById('btn-audio-clip-play');
  const btnAudioClipDelete = document.getElementById('btn-audio-clip-delete');
  const btnAudioClipReplace = document.getElementById('btn-audio-clip-replace');
  const btnAudioClipDuplicate = document.getElementById('btn-audio-clip-duplicate');
  let replacingAudioClip = null;
  /** Время начала для следующего клипа с дорожки (запись/файл), если не из панели «Звук». */
  let recordingClipStartSec = null;
  let pendingAddStartSec = null;
  let addingToTrackIndex = null;
  let recordingToTrackIndex = null;
  let draggingClip = false;
  let audioTrackManualPanPct = Object.create(null);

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
      syncVoiceRecMicSelectFromMain();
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
  if (audioInputSelect) {
    audioInputSelect.addEventListener('change', function () {
      syncVoiceRecMicSelectFromMain();
    });
  }
  if (voiceRecMicSelectEl && audioInputSelect) {
    voiceRecMicSelectEl.addEventListener('change', function () {
      const pickedValue = voiceRecMicSelectEl.value || '';
      // Сначала пытаемся синхронизировать по value, затем по label.
      audioInputSelect.value = pickedValue;
      let matched = audioInputSelect.value === pickedValue;
      if (!matched) {
        for (let i = 0; i < audioInputSelect.options.length; i++) {
          if (audioInputSelect.options[i].value === pickedValue) {
            audioInputSelect.selectedIndex = i;
            matched = true;
            break;
          }
        }
      }
      const pickedOpt = voiceRecMicSelectEl.options[voiceRecMicSelectEl.selectedIndex];
      const pickedLabel = pickedOpt ? pickedOpt.textContent : '';
      if (!matched && pickedLabel) {
        for (let i = 0; i < audioInputSelect.options.length; i++) {
          const t = (audioInputSelect.options[i].textContent || '').trim();
          if (t === String(pickedLabel).trim()) {
            audioInputSelect.selectedIndex = i;
            matched = true;
            break;
          }
        }
      }
      const ev = new Event('change', { bubbles: true });
      audioInputSelect.dispatchEvent(ev);
    });
  }
  if (voiceRecStartFrameSelectEl) {
    voiceRecStartFrameSelectEl.addEventListener('change', function () {
      const f = parseInt(voiceRecStartFrameSelectEl.value, 10);
      if (Number.isNaN(f) || f < 1) return;
      voiceRecTargetStartSec = getStartTimeSecForFrame1Based(f);
      loadFrame(Math.max(0, Math.min((frames.length || 1) - 1, f - 1)));
    });
  }

  (function initMicSelectHoverToast() {
    const micTipEl = document.getElementById('mic-select-tooltip');
    if (!audioInputSelect || !micTipEl) return;
    let micTipShowTimer = null;
    let micTipHideTimer = null;
    function placeMicSelectTooltip() {
      const r = audioInputSelect.getBoundingClientRect();
      const w = Math.min(320, Math.max(240, window.innerWidth - 16));
      let left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
      let top = r.bottom + 8;
      micTipEl.style.width = w + 'px';
      micTipEl.style.left = left + 'px';
      micTipEl.style.top = top + 'px';
      requestAnimationFrame(function () {
        const h = micTipEl.offsetHeight;
        if (top + h > window.innerHeight - 8) {
          top = Math.max(8, r.top - h - 8);
          micTipEl.style.top = top + 'px';
        }
      });
    }
    function showMicSelectTooltipDelayed() {
      clearTimeout(micTipHideTimer);
      micTipHideTimer = null;
      clearTimeout(micTipShowTimer);
      micTipShowTimer = setTimeout(function () {
        micTipShowTimer = null;
        micTipEl.classList.remove('hidden');
        micTipEl.setAttribute('aria-hidden', 'false');
        placeMicSelectTooltip();
      }, 280);
    }
    function showMicSelectTooltipNow() {
      clearTimeout(micTipHideTimer);
      micTipHideTimer = null;
      clearTimeout(micTipShowTimer);
      micTipShowTimer = null;
      micTipEl.classList.remove('hidden');
      micTipEl.setAttribute('aria-hidden', 'false');
      placeMicSelectTooltip();
    }
    function hideMicSelectTooltip() {
      clearTimeout(micTipShowTimer);
      micTipShowTimer = null;
      clearTimeout(micTipHideTimer);
      micTipHideTimer = setTimeout(function () {
        micTipHideTimer = null;
        micTipEl.classList.add('hidden');
        micTipEl.setAttribute('aria-hidden', 'true');
      }, 160);
    }
    audioInputSelect.addEventListener('mouseenter', showMicSelectTooltipDelayed);
    audioInputSelect.addEventListener('mouseleave', hideMicSelectTooltip);
    audioInputSelect.addEventListener('focus', showMicSelectTooltipNow);
    audioInputSelect.addEventListener('blur', hideMicSelectTooltip);
    window.addEventListener('resize', function () {
      if (!micTipEl.classList.contains('hidden')) placeMicSelectTooltip();
    });
    document.addEventListener('scroll', function () {
      if (!micTipEl.classList.contains('hidden')) placeMicSelectTooltip();
    }, true);
  })();

  if (btnVoiceRecStart) {
    btnVoiceRecStart.addEventListener('click', function () {
      startVoiceRecordingNow();
    });
  }
  if (btnVoiceRecPause) {
    btnVoiceRecPause.addEventListener('click', function () {
      pauseVoiceRecordingNow();
    });
  }
  if (btnVoiceRecStop) {
    btnVoiceRecStop.addEventListener('click', function () {
      stopVoiceRecordingWithAction('none');
    });
  }
  if (btnVoiceRecApply) {
    btnVoiceRecApply.addEventListener('click', function () {
      stopVoiceRecordingWithAction('apply');
    });
  }
  if (btnVoiceRecCancel) {
    btnVoiceRecCancel.addEventListener('click', function () {
      stopVoiceRecordingWithAction('cancel');
    });
  }
  if (btnVoiceRecRedo) {
    btnVoiceRecRedo.addEventListener('click', function () {
      const hasRecordedData =
        !!voiceRecDraftBlob ||
        voiceRecState === 'recording' ||
        voiceRecState === 'paused' ||
        voiceRecState === 'stopped' ||
        (voiceChunks && voiceChunks.length > 0);
      if (hasRecordedData) {
        const ok = window.confirm(
          'Текущая звукозапись будет безвозвратно удалена. Продолжить?'
        );
        if (!ok) return;
      }
      stopVoiceRecordingWithAction('redo');
    });
  }
  if (btnVoiceRecExport) {
    btnVoiceRecExport.addEventListener('click', function () {
      stopVoiceRecordingWithAction('export');
    });
  }
  if (voiceRecModal) {
    voiceRecModal.addEventListener('click', function (e) {
      if (e.target === voiceRecModal) {
        stopVoiceRecordingWithAction('cancel');
      }
    });
  }
  if (voiceRecModalHeadEl && voiceRecModalBoxEl) {
    voiceRecModalHeadEl.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const baseX = voiceRecModalOffsetX;
      const baseY = voiceRecModalOffsetY;
      function onMove(ev) {
        voiceRecModalOffsetX = baseX + (ev.clientX - startX);
        voiceRecModalOffsetY = baseY + (ev.clientY - startY);
        applyVoiceRecModalOffset();
      }
      function onUp() {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointercancel', onUp);
      }
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (!voiceRecModal || voiceRecModal.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      flashVoiceRecHotkey(btnVoiceRecCancel);
      stopVoiceRecordingWithAction('cancel');
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName ? String(e.target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      if (voiceRecState === 'recording') {
        flashVoiceRecHotkey(btnVoiceRecPause);
        pauseVoiceRecordingNow();
      } else {
        flashVoiceRecHotkey(btnVoiceRecStart);
        startVoiceRecordingNow();
      }
      return;
    }
    if (e.key === 'r' || e.key === 'R' || e.code === 'KeyR') {
      e.preventDefault();
      flashVoiceRecHotkey(btnVoiceRecStart);
      startVoiceRecordingNow();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      flashVoiceRecHotkey(btnVoiceRecApply);
      stopVoiceRecordingWithAction('apply');
    }
  });
  renderVoiceRecordTime();
  updateVoiceRecButtons();

  function renderAudioTimeline() {
    if (!audioTracksEl) return;
    if (audioClipActionsEl && audioClipActionsEl.parentNode) {
      if (!audioClipActionsEl._defaultParent) audioClipActionsEl._defaultParent = audioClipActionsEl.parentNode;
      audioClipActionsEl.parentNode.removeChild(audioClipActionsEl);
    }
    if (audioClipSpeedWrapEl && audioClipSpeedWrapEl.parentNode) {
      if (!audioClipSpeedWrapEl._defaultParent) audioClipSpeedWrapEl._defaultParent = audioClipSpeedWrapEl.parentNode;
      audioClipSpeedWrapEl.parentNode.removeChild(audioClipSpeedWrapEl);
    }
    const durationSec = Math.max(0.1, getProjectDurationSeconds());
    audioTracksEl.innerHTML = '';
    audioTracks.forEach(function (track, trackIndex) {
      function getTrackMaxContentPct() {
        var maxPct = 100;
        (track.clips || []).forEach(function (clip) {
          if (!clip) return;
          var rate = clip.playbackRate || 1;
          var effectiveDur = clip.duration > 0 ? clip.duration / rate : 0.1;
          var endSec = Math.max(0, (clip.startTime || 0) + effectiveDur);
          maxPct = Math.max(maxPct, (endSec / durationSec) * 100);
        });
        var hasDraftOrActive =
          voiceRecState === 'recording' ||
          voiceRecState === 'paused' ||
          voiceRecState === 'stopped' ||
          !!voiceRecDraftBlob ||
          !!(voiceChunks && voiceChunks.length);
        if (
          hasDraftOrActive &&
          voiceRecTargetTrackIndex === trackIndex &&
          voiceRecModal &&
          !voiceRecModal.classList.contains('hidden')
        ) {
          var recPosSec = Math.max(0, (voiceRecTargetStartSec || 0) + Math.max(0, getVoiceRecordElapsedMs() / 1000));
          maxPct = Math.max(maxPct, (recPosSec / durationSec) * 100);
        }
        return maxPct;
      }
      const numFrames = Math.max(1, frames.length);
      const trackMaxPanPct = Math.max(0, getTrackMaxContentPct() - 100);
      var storedPan = Number(audioTrackManualPanPct[trackIndex]);
      if (!Number.isFinite(storedPan)) storedPan = 0;
      storedPan = Math.max(0, Math.min(trackMaxPanPct, storedPan));
      audioTrackManualPanPct[trackIndex] = storedPan;
      const row = document.createElement('div');
      row.className = 'audio-track-row';
      const btnMute = document.createElement('button');
      btnMute.type = 'button';
      btnMute.className = 'audio-track-mute-btn' + (track.muted ? ' muted' : '');
      btnMute.title = track.muted ? 'Включить дорожку' : 'Выключить звук дорожки';
      btnMute.innerHTML = track.muted
        ? '<svg class="audio-mute-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m18.5 8.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
        : '<svg class="audio-mute-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M17.66 6.34a8 8 0 0 1 0 11.32" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M19.07 4.93c3.9 3.91 3.91 10.17 0 14.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      btnMute.addEventListener('click', function () {
        track.muted = !track.muted;
        renderAudioTimeline();
        scheduleSaveProject();
      });
      const btnTrackPlay = document.createElement('button');
      btnTrackPlay.type = 'button';
      btnTrackPlay.className = 'audio-track-preview-btn';
      btnTrackPlay.title = 'Прослушать дорожку';
      btnTrackPlay.setAttribute('aria-label', 'Прослушать дорожку');
      btnTrackPlay.innerHTML =
        '<svg class="audio-track-preview-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round" d="M9.5 6.2c0-.88 1.07-1.33 1.7-.7l8.2 7.1c.4.35.4 1 0 1.35l-8.2 7.1c-.63.63-1.7.18-1.7-.7V6.2Z"/></svg>';
      var trackHasPreviewAudio = (track.clips || []).some(function (c) {
        return c.buffer && c.buffer.byteLength;
      });
      btnTrackPlay.disabled = !trackHasPreviewAudio;
      btnTrackPlay.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!trackHasPreviewAudio) return;
        playAudioTrackPreview(trackIndex);
      });
      const label = document.createElement('span');
      label.className = 'audio-track-label';
      label.textContent = track.name;
      var editingClipOnThisTrack = false;
      if (selectedAudioClip && selectedAudioClip.trackIndex === trackIndex) {
        var _selClip = track.clips[selectedAudioClip.clipIndex];
        editingClipOnThisTrack = !!(_selClip && _selClip.buffer);
      }
      const startWrap = document.createElement('div');
      startWrap.className = 'audio-track-start-field';
      const startLbl = document.createElement('span');
      startLbl.className = 'audio-track-start-field-label';
      startLbl.textContent = 'С кадра';
      if (editingClipOnThisTrack) {
        startLbl.title =
          'Начало выбранного звукового клипа. Если клип не выделен — здесь задаётся кадр для новой записи или файла на дорожке.';
      } else {
        startLbl.title =
          'С какого кадра начинать новую запись с микрофона или добавление файла для этой дорожки';
      }
      const selStart = document.createElement('select');
      selStart.className = 'audio-track-start-frame-select';
      if (editingClipOnThisTrack) {
        selStart.title = 'Переместить начало выбранного клипа на этот кадр проекта';
        selStart.setAttribute('aria-label', 'Кадр начала выбранного клипа');
      } else {
        selStart.title =
          'Выбери стартовый кадр: новая запись или файл для этой дорожки начнутся с этого кадра';
        selStart.setAttribute('aria-label', 'Кадр начала для записи или файла на этой дорожке');
      }
      for (var fi = 1; fi <= numFrames; fi++) {
        var opt = document.createElement('option');
        opt.value = String(fi);
        opt.textContent = String(fi);
        selStart.appendChild(opt);
      }
      if (editingClipOnThisTrack) {
        var clipForStart = track.clips[selectedAudioClip.clipIndex];
        var fpsStart = getFps();
        var clipStartFrame = Math.max(
          1,
          Math.min(numFrames, Math.round(1 + clipForStart.startTime * fpsStart))
        );
        selStart.value = String(clipStartFrame);
      } else {
        var prefStart = track.addFromFrame1Based;
        if (!(prefStart >= 1 && prefStart <= numFrames)) {
          prefStart = currentFrameIndex + 1;
        }
        prefStart = Math.max(1, Math.min(numFrames, prefStart));
        track.addFromFrame1Based = prefStart;
        selStart.value = String(prefStart);
      }
      if (!(track.addFromFrame1Based >= 1 && track.addFromFrame1Based <= numFrames)) {
        track.addFromFrame1Based = Math.max(1, Math.min(numFrames, currentFrameIndex + 1));
      }
      selStart.addEventListener('change', function () {
        var v = parseInt(selStart.value, 10);
        if (Number.isNaN(v)) return;
        v = Math.max(1, Math.min(numFrames, v));
        var clipEdit =
          selectedAudioClip &&
          selectedAudioClip.trackIndex === trackIndex &&
          track.clips[selectedAudioClip.clipIndex] &&
          track.clips[selectedAudioClip.clipIndex].buffer;
        if (clipEdit) {
          var cl = track.clips[selectedAudioClip.clipIndex];
          var fpsCh = getFps();
          var durationSecCh = getProjectDurationSeconds();
          var exactTime = (v - 1) / fpsCh;
          cl.startTime = Math.max(0, Math.min(durationSecCh, exactTime));
          var appliedFrame = Math.round(1 + cl.startTime * fpsCh);
          appliedFrame = Math.max(1, Math.min(frames.length || 1, appliedFrame));
          selStart.value = String(appliedFrame);
          renderAudioTimeline();
          scheduleSaveProject();
          updateAudioClipActionsPanel();
        } else {
          track.addFromFrame1Based = v;
          loadFrame(v - 1);
          scheduleSaveProject();
        }
      });
      startWrap.appendChild(startLbl);
      startWrap.appendChild(selStart);
      function scrollTimelineAudio(mode) {
        var maxLeft = trackMaxPanPct;
        var current = Number(audioTrackManualPanPct[trackIndex]) || 0;
        var step;
        if (maxLeft < 16) {
          step = Math.max(1.2, maxLeft * 0.08);
        } else if (maxLeft > 78) {
          step = Math.max(5, Math.min(38, maxLeft * 0.2));
        } else {
          step = Math.max(2.5, Math.min(24, maxLeft * 0.125));
        }
        var next = current;
        if (mode === 'home') {
          next = 0;
        } else if (mode === 'end') {
          next = maxLeft;
        } else if (mode === 'left') {
          next = current - step;
        } else {
          next = current + step;
        }
        next = Math.max(0, Math.min(maxLeft, next));
        if (Math.abs(next - current) < 0.001) return;
        audioTrackManualPanPct[trackIndex] = next;
        renderAudioTimeline();
      }
      function makeTrackNavBtn(kind) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'audio-track-nav-btn audio-track-nav-btn-' + kind;
        var title = '';
        var action = '';
        var glyph = '';
        if (kind === 'home-left') {
          title = 'К началу дорожки';
          action = 'home';
          glyph = 'home-left';
        } else if (kind === 'left') {
          title = 'Прокрутить дорожку влево';
          action = 'left';
          glyph = '◀';
        } else if (kind === 'right') {
          title = 'Прокрутить дорожку вправо';
          action = 'right';
          glyph = '▶';
        } else {
          title = 'К концу дорожки';
          action = 'end';
          glyph = 'home-right';
        }
        btn.title = title;
        btn.setAttribute('aria-label', title);
        if (trackMaxPanPct <= 0.001) btn.disabled = true;
        if (glyph === 'home-left') {
          btn.innerHTML =
            '<svg class="audio-nav-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M4 5.5v13" fill="none"/><polygon fill="currentColor" points="20,12 10.5,6.2 10.5,17.8"/></svg>';
        } else if (glyph === 'home-right') {
          btn.innerHTML =
            '<svg class="audio-nav-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><polygon fill="currentColor" points="4,12 13.5,6.2 13.5,17.8"/><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M20 5.5v13" fill="none"/></svg>';
        } else if (kind === 'left') {
          btn.innerHTML =
            '<svg class="audio-nav-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="m14 7-5 5 5 5"/></svg>';
        } else {
          btn.innerHTML =
            '<svg class="audio-nav-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="m10 7 5 5-5 5"/></svg>';
        }
        btn.addEventListener('click', function () {
          scrollTimelineAudio(action);
        });
        return btn;
      }
      const strip = document.createElement('div');
      strip.className = 'audio-track-strip';
      strip.setAttribute('data-track-index', String(trackIndex));
      strip.style.setProperty('--rec-manual-pan-pct', storedPan.toFixed(4));
      const stripContent = document.createElement('div');
      stripContent.className = 'audio-track-strip-content';
      const navLeftWrap = document.createElement('div');
      navLeftWrap.className = 'audio-track-nav-group audio-track-nav-group-left';
      navLeftWrap.appendChild(makeTrackNavBtn('home-left'));
      navLeftWrap.appendChild(makeTrackNavBtn('left'));
      const navRightWrap = document.createElement('div');
      navRightWrap.className = 'audio-track-nav-group audio-track-nav-group-right';
      navRightWrap.appendChild(makeTrackNavBtn('right'));
      navRightWrap.appendChild(makeTrackNavBtn('home-right'));
      const panIndicator = document.createElement('span');
      panIndicator.className = 'audio-track-pan-indicator';
      var panPct = trackMaxPanPct > 0.001 ? (storedPan / trackMaxPanPct) * 100 : 0;
      panIndicator.textContent = Math.round(Math.max(0, Math.min(100, panPct))) + '%';
      panIndicator.title = 'Позиция просмотра длинной дорожки';
      const gridStep = 100 / numFrames;
      const grid = document.createElement('div');
      grid.className = 'audio-strip-grid';
      grid.style.backgroundImage = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0, rgba(255,255,255,0.12) 1px, transparent 1px, transparent ' + gridStep + '%)';
      stripContent.appendChild(grid);
      const inlineRuler = document.createElement('div');
      inlineRuler.className = 'audio-strip-ruler-inline';
      for (var rf = 1; rf <= numFrames; rf++) {
        var rSpan = document.createElement('span');
        rSpan.className = 'audio-ruler-num';
        rSpan.textContent = rf;
        rSpan.style.left = ((rf - 1) / numFrames * 100) + '%';
        inlineRuler.appendChild(rSpan);
      }
      stripContent.appendChild(inlineRuler);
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
        const clipDisplayName =
          clip.name === 'Озвучка' || clip.name === 'Трек' ? 'Звукозапись' : clip.name;
        block.title =
          clipDisplayName +
          ' (' +
          clip.startTime.toFixed(1) +
          ' с)' +
          (rate !== 1 ? ', скорость ' + rate + '×' : '');
        block.textContent =
          width < 8 ? '♪' : (clipDisplayName.length > 12 ? clipDisplayName.slice(0, 10) + '…' : clipDisplayName);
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
        stripContent.appendChild(block);
      });
      const playheadLine = document.createElement('div');
      playheadLine.className = 'audio-strip-playhead';
      playheadLine.style.left = (getCurrentTimeSeconds() / durationSec) * 100 + '%';
      stripContent.appendChild(playheadLine);
      strip.appendChild(stripContent);
      const actions = document.createElement('div');
      actions.className = 'audio-track-actions';
      const btnRec = document.createElement('button');
      btnRec.type = 'button';
      btnRec.className = 'audio-track-action-btn';
      btnRec.innerHTML =
        '<svg class="audio-track-action-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M19 11a7 7 0 0 1-14 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 18v3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="audio-track-action-label">Записать</span>';
      if (editingClipOnThisTrack) {
        btnRec.title =
          'Новая запись начнётся с кадра ' +
          track.addFromFrame1Based +
          ' (запомненного для дорожки). Селектор «С кадра» сейчас задаёт начало выбранного клипа.';
      } else {
        btnRec.title = 'Открыть панель звукозаписи с позиции «С кадра»';
      }
      const btnLoad = document.createElement('button');
      btnLoad.type = 'button';
      btnLoad.className = 'audio-track-action-btn';
      btnLoad.innerHTML =
        '<svg class="audio-track-action-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M14 3H6.2C5 3 4 4 4 5.2v13.6C4 20 5 21 6.2 21h11.6c1.2 0 2.2-1 2.2-2.2V8l-6-5Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 3v5h5" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 14h6M9 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="audio-track-action-label">Файл</span>';
      if (editingClipOnThisTrack) {
        btnLoad.title =
          'Новый файл начнётся с кадра ' +
          track.addFromFrame1Based +
          ' (запомненного для дорожки). Селектор «С кадра» сейчас задаёт начало выбранного клипа.';
      } else {
        btnLoad.title = 'Добавить файл с позиции «С кадра»';
      }
      btnRec.addEventListener('click', function () {
        ensureFirstTrack();
        var recFrom = track.addFromFrame1Based;
        if (!(recFrom >= 1 && recFrom <= numFrames)) {
          recFrom = Math.max(1, Math.min(numFrames, currentFrameIndex + 1));
        }
        loadFrame(Math.max(0, Math.min(numFrames - 1, recFrom - 1)));
        openVoiceRecModal({
          trackIndex: trackIndex,
          startSec: getStartTimeSecForFrame1Based(recFrom)
        });
      });
      btnLoad.addEventListener('click', function () {
        replacingAudioClip = null;
        addingToTrackIndex = trackIndex;
        var addFrom = track.addFromFrame1Based;
        if (!(addFrom >= 1 && addFrom <= numFrames)) {
          addFrom = Math.max(1, Math.min(numFrames, currentFrameIndex + 1));
        }
        loadFrame(Math.max(0, Math.min(numFrames - 1, addFrom - 1)));
        pendingAddStartSec = getStartTimeSecForFrame1Based(addFrom);
        audioFileInput.click();
      });
      const btnDelTrack = document.createElement('button');
      btnDelTrack.type = 'button';
      btnDelTrack.className = 'audio-track-delete-btn';
      btnDelTrack.innerHTML =
        '<svg class="audio-track-delete-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M4 7h16" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M17 7v12.2c0 1.2-1 2.1-2.1 2.1H9.1c-1.2 0-2.1-1-2.1-2.1V7" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 7V5.3c0-1 .9-1.8 1.9-1.8h2.2c1 0 1.9.8 1.9 1.8V7" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 11v6.5M14 11v6.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>';
      btnDelTrack.title = 'Удалить дорожку';
      btnDelTrack.setAttribute('aria-label', 'Удалить дорожку');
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
      row.appendChild(btnTrackPlay);
      row.appendChild(label);
      row.appendChild(startWrap);
      if (selectedAudioClip && selectedAudioClip.trackIndex === trackIndex && audioClipSpeedWrapEl) {
        row.appendChild(audioClipSpeedWrapEl);
        audioClipSpeedWrapEl.classList.remove('hidden');
        audioClipSpeedWrapEl.setAttribute('aria-hidden', 'false');
      }
      row.appendChild(navLeftWrap);
      row.appendChild(strip);
      row.appendChild(panIndicator);
      row.appendChild(navRightWrap);
      if (selectedAudioClip && selectedAudioClip.trackIndex === trackIndex && audioClipActionsEl) {
        row.appendChild(audioClipActionsEl);
        audioClipActionsEl.classList.remove('hidden');
      }
      row.appendChild(actions);
      audioTracksEl.appendChild(row);
    });
    if (audioClipActionsEl && !audioClipActionsEl.parentNode && audioClipActionsEl._defaultParent) {
      audioClipActionsEl._defaultParent.appendChild(audioClipActionsEl);
      audioClipActionsEl.classList.add('hidden');
    }
    if (audioClipSpeedWrapEl && !audioClipSpeedWrapEl.parentNode && audioClipSpeedWrapEl._defaultParent) {
      audioClipSpeedWrapEl._defaultParent.appendChild(audioClipSpeedWrapEl);
      audioClipSpeedWrapEl.classList.add('hidden');
      audioClipSpeedWrapEl.setAttribute('aria-hidden', 'true');
    }
    updateVoiceRecTrackProgressMarker();
  }

  if (btnAddAudioTrack) {
    btnAddAudioTrack.addEventListener('click', function () {
      audioTracks.push({ id: 't' + Date.now(), name: 'Дорожка ' + (audioTracks.length + 1), muted: false, clips: [] });
      renderAudioTimeline();
      scheduleSaveProject();
    });
  }

  function updateAudioClipActionsPanel() {
    if (!selectedAudioClip || !audioClipSpeedInput) return;
    const tr = audioTracks[selectedAudioClip.trackIndex];
    const clip = tr && tr.clips[selectedAudioClip.clipIndex];
    if (!clip) return;
    const rate = clip.playbackRate || 1;
    const rateRounded = Math.round(rate * 100) / 100;
    audioClipSpeedInput.value = rateRounded === 1 ? '1' : rateRounded.toFixed(2);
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

  if (btnAudioClipPlay) {
    btnAudioClipPlay.addEventListener('click', function () {
      if (!selectedAudioClip) return;
      const tr = audioTracks[selectedAudioClip.trackIndex];
      const clip = tr && tr.clips[selectedAudioClip.clipIndex];
      if (!clip || !clip.buffer) return;
      playAudioClipPreview(selectedAudioClip.trackIndex, selectedAudioClip.clipIndex);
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
    if (!file) {
      pendingAddStartSec = null;
      addingToTrackIndex = null;
      replacingAudioClip = null;
      return;
    }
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
        const startSec = pendingAddStartSec !== null ? pendingAddStartSec : getCurrentTimeSeconds();
        addingToTrackIndex = null;
        pendingAddStartSec = null;
        addClip(trackIndex, startSec, reader.result, file.type || '', file.name);
        if (audioNameEl) audioNameEl.textContent = 'Добавлено: ' + file.name;
      }
    };
    reader.readAsArrayBuffer(file);
  });

  if (btnRecordVoice) {
    btnRecordVoice.addEventListener('click', function () {
      openVoiceRecModal({
        trackIndex: ensureFirstTrack(),
        startSec: getCurrentTimeSeconds()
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
    ensureGifshotLoaded().then(function () {
      const fps = getFps();
      const images = [];
      for (let i = 0; i < frames.length; i++) {
        const off = getCompositeImageDataForFrame(i);
        if (off) images.push(off.toDataURL('image/png'));
      }
      gifshot.createGIF({
        images: images,
        gifWidth: W,
        gifHeight: H,
        interval: 1 / fps
      }, (obj) => {
        btnExportGif.disabled = false;
        if (obj.error) {
          showExportStatus('Ошибка GIF: ' + obj.error, 'error');
          return;
        }
        const a = document.createElement('a');
        a.href = obj.image;
        a.download = 'mult.gif';
        a.click();
        showExportStatus('GIF сохранён!', 'success');
      });
    }).catch(function () {
      btnExportGif.disabled = false;
      showExportStatus('Не удалось загрузить библиотеку GIF (нужен интернет). Видео-экспорт работает без неё.', 'error');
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
  const autosaveToolbarWrapEl = document.querySelector('.toolbar-item-restore .toolbar-icon-with-status');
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
      autosaveSnapshotCount = entries.length;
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

  function formatAutosaveAgoShort(msAgo) {
    if (msAgo < 5000) return 'сейчас';
    const sec = Math.floor(msAgo / 1000);
    if (sec < 60) return sec + 'с';
    const min = Math.floor(sec / 60);
    if (min < 60) return min + 'м';
    const h = Math.floor(min / 60);
    return h + 'ч';
  }

  function updateAutosaveMiniStatus() {
    if (!autosaveMiniStatusEl) return;
    if (!lastAutosaveAt) {
      autosaveMiniStatusEl.textContent = 'Снапшоты: 0';
      autosaveMiniStatusEl.title = 'Автосейв: —';
      autosaveMiniStatusEl.setAttribute('aria-label', 'Автосейв: нет данных');
      if (btnRestoreAutosave) btnRestoreAutosave.title = 'Пока нет автосейва';
      if (autosaveToolbarWrapEl) autosaveToolbarWrapEl.title = 'Автосейв: —';
      return;
    }
    const ago = Math.max(0, Date.now() - lastAutosaveAt);
    const fullStatus = 'Автосейв: ' + formatAutosaveAgoText(ago) + ' • Снапшоты: ' + autosaveSnapshotCount;
    autosaveMiniStatusEl.textContent = 'Снап: ' + autosaveSnapshotCount + ' • ' + formatAutosaveAgoShort(ago);
    autosaveMiniStatusEl.title = fullStatus;
    autosaveMiniStatusEl.setAttribute('aria-label', fullStatus);
    if (btnRestoreAutosave) btnRestoreAutosave.title = fullStatus;
    if (autosaveToolbarWrapEl) autosaveToolbarWrapEl.title = fullStatus;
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
      autosaveSnapshotCount = entries.length;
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
    updateUndoButtonState();
    refreshAllSwatches();
    initHintAutoClose();
    updateRestoreAutosaveButtonState().then(function () {
      return getAutosaveEntries().then(function (entries) {
        autosaveSnapshotCount = entries.length;
        if (entries.length && entries[0].savedAt) lastAutosaveAt = entries[0].savedAt;
      });
    });
    updateAutosaveMiniStatus();
    if (autosaveStatusTimer) clearInterval(autosaveStatusTimer);
    autosaveStatusTimer = setInterval(updateAutosaveMiniStatus, 1000);
  });
})();
