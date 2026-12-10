/**
 * AudioProcessor.js
 * Xử lý nhạc nền (MP3, WAV, AAC...): tải, cắt/lặp theo thời lượng video,
 * âm lượng, fade-in/fade-out, chuyển đổi PCM và mã hóa AAC qua WebCodecs AudioEncoder.
 */
(function (global) {
    'use strict';

    class AudioProcessor {
        constructor() {
            this.rawBuffer = null;
            this.processedBuffer = null;
        }

        /**
         * Đọc và giải mã file âm thanh từ URL hoặc File/Blob
         */
        async decodeSource(audioSource) {
            if (!audioSource) return null;

            let arrayBuffer;
            if (audioSource instanceof Blob) {
                arrayBuffer = await audioSource.arrayBuffer();
            } else if (typeof audioSource === 'string') {
                const res = await fetch(audioSource);
                if (!res.ok) {
                    throw new Error(`Không thể tải tệp âm thanh (${res.status}): ${audioSource}`);
                }
                arrayBuffer = await res.arrayBuffer();
            } else {
                throw new Error('Nguồn âm thanh không hợp lệ.');
            }

            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) {
                throw new Error('Trình duyệt không hỗ trợ Web Audio API.');
            }

            const tempCtx = new AudioCtx();
            try {
                // Copy buffer before decodeAudioData in case it detaches
                const copy = arrayBuffer.slice(0);
                this.rawBuffer = await tempCtx.decodeAudioData(copy);
                return this.rawBuffer;
            } finally {
                await tempCtx.close().catch(() => {});
            }
        }

        /**
         * Render offline buffer khớp chính xác thời lượng video, sampleRate, volume, fade-in/fade-out
         */
        async renderProcessedBuffer({
            rawBuffer,
            targetDurationSec,
            sampleRate = 48000,
            volume = 0.85,
            fadeInSec = 1.5,
            fadeOutSec = 2.5,
            loopAudio = true
        }) {
            const sourceBuf = rawBuffer || this.rawBuffer;
            if (!sourceBuf || targetDurationSec <= 0) return null;

            const totalSamples = Math.max(1, Math.ceil(targetDurationSec * sampleRate));
            const offlineCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

            const srcNode = offlineCtx.createBufferSource();
            srcNode.buffer = sourceBuf;
            srcNode.loop = loopAudio;
            if (loopAudio) {
                srcNode.loopStart = 0;
                srcNode.loopEnd = sourceBuf.duration;
            }

            const gainNode = offlineCtx.createGain();
            const safeVol = Math.max(0, Math.min(1, Number(volume)));
            const safeFadeIn = Math.max(0, Math.min(targetDurationSec * 0.4, Number(fadeInSec) || 0));
            const safeFadeOut = Math.max(0, Math.min(targetDurationSec * 0.4, Number(fadeOutSec) || 0));

            if (safeFadeIn > 0.05) {
                gainNode.gain.setValueAtTime(0.0001, 0);
                gainNode.gain.linearRampToValueAtTime(safeVol, safeFadeIn);
            } else {
                gainNode.gain.setValueAtTime(safeVol, 0);
            }

            if (safeFadeOut > 0.05 && targetDurationSec > safeFadeOut) {
                const fadeOutStart = Math.max(safeFadeIn, targetDurationSec - safeFadeOut);
                gainNode.gain.setValueAtTime(safeVol, fadeOutStart);
                gainNode.gain.linearRampToValueAtTime(0.0001, targetDurationSec);
            }

            srcNode.connect(gainNode);
            gainNode.connect(offlineCtx.destination);

            srcNode.start(0);
            if (!loopAudio && sourceBuf.duration < targetDurationSec) {
                srcNode.stop(sourceBuf.duration);
            } else {
                srcNode.stop(targetDurationSec);
            }

            this.processedBuffer = await offlineCtx.startRendering();
            return this.processedBuffer;
        }

        /**
         * Chuyển AudioBuffer stereo sang từng gói AudioData (f32-planar) và đưa vào AudioEncoder (AAC)
         */
        async encodeBufferToAAC(audioBuffer, audioEncoder, shouldCancelFn = () => false) {
            if (!audioBuffer || !audioEncoder) return;

            const sampleRate = audioBuffer.sampleRate;
            const numberOfChannels = Math.min(2, audioBuffer.numberOfChannels);
            const totalSamples = audioBuffer.length;
            const left = audioBuffer.getChannelData(0);
            const right = numberOfChannels > 1 ? audioBuffer.getChannelData(1) : left;

            // AAC frame chuẩn 1024 samples
            const chunkSize = 1024;
            let offset = 0;

            while (offset < totalSamples) {
                if (shouldCancelFn()) break;

                // Backpressure: đợi encoder xử lý bớt queue để tránh tràn RAM
                while (audioEncoder.encodeQueueSize > 16) {
                    if (shouldCancelFn()) return;
                    await new Promise(r => setTimeout(r, 4));
                }

                const frames = Math.min(chunkSize, totalSamples - offset);
                const planar = new Float32Array(frames * 2);
                planar.set(left.subarray(offset, offset + frames), 0);
                planar.set(right.subarray(offset, offset + frames), frames);

                const timestampMicros = Math.round((offset / sampleRate) * 1_000_000);

                const audioData = new AudioData({
                    format: 'f32-planar',
                    sampleRate,
                    numberOfFrames: frames,
                    numberOfChannels: 2,
                    timestamp: timestampMicros,
                    data: planar
                });

                audioEncoder.encode(audioData);
                audioData.close();

                offset += frames;
            }
        }

        dispose() {
            this.rawBuffer = null;
            this.processedBuffer = null;
        }
    }

    global.VideoAudioProcessor = AudioProcessor;
})(typeof window !== 'undefined' ? window : globalThis);
