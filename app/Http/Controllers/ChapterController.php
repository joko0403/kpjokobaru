<?php

namespace App\Http\Controllers;

use App\Models\Chapter;
use App\Models\Recitation;
use App\Models\Tafsir;
use App\Models\Translations;
use App\Models\Verse;
use App\Models\VerseAudios;
use App\Models\VerseTafsir;
use Illuminate\Http\Request;

class ChapterController extends Controller
{
    public function index()
    {

        $chapter = Chapter::join('chapter_translations', 'chapters.id', '=', 'chapter_translations.id_chapter')
            ->where('chapter_translations.id_language', 13)
            ->select('chapters.*', 'chapter_translations.text AS translate_text')
            ->get();
//        dd($chapter);

        return view('landing_page.layout.home', compact('chapter'));
    }

    public function arabicNumber($number)
    {
        $western_arabic = array('0', '1', '2', '3', '4', '5', '6', '7', '8', '9');
        $eastern_arabic = array('٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩');

        return str_replace($western_arabic, $eastern_arabic, strval($number));
    }

    public function show(Chapter $chapter, Request $request)
    {
        $chapterId = $chapter->id;

        // Get parameters from request or use default values
        $reciter_Id = $request->input('audio', 7);
        $translationId = $request->input('translation', 174);
        $verse_page = $request->input('verse_page', $chapter->verse_count);
        $style = $request->input('style', 'text_uthmani');
        $tafsirId = $request->input('tafsir', 2);

        $ayat = Verse::join('verse_translations', 'verses.id', '=', 'verse_translations.id_verse')
            ->join('verse_tafsirs', 'verses.id', '=', 'verse_tafsirs.id_verse')
            ->join('verse_audios', 'verses.id', '=', 'verse_audios.id_verse')
            ->join('chapters', 'verses.id_chapter', '=', 'chapters.id')
            ->join('tafsirs', "verse_tafsirs.id_tafsir", "=", "tafsirs.id")
            ->where('verses.id_chapter', $chapterId)
            ->where('verse_translations.id_translation', $translationId)
            ->where('verse_tafsirs.id_tafsir', $tafsirId)
            ->where('verse_audios.id_recitation', $reciter_Id)
            ->select('verses.*', 'verse_translations.text AS translation_text', 'verse_tafsirs.text AS tafsir_text', "tafsirs.name AS name_tafsir", 'verse_audios.url', 'chapters.name')
            ->paginate($verse_page);

        $surahNow = Chapter::query()->where('id', $chapterId)->get();
        $surahs = Chapter::all();
        $tafsirs = Tafsir::all();
        $tafsirSelected = Tafsir::findOrFail($tafsirId);
        $recitations = Recitation::all();
        $reciterSelected = Recitation::findOrFail($reciter_Id);
        $translations = Translations::all()->groupBy('language_name')->sortBy(fn($group, $language_name) => $language_name);
        $translationsSelected = Translations::findOrFail($translationId);

        foreach ($ayat as $ayah) {
            $ayah->numberArab = $this->arabicNumber($ayah->number);
        }

        return view('landing_page.layout.ayat',
            compact(
                'ayat', 'surahNow', 'surahs', 'tafsirs', 'tafsirSelected', 'tafsirId', 'chapter', 'style',
                'recitations', 'reciterSelected', 'chapterId', 'translations', 'translationsSelected', 'verse_page',
                'reciter_Id', 'translationId'
            ));
    }

    public function getVerseTafsir($id_tafsir, $id_verse)
    {
        try {
            $tafsirList = VerseTafsir::join('tafsirs', "verse_tafsirs.id_tafsir", "=", "tafsirs.id")
                ->where('id_tafsir', $id_tafsir)
                ->where('id_verse', $id_verse)
                ->firstOrFail();
            return response()->json($tafsirList);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    public function getAudioVerse($id_reciter, $id_chapter, $verse_number)
    {
        try {
            $verse = Verse::query()
                ->where('id_chapter', $id_chapter)
                ->where('number', $verse_number)
                ->firstOrFail();
            $id_verse = $verse->id;
            $audioList = VerseAudios::join('recitations', "verse_audios.id_recitation", "=", "recitations.id")
                ->where('id_recitation', $id_reciter)
                ->where('id_verse', $id_verse)
                ->firstOrFail();
            return response()->json($audioList);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
