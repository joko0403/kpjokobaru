@extends('landing_page.partials.master')
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css?v=2.8" rel="stylesheet"
    integrity="sha384-T3c6CoIi6uLrA9TneNEoa7RxnatzjcDSCmG1MXxSR1GAsXEV/Dwwykc2MPK8M2HN" crossorigin="anonymous">
<style>
    .highlight-ayat {
        background-color: #f0f8ff;
        border-radius: 10px;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        transition: background-color 0.3s ease;
    }

    .highlight-word {
        background-color: #bde0fe;
        /* Light blue */
        border-radius: 3px;
    }

    .arabic-word {
        transition: background-color 0.1s ease;
        padding: 0 2px;
    }
</style>
@section('content')
    <div class="preloader">
        <div class="preloader-inner">
            <div class="preloader-icon">
                <span></span>
                <span></span>
            </div>
        </div>
    </div>
    <div class="container d-none d-sm-block d-md-none">
        <hr>
    </div>
    {{--    mode large --}}
    <div class="container d-lg-flex d-md-none mt-3 mb-3">
        <div class="btn-group m-1 d-none d-sm-block" id="DropDownSurah">
            @foreach ($surahNow as $dataNow)
                <button class="dropdown-toggle pilihSurah" data-bs-toggle="dropdown" aria-expanded="false">
                    {{ $dataNow->number_chapter }}. {{ $dataNow->name }}
                </button>
            @endforeach
            <ul class="dropdown-menu" style="overflow-y: scroll; max-height: 500px;">
                @foreach ($surahs as $surah)
                    <li>
                        <a class="dropdown-item" href="{{ route('ayat', ['chapter' => $surah->number_chapter]) }}"
                            data-surah-id="{{ $surah->id }}">
                            {{ $surah->number_chapter }}. {{ $surah->name }}
                        </a>
                    </li>
                @endforeach
            </ul>
            '
        </div>
        <div class="btn-group m-1 d-none d-sm-block">
            <form action="{{ route('ayat', [$chapterId]) }}" method="GET" id="qoriForm" class="d-inline">
                <input type="hidden" name="verse_page" value="{{ $verse_page }}">
                <input type="hidden" name="style" value="{{ $style }}">
                <input type="hidden" name="translation" value="{{ $translationId }}">
                <input type="hidden" name="tafsir" value="{{ $tafsirId }}">
                <select class="pilihAyat" name="audio" id="audioSelect" onchange="this.form.submit()" aria-label="Pilih Qori">
                    @foreach ($recitations as $recitation)
                        <option value="{{ $recitation->id }}" @if ($recitation->id == $reciterSelected->id) selected @endif>
                            {{ $recitation->reciter_name }}@if ($recitation->style != null) ({{ $recitation->style }}) @endif
                        </option>
                    @endforeach
                </select>
            </form>
        </div>
    </div>
    {{--    mode phone --}}
        {{--    mode phone --}}
        <div class="container d-lg-none mt-2">
            <div class="d-flex justify-content-start align-items-center">
                <div class="btn-group m-1" id="DropDownSurahMobile">
                    @foreach ($surahNow as $dataNow)
                        <button class="dropdown-toggle pilihSurah" data-bs-toggle="dropdown" aria-expanded="false">
                            {{ $dataNow->name }}
                        </button>
                    @endforeach
                    <ul class="dropdown-menu" style="overflow-y: scroll; max-height: 500px;">
                        @foreach ($surahs as $surah)
                            <li>
                                <a class="dropdown-item" href="{{ route('ayat', ['chapter' => $surah->number_chapter]) }}"
                                    data-surah-id="{{ $surah->id }}">
                                    {{ $surah->name }}
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </div>
    
                <div class="btn-group m-1">
                                    <form action="{{ route('ayat', [$chapterId]) }}" method="GET" id="qoriFormMobile" class="d-inline">
                                        <input type="hidden" name="verse_page" value="{{ $verse_page }}">
                                        <input type="hidden" name="style" value="{{ $style }}">
                                        <input type="hidden" name="translation" value="{{ $translationId }}">
                                        <input type="hidden" name="tafsir" value="{{ $tafsirId }}">
                                        <select class="pilihAyat" name="audio" id="audioSelectMobile" onchange="this.form.submit()" aria-label="Pilih Qori">
                                            @foreach ($recitations as $recitation)
                                                <option value="{{ $recitation->id }}" @if ($recitation->id == $reciterSelected->id) selected @endif>
                                                    {{ $recitation->reciter_name }}@if ($recitation->style != null) ({{ $recitation->style }}) @endif
                                                </option>
                                            @endforeach
                                        </select>
                                    </form>                </div>
            </div>
            <hr>
        </div>


    <div class="container my-4">
        <hr>
        <div class="header-settings">
            <p class="fs-5">Video per Ayat</p>
            <div class="row align-items-end">
                <div class="col-md-3 col-6">
                    <label for="start_verse" class="form-label">Ayat Mulai</label>
                    <input type="number" class="form-control" id="start_verse" min="1" max="{{ $chapter->verse_count }}" placeholder="Contoh: 1">
                </div>
                <div class="col-md-3 col-6">
                    <label for="end_verse" class="form-label">Ayat Selesai</label>
                    <input type="number" class="form-control" id="end_verse" min="1" max="{{ $chapter->verse_count }}" placeholder="Contoh: 7">
                </div>
                <div class="col-md-3 col-12 mt-3 mt-md-0">
                    <button type="button" id="showVideoButton" class="btn btn-success">Tampilkan Video</button>
                </div>
            </div>
        </div>
    </div>

    <section class="team-section">
        <div class="container">
            <div class="row">
                <div id="containerAyah" class="col-12">
                    <p class="text-center fs-2 mt-lg-4 mt-md-4" style="font-family: 'Scheherazade New', serif;">
                        بِسْمِ اللّٰهِ
                        الرَّحْمٰنِ الرَّحِيْمِ</p>
                    <hr class="mt-4 mt-lg-5">
                    @foreach ($ayat as $ayah)
                        <div id="ayat{{ $ayah->number }}" class="pt-4">
                            <p style="font-family: 'Scheherazade New', serif; line-height: 2.5" class="text-end fs-4">
                                @php
                                    $words = explode(' ', $ayah->$style);
                                @endphp
                                @foreach ($words as $index => $word)
                                    <span class="arabic-word"
                                        id="word-{{ $ayah->number }}-{{ $index }}">{{ $word }}</span>
                                @endforeach
                                <sup>( {{ $ayah->numberArab }} )</sup>
                            </p>
                            <p style="font-size: 0.7rem; margin-bottom: -1px; text-align: justify">Diterjemahkan Oleh :
                                {{ $translationsSelected->author_name }} ({{ $translationsSelected->language_name }})
                            </p>
                            <p style="font-size: 0.8rem; margin-top: 5px; text-align: justify"><strong>Artinya
                                    :</strong>
                                {!! $ayah->translation_text !!} <strong>({{ $ayah->number }})</strong>
                            </p>
                            <p style="font-size: 0.8rem"><i>{!! $ayah->transliteration !!}</i></p>
                            <div class="d-flex justify-content-end">
                                <button class="transparent-button" onclick="salin(this)"
                                    data-ayat="{{ $ayah->name }} {{ $ayah->number . PHP_EOL }} {{ $ayah->text_uthmani . PHP_EOL }} {{ $ayah->translation_text . PHP_EOL }}">

                                    <i class="ri-clipboard-line ri-2x" style="color: #8dc63f"></i>
                                    <small class="d-block">Copy</small>
                                </button>
                                <!-- Button trigger modal -->
                                <button type="button" class="transparent-button" data-bs-toggle="modal"
                                    data-bs-target="#staticBackdrop{{ $ayah->id }}">
                                    <i class="ri-share-line ri-2x" style="color: #8dc63f"></i>
                                    <small class="d-block">Share</small>
                                </button>

                                <!-- Modal share -->
                                <div class="modal fade" id="staticBackdrop{{ $ayah->id }}" data-bs-backdrop="static"
                                    data-bs-keyboard="false" tabindex="-1" aria-labelledby="staticBackdropLabel"
                                    aria-hidden="true">
                                    <div class="modal-dialog modal-dialog-centered">
                                        <div class="modal-content">
                                            <div class="modal-header">
                                                <h1 class="modal-title fs-5" id="staticBackdropLabel">
                                                    Bagikan
                                                    Qur'an</h1>
                                                <button type="button" class="btn-close" data-bs-dismiss="modal"
                                                    aria-label="Close"></button>
                                            </div>
                                            <div class="modal-body d-flex justify-content-around">
                                                <a href="https://wa.me/?text={{ urlencode(Request::fullUrl() . '#ayat' . $ayah->number) }}%0A{{ $ayah->name }} {{ $ayah->number . PHP_EOL }}%0A{{ $ayah->text_uthmani . PHP_EOL }}%0A{!! $ayah->translation_text . PHP_EOL !!}"
                                                    target="_blank"><i class="ri-whatsapp-fill ri-4x"
                                                        style="color: #0AE77B"></i></a>
                                                <a href="https://t.me/share/url?url={{ urlencode(Request::fullUrl() . '#ayat' . $ayah->number) }}&text={{ $ayah->name }} {{ $ayah->number . PHP_EOL }}%0A{{ $ayah->text_uthmani . PHP_EOL }}%0A{!! $ayah->translation_text . PHP_EOL !!}"
                                                    target="_blank" rel="noopener noreferrer">
                                                    <i class="ri-telegram-fill ri-4x" style="color: #289FD7"></i>
                                                </a>
                                                <a href="https://www.facebook.com/sharer/sharer.php?u={{ urlencode(Request::fullUrl() . '#ayat' . $ayah->number) }}&description={{ $ayah->name }} {{ $ayah->number . PHP_EOL }}%0A{{ $ayah->text_uthmani . PHP_EOL }}%0A{!! $ayah->translation_text . PHP_EOL !!}"
                                                    target="_blank" rel="noopener noreferrer">
                                                    <i class="ri-facebook-circle-fill ri-4x" style="color: #3C589C"></i>
                                                </a>
                                                <a
                                                    href="https://twitter.com/intent/tweet?url={{ urlencode(Request::fullUrl() . '#ayat' . $ayah->number) }}&text={{ $ayah->name }} {{ $ayah->number . PHP_EOL }}%0A{{ $ayah->text_uthmani . PHP_EOL }}%0A{!! $ayah->translation_text . PHP_EOL !!}&hashtags=emufassir">
                                                    <i class="ri-twitter-fill ri-4x" style="color: #24A3F1"></i>
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <!-- Button modal Tafsir -->
                                <button onclick="modalTafsir({{ $ayah->id }})" type="button"
                                    class="transparent-button" data-bs-toggle="modal"
                                    data-bs-target="#exampleModal{{ $ayah->id }}">
                                    <i class="ri-book-open-line" style="color: #8dc63f; font-size: 2em">
                                    </i>
                                    <small class="d-block">Tafsir</small>
                                </button>

                                <!-- Modal Tafsir -->
                                <div class="modal fade" id="exampleModal{{ $ayah->id }}" tabindex="-1"
                                    aria-labelledby="exampleModalLabel" aria-hidden="true">
                                    <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
                                        <div class="modal-content">
                                            <div class="modal-header">
                                                <h1 class="modal-title fs-5" id="exampleModalLabel{{ $ayah->id }}">{{$ayah->name_tafsir}}
                                                </h1>
                                                <button type="button" class="btn-close" data-bs-dismiss="modal"
                                                    aria-label="Close"></button>
                                            </div>
                                            <div class="modal-body">
                                                <p id="isiTafsir{{ $ayah->id }}">{!!$ayah->tafsir_text!!}</p>
                                            </div>
                                            <div class="modal-footer">
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <button id="musicButton{{ $ayah->number }}" class="transparent-button"
                                    onclick="playMusic('{{ $ayah->number }}')"><i class="ri-play-circle-line"
                                        style="color: #8dc63f; font-size: 2em"></i>
                                    <small class="d-block">Play</small>
                                </button>
                                <audio id="myAudio{{ $ayah->number }}" controls style="display: none">
                                    <source id="audio{{ $ayah->number }}" src="{{ url($ayah->url) }}" type="audio/mp3">
                                    Your browser does not support the audio element.
                                </audio>
                            </div>
                        </div>
                        <hr>
                    @endforeach
                    <div class="mt-lg-5">
                        @if ($verse_page != $chapter->verse_count)
                            {{ $ayat->appends(['verse_page' => $verse_page, 'audio' => $reciter_Id, 'style' => $style, 'translation' => $translationId, 'tafsir' => $tafsirId])->links('vendor.pagination.bootstrap-5') }}
                        @endif
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Modal Video Ayat -->
    <div class="modal fade" id="ayatVideoModal" tabindex="-1" aria-labelledby="ayatVideoModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="ayatVideoModalLabel">Video Ayat</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body" id="ayatVideoModalBody">
                    <!-- Konten video (teks dan audio) akan dimuat di sini -->
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
                </div>
            </div>
        </div>
    </div>
@endsection

@push('addon-script')
    <script>
        let currentlyPlaying = null;
        let currentlyHighlightedAyat = null;
        let highlightedWordIndex = -1;
        let originalButtonText = 'Play';

        // Remove highlight from all words of a specific verse
        function clearWordHighlights(verseNumber) {
            const words = document.querySelectorAll(`.arabic-word[id^="word-${verseNumber}-"]`);
            words.forEach(word => {
                word.classList.remove('highlight-word');
            });
            highlightedWordIndex = -1;
        }

        // The main function to control audio playback and highlighting
        function playMusic(verseNumber) {
            const audio = document.getElementById('myAudio' + verseNumber);
            const ayatDiv = document.getElementById('ayat' + verseNumber);
            const musicButton = document.getElementById('musicButton' + verseNumber);
            const smallinButton = musicButton.querySelector('small');

            const isPlaying = currentlyPlaying === audio;

            // Stop any currently playing audio and clean up highlights
            if (currentlyPlaying) {
                currentlyPlaying.pause();
                currentlyPlaying.ontimeupdate = null; // Remove old listener
                if (currentlyHighlightedAyat) {
                    currentlyHighlightedAyat.classList.remove('highlight-ayat');
                    const oldVerseNumber = currentlyHighlightedAyat.id.replace('ayat', '');
                    clearWordHighlights(oldVerseNumber);
                    const oldButton = document.getElementById('musicButton' + oldVerseNumber);
                    if (oldButton) {
                        oldButton.querySelector('small').textContent = 'Play';
                    }
                }
            }

            // If the clicked verse was the one playing, we just stop it.
            if (isPlaying) {
                currentlyPlaying = null;
                currentlyHighlightedAyat = null;
                return;
            }

            // Start playing the new verse
            currentlyPlaying = audio;
            currentlyHighlightedAyat = ayatDiv;

            ayatDiv.classList.add('highlight-ayat');
            smallinButton.textContent = 'Stop';

            const words = document.querySelectorAll(`.arabic-word[id^="word-${verseNumber}-"]`);
            const numWords = words.length;

            const setupTimeUpdate = () => {
                if (numWords === 0 || !audio.duration) return;
                const avgTimePerWord = audio.duration / numWords;

                audio.ontimeupdate = () => {
                    const currentTime = audio.currentTime;
                    let currentWordIndex = Math.floor(currentTime / avgTimePerWord);
                    if (currentWordIndex >= numWords) {
                        currentWordIndex = numWords - 1;
                    }

                    if (currentWordIndex !== highlightedWordIndex) {
                        // Remove highlight from the previous word in the same verse
                        if (highlightedWordIndex !== -1) {
                            const prevWord = document.getElementById(`word-${verseNumber}-${highlightedWordIndex}`);
                            if (prevWord) prevWord.classList.remove('highlight-word');
                        }
                        // Add highlight to the current word
                        const currentWord = document.getElementById(`word-${verseNumber}-${currentWordIndex}`);
                        if (currentWord) currentWord.classList.add('highlight-word');

                        highlightedWordIndex = currentWordIndex;
                    }
                };
            };

            // If metadata is already loaded, set up the highlight timing. Otherwise, wait for it.
            if (audio.readyState >= 1) {
                setupTimeUpdate();
            } else {
                audio.onloadedmetadata = setupTimeUpdate;
            }

            audio.onended = () => {
                ayatDiv.classList.remove('highlight-ayat');
                smallinButton.textContent = 'Play';
                clearWordHighlights(verseNumber);
                currentlyPlaying = null;
                currentlyHighlightedAyat = null;
            };
            
            audio.play().catch(e => console.error("Play failed:", e));
        }
    </script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const showVideoButton = document.getElementById('showVideoButton');
            if (!showVideoButton) return;

            const ayatVideoModalElement = document.getElementById('ayatVideoModal');
            if (!ayatVideoModalElement) return;

            const ayatVideoModal = new bootstrap.Modal(ayatVideoModalElement);
            const ayatVideoModalBody = document.getElementById('ayatVideoModalBody');
            const allAyatOnPage = @json($ayat->items());
            const style = @json($style);
            const lastVerse = {{ $chapter->verse_count }};

            showVideoButton.addEventListener('click', function() {
                const startVerseInput = document.getElementById('start_verse');
                const endVerseInput = document.getElementById('end_verse');
                let startVerse = parseInt(startVerseInput.value);
                let endVerse = parseInt(endVerseInput.value);

                if (!startVerseInput.value && !endVerseInput.value) {
                    startVerse = 1;
                    endVerse = lastVerse;
                } else if (isNaN(startVerse) || isNaN(endVerse) || startVerse < 1 || startVerse > endVerse) {
                    alert('Masukkan rentang ayat yang valid.');
                    return;
                }

                const ayatInRange = allAyatOnPage.filter(ayah => ayah.number >= startVerse && ayah.number <=
                    endVerse);

                if (ayatInRange.length === 0) {
                    ayatVideoModalBody.innerHTML =
                        '<p class="text-center">Ayat dalam rentang yang dipilih tidak ditemukan di halaman ini.</p>';
                    ayatVideoModal.show();
                    return;
                }

                const videoContent = `
            <div class="text-center mb-4">
                <button id="playAllButton" class="btn btn-success"><i class="ri-play-circle-line"></i> Putar Semua</button>
                <button id="stopAllButton" class="btn btn-danger"><i class="ri-stop-circle-line"></i> Berhenti</button>
            </div>
            <div id="video-content-container" style="min-height: 250px;"></div>
        `;
                ayatVideoModalBody.innerHTML = videoContent;

                const videoContainer = document.getElementById('video-content-container');
                videoContainer.innerHTML =
                    '<div class="d-flex justify-content-center align-items-center" style="min-height: 250px;"><p class="text-center fs-5">Tekan "Putar Semua" untuk memulai.</p></div>';

                const audioPlayer = new Audio();
                let currentAudioIndex = 0;

                const audioSrcs = [];
                ayatInRange.forEach(ayah => {
                    const sourceElement = document.getElementById(`audio${ayah.number}`);
                    if (sourceElement && sourceElement.src) {
                        audioSrcs.push({
                            number: ayah.number,
                            url: sourceElement.src,
                            style_text: ayah[style],
                            numberArab: ayah.numberArab,
                            translation_text: ayah.translation_text,
                            transliteration: ayah.transliteration
                        });
                    }
                });

                function displayAyah(index) {
                    if (index >= audioSrcs.length) {
                        videoContainer.innerHTML =
                            '<div class="d-flex justify-content-center align-items-center" style="min-height: 250px;"><p class="text-center fs-5">Selesai.</p></div>';
                        return;
                    }

                    const ayah = audioSrcs[index];
                    const content = `
                <div class="d-flex flex-column justify-content-center align-items-center" style="min-height: 250px;">
                    <p style="font-family: 'Scheherazade New', serif; line-height: 2.5; font-size: 2.5rem;" class="text-center">
                        ${ayah.style_text} <span class="badge bg-secondary" style="font-size: 1.5rem;">${ayah.numberArab}</span>
                    </p>
                    <p style="font-size: 1rem; margin-top: 1rem;" class="text-center">
                        <i>${ayah.transliteration}</i>
                    </p>
                    <p style="font-size: 1.1rem; margin-top: 1rem;" class="text-center fst-italic">
                        "${ayah.translation_text}"
                    </p>
                     <p class="text-center mt-2"><strong>(${ayah.number})</strong></p>
                </div>
            `;
                    videoContainer.innerHTML = content;
                }

                function playNextAudio() {
                    if (currentAudioIndex >= audioSrcs.length) {
                        displayAyah(currentAudioIndex); // Show "Selesai"
                        currentAudioIndex = 0; // Reset
                        return;
                    }

                    displayAyah(currentAudioIndex);

                    const currentAudio = audioSrcs[currentAudioIndex];
                    audioPlayer.src = currentAudio.url;
                    audioPlayer.play().catch(error => {
                        console.error("Audio play error:", error);
                        audioPlayer.dispatchEvent(new Event('ended')); // Skip to next
                    });
                }

                audioPlayer.onended = () => {
                    currentAudioIndex++;
                    playNextAudio();
                };

                document.getElementById('playAllButton').addEventListener('click', function() {
                    currentAudioIndex = 0;
                    playNextAudio();
                });

                document.getElementById('stopAllButton').addEventListener('click', function() {
                    audioPlayer.pause();
                    audioPlayer.currentTime = 0;
                    currentAudioIndex = 0;
                    videoContainer.innerHTML =
                        '<div class="d-flex justify-content-center align-items-center" style="min-height: 250px;"><p class="text-center fs-5">Diberhentikan. Tekan "Putar Semua" untuk memulai kembali.</p></div>';
                });

                ayatVideoModalElement.addEventListener('hidden.bs.modal', function() {
                    audioPlayer.pause();
                    currentAudioIndex = 0;
                });

                ayatVideoModal.show();
            });
        });
    </script>
@endpush



