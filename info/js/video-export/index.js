/**
 * index.js
 * Điểm tập trung xuất các thành phần của hệ thống VideoExportEngine cho Vanilla JS.
 */
(function (global) {
    'use strict';

    global.VideoExport = {
        Engine: global.VideoExportEngine,
        Config: global.VideoExportConfig,
        CanvasRenderer: global.VideoCanvasRenderer,
        AudioProcessor: global.VideoAudioProcessor,
        WebCodecsEncoder: global.VideoWebCodecsEncoder,
        MP4Muxer: global.VideoMP4Muxer,
        MediaRecorderFallback: global.VideoMediaRecorderFallback
    };
})(typeof window !== 'undefined' ? window : globalThis);
