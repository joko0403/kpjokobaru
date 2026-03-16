/**
 * ============================================================
 *  QURAN VIDEO RECORDER - Shorts & Normal Mode
 *  Modul untuk merekam video ayat Al-Qur'an
 *  dengan sinkronisasi audio dan highlight kata.
 * ============================================================
 *
 *  Fitur:
 *  - Mode Shorts (9:16 portrait, YouTube-style)
 *  - Word-by-word highlighting di canvas
 *  - Background gambar/video custom
 *  - Recording menggunakan MediaRecorder API
 *  - Download & Share (WA/Telegram)
 *  - Auto-play dari URL parameters
 *
 *  Dependencies:
 *  - Bootstrap 5 (Modal)
 *  - quran-audio-player.js (fungsi highlight & timing)
 *  - Browser MediaRecorder + Canvas API
 * ============================================================
 */

document.addEventListener('DOMContentLoaded', function () {
    // =====================================================
    //  ELEMENT REFERENCES
    // =====================================================
    const showVideoButton = document.getElementById('showVideoButton');
    if (!showVideoButton) return;

    const ayatVideoModalElement = document.getElementById('ayatVideoModal');
    if (!ayatVideoModalElement) return;

    const ayatVideoModal = new bootstrap.Modal(ayatVideoModalElement);
    const ayatVideoModalBody = document.getElementById('ayatVideoModalBody');

    // =====================================================
    //  DATA DARI BLADE (diset via data-attributes di HTML)
    // =====================================================
    const dataContainer = document.getElementById('video-data-config');
    if (!dataContainer) return;

    const allAyatOnPage = JSON.parse(dataContainer.dataset.ayat || '[]');
    const style = dataContainer.dataset.style;
    const lastVerse = parseInt(dataContainer.dataset.lastVerse);
    const chapterName = dataContainer.dataset.chapterName;
    const chapterId = parseInt(dataContainer.dataset.chapterId);
    const reciterId = parseInt(dataContainer.dataset.reciterId);
    const publicOrigin = dataContainer.dataset.publicOrigin;

    const originForShare = (!publicOrigin || /^(https?:\/\/)?(\localhost|127\.|::1)/.test(publicOrigin))
        ? window.location.origin
        : publicOrigin;

    // =====================================================
    //  BACKGROUND IMAGE/VIDEO STATE
    // =====================================================
    let userBgImage = null;
    let userBgVideo = null;
    let bgType = null; // 'image' | 'video'


    // =====================================================
    //  BACKGROUND MANAGEMENT
    // =====================================================

    /**
     * Update background modal dengan gambar/video yang diupload.
     */
    function updateModalBackground() {
        const modalContent = document.querySelector('.shorts-mode-modal .modal-content');
        if (!modalContent) return;

        // Hapus video background yang sudah ada
        const existingBgVideo = modalContent.querySelector('.bg-video-element');
        if (existingBgVideo) existingBgVideo.remove();

        if (bgType === 'video' && userBgVideo) {
            modalContent.style.backgroundImage = '';
            modalContent.style.boxShadow = '';

            // Buat elemen <video> sebagai background
            const bgVideoEl = document.createElement('video');
            bgVideoEl.className = 'bg-video-element';
            bgVideoEl.src = userBgVideo.src;
            bgVideoEl.muted = true;
            bgVideoEl.loop = true;
            bgVideoEl.autoplay = true;
            bgVideoEl.playsInline = true;
            bgVideoEl.style.cssText = `
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                object-fit: cover; z-index: 0; pointer-events: none;
            `;
            modalContent.style.position = 'relative';
            modalContent.prepend(bgVideoEl);
            bgVideoEl.play().catch(() => {});

            // Overlay gelap
            let overlay = modalContent.querySelector('.bg-video-overlay');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.className = 'bg-video-overlay';
                overlay.style.cssText = `
                    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(0,0,0,0.4); z-index: 1; pointer-events: none;
                `;
                modalContent.insertBefore(overlay, modalContent.children[1]);
            }

            // Pastikan konten di atas overlay
            const modalHeader = modalContent.querySelector('.modal-header');
            const modalBody = modalContent.querySelector('.modal-body');
            if (modalHeader) modalHeader.style.zIndex = '5';
            if (modalBody) modalBody.style.zIndex = '5';

        } else if (bgType === 'image' && userBgImage) {
            modalContent.style.backgroundImage = `url(${userBgImage.src})`;
            modalContent.style.backgroundSize = 'cover';
            modalContent.style.backgroundPosition = 'center';
            modalContent.style.boxShadow = 'inset 0 0 0 2000px rgba(0, 0, 0, 0.4)';
        }
    }

    /** Pause background video */
    function stopBgVideo() {
        if (userBgVideo) userBgVideo.pause();
        const bgVideoEl = document.querySelector('.bg-video-element');
        if (bgVideoEl) bgVideoEl.pause();
    }

    /** Restart & play background video */
    function startBgVideo() {
        if (bgType === 'video' && userBgVideo) {
            userBgVideo.currentTime = 0;
            userBgVideo.play().catch(() => {});
        }
        const bgVideoEl = document.querySelector('.bg-video-element');
        if (bgVideoEl) {
            bgVideoEl.currentTime = 0;
            bgVideoEl.play().catch(() => {});
        }
    }


    // =====================================================
    //  BACKGROUND UPLOAD HANDLER
    // =====================================================
    const bgInput = document.getElementById('bgImageInput');
    if (bgInput) {
        bgInput.onchange = function (e) {
            const file = e.target.files[0];
            if (!file) return;

            const btn = document.querySelector('button[onclick*="bgImageInput"]');
            if (btn) {
                btn.innerHTML = '<i class="ri-loader-4-line"></i> Loading...';
                btn.classList.replace('btn-outline-secondary', 'btn-warning');
            }

            const isVideo = file.type.startsWith('video/');

            if (isVideo) {
                const videoUrl = URL.createObjectURL(file);
                const video = document.createElement('video');
                video.src = videoUrl;
                video.muted = true;
                video.loop = true;
                video.playsInline = true;
                video.preload = 'auto';
                video.crossOrigin = 'anonymous';

                video.onloadeddata = function () {
                    userBgVideo = video;
                    userBgImage = null;
                    bgType = 'video';
                    updateModalBackground();
                    if (btn) {
                        btn.innerHTML = '<i class="ri-checkbox-circle-line"></i> Video Terpasang';
                        btn.classList.replace('btn-warning', 'btn-success');
                    }
                    alert("Video latar berhasil terpasang!");
                };

                video.onerror = function () {
                    if (btn) {
                        btn.innerHTML = '<i class="ri-image-add-line"></i> Background';
                        btn.classList.replace('btn-warning', 'btn-outline-secondary');
                    }
                    alert("Gagal memuat video. Coba format lain (MP4/WebM).");
                };

                video.load();
            } else {
                const reader = new FileReader();
                reader.onload = function (event) {
                    const img = new Image();
                    img.onload = function () {
                        userBgImage = img;
                        userBgVideo = null;
                        bgType = 'image';
                        updateModalBackground();
                        if (btn) {
                            btn.innerHTML = '<i class="ri-checkbox-circle-line"></i> Terpasang';
                            btn.classList.replace('btn-warning', 'btn-success');
                        }
                        alert("Gambar latar berhasil terpasang untuk video!");
                    };
                    img.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        };
    }


    // =====================================================
    //  HIGHLIGHT COMPUTATION (Pure Function)
    // =====================================================

    /**
     * Menghitung index kata yang harus di-highlight.
     * Pure function tanpa side effects.
     *
     * @param {number} currentTimeMs - Posisi audio saat ini (ms)
     * @param {Array}  segments      - Segment timing
     * @param {number} wordCount     - Jumlah kata
     * @returns {number} Index kata yang harus di-highlight (-1 jika tidak ada)
     */
    function computeHighlightIndex(currentTimeMs, segments, wordCount) {
        if (!segments || segments.length === 0 || wordCount === 0) return -1;

        const maxIndex = wordCount - 1;
        const segCount = segments.length;
        let newIndex = -1;

        for (let i = 0; i < segCount; i++) {
            const startMs = segments[i][1];
            const endMs = segments[i][2];

            if (currentTimeMs >= startMs && currentTimeMs < endMs) {
                newIndex = Math.min(Math.round(i * maxIndex / Math.max(segCount - 1, 1)), maxIndex);
                break;
            } else if (currentTimeMs >= startMs) {
                newIndex = Math.min(Math.round(i * maxIndex / Math.max(segCount - 1, 1)), maxIndex);
            }
        }

        if (newIndex > maxIndex) newIndex = maxIndex;
        return newIndex;
    }


    // =====================================================
    //  SHOW VIDEO BUTTON HANDLER
    // =====================================================
    showVideoButton.addEventListener('click', async function () {
        const startVerseInput = document.getElementById('start_verse');
        const endVerseInput = document.getElementById('end_verse');
        const isShortsMode = true; // Mode Shorts aktif secara default

        let startVerse = parseInt(startVerseInput.value);
        let endVerse = parseInt(endVerseInput.value);

        // Default: semua ayat
        if (!startVerseInput.value && !endVerseInput.value) {
            startVerse = 1;
            endVerse = lastVerse;
        } else if (isNaN(startVerse) || isNaN(endVerse) || startVerse < 1 || startVerse > endVerse) {
            alert('Masukkan rentang ayat yang valid.');
            return;
        }

        // Filter ayat dalam rentang
        const ayatInRange = allAyatOnPage.filter(
            ayah => ayah.number >= startVerse && ayah.number <= endVerse
        );

        if (ayatInRange.length === 0) {
            ayatVideoModalBody.innerHTML = '<p class="text-center">Ayat dalam rentang yang dipilih tidak ditemukan di halaman ini.</p>';
            ayatVideoModal.show();
            return;
        }

        // Setup modal styling (Shorts mode)
        ayatVideoModalElement.classList.add('shorts-mode-modal');
        ayatVideoModalElement.classList.remove('ayat-video-modal');
        ayatVideoModalElement.querySelector('.modal-dialog').classList.remove('modal-fullscreen');

        ayatVideoModalBody.innerHTML = `
            <div id="video-content-container" class="shorts-ayat-container"></div>
            <div class="shorts-progress-bar" id="shorts-progress-bar" style="width: 0%;"></div>
        `;

        if (userBgImage || userBgVideo) {
            setTimeout(updateModalBackground, 50);
        }

        const videoContainer = document.getElementById('video-content-container');
        const progressBar = document.getElementById('shorts-progress-bar');

        // Audio player untuk video mode
        const audioPlayer = new Audio();
        audioPlayer.crossOrigin = "anonymous";
        document.body.appendChild(audioPlayer);

        let currentAudioIndex = 0;
        let shortsHighlightIndex = -1;

        // =====================================================
        //  AUDIO SOURCE COLLECTION
        // =====================================================
        const audioSrcs = [];
        for (const ayah of ayatInRange) {
            const sourceElement = document.getElementById(`audio${ayah.number}`);
            let audioUrl = null;

            if (sourceElement && sourceElement.src) {
                audioUrl = sourceElement.src;
            } else if (ayah.url) {
                audioUrl = ayah.url.startsWith('http') ? ayah.url : `${window.location.origin}/${ayah.url}`;
            } else {
                try {
                    const resp = await fetch(`/kpjoko2/public/getAudioVerse/${reciterId}/${chapterId}/${ayah.number}`);
                    if (resp.ok) {
                        const data = await resp.json();
                        if (data.url) {
                            audioUrl = data.url.startsWith('http') ? data.url : `${window.location.origin}/${data.url}`;
                        }
                    }
                } catch (e) {
                    console.log(`Could not fetch audio for ayah ${ayah.number}:`, e);
                }
            }

            if (audioUrl) {
                audioSrcs.push({
                    number: ayah.number,
                    url: audioUrl,
                    style_text: ayah[style],
                    numberArab: ayah.numberArab || ayah.number.toString(),
                    translation_text: ayah.translation_text,
                    transliteration: ayah.transliteration,
                    chapter_name: chapterName,
                });
            }
        }

        // Validasi audio
        const rangeRequestedCount = (endVerse - startVerse) + 1;
        if (audioSrcs.length < rangeRequestedCount && audioSrcs.length > 0) {
            const foundVerses = audioSrcs.map(a => a.number).join(', ');
            if (!confirm(`Hanya ${audioSrcs.length} dari ${rangeRequestedCount} ayat yang ditemukan (${foundVerses}). Lanjutkan?`)) {
                return;
            }
        }

        if (audioSrcs.length === 0) {
            alert('Tidak ada audio yang ditemukan untuk rentang ayat tersebut.');
            return;
        }

        // =====================================================
        //  SHARE DATA
        // =====================================================
        const firstAyah = audioSrcs[0];
        const lastAyah = audioSrcs[audioSrcs.length - 1];
        const rangeText = audioSrcs.length > 1
            ? `${firstAyah.number}-${lastAyah.number}`
            : firstAyah.number;
        const shareUrl = originForShare + window.location.pathname +
            `?chapter=${chapterId}&play_start=${firstAyah.number}&play_end=${lastAyah.number}`;

        const shareMessageWA = `Tonton video lantunan Surah ${firstAyah.chapter_name} ayat ${rangeText} di e-Mufassir.\n\n${shareUrl}`;
        const shareMessageTG = `Tonton video lantunan Surah ${firstAyah.chapter_name} ayat ${rangeText} di e-Mufassir.`;

        // =====================================================
        //  WORD HIGHLIGHT STATE
        // =====================================================
        let currentWordSegments = [];
        let currentHighlightIndex = -1;

        // Pre-fetch chapter timings
        fetchChapterTimings(chapterId, reciterId).catch(() => {});

        /**
         * Update highlight kata di DOM berdasarkan posisi audio.
         */
        function updateWordHighlight(currentTime) {
            if (currentWordSegments.length === 0) return;

            const currentTimeMs = currentTime * 1000;
            const wordElements = document.querySelectorAll('.video-word');
            if (wordElements.length === 0) return;

            let newHighlightIndex = computeHighlightIndex(currentTimeMs, currentWordSegments, wordElements.length);

            if (audioPlayer.ended || (audioPlayer.duration && audioPlayer.currentTime > audioPlayer.duration - 0.15)) {
                newHighlightIndex = wordElements.length - 1;
            }

            if (newHighlightIndex !== currentHighlightIndex) {
                wordElements.forEach((word, idx) => {
                    const isHighlighted = idx === newHighlightIndex;
                    const wasHighlighted = idx < newHighlightIndex;

                    if (isHighlighted) {
                        word.classList.add('highlight');
                        word.classList.remove('was-highlighted');
                        word.style.color = '#FFD700';
                        word.style.textShadow = '0 0 20px rgba(255, 215, 0, 0.6), 0 0 10px rgba(255, 215, 0, 0.3)';
                        word.style.opacity = "1";
                    } else if (wasHighlighted || (newHighlightIndex === -1 && currentHighlightIndex >= 0)) {
                        word.classList.remove('highlight');
                        word.classList.add('was-highlighted');
                        word.style.color = '#ffffff';
                        word.style.textShadow = '0 0 5px rgba(255, 255, 255, 0.2)';
                        word.style.opacity = '';
                    } else {
                        word.classList.remove('highlight', 'was-highlighted');
                        word.style.color = '#ffffff';
                        word.style.textShadow = '';
                        word.style.opacity = '';
                    }
                });
                currentHighlightIndex = newHighlightIndex;
            }
        }

        // =====================================================
        //  DISPLAY AYAH IN VIDEO MODE
        // =====================================================

        /**
         * Menampilkan ayat di kontainer video dan load segments.
         */
        async function displayAyah(index) {
            const ayah = audioSrcs[index];
            const words = ayah.style_text.split(' ');
            const wordsHtml = words.map((word, idx) =>
                `<span class="video-word" data-word-index="${idx}">${word}</span>`
            ).join(' ');

            videoContainer.innerHTML = `
                <div class="shorts-ayat-text" id="shorts-ayat-display">${wordsHtml}</div>
                <div class="shorts-ayat-number">${ayah.numberArab}</div>
                <div class="shorts-surah-info">
                    <span>${ayah.chapter_name}</span> • <span>Ayat ${ayah.number}</span>
                </div>
            `;

            // Auto-resize font untuk ayat panjang
            const displayEl = document.getElementById('shorts-ayat-display');
            if (displayEl) {
                let fontSize = 2.2;
                const minFontSize = 1.1;
                const maxHeight = videoContainer.clientHeight * 0.7;
                while (displayEl.scrollHeight > maxHeight && fontSize > minFontSize) {
                    fontSize -= 0.1;
                    displayEl.style.fontSize = fontSize + 'rem';
                    displayEl.style.lineHeight = "2.0";
                }
            }

            // Reset state
            currentHighlightIndex = -1;
            currentWordSegments = [];

            // Load segments dari API
            try {
                const segments = await fetchWordSegments(chapterId, ayah.number, reciterId);
                if (segments && segments.length > 0) {
                    currentWordSegments = segments;
                    console.log(`Ayat ${ayah.number}: ${segments.length} segments loaded`);
                }
            } catch (e) {
                console.log('Segment fetch error for ayat', ayah.number, e);
            }

            // Click-to-seek pada kata
            document.querySelectorAll('.video-word').forEach((word, idx) => {
                word.style.cursor = 'pointer';
                word.onclick = () => {
                    if (currentWordSegments && currentWordSegments[idx]) {
                        audioPlayer.currentTime = currentWordSegments[idx][1] / 1000;
                        audioPlayer.play();
                    }
                };
            });

            // Fallback segments jika API gagal
            audioPlayer.addEventListener('loadedmetadata', () => {
                if (currentWordSegments.length === 0) {
                    const wordElements = document.querySelectorAll('.video-word');
                    currentWordSegments = generateFallbackSegments(wordElements, audioPlayer.duration);
                    console.log(`Ayat ${ayah.number}: Fallback segments generated`);
                }
            }, { once: true });

            // Pre-fetch segments ayat berikutnya
            if (index + 1 < audioSrcs.length) {
                const nextAyah = audioSrcs[index + 1];
                fetchWordSegments(chapterId, nextAyah.number, reciterId).catch(() => {});
            }
        }

        // =====================================================
        //  PROGRESS BAR
        // =====================================================
        function updateProgressBar() {
            if (progressBar && audioPlayer.duration && !isNaN(audioPlayer.duration)) {
                const currentProgress = audioPlayer.currentTime / audioPlayer.duration;
                const totalProgress = ((currentAudioIndex + currentProgress) / audioSrcs.length) * 100;
                progressBar.style.width = Math.min(100, Math.max(0, totalProgress)) + '%';
            }
        }

        // =====================================================
        //  FINISHED CARD
        // =====================================================

        /**
         * Menampilkan kartu selesai setelah pemutaran/rekaman berakhir.
         */
        function displayFinishedCard(file = null) {
            stopBgVideo();

            let actionButtons = '';

            if (file) {
                actionButtons = `
                    <div class="d-flex flex-column align-items-center gap-2">
                        <button id="downloadVideoButton" class="btn btn-primary px-4" title="Simpan Video">
                            <i class="ri-download-line"></i> Simpan Video
                        </button>
                        <div class="d-flex justify-content-center gap-2">
                            <button id="shareWAButton" class="btn btn-success text-white" style="background-color:#25D366;border:none;" title="Kirim ke WhatsApp">
                                <i class="ri-whatsapp-fill"></i> WA
                            </button>
                            <button id="shareTGButton" class="btn btn-info text-white" style="background-color:#0088cc;border:none;" title="Kirim ke Telegram">
                                <i class="ri-telegram-fill"></i> TG
                            </button>
                        </div>
                    </div>
                    <p class="text-light small mt-2 fst-italic">*Klik WA/TG untuk unduh & buka aplikasi</p>
                `;
            } else {
                actionButtons = `
                    <div class="btn-group">
                        <button type="button" class="btn btn-info dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="ri-share-line"></i> Bagikan Link
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li><a class="dropdown-item" href="https://wa.me/?text=${encodeURIComponent(shareMessageWA)}" target="_blank"><i class="ri-whatsapp-fill"></i> WhatsApp</a></li>
                            <li><a class="dropdown-item" href="https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareMessageTG)}" target="_blank" rel="noopener noreferrer"><i class="ri-telegram-fill"></i> Telegram</a></li>
                        </ul>
                    </div>
                `;
            }

            videoContainer.innerHTML = `
                <div class="shorts-finished-card">
                    <i class="ri-checkbox-circle-fill icon"></i>
                    <h3>Selesai</h3>
                    <p>${file ? 'Video berhasil direkam.' : 'Terima kasih, pemutaran telah selesai.'}</p>
                    <div class="d-flex flex-column align-items-center w-100">
                        <div class="mb-3">${actionButtons}</div>
                        <div>
                            <button id="replayButton" class="btn btn-success me-2">Putar Lagi</button>
                            <button class="btn btn-outline-light" data-bs-dismiss="modal">Tutup</button>
                        </div>
                    </div>
                </div>
            `;

            // Event listeners untuk tombol-tombol
            if (file) {
                const dlBtn = document.getElementById('downloadVideoButton');
                const waBtn = document.getElementById('shareWAButton');
                const tgBtn = document.getElementById('shareTGButton');

                const downloadAndOpen = (url) => {
                    downloadFile(file, file.name, false);
                    setTimeout(() => {
                        alert("PENTING: Browser tidak mengizinkan pengiriman file otomatis.\n\n1. Video TELAH DISIMPAN.\n2. Aplikasi akan terbuka.\n3. Silakan LAMPIRKAN file video secara manual.");
                        window.open(url, '_blank');
                    }, 1000);
                };

                if (dlBtn) dlBtn.addEventListener('click', () => downloadFile(file, file.name));
                if (waBtn) waBtn.addEventListener('click', () => downloadAndOpen('https://wa.me/'));
                if (tgBtn) tgBtn.addEventListener('click', () => downloadAndOpen('https://t.me/share/url?url=' + encodeURIComponent(window.location.href)));
            }

            // Tombol replay
            const replay = document.getElementById('replayButton');
            if (replay) {
                replay.addEventListener('click', async () => {
                    currentAudioIndex = 0;
                    shortsHighlightIndex = -1;
                    startBgVideo();
                    await ensureFontsLoaded();
                    startRecordingSequence();
                });
            }
        }

        // =====================================================
        //  PLAY NEXT AUDIO
        // =====================================================
        async function playNextAudio() {
            if (currentAudioIndex >= audioSrcs.length) {
                if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
                    videoContainer.innerHTML = `
                        <div class="d-flex flex-column justify-content-center align-items-center" style="min-height:380px;">
                            <div class="spinner-border text-primary" role="status"></div>
                            <p class="mt-3">Memproses Video...</p>
                        </div>
                    `;
                    mediaRecorder.stop();
                } else {
                    displayFinishedCard();
                }
                return;
            }

            await displayAyah(currentAudioIndex);

            const currentAudio = audioSrcs[currentAudioIndex];
            audioPlayer.src = currentAudio.url;
            shortsHighlightIndex = -1;

            audioPlayer.play().catch(error => {
                console.error("Audio play error:", error);
                setTimeout(() => audioPlayer.dispatchEvent(new Event('ended')), 500);
            });

            audioPlayer.onerror = () => {
                console.error("Audio Load Error at index:", currentAudioIndex);
                setTimeout(() => audioPlayer.dispatchEvent(new Event('ended')), 1000);
            };
        }

        audioPlayer.onended = () => {
            currentAudioIndex++;
            playNextAudio();
        };

        // =====================================================
        //  HIGHLIGHT SYNC (non-recording)
        // =====================================================
        let animationFrameId;

        function syncHighlight() {
            if (!audioPlayer.paused && !isRecording) {
                updateWordHighlight(audioPlayer.currentTime);
                updateProgressBar();
            }
            if (!isRecording) {
                animationFrameId = requestAnimationFrame(syncHighlight);
            }
        }

        audioPlayer.onplay = () => {
            if (!isRecording) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = requestAnimationFrame(syncHighlight);
            }
        };

        audioPlayer.onpause = () => cancelAnimationFrame(animationFrameId);

        // =====================================================
        //  FONT LOADING
        // =====================================================
        async function ensureFontsLoaded() {
            if (document.fonts && document.fonts.ready) {
                await document.fonts.ready;
            }
        }

        // =====================================================
        //  MODAL CLOSE HANDLER
        // =====================================================
        ayatVideoModalElement.addEventListener('hidden.bs.modal', function () {
            audioPlayer.pause();
            cancelAnimationFrame(animationFrameId);
            currentAudioIndex = 0;
            shortsHighlightIndex = -1;
            stopBgVideo();
            if (document.body.contains(audioPlayer)) {
                document.body.removeChild(audioPlayer);
            }
            ayatVideoModalElement.classList.add('shorts-mode-modal');
            ayatVideoModalElement.classList.remove('ayat-video-modal');
            ayatVideoModalElement.querySelector('.modal-dialog').classList.remove('modal-fullscreen');
        });

        // =====================================================
        //  RECORDING VARIABLES
        // =====================================================
        let isRecording = false;
        let mediaRecorder;
        let recordedChunks = [];
        let stream;
        let recordCanvas;
        let recordCtx;

        /** Setup canvas untuk recording */
        function setupRecordCanvas() {
            recordCanvas = document.createElement('canvas');
            // Selalu portrait untuk mode Shorts
            recordCanvas.width = 1080;
            recordCanvas.height = 1920;
            recordCtx = recordCanvas.getContext('2d');
        }

        // =====================================================
        //  CANVAS FRAME RENDERER
        // =====================================================

        /**
         * Menggambar satu frame ke canvas untuk recording.
         * Bertanggung jawab atas background, teks Arab, highlight, dan progress bar.
         */
        function drawFrame() {
            if (!isRecording || !recordCtx) return;

            const width = recordCanvas.width;
            const height = recordCanvas.height;

            // -- Helper: Cover-fit drawing --
            function drawCoverFit(source, srcW, srcH) {
                const imgRatio = srcW / srcH;
                const canvasRatio = width / height;
                let drawWidth, drawHeight, x, y;

                if (imgRatio > canvasRatio) {
                    drawHeight = height;
                    drawWidth = height * imgRatio;
                    x = (width - drawWidth) / 2;
                    y = 0;
                } else {
                    drawWidth = width;
                    drawHeight = width / imgRatio;
                    x = 0;
                    y = (height - drawHeight) / 2;
                }
                recordCtx.drawImage(source, x, y, drawWidth, drawHeight);
                recordCtx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                recordCtx.fillRect(0, 0, width, height);
            }

            // 1. Draw Background
            if (bgType === 'video' && userBgVideo && userBgVideo.readyState >= 2) {
                drawCoverFit(userBgVideo, userBgVideo.videoWidth, userBgVideo.videoHeight);
            } else if (bgType === 'image' && userBgImage) {
                drawCoverFit(userBgImage, userBgImage.width, userBgImage.height);
            } else {
                const gradient = recordCtx.createLinearGradient(0, 0, width, height);
                gradient.addColorStop(0, '#050a05');
                gradient.addColorStop(0.5, '#0d1a0d');
                gradient.addColorStop(1, '#1a331a');
                recordCtx.fillStyle = gradient;
                recordCtx.fillRect(0, 0, width, height);
            }

            const ayah = audioSrcs[currentAudioIndex];
            if (!ayah) return;

            const words = ayah.style_text.split(' ');
            const wordCount = words.length;

            // 2. Compute highlight index
            let canvasHighlightIdx = -1;
            if (!audioPlayer.paused && currentWordSegments.length > 0) {
                const currentTimeMs = audioPlayer.currentTime * 1000;
                canvasHighlightIdx = computeHighlightIndex(currentTimeMs, currentWordSegments, wordCount);
            }
            if (audioPlayer.ended || (audioPlayer.duration && audioPlayer.currentTime > audioPlayer.duration - 0.15)) {
                canvasHighlightIdx = wordCount - 1;
            }

            // 3. Update DOM highlight
            if (canvasHighlightIdx !== currentHighlightIndex) {
                const wordElements = document.querySelectorAll('.video-word');
                wordElements.forEach((word, idx) => {
                    if (idx === canvasHighlightIdx) {
                        word.classList.add('highlight');
                        word.classList.remove('was-highlighted');
                        word.style.color = '#FFD700';
                        word.style.textShadow = '0 0 20px rgba(255, 215, 0, 0.6), 0 0 10px rgba(255, 215, 0, 0.3)';
                        word.style.opacity = '1';
                    } else if (idx < canvasHighlightIdx) {
                        word.classList.remove('highlight');
                        word.classList.add('was-highlighted');
                        word.style.color = '#ffffff';
                        word.style.textShadow = '0 0 5px rgba(255, 255, 255, 0.2)';
                        word.style.opacity = '';
                    } else {
                        word.classList.remove('highlight', 'was-highlighted');
                        word.style.color = '#ffffff';
                        word.style.textShadow = '';
                        word.style.opacity = '';
                    }
                });
                currentHighlightIndex = canvasHighlightIdx;
            }

            updateProgressBar();

            // 4. Canvas Text Rendering (RTL Arabic)
            recordCtx.direction = 'rtl';
            recordCtx.textAlign = 'center';
            recordCtx.textBaseline = 'middle';

            let fontSize = 90;
            const maxWidth = width * 0.85;
            const maxTextHeight = height * 0.7;

            let lines = [];
            let totalTextHeight = 0;
            let lineHeight = 0;

            // Auto-size font
            while (fontSize > 40) {
                recordCtx.font = `${fontSize}px "Scheherazade New", serif`;
                lineHeight = fontSize * 2.0;
                lines = [];
                let currentLine = [];

                words.forEach((word) => {
                    const testLine = [...currentLine, word].join(' ');
                    if (recordCtx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
                        lines.push(currentLine);
                        currentLine = [word];
                    } else {
                        currentLine.push(word);
                    }
                });
                lines.push(currentLine);
                totalTextHeight = lines.length * lineHeight;

                if (totalTextHeight <= maxTextHeight) break;
                fontSize -= 5;
            }

            let startY = height / 2 - totalTextHeight / 2;
            let wordCounter = 0;

            lines.forEach((lineWords, lineIdx) => {
                const lineText = lineWords.join(' ');
                const lineWidth = recordCtx.measureText(lineText).width;
                let currentX = width / 2 + lineWidth / 2;

                // Background per baris
                recordCtx.fillStyle = '#0033ad';
                const rectH = fontSize * 1.5;
                const rectW = lineWidth + (fontSize * 0.6);
                const rectX = width / 2 - lineWidth / 2 - (fontSize * 0.3);
                const rectY = startY + (lineIdx * lineHeight) - (fontSize * 0.9);

                const r = 8;
                recordCtx.beginPath();
                recordCtx.moveTo(rectX + r, rectY);
                recordCtx.arcTo(rectX + rectW, rectY, rectX + rectW, rectY + rectH, r);
                recordCtx.arcTo(rectX + rectW, rectY + rectH, rectX, rectY + rectH, r);
                recordCtx.arcTo(rectX, rectY + rectH, rectX, rectY, r);
                recordCtx.arcTo(rectX, rectY, rectX + rectW, rectY, r);
                recordCtx.closePath();
                recordCtx.fill();

                // Render kata per kata
                lineWords.forEach((word) => {
                    const wordWidth = recordCtx.measureText(word + ' ').width;
                    const isHighlighted = wordCounter === canvasHighlightIdx;
                    const wasHighlighted = wordCounter < canvasHighlightIdx;

                    recordCtx.lineWidth = fontSize * 0.12;
                    recordCtx.strokeStyle = '#000000';
                    recordCtx.lineJoin = 'round';
                    recordCtx.lineCap = 'round';

                    if (isHighlighted) {
                        recordCtx.fillStyle = '#FFD700';
                        recordCtx.shadowBlur = fontSize / 2;
                        recordCtx.shadowColor = 'rgba(255, 215, 0, 0.8)';
                    } else if (wasHighlighted) {
                        recordCtx.fillStyle = '#ffffff';
                        recordCtx.shadowBlur = fontSize / 6;
                        recordCtx.shadowColor = 'rgba(255, 255, 255, 0.5)';
                    } else {
                        recordCtx.fillStyle = '#ffffff';
                        recordCtx.shadowBlur = 0;
                    }

                    recordCtx.strokeText(word, currentX - wordWidth / 2, startY + (lineIdx * lineHeight));
                    recordCtx.fillText(word, currentX - wordWidth / 2, startY + (lineIdx * lineHeight));

                    currentX -= wordWidth;
                    wordCounter++;
                });
            });

            recordCtx.shadowBlur = 0;

            // Nomor Ayat
            recordCtx.direction = 'ltr';
            recordCtx.fillStyle = '#8dc63f';
            recordCtx.font = `bold ${Math.min(60, fontSize * 0.7)}px Arial`;
            recordCtx.fillText(ayah.numberArab, width / 2, startY + totalTextHeight + 80);

            // Info Surah
            recordCtx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            recordCtx.font = `${Math.min(40, fontSize * 0.5)}px Arial`;
            recordCtx.fillText(`${ayah.chapter_name} • Ayat ${ayah.number}`, width / 2, height - 150);

            // Progress Bar
            let progress = 0;
            if (audioPlayer.duration && !isNaN(audioPlayer.duration)) {
                progress = (currentAudioIndex + (audioPlayer.currentTime / audioPlayer.duration)) / audioSrcs.length;
            } else {
                progress = currentAudioIndex / audioSrcs.length;
            }
            progress = Math.min(1, Math.max(0, progress));
            recordCtx.fillStyle = '#8dc63f';
            recordCtx.fillRect(0, height - 20, width * progress, 20);

            if (isRecording) requestAnimationFrame(drawFrame);
        }

        // =====================================================
        //  RECORDING SEQUENCE
        // =====================================================
        let audioCtx, audioSource, audioDestination;

        async function startRecordingSequence() {
            try {
                setupRecordCanvas();

                if (bgType === 'video' && userBgVideo) {
                    userBgVideo.currentTime = 0;
                    await userBgVideo.play().catch(() => {});
                }

                // Canvas stream
                const canvasStream = recordCanvas.captureStream(30);

                // Audio stream
                if (!audioCtx) {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                }

                audioSource = audioCtx.createMediaElementSource(audioPlayer);
                audioDestination = audioCtx.createMediaStreamDestination();
                audioSource.connect(audioDestination);
                audioSource.connect(audioCtx.destination);

                if (audioCtx.state === 'suspended') {
                    await audioCtx.resume();
                }

                // Combine streams
                const combinedStream = new MediaStream([
                    ...canvasStream.getVideoTracks(),
                    ...audioDestination.stream.getAudioTracks()
                ]);

                const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
                    ? 'video/webm;codecs=vp9,opus'
                    : 'video/webm';

                mediaRecorder = new MediaRecorder(combinedStream, {
                    mimeType: mimeType,
                    videoBitsPerSecond: 5000000
                });

                recordedChunks = [];
                mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) recordedChunks.push(e.data);
                };

                mediaRecorder.onstop = () => {
                    isRecording = false;
                    const blob = new Blob(recordedChunks, { type: mimeType });
                    const fileName = `Video-Surah-${chapterName}-Ayat-${rangeText}.webm`;
                    const file = new File([blob], fileName, { type: mimeType });
                    displayFinishedCard(file);
                };

                // Start recording
                isRecording = true;
                mediaRecorder.start();
                drawFrame();

                currentAudioIndex = 0;
                playNextAudio();

            } catch (err) {
                console.error("Recording error:", err);
                currentAudioIndex = 0;
                playNextAudio();
            }
        }

        // =====================================================
        //  FILE DOWNLOAD HELPER
        // =====================================================
        function downloadFile(blob, name, showAlert = true) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                if (showAlert) {
                    alert("Video telah disimpan! Silakan bagikan file tersebut secara manual.");
                }
            }, 100);
        }

        // =====================================================
        //  START
        // =====================================================
        ayatVideoModal.show();

        setTimeout(async () => {
            await ensureFontsLoaded();
            startRecordingSequence();
        }, 500);
    });

    // =====================================================
    //  AUTO-PLAY DARI URL PARAMETERS
    // =====================================================
    const urlParams = new URLSearchParams(window.location.search);
    const playStart = urlParams.get('play_start');
    const playEnd = urlParams.get('play_end');

    if (playStart && playEnd) {
        const startVerseInput = document.getElementById('start_verse');
        const endVerseInput = document.getElementById('end_verse');

        if (startVerseInput && endVerseInput && showVideoButton) {
            startVerseInput.value = playStart;
            endVerseInput.value = playEnd;
            setTimeout(() => showVideoButton.click(), 100);
        }
    }
});
