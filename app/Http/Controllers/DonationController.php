<?php

namespace App\Http\Controllers;

use App\Models\EMufassir\Donation;
use Carbon\Carbon;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use RealRashid\SweetAlert\Facades\Alert;

class DonationController extends Controller
{
    public function index()
    {
        $donatur = Donation::all()->sortDesc();
        $countDonasi = $donatur->pluck('nominal')->sum();

        return view('landing_page.layout.donation', compact('donatur', 'countDonasi'));
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'account_name' => 'required',
            'nominal' => 'required',
            'photo' => 'required|image|max:1024|mimes:jpeg,png,jpg'
        ]);

        if ($validator->fails()) {
            $error = $validator->errors();
            Alert::error('Gagal', 'Mengirim Submit Bukti');

            return redirect()->back()->withErrors($validator)->withInput();
        }


        $validateData = $request->all();

        $url = env('API_ADMIN_URL') . 'donation';
        $data = [
            'name' => $validateData['name'],
            'account_name' => $validateData['account_name'],
            'nominal' => $validateData['nominal'],
            'photo' => $request->file('photo'),
        ];
        try {
            $response = Http::attach(
                'photo',
                file_get_contents($data['photo']->getRealPath()),
                $data['photo']->getClientOriginalName()
            )->post($url, $data);
            $result = $response->json();
            // Handle response sesuai kebutuhan Anda
            if ($result['error']) {
                Alert::error('Gagal', $result['message']);
            }
            Alert::success('Berhasil', "Terima Kasih Telah Berdonasi");
        } catch (\Exception $e) {
            Alert::error('Gagal', $e->getMessage());
        }

        return redirect()->back();
    }
}
