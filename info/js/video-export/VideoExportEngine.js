/**
 * VideoExportEngine.js
 * Bộ điều phối xuất video MP4 chuyên nghiệp:
 * - Tự động kiểm tra WebCodecs (H.264 + AAC) & MediaRecorder Fallback
 * - Tải font, ảnh và giải mã/xử lý âm thanh (cắt, lặp, âm lượng, fade-in/out)
 * - Render tuần tự từng frame theo timeline (không nạp hết frame vào RAM)
 * - Đóng gói MP4 hợp lệ, giải phóng bộ nhớ sau khi hoàn tất, hỗ trợ hủy bất cứ lúc nào
 */
(function (global) {
    'use strict';

    class VideoExportEngine {
        constructor() {
            this.isExporting = false;
            this.shouldCancel = false;
            this.activeFallback = null;
        }

        cancel() {
            this.shouldCancel = true;
            if (this.activeFallback) {
                this.activeFallback.cancel();
            }
        }

        async checkCapabilities(params) {
            return global.VideoExportConfig.checkCapabilities(params);
        }

        async exportVideo({
            slidesData = [],
            config = {},
            options = {},
            onProgress = () => { },
            onComplete = () => { },
            onError = () => { }
        }) {
            if (this.isExporting) {
                onError(new Error('Một tiến trình xuất video khác đang chạy. Vui lòng đợi hoặc hủy tiến trình cũ.'));
                return;
            }
            if (!Array.isArray(slidesData) || slidesData.length === 0) {
                onError(new Error('Chưa có slide nào để xuất video.'));
                return;
            }

            this.isExporting = true;
            this.shouldCancel = false;
            this.activeFallback = null;

            const ExportCfg = global.VideoExportConfig;
            const renderer = new global.VideoCanvasRenderer();
            const audioProc = new global.VideoAudioProcessor();
            let encoder = null;
            let muxer = null;

            const exportStartWall = performance.now();

            try {
                const resKey = options.resolution || '1080p';
                const resPreset = ExportCfg.RESOLUTIONS[resKey] || ExportCfg.RESOLUTIONS['1080p'];
                const fps = Number(options.fps) || 30;
                const qualityKey = options.quality || 'high';
                const includeAudio = options.includeAudio !== false && Boolean(options.audioSource || config.audioSource);
                const bitrate = ExportCfg.computeBitrate(resPreset.key, fps, qualityKey);
                const guestName = options.guestName !== undefined ? options.guestName : (config.guestName || '');

                // 1. Kiểm tra năng lực WebCodecs / Fallback
                onProgress({
                    stage: 'checking',
                    text: 'Đang kiểm tra năng lực phần cứng & bộ mã hóa...',
                    percent: 3,
                    elapsedSec: 0
                });

                const caps = await ExportCfg.checkCapabilities({
                    resolutionKey: resPreset.key,
                    fps,
                    qualityKey,
                    includeAudio
                });

                // Nếu WebCodecs có nhưng KHÔNG hỗ trợ độ phân giải cao (VD: 4K trên máy yếu)
                if (caps.webCodecsPresent && !caps.videoSupported && caps.suggestedFallback) {
                    throw new Error(
                        `Thiết bị/trình duyệt hiện tại không hỗ trợ mã hóa H.264 ở ${resPreset.label} (${resPreset.dimensions} @ ${fps} FPS). ` +
                        `Đề xuất chọn ${caps.suggestedFallback.label} @ ${caps.suggestedFallback.fps} FPS.`
                    );
                }

                // 2. Nạp đầy đủ font chữ tiếng Việt trước khi render
                await global.VideoCanvasRenderer.ensureFontsLoaded();

                // 3. Xây dựng timeline từng slide
                const timeline = global.VideoCanvasRenderer.buildTimeline(slidesData, config, options.transitionSec || 1.6);
                const totalDuration = timeline.totalDuration;
                const totalFrames = Math.max(1, Math.ceil(totalDuration * fps));

                // 4. Nạp trước toàn bộ ảnh
                onProgress({
                    stage: 'preload',
                    text: 'Đang tải hình ảnh chất lượng cao...',
                    percent: 6,
                    totalFrames,
                    elapsedSec: (performance.now() - exportStartWall) / 1000
                });

                await renderer.preloadImages(slidesData, config, (loaded, total) => {
                    const p = 6 + Math.round((loaded / total) * 12);
                    onProgress({
                        stage: 'preload',
                        text: `Đang nạp hình ảnh (${loaded}/${total})...`,
                        percent: p,
                        totalFrames,
                        elapsedSec: (performance.now() - exportStartWall) / 1000
                    });
                });

                if (this.shouldCancel) throw new Error('Tiến trình xuất video đã bị người dùng hủy.');

                // 5. Giải mã & xử lý nhạc nền (cắt/lặp, âm lượng, fade-in/out)
                let processedAudioBuffer = null;
                let audioWarning = '';
                if (includeAudio) {
                    onProgress({
                        stage: 'audio',
                        text: 'Đang giải mã & đồng bộ nhạc nền (fade-in / fade-out)...',
                        percent: 20,
                        totalFrames,
                        elapsedSec: (performance.now() - exportStartWall) / 1000
                    });

                    try {
                        const rawAudio = await audioProc.decodeSource(options.audioSource || config.audioSource);
                        const targetRate = caps.audioConfig ? caps.audioConfig.sampleRate : 48000;
                        processedAudioBuffer = await audioProc.renderProcessedBuffer({
                            rawBuffer: rawAudio,
                            targetDurationSec: totalDuration,
                            sampleRate: targetRate,
                            volume: options.audioVolume !== undefined ? options.audioVolume : (config.musicVolume ?? 0.85),
                            fadeInSec: options.fadeInSec !== undefined ? options.fadeInSec : 1.5,
                            fadeOutSec: options.fadeOutSec !== undefined ? options.fadeOutSec : 2.5,
                            loopAudio: options.loopAudio !== false
                        });
                    } catch (audioErr) {
                        console.warn('[VideoExportEngine] Lỗi nạp nhạc nền:', audioErr);
                        audioWarning = `Không thể nạp nhạc nền (${audioErr.message}). `;
                        processedAudioBuffer = null;
                    }
                }

                if (this.shouldCancel) throw new Error('Tiến trình xuất video đã bị người dùng hủy.');

                // 6. Nhánh WebCodecs (H.264 + AAC -> MP4 chuẩn) hoặc Fallback MediaRecorder
                const useWebCodecs = Boolean(caps.videoSupported) && (!processedAudioBuffer || Boolean(caps.audioSupported));

                if (useWebCodecs) {
                    const hasAudioTrack = Boolean(processedAudioBuffer && caps.audioConfig);
                    const canvas = renderer.initSurface(resPreset.width, resPreset.height, config.showBokeh !== false);

                    muxer = new global.VideoMP4Muxer({
                        width: resPreset.width,
                        height: resPreset.height,
                        fps,
                        hasAudio: hasAudioTrack,
                        sampleRate: hasAudioTrack ? caps.audioConfig.sampleRate : 48000,
                        numberOfChannels: 2
                    });

                    encoder = new global.VideoWebCodecsEncoder({
                        videoConfig: caps.videoConfig,
                        audioConfig: hasAudioTrack ? caps.audioConfig : null,
                        muxer
                    });
                    encoder.init();

                    // Mã hóa âm thanh AAC trước (hoặc song song) vì AudioBuffer đã sẵn sàng trong OfflineAudioContext
                    if (hasAudioTrack && processedAudioBuffer) {
                        onProgress({
                            stage: 'audio-encode',
                            text: 'Đang mã hóa âm thanh AAC đồng bộ timeline...',
                            percent: 24,
                            frame: 0,
                            totalFrames,
                            elapsedSec: (performance.now() - exportStartWall) / 1000
                        });
                        await audioProc.encodeBufferToAAC(
                            processedAudioBuffer,
                            encoder.getAudioEncoder(),
                            () => this.shouldCancel || Boolean(encoder.hasError())
                        );
                    }

                    if (this.shouldCancel) throw new Error('Tiến trình xuất video đã bị người dùng hủy.');
                    if (encoder.hasError()) throw encoder.hasError();

                    // Render tuần tự từng frame theo timestamp
                    const frameDurationMicros = Math.round((1 / fps) * 1_000_000);
                    const encodeStartWall = performance.now();
                    let lastProgressWall = 0;

                    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
                        if (this.shouldCancel) break;
                        if (encoder.hasError()) throw encoder.hasError();

                        await encoder.waitForVideoQueue(5, () => this.shouldCancel);
                        if (this.shouldCancel) break;

                        const currentTime = frameIdx / fps;
                        renderer.renderFrameAt(currentTime, timeline, config, { guestName });

                        const timestampMicros = Math.round(currentTime * 1_000_000);
                        const isKeyFrame = frameIdx % (fps * 2) === 0;
                        encoder.encodeCanvasFrame(canvas, timestampMicros, frameDurationMicros, isKeyFrame);

                        const now = performance.now();
                        if (now - lastProgressWall > 110 || frameIdx === totalFrames - 1) {
                            lastProgressWall = now;
                            const encodeElapsed = Math.max(0.05, (now - encodeStartWall) / 1000);
                            const totalElapsed = (now - exportStartWall) / 1000;
                            const ratio = (frameIdx + 1) / totalFrames;
                            const renderFps = Math.round((frameIdx + 1) / encodeElapsed);
                            const etaSec = Math.max(0, Math.round((encodeElapsed / ratio) - encodeElapsed));

                            onProgress({
                                stage: 'encoding',
                                text: `Đang mã hóa H.264${hasAudioTrack ? ' + AAC' : ''} (${frameIdx + 1}/${totalFrames} frames)`,
                                percent: Math.min(94, 25 + Math.round(ratio * 69)),
                                frame: frameIdx + 1,
                                totalFrames,
                                fps: renderFps,
                                elapsedSec: totalElapsed,
                                etaSec,
                                previewCanvas: canvas
                            });

                            await new Promise(r => setTimeout(r, 0));
                        }
                    }

                    if (this.shouldCancel) {
                        throw new Error('Tiến trình xuất video đã bị người dùng hủy.');
                    }

                    onProgress({
                        stage: 'finalizing',
                        text: 'Đang flush bộ mã hóa & đóng gói container MP4...',
                        percent: 96,
                        frame: totalFrames,
                        totalFrames,
                        elapsedSec: (performance.now() - exportStartWall) / 1000,
                        etaSec: 0
                    });

                    await encoder.flushAndClose();
                    const finalBlob = muxer.finalizeToBlob();
                    const fileName = ExportCfg.buildDefaultFileName(
                        config.bride,
                        config.groom,
                        options.customFileName,
                        'mp4'
                    );
                    const url = URL.createObjectURL(finalBlob);

                    onProgress({
                        stage: 'done',
                        text: 'Xuất file MP4 hoàn tất!',
                        percent: 100,
                        frame: totalFrames,
                        totalFrames,
                        elapsedSec: (performance.now() - exportStartWall) / 1000,
                        etaSec: 0
                    });

                    onComplete({
                        blob: finalBlob,
                        url,
                        fileName,
                        mimeType: 'video/mp4',
                        extension: 'mp4',
                        isFallback: false,
                        engineUsed: `WebCodecs (H.264${hasAudioTrack ? ' + AAC' : ''}) + MP4Muxer`,
                        warning: audioWarning || null,
                        duration: totalDuration,
                        width: resPreset.width,
                        height: resPreset.height,
                        fps,
                        totalFrames,
                        fileSizeBytes: finalBlob.size
                    });
                    return;
                }

                // Fallback sang MediaRecorder (khi WebCodecs không hỗ trợ H.264 hoặc AAC)
                if (!caps.mediaRecorderSupported) {
                    throw new Error(
                        'Trình duyệt hiện tại không hỗ trợ WebCodecs (H.264/AAC) và cũng không hỗ trợ MediaRecorder. ' +
                        'Vui lòng sử dụng Google Chrome hoặc Microsoft Edge phiên bản mới nhất.'
                    );
                }

                this.activeFallback = new global.VideoMediaRecorderFallback();
                const fallbackResult = await this.activeFallback.export({
                    renderer,
                    timeline,
                    config,
                    options: {
                        width: resPreset.width,
                        height: resPreset.height,
                        fps,
                        bitrate,
                        guestName
                    },
                    processedAudioBuffer,
                    onProgress,
                    shouldCancelFn: () => this.shouldCancel
                });

                const fbFileName = ExportCfg.buildDefaultFileName(
                    config.bride,
                    config.groom,
                    options.customFileName,
                    fallbackResult.extension
                );
                const fbUrl = URL.createObjectURL(fallbackResult.blob);

                onProgress({
                    stage: 'done',
                    text: `Xuất video ${fallbackResult.extension.toUpperCase()} (Fallback) hoàn tất!`,
                    percent: 100,
                    frame: fallbackResult.totalFrames,
                    totalFrames: fallbackResult.totalFrames,
                    elapsedSec: (performance.now() - exportStartWall) / 1000,
                    etaSec: 0
                });

                onComplete({
                    blob: fallbackResult.blob,
                    url: fbUrl,
                    fileName: fbFileName,
                    mimeType: fallbackResult.mimeType,
                    extension: fallbackResult.extension,
                    isFallback: true,
                    engineUsed: fallbackResult.engineUsed,
                    warning: audioWarning + (fallbackResult.extension !== 'mp4'
                        ? 'Trình duyệt không hỗ trợ WebCodecs MP4 nên hệ thống đã tự động chuyển sang MediaRecorder và xuất định dạng thực tế WebM.'
                        : ''),
                    duration: totalDuration,
                    width: resPreset.width,
                    height: resPreset.height,
                    fps,
                    totalFrames: fallbackResult.totalFrames,
                    fileSizeBytes: fallbackResult.blob.size
                });
            } catch (err) {
                const isCancel = this.shouldCancel || (err && String(err.message || '').toLowerCase().includes('hủy'));
                if (!isCancel) {
                    console.error('[VideoExportEngine] Lỗi xuất video:', err);
                }
                onError(err);
            } finally {
                if (encoder) encoder.close();
                if (muxer) muxer.dispose();
                audioProc.dispose();
                renderer.dispose();
                this.activeFallback = null;
                this.isExporting = false;
                this.shouldCancel = false;
            }
        }
    }

    global.VideoExportEngine = VideoExportEngine;
})(typeof window !== 'undefined' ? window : globalThis);
