# Музыка для сна и гипноза — источники и лицензия

Выбор владельца 2026-11-26 (взамен мелодии, собранной кодом: «как для смерти»). Все треки — **Pixabay Music**,
лицензия Pixabay Content License: можно бесплатно использовать в платном приложении как его часть, указывать автора
не обязательно; **нельзя** продавать или раздавать сами треки отдельно (поэтому файлы лежат в R2 только для
воспроизведения внутри приложения, без кнопки «скачать»). Лицензия: https://pixabay.com/service/license-summary/

Номер — ID трека на Pixabay (страница ищется по нему: pixabay.com/music/…-<ID>/). Оригиналы mp3 —
`/Users/foxmaster/Developer/VIA-L-HYPNOSIS/музыка-оригиналы/` (локально, вне git; перенесены из `скрин/1/` 2026-11-27).

## Ритуал сна (`sleep.js`, `TRACKS`) — R2 `vial-assets/sleep/music/<ID>.m4a` и `…/soft/<ID>.m4a`

| ID | Автор на Pixabay | Файл-оригинал | Длина |
|---|---|---|---|
| 636504 | atlasaudio | atlasaudio-meditative-piano-636504.mp3 | 2:18 |
| 562633 | atlasaudio | atlasaudio-sleep-music-562633.mp3 | 4:25 |
| 614717 | leberch | leberch-dreaming-of-sun-piano-614717.mp3 | 2:20 |
| 627002 | leberch | leberch-piano-627002.mp3 | 2:02 |
| 628075 | leberch | leberch-piano-628075.mp3 | 1:48 |
| 587330 | leberch | leberch-piano-for-sleep-587330 копія.mp3 | 1:52 |
| 626784 | leberch | leberch-sleep-music-626784.mp3 | 4:06 |
| 580201 | marlowemusic | marlowemusic-meditation-sleep-580201.mp3 | 4:47 |
| 577897 | marlowemusic | marlowemusic-sleep-577897.mp3 | 2:44 |
| 578609 | marlowemusic | marlowemusic-sleep-cycle-578609.mp3 | 3:08 |
| 587578 | the_mountain | the_mountain-deep-sleep-deep-sleep-music-587578.mp3 | 2:15 |
| 571041 | verclub_music | verclub_music-sleep-music-571041.mp3 | 8:52 |

## Гипноз «Прохлада» (`hypnosis.js`, `musicOn`) — R2 `vial-assets/hypnosis/music/195425.m4a` и `195425-soft.m4a`

Под голосом играют по очереди 13 треков: этот и все 12 треков ритуала сна (их же файлы `sleep/music/`), каждый вечер с другого (решение владельца 2026-11-26: «они все однотипные»).

| ID | Автор на Pixabay | Файл-оригинал | Длина |
|---|---|---|---|
| 195425 | relaxingtime | ГИПНОЗ_relaxingtime-sleep-music-vol15-195425.mp3 | 22:06 |

## Тренировка дня (`move-player.js`, `SPORT`) — R2 `vial-assets/sport/music/<ID>.m4a`

Выбор владельца 2026-12-02 (взамен музыки WebAudio). Оригиналы — `/Users/foxmaster/Developer/VIA-L-HYPNOSIS/музыка-оригиналы/спорт/`.
Обработка: `loudnorm` −24 LUFS (TP −2), вход 1 с, выход 2 с, AAC 96k стерео. Треки по очереди, каждый день с другого;
под голосом `audio.volume` 0,35 (только Android; на iPhone ровный уровень). Нет сети → прежняя музыка WebAudio.
Приглушение через WebAudio на iPhone потребовало бы CORS на бакете `vial-assets` — не включено (2026-12-02).

| ID | Автор на Pixabay | Файл-оригинал | Длина |
|---|---|---|---|
| 606254 | atlasaudio | atlasaudio-fitness-workout-606254.mp3 | 2:35 |
| 468928 | blesksound | blesksound-workout-468928.mp3 | 2:27 |
| 551837 | bombinsound | bombinsound-workout-workout-music-version-2-551837.mp3 | 1:17 |
| 511260 | prettyjohn1 | prettyjohn1-sport-workout-gym-511260.mp3 | 1:28 |
| 523744 | prettyjohn1 | prettyjohn1-workout-523744.mp3 | 1:18 |
| 540856 | prettyjohn1 | prettyjohn1-workout-workout-music_53sec-540856.mp3 | 0:53 |
| 540855 | prettyjohn1 | prettyjohn1-workout-workout-music_73sec-540855.mp3 | 1:13 |
| 640226 | sub_clair | sub_clair-workout-640226.mp3 | 2:37 |
| 599007 | tatamusic | tatamusic-workout-workout-music-599007.mp3 | 2:33 |
| 639593 | the_mountain | the_mountain-fitness-motivation-639593.mp3 | 2:13 |
| 593067 | the_mountain | the_mountain-sport-workout-593067.mp3 | 2:06 |
| 582771 | vaitsez | vaitsez-fitness-fitness-workout-beat-582771.mp3 | 2:39 |
| 582819 | vaitsez | vaitsez-gym-gym-music-582819.mp3 | 2:49 |

## Обработка

ffmpeg: `loudnorm` (линейно, TP −3), плавный вход 2 с и выход 3 с, AAC 96k стерео 44,1 кГц, faststart.
Громкость зашита в файл (на iPhone `audio.volume` не работает): голос записей ≈ −16 LUFS;
ритуал сна — −28 LUFS, «Тише» — −35; под гипнозом — −30, «Тише» — −36.
Ритуал играет треки по очереди, каждый вечер с другого (`день % 12`); нет сети или файла → запасная мелодия `makeMusic`.
Новый трек: оригинал в `VIA-L-HYPNOSIS/музыка-оригиналы/`, перекодировать теми же параметрами, залить в R2, дописать ID в `TRACKS` и сюда.
