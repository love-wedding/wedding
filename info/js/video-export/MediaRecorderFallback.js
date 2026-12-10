/**
 * MediaRecorderFallback.js
 * Phương án dự phòng khi trình duyệt không hỗ trợ WebCodecs H.264/AAC.
 * Ghi trực tiếp Canvas stream + WebAudio MediaStreamDestination.
 * Luôn báo cáo đúng định dạng thực tế (WebM hoặc MP4 nếu trình duyệt hỗ trợ), không đổi đuôi giả lập.
 */
(function (global) {
    'use strict';

    class MediaRecorderFallback {
        constructor() {
            this.recorder = null;
            this.audioCtx = null;
            this.cancelled = false;
        }

        cancel() {
            this.cancelled = true;
            try {
                if (this.recorder && this.recorder.state !== 'inactive') {
                    this.recorder.stop();
                }
            } catch (_) { }
        }

        async export({
            renderer,
            timeline,
            config,
            options,
            processedAudioBuffer = null,
            onProgress = () => { },
            shouldCancelFn = () => false
        }) {
            this.cancelled = false;
            const { width, height, fps, bitrate, guestName } = options;
            const includeAudio = Boolean(processedAudioBuffer);
            const mimeType = global.VideoExportConfig.getSupportedMediaRecorderMimeType(includeAudio);

            if (!mimeType) {
                throw new Error('Trình duyệt không hỗ trợ cả WebCodecs lẫn MediaRecorder để xuất video.');
            }

            const isRealMp4 = mimeType.toLowerCase().includes('mp4');
            const extension = isRealMp4 ? 'mp4' : 'webm';
            const canvas = renderer.initSurface(width, height, config.showBokeh !== false);

            if (typeof canvas.captureStream !== 'function') {
                throw new Error('Trình duyệt không hỗ trợ canvas.captureStream().');
            }

            const videoStream = canvas.captureStream(fps);
            const combinedTracks = [...videoStream.getVideoTracks()];

            let audioSource = null;
            if (includeAudio && processedAudioBuffer) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                this.audioCtx = new AudioCtx({ sampleRate: processedAudioBuffer.sampleRate });
                const dest = this.audioCtx.createMediaStreamDestination();
                audioSource = this.audioCtx.createBufferSource();
                audioSource.buffer = processedAudioBuffer;
                audioSource.connect(dest);
                dest.stream.getAudioTracks().forEach(t => combinedTracks.push(t));
            }

            const stream = new MediaStream(combinedTracks);
            const chunks = [];
            const totalDuration = timeline.totalDuration;
            const totalFrames = Math.max(1, Math.ceil(totalDuration * fps));

            return new Promise((resolve, reject) => {
                let rafId = null;
                const cleanup = () => {
                    if (rafId) cancelAnimationFrame(rafId);
                    try { if (audioSource) audioSource.stop(); } catch (_) { }
                    try { stream.getTracks().forEach(t => t.stop()); } catch (_) { }
                    try {
                        if (this.audioCtx && this.audioCtx.state !== 'closed') {
                            this.audioCtx.close();
                        }
                    } catch (_) { }
                    this.audioCtx = null;
                    this.recorder = null;
                };

                try {
                    this.recorder = new MediaRecorder(stream, {
                        mimeType,
                        videoBitsPerSecond: bitrate
                    });
                } catch (err) {
                    cleanup();
                    reject(new Error(`Không thể khởi tạo MediaRecorder (${mimeType}): ${err.message}`));
                    return;
                }

                this.recorder.ondataavailable = (e) => {
                    if (e.data && e.data.size > 0) chunks.push(e.data);
                };

                this.recorder.onerror = (e) => {
                    cleanup();
                    reject(e.error || new Error('Lỗi MediaRecorder trong quá trình ghi hình.'));
                };

                this.recorder.onstop = () => {
                    if (this.cancelled || shouldCancelFn()) {
                        cleanup();
                        reject(new Error('Tiến trình xuất video đã bị người dùng hủy.'));
                        return;
                    }
                    const blob = new Blob(chunks, { type: mimeType });
                    cleanup();
                    resolve({
                        blob,
                        mimeType,
                        extension,
                        isFallback: true,
                        engineUsed: `MediaRecorder Fallback (${mimeType})`,
                        totalFrames,
                        duration: totalDuration
                    });
                };

                // Render frame 0 trước khi start
                renderer.renderFrameAt(0, timeline, config, { guestName });

                const startPerf = performance.now();
                if (audioSource) {
                    if (this.audioCtx.state === 'suspended') {
                        this.audioCtx.resume().catch(() => { });
                    }
                    audioSource.start(0);
                }
                this.recorder.start(500);

                let lastReport = 0;
                const tick = () => {
                    if (this.cancelled || shouldCancelFn()) {
                        this.cancel();
                        return;
                    }

                    const elapsedSec = (performance.now() - startPerf) / 1000;
                    if (elapsedSec >= totalDuration) {
                        renderer.renderFrameAt(totalDuration - 0.001, timeline, config, { guestName });
                        onProgress({
                            stage: 'finalizing',
                            text: `Đang hoàn tất tệp ${extension.toUpperCase()}...`,
                            percent: 96,
                            frame: totalFrames,
                            totalFrames,
                            elapsedSec,
                            etaSec: 0,
                            previewCanvas: canvas
                        });
                        if (this.recorder && this.recorder.state === 'recording') {
                            this.recorder.stop();
                        }
                        return;
                    }

                    renderer.renderFrameAt(elapsedSec, timeline, config, { guestName });

                    const now = performance.now();
                    if (now - lastReport > 140) {
                        lastReport = now;
                        const currentFrame = Math.min(totalFrames, Math.floor(elapsedSec * fps));
                        const ratio = Math.min(1, elapsedSec / totalDuration);
                        onProgress({
                            stage: 'encoding',
                            text: `Chế độ dự phòng MediaRecorder (${extension.toUpperCase()}) • ${currentFrame}/${totalFrames} frames`,
                            percent: 25 + Math.round(ratio * 70),
                            frame: currentFrame,
                            totalFrames,
                            fps: Math.round(currentFrame / Math.max(0.1, elapsedSec)),
                            elapsedSec,
                            etaSec: Math.max(0, Math.round(totalDuration - elapsedSec)),
                            previewCanvas: canvas
                        });
                    }

                    rafId = requestAnimationFrame(tick);
                };

                rafId = requestAnimationFrame(tick);
            });
        }
    }

    global.VideoMediaRecorderFallback = MediaRecorderFallback;
})(typeof window !== 'undefined' ? window : globalThis);
