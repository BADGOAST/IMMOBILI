<?php

use Illuminate\Support\Facades\Route;

Route::view('/{any?}', 'sommeil')->where('any', '^(?!api).*$');
