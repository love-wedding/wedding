/**
 * ExportConfig.js
 * Cấu hình độ phân giải, FPS, bitrate, tên file và kiểm tra năng lực WebCodecs / MediaRecorder.
 */
(function (global) {
    'use strict';

    const RESOLUTIONS = {
        '720p': { key: '720p', label: 'HD', dimensions: '1280 × 720', width: 1280, height: 720, baseBitrate: 5_000_000 },
        '1080p': { key: '1080p', label: 'Full HD', dimensions: '1920 × 1080', width: 1920, height: 1080, baseBitrate: 10_000_000 },
        '2k': { key: '2k', label: '2K', dimensions: '2560 × 1440', width: 2560, height: 1440, baseBitrate: 18_000_000 },
        '4k': { key: '4k', label: '4K', dimensions: '3840 × 2160', width: 3840, height: 2160, baseBitrate: 36_000_000 }
    };

    const FPS_OPTIONS = [24, 30, 60];

    const QUALITY_PRESETS = {
        'standard': { key: 'standard', label: 'Tiêu chuẩn (Nhẹ, nhanh)', multiplier: 0.72 },
        'high': { key: 'high', label: 'Cao (Cân bằng tối ưu)', multiplier: 1.0 },
        'ultra': { key: 'ultra', label: 'Siêu nét (Bitrate cao)', multiplier: 1.4 }
    };

    function computeBitrate(resolutionKey, fps, qualityKey = 'high') {
        const res = RESOLUTIONS[resolutionKey] || RESOLUTIONS['1080p'];
        const q = QUALITY_PRESETS[qualityKey] || QUALITY_PRESETS['high'];
        const numericFps = Number(fps) || 30;
        const fpsScale = numericFps === 60 ? 1.35 : (numericFps === 24 ? 0.88 : 1.0);
        return Math.round(res.baseBitrate * fpsScale * q.multiplier);
    }

    function getCandidateH264Codecs(width, height, fps) {
        if (width > 2560 || height > 1440) {
            // 4K: Level 5.2 (60fps) & Level 5.1 (30fps)
            return fps >= 50
                ? ['avc1.640034', 'avc1.4d0034', 'avc1.420034', 'avc1.640033', 'avc1.4d0033', 'avc1.640032']
                : ['avc1.640033', 'avc1.4d0033', 'avc1.420033', 'avc1.640034', 'avc1.640032', 'avc1.4d0032'];
        }
        if (width > 1920 || height > 1080) {
            // 2K: Level 5.0 / 5.1
            return [
                'avc1.640033', 'avc1.640032',
                'avc1.4d0033', 'avc1.4d0032',
                'avc1.420033', 'avc1.420032'
            ];
        }
        if (width > 1280 || height > 720) {
            // 1080p: Level 4.0 / 4.1 / 4.2
            return [
                'avc1.640029', 'avc1.64002a', 'avc1.640028',
                'avc1.4d0029', 'avc1.4d002a', 'avc1.4d0028',
                'avc1.420029', 'avc1.420028', 'avc1.42002a',
                'avc1.640033', 'avc1.4d0033'
            ];
        }
        // 720p: Level 3.1+
        return [
            'avc1.64001f', 'avc1.4d001f', 'avc1.42001f',
            'avc1.640028', 'avc1.4d0028', 'avc1.420028'
        ];
    }

    function isWebCodecsAvailable() {
        return typeof window !== 'undefined' &&
            typeof window.VideoEncoder !== 'undefined' &&
            typeof window.VideoFrame !== 'undefined';
    }

    function isAudioEncoderAvailable() {
        return typeof window !== 'undefined' &&
            typeof window.AudioEncoder !== 'undefined' &&
            typeof window.AudioData !== 'undefined';
    }

    async function findSupportedVideoConfig(width, height, fps, bitrate) {
        if (!isWebCodecsAvailable()) return null;

        const candidates = getCandidateH264Codecs(width, height, fps);
        const accelModes = ['prefer-hardware', 'no-preference', 'prefer-software'];

        for (const hardwareAcceleration of accelModes) {
            for (const codec of candidates) {
                const testConfig = {
                    codec,
                    width,
                    height,
                    bitrate,
                    framerate: fps,
                    hardwareAcceleration,
                    avc: { format: 'avc' }
                };
                try {
                    const support = await window.VideoEncoder.isConfigSupported(testConfig);
                    if (support && support.supported) {
                        return support.config || testConfig;
                    }
                } catch (_) {
                    // Try next candidate
                }
            }
        }
        return null;
    }

    async function findSupportedAudioConfig(preferredSampleRate = 48000, numberOfChannels = 2, bitrate = 128_000) {
        if (!isAudioEncoderAvailable()) return null;

        const rates = preferredSampleRate === 44100 ? [44100, 48000] : [48000, 44100];
        const codecs = ['mp4a.40.2', 'mp4a.40.5'];

        for (const codec of codecs) {
            for (const sampleRate of rates) {
                const cfg = {
                    codec,
                    sampleRate,
                    numberOfChannels,
                    bitrate
                };
                try {
                    const support = await window.AudioEncoder.isConfigSupported(cfg);
                    if (support && support.supported) {
                        return support.config || cfg;
                    }
                } catch (_) {
                    // Try next audio config
                }
            }
        }
        return null;
    }

    function getSupportedMediaRecorderMimeType(includeAudio = true) {
        if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') {
            return null;
        }
        const candidates = includeAudio
            ? [
                'video/mp4;codecs=avc1,mp4a.40.2',
                'video/mp4',
                'video/webm;codecs=vp9,opus',
                'video/webm;codecs=vp8,opus',
                'video/webm;codecs=h264,opus',
                'video/webm'
            ]
            : [
                'video/mp4;codecs=avc1',
                'video/mp4',
                'video/webm;codecs=vp9',
                'video/webm;codecs=vp8',
                'video/webm'
            ];

        for (const mime of candidates) {
            if (typeof window.MediaRecorder.isTypeSupported !== 'function' || window.MediaRecorder.isTypeSupported(mime)) {
                return mime;
            }
        }
        return null;
    }

    async function checkCapabilities({ resolutionKey = '1080p', fps = 30, qualityKey = 'high', includeAudio = true } = {}) {
        const res = RESOLUTIONS[resolutionKey] || RESOLUTIONS['1080p'];
        const numericFps = Number(fps) || 30;
        const bitrate = computeBitrate(res.key, numericFps, qualityKey);

        const webCodecsPresent = isWebCodecsAvailable();
        const videoConfig = webCodecsPresent
            ? await findSupportedVideoConfig(res.width, res.height, numericFps, bitrate)
            : null;

        const audioConfig = (webCodecsPresent && includeAudio)
            ? await findSupportedAudioConfig(48000, 2, 128_000)
            : null;

        const mediaRecorderMime = getSupportedMediaRecorderMimeType(includeAudio);

        let suggestedFallback = null;
        if (webCodecsPresent && !videoConfig) {
            const order = ['2k', '1080p', '720p'];
            for (const candidateKey of order) {
                const candidateRes = RESOLUTIONS[candidateKey];
                if (candidateRes.width >= res.width && numericFps <= 30) continue;
                const testFps = numericFps > 30 ? 30 : numericFps;
                const testBitrate = computeBitrate(candidateKey, testFps, qualityKey);
                const ok = await findSupportedVideoConfig(candidateRes.width, candidateRes.height, testFps, testBitrate);
                if (ok) {
                    suggestedFallback = {
                        resolutionKey: candidateKey,
                        label: `${candidateRes.label} (${candidateRes.dimensions})`,
                        fps: testFps
                    };
                    break;
                }
            }
        }

        const canUseWebCodecsMP4 = Boolean(videoConfig) && (!includeAudio || Boolean(audioConfig));

        return {
            webCodecsPresent,
            videoSupported: Boolean(videoConfig),
            videoConfig,
            audioSupported: !includeAudio || Boolean(audioConfig),
            audioConfig,
            canUseWebCodecsMP4,
            mediaRecorderSupported: Boolean(mediaRecorderMime),
            mediaRecorderMime,
            suggestedFallback,
            requested: {
                resolutionKey: res.key,
                width: res.width,
                height: res.height,
                fps: numericFps,
                bitrate
            }
        };
    }

    function stripVietnameseAccents(str) {
        return String(str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .replace(/[^a-zA-Z0-9_-]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .replace(/_+/g, '_');
    }

    function buildDefaultFileName(brideName, groomName, customName, extension = 'mp4') {
        const cleanExt = extension.replace(/^\./, '') || 'mp4';
        if (customName && customName.trim()) {
            const base = stripVietnameseAccents(customName.trim().replace(/\.(mp4|webm)$/i, ''));
            if (base) return `${base}.${cleanExt}`;
        }
        const bride = stripVietnameseAccents(brideName || 'CoDau') || 'CoDau';
        const groom = stripVietnameseAccents(groomName || 'ChuRe') || 'ChuRe';
        return `${bride}_${groom}_Wedding.${cleanExt}`;
    }

    function formatDuration(seconds) {
        const s = Math.max(0, Math.round(seconds || 0));
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function formatBytes(bytes) {
        if (!bytes || bytes <= 0) return '0 MB';
        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    global.VideoExportConfig = {
        RESOLUTIONS,
        FPS_OPTIONS,
        QUALITY_PRESETS,
        computeBitrate,
        getCandidateH264Codecs,
        isWebCodecsAvailable,
        isAudioEncoderAvailable,
        findSupportedVideoConfig,
        findSupportedAudioConfig,
        getSupportedMediaRecorderMimeType,
        checkCapabilities,
        buildDefaultFileName,
        formatDuration,
        formatBytes
    };
})(typeof window !== 'undefined' ? window : globalThis);
