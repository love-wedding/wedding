/**
 * slide-manager.js
 * Trình quản lý Slide Cưới 16:9 & Tích hợp VideoExportEngine xuất MP4 trực tiếp.
 */
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const STORAGE_KEY = 'love_wedding_slide_studio_v1';

    const SLIDE_TEMPLATES = [
        {
            id: 'luxury-gold',
            name: 'Mẫu 01 — Golden Light Luxury',
            badge: '🔥 Chuẩn Chiếu LED',
            preview: './assets/slides/minh_hien.jpg',
            description: 'Mẫu slide cưới sang trọng với cột hào quang trung tâm, chữ thư pháp Save the Date, ảnh dọc nền mờ và hạt bokeh vàng lấp lánh.',
            tags: ['8 Slides', 'Ambient LED', 'Bokeh Vàng', 'Save The Date'],
            theme: 'luxury-gold',
            layoutMode: 'ambient',
            showBokeh: true,
            introBg: './assets/slides/minh_hien.jpg',
            title: "WE'RE GETTING MARRIED"
        },
        {
            id: 'pure-white',
            name: 'Mẫu 02 — Tone Trắng Nhẹ Nhàng',
            badge: '✨ Mẫu Mới Nhất',
            preview: './images/video-05.png',
            description: 'Phong cách trong trẻo tinh khôi với ánh sáng trắng dịu nhẹ, chữ thanh mảnh tinh tế, phù hợp tiệc cưới ngoài trời và nhà hàng hiện đại.',
            tags: ['8 Slides', 'Ánh Sáng Trắng', 'Thanh Lịch', 'Ken Burns'],
            theme: 'pure-white',
            layoutMode: 'ambient',
            showBokeh: true,
            introBg: './assets/slides/JML02353.jpg',
            title: 'FOREVER BEGINS TODAY'
        },
        {
            id: 'cinematic-dark',
            name: 'Mẫu 03 — Cinematic Dark Velvet',
            badge: '🎬 Điện Ảnh',
            preview: './images/video-2.png',
            description: 'Tone tối sâu điện ảnh tương phản cao, chữ trắng ánh vàng champagne nổi bật trên màn hình LED lớn hội trường.',
            tags: ['8 Slides', 'Full Screen', 'Chữ Trắng Gold', 'Hội Trường LED'],
            theme: 'cinematic-dark',
            layoutMode: 'cover',
            showBokeh: true,
            introBg: './assets/slides/cd_cr.jpg',
            title: 'A STORY OF TRUE LOVE'
        },
        {
            id: 'modern-editorial',
            name: 'Mẫu 04 — Modern Editorial',
            badge: '💎 Hiện Đại',
            preview: './images/video-3.png',
            description: 'Bố cục tạp chí cưới hiện đại tràn viền 16:9, chuyển cảnh mượt mà, tập trung tối đa vào khoảnh khắc cặp đôi.',
            tags: ['8 Slides', 'Tràn Viền 16:9', 'Tạp Chí Cưới', 'Tối Giản'],
            theme: 'modern-editorial',
            layoutMode: 'cover',
            showBokeh: false,
            introBg: './assets/slides/JML02197.jpg',
            title: 'TOGETHER FOREVER'
        }
    ];

    const BUILT_IN_GALLERY = [
        { label: 'Cặp đôi đi dạo sân cỏ (Minh Hiền)', url: './assets/slides/minh_hien.jpg' },
        { label: 'Nắm tay cười rạng rỡ (JML02353)', url: './assets/slides/JML02353.jpg' },
        { label: 'Ảnh ngang voan bay ngoại cảnh', url: './assets/slides/cd_cr.jpg' },
        { label: 'Cười tự nhiên ngoài trời (JML02197)', url: './assets/slides/JML02197.jpg' },
        { label: 'Khoảnh khắc tình tứ (JML02240)', url: './assets/slides/JML02240.jpg' },
        { label: 'Chân dung Chú Rể (cr.jpg)', url: './assets/slides/cr.jpg' },
        { label: 'Chân dung Cô Dâu (cd.jpg)', url: './assets/slides/cd.jpg' },
        { label: 'Chân dung Studio cổ điển 1', url: './assets/slides/1795456476613_2224226630148233017_2889830462826046973_a23e94907b8c227f851313fda54c1828.jpg' },
        { label: 'Chân dung Studio cổ điển 2 (Outro)', url: './assets/slides/1795456478837_2224226630148233017_2889830462826046973_f2fc7c4c1b8188d870d70a53f1e87d37.jpg' },
        { label: 'Ảnh cưới JML01967', url: './assets/slides/JML01967.jpg' },
        { label: 'Ảnh cưới JML02359', url: './assets/slides/JML02359.jpg' }
    ];

    function createDefaultConfig() {
        return {
            theme: 'luxury-gold',
            groom: 'ANH TÚ',
            bride: 'DIỆU NHI',
            date: '06.06.2026',
            title: "WE'RE GETTING MARRIED",
            guestName: '',
            introBg: './assets/slides/minh_hien.jpg',
            slideDuration: 7000,
            transitionSec: 1.6,
            layoutMode: 'ambient',
            showBokeh: true,
            audioSource: './assets/audio/music.mp3',
            audioName: 'music.mp3 (Nhạc Cưới Mặc Định)',
            musicVolume: 0.85,
            fadeInSec: 1.5,
            fadeOutSec: 2.5,
            loopAudio: true
        };
    }

    function createDefaultSlides() {
        return [
            {
                id: 'slide-intro',
                type: 'intro',
                bgImage: './assets/slides/minh_hien.jpg',
                animation: 'ken-burns-in',
                duration: 8000
            },
            {
                id: 'slide-walk',
                type: 'editorial',
                bgImage: './assets/slides/JML02353.jpg',
                animation: 'ken-burns-zoom-slide2',
                duration: 7000,
                editorial: {
                    position: 'bottom-left',
                    title: 'JOURNEY OF LOVE',
                    subtitle: 'CHAPTER ONE • THE BEGINNING OF FOREVER',
                    tag: 'ANH TÚ & DIỆU NHI • 06.06.2026'
                },
                watermark: 'LOVE WEDDING • STUDIO PHOTOGRAPHY'
            },
            {
                id: 'slide-horizontal-veil',
                type: 'horizontal',
                bgImage: './assets/slides/cd_cr.jpg',
                animation: 'ken-burns-pan-left',
                duration: 7000,
                editorial: {
                    position: 'bottom-left',
                    title: 'NATURAL BREATHING',
                    subtitle: 'FIND THE COURAGE TO BE YOURSELF',
                    tag: 'WEDDING EDITORIAL • 2026'
                },
                topRightAccent: {
                    script: 'Love',
                    sub: 'FOREVER & ALWAYS'
                }
            },
            {
                id: 'slide-candid-laugh',
                type: 'editorial',
                bgImage: './assets/slides/JML02197.jpg',
                animation: 'ken-burns-out',
                duration: 7000,
                editorial: {
                    position: 'bottom-center',
                    quote: '“Every love story is beautiful, but ours is my favorite.”',
                    sub: 'ANH TÚ & DIỆU NHI'
                }
            },
            {
                id: 'slide-intimate-embrace',
                type: 'editorial',
                bgImage: './assets/slides/JML02240.jpg',
                animation: 'ken-burns-in',
                duration: 7000,
                topRightAccent: {
                    script: 'Love Life',
                    sub: 'FOREVER'
                },
                watermark: 'MEET HAPPINESS PHOTOGRAPHY STUDIO'
            },
            {
                id: 'slide-duo',
                type: 'duo',
                leftImage: './assets/slides/cr.jpg',
                rightImage: './assets/slides/cd.jpg',
                bgImage: './assets/slides/minh_hien.jpg',
                animation: 'ken-burns-pan-right',
                duration: 7500,
                centerText: {
                    tag: 'MEMORIES',
                    script: 'Together',
                    date: '06 • 06 • 2026'
                }
            },
            {
                id: 'slide-studio-portrait',
                type: 'editorial',
                bgImage: './assets/slides/1795456476613_2224226630148233017_2889830462826046973_a23e94907b8c227f851313fda54c1828.jpg',
                animation: 'ken-burns-out',
                duration: 7000,
                topRightAccent: {
                    script: 'Save the Date',
                    sub: 'ANH TÚ & DIỆU NHI'
                },
                editorial: {
                    position: 'bottom-left',
                    title: 'A PROMISE OF A LIFETIME',
                    subtitle: 'FROM THIS DAY FORWARD',
                    tag: '06.06.2026'
                }
            },
            {
                id: 'slide-outro',
                type: 'outro',
                bgImage: './assets/slides/1795456478837_2224226630148233017_2889830462826046973_f2fc7c4c1b8188d870d70a53f1e87d37.jpg',
                animation: 'ken-burns-in',
                duration: 8500,
                outroPretitle: 'HÂN HẠNH ĐƯỢC ĐÓN TIẾP QUÝ KHÁCH',
                outroScript: 'Thank You!',
                outroMessage: 'CẢM ƠN QUÝ KHÁCH ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI'
            }
        ];
    }

    // Studio State
    const studio = {
        activeTemplateId: null,
        config: createDefaultConfig(),
        slides: createDefaultSlides(),
        selectedIndex: 0,
        timeline: null,
        currentTime: 3.2,
        isPlaying: false,
        isMuted: false,
        rafId: null,
        lastFrameTime: 0,
        uploadTargetField: 'bgImage',
        customAudioBlob: null,
        customAudioPreviewUrl: null,
        lastExportedUrl: null
    };

    const liveRenderer = new window.VideoCanvasRenderer();
    const exportEngine = new window.VideoExportEngine();
    const ExportCfg = window.VideoExportConfig;

    // Cached DOM
    const el = {
        audioPlayer: document.getElementById('studioAudioPlayer'),
        stageViewportWrap: document.getElementById('stageViewportWrap'),
        stageCanvas: document.getElementById('studioStageCanvas'),
        btnStagePrev: document.getElementById('btnStagePrev'),
        btnStagePlayPause: document.getElementById('btnStagePlayPause'),
        stagePlayIcon: document.getElementById('stagePlayIcon'),
        btnStageNext: document.getElementById('btnStageNext'),
        stageTimeReadout: document.getElementById('stageTimeReadout'),
        stageTimelineRange: document.getElementById('stageTimelineRange'),
        btnStageMute: document.getElementById('btnStageMute'),
        stageMuteIcon: document.getElementById('stageMuteIcon'),
        stageSlideCounter: document.getElementById('stageSlideCounter'),
        headerCoupleTitle: document.getElementById('studioHeaderCoupleTitle'),
        headerStats: document.getElementById('studioHeaderStats'),
        filmstripTotalBadge: document.getElementById('filmstripTotalBadge'),
        filmstripTrack: document.getElementById('filmstripTrack'),
        multiUploadInput: document.getElementById('multiSlideUploadInput'),
        singleReplaceInput: document.getElementById('singleImageReplaceInput'),
        audioUploadInput: document.getElementById('audioUploadInput'),
        pickerView: document.getElementById('slideTemplatePickerView'),
        editorView: document.getElementById('studioEditorView'),
        templatePickerGrid: document.getElementById('templatePickerGrid'),
        btnChangeTemplate: document.getElementById('btnChangeTemplate'),
        btnResetSlides: document.getElementById('btnResetSlides'),
        btnFullscreenStage: document.getElementById('btnFullscreenStage'),
        btnOpenExportModal: document.getElementById('btnOpenExportModal')
    };

    /* ======================================================================
       1. INITIALIZATION, TEMPLATE PICKER & PERSISTENCE
       ====================================================================== */
    async function init() {
        renderTemplatePicker();
        populateGallerySelect();
        bindEvents();

        const params = new URLSearchParams(window.location.search);
        const tplParam = params.get('template');
        const matched = SLIDE_TEMPLATES.find(t => t.id === tplParam);
        if (matched) {
            await selectTemplateAndOpenEditor(matched.id, false);
        } else {
            showTemplatePickerScreen();
        }
    }

    function renderTemplatePicker() {
        if (!el.templatePickerGrid) return;
        el.templatePickerGrid.innerHTML = SLIDE_TEMPLATES.map(tpl => `
            <article class="template-card" data-template-id="${tpl.id}">
                <div class="template-card-thumb" data-pick-template="${tpl.id}">
                    <img src="${tpl.preview}" alt="${tpl.name}" onerror="this.src='./assets/slides/minh_hien.jpg'">
                    <span class="template-card-badge">${tpl.badge}</span>
                </div>
                <div class="template-card-body">
                    <h3 class="template-card-title">${tpl.name}</h3>
                    <p class="template-card-desc">${tpl.description}</p>
                    <div class="template-card-tags">
                        ${tpl.tags.map(tag => `<span class="template-tag-pill">${tag}</span>`).join('')}
                    </div>
                    <div class="template-card-actions">
                        <button type="button" class="btn-select-template" data-pick-template="${tpl.id}">
                            <span>Chọn Mẫu &amp; Chỉnh Sửa</span>
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </article>
        `).join('');

        el.templatePickerGrid.querySelectorAll('[data-pick-template]').forEach(node => {
            node.addEventListener('click', () => {
                const id = node.getAttribute('data-pick-template');
                selectTemplateAndOpenEditor(id, true);
            });
        });
    }

    function showTemplatePickerScreen() {
        pausePlayback();
        el.pickerView?.classList.remove('hidden');
        el.editorView?.classList.add('hidden');
        el.btnChangeTemplate?.classList.add('hidden');
        el.btnResetSlides?.classList.add('hidden');
        el.btnFullscreenStage?.classList.add('hidden');
        el.btnOpenExportModal?.classList.add('hidden');
        if (el.headerCoupleTitle) el.headerCoupleTitle.textContent = 'Chọn Mẫu Slide Cưới';
        if (el.headerStats) el.headerStats.textContent = 'Bước 1: Chọn mẫu để bắt đầu chỉnh sửa';
    }

    async function selectTemplateAndOpenEditor(templateId, updateUrl = true) {
        const tpl = SLIDE_TEMPLATES.find(t => t.id === templateId) || SLIDE_TEMPLATES[0];
        studio.activeTemplateId = tpl.id;

        if (updateUrl) {
            try {
                const url = new URL(window.location.href);
                url.searchParams.set('template', tpl.id);
                window.history.replaceState({}, '', url.toString());
            } catch (_) { }
        }

        // Apply template defaults then restore template-specific saved draft if available
        applyTemplateDefaults(tpl);
        loadSavedDraft(tpl.id);

        studio.selectedIndex = 0;
        studio.currentTime = 3.2;

        el.pickerView?.classList.add('hidden');
        el.editorView?.classList.remove('hidden');
        el.btnChangeTemplate?.classList.remove('hidden');
        el.btnResetSlides?.classList.remove('hidden');
        el.btnFullscreenStage?.classList.remove('hidden');
        el.btnOpenExportModal?.classList.remove('hidden');

        fillGlobalConfigInputs();
        renderFilmstrip();
        populateSlideInspector();
        syncAudioPlayerSource();
        await rebuildTimelineAndPreload(true);
    }

    function applyTemplateDefaults(tpl) {
        studio.config = {
            ...createDefaultConfig(),
            theme: tpl.theme,
            layoutMode: tpl.layoutMode,
            showBokeh: tpl.showBokeh,
            introBg: tpl.introBg,
            title: tpl.title
        };
        studio.slides = createDefaultSlides();
        if (studio.slides[0]) {
            studio.slides[0].bgImage = tpl.introBg;
        }
    }

    function getDraftKey(templateId) {
        return `${STORAGE_KEY}_${templateId || studio.activeTemplateId || 'default'}`;
    }

    function loadSavedDraft(templateId) {
        try {
            const raw = localStorage.getItem(getDraftKey(templateId));
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.config) {
                studio.config = { ...studio.config, ...parsed.config };
                if (typeof studio.config.audioSource !== 'string' || studio.config.audioSource.startsWith('blob:')) {
                    studio.config.audioSource = './assets/audio/music.mp3';
                    studio.config.audioName = 'music.mp3 (Nhạc Cưới Mặc Định)';
                }
            }
            if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
                studio.slides = parsed.slides.map(s => {
                    const copy = { ...s };
                    if (copy.bgImage && copy.bgImage.startsWith('blob:')) copy.bgImage = './assets/slides/minh_hien.jpg';
                    if (copy.leftImage && copy.leftImage.startsWith('blob:')) copy.leftImage = './assets/slides/cr.jpg';
                    if (copy.rightImage && copy.rightImage.startsWith('blob:')) copy.rightImage = './assets/slides/cd.jpg';
                    return copy;
                });
            }
        } catch (e) {
            console.warn('[SlideManager] Không thể đọc nháp đã lưu:', e);
        }
    }

    function saveDraft() {
        try {
            const serializableSlides = studio.slides.map(s => ({
                ...s,
                bgImage: (s.bgImage && s.bgImage.startsWith('blob:')) ? './assets/slides/minh_hien.jpg' : s.bgImage,
                leftImage: (s.leftImage && s.leftImage.startsWith('blob:')) ? './assets/slides/cr.jpg' : s.leftImage,
                rightImage: (s.rightImage && s.rightImage.startsWith('blob:')) ? './assets/slides/cd.jpg' : s.rightImage
            }));
            const serializableConfig = {
                ...studio.config,
                audioSource: (typeof studio.config.audioSource === 'string' && !studio.config.audioSource.startsWith('blob:'))
                    ? studio.config.audioSource
                    : './assets/audio/music.mp3'
            };
            localStorage.setItem(getDraftKey(), JSON.stringify({
                config: serializableConfig,
                slides: serializableSlides
            }));
        } catch (_) { }
    }

    function populateGallerySelect() {
        const sel = document.getElementById('slideBuiltInGallerySelect');
        if (!sel) return;
        sel.innerHTML = '<option value="">-- Hoặc chọn ảnh mẫu có sẵn --</option>' +
            BUILT_IN_GALLERY.map(item => `<option value="${item.url}">${item.label}</option>`).join('');
    }

    /* ======================================================================
       2. TIMELINE, RENDERER & PLAYBACK ENGINE
       ====================================================================== */
    async function rebuildTimelineAndPreload(initSurface = false) {
        studio.timeline = window.VideoCanvasRenderer.buildTimeline(
            studio.slides,
            studio.config,
            studio.config.transitionSec || 1.6
        );

        if (initSurface || !liveRenderer.canvas) {
            liveRenderer.canvas = el.stageCanvas;
            liveRenderer.ctx = el.stageCanvas.getContext('2d', { alpha: false });
            // Khởi tạo bokeh cho stage preview 1280x720
            liveRenderer.particles = [];
            const w = el.stageCanvas.width;
            const h = el.stageCanvas.height;
            const count = 28;
            for (let i = 0; i < count; i++) {
                const s1 = Math.sin(i * 12.9898) * 43758.5453;
                const s2 = Math.sin(i * 78.233) * 43758.5453;
                liveRenderer.particles.push({
                    baseX: (s1 - Math.floor(s1)) * w,
                    baseY: (s2 - Math.floor(s2)) * h,
                    radius: (0.9 + (i % 5) * 0.55) * (w / 1920),
                    baseAlpha: 0.20 + ((i % 4) * 0.10),
                    speedY: (16 + (i % 7) * 5) * (h / 1080),
                    pulseFreq: 1.0 + (i % 4) * 0.45,
                    color: i % 3 === 0 ? '255, 255, 255' : '255, 235, 185'
                });
            }
        }

        await window.VideoCanvasRenderer.ensureFontsLoaded();
        await liveRenderer.preloadImages(studio.slides, studio.config);

        if (studio.currentTime >= studio.timeline.totalDuration) {
            studio.currentTime = 0;
        }
        updateHeaderStats();
        renderCurrentFrame();
    }

    function renderCurrentFrame() {
        if (!studio.timeline || !liveRenderer.ctx) return;
        const t = Math.max(0, Math.min(studio.timeline.totalDuration - 0.001, studio.currentTime));
        liveRenderer.renderFrameAt(t, studio.timeline, studio.config, {
            guestName: studio.config.guestName
        });
        updatePlaybackReadout();
    }

    function updatePlaybackReadout() {
        if (!studio.timeline) return;
        const total = studio.timeline.totalDuration;
        const t = Math.min(total, Math.max(0, studio.currentTime));

        el.stageTimeReadout.textContent = `${ExportCfg.formatDuration(t)} / ${ExportCfg.formatDuration(total)}`;
        el.stageTimelineRange.value = total > 0 ? Math.round((t / total) * 1000) : 0;

        // Xác định slide đang phát tại t
        let activeIdx = 0;
        for (let i = 0; i < studio.timeline.segments.length; i++) {
            if (t < studio.timeline.segments[i].endTime) {
                activeIdx = i;
                break;
            }
        }
        el.stageSlideCounter.textContent =
            `${String(activeIdx + 1).padStart(2, '0')} / ${String(studio.slides.length).padStart(2, '0')}`;
    }

    function updateHeaderStats() {
        const couple = `${studio.config.groom || 'ANH TÚ'} & ${studio.config.bride || 'DIỆU NHI'}`;
        const count = studio.slides.length;
        const dur = studio.timeline ? ExportCfg.formatDuration(studio.timeline.totalDuration) : '00:00';
        if (el.headerCoupleTitle) el.headerCoupleTitle.textContent = couple;
        if (el.headerStats) el.headerStats.textContent = `${count} slides • ${dur} • ${studio.config.date || ''}`;
        if (el.filmstripTotalBadge) el.filmstripTotalBadge.textContent = `${count} slides • ${dur}`;
    }

    function startPlayback() {
        if (studio.isPlaying) return;
        studio.isPlaying = true;
        el.stagePlayIcon.className = 'fa-solid fa-pause';
        studio.lastFrameTime = performance.now();

        if (el.audioPlayer && studio.config.audioSource) {
            el.audioPlayer.volume = studio.isMuted ? 0 : (studio.config.musicVolume ?? 0.85);
            el.audioPlayer.loop = studio.config.loopAudio !== false;
            if (el.audioPlayer.duration) {
                el.audioPlayer.currentTime = studio.currentTime % el.audioPlayer.duration;
            }
            el.audioPlayer.play().catch(() => { });
        }

        const tick = (now) => {
            if (!studio.isPlaying) return;
            const dt = Math.min(0.1, (now - studio.lastFrameTime) / 1000);
            studio.lastFrameTime = now;
            studio.currentTime += dt;

            if (studio.timeline && studio.currentTime >= studio.timeline.totalDuration) {
                studio.currentTime = 0;
                if (el.audioPlayer && el.audioPlayer.duration) {
                    el.audioPlayer.currentTime = 0;
                }
            }

            renderCurrentFrame();
            studio.rafId = requestAnimationFrame(tick);
        };
        studio.rafId = requestAnimationFrame(tick);
    }

    function pausePlayback() {
        studio.isPlaying = false;
        el.stagePlayIcon.className = 'fa-solid fa-play';
        if (studio.rafId) {
            cancelAnimationFrame(studio.rafId);
            studio.rafId = null;
        }
        if (el.audioPlayer) {
            el.audioPlayer.pause();
        }
    }

    function togglePlayback() {
        if (studio.isPlaying) pausePlayback();
        else startPlayback();
    }

    function jumpToSlide(index) {
        if (index < 0 || index >= studio.slides.length) return;
        studio.selectedIndex = index;
        if (studio.timeline && studio.timeline.segments[index]) {
            // Seek slightly past intro text reveal for clear preview
            const seg = studio.timeline.segments[index];
            studio.currentTime = seg.startTime + (seg.slide.type === 'intro' ? Math.min(2.8, seg.duration * 0.45) : 0.4);
            if (studio.isPlaying && el.audioPlayer && el.audioPlayer.duration) {
                el.audioPlayer.currentTime = studio.currentTime % el.audioPlayer.duration;
            }
        }
        renderFilmstrip();
        populateSlideInspector();
        renderCurrentFrame();
    }

    function syncAudioPlayerSource() {
        if (!el.audioPlayer) return;
        const wasPlaying = studio.isPlaying;
        if (studio.customAudioPreviewUrl) {
            el.audioPlayer.src = studio.customAudioPreviewUrl;
        } else if (typeof studio.config.audioSource === 'string') {
            el.audioPlayer.src = studio.config.audioSource;
        }
        el.audioPlayer.volume = studio.isMuted ? 0 : (studio.config.musicVolume ?? 0.85);
        el.audioPlayer.loop = studio.config.loopAudio !== false;
        if (wasPlaying) {
            el.audioPlayer.play().catch(() => { });
        }
    }

    /* ======================================================================
       3. FILMSTRIP & SLIDE INSPECTOR UI
       ====================================================================== */
    function getSlideTypeLabel(type) {
        const labels = {
            intro: 'Mở đầu (Intro)',
            editorial: 'Ảnh đơn + Chữ',
            horizontal: 'Toàn màn hình',
            duo: '2 Ảnh song song',
            outro: 'Cảm ơn (Outro)'
        };
        return labels[type] || 'Slide Ảnh';
    }

    function renderFilmstrip() {
        if (!el.filmstripTrack) return;
        el.filmstripTrack.innerHTML = studio.slides.map((slide, idx) => {
            const thumb = slide.type === 'duo'
                ? (slide.leftImage || slide.bgImage || './assets/slides/cr.jpg')
                : (slide.bgImage || './assets/slides/minh_hien.jpg');
            const sec = ((Number(slide.duration) || studio.config.slideDuration) / 1000).toFixed(1).replace(/\.0$/, '');
            const activeClass = idx === studio.selectedIndex ? 'active' : '';
            return `
                <div class="filmstrip-card ${activeClass}" data-slide-idx="${idx}">
                    <div class="filmstrip-thumb-wrap">
                        <img src="${thumb}" alt="Slide ${idx + 1}" onerror="this.src='./assets/slides/minh_hien.jpg'">
                        <span class="filmstrip-num">#${idx + 1}</span>
                        <span class="filmstrip-dur">${sec}s</span>
                    </div>
                    <div class="filmstrip-meta">
                        <span class="filmstrip-type">${getSlideTypeLabel(slide.type)}</span>
                    </div>
                </div>
            `;
        }).join('');

        el.filmstripTrack.querySelectorAll('.filmstrip-card').forEach(card => {
            card.addEventListener('click', () => {
                const idx = parseInt(card.dataset.slideIdx, 10);
                jumpToSlide(idx);
            });
        });
    }

    function populateSlideInspector() {
        const slide = studio.slides[studio.selectedIndex];
        if (!slide) return;

        document.getElementById('selectedSlideBadge').textContent = `SLIDE #${studio.selectedIndex + 1}`;
        document.getElementById('selectedSlideHeading').textContent = getSlideTypeLabel(slide.type);
        document.getElementById('slideTypeSelect').value = slide.type || 'editorial';

        const durSec = (Number(slide.duration) || studio.config.slideDuration || 7000) / 1000;
        document.getElementById('slideDurationInput').value = durSec;
        document.getElementById('slideDurationVal').textContent = `${durSec}s`;
        document.getElementById('slideAnimationSelect').value = slide.animation || 'ken-burns-in';

        const isDuo = slide.type === 'duo';
        const isOutro = slide.type === 'outro';
        const isIntro = slide.type === 'intro';

        document.getElementById('singleImageGroup').classList.toggle('hidden', isDuo);
        document.getElementById('duoImagesGroup').classList.toggle('hidden', !isDuo);

        document.getElementById('editorialTextFields').classList.toggle('hidden', isDuo || isOutro || isIntro);
        document.getElementById('duoTextFields').classList.toggle('hidden', !isDuo);
        document.getElementById('outroTextFields').classList.toggle('hidden', !isOutro);

        document.getElementById('slideBgPreviewImg').src = slide.bgImage || './assets/slides/minh_hien.jpg';
        document.getElementById('slideLeftPreviewImg').src = slide.leftImage || './assets/slides/cr.jpg';
        document.getElementById('slideRightPreviewImg').src = slide.rightImage || './assets/slides/cd.jpg';
        document.getElementById('slideBuiltInGallerySelect').value = '';

        // Editorial fields
        document.getElementById('slideTitleInput').value = slide.editorial?.title || '';
        document.getElementById('slideSubtitleInput').value = slide.editorial?.subtitle || '';
        document.getElementById('slideQuoteInput').value = slide.editorial?.quote || '';
        document.getElementById('slideScriptInput').value = slide.topRightAccent?.script || '';
        document.getElementById('slideScriptSubInput').value = slide.topRightAccent?.sub || '';
        document.getElementById('slideWatermarkInput').value = slide.watermark || '';

        // Duo fields
        document.getElementById('duoTagInput').value = slide.centerText?.tag || 'MEMORIES';
        document.getElementById('duoScriptInput').value = slide.centerText?.script || 'Together';
        document.getElementById('duoDateInput').value = slide.centerText?.date || studio.config.date || '';

        // Outro fields
        document.getElementById('outroPretitleInput').value = slide.outroPretitle || 'HÂN HẠNH ĐƯỢC ĐÓN TIẾP QUÝ KHÁCH';
        document.getElementById('outroScriptInput').value = slide.outroScript || 'Thank You!';
        document.getElementById('outroMessageInput').value = slide.outroMessage || 'CẢM ƠN QUÝ KHÁCH ĐÃ ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI';
    }

    function fillGlobalConfigInputs() {
        document.getElementById('cfgGroomInput').value = studio.config.groom || '';
        document.getElementById('cfgBrideInput').value = studio.config.bride || '';
        document.getElementById('cfgDateInput').value = studio.config.date || '';
        document.getElementById('cfgTitleInput').value = studio.config.title || '';
        document.getElementById('cfgGuestInput').value = studio.config.guestName || '';
        document.getElementById('cfgLayoutModeSelect').value = studio.config.layoutMode || 'ambient';
        document.getElementById('cfgTransitionInput').value = studio.config.transitionSec || 1.6;
        document.getElementById('cfgTransitionVal').textContent = `${studio.config.transitionSec || 1.6}s`;
        document.getElementById('cfgShowBokehCheckbox').checked = studio.config.showBokeh !== false;

        document.getElementById('audioTrackName').textContent = studio.config.audioName || 'music.mp3';
        const volPct = Math.round((studio.config.musicVolume ?? 0.85) * 100);
        document.getElementById('cfgAudioVolume').value = volPct;
        document.getElementById('cfgAudioVolumeVal').textContent = `${volPct}%`;
        document.getElementById('cfgAudioFadeIn').value = studio.config.fadeInSec ?? 1.5;
        document.getElementById('cfgAudioFadeInVal').textContent = `${studio.config.fadeInSec ?? 1.5}s`;
        document.getElementById('cfgAudioFadeOut').value = studio.config.fadeOutSec ?? 2.5;
        document.getElementById('cfgAudioFadeOutVal').textContent = `${studio.config.fadeOutSec ?? 2.5}s`;
        document.getElementById('cfgAudioLoop').checked = studio.config.loopAudio !== false;
    }

    /* ======================================================================
       4. EVENT LISTENERS
       ====================================================================== */
    function bindEvents() {
        // Inspector Tabs
        document.querySelectorAll('.inspector-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.inspector-tab').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.inspector-panel').forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(`panel-${btn.dataset.tab}`)?.classList.add('active');
            });
        });

        // Stage Playback Controls
        el.btnStagePlayPause.addEventListener('click', togglePlayback);
        el.btnStagePrev.addEventListener('click', () => {
            const prev = (studio.selectedIndex - 1 + studio.slides.length) % studio.slides.length;
            jumpToSlide(prev);
        });
        el.btnStageNext.addEventListener('click', () => {
            const next = (studio.selectedIndex + 1) % studio.slides.length;
            jumpToSlide(next);
        });
        el.stageTimelineRange.addEventListener('input', (e) => {
            if (!studio.timeline) return;
            const ratio = Number(e.target.value) / 1000;
            studio.currentTime = ratio * studio.timeline.totalDuration;
            if (studio.isPlaying && el.audioPlayer && el.audioPlayer.duration) {
                el.audioPlayer.currentTime = studio.currentTime % el.audioPlayer.duration;
            }
            renderCurrentFrame();
        });
        el.btnStageMute.addEventListener('click', () => {
            studio.isMuted = !studio.isMuted;
            el.stageMuteIcon.className = studio.isMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
            if (el.audioPlayer) {
                el.audioPlayer.volume = studio.isMuted ? 0 : (studio.config.musicVolume ?? 0.85);
            }
        });

        // Fullscreen Stage
        document.getElementById('btnFullscreenStage').addEventListener('click', () => {
            if (!document.fullscreenElement) {
                el.stageViewportWrap.requestFullscreen?.().catch(() => { });
            } else {
                document.exitFullscreen?.();
            }
        });

        // Change Template (return to Step 1)
        el.btnChangeTemplate?.addEventListener('click', () => {
            try {
                const url = new URL(window.location.href);
                url.searchParams.delete('template');
                window.history.replaceState({}, '', url.toString());
            } catch (_) { }
            showTemplatePickerScreen();
        });

        // Reset Default for Active Template
        document.getElementById('btnResetSlides').addEventListener('click', () => {
            if (!confirm('Khôi phục toàn bộ slide & thông tin của mẫu này về mặc định?')) return;
            pausePlayback();
            const tpl = SLIDE_TEMPLATES.find(t => t.id === studio.activeTemplateId) || SLIDE_TEMPLATES[0];
            applyTemplateDefaults(tpl);
            studio.selectedIndex = 0;
            studio.currentTime = 3.2;
            studio.customAudioBlob = null;
            if (studio.customAudioPreviewUrl) {
                URL.revokeObjectURL(studio.customAudioPreviewUrl);
                studio.customAudioPreviewUrl = null;
            }
            localStorage.removeItem(getDraftKey(tpl.id));
            fillGlobalConfigInputs();
            populateSlideInspector();
            renderFilmstrip();
            syncAudioPlayerSource();
            rebuildTimelineAndPreload();
        });

        // Add Photos as New Slides
        document.getElementById('btnAddPhotosSlide').addEventListener('click', () => {
            el.multiUploadInput.value = '';
            el.multiUploadInput.click();
        });

        el.multiUploadInput.addEventListener('change', async (e) => {
            const files = Array.from(e.target.files || []);
            if (files.length === 0) return;

            const insertPos = Math.max(1, studio.slides.length - 1);
            const animations = ['ken-burns-in', 'ken-burns-out', 'ken-burns-pan-left', 'ken-burns-pan-right'];
            const newSlides = await Promise.all(files.map((file, idx) => readFileAsDataUrl(file).then(dataUrl => ({
                id: `slide-custom-${Date.now()}-${idx}`,
                type: 'editorial',
                bgImage: dataUrl,
                animation: animations[idx % animations.length],
                duration: 7000,
                editorial: {
                    position: 'bottom-left',
                    title: 'MOMENTS TOGETHER',
                    subtitle: `${studio.config.groom} & ${studio.config.bride}`,
                    tag: studio.config.date
                }
            }))));

            studio.slides.splice(insertPos, 0, ...newSlides);
            studio.selectedIndex = insertPos;
            renderFilmstrip();
            populateSlideInspector();
            saveDraft();
            await rebuildTimelineAndPreload();
            jumpToSlide(insertPos);
        });

        // Add Duo Slide
        document.getElementById('btnAddDuoSlide').addEventListener('click', async () => {
            const insertPos = Math.max(1, studio.slides.length - 1);
            studio.slides.splice(insertPos, 0, {
                id: `slide-duo-${Date.now()}`,
                type: 'duo',
                leftImage: './assets/slides/cr.jpg',
                rightImage: './assets/slides/cd.jpg',
                bgImage: './assets/slides/minh_hien.jpg',
                animation: 'ken-burns-pan-right',
                duration: 7500,
                centerText: {
                    tag: 'MEMORIES',
                    script: 'Together',
                    date: studio.config.date || '06 • 06 • 2026'
                }
            });
            studio.selectedIndex = insertPos;
            renderFilmstrip();
            populateSlideInspector();
            saveDraft();
            await rebuildTimelineAndPreload();
            jumpToSlide(insertPos);
        });

        // Reorder / Duplicate / Delete Selected Slide
        document.getElementById('btnMoveSlideLeft').addEventListener('click', async () => {
            const i = studio.selectedIndex;
            if (i <= 0) return;
            [studio.slides[i - 1], studio.slides[i]] = [studio.slides[i], studio.slides[i - 1]];
            studio.selectedIndex = i - 1;
            renderFilmstrip();
            populateSlideInspector();
            saveDraft();
            await rebuildTimelineAndPreload();
            jumpToSlide(studio.selectedIndex);
        });

        document.getElementById('btnMoveSlideRight').addEventListener('click', async () => {
            const i = studio.selectedIndex;
            if (i >= studio.slides.length - 1) return;
            [studio.slides[i + 1], studio.slides[i]] = [studio.slides[i], studio.slides[i + 1]];
            studio.selectedIndex = i + 1;
            renderFilmstrip();
            populateSlideInspector();
            saveDraft();
            await rebuildTimelineAndPreload();
            jumpToSlide(studio.selectedIndex);
        });

        document.getElementById('btnDuplicateSlide').addEventListener('click', async () => {
            const current = studio.slides[studio.selectedIndex];
            if (!current) return;
            const clone = JSON.parse(JSON.stringify(current));
            clone.id = `slide-copy-${Date.now()}`;
            studio.slides.splice(studio.selectedIndex + 1, 0, clone);
            studio.selectedIndex = studio.selectedIndex + 1;
            renderFilmstrip();
            populateSlideInspector();
            saveDraft();
            await rebuildTimelineAndPreload();
            jumpToSlide(studio.selectedIndex);
        });

        document.getElementById('btnDeleteSlide').addEventListener('click', async () => {
            if (studio.slides.length <= 1) {
                alert('Cần giữ lại ít nhất 1 slide để trình chiếu và xuất video.');
                return;
            }
            studio.slides.splice(studio.selectedIndex, 1);
            studio.selectedIndex = Math.max(0, Math.min(studio.selectedIndex, studio.slides.length - 1));
            renderFilmstrip();
            populateSlideInspector();
            saveDraft();
            await rebuildTimelineAndPreload();
            jumpToSlide(studio.selectedIndex);
        });

        // Slide Inspector Inputs
        document.getElementById('slideTypeSelect').addEventListener('change', async (e) => {
            const slide = studio.slides[studio.selectedIndex];
            if (!slide) return;
            slide.type = e.target.value;
            if (slide.type === 'duo' && (!slide.leftImage || !slide.rightImage)) {
                slide.leftImage = slide.leftImage || slide.bgImage || './assets/slides/cr.jpg';
                slide.rightImage = slide.rightImage || './assets/slides/cd.jpg';
                slide.centerText = slide.centerText || { tag: 'MEMORIES', script: 'Together', date: studio.config.date };
            }
            populateSlideInspector();
            renderFilmstrip();
            await rebuildTimelineAndPreload();
            jumpToSlide(studio.selectedIndex);
            saveDraft();
        });

        document.getElementById('slideDurationInput').addEventListener('input', (e) => {
            const sec = Number(e.target.value);
            document.getElementById('slideDurationVal').textContent = `${sec}s`;
            const slide = studio.slides[studio.selectedIndex];
            if (!slide) return;
            slide.duration = Math.round(sec * 1000);
            studio.timeline = window.VideoCanvasRenderer.buildTimeline(studio.slides, studio.config, studio.config.transitionSec);
            updateHeaderStats();
            renderFilmstrip();
            renderCurrentFrame();
            saveDraft();
        });

        document.getElementById('slideAnimationSelect').addEventListener('change', (e) => {
            const slide = studio.slides[studio.selectedIndex];
            if (!slide) return;
            slide.animation = e.target.value;
            renderCurrentFrame();
            saveDraft();
        });

        // Image Replace Buttons
        document.querySelectorAll('[data-upload-target]').forEach(btn => {
            btn.addEventListener('click', () => {
                studio.uploadTargetField = btn.dataset.uploadTarget;
                el.singleReplaceInput.value = '';
                el.singleReplaceInput.click();
            });
        });

        el.singleReplaceInput.addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const slide = studio.slides[studio.selectedIndex];
            if (!slide) return;
            const dataUrl = await readFileAsDataUrl(file);
            slide[studio.uploadTargetField] = dataUrl;
            populateSlideInspector();
            renderFilmstrip();
            await rebuildTimelineAndPreload();
            saveDraft();
        });

        document.getElementById('slideBuiltInGallerySelect').addEventListener('change', async (e) => {
            const val = e.target.value;
            if (!val) return;
            const slide = studio.slides[studio.selectedIndex];
            if (!slide) return;
            slide.bgImage = val;
            populateSlideInspector();
            renderFilmstrip();
            await rebuildTimelineAndPreload();
            saveDraft();
        });

        // Text Inputs inside Selected Slide
        const bindTextEdit = (domId, updater) => {
            const input = document.getElementById(domId);
            if (!input) return;
            input.addEventListener('input', (e) => {
                const slide = studio.slides[studio.selectedIndex];
                if (!slide) return;
                updater(slide, e.target.value);
                renderCurrentFrame();
                saveDraft();
            });
        };

        bindTextEdit('slideTitleInput', (s, v) => {
            s.editorial = s.editorial || { position: 'bottom-left' };
            if (!s.editorial.position || s.editorial.position === 'bottom-center') s.editorial.position = 'bottom-left';
            s.editorial.title = v;
        });
        bindTextEdit('slideSubtitleInput', (s, v) => {
            s.editorial = s.editorial || { position: 'bottom-left' };
            s.editorial.subtitle = v;
        });
        bindTextEdit('slideQuoteInput', (s, v) => {
            s.editorial = s.editorial || {};
            s.editorial.quote = v;
            if (v.trim()) s.editorial.position = 'bottom-center';
            else if (s.editorial.title) s.editorial.position = 'bottom-left';
        });
        bindTextEdit('slideScriptInput', (s, v) => {
            s.topRightAccent = s.topRightAccent || {};
            s.topRightAccent.script = v;
        });
        bindTextEdit('slideScriptSubInput', (s, v) => {
            s.topRightAccent = s.topRightAccent || {};
            s.topRightAccent.sub = v;
        });
        bindTextEdit('slideWatermarkInput', (s, v) => {
            s.watermark = v;
        });
        bindTextEdit('duoTagInput', (s, v) => {
            s.centerText = s.centerText || {};
            s.centerText.tag = v;
        });
        bindTextEdit('duoScriptInput', (s, v) => {
            s.centerText = s.centerText || {};
            s.centerText.script = v;
        });
        bindTextEdit('duoDateInput', (s, v) => {
            s.centerText = s.centerText || {};
            s.centerText.date = v;
        });
        bindTextEdit('outroPretitleInput', (s, v) => { s.outroPretitle = v; });
        bindTextEdit('outroScriptInput', (s, v) => { s.outroScript = v; });
        bindTextEdit('outroMessageInput', (s, v) => { s.outroMessage = v; });

        // Global Couple Config Inputs
        const bindConfigEdit = (domId, key, transform = v => v) => {
            const node = document.getElementById(domId);
            if (!node) return;
            const evt = node.type === 'checkbox' || node.tagName === 'SELECT' ? 'change' : 'input';
            node.addEventListener(evt, (e) => {
                studio.config[key] = transform(node.type === 'checkbox' ? e.target.checked : e.target.value);
                if (key === 'transitionSec') {
                    document.getElementById('cfgTransitionVal').textContent = `${studio.config.transitionSec}s`;
                    studio.timeline = window.VideoCanvasRenderer.buildTimeline(studio.slides, studio.config, studio.config.transitionSec);
                }
                if (key === 'showBokeh') {
                    rebuildTimelineAndPreload(true);
                }
                updateHeaderStats();
                renderCurrentFrame();
                saveDraft();
            });
        };

        bindConfigEdit('cfgGroomInput', 'groom');
        bindConfigEdit('cfgBrideInput', 'bride');
        bindConfigEdit('cfgDateInput', 'date');
        bindConfigEdit('cfgTitleInput', 'title');
        bindConfigEdit('cfgGuestInput', 'guestName');
        bindConfigEdit('cfgLayoutModeSelect', 'layoutMode');
        bindConfigEdit('cfgTransitionInput', 'transitionSec', Number);
        bindConfigEdit('cfgShowBokehCheckbox', 'showBokeh', Boolean);

        // Audio Settings
        document.getElementById('btnUploadAudio').addEventListener('click', () => {
            el.audioUploadInput.value = '';
            el.audioUploadInput.click();
        });

        el.audioUploadInput.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (studio.customAudioPreviewUrl) URL.revokeObjectURL(studio.customAudioPreviewUrl);
            studio.customAudioBlob = file;
            studio.customAudioPreviewUrl = URL.createObjectURL(file);
            studio.config.audioSource = file;
            studio.config.audioName = file.name;
            document.getElementById('audioTrackName').textContent = file.name;
            document.getElementById('audioTrackMeta').textContent = `${ExportCfg.formatBytes(file.size)} • Nhạc tải lên từ máy`;
            syncAudioPlayerSource();
        });

        document.getElementById('btnUseDefaultAudio').addEventListener('click', () => {
            if (studio.customAudioPreviewUrl) {
                URL.revokeObjectURL(studio.customAudioPreviewUrl);
                studio.customAudioPreviewUrl = null;
            }
            studio.customAudioBlob = null;
            studio.config.audioSource = './assets/audio/music.mp3';
            studio.config.audioName = 'music.mp3 (Nhạc Cưới Mặc Định)';
            document.getElementById('audioTrackName').textContent = studio.config.audioName;
            document.getElementById('audioTrackMeta').textContent = 'MP3 • Tự động cắt & lặp khớp thời lượng video';
            syncAudioPlayerSource();
            saveDraft();
        });

        document.getElementById('cfgAudioVolume').addEventListener('input', (e) => {
            const pct = Number(e.target.value);
            studio.config.musicVolume = pct / 100;
            document.getElementById('cfgAudioVolumeVal').textContent = `${pct}%`;
            if (el.audioPlayer && !studio.isMuted) {
                el.audioPlayer.volume = studio.config.musicVolume;
            }
            saveDraft();
        });

        document.getElementById('cfgAudioFadeIn').addEventListener('input', (e) => {
            studio.config.fadeInSec = Number(e.target.value);
            document.getElementById('cfgAudioFadeInVal').textContent = `${studio.config.fadeInSec}s`;
            saveDraft();
        });

        document.getElementById('cfgAudioFadeOut').addEventListener('input', (e) => {
            studio.config.fadeOutSec = Number(e.target.value);
            document.getElementById('cfgAudioFadeOutVal').textContent = `${studio.config.fadeOutSec}s`;
            saveDraft();
        });

        document.getElementById('cfgAudioLoop').addEventListener('change', (e) => {
            studio.config.loopAudio = e.target.checked;
            if (el.audioPlayer) el.audioPlayer.loop = studio.config.loopAudio;
            saveDraft();
        });

        // Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
            if (document.getElementById('exportVideoModal').classList.contains('active')) {
                if (e.key === 'Escape' && !exportEngine.isExporting) closeExportModal();
                return;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                togglePlayback();
            } else if (e.key === 'ArrowLeft') {
                jumpToSlide((studio.selectedIndex - 1 + studio.slides.length) % studio.slides.length);
            } else if (e.key === 'ArrowRight') {
                jumpToSlide((studio.selectedIndex + 1) % studio.slides.length);
            } else if (e.key === 'f' || e.key === 'F') {
                document.getElementById('btnFullscreenStage').click();
            }
        });

        // Export Modal Wiring
        bindExportModalEvents();
    }

    function readFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
            reader.readAsDataURL(file);
        });
    }

    /* ======================================================================
       5. VIDEO EXPORT MODAL & ENGINE WORKFLOW
       ====================================================================== */
    function bindExportModalEvents() {
        const modal = document.getElementById('exportVideoModal');
        const stepConfig = document.getElementById('exportStepConfig');
        const stepProgress = document.getElementById('exportStepProgress');
        const stepComplete = document.getElementById('exportStepComplete');

        const fileNameInput = document.getElementById('exportFileNameInput');
        const fpsSelect = document.getElementById('exportFpsSelect');
        const qualitySelect = document.getElementById('exportQualitySelect');
        const includeAudioSelect = document.getElementById('exportIncludeAudioSelect');
        const capBanner = document.getElementById('exportCapabilityBanner');
        const btnStart = document.getElementById('btnStartVideoExport');
        const resultVideo = document.getElementById('exportResultVideo');
        const miniCanvas = document.getElementById('exportMiniPreviewCanvas');
        const miniCtx = miniCanvas.getContext('2d');

        let latestCapabilities = null;

        const showStep = (stepName) => {
            [stepConfig, stepProgress, stepComplete].forEach(s => s.classList.remove('active'));
            if (stepName === 'config') stepConfig.classList.add('active');
            else if (stepName === 'progress') stepProgress.classList.add('active');
            else if (stepName === 'complete') stepComplete.classList.add('active');
        };

        const getSelectedResolution = () => {
            return document.querySelector('input[name="exportResolution"]:checked')?.value || '1080p';
        };

        const refreshExportConfigSummary = async () => {
            const resKey = getSelectedResolution();
            const fps = Number(fpsSelect.value) || 30;
            const qualityKey = qualitySelect.value || 'high';
            const includeAudio = includeAudioSelect.value === 'yes';

            const duration = studio.timeline ? studio.timeline.totalDuration : 56;
            const totalFrames = Math.ceil(duration * fps);
            const bitrate = ExportCfg.computeBitrate(resKey, fps, qualityKey);

            document.getElementById('exportSummaryDuration').textContent = ExportCfg.formatDuration(duration);
            document.getElementById('exportSummaryFrames').textContent = `${totalFrames.toLocaleString('vi-VN')} frames`;
            document.getElementById('exportSummaryBitrate').textContent = `${(bitrate / 1_000_000).toFixed(1)} Mbps`;
            document.getElementById('exportSummaryAudio').textContent = includeAudio ? (studio.config.audioName || 'music.mp3') : 'Không có nhạc';

            capBanner.className = 'capability-banner';
            capBanner.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Đang kiểm tra khả năng mã hóa phần cứng...</span>';
            btnStart.disabled = false;

            const caps = await exportEngine.checkCapabilities({
                resolutionKey: resKey,
                fps,
                qualityKey,
                includeAudio
            });
            latestCapabilities = caps;

            if (caps.canUseWebCodecsMP4) {
                capBanner.className = 'capability-banner ok';
                capBanner.innerHTML = `<i class="fa-solid fa-circle-check"></i><span>Sẵn sàng xuất file <strong>MP4 chuẩn (H.264${includeAudio ? ' + AAC' : ''})</strong> qua WebCodecs GPU ở ${caps.requested.width}×${caps.requested.height} @ ${fps} FPS.</span>`;
            } else if (caps.webCodecsPresent && !caps.videoSupported && caps.suggestedFallback) {
                capBanner.className = 'capability-banner error';
                capBanner.innerHTML = `
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <span>Thiết bị không hỗ trợ mã hóa H.264 ở ${caps.requested.width}×${caps.requested.height} @ ${fps} FPS. Đề xuất chuyển sang <strong>${caps.suggestedFallback.label} @ ${caps.suggestedFallback.fps} FPS</strong>.</span>
                    <button type="button" id="btnApplySuggestedPreset" class="btn-chip-primary" style="margin-left:auto; white-space:nowrap;">Áp dụng đề xuất</button>
                `;
                btnStart.disabled = true;
                document.getElementById('btnApplySuggestedPreset')?.addEventListener('click', () => {
                    const targetRadio = document.querySelector(`input[name="exportResolution"][value="${caps.suggestedFallback.resolutionKey}"]`);
                    if (targetRadio) targetRadio.checked = true;
                    fpsSelect.value = String(caps.suggestedFallback.fps);
                    refreshExportConfigSummary();
                });
            } else if (caps.mediaRecorderSupported) {
                const isRealMp4 = (caps.mediaRecorderMime || '').includes('mp4');
                capBanner.className = 'capability-banner warn';
                capBanner.innerHTML = `<i class="fa-solid fa-circle-info"></i><span>Trình duyệt chưa hỗ trợ đầy đủ WebCodecs (H.264/AAC). Hệ thống sẽ dùng chế độ dự phòng <strong>MediaRecorder</strong> (định dạng thực tế: <strong>${isRealMp4 ? 'MP4' : 'WebM'}</strong>).</span>`;
            } else {
                capBanner.className = 'capability-banner error';
                capBanner.innerHTML = `<i class="fa-solid fa-circle-xmark"></i><span>Trình duyệt không hỗ trợ WebCodecs lẫn MediaRecorder. Vui lòng dùng Chrome hoặc Edge mới nhất.</span>`;
                btnStart.disabled = true;
            }
        };

        window.openExportModal = () => {
            pausePlayback();
            const defaultBase = ExportCfg.buildDefaultFileName(studio.config.bride, studio.config.groom, '', 'mp4').replace(/\.mp4$/, '');
            if (!fileNameInput.value.trim()) {
                fileNameInput.value = defaultBase;
            }
            document.getElementById('exportModalHeading').textContent = 'Xuất Video MP4 Chuyên Nghiệp';
            showStep('config');
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            refreshExportConfigSummary();
        };

        window.closeExportModal = () => {
            if (exportEngine.isExporting) return;
            resultVideo.pause();
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
        };

        document.getElementById('btnOpenExportModal').addEventListener('click', window.openExportModal);
        document.getElementById('btnCloseExportModal').addEventListener('click', window.closeExportModal);
        document.getElementById('btnCancelConfigModal').addEventListener('click', window.closeExportModal);

        document.querySelectorAll('input[name="exportResolution"]').forEach(r => r.addEventListener('change', refreshExportConfigSummary));
        fpsSelect.addEventListener('change', refreshExportConfigSummary);
        qualitySelect.addEventListener('change', refreshExportConfigSummary);
        includeAudioSelect.addEventListener('change', refreshExportConfigSummary);

        btnStart.addEventListener('click', async () => {
            if (latestCapabilities && latestCapabilities.webCodecsPresent && !latestCapabilities.videoSupported) {
                return;
            }
            const resKey = getSelectedResolution();
            const fps = Number(fpsSelect.value) || 30;
            const qualityKey = qualitySelect.value || 'high';
            const includeAudio = includeAudioSelect.value === 'yes';
            const customFileName = fileNameInput.value.trim();

            showStep('progress');
            document.getElementById('exportModalHeading').textContent = `Đang Xuất Video (${resKey.toUpperCase()} • ${fps} FPS)`;
            document.getElementById('exportProgressBarFill').style.width = '0%';
            document.getElementById('exportProgressPercentText').textContent = '0%';
            document.getElementById('exportProgressStatusText').textContent = 'Đang chuẩn bị...';
            document.getElementById('metricFramesCount').textContent = '0 / 0 frames';
            document.getElementById('metricElapsedTime').textContent = '00:00';
            document.getElementById('metricEtaTime').textContent = 'Đang tính...';
            document.getElementById('metricRenderFps').textContent = '-- FPS';

            await exportEngine.exportVideo({
                slidesData: studio.slides,
                config: studio.config,
                options: {
                    resolution: resKey,
                    fps,
                    quality: qualityKey,
                    includeAudio,
                    audioSource: studio.customAudioBlob || studio.config.audioSource,
                    audioVolume: studio.config.musicVolume,
                    fadeInSec: studio.config.fadeInSec,
                    fadeOutSec: studio.config.fadeOutSec,
                    loopAudio: studio.config.loopAudio,
                    transitionSec: studio.config.transitionSec,
                    guestName: studio.config.guestName,
                    customFileName
                },
                onProgress: (info) => {
                    document.getElementById('exportProgressPercentText').textContent = `${info.percent || 0}%`;
                    document.getElementById('exportProgressBarFill').style.width = `${info.percent || 0}%`;
                    if (info.text) document.getElementById('exportProgressStatusText').textContent = info.text;

                    if (info.totalFrames) {
                        const f = info.frame || 0;
                        document.getElementById('metricFramesCount').textContent = `${f.toLocaleString('vi-VN')} / ${info.totalFrames.toLocaleString('vi-VN')}`;
                    }
                    if (typeof info.elapsedSec === 'number') {
                        document.getElementById('metricElapsedTime').textContent = ExportCfg.formatDuration(info.elapsedSec);
                    }
                    if (typeof info.etaSec === 'number') {
                        document.getElementById('metricEtaTime').textContent = ExportCfg.formatDuration(info.etaSec);
                    }
                    if (info.fps) {
                        document.getElementById('metricRenderFps').textContent = `~${info.fps} FPS`;
                    }
                    if (info.previewCanvas) {
                        miniCtx.drawImage(info.previewCanvas, 0, 0, miniCanvas.width, miniCanvas.height);
                    }
                },
                onComplete: (result) => {
                    if (studio.lastExportedUrl) {
                        URL.revokeObjectURL(studio.lastExportedUrl);
                    }
                    studio.lastExportedUrl = result.url;

                    document.getElementById('exportModalHeading').textContent = 'Xuất Video Thành Công!';
                    resultVideo.src = result.url;
                    resultVideo.load();

                    document.getElementById('resultFileName').textContent = result.fileName;
                    document.getElementById('resultResolution').textContent = `${result.width} × ${result.height} (${result.fps} FPS)`;
                    document.getElementById('resultDuration').textContent = ExportCfg.formatDuration(result.duration);
                    document.getElementById('resultFileSize').textContent = ExportCfg.formatBytes(result.fileSizeBytes);
                    document.getElementById('resultEngineInfo').textContent =
                        `Động cơ xử lý: ${result.engineUsed} • MIME: ${result.mimeType} • ${result.totalFrames.toLocaleString('vi-VN')} frames`;

                    const dlBtn = document.getElementById('btnDownloadExportedFile');
                    dlBtn.href = result.url;
                    dlBtn.download = result.fileName;
                    document.getElementById('downloadBtnLabel').textContent = `Tải ${result.extension.toUpperCase()} Về Máy`;

                    const warnBox = document.getElementById('exportResultWarning');
                    if (result.warning) {
                        warnBox.textContent = result.warning;
                        warnBox.classList.remove('hidden');
                    } else {
                        warnBox.classList.add('hidden');
                    }

                    showStep('complete');
                },
                onError: (err) => {
                    showStep('config');
                    document.getElementById('exportModalHeading').textContent = 'Xuất Video MP4 Chuyên Nghiệp';
                    const msg = err?.message || 'Quá trình xuất video đã dừng.';
                    const isCancelled = msg.toLowerCase().includes('hủy');
                    capBanner.className = isCancelled ? 'capability-banner warn' : 'capability-banner error';
                    capBanner.innerHTML = `<i class="fa-solid ${isCancelled ? 'fa-circle-info' : 'fa-triangle-exclamation'}"></i><span>${msg}</span>`;
                }
            });
        });

        document.getElementById('btnAbortVideoExport').addEventListener('click', () => {
            exportEngine.cancel();
            document.getElementById('exportProgressStatusText').textContent = 'Đang hủy tiến trình...';
        });

        document.getElementById('btnToggleResultPlay').addEventListener('click', () => {
            if (resultVideo.paused) resultVideo.play().catch(() => { });
            else resultVideo.pause();
        });

        document.getElementById('btnReExportDifferent').addEventListener('click', () => {
            resultVideo.pause();
            document.getElementById('exportModalHeading').textContent = 'Xuất Video MP4 Chuyên Nghiệp';
            showStep('config');
            refreshExportConfigSummary();
        });
    }

    init();
});
