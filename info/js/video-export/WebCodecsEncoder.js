/**
 * WebCodecsEncoder.js
 * Quản lý VideoEncoder (H.264) và AudioEncoder (AAC), điều tiết encodeQueueSize chống tràn RAM,
 * giải phóng VideoFrame ngay sau encode và flush an toàn trước khi đóng gói MP4.
 */
(function (global) {
    'use strict';

    class WebCodecsEncoder {
        constructor({ videoConfig, audioConfig = null, muxer }) {
            this.muxer = muxer;
            this.videoEncoder = null;
            this.audioEncoder = null;
            this.encodeError = null;
            this.videoConfig = videoConfig;
            this.audioConfig = audioConfig;
            this.closed = false;
        }

        init() {
            if (!this.videoConfig) {
                throw new Error('Thiếu cấu hình VideoEncoder hợp lệ.');
            }

            this.videoEncoder = new VideoEncoder({
                output: (chunk, meta) => {
                    try {
                        this.muxer.addVideoChunk(chunk, meta);
                    } catch (e) {
                        this.encodeError = e;
                    }
                },
                error: (err) => {
                    console.error('[WebCodecsEncoder] VideoEncoder error:', err);
                    this.encodeError = err;
                }
            });
            this.videoEncoder.configure(this.videoConfig);

            if (this.audioConfig) {
                this.audioEncoder = new AudioEncoder({
                    output: (chunk, meta) => {
                        try {
                            this.muxer.addAudioChunk(chunk, meta);
                        } catch (e) {
                            this.encodeError = e;
                        }
                    },
                    error: (err) => {
                        console.error('[WebCodecsEncoder] AudioEncoder error:', err);
                        this.encodeError = err;
                    }
                });
                this.audioEncoder.configure(this.audioConfig);
            }
        }

        /**
         * Đợi queue giảm bớt để không tràn bộ nhớ khi render độ phân giải cao (2K/4K)
         */
        async waitForVideoQueue(maxQueue = 6, shouldCancelFn = () => false) {
            while (this.videoEncoder && this.videoEncoder.encodeQueueSize > maxQueue) {
                if (this.encodeError || shouldCancelFn()) return;
                await new Promise(r => setTimeout(r, 4));
            }
        }

        /**
         * Encode một khung hình từ Canvas tại timestampMicros và đóng VideoFrame ngay lập tức
         */
        encodeCanvasFrame(canvas, timestampMicros, durationMicros, isKeyFrame = false) {
            if (this.encodeError) throw this.encodeError;
            if (!this.videoEncoder || this.videoEncoder.state !== 'configured') return;

            const frame = new VideoFrame(canvas, {
                timestamp: timestampMicros,
                duration: durationMicros
            });

            try {
                this.videoEncoder.encode(frame, { keyFrame: isKeyFrame });
            } finally {
                frame.close();
            }
        }

        getAudioEncoder() {
            return this.audioEncoder;
        }

        hasError() {
            return this.encodeError;
        }

        async flushAndClose() {
            if (this.closed) return;
            try {
                if (this.videoEncoder && this.videoEncoder.state === 'configured') {
                    await this.videoEncoder.flush();
                }
                if (this.audioEncoder && this.audioEncoder.state === 'configured') {
                    await this.audioEncoder.flush();
                }
                if (this.encodeError) {
                    throw this.encodeError;
                }
            } finally {
                this.close();
            }
        }

        close() {
            if (this.closed) return;
            this.closed = true;
            try {
                if (this.videoEncoder && this.videoEncoder.state !== 'closed') {
                    this.videoEncoder.close();
                }
            } catch (_) { }
            try {
                if (this.audioEncoder && this.audioEncoder.state !== 'closed') {
                    this.audioEncoder.close();
                }
            } catch (_) { }
            this.videoEncoder = null;
            this.audioEncoder = null;
        }
    }

    global.VideoWebCodecsEncoder = WebCodecsEncoder;
})(typeof window !== 'undefined' ? window : globalThis);
