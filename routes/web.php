<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ChapterController;
use App\Http\Controllers\ChatbotController;
use App\Http\Controllers\DonationController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/


Route::get('/', [ChapterController::class, 'index'])->name('home');
Route::get('/surah/{chapter}', [ChapterController::class, 'show'])->name('ayat');


Route::group(['middleware' => ['auth','user']], function () {
    Route::get('/chatbot-quran', [ChatbotController::class, 'indexQuranChatbot'])->name('quran-chat');

    Route::get('/chatbot-azhar', [ChatbotController::class, 'indexAzharChatbot'])->name('azhar-chat');

    Route::get('/chatbot-aljalalain', [ChatbotController::class, 'indexAljalalainChatbot'])->name('aljalalain-chat');

    Route::get('/chatbot-ibnKatsir', [ChatbotController::class, 'indexIbnKatsirChatbot'])->name('ibnKatsir-chat');
});
Route::get('/donation', [DonationController::class, 'index'])->name('donation');
Route::post('/add-donation', [DonationController::class, 'store'])->name('add-donation');

Auth::routes();
