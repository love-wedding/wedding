/**
 * CanvasRenderer.js
 * Trình kết xuất Canvas 2D theo timeline xác định (deterministic).
 * Bảo toàn bố cục, font chữ tiếng Việt, Ken Burns, chuyển cảnh cross-dissolve, bokeh và ánh sáng sân khấu.
 */
(function (global) {
    'use strict';

    class CanvasRenderer {
        constructor() {
            this.imageCache = new Map();
            this.particles = [];
            this.canvas = null;
            this.ctx = null;
        }

        /**
         * Tính toán timeline từng slide (hỗ trợ thời lượng riêng cho từng slide)
         */
        static buildTimeline(slidesData = [], config = {}, transitionSec = 1.6) {
            const defaultSlideMs = Number(config.slideDuration) || 7000;
            const segments = [];
            let cursor = 0;

            slidesData.forEach((slide, index) => {
                const rawMs = Number(slide.duration) || defaultSlideMs;
                const duration = Math.max(2, rawMs / 1000);
                segments.push({
                    index,
                    slide,
                    startTime: cursor,
                    endTime: cursor + duration,
                    duration
                });
                cursor += duration;
            });

            return {
                segments,
                totalDuration: cursor,
                transitionSec: Math.max(0.4, transitionSec)
            };
        }

        /**
         * Ép trình duyệt tải đủ Google Fonts dùng cho Canvas trước khi vẽ hoặc xuất video
         */
        static async ensureFontsLoaded() {
            if (typeof document === 'undefined' || !document.fonts) return;
            const families = [
                "400 64px 'Great Vibes'",
                "italic 400 32px 'Great Vibes'",
                "500 28px 'Cinzel'",
                "600 32px 'Cinzel'",
                "italic 400 24px 'Cormorant Garamond'",
                "500 18px 'Montserrat'",
                "400 18px 'Montserrat'",
                "italic 400 22px 'Playfair Display'"
            ];
            await Promise.allSettled(families.map(f => document.fonts.load(f)));
            await document.fonts.ready;
        }

        /**
         * Nạp trước toàn bộ ảnh vào bộ nhớ cache
         */
        async preloadImages(slidesData = [], config = {}, onProgress = null) {
            const urls = [];
            slidesData.forEach(slide => {
                if (slide.type === 'intro') {
                    urls.push(slide.bgImage || config.introBg);
                } else if (slide.type === 'duo') {
                    urls.push(slide.leftImage, slide.rightImage, slide.bgImage || slide.leftImage);
                } else {
                    urls.push(slide.bgImage);
                }
            });

            const uniqueUrls = [...new Set(urls.filter(Boolean))];
            let loaded = 0;
            const total = Math.max(1, uniqueUrls.length);

            await Promise.all(uniqueUrls.map(url => {
                if (this.imageCache.has(url)) {
                    loaded++;
                    if (onProgress) onProgress(loaded, total);
                    return Promise.resolve(this.imageCache.get(url));
                }

                return new Promise((resolve) => {
                    const img = new Image();
                    if (/^https?:/i.test(url)) {
                        img.crossOrigin = 'anonymous';
                    }
                    img.onload = () => {
                        this.imageCache.set(url, img);
                        loaded++;
                        if (onProgress) onProgress(loaded, total);
                        resolve(img);
                    };
                    img.onerror = () => {
                        console.warn('[CanvasRenderer] Lỗi tải ảnh, dùng placeholder:', url);
                        const fallback = this._createPlaceholderCanvas();
                        this.imageCache.set(url, fallback);
                        loaded++;
                        if (onProgress) onProgress(loaded, total);
                        resolve(fallback);
                    };
                    img.src = url;
                });
            }));
        }

        _createPlaceholderCanvas() {
            const c = document.createElement('canvas');
            c.width = 1280;
            c.height = 720;
            const cctx = c.getContext('2d');
            const grad = cctx.createLinearGradient(0, 0, 1280, 720);
            grad.addColorStop(0, '#181a20');
            grad.addColorStop(1, '#2b211b');
            cctx.fillStyle = grad;
            cctx.fillRect(0, 0, 1280, 720);
            return c;
        }

        /**
         * Khởi tạo Canvas & hệ thống hạt bokeh ổn định cho phiên render
         */
        initSurface(width, height, showBokeh = true) {
            this.canvas = document.createElement('canvas');
            this.canvas.width = width;
            this.canvas.height = height;
            this.ctx = this.canvas.getContext('2d', { alpha: false, desynchronized: true });

            this.particles = [];
            if (showBokeh) {
                const count = Math.round(42 * (width / 1920));
                for (let i = 0; i < count; i++) {
                    // Seed deterministic positions so frame sequence has zero flicker
                    const seed1 = Math.sin(i * 12.9898) * 43758.5453;
                    const seed2 = Math.sin(i * 78.233) * 43758.5453;
                    const r1 = seed1 - Math.floor(seed1);
                    const r2 = seed2 - Math.floor(seed2);

                    this.particles.push({
                        baseX: r1 * width,
                        baseY: r2 * height,
                        radius: (0.9 + ((i % 5) * 0.55)) * (width / 1920),
                        baseAlpha: 0.20 + ((i % 4) * 0.10),
                        speedY: (16 + (i % 7) * 5) * (height / 1080),
                        pulseFreq: 1.0 + (i % 4) * 0.45,
                        color: i % 3 === 0 ? '255, 255, 255' : '255, 235, 185'
                    });
                }
            }
            return this.canvas;
        }

        /**
         * Render chính xác 1 frame tại thời điểm currentTime (giây)
         */
        renderFrameAt(currentTime, timeline, config, options = {}) {
            const ctx = this.ctx;
            const w = this.canvas.width;
            const h = this.canvas.height;
            const segments = timeline.segments;
            if (!ctx || segments.length === 0) return this.canvas;

            // Tìm segment hiện tại theo currentTime
            let segIndex = segments.length - 1;
            for (let i = 0; i < segments.length; i++) {
                if (currentTime < segments[i].endTime) {
                    segIndex = i;
                    break;
                }
            }

            const currentSeg = segments[segIndex];
            const timeInSlide = Math.max(0, currentTime - currentSeg.startTime);
            const effectiveTransition = Math.min(timeline.transitionSec, currentSeg.duration * 0.42);
            const hasNext = segIndex < segments.length - 1;
            const transitionStart = currentSeg.duration - effectiveTransition;
            const isTransitioning = hasNext && timeInSlide > transitionStart;
            const transitionAlpha = isTransitioning
                ? Math.min(1, Math.max(0, (timeInSlide - transitionStart) / effectiveTransition))
                : 0;

            ctx.fillStyle = '#07090b';
            ctx.fillRect(0, 0, w, h);

            // Render slide hiện tại
            this.renderSingleSlide(ctx, w, h, currentSeg.slide, config, timeInSlide, currentSeg.duration, options);

            // Render chuyển cảnh cross-dissolve sang slide kế tiếp
            if (isTransitioning) {
                const nextSeg = segments[segIndex + 1];
                const nextTimeInSlide = Math.max(0, timeInSlide - transitionStart);
                ctx.save();
                ctx.globalAlpha = transitionAlpha;
                this.renderSingleSlide(ctx, w, h, nextSeg.slide, config, nextTimeInSlide, nextSeg.duration, options);
                ctx.restore();
            }

            // Hạt bokeh vàng/trắng lơ lửng
            if (this.particles.length > 0 && config.showBokeh !== false) {
                this.renderParticles(ctx, w, h, currentTime);
            }

            // White flash mở đầu video (1.3s đầu tiên)
            if (currentTime < 1.3) {
                const flashAlpha = Math.max(0, 1 - (currentTime / 1.3));
                ctx.save();
                ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha * 0.92})`;
                ctx.fillRect(0, 0, w, h);
                ctx.restore();
            }

            return this.canvas;
        }

        renderSingleSlide(ctx, w, h, slide, config, timeInSlide, slideDuration, options = {}) {
            const guestName = options.guestName !== undefined ? options.guestName : (config.guestName || '');
            const progress = Math.min(1, Math.max(0, timeInSlide / Math.max(0.1, slideDuration)));

            if (slide.type === 'intro') {
                const imgUrl = slide.bgImage || config.introBg;
                const img = this.imageCache.get(imgUrl);
                const theme = config.theme || 'luxury-gold';

                if (img) {
                    this.drawAmbientBackground(ctx, img, w, h, 0.5, 0.22);
                    const introScale = 1.0 + (progress * 0.14);
                    const introOffsetY = -progress * 0.012 * h;
                    ctx.save();
                    ctx.translate(w / 2, h / 2 + introOffsetY);
                    ctx.scale(introScale, introScale);
                    this.drawImageCover(ctx, img, -w / 2, -h / 2, w, h, 0.5, 0.22);
                    ctx.restore();
                } else {
                    ctx.fillStyle = theme === 'pure-white' ? '#f5f1ea' : '#0d1117';
                    ctx.fillRect(0, 0, w, h);
                }

                this.drawStageLighting(ctx, w, h, true, theme);
                this.drawIntroTypography(ctx, w, h, config, guestName, timeInSlide, slide);
                return;
            }

            if (slide.type === 'duo') {
                const bgImg = this.imageCache.get(slide.bgImage || slide.leftImage);
                if (bgImg) {
                    this.drawAmbientBackground(ctx, bgImg, w, h, 0.5, 0.5);
                }
                const leftImg = this.imageCache.get(slide.leftImage || slide.bgImage);
                const rightImg = this.imageCache.get(slide.rightImage || slide.bgImage);

                const colWidth = w * 0.38;
                const colHeight = h * 0.90;
                const colY = h * 0.05;

                if (leftImg) {
                    ctx.save();
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                    ctx.shadowBlur = Math.round(35 * (w / 1920));
                    ctx.shadowOffsetY = Math.round(12 * (h / 1080));
                    this.drawRoundedRect(ctx, w * 0.08, colY, colWidth, colHeight, 6);
                    ctx.clip();
                    const leftScale = 1.0 + (progress * 0.08);
                    ctx.translate(w * 0.08 + colWidth / 2, colY + colHeight / 2);
                    ctx.scale(leftScale, leftScale);
                    this.drawImageCover(ctx, leftImg, -colWidth / 2, -colHeight / 2, colWidth, colHeight, 0.5, 0.35);
                    ctx.restore();
                }

                if (rightImg) {
                    ctx.save();
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                    ctx.shadowBlur = Math.round(35 * (w / 1920));
                    ctx.shadowOffsetY = Math.round(12 * (h / 1080));
                    this.drawRoundedRect(ctx, w * 0.54, colY, colWidth, colHeight, 6);
                    ctx.clip();
                    const rightScale = 1.08 - (progress * 0.08);
                    ctx.translate(w * 0.54 + colWidth / 2, colY + colHeight / 2);
                    ctx.scale(rightScale, rightScale);
                    this.drawImageCover(ctx, rightImg, -colWidth / 2, -colHeight / 2, colWidth, colHeight, 0.5, 0.35);
                    ctx.restore();
                }

                ctx.save();
                ctx.textAlign = 'center';
                ctx.fillStyle = '#f7e7ce';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.25em';
                ctx.font = `500 ${Math.round(w * 0.011)}px 'Montserrat', sans-serif`;
                ctx.fillText(slide.centerText?.tag || 'MEMORIES', w / 2, h * 0.44);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
                ctx.font = `${Math.round(w * 0.042)}px 'Great Vibes', cursive`;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = 15;
                ctx.fillText(slide.centerText?.script || 'Together', w / 2, h * 0.53);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.font = `300 ${Math.round(w * 0.012)}px 'Cinzel', serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.fillText(slide.centerText?.date || config.date || '06.06.2026', w / 2, h * 0.60);
                ctx.restore();
                return;
            }

            if (slide.type === 'outro') {
                const img = this.imageCache.get(slide.bgImage);
                if (img) {
                    const outroScale = 1.0 + (progress * 0.08);
                    ctx.save();
                    ctx.translate(w / 2, h / 2);
                    ctx.scale(outroScale, outroScale);
                    this.drawImageCover(ctx, img, -w / 2, -h / 2, w, h, 0.5, 0.35);
                    ctx.restore();
                }

                ctx.save();
                const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.48);
                grad.addColorStop(0, 'rgba(0, 0, 0, 0.74)');
                grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.48)');
                grad.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, w, h);

                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                const preSize = Math.round(w * 0.011);
                const scriptSize = Math.round(w * 0.065);
                const namesSize = Math.round(w * 0.025);
                const dateSize = Math.round(w * 0.0115);
                const msgSize = Math.round(w * 0.012);

                const blocks = [
                    { h: preSize * 1.3, gap: h * 0.022 },
                    { h: scriptSize * 1.05, gap: h * 0.022 },
                    { h: namesSize * 1.2, gap: h * 0.016 },
                    { h: dateSize * 1.2, gap: h * 0.024 },
                    { h: msgSize * 1.3, gap: 0 }
                ];
                const totalH = blocks.reduce((acc, b) => acc + b.h + b.gap, 0);
                let y = h / 2 - totalH / 2;

                ctx.fillStyle = '#f7e7ce';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.28em';
                ctx.font = `500 ${preSize}px 'Montserrat', sans-serif`;
                ctx.fillText(slide.outroPretitle || 'HÂN HẠNH ĐƯỢC ĐÓN TIẾP QUÝ KHÁCH', w / 2, y + blocks[0].h / 2);
                y += blocks[0].h + blocks[0].gap;

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
                ctx.font = `${scriptSize}px 'Great Vibes', cursive`;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(212, 175, 55, 0.6)';
                ctx.shadowBlur = 25;
                ctx.fillText(slide.outroScript || 'Thank You!', w / 2, y + blocks[1].h / 2);
                y += blocks[1].h + blocks[1].gap;

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.font = `600 ${namesSize}px 'Cinzel', serif`;
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
                ctx.shadowBlur = 15;
                ctx.fillText(`${config.groom || 'ANH TÚ'} & ${config.bride || 'DIỆU NHI'}`, w / 2, y + blocks[2].h / 2);
                y += blocks[2].h + blocks[2].gap;

                ctx.font = `400 ${dateSize}px 'Montserrat', sans-serif`;
                ctx.fillStyle = '#f7e7ce';
                ctx.fillText(config.date || '06.06.2026', w / 2, y + blocks[3].h / 2);
                y += blocks[3].h + blocks[3].gap;

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.10em';
                ctx.font = `400 ${msgSize}px 'Montserrat', sans-serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
                const thankMsg = guestName
                    ? `TRÂN TRỌNG CẢM ƠN ${guestName.toUpperCase()} ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH`
                    : (slide.outroMessage || 'CẢM ƠN QUÝ KHÁCH ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI');
                ctx.fillText(thankMsg, w / 2, y + blocks[4].h / 2);
                ctx.restore();
                return;
            }

            // Editorial / Horizontal slide
            const img = this.imageCache.get(slide.bgImage);
            const isHorizontal = slide.type === 'horizontal';
            const layoutMode = isHorizontal ? 'cover' : (slide.layoutMode || config.layoutMode || 'ambient');

            let scale = 1.0;
            let panX = 0;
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
                const imgNaturalW = img.naturalWidth || img.width || 1280;
                const imgNaturalH = img.naturalHeight || img.height || 720;
                const imgH = h * 0.94;
                const aspect = imgNaturalW / Math.max(1, imgNaturalH);
                const imgW = Math.min(w * 0.88, imgH * aspect);
                const actualH = imgW / Math.max(0.1, aspect);
                const imgX = (w - imgW) / 2;
                const imgY = (h - actualH) / 2;

                ctx.save();
                ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
                ctx.shadowBlur = Math.round(40 * (w / 1920));
                ctx.shadowOffsetY = Math.round(15 * (h / 1080));
                this.drawRoundedRect(ctx, imgX, imgY, imgW, actualH, 6);
                ctx.clip();

                ctx.translate(w / 2 + panX, h / 2);
                ctx.scale(scale, scale);
                this.drawImageCover(ctx, img, -imgW / 2, -actualH / 2, imgW, actualH, 0.5, 0.5);
                ctx.restore();
            } else if (img) {
                ctx.save();
                ctx.translate(w / 2 + panX, h / 2);
                ctx.scale(scale, scale);
                this.drawImageCover(ctx, img, -w / 2, -h / 2, w, h, 0.5, 0.35);
                ctx.restore();
            }

            this.drawEditorialOverlays(ctx, w, h, slide, config);
        }

        drawAmbientBackground(ctx, img, w, h, posX = 0.5, posY = 0.5) {
            ctx.save();
            if ('filter' in ctx) {
                ctx.filter = 'blur(35px) brightness(0.62) saturate(1.2)';
            }
            const padW = w * 0.15;
            const padH = h * 0.15;
            this.drawImageCover(ctx, img, -padW, -padH, w + padW * 2, h + padH * 2, posX, posY);
            if ('filter' in ctx) {
                ctx.filter = 'none';
            }

            const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.72);
            grad.addColorStop(0, 'transparent');
            grad.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
        }

        drawStageLighting(ctx, w, h, isIntro = true, theme = 'luxury-gold') {
            ctx.save();
            const isLight = theme === 'pure-white';
            if (isIntro) {
                const sheenW = w * 0.36;
                const sheenX = (w - sheenW) / 2;
                const sheenGrad = ctx.createLinearGradient(0, 0, 0, h);
                sheenGrad.addColorStop(0, 'rgba(255, 253, 245, 0)');
                sheenGrad.addColorStop(0.15, isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 253, 245, 0.34)');
                sheenGrad.addColorStop(0.50, isLight ? 'rgba(255, 255, 255, 0.74)' : 'rgba(255, 250, 235, 0.54)');
                sheenGrad.addColorStop(0.85, isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 253, 245, 0.34)');
                sheenGrad.addColorStop(1, 'rgba(255, 253, 245, 0)');

                ctx.save();
                if ('filter' in ctx) ctx.filter = 'blur(18px)';
                ctx.fillStyle = sheenGrad;
                ctx.fillRect(sheenX, 0, sheenW, h);
                ctx.restore();
            }

            const beamW = w * 0.42;
            const beamH = h;
            const centerX = w / 2;
            const centerY = h / 2;

            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = isIntro ? (isLight ? 0.88 : 0.80) : 0.20;
            if ('filter' in ctx) ctx.filter = 'blur(26px)';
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

            ctx.save();
            const maxRadius = Math.sqrt((w / 2) * (w / 2) + (h / 2) * (h / 2));
            const vigGrad = ctx.createRadialGradient(centerX, centerY, h * 0.38, centerX, centerY, maxRadius);
            vigGrad.addColorStop(0, 'transparent');
            vigGrad.addColorStop(0.60, 'transparent');
            vigGrad.addColorStop(0.90, isLight ? 'rgba(40, 32, 24, 0.18)' : 'rgba(0, 0, 0, 0.40)');
            vigGrad.addColorStop(1.0, isLight ? 'rgba(40, 32, 24, 0.42)' : 'rgba(0, 0, 0, 0.75)');
            ctx.fillStyle = vigGrad;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
            ctx.restore();
        }

        drawIntroTypography(ctx, w, h, config, guestName, timeInSlide, slide = {}) {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const centerX = w / 2;
            const centerY = h / 2;

            const taglineAlpha = Math.max(0, Math.min(1, (timeInSlide - 0.35) / 0.75));
            const scriptAlpha = Math.max(0, Math.min(1, (timeInSlide - 0.75) / 0.85));
            const groomAlpha = Math.max(0, Math.min(1, (timeInSlide - 1.5) / 0.75));
            const ampersandAlpha = Math.max(0, Math.min(1, (timeInSlide - 1.8) / 0.65));
            const brideAlpha = Math.max(0, Math.min(1, (timeInSlide - 2.1) / 0.75));
            const dateAlpha = Math.max(0, Math.min(1, (timeInSlide - 2.5) / 0.75));

            const theme = config.theme || 'luxury-gold';
            const isDarkIntro = theme === 'cinematic-dark' || theme === 'modern-editorial';
            const textColor = isDarkIntro ? '#ffffff' : '#1a221b';
            const theColor = isDarkIntro ? '#f7e7ce' : '#242c25';
            const coupleColor = isDarkIntro ? '#fdfbf7' : '#222822';
            const ampersandColor = isDarkIntro ? '#e8ca73' : '#353f36';
            const dateColor = isDarkIntro ? '#f7e7ce' : '#303831';
            const glowShadow = isDarkIntro ? 'rgba(0, 0, 0, 0.85)' : 'rgba(255, 255, 255, 0.96)';

            // Kích thước khớp chính xác theo CSS flexbox của .intro-content
            const taglineSize = Math.round(w * 0.0115);
            const saveSize = Math.round(w * 0.062);
            const theSize = Math.round(w * 0.029);
            const dateScriptSize = Math.round(w * 0.066);
            const groomSize = Math.round(w * 0.022);
            const ampSize = Math.round(w * 0.0175);
            const brideSize = Math.round(w * 0.022);
            const dateTextSize = Math.round(w * 0.013);

            // Chiều cao mỗi dòng theo font metric thực tế để KHÔNG BAO GIỜ đè chữ lên nhau
            const taglineH = taglineSize * 1.4;
            const saveH = saveSize * 0.92;
            const theH = theSize * 0.95;
            const dateScriptH = dateScriptSize * 0.92;
            const groomH = groomSize * 1.25;
            const ampH = ampSize * 1.25;
            const brideH = brideSize * 1.25;
            const dateTextH = dateTextSize * 1.3;
            const guestBadgeH = guestName ? Math.round(h * 0.048) : 0;

            const gapTagToSave = h * 0.022;
            const gapSaveToThe = h * 0.002;
            const gapTheToDate = h * 0.002;
            const gapDateToGroom = h * 0.024;
            const gapCoupleRow = h * 0.004;
            const gapBrideToDate = h * 0.022;
            const gapDateToGuest = guestName ? h * 0.022 : 0;

            const totalHeight =
                taglineH + gapTagToSave +
                saveH + gapSaveToThe +
                theH + gapTheToDate +
                dateScriptH + gapDateToGroom +
                groomH + gapCoupleRow +
                ampH + gapCoupleRow +
                brideH + gapBrideToDate +
                dateTextH + gapDateToGuest + guestBadgeH;

            let cursorY = centerY - totalHeight / 2;

            // 1. Tagline: WE'RE GETTING MARRIED
            const taglineY = cursorY + taglineH / 2;
            cursorY += taglineH + gapTagToSave;
            if (taglineAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = taglineAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.28em';
                ctx.font = `500 ${taglineSize}px 'Montserrat', sans-serif`;
                ctx.fillStyle = isDarkIntro ? '#f7e7ce' : '#2b332b';
                ctx.shadowColor = glowShadow;
                ctx.shadowBlur = 8;
                const dy = (1 - taglineAlpha) * h * 0.014;
                ctx.fillText(config.title || slide.title || "WE'RE GETTING MARRIED", centerX, taglineY + dy);
                ctx.restore();
            }

            // 2. Cụm thư pháp "Save" - "the" - "Date"
            const saveY = cursorY + saveH / 2;
            cursorY += saveH + gapSaveToThe;
            const theY = cursorY + theH / 2;
            cursorY += theH + gapTheToDate;
            const dateScriptY = cursorY + dateScriptH / 2;
            cursorY += dateScriptH + gapDateToGroom;

            if (scriptAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = scriptAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
                const scriptScale = 0.94 + 0.06 * scriptAlpha;

                const drawScript = (text, fontStr, color, y) => {
                    ctx.save();
                    ctx.translate(centerX, y);
                    ctx.scale(scriptScale, scriptScale);
                    ctx.font = fontStr;
                    ctx.fillStyle = color;
                    ctx.shadowColor = glowShadow;
                    ctx.shadowOffsetY = 1;
                    ctx.shadowBlur = 4;
                    ctx.fillText(text, 0, 0);
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
                    ctx.shadowOffsetY = 2;
                    ctx.shadowBlur = 5;
                    ctx.fillText(text, 0, 0);
                    ctx.restore();
                };

                drawScript('Save', `400 ${saveSize}px 'Great Vibes', cursive`, textColor, saveY);
                drawScript('the', `400 ${theSize}px 'Great Vibes', cursive`, theColor, theY);
                drawScript('Date', `400 ${dateScriptSize}px 'Great Vibes', cursive`, textColor, dateScriptY);
                ctx.restore();
            }

            // 3. Tên Chú Rể
            const groomY = cursorY + groomH / 2;
            cursorY += groomH + gapCoupleRow;
            if (groomAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = groomAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.font = `500 ${groomSize}px 'Cinzel', serif`;
                ctx.fillStyle = coupleColor;
                ctx.shadowColor = glowShadow;
                ctx.shadowBlur = 10;
                const dy = (1 - groomAlpha) * h * 0.012;
                ctx.fillText(config.groom || 'ANH TÚ', centerX, groomY + dy);
                ctx.restore();
            }

            // 4. Dấu "&"
            const ampY = cursorY + ampH / 2;
            cursorY += ampH + gapCoupleRow;
            if (ampersandAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = ampersandAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
                ctx.font = `italic 400 ${ampSize}px 'Cormorant Garamond', 'Cinzel', serif`;
                ctx.fillStyle = ampersandColor;
                ctx.shadowColor = glowShadow;
                ctx.shadowBlur = 8;
                const dy = (1 - ampersandAlpha) * h * 0.010;
                ctx.fillText('&', centerX, ampY + dy);
                ctx.restore();
            }

            // 5. Tên Cô Dâu
            const brideY = cursorY + brideH / 2;
            cursorY += brideH + gapBrideToDate;
            if (brideAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = brideAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.font = `500 ${brideSize}px 'Cinzel', serif`;
                ctx.fillStyle = coupleColor;
                ctx.shadowColor = glowShadow;
                ctx.shadowBlur = 10;
                const dy = (1 - brideAlpha) * h * 0.012;
                ctx.fillText(config.bride || 'DIỆU NHI', centerX, brideY + dy);
                ctx.restore();
            }

            // 6. Ngày Cưới
            const dateTextY = cursorY + dateTextH / 2;
            cursorY += dateTextH + gapDateToGuest;
            if (dateAlpha > 0) {
                ctx.save();
                ctx.globalAlpha = dateAlpha;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.26em';
                ctx.font = `400 ${dateTextSize}px 'Cinzel', serif`;
                ctx.fillStyle = dateColor;
                ctx.shadowColor = glowShadow;
                ctx.shadowBlur = 8;
                const dy = (1 - dateAlpha) * h * 0.010;
                ctx.fillText(config.date || '06.06.2026', centerX, dateTextY + dy);
                ctx.restore();
            }

            // 7. Huy hiệu Khách Mời (nếu có)
            if (guestName && dateAlpha > 0) {
                const guestY = cursorY + guestBadgeH / 2;
                this.drawGuestBadge(ctx, centerX, guestY, guestName, h);
            }

            ctx.restore();
        }

        drawGuestBadge(ctx, x, y, name, h) {
            ctx.save();
            const badgeText = `TRÂN TRỌNG KÍNH MỜI: ${name.toUpperCase()}`;
            ctx.font = `600 ${Math.round(h * 0.022)}px 'Montserrat', sans-serif`;
            const textMetrics = ctx.measureText(badgeText);
            const boxW = textMetrics.width + 44;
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

        drawEditorialOverlays(ctx, w, h, slide, config) {
            ctx.save();
            if (slide.editorial && slide.editorial.position === 'bottom-left') {
                const baseX = w * 0.06;
                const baseY = h * 0.88;

                // Subtle bottom-left scrim for contrast
                const scrim = ctx.createLinearGradient(0, h * 0.72, 0, h);
                scrim.addColorStop(0, 'rgba(0,0,0,0)');
                scrim.addColorStop(1, 'rgba(0,0,0,0.48)');
                ctx.fillStyle = scrim;
                ctx.fillRect(0, h * 0.72, w, h * 0.28);

                ctx.textAlign = 'left';
                ctx.fillStyle = '#ffffff';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.26em';
                ctx.font = `500 ${Math.round(w * 0.018)}px 'Cinzel', serif`;
                ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
                ctx.shadowBlur = 12;
                ctx.shadowOffsetY = 2;
                ctx.fillText(slide.editorial.title || '', baseX, baseY - h * 0.04);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.18em';
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.font = `400 ${Math.round(w * 0.009)}px 'Montserrat', sans-serif`;
                ctx.shadowBlur = 8;
                ctx.fillText(slide.editorial.subtitle || '', baseX, baseY - h * 0.015);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.14em';
                ctx.fillStyle = '#d4af37';
                ctx.font = `500 ${Math.round(w * 0.008)}px 'Montserrat', sans-serif`;
                ctx.shadowBlur = 6;
                ctx.fillText(slide.editorial.tag || `${config.groom || ''} & ${config.bride || ''} • ${config.date || ''}`, baseX, baseY + h * 0.012);
            }

            if (slide.editorial && slide.editorial.position === 'bottom-center') {
                ctx.textAlign = 'center';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
                ctx.shadowBlur = 15;
                ctx.shadowOffsetY = 2;

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.06em';
                ctx.font = `italic 400 ${Math.round(w * 0.0145)}px 'Playfair Display', serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
                ctx.fillText(slide.editorial.quote || '', w / 2, h * 0.88);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.26em';
                ctx.font = `500 ${Math.round(w * 0.0085)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = '#f7e7ce';
                ctx.fillText(slide.editorial.sub || `${config.groom || ''} & ${config.bride || ''}`, w / 2, h * 0.92);
            }

            if (slide.topRightAccent && (slide.topRightAccent.script || slide.topRightAccent.sub)) {
                ctx.textAlign = 'right';
                const rx = w * 0.94;
                const ry = h * 0.12;

                ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = 15;
                ctx.shadowOffsetY = 2;
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
                ctx.font = `${Math.round(w * 0.045)}px 'Great Vibes', cursive`;
                ctx.fillStyle = '#f7e7ce';
                ctx.fillText(slide.topRightAccent.script || '', rx, ry);

                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.26em';
                ctx.font = `400 ${Math.round(w * 0.009)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
                ctx.fillText(slide.topRightAccent.sub || '', rx, ry + h * 0.032);
            }

            if (slide.watermark) {
                ctx.textAlign = 'left';
                if ('letterSpacing' in ctx) ctx.letterSpacing = '0.22em';
                ctx.font = `500 ${Math.round(w * 0.0075)}px 'Montserrat', sans-serif`;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
                ctx.shadowBlur = 4;
                ctx.fillText(slide.watermark, w * 0.04, h * 0.96);
            }
            ctx.restore();
        }

        renderParticles(ctx, w, h, currentTime) {
            ctx.save();
            this.particles.forEach(p => {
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

        drawImageCover(ctx, img, x, y, targetW, targetH, posX = 0.5, posY = 0.5) {
            const natW = img.naturalWidth || img.width || 1280;
            const natH = img.naturalHeight || img.height || 720;
            const imgRatio = natW / Math.max(1, natH);
            const targetRatio = targetW / Math.max(1, targetH);
            let srcW, srcH, srcX, srcY;

            if (imgRatio > targetRatio) {
                srcH = natH;
                srcW = srcH * targetRatio;
                srcX = Math.max(0, Math.min(natW - srcW, (natW - srcW) * posX));
                srcY = 0;
            } else {
                srcW = natW;
                srcH = srcW / targetRatio;
                srcX = 0;
                srcY = Math.max(0, Math.min(natH - srcH, (natH - srcH) * posY));
            }
            ctx.drawImage(img, srcX, srcY, srcW, srcH, x, y, targetW, targetH);
        }

        dispose() {
            this.imageCache.clear();
            this.particles = [];
            if (this.canvas) {
                this.canvas.width = 0;
                this.canvas.height = 0;
                this.canvas = null;
            }
            this.ctx = null;
        }
    }

    global.VideoCanvasRenderer = CanvasRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
