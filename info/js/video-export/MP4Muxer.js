/**
 * MP4Muxer.js
 * Bộ đóng gói video H.264 (AVC) và âm thanh AAC thành file MP4 hợp lệ (video/mp4)
 * sử dụng thư viện mp4-muxer (fastStart: in-memory để phát ngay trên web và các trình phát).
 */
(function (global) {
    'use strict';

    class MP4MuxerWrapper {
        constructor({ width, height, fps, hasAudio = false, sampleRate = 48000, numberOfChannels = 2 }) {
            if (!global.Mp4Muxer || !global.Mp4Muxer.Muxer) {
                throw new Error('Thư viện Mp4Muxer chưa được nạp. Vui lòng kiểm tra js/video-export/mp4-muxer.min.js.');
            }

            this.hasAudio = Boolean(hasAudio);
            this.target = new global.Mp4Muxer.ArrayBufferTarget();

            const muxerOptions = {
                target: this.target,
                video: {
                    codec: 'avc',
                    width,
                    height,
                    frameRate: fps
                },
                fastStart: 'in-memory',
                firstTimestampBehavior: 'offset'
            };

            if (this.hasAudio) {
                muxerOptions.audio = {
                    codec: 'aac',
                    numberOfChannels,
                    sampleRate
                };
            }

            this.muxer = new global.Mp4Muxer.Muxer(muxerOptions);
            this.finalized = false;
        }

        addVideoChunk(chunk, meta) {
            if (!this.finalized && this.muxer) {
                this.muxer.addVideoChunk(chunk, meta);
            }
        }

        addAudioChunk(chunk, meta) {
            if (!this.finalized && this.muxer && this.hasAudio) {
                this.muxer.addAudioChunk(chunk, meta);
            }
        }

        finalizeToBlob() {
            if (this.finalized) return null;
            this.muxer.finalize();
            this.finalized = true;
            const buffer = this.target.buffer;
            return new Blob([buffer], { type: 'video/mp4' });
        }

        dispose() {
            this.muxer = null;
            this.target = null;
        }
    }

    global.VideoMP4Muxer = MP4MuxerWrapper;
})(typeof window !== 'undefined' ? window : globalThis);
