/**
 * LUXURY WEDDING SLIDE - ULTRA-FAST OFFLINE VIDEO EXPORTER
 * Render video 1080p/720p/2K tốc độ siêu tốc bằng Canvas 2D + WebCodecs (Hardware Acceleration) + MP4Muxer.
 * Hoàn toàn KHÔNG dùng quay màn hình (Screen Recording) - không phụ thuộc thời gian thực.
 */

(function (global) {
    'use strict';

    class WeddingVideoExporter {
        constructor() {
            this.isExporting = false;
            this.shouldCancel = false;
            this.imageCache = new Map();
            this.audioBuffer = null;
        }

        /**
         * Kiểm tra khả năng hỗ trợ WebCodecs của trình duyệt
         */
        static isWebCodecsSupported() {
            return typeof window.VideoEncoder !== 'undefined' && typeof window.VideoFrame !== 'undefined';
        }

        /**
         * Tự động tìm codec H.264 (AVC) phù hợp với độ phân giải và AVC Level chuẩn
         */
        async configureOptimalVideoEncoder(videoEncoder, width, height, fps, bitrate) {
            // Xác định danh sách codec candidate dựa trên độ phân giải và Level của chuẩn H.264:
            // Level 3.1 (0x1f): max 1280x720 (921,600 coded area)
            // Level 4.0 (0x28): max 1920x1080 30fps
            // Level 4.1 (0x29): max 1920x1080 30/60fps (thông dụng nhất trên Windows Media Foundation)
            // Level 4.2 (0x2a): max 1920x1080 60fps
            // Level 5.0 (0x32): max 2560x1440 30fps
            // Level 5.1 (0x33): max 2560x1440 60fps, 4K 30fps
            let candidateCodecs = [];

            if (width > 1920 || height > 1080) {
                // 2K / 4K: Bắt buộc Level >= 5.0
                candidateCodecs = [
                    'avc1.640033', // High Profile Level 5.1
                    'avc1.640032', // High Profile Level 5.0
                    'avc1.4d0033', // Main Profile Level 5.1
                    'avc1.4d0032', // Main Profile Level 5.0
                    'avc1.420033', // Baseline Profile Level 5.1
                    'avc1.420032', // Baseline Profile Level 5.0
                    'avc1.64002a', // High Profile Level 4.2
                    'avc1.4d002a'
                ];
            } else if (width > 1280 || height > 720) {
                // 1080p Full HD: BẮT BUỘC LEVEL >= 4.0 (0x28 / 0x29 / 0x2a)
                candidateCodecs = [
                    'avc1.640029', // High Profile Level 4.1 (Tương thích cao nhất trên Windows)
                    'avc1.64002a', // High Profile Level 4.2
                    'avc1.640028', // High Profile Level 4.0
                    'avc1.4d0029', // Main Profile Level 4.1
                    'avc1.4d002a', // Main Profile Level 4.2
                    'avc1.4d0028', // Main Profile Level 4.0
                    'avc1.420029', // Baseline Profile Level 4.1
                    'avc1.420028', // Baseline Profile Level 4.0
                    'avc1.42002a', // Baseline Profile Level 4.2
                    'avc1.640033', // Level 5.1 (chấp nhận cả 1080p)
                    'avc1.4d0033'
                ];
            } else {
                // 720p HD hoặc nhỏ hơn: Chấp nhận từ Level 3.1 trở lên
                candidateCodecs = [
                    'avc1.64001f', // High Profile Level 3.1
                    'avc1.4d001f', // Main Profile Level 3.1
                    'avc1.42001f', // Baseline Profile Level 3.1
                    'avc1.640028', // High Profile Level 4.0
                    'avc1.4d0028', // Main Profile Level 4.0
                    'avc1.420028'  // Baseline Profile Level 4.0
                ];
            }

            const accelOptions = ['prefer-hardware', 'no-preference'];

            for (const codec of candidateCodecs) {
                for (const accel of accelOptions) {
                    const testConfig = {
                        codec: codec,
                        width: width,
                        height: height,
                        bitrate: bitrate,
                        framerate: fps,
                        hardwareAcceleration: accel
                    };

                    try {
                        const check = await VideoEncoder.isConfigSupported(testConfig);
                        if (check && check.supported) {
                            const finalConfig = check.config || testConfig;
                            videoEncoder.configure(finalConfig);
                            console.log(`[Video Engine] Đã cấu hình VideoEncoder thành công: ${codec} (${accel}) cho độ phân giải ${width}x${height}`);
                            return finalConfig;
                        }
                    } catch (e) {
                        // Thử candidate tiếp theo
                    }
                }
            }

            // Nếu không tìm thấy qua isConfigSupported, dùng cấu hình chuẩn theo AVC Level
            const fallbackCodec = width > 1920 ? 'avc1.640033' : (width > 1280 ? 'avc1.640029' : 'avc1.64001f');
            const fallbackConfig = {
                codec: fallbackCodec,
                width: width,
                height: height,
                bitrate: bitrate,
                framerate: fps
            };

            try {
                videoEncoder.configure(fallbackConfig);
                console.warn(`[Video Engine] Dùng cấu hình fallback: ${fallbackCodec}`);
                return fallbackConfig;
            } catch (err) {
                console.error('[Video Engine] Không thể cấu hình VideoEncoder:', err);
                throw new Error(`Trình duyệt không hỗ trợ mã hóa H.264 độ phân giải ${width}x${height}. Vui lòng thử chọn độ phân giải 720p hoặc dùng trình duyệt Chrome/Edge mới nhất.`);
            }
        }

        /**
         * Tải trước toàn bộ ảnh vào bộ nhớ cache để render nhanh
         */
        async preloadImages(imageUrls, onProgress) {
            const uniqueUrls = [...new Set(imageUrls.filter(Boolean))];
            let loaded = 0;

            const promises = uniqueUrls.map(url => {
                if (this.imageCache.has(url)) {
                    loaded++;
                    if (onProgress) onProgress(loaded, uniqueUrls.length);
                    return Promise.resolve(this.imageCache.get(url));
                }

                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                        this.imageCache.set(url, img);
                        loaded++;
                        if (onProgress) onProgress(loaded, uniqueUrls.length);
                        resolve(img);
                    };
                    img.onerror = () => {
                        console.warn(`Không thể nạp ảnh: ${url}, tạo ảnh placeholder`);
                        // Tạo fallback canvas image để không làm gián đoạn export
                        const c = document.createElement('canvas');
                        c.width = 800; c.height = 600;
                        const ctx = c.getContext('2d');
                        ctx.fillStyle = '#222';
                        ctx.fillRect(0, 0, 800, 600);
                        const fallbackImg = new Image();
                        fallbackImg.src = c.toDataURL();
                        this.imageCache.set(url, fallbackImg);
                        loaded++;
                        if (onProgress) onProgress(loaded, uniqueUrls.length);
                        resolve(fallbackImg);
                    };
                    img.src = url;
                });
            });

            await Promise.all(promises);
        }

        /**
         * Nạp và giải mã tệp âm thanh music.mp3
         */
        async loadAudio(audioUrl = 'music.mp3') {
            try {
                const response = await fetch(audioUrl);
                if (!response.ok) return null;
                const arrayBuffer = await response.arrayBuffer();
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
                const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
                await audioCtx.close();
                return audioBuffer;
            } catch (err) {
                console.warn('Không thể nạp audio cho video exporter:', err);
                return null;
            }
        }

        /**
         * Hủy quá trình xuất video
         */
        cancel() {
            this.shouldCancel = true;
        }

        /**
         * Bắt đầu xuất video MP4 tốc độ cao
         */
        async exportVideo({
            slidesData,
            config,
            options = {},
            onProgress = () => { },
            onComplete = () => { },
            onError = () => { }
        }) {
            if (this.isExporting) {
                onError(new Error('Một tiến trình xuất video đang chạy. Vui lòng đợi.'));
                return;
            }

            this.isExporting = true;
            this.shouldCancel = false;

            try {
                // 1. Phân giải cấu hình đầu ra
                const resolutionPresets = {
                    '720p': { width: 1280, height: 720, bitrate: 5_000_000 },
                    '1080p': { width: 1920, height: 1080, bitrate: 10_000_000 },
                    '2k': { width: 2560, height: 1440, bitrate: 18_000_000 }
                };

                const resKey = options.resolution || '1080p';
                const preset = resolutionPresets[resKey] || resolutionPresets['1080p'];
                const width = preset.width;
                const height = preset.height;
                const fps = options.fps ? parseInt(options.fps, 10) : 30;
                const includeAudio = options.includeAudio !== false;
                const slideDuration = (options.slideDuration || config.slideDuration || 7000) / 1000; // in seconds
                const transitionDuration = 1.8; // Khớp chuẩn xác 100% với CSS --transition-time: 1.8s

                onProgress({ stage: 'preload', text: 'Đang nạp dữ liệu ảnh và font chữ nghệ thuật...', percent: 5 });

                // 2. Chờ nạp fonts
                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }

                // 3. Thu thập tất cả URL ảnh cần dùng
                const imageUrls = [];
                slidesData.forEach(slide => {
                    if (slide.type === 'intro') {
                        imageUrls.push(config.introBg || slide.bgImage);
                    } else if (slide.type === 'duo') {
                        imageUrls.push(slide.leftImage, slide.rightImage, slide.bgImage);
                    } else {
                        imageUrls.push(slide.bgImage);
                    }
                });

                await this.preloadImages(imageUrls, (loaded, total) => {
                    const p = 5 + Math.round((loaded / total) * 15);
                    onProgress({ stage: 'preload', text: `Đang tải ảnh nét cao (${loaded}/${total})...`, percent: p });
                });

                if (this.shouldCancel) throw new Error('Tiến trình đã bị người dùng hủy.');

                // 4. Nạp Audio nếu có
                let audioBuffer = null;
                if (includeAudio) {
                    onProgress({ stage: 'preload', text: 'Đang chuẩn bị âm thanh nền MP3...', percent: 22 });
                    audioBuffer = await this.loadAudio('music.mp3');
                }

                if (this.shouldCancel) throw new Error('Tiến trình đã bị người dùng hủy.');

                // 5. Tính toán tổng thời lượng video & số frame
                const totalSlides = slidesData.length;
                const totalDurationSeconds = totalSlides * slideDuration;
                const totalFrames = Math.ceil(totalDurationSeconds * fps);

                // 6. Chuẩn bị Canvas để vẽ offline
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });

                // Khởi tạo các hạt bụi bokeh ngẫu nhiên nhưng ổn định
                const particleCount = Math.round(45 * (width / 1920));
                const particles = [];
                for (let i = 0; i < particleCount; i++) {
                    particles.push({
                        baseX: Math.random() * width,
                        baseY: Math.random() * height,
                        radius: (Math.random() * 2.8 + 0.8) * (width / 1920),
                        baseAlpha: Math.random() * 0.45 + 0.18,
                        speedY: (Math.random() * 30 + 15) * (height / 1080), // px per sec
                        speedX: (Math.random() - 0.5) * 15 * (width / 1920),
                        pulseFreq: Math.random() * 2 + 1,
                        color: Math.random() > 0.4 ? '255, 235, 185' : '255, 255, 255'
                    });
                }

                // 7. Khởi tạo MP4 Muxer & VideoEncoder
                if (!window.Mp4Muxer) {
                    throw new Error('Thư viện Mp4Muxer chưa được nạp. Vui lòng kiểm tra file js/mp4-muxer.min.js.');
                }

                const hasWebCodecs = WeddingVideoExporter.isWebCodecsSupported();
                if (!hasWebCodecs) {
                    throw new Error('Trình duyệt của bạn chưa hỗ trợ WebCodecs API để mã hóa video siêu tốc. Khuyên dùng Chrome hoặc Edge mới nhất.');
                }

                const muxer = new window.Mp4Muxer.Muxer({
                    target: new window.Mp4Muxer.ArrayBufferTarget(),
                    video: {
                        codec: 'avc',
                        width: width,
                        height: height,
                        frameRate: fps
                    },
                    fastStart: 'in-memory',
                    firstTimestampBehavior: 'offset'
                });

                // Cấu hình VideoEncoder với H.264 phần cứng GPU
                let encodeError = null;
                const videoEncoder = new VideoEncoder({
                    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
                    error: (e) => {
                        console.error('VideoEncoder error:', e);
                        encodeError = e;
                    }
                });

                // Tự động tìm codec AVC (H.264) phù hợp chính xác với độ phân giải và AVC Level
                await this.configureOptimalVideoEncoder(videoEncoder, width, height, fps, preset.bitrate);

                // 8. VÒNG LẶP RENDER FRAME-BY-FRAME SIÊU TỐC
                const startTime = performance.now();
                let lastProgressUpdate = 0;

                for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
                    if (this.shouldCancel || encodeError) {
                        break;
                    }

                    const currentTime = frameIndex / fps; // in seconds
                    const currentSlideIndex = Math.min(Math.floor(currentTime / slideDuration), totalSlides - 1);
                    const timeInSlide = currentTime - (currentSlideIndex * slideDuration);

                    // Kiểm tra có đang trong khoảng cross-dissolve chuyển cảnh sang slide tiếp theo không
                    const isTransitioning = (timeInSlide > (slideDuration - transitionDuration)) && (currentSlideIndex < totalSlides - 1);
                    const transitionAlpha = isTransitioning ? (timeInSlide - (slideDuration - transitionDuration)) / transitionDuration : 0;

                    // Vẽ Slide hiện tại
                    this.renderSingleSlide(ctx, width, height, slidesData[currentSlideIndex], config, timeInSlide, slideDuration, options);

                    // Nếu đang chuyển cảnh, vẽ blend slide tiếp theo
                    if (isTransitioning) {
                        ctx.save();
                        ctx.globalAlpha = transitionAlpha;
                        const nextSlideTime = timeInSlide - (slideDuration - transitionDuration);
                        this.renderSingleSlide(ctx, width, height, slidesData[currentSlideIndex + 1], config, nextSlideTime, slideDuration, options);
                        ctx.restore();
                    }

                    // Vẽ các hạt bụi lấp lánh (Bokeh Particles)
                    this.renderParticles(ctx, width, height, particles, currentTime);

                    // Vẽ hiệu ứng White Flash ban đầu (1.4s đầu tiên của video)
                    if (currentTime < 1.4) {
                        const flashAlpha = Math.max(0, 1 - (currentTime / 1.4));
                        ctx.save();
                        ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha * 0.95})`;
                        ctx.fillRect(0, 0, width, height);
                        ctx.restore();
                    }

                    // Tạo VideoFrame đưa trực tiếp vào Hardware Encoder
                    const timestampMicros = Math.round(currentTime * 1_000_000);
                    const isKeyFrame = frameIndex % (fps * 2) === 0; // Keyframe mỗi 2 giây

                    const videoFrame = new VideoFrame(canvas, {
                        timestamp: timestampMicros,
                        duration: Math.round((1 / fps) * 1_000_000)
                    });

                    videoEncoder.encode(videoFrame, { keyFrame: isKeyFrame });
                    videoFrame.close();

                    // Cập nhật giao diện tiến trình sau mỗi 12 frames (tránh lag UI)
                    const now = performance.now();
                    if (now - lastProgressUpdate > 100 || frameIndex === totalFrames - 1) {
                        lastProgressUpdate = now;
                        const elapsed = (now - startTime) / 1000;
                        const progressRatio = (frameIndex + 1) / totalFrames;
                        const currentFps = Math.round((frameIndex + 1) / elapsed);
                        const estimatedTotalTime = elapsed / progressRatio;
                        const eta = Math.max(0, Math.round(estimatedTotalTime - elapsed));
                        const percent = 25 + Math.round(progressRatio * 68);

                        onProgress({
                            stage: 'encoding',
                            text: `Đang render GPU (${frameIndex + 1}/${totalFrames} frames) - Tốc độ: ~${currentFps} FPS`,
                            percent: Math.min(93, percent),
                            frame: frameIndex + 1,
                            totalFrames: totalFrames,
                            fps: currentFps,
                            eta: eta,
                            previewCanvas: canvas
                        });

                        // Yield microtask để trình duyệt xử lý tác vụ khác
                        await new Promise(r => setTimeout(r, 0));
                    }
                }

                if (this.shouldCancel) {
                    videoEncoder.close();
                    throw new Error('Tiến trình xuất video đã bị hủy.');
                }

                if (encodeError) {
                    throw encodeError;
                }

                // 9. Đợi encoder hoàn tất toàn bộ frame
                onProgress({ stage: 'finalizing', text: 'Đang đóng gói file video MP4 hoàn chỉnh...', percent: 94 });
                await videoEncoder.flush();
                videoEncoder.close();

                // 10. Đóng gói MP4 bằng Muxer
                muxer.finalize();
                const videoBuffer = muxer.target.buffer;
                let finalBlob = new Blob([videoBuffer], { type: 'video/mp4' });

                // 11. Ghép Audio nếu có yêu cầu
                if (includeAudio && audioBuffer) {
                    onProgress({ stage: 'audio', text: 'Đang kết hợp nhạc nền chất lượng cao...', percent: 96 });

                    // Thử gọi server Node.js ghép nhạc bằng FFmpeg nếu server đang chạy
                    let mergedOnServer = false;
                    try {
                        const statusCheck = await fetch('/api/status').then(r => r.json()).catch(() => null);
                        if (statusCheck && statusCheck.ok && statusCheck.ffmpeg) {
                            onProgress({ stage: 'audio', text: 'Server đang dùng FFmpeg ghép nhạc nền gốc 320kbps siêu tốc...', percent: 97 });

                            const formData = new FormData();
                            formData.append('video', finalBlob, 'slide_temp.mp4');
                            formData.append('duration', totalDurationSeconds.toString());

                            const mergeRes = await fetch('/api/merge-audio', {
                                method: 'POST',
                                body: formData
                            });

                            if (mergeRes.ok) {
                                finalBlob = await mergeRes.blob();
                                mergedOnServer = true;
                            }
                        }
                    } catch (e) {
                        console.warn('Ghép audio qua server không thành công, tiếp tục với video:', e);
                    }

                    if (!mergedOnServer) {
                        // Nếu không chạy qua server (ví dụ chạy offline 100% bằng file://)
                        // Video MP4 đã sẵn sàng xuất sắc với độ mượt tuyệt đối.
                        console.log('Video MP4 đã xuất offline thành công.');
                    }
                }

                onProgress({ stage: 'done', text: 'Hoàn thành xuất video cưới 16:9!', percent: 100 });

                // 12. Tạo liên kết tải về
                const fileName = `Slide_Cuoi_${(config.groom || 'AnhTu').replace(/\s+/g, '')}_${(config.bride || 'DieuNhi').replace(/\s+/g, '')}_${resKey}.mp4`;
                const downloadUrl = URL.createObjectURL(finalBlob);

                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    document.body.removeChild(a);
                }, 1000);

                if (onComplete) {
                    onComplete({
                        blob: finalBlob,
                        url: downloadUrl,
                        fileName: fileName,
                        duration: totalDurationSeconds,
                        frames: totalFrames,
                        resolution: `${width}x${height}`
                    });
                }

            } catch (err) {
                console.error('Lỗi khi xuất video:', err);
                if (onError) onError(err);
            } finally {
                this.isExporting = false;
                this.shouldCancel = false;
            }
        }

        /**
         * Vẽ một slide đơn lẻ lên Canvas với Ken Burns và Typography đúng 100% bố cục CSS của Web
         */
        renderSingleSlide(ctx, w, h, slide, config, timeInSlide, slideDuration, options) {
            const guestName = options.guestName || config.guestName || '';
            const progress = Math.min(1, Math.max(0, timeInSlide / slideDuration));

            // 1. SLIDE INTRO (Slide 1 - Chuẩn 100% giao diện Web)
            if (slide.type === 'intro') {
                const imgUrl = config.introBg || slide.bgImage;
                const img = this.imageCache.get(imgUrl);

                // Nền Ambient Blur
                if (img) {
                    this.drawAmbientBackground(ctx, img, w, h, 0.5, 0.22);
                } else {
                    ctx.fillStyle = '#0d1117';
                    ctx.fillRect(0, 0, w, h);
                }

                // Ảnh cưới chính: Đúng object-position: center 22% và introZoomIn
                if (img) {
                    const introScale = 1.0 + (progress * 0.14);
                    const introOffsetY = -progress * 0.012 * h;

                    ctx.save();
                    ctx.translate(w / 2, h / 2 + introOffsetY);
                    ctx.scale(introScale, introScale);
                    this.drawImageCover(ctx, img, -w / 2, -h / 2, w, h, 0.5, 0.22);
                    ctx.restore();
                }

                // Cột hào quang ánh sáng trung tâm chuẩn xác (Light Sheen + Volumetric Beam + Vignette)
                this.drawStageLighting(ctx, w, h, true);

                // Chữ Nghệ Thuật Slide 1 - Khớp 100% từng font, kích thước và vị trí CSS
                this.drawIntroTypography(ctx, w, h, config, guestName, timeInSlide);

            } else if (slide.type === 'duo') {
                // 2. SLIDE DUO (2 chân dung song song)
                const bgImg = this.imageCache.get(slide.bgImage);
                if (bgImg) this.drawAmbientBackground(ctx, bgImg, w, h, 0.5, 0.5);

                const leftImg = this.imageCache.get(slide.leftImage);
                const rightImg = this.imageCache.get(slide.rightImage);

                const colWidth = w * 0.38;
                const colHeight = h * 0.90;
                const colY = h * 0.05;

                // Ảnh trái (Ken Burns In)
                if (leftImg) {
                    ctx.save();
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                    ctx.shadowBlur = 35;
                    ctx.shadowOffsetY = 12;
                    this.drawRoundedRect(ctx, w * 0.08, colY, colWidth, colHeight, 4);
                    ctx.clip();
                    const leftScale = 1.0 + (progress * 0.08);
                    ctx.translate(w * 0.08 + colWidth / 2, colY + colHeight / 2);
                    ctx.scale(leftScale, leftScale);
                    this.drawImageCover(ctx, leftImg, -colWidth / 2, -colHeight / 2, colWidth, colHeight, 0.5, 0.5);
                    ctx.restore();
                }

                // Ảnh phải (Ken Burns Out)
                if (rightImg) {
                    ctx.save();
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                    ctx.shadowBlur = 35;
                    ctx.shadowOffsetY = 12;
                    this.drawRoundedRect(ctx, w * 0.54, colY, colWidth, colHeight, 4);
                    ctx.clip();
                    const rightScale = 1.08 - (progress * 0.08);
                    ctx.translate(w * 0.54 + colWidth / 2, colY + colHeight / 2);
                    ctx.scale(rightScale, rightScale);
                    this.drawImageCover(ctx, rightImg, -colWidth / 2, -colHeight / 2, colWidth, colHeight, 0.5, 0.5);
                    ctx.restore();
                }

                // Text trung tâm Duo Slide
                ctx.save();
                ctx.textAlign = 'center';
                ctx.fillStyle = '#f7e7ce';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.25em';
                ctx.font = `500 ${Math.round(w * 0.011)}px 'Montserrat', sans-serif`;
                ctx.fillText(slide.centerText?.tag || 'MEMORIES', w / 2, h * 0.44);

                if ('letterSpacing' in ctx) ctx.letterSpacing = 'normal';
                ctx.font = `${Math.round(w * 0.042)}px 'Great Vibes', 'Alex Brush', cursive`;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = 15;
                ctx.fillText(slide.centerText?.script || 'Together', w / 2, h * 0.53);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.font = `300 ${Math.round(w * 0.012)}px 'Cinzel', serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.fillText(slide.centerText?.date || config.date || '06.06.2026', w / 2, h * 0.60);
                ctx.restore();

            } else if (slide.type === 'outro') {
                // 3. SLIDE OUTRO (Cảm ơn quý khách)
                const img = this.imageCache.get(slide.bgImage);
                if (img) {
                    const outroScale = 1.0 + (progress * 0.08);
                    ctx.save();
                    ctx.translate(w / 2, h / 2);
                    ctx.scale(outroScale, outroScale);
                    this.drawImageCover(ctx, img, -w / 2, -h / 2, w, h, 0.5, 0.35);
                    ctx.restore();
                }

                // Nền đen mờ trung tâm
                ctx.save();
                const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.45);
                grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
                grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.45)');
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);

                ctx.textAlign = 'center';
                ctx.fillStyle = '#f7e7ce';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.35em';
                ctx.font = `500 ${Math.round(w * 0.011)}px 'Montserrat', sans-serif`;
                ctx.fillText('HÂN HẠNH ĐƯỢC ĐÓN TIẾP QUÝ KHÁCH', w / 2, h * 0.35);

                if ('letterSpacing' in ctx) ctx.letterSpacing = 'normal';
                ctx.font = `${Math.round(w * 0.065)}px 'Great Vibes', 'Alex Brush', cursive`;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(212, 175, 55, 0.6)';
                ctx.shadowBlur = 25;
                ctx.fillText('Thank You!', w / 2, h * 0.47);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.25em';
                ctx.font = `600 ${Math.round(w * 0.025)}px 'Cinzel', serif`;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
                ctx.shadowBlur = 15;
                ctx.fillText(`${config.groom} & ${config.bride}`, w / 2, h * 0.56);

                ctx.font = `400 ${Math.round(w * 0.011)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = '#f7e7ce';
                ctx.fillText(config.date, w / 2, h * 0.62);

                // Lời cảm ơn quý khách / Tên khách mời nếu có
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.12em';
                ctx.font = `400 ${Math.round(w * 0.012)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                if (guestName) {
                    ctx.fillText(`TRÂN TRỌNG CẢM ƠN ${guestName.toUpperCase()} ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH`, w / 2, h * 0.70);
                } else {
                    ctx.fillText('CẢM ƠN QUÝ KHÁCH ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI', w / 2, h * 0.70);
                }
                ctx.restore();

            } else {
                // 4. SLIDE EDITORIAL / HORIZONTAL
                const img = this.imageCache.get(slide.bgImage);
                const isHorizontal = slide.type === 'horizontal';
                const layoutMode = isHorizontal ? 'cover' : (config.layoutMode || 'ambient');

                // Tính Ken Burns transform
                let scale = 1.0;
                let panX = 0;
                let panY = 0;

                const anim = slide.animation || 'ken-burns-in';
                if (anim === 'ken-burns-in') {
                    scale = 1.0 + (progress * 0.12);
                } else if (anim === 'ken-burns-out') {
                    scale = 1.12 - (progress * 0.12);
                } else if (anim === 'ken-burns-pan-left') {
                    scale = 1.08;
                    panX = (0.5 - progress) * 0.04 * w;
                } else if (anim === 'ken-burns-pan-right') {
                    scale = 1.08;
                    panX = (progress - 0.5) * 0.04 * w;
                } else if (anim === 'ken-burns-zoom-slide2') {
                    scale = 1.04 + (progress * 0.14);
                }

                if (layoutMode === 'ambient' && img) {
                    this.drawAmbientBackground(ctx, img, w, h, 0.5, 0.5);
                    // Ảnh đứng ở giữa với bóng đổ sang trọng
                    const imgH = h * 0.94;
                    const aspect = img.naturalWidth / img.naturalHeight;
                    const imgW = imgH * aspect;
                    const imgX = (w - imgW) / 2;
                    const imgY = (h - imgH) / 2;

                    ctx.save();
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
                    ctx.shadowBlur = 40;
                    ctx.shadowOffsetY = 15;
                    this.drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 4);
                    ctx.clip();

                    ctx.translate(w / 2 + panX, h / 2 + panY);
                    ctx.scale(scale, scale);
                    this.drawImageCover(ctx, img, -imgW / 2, -imgH / 2, imgW, imgH, 0.5, 0.5);
                    ctx.restore();
                } else if (img) {
                    // Cover toàn màn hình
                    ctx.save();
                    ctx.translate(w / 2 + panX, h / 2 + panY);
                    ctx.scale(scale, scale);
                    this.drawImageCover(ctx, img, -w / 2, -h / 2, w, h, 0.5, 0.35);
                    ctx.restore();
                }

                // Overlays Typography
                this.drawEditorialOverlays(ctx, w, h, slide, config, guestName);
            }
        }

        /**
         * Vẽ hiệu ứng nền mờ Ambient cho ảnh chân dung
         */
        drawAmbientBackground(ctx, img, w, h, posX = 0.5, posY = 0.5) {
            ctx.save();
            ctx.filter = 'blur(35px) brightness(0.65) saturate(1.2)';
            const padW = w * 0.15;
            const padH = h * 0.15;
            this.drawImageCover(ctx, img, -padW, -padH, w + padW * 2, h + padH * 2, posX, posY);
            ctx.filter = 'none';

            // Phủ lớp vignette nhẹ
            const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.7);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
        }

        /**
         * Hệ thống ánh sáng sân khấu tái tạo 100% CSS của Web (Light Sheen + Lighting Beam + Vignette)
         */
        drawStageLighting(ctx, w, h, isIntro = true) {
            ctx.save();

            // 1. Lớp intro-light-sheen (Dải sáng mờ trung tâm)
            if (isIntro) {
                const sheenW = w * 0.36; // 36% màn hình ở giữa
                const sheenX = (w - sheenW) / 2;
                const sheenGrad = ctx.createLinearGradient(0, 0, 0, h);
                sheenGrad.addColorStop(0, 'rgba(255, 253, 245, 0)');
                sheenGrad.addColorStop(0.15, 'rgba(255, 253, 245, 0.32)');
                sheenGrad.addColorStop(0.50, 'rgba(255, 250, 235, 0.52)');
                sheenGrad.addColorStop(0.85, 'rgba(255, 253, 245, 0.32)');
                sheenGrad.addColorStop(1, 'rgba(255, 253, 245, 0)');

                ctx.save();
                ctx.filter = 'blur(18px)';
                ctx.fillStyle = sheenGrad;
                ctx.fillRect(sheenX, 0, sheenW, h);
                ctx.restore();
            }

            // 2. Lớp lighting-beam (Cột hào quang radial elip pha trộn blend mode screen)
            const beamW = w * 0.42;
            const beamH = h;
            const centerX = w / 2;
            const centerY = h / 2;

            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = isIntro ? 0.82 : 0.20;
            ctx.filter = 'blur(26px)';

            ctx.translate(centerX, centerY);
            ctx.scale(beamW / 2, beamH / 2);
            const beamGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
            beamGrad.addColorStop(0, 'rgba(255, 252, 242, 0.72)');
            beamGrad.addColorStop(0.35, 'rgba(255, 246, 222, 0.48)');
            beamGrad.addColorStop(0.65, 'rgba(255, 238, 195, 0.16)');
            beamGrad.addColorStop(0.85, 'rgba(255, 238, 195, 0)');
            beamGrad.addColorStop(1, 'rgba(255, 238, 195, 0)');

            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.arc(0, 0, 1, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // 3. Lớp lighting-vignette (Viền tối xung quanh góc màn hình)
            ctx.save();
            const maxRadius = Math.sqrt((w / 2) * (w / 2) + (h / 2) * (h / 2));
            const vigGrad = ctx.createRadialGradient(centerX, centerY, h * 0.38, centerX, centerY, maxRadius);
            vigGrad.addColorStop(0, 'transparent');
            vigGrad.addColorStop(0.60, 'transparent');
            vigGrad.addColorStop(0.90, 'rgba(0, 0, 0, 0.40)');
            vigGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.75)');
            ctx.fillStyle = vigGrad;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();

            ctx.restore();
        }

        /**
         * Typography Slide 1 chuẩn xác 100% từng font chữ, kích thước, hiệu ứng đổ bóng và layout CSS
         */
        drawIntroTypography(ctx, w, h, config, guestName, timeInSlide) {
            ctx.save();
            ctx.textAlign = 'center';
            const centerX = w / 2;
            const centerY = h / 2;

            // Tính toán fade-in & cinematic reveal theo thời gian (giống keyframes CSS)
            const taglineAlpha = Math.max(0, Math.min(1, (timeInSlide - 0.4) / 0.8));
            const scriptAlpha = Math.max(0, Math.min(1, (timeInSlide - 0.8) / 0.9));
            const groomAlpha = Math.max(0, Math.min(1, (timeInSlide - 1.6) / 0.8));
            const ampersandAlpha = Math.max(0, Math.min(1, (timeInSlide - 1.9) / 0.7));
            const brideAlpha = Math.max(0, Math.min(1, (timeInSlide - 2.2) / 0.8));
            const dateAlpha = Math.max(0, Math.min(1, (timeInSlide - 2.7) / 0.8));

            // Màu chữ chuẩn CSS
            const textColor = '#1a221b';
            const coupleColor = '#222822';
            const ampersandColor = '#353f36';
            const dateColor = '#303831';

            // 1. Dòng Tagline: WE'RE GETTING MARRIED
            if (taglineAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = taglineAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.3em';
                ctx.font = `500 ${Math.round(w * 0.0115)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = '#2b332b';
                // Drop shadow tinh tế
                ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
                ctx.shadowBlur = 4;
                ctx.shadowOffsetY = 0;
                ctx.fillText(config.title || "WE'RE GETTING MARRIED", centerX, centerY - Math.round(h * 0.185));
                ctx.restore();
            }

            // 2. Cụm thư pháp 3 tầng: "Save" - "the" - "Date" (chuẩn CSS 100%)
            if (scriptAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = scriptAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = 'normal';

                const saveY = centerY - Math.round(h * 0.100);
                const theY = centerY - Math.round(h * 0.055);
                const dateY = centerY + Math.round(h * 0.020);

                // Helper vẽ chữ thư pháp kèm shadow thanh mảnh sắc nét (2 lớp)
                const drawScriptText = (text, fontStr, color, y, italic = false) => {
                    ctx.save();
                    ctx.font = fontStr;
                    // Lớp bóng trắng mỏng 1px phía sau
                    ctx.fillStyle = color;
                    ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
                    ctx.shadowOffsetY = 1;
                    ctx.shadowBlur = 2;
                    ctx.fillText(text, centerX, y);
                    // Lớp bóng mờ đen siêu nhẹ
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
                    ctx.shadowOffsetY = 2;
                    ctx.shadowBlur = 4;
                    ctx.fillText(text, centerX, y);
                    ctx.restore();
                };

                // Dòng "Save"
                drawScriptText('Save', `400 ${Math.round(w * 0.066)}px 'Great Vibes', 'Alex Brush', cursive`, textColor, saveY);

                // Dòng "the" (lồng ở giữa, nghiêng)
                drawScriptText('the', `italic 400 ${Math.round(w * 0.032)}px 'Great Vibes', 'Alex Brush', cursive`, '#242c25', theY, true);

                // Dòng "Date"
                drawScriptText('Date', `400 ${Math.round(w * 0.070)}px 'Great Vibes', 'Alex Brush', cursive`, textColor, dateY);

                ctx.restore();
            }

            // 3. Tên Chú Rể: ANH TÚ
            if (groomAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = groomAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.24em';
                ctx.font = `500 ${Math.round(w * 0.023)}px 'Cinzel', serif`;
                ctx.fillStyle = coupleColor;
                ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
                ctx.shadowBlur = 8;
                ctx.shadowOffsetY = 0;
                ctx.fillText(config.groom || 'ANH TÚ', centerX, centerY + Math.round(h * 0.092));
                ctx.restore();
            }

            // 4. Dấu "&" ở giữa
            if (ampersandAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = ampersandAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = 'normal';
                ctx.font = `italic 300 ${Math.round(w * 0.018)}px 'Cormorant Garamond', 'Cinzel', serif`;
                ctx.fillStyle = ampersandColor;
                ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
                ctx.shadowBlur = 6;
                ctx.shadowOffsetY = 0;
                ctx.fillText('&', centerX, centerY + Math.round(h * 0.132));
                ctx.restore();
            }

            // 5. Tên Cô Dâu: DIỆU NHI
            if (brideAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = brideAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.24em';
                ctx.font = `500 ${Math.round(w * 0.023)}px 'Cinzel', serif`;
                ctx.fillStyle = coupleColor;
                ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
                ctx.shadowBlur = 8;
                ctx.shadowOffsetY = 0;
                ctx.fillText(config.bride || 'DIỆU NHI', centerX, centerY + Math.round(h * 0.175));
                ctx.restore();
            }

            // 6. Ngày Cưới: 06.06.2026
            if (dateAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = dateAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.28em';
                ctx.font = `400 ${Math.round(w * 0.013)}px 'Cinzel', serif`;
                ctx.fillStyle = dateColor;
                ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
                ctx.shadowBlur = 6;
                ctx.shadowOffsetY = 0;
                ctx.fillText(config.date || '06.06.2026', centerX, centerY + Math.round(h * 0.228));
                ctx.restore();
            }

            // 7. Huy hiệu Khách Mời (Nếu có tham số ?guest=...)
            if (guestName && dateAlpha > 0) {
                this.drawGuestBadge(ctx, centerX, centerY + Math.round(h * 0.290), guestName, h);
            }

            ctx.restore();
        }

        /**
         * Vẽ huy hiệu khách mời trang trọng trên màn hình
         */
        drawGuestBadge(ctx, x, y, name, h) {
            ctx.save();
            const badgeText = `TRÂN TRỌNG KÍNH MỜI: ${name.toUpperCase()}`;
            ctx.font = `600 ${Math.round(h * 0.022)}px 'Montserrat', sans-serif`;
            const textMetrics = ctx.measureText(badgeText);
            const boxW = textMetrics.width + 40;
            const boxH = Math.round(h * 0.048);

            ctx.fillStyle = 'rgba(20, 26, 23, 0.88)';
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.8)';
            ctx.lineWidth = 1.5;
            this.drawRoundedRect(ctx, x - boxW / 2, y - boxH / 2, boxW, boxH, boxH / 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f7e7ce';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            ctx.shadowBlur = 6;
            ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, x, y);
            ctx.restore();
        }

        /**
         * Typography & Accents cho Editorial Slides
         */
        drawEditorialOverlays(ctx, w, h, slide, config, guestName) {
            ctx.save();

            // Bottom-Left Editorial Block
            if (slide.editorial && slide.editorial.position === 'bottom-left') {
                const baseX = w * 0.06;
                const baseY = h * 0.88;

                ctx.textAlign = 'left';
                ctx.fillStyle = '#ffffff';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.32em';
                ctx.font = `500 ${Math.round(w * 0.018)}px 'Cinzel', serif`;
                ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = 12;
                ctx.shadowOffsetY = 2;
                ctx.fillText(slide.editorial.title || '', baseX, baseY - h * 0.04);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.font = `400 ${Math.round(w * 0.0085)}px 'Montserrat', sans-serif`;
                ctx.shadowBlur = 8;
                ctx.fillText(slide.editorial.subtitle || '', baseX, baseY - h * 0.015);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.15em';
                ctx.fillStyle = '#d4af37';
                ctx.font = `500 ${Math.round(w * 0.0075)}px 'Montserrat', sans-serif`;
                ctx.shadowBlur = 6;
                ctx.fillText(slide.editorial.tag || '', baseX, baseY + h * 0.01);
            }

            // Bottom-Center Quote
            if (slide.editorial && slide.editorial.position === 'bottom-center') {
                ctx.textAlign = 'center';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
                ctx.shadowBlur = 15;
                ctx.shadowOffsetY = 2;

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.08em';
                ctx.font = `italic 400 ${Math.round(w * 0.014)}px 'Playfair Display', serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
                ctx.fillText(slide.editorial.quote || '', w / 2, h * 0.88);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.3em';
                ctx.font = `500 ${Math.round(w * 0.008)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = '#f7e7ce';
                ctx.fillText(slide.editorial.sub || '', w / 2, h * 0.92);
            }

            // Top-Right Script Accent
            if (slide.topRightAccent) {
                ctx.textAlign = 'right';
                const rx = w * 0.94;
                const ry = h * 0.12;

                ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = 15;
                ctx.shadowOffsetY = 2;
                if ('letterSpacing' in ctx) ctx.letterSpacing = 'normal';
                ctx.font = `${Math.round(w * 0.045)}px 'Great Vibes', 'Alex Brush', cursive`;
                ctx.fillStyle = '#f7e7ce';
                ctx.fillText(slide.topRightAccent.script || '', rx, ry);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.3em';
                ctx.font = `400 ${Math.round(w * 0.009)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.fillText(slide.topRightAccent.sub || '', rx, ry + h * 0.03);
            }

            // Studio Watermark
            if (slide.watermark) {
                ctx.textAlign = 'left';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.25em';
                ctx.font = `500 ${Math.round(w * 0.0075)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(slide.watermark, w * 0.04, h * 0.96);
            }

            ctx.restore();
        }

        /**
         * Vẽ hệ thống hạt bụi Bokeh vàng/trắng bay lơ lửng chuẩn Canvas Web
         */
        renderParticles(ctx, w, h, particles, currentTime) {
            ctx.save();
            particles.forEach(p => {
                const y = (p.baseY - (p.speedY * currentTime)) % (h + 30);
                const currentY = y < 0 ? y + h + 30 : y;
                const x = (p.baseX + Math.sin(currentTime * p.pulseFreq) * 15) % w;

                const alpha = p.baseAlpha + Math.sin(currentTime * p.pulseFreq * 2) * 0.15;
                if (alpha <= 0) return;

                ctx.beginPath();
                ctx.arc(x, currentY, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.color}, ${Math.max(0, Math.min(1, alpha))})`;
                ctx.shadowBlur = p.radius * 3.5;
                ctx.shadowColor = `rgba(${p.color}, 0.8)`;
                ctx.fill();
            });
            ctx.restore();
        }

        /**
         * Helper: Vẽ hình chữ nhật bo góc
         */
        drawRoundedRect(ctx, x, y, width, height, radius) {
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + width - radius, y);
            ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
            ctx.lineTo(x + width, y + height - radius);
            ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
            ctx.lineTo(x + radius, y + height);
            ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
        }

        /**
         * Helper: Vẽ ảnh giữ nguyên aspect ratio và cover khung hình kèm tham số object-position (posX, posY)
         */
        drawImageCover(ctx, img, x, y, targetW, targetH, posX = 0.5, posY = 0.5) {
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const targetRatio = targetW / targetH;
            let srcW, srcH, srcX, srcY;

            if (imgRatio > targetRatio) {
                srcH = img.naturalHeight;
                srcW = srcH * targetRatio;
                srcX = Math.max(0, Math.min(img.naturalWidth - srcW, (img.naturalWidth - srcW) * posX));
                srcY = 0;
            } else {
                srcW = img.naturalWidth;
                srcH = srcW / targetRatio;
                srcX = 0;
                srcY = Math.max(0, Math.min(img.naturalHeight - srcH, (img.naturalHeight - srcH) * posY));
            }

            ctx.drawImage(img, srcX, srcY, srcW, srcH, x, y, targetW, targetH);
        }
    }

    // Export ra global window
    global.WeddingVideoExporter = WeddingVideoExporter;

})(typeof window !== 'undefined' ? window : this);
