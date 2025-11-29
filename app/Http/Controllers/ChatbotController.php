<?php

namespace App\Http\Controllers;

use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class ChatbotController extends Controller
{
    public function indexQuranChatbot()
    {
        return view('landing_page.layout.chatbot.quranChatbot');
    }
    public function indexAzharChatbot()
    {
        return view('landing_page.layout.chatbot.tafsirAlAzhar');
    }
    public function indexAljalalainChatbot()
    {
        return view('landing_page.layout.chatbot.tafsirAlJalalain');
    }
    public function indexIbnKatsirChatbot()
    {
        return view('landing_page.layout.chatbot.tafsirIbnKatsir');
    }
}
