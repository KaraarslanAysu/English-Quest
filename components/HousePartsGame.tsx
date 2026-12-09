
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type RoomId = "bedroom" | "bathroom" | "living" | "kitchen";

type GameItem = {
  id: string;
  name: string;
  image_url: string | null;
  room: RoomId;
  sort_order: number;
};

const rooms: {
  id: RoomId;
  name: string;
  label: string;
  color: string;
}[] = [
  { id: "bedroom", name: "bedroom", label: "Bedroom", color: "#D9B66F" },
  { id: "bathroom", name: "bathroom", label: "Bathroom", color: "#8DBCB0" },
  { id: "living", name: "living room", label: "Living Room", color: "#D99172" },
  { id: "kitchen", name: "kitchen", label: "Kitchen", color: "#91AD79" },
];

const itemPositions: Record<
  string,
  { left: string; top: string; width: string }
> = {
  Toilet: { left: "7%", top: "5%", width: "19%" },
  Shower: { left: "30%", top: "4%", width: "27%" },
  "Desk lamp": { left: "69%", top: "4%", width: "19%" },
  Television: { left: "43%", top: "21%", width: "31%" },
  Wardrobe: { left: "5%", top: "30%", width: "26%" },
  Plant: { left: "77%", top: "29%", width: "18%" },
  Mirror: { left: "34%", top: "38%", width: "19%" },
  Bed: { left: "5%", top: "52%", width: "39%" },
  Sofa: { left: "55%", top: "49%", width: "39%" },
  Sink: { left: "5%", top: "79%", width: "19%" },
  Fridge: { left: "34%", top: "76%", width: "26%" },
  Oven: { left: "69%", top: "77%", width: "25%" },
};



const HOUSE_SVG = String.raw`  <svg class="scene-svg" viewBox="0 0 1408 792" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Kağıt Dokusu -->
          <pattern id="paperGrain" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="18" r="1" fill="#b9a896" opacity="0.22" />
            <circle cx="42" cy="30" r="1.2" fill="#c7b59f" opacity="0.18" />
            <circle cx="24" cy="48" r="0.9" fill="#9d8d7b" opacity="0.18" />
          </pattern>

          <!-- Çatı Kiremit Gradyanı -->
          <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f79f83" />
            <stop offset="100%" stop-color="#ec7f63" />
          </linearGradient>

          <!-- Oda Etiket Sarısı -->
          <linearGradient id="labelYellow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe66d" />
            <stop offset="100%" stop-color="#f6c634" />
          </linearGradient>

          <!-- Yatak Odası Duvar Gradyanı -->
          <linearGradient id="bedroomWall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f3a6d8" />
            <stop offset="35%" stop-color="#e3b6f7" />
            <stop offset="100%" stop-color="#d8befa" />
          </linearGradient>

          <!-- Banyo Duvar ve Fayans -->
          <pattern id="bathTilePattern" width="32" height="22" patternUnits="userSpaceOnUse">
            <rect width="32" height="22" fill="#a8ebe6" />
            <path d="M 32 0 L 0 0 0 22" fill="none" stroke="#6ec7c1" stroke-width="1.5" />
          </pattern>

          <!-- Mutfak Zemin Fayans -->
          <pattern id="kitchenFloorPattern" width="48" height="22" patternUnits="userSpaceOnUse">
            <rect width="48" height="22" fill="#bce8de" />
            <path d="M 48 0 L 0 0 0 22" fill="none" stroke="#6fa89c" stroke-width="1.6" />
          </pattern>

          <!-- Salon Çizgili Duvar -->
          <pattern id="livingWallStripes" width="60" height="120" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="30" height="120" fill="#fdd87d" />
            <rect x="30" y="0" width="30" height="120" fill="#f9b572" />
          </pattern>

          <!-- Clip Paths -->
          <clipPath id="clipBedroom">
            <rect x="266" y="272" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </clipPath>
          <clipPath id="clipBathroom">
            <rect x="716" y="272" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </clipPath>
          <clipPath id="clipKitchen">
            <rect x="266" y="486" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </clipPath>
          <clipPath id="clipLiving">
            <rect x="716" y="486" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </clipPath>
        </defs>

        <!-- ARKA PLAN -->
        <rect width="1408" height="792" fill="#f8f2e7" />
        <rect width="1408" height="792" fill="url(#paperGrain)" />
<g id="scene-content" transform="translate(-140.8 -79.2) scale(1.2)">
      
        <!-- ÜST ORTA BAŞLIK: HOUSE of PARTS 
        <g transform="translate(390, 110)">
          <text x="0" y="0" font-size="82" class="title-stroke" fill="#f0899a">H</text>
          <text x="62" y="0" font-size="82" class="title-stroke" fill="#f7cf63">O</text>
          <text x="128" y="0" font-size="82" class="title-stroke" fill="#92d4f5">U</text>
          <text x="188" y="0" font-size="82" class="title-stroke" fill="#93e2b2">S</text>
          <text x="242" y="0" font-size="82" class="title-stroke" fill="#f5a582">E</text>

          <text x="304" y="-8" font-size="44" font-family="'Fredoka', sans-serif" font-weight="700" fill="#26201c">of</text>

          <text x="372" y="0" font-size="82" class="title-stroke" fill="#f0899a">P</text>
          <text x="424" y="0" font-size="82" class="title-stroke" fill="#f7cf63">A</text>
          <text x="484" y="0" font-size="82" class="title-stroke" fill="#92d4f5">R</text>
          <text x="540" y="0" font-size="82" class="title-stroke" fill="#93e2b2">T</text>
          <text x="590" y="0" font-size="82" class="title-stroke" fill="#f5a582">S</text>
        </g>
        -->



        <!-- ARKA PLAN BULUTLARI, YILDIZLARI VE KIVRIMLAR -->
        <!-- Sol bulut -->
        <g transform="translate(240, 74)">
          <path d="M 14 48 C 0 48, 0 30, 16 28 C 20 12, 42 8, 52 18 C 62 0, 92 2, 96 24 C 114 26, 114 48, 96 48 Z" fill="#e6f5fc" class="ink" stroke-width="2.8" />
          <path d="M 10 42 Q 55 46 102 42" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
        </g>

        <!-- Sağ küçük bulut 
        <g transform="translate(1050, 44)">
          <path d="M 10 26 C 0 26, 0 14, 12 13 C 16 2, 34 2, 40 12 C 52 12, 54 26, 42 26 Z" fill="#e6f5fc" class="ink" stroke-width="2.6" />
        </g>-->

        <!-- Sol yıldız ve kıvrım -->
        <polygon points="232,154 237,165 249,166 240,174 243,186 232,179 221,186 224,174 215,166 227,165" fill="#ffe169" class="ink" stroke-width="2.4" />
        <path d="M 188 504 C 172 508, 174 526, 188 524 C 196 522, 192 512, 184 516 C 174 522, 182 542, 204 540" fill="none" stroke="#26201c" stroke-width="2.6" stroke-linecap="round" />

        <!-- Sağ yıldızlar ve yaylı çizgi -->
        <polygon points="1122,140 1127,151 1139,152 1130,160 1133,172 1122,165 1111,172 1114,160 1105,152 1117,151" fill="#ffe169" class="ink" stroke-width="2.4" />
        <path d="M 1148 190 C 1138 196, 1144 214, 1158 210 C 1166 208, 1162 200, 1156 204 C 1148 210, 1154 230, 1168 226 C 1176 224, 1172 216, 1166 220 C 1158 226, 1164 244, 1176 246" fill="none" stroke="#26201c" stroke-width="2.6" stroke-linecap="round" />
        <polygon points="1138,326 1142,334 1151,335 1144,341 1146,350 1138,345 1130,350 1132,341 1125,335 1134,334" fill="#ffe169" class="ink" stroke-width="2.2" />
        <polygon points="1172,350 1176,358 1185,359 1178,365 1180,374 1172,369 1164,374 1166,365 1159,359 1168,358" fill="#ffe169" class="ink" stroke-width="2.2" />
        <polygon points="1150,412 1155,422 1166,423 1158,430 1160,441 1150,435 1140,441 1142,430 1134,423 1145,422" fill="#ffe169" class="ink" stroke-width="2.4" />

        <!-- ZEMİN ÇİMEN ÇİZGİSİ -->
        <path d="M 180 738 Q 204 734 210 742 L 240 742 L 244 736 L 248 742 L 1112 742 L 1116 736 L 1120 742 L 1165 742 Q 1185 734 1210 738" fill="none" stroke="#26201c" stroke-width="2.8" stroke-linecap="round" />

        <!-- SOL ALT ÇALI VE TUĞLALAR -->
        <g id="left-bush">
          <path d="M 182 738 Q 186 716 202 716 Q 206 692 228 692 Q 240 692 242 706 L 242 738 Z" fill="#9cd96c" class="ink" stroke-width="2.8" />
          <circle cx="212" cy="718" r="3" fill="none" stroke="#26201c" stroke-width="1.8" />
          <circle cx="226" cy="712" r="2.5" fill="none" stroke="#26201c" stroke-width="1.8" />
          <!-- Küçük duvar tuğlaları -->
          <rect x="242" y="700" width="14" height="8" rx="1.5" fill="#f7a886" class="ink" stroke-width="2" />
          <rect x="242" y="714" width="18" height="9" rx="1.5" fill="#f7a886" class="ink" stroke-width="2" />
        </g>

       

        <!-- ANA EV GÖVDESİ -->
        <g id="main-house">
          <!-- Sol dış yağmur borusu -->
          <g id="drain-pipe">
            <path d="M 242 354 L 228 354 Q 218 354 218 366 L 218 510 Q 218 522 228 522 L 242 522" fill="none" stroke="#26201c" stroke-width="11" stroke-linecap="round" />
            <path d="M 242 354 L 228 354 Q 218 354 218 366 L 218 510 Q 218 522 228 522 L 242 522" fill="none" stroke="#cbd6de" stroke-width="5.5" stroke-linecap="round" />
            <!-- Boru kelepçeleri -->
            <rect x="212" y="388" width="12" height="5" rx="1.5" fill="#9fb0bc" class="ink" stroke-width="1.8" />
            <rect x="212" y="482" width="12" height="5" rx="1.5" fill="#9fb0bc" class="ink" stroke-width="1.8" />
          </g>

          <!-- Beyaz Dış Duvar Çerçevesi -->
          <rect x="242" y="264" width="874" height="474" rx="4" fill="#fffdf9" class="ink" stroke-width="3.6" />

          <!-- ==================== 1. ODA: BEDROOM (Üst Sol) ==================== -->
          <g id="room-bedroom">
            <g clip-path="url(#clipBedroom)">
              <!-- Arka duvar -->
              <rect x="266" y="272" width="424" height="188" fill="url(#bedroomWall)" />
              <!-- Sol eğimli tavan duvarı (perspektif) -->
              <polygon points="266,272 412,272 396,312 396,422 266,458" fill="#ea9ed4" class="ink" stroke-width="2.4" />
              <polygon points="266,272 412,272 396,312 266,348" fill="#df88c6" class="ink" stroke-width="2.4" />
              <!-- Sol çatı penceresi -->
              <polygon points="306,282 366,276 352,306 292,314" fill="#bce6fc" class="ink" stroke-width="2.4" />
              <line x1="336" y1="279" x2="322" y2="310" stroke="#26201c" stroke-width="2" />
              <line x1="299" y1="298" x2="359" y2="291" stroke="#26201c" stroke-width="2" />

              <!-- Arka duvardaki perdeli pencere -->
              <g transform="translate(428, 286)">
                <rect x="10" y="0" width="96" height="84" rx="3" fill="#fffdf9" class="ink" stroke-width="2.4" />
                <rect x="16" y="6" width="84" height="72" fill="#bce6fc" class="ink" stroke-width="2" />
                <line x1="58" y1="6" x2="58" y2="78" stroke="#26201c" stroke-width="2.2" />
                <line x1="16" y1="48" x2="100" y2="48" stroke="#26201c" stroke-width="2.2" />
                <!-- Perdeler -->
                <path d="M 6 -4 L 36 -4 L 30 56 L 36 86 Q 18 92 2 86 L 10 56 Z" fill="#f9b5d8" class="ink" stroke-width="2.4" />
                <path d="M 80 -4 L 110 -4 L 106 56 L 114 86 Q 98 92 80 86 L 86 56 Z" fill="#f9b5d8" class="ink" stroke-width="2.4" />
                <!-- Perde bağları -->
                <rect x="8" y="54" width="22" height="6" rx="2" fill="#f58ec2" class="ink" stroke-width="1.8" />
                <rect x="86" y="54" width="22" height="6" rx="2" fill="#f58ec2" class="ink" stroke-width="1.8" />
              </g>

              <!-- Sağ kapı (perspektif) -->
              <polygon points="656,272 690,272 690,458 656,422" fill="#e8b896" class="ink" stroke-width="2.4" />
              <polygon points="664,294 684,288 684,442 664,422" fill="#f2c9ab" class="ink" stroke-width="2" />
              <ellipse cx="670" cy="368" rx="2.5" ry="4" fill="#ffe169" stroke="#26201c" stroke-width="1.5" />

              <!-- Ahşap Zemin -->
              <polygon points="396,422 656,422 690,458 266,458" fill="#f6c78e" class="ink" stroke-width="2.4" />
              <line x1="354" y1="434" x2="668" y2="434" stroke="#d99f5b" stroke-width="1.5" />
              <line x1="312" y1="446" x2="680" y2="446" stroke="#d99f5b" stroke-width="1.5" />

              <!-- Mor-Pembe Desenli Halı -->
              <g>
                <polygon points="394,428 614,428 644,452 362,452" fill="#c98ef2" class="ink" stroke-width="2.2" />
                <polygon points="410,432 598,432 622,448 384,448" fill="#f5a8d8" stroke="#9b5ec7" stroke-width="1.6" />
                <polygon points="504,434 552,440 504,446 456,440" fill="#c98ef2" stroke="#9b5ec7" stroke-width="1.6" />
              </g>

              <!-- Tavan Yıldız Süsleri -->
              <g stroke="#26201c" stroke-width="1.6">
                <line x1="484" y1="272" x2="484" y2="286" />
                <polygon points="484,284 487,290 494,291 489,295 490,302 484,298 478,302 479,295 474,291 481,290" fill="#ffe169" />

                <line x1="538" y1="272" x2="538" y2="294" />
                <polygon points="538,292 542,300 551,301 544,307 546,316 538,311 530,316 532,307 525,301 534,300" fill="#ffe169" />

                <line x1="590" y1="272" x2="590" y2="300" />
                <polygon points="590,298 594,306 603,307 596,313 598,322 590,317 582,322 584,313 577,307 586,306" fill="#ffe169" />
              </g>
            </g>
            <!-- Oda Dış Çerçevesi -->
            <rect x="266" y="272" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== 2. ODA: BATHROOM (Üst Sağ) ==================== -->
          <g id="room-bathroom">
            <g clip-path="url(#clipBathroom)">
              <!-- Üst duvar -->
              <rect x="716" y="272" width="378" height="188" fill="#bceee9" />
              <!-- Alt fayans duvar -->
              <rect x="752" y="346" width="306" height="76" fill="url(#bathTilePattern)" class="ink" stroke-width="2" />
              <!-- Sol ve sağ yan duvarlar (perspektif) -->
              <polygon points="716,272 752,272 752,422 716,458" fill="#9ae0d9" class="ink" stroke-width="2.4" />
              <polygon points="1058,272 1094,272 1094,458 1058,422" fill="#9ae0d9" class="ink" stroke-width="2.4" />
              <!-- Banyo Penceresi -->
              <g transform="translate(838, 286)">
                <rect x="0" y="0" width="58" height="48" rx="3" fill="#f7c89c" class="ink" stroke-width="2.4" />
                <rect x="6" y="6" width="46" height="36" fill="#e3f7ff" class="ink" stroke-width="2" />
                <line x1="6" y1="24" x2="52" y2="24" stroke="#26201c" stroke-width="2.2" />
              </g>
              <!-- Köpük baloncukları -->
              <g fill="#ffffff" fill-opacity="0.55" stroke="#7bc9c2" stroke-width="1.4">
                <circle cx="778" cy="316" r="7" />
                <circle cx="792" cy="306" r="5" />
                <circle cx="804" cy="322" r="8" />
                <circle cx="928" cy="318" r="9" />
                <circle cx="948" cy="308" r="6" />
                <circle cx="972" cy="324" r="7" />
                <circle cx="1014" cy="314" r="8" />
                <circle cx="1032" cy="326" r="5" />
              </g>
              <!-- Banyo Zemini -->
              <polygon points="752,422 1058,422 1094,458 716,458" fill="#aee8e1" class="ink" stroke-width="2.4" />
            </g>
            <!-- Oda Dış Çerçevesi -->
            <rect x="716" y="272" width="378" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== 3. ODA: KITCHEN (Alt Sol) ==================== -->
          <g id="room-kitchen">
            <g clip-path="url(#clipKitchen)">
              <!-- Arka mavi duvar -->
              <rect x="336" y="486" width="318" height="188" fill="#a8d8f8" class="ink" stroke-width="2.2" />
              <!-- Sol ve sağ yan duvarlar -->
              <polygon points="266,486 336,486 336,674 266,738" fill="#8ec7f0" class="ink" stroke-width="2.4" />
              <polygon points="654,486 690,486 690,738 654,674" fill="#8ec7f0" class="ink" stroke-width="2.4" />
              <!-- Üst Yeşil Mutfak Dolapları -->
              <g transform="translate(270, 502)">
                <rect x="0" y="0" width="144" height="68" rx="4" fill="#8fd694" class="ink" stroke-width="2.8" />
                <line x1="72" y1="0" x2="72" y2="68" stroke="#26201c" stroke-width="2.6" />
                <rect x="8" y="8" width="56" height="52" rx="2" fill="none" stroke="#26201c" stroke-width="1.8" />
                <rect x="80" y="8" width="56" height="52" rx="2" fill="none" stroke="#26201c" stroke-width="1.8" />
                <ellipse cx="64" cy="36" rx="2.5" ry="4" fill="#ffe169" stroke="#26201c" stroke-width="1.6" />
                <ellipse cx="80" cy="36" rx="2.5" ry="4" fill="#ffe169" stroke="#26201c" stroke-width="1.6" />
              </g>
              <!-- Kare Fayans Mutfak Zemini -->
              <polygon points="336,674 654,674 690,738 266,738" fill="url(#kitchenFloorPattern)" class="ink" stroke-width="2.6" />
            </g>
            <!-- Oda Dış Çerçevesi -->
            <rect x="266" y="486" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== 4. ODA: LIVING ROOM (Alt Sağ) ==================== -->
          <g id="room-living">
            <g clip-path="url(#clipLiving)">
              <!-- Çizgili Turuncu-Sarı Arka Duvar -->
              <rect x="716" y="486" width="378" height="196" fill="url(#livingWallStripes)" />
              <!-- Alt Süpürgelik Çizgisi -->
              <line x1="716" y1="670" x2="1094" y2="670" stroke="#26201c" stroke-width="2.2" />
              <!-- Sağ Beyaz Camlı Kapı -->
              <g transform="translate(976, 514)">
                <rect x="0" y="0" width="96" height="168" rx="3" fill="#f7f2e6" class="ink" stroke-width="2.8" />
                <rect x="14" y="16" width="68" height="86" fill="#bce6fc" class="ink" stroke-width="2.2" />
                <!-- Kapı cam bölmeleri -->
                <line x1="48" y1="16" x2="48" y2="102" stroke="#26201c" stroke-width="2.2" />
                <line x1="14" y1="45" x2="82" y2="45" stroke="#26201c" stroke-width="2.2" />
                <line x1="14" y1="74" x2="82" y2="74" stroke="#26201c" stroke-width="2.2" />
                <!-- Kapı kolu -->
                <circle cx="8" cy="96" r="3.5" fill="#ffe169" stroke="#26201c" stroke-width="1.8" />
              </g>
              <!-- Ahşap Salon Zemini -->
              <rect x="716" y="682" width="378" height="56" fill="#f5be82" class="ink" stroke-width="2.4" />
              <line x1="716" y1="704" x2="1094" y2="704" stroke="#d99652" stroke-width="1.6" />
              <line x1="716" y1="722" x2="1094" y2="722" stroke="#d99652" stroke-width="1.6" />

              <!-- Salon Mor-Pembe Desenli Halı -->
              <g>
                <polygon points="814,692 1018,692 1044,732 788,732" fill="#c98ef2" class="ink" stroke-width="2.2" />
                <polygon points="830,698 1002,698 1022,726 810,726" fill="#f5a8d8" stroke="#9b5ec7" stroke-width="1.6" />
                <polygon points="916,700 968,712 916,724 864,712" fill="#c98ef2" stroke="#9b5ec7" stroke-width="1.6" />
              </g>
            </g>
            <!-- Oda Dış Çerçevesi -->
            <rect x="716" y="486" width="378" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== ÇATI VE KİREMİT DETAYLARI ==================== -->
          <g id="house-roof">
            <!-- Sol üst küçük yaprak/filiz -->
            <path d="M 326 150 Q 320 138 330 142 Q 338 136 336 150 Z" fill="#f7cf63" class="ink" stroke-width="2.2" />

            <!-- Sağ Baca -->
            <g transform="translate(932, 105)">
              <rect x="4" y="10" width="44" height="36" fill="#f39378" class="ink" stroke-width="2.8" />
              <rect x="0" y="4" width="52" height="10" rx="3" fill="#f8ac94" class="ink" stroke-width="2.8" />
              <!-- Tuğla çizgileri -->
              <line x1="4" y1="22" x2="48" y2="22" stroke="#26201c" stroke-width="2" />
              <line x1="4" y1="34" x2="48" y2="34" stroke="#26201c" stroke-width="2" />
              <line x1="26" y1="14" x2="26" y2="22" stroke="#26201c" stroke-width="2" />
              <line x1="16" y1="22" x2="16" y2="34" stroke="#26201c" stroke-width="2" />
              <line x1="36" y1="22" x2="36" y2="34" stroke="#26201c" stroke-width="2" />
            </g>

            <!-- Çatı Ana Trapez Formu -->
            <polygon points="282,150 1076,150 1148,254 210,254" fill="url(#roofGrad)" class="ink" stroke-width="3.6" />
            <!-- Üst mahya hattı -->
            <rect x="278" y="146" width="802" height="8" rx="4" fill="#f8b29b" class="ink" stroke-width="2.8" />

            <!-- Dalgalı Kiremit Sıraları -->
            <g stroke="#26201c" stroke-width="2.4" fill="none">
              <!-- Üst kiremit sırası -->
              <path d="M 264 184 Q 290 202 316 184 Q 342 202 368 184 Q 394 202 420 184 Q 446 202 472 184 Q 498 202 524 184 Q 550 202 576 184 Q 602 202 628 184 Q 654 202 680 184 Q 706 202 732 184 Q 758 202 784 184 Q 810 202 836 184 Q 862 202 888 184 Q 914 202 940 184 Q 966 202 992 184 Q 1018 202 1044 184 Q 1070 202 1094 184" />
              <!-- Orta kiremit sırası -->
              <path d="M 238 220 Q 266 238 294 220 Q 322 238 350 220 Q 378 238 406 220 Q 434 238 462 220 Q 490 238 518 220 Q 546 238 574 220 Q 602 238 630 220 Q 658 238 686 220 Q 714 238 742 220 Q 770 238 798 220 Q 826 238 854 220 Q 882 238 910 220 Q 938 238 966 220 Q 994 238 1022 220 Q 1050 238 1078 220 Q 1102 236 1122 220" />
            </g>

            <!-- Çatı Alt Saçak Çizgisi -->
            <rect x="208" y="250" width="942" height="14" rx="7" fill="#f7a188" class="ink" stroke-width="3.2" />

            <!-- Çatı Ortası Üçgen Çatı Penceresi (Dormer) ve Çiçek Saksısı -->
            <g transform="translate(632, 174)">
              <!-- Üçgen çatı -->
              <polygon points="0,58 68,4 136,58 124,66 68,20 12,66" fill="#f7a188" class="ink" stroke-width="2.8" />
              <polygon points="18,60 68,20 118,60" fill="#fffdf9" class="ink" stroke-width="2.4" />
              <!-- Küçük kare pencere -->
              <rect x="52" y="34" width="32" height="26" rx="2" fill="#bce6fc" class="ink" stroke-width="2.2" />
              <line x1="68" y1="34" x2="68" y2="60" stroke="#26201c" stroke-width="1.8" />
              <line x1="52" y1="47" x2="84" y2="47" stroke="#26201c" stroke-width="1.8" />
              <!-- Saksı ve çiçekler -->
              <path d="M 38 60 Q 44 48 56 54 Q 68 44 80 54 Q 92 48 98 60 Z" fill="#8fd694" class="ink" stroke-width="2" />
              <circle cx="44" cy="54" r="3.5" fill="#f58ec2" stroke="#26201c" stroke-width="1.4" />
              <circle cx="92" cy="54" r="3.5" fill="#f58ec2" stroke="#26201c" stroke-width="1.4" />
              <polygon points="34,60 102,60 96,74 40,74" fill="#e59a63" class="ink" stroke-width="2.4" />
            </g>

            <!-- Çatı Üzerindeki Turuncu Kedi -->
            <g transform="translate(804, 142)">
              <!-- Kuyruk -->
              <path d="M 6 34 Q -6 24 2 14 Q 8 10 10 18 Q 6 24 12 32" fill="#f5b378" class="ink" stroke-width="2.4" />
              <!-- Kafa ve kulaklar -->
              <path d="M 12 28 L 12 10 L 22 18 L 34 18 L 44 10 L 44 28 Q 46 42 28 42 Q 10 42 12 28 Z" fill="#f5b378" class="ink" stroke-width="2.6" />
              <polygon points="15,15 15,22 21,19" fill="#f9b5d8" />
              <polygon points="41,15 41,22 35,19" fill="#f9b5d8" />
              <circle cx="21" cy="27" r="2.2" fill="#26201c" />
              <circle cx="35" cy="27" r="2.2" fill="#26201c" />
              <path d="M 25 32 Q 28 35 31 32" fill="none" stroke="#26201c" stroke-width="2" stroke-linecap="round" />
              <!-- Ön patiler -->
              <ellipse cx="18" cy="42" rx="6" ry="4" fill="#f5b378" class="ink" stroke-width="2.2" />
              <ellipse cx="38" cy="42" rx="6" ry="4" fill="#f5b378" class="ink" stroke-width="2.2" />
            </g>

            <!-- Çatı Sağındaki Mavi Kuş -->
            <g transform="translate(1018, 150)">
              <path d="M 6 22 Q 4 4 20 6 Q 32 8 34 20 L 44 16 L 38 26 Q 32 34 16 32 Q 6 30 6 22 Z" fill="#8ed0f5" class="ink" stroke-width="2.4" />
              <polygon points="6,14 0,16 6,19" fill="#f7cf63" class="ink" stroke-width="1.8" />
              <circle cx="13" cy="14" r="2" fill="#26201c" />
              <path d="M 18 18 Q 26 16 28 24" fill="none" stroke="#26201c" stroke-width="2" stroke-linecap="round" />
            </g>
          </g>

          <!-- ==================== SAÇAK ALTI IŞIK ZİNCİRLERİ ==================== -->
          <!-- Sol saçak ışıkları -->
          <g stroke="#26201c" stroke-width="2.2">
            <path d="M 224 264 Q 266 294 316 264" fill="none" />
            <circle cx="234" cy="273" r="4" fill="#ffe169" />
            <circle cx="268" cy="281" r="4" fill="#f7a188" />
            <circle cx="302" cy="273" r="4" fill="#ffe169" />

            <!-- Orta-sol saçak ışıkları -->
            <path d="M 616 264 Q 686 306 764 264" fill="none" />
            <circle cx="634" cy="276" r="4" fill="#f7a188" />
            <circle cx="664" cy="286" r="4" fill="#ffe169" />
            <circle cx="696" cy="288" r="4" fill="#f7a188" />
            <circle cx="728" cy="282" r="4" fill="#ffe169" />
            <circle cx="754" cy="272" r="4" fill="#93e2b2" />

            <!-- Sağ saçak ışıkları -->
            <path d="M 1024 264 Q 1084 300 1138 264" fill="none" />
            <circle cx="1044" cy="276" r="4" fill="#93e2b2" />
            <circle cx="1074" cy="284" r="4" fill="#ffe169" />
            <circle cx="1104" cy="282" r="4" fill="#f7a188" />
            <circle cx="1128" cy="272" r="4" fill="#ffe169" />
          </g>

          <!-- ==================== ODA ETİKETLERİ (SARI TABELALAR) ==================== -->
          <!-- 1. BEDROOM Etiketi -->
          <g transform="translate(332, 230)">
            <rect x="0" y="0" width="286" height="46" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="128" y="31" text-anchor="middle" class="room-label-text">BEDROOM</text>
            <!-- Hoparlör ikonu -->
            <g transform="translate(242, 11)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- 2. BATHROOM Etiketi -->
          <g transform="translate(784, 230)">
            <rect x="0" y="0" width="282" height="46" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="124" y="31" text-anchor="middle" class="room-label-text">BATHROOM</text>
            <!-- Hoparlör ikonu -->
            <g transform="translate(238, 11)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- 3. KITCHEN Etiketi -->
          <g transform="translate(336, 464)">
            <rect x="0" y="0" width="280" height="44" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="124" y="30" text-anchor="middle" class="room-label-text">KITCHEN</text>
            <!-- Hoparlör ikonu -->
            <g transform="translate(236, 10)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- 4. LIVING ROOM Etiketi -->
          <g transform="translate(784, 464)">
            <rect x="0" y="0" width="282" height="44" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="124" y="30" text-anchor="middle" class="room-label-text">LIVING ROOM</text>
            <!-- Hoparlör ikonu -->
            <g transform="translate(238, 10)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- Sundurma Üstündeki Küçük Turuncu Kuş -->
          <g transform="translate(1062, 444)">
            <path d="M 4 16 Q 4 4 16 6 Q 24 7 25 15 L 33 12 L 28 20 Q 22 25 11 23 Q 4 21 4 16 Z" fill="#f5b378" class="ink" stroke-width="2.2" />
            <polygon points="4,11 0,13 4,15" fill="#f7cf63" class="ink" stroke-width="1.6" />
            <circle cx="10" cy="11" r="1.6" fill="#26201c" />
          </g>
        </g>
         
         </g>
      </svg>`;

export default function HousePartsGame() {
  const [items, setItems] = useState<GameItem[]>([]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<RoomId | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState(
    "Let's furnish the house! Find the right room for every item."
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("game_items")
        .select("id, name, image_url, room, sort_order")
        .eq("game_slug", "house-parts")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (cancelled) return;

      if (error) {
        console.error(error);
        setError("Could not load game items.");
        setLoading(false);
        return;
      }

      const validRooms: RoomId[] = [
        "bedroom",
        "bathroom",
        "living",
        "kitchen",
      ];

      const validItems = (data ?? []).filter((item) =>
        validRooms.includes(item.room as RoomId)
      ) as GameItem[];

      setItems(validItems);
      setLoading(false);
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, []);

  const remainingItems = items.filter(
    (item) => !placed.includes(item.id)
  );

  const isComplete =
    items.length > 0 && placed.length === items.length;

  const progress = items.length
    ? Math.round((placed.length / items.length) * 100)
    : 0;

  function speak(word: string) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.85;

    window.speechSynthesis.speak(utterance);
  }

  function placeItem(itemId: string, roomId: RoomId) {
    const item = items.find((entry) => entry.id === itemId);

    if (!item || placed.includes(itemId)) return;

    if (item.room === roomId) {
      setPlaced((current) => [...current, itemId]);
      setSelected(null);
      setDraggedItem(null);

      const roomName = rooms.find(
        (room) => room.id === roomId
      )?.name;

      setMessage(
        `Wonderful! ${item.name} belongs in the ${roomName}.`
      );

      speak(item.name);
    } else {
      setMistakes((current) => current + 1);
      setMessage(
        `Almost! Try another room for the ${item.name}.`
      );
      setSelected(null);
      setDraggedItem(null);
    }
  }

  function resetGame() {
    setPlaced([]);
    setSelected(null);
    setDraggedItem(null);
    setDragOver(null);
    setMistakes(0);
    setMessage("A fresh start! Let's furnish the house.");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F1E7]">
        <p className="text-2xl font-black text-[#58745B]">
          Loading House Explorer... 🏡
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F1E7] p-6">
        <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
          <p className="mb-4 text-xl font-black text-[#425A46]">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-[#6F9478] px-5 py-3 font-black text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F1E7] px-4 py-7 text-[#39483B] sm:px-6">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Patrick+Hand&family=Nunito:wght@400;600;700;800;900&display=swap");

        .house-game {
          font-family: "Nunito", sans-serif;
        }

        .palette-box {
          position: relative;
          width: 100%;
          aspect-ratio: 375 / 605;
          background: linear-gradient(145deg, #fffdf7, #f1eadb);
          border: 2px solid #e5dac5;
          border-radius: 25px;
          box-shadow: 0 12px 30px rgba(63, 105, 83, 0.1);
          overflow: hidden;
        }

        .palette-item {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: grab;
          transition: transform 0.18s ease, filter 0.18s ease;
        }

        .palette-item:hover {
          transform: scale(1.08) rotate(-2deg);
          filter: drop-shadow(0 5px 5px rgba(60, 70, 50, 0.18));
          z-index: 15;
        }

        .palette-item:active {
          cursor: grabbing;
        }

        .palette-item.used {
          opacity: 0.16;
          pointer-events: none;
          filter: grayscale(1);
        }

        .palette-item img {
          width: 100%;
          height: auto;
          max-height: 125px;
          object-fit: contain;
          pointer-events: none;
        }

       .house-overlay {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.house-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.house-svg .scene-svg {
  display: block;
  width: 100%;
  height: 100%;
  preserveAspectRatio: xMidYMid meet;
}

        .drop-zone {
  position: absolute;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: center;
  align-content: flex-end;
  gap: 5px;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: 8px;
  transition: background-color 0.2s, outline 0.2s;
  cursor: pointer;
}

.drop-zone.drag-over {
  background: rgba(255, 255, 255, 0.48);
  outline: 3px dashed #6f9478;
  outline-offset: -4px;
}
        /* SVG koordinatlarına göre oda alanları */

        /* Büyütülmüş SVG koordinatlarına göre oda alanları */

/* Dört odanın eşit yerleşim alanları */

/* Oda yerleşim alanları */
.dz-bedroom,
.dz-bathroom,
.dz-kitchen,
.dz-living {
  height: 31.82%;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: center;
  align-content: flex-end;
  gap: 5px;
  padding: 8px;
  overflow: hidden;
  box-sizing: border-box;
}

.dz-bedroom {
  left: 13.11%;
  top: 34.34%;
  width: 36.14%;
}

.dz-bathroom {
  left: 50.85%;
  top: 34.34%;
  width: 32.81%;
}

.dz-kitchen {
  left: 13.11%;
  top: 61.36%;
  width: 36.14%;
}

.dz-living {
  left: 50.85%;
  top: 61.36%;
  width: 32.81%;
}

/* Yerleştirilen görseller */
.placed-item {
  width: 28%;
  height: 65px;
  max-width: 85px;
  object-fit: contain;
  flex: 0 0 28%;
}

          @media (max-width: 960px) {
          .game-scene {
            grid-template-columns: 1fr !important;
          }

          .palette-box {
            max-width: 460px;
            margin: 0 auto;
          }

          .house-column {
            max-width: none;
            margin: 0 auto;
            width: 100%;
          }
        }
      `}</style>

      <div className="house-game mx-auto max-w-[1280px]">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              🏡
            </div>

            <div>
              <p className="text-sm font-black uppercase tracking-[.2em] text-[#A77C4E]">
                EnglishQuest • Play & Learn
              </p>

              <h1 className="text-3xl font-black tracking-tight text-[#49664D] sm:text-4xl">
                House Explorer
              </h1>

              <p className="mt-1 text-sm font-bold text-[#8A8B73] sm:text-base">
                Let's find the perfect place for everything!
              </p>
            </div>
          </div>

          <button
            onClick={resetGame}
            className="rounded-2xl border border-[#DFD5C1] bg-white px-5 py-3 font-black text-[#58745B] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            ↻ Restart
          </button>
        </header>

        <section className="mb-6 rounded-3xl border border-[#E8DECB] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-black text-[#49664D]">
                Your house is coming together!
              </p>

              <p className="text-sm font-bold text-[#8A8B73]">
                {message}
              </p>
            </div>

            <span className="rounded-full bg-[#E4EDDE] px-4 py-2 text-sm font-black text-[#557A59]">
              {placed.length} / {items.length} items
            </span>
          <span className="rounded-full  px-4 py-2 text-sm font-black text-[#557A59]">
             <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#58745B] shadow-sm">
            ⭐ Correct: {placed.length}
          </span>

          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#A77C4E] shadow-sm">
            💡 Tries: {placed.length + mistakes}
          </span>

          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#C36F59] shadow-sm">
            ❌ Mistakes: {mistakes}
          </span>
          </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#EAE4D6]">
            <div
              className="h-full rounded-full bg-linear-to-r from-[#D9B66F] via-[#D99172] to-[#6F9478] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>



          <div
            className="game-scene grid items-stretch gap-5"
            style={{
              gridTemplateColumns: "minmax(290px, 380px) minmax(0, 2fr)",
            }}
          >
          <section>
            {/*<div className="mb-3 flex items-center justify-between px-1">
               <div>
                <h2 className="text-xl font-black text-[#49664D]">
                  Pick an item
                </h2>

                <p className="text-sm font-bold text-[#8A8B73]">
                  Choose something for your house
                </p>
              </div>

              <span className="rounded-full bg-[#E4EDDE] px-3 py-2 text-sm font-black text-[#557A59]">
                {remainingItems.length} left
              </span>
            </div>*/}

            <div className="palette-box">
              <div className="absolute inset-x-0 top-0 h-12 border-b border-[#E8DECB] bg-white/70" />

              <div className="absolute left-4 top-3 z-10 text-xs font-black uppercase tracking-[.18em] text-[#A77C4E]">
                Furniture & objects
              </div>

              {/*<div className="absolute bottom-4 right-4 z-10 rounded-full bg-[#F5E7C7] px-3 py-1 text-xs font-black text-[#A77C4E]">
                {remainingItems.length} to place
              </div>*/}

              {items.map((item) => {
                const position = itemPositions[item.name] ?? {
                  left: "38%",
                  top: "40%",
                  width: "22%",
                };

                const isUsed = placed.includes(item.id);

                return (
                  <div
                    key={item.id}
                    draggable={!isUsed}
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", item.id);
                      setDraggedItem(item.id);
                      setSelected(item.id);
                    }}
                    onDragEnd={() => {
                      setDraggedItem(null);
                      setDragOver(null);
                    }}
                    onClick={() => {
                      if (isUsed) return;

                      setSelected(
                        selected === item.id ? null : item.id
                      );

                      setMessage(
                        `Now choose a room for ${item.name}.`
                      );

                      speak(item.name);
                    }}
                    className={`palette-item ${isUsed ? "used" : ""} ${
                      selected === item.id
                        ? "rounded-xl outline outline-2 outline-[#6F9478] outline-offset-2"
                        : ""
                    }`}
                    style={position}
                    title={item.name}
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        draggable={false}
                      />
                    ) : (
                      <span className="text-5xl">📦</span>
                    )}
                  </div>
                );
              })}
            </div>

           
          </section>

          <section className="house-column h-full min-w-0">
            
            {/*<div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h2 className="text-xl font-black text-[#49664D]">
                  Your little home
                </h2>

                <p className="text-sm font-bold text-[#8A8B73]">
                  Four rooms, one happy house
                </p>
              </div>
            </div>*/}

              <div className="h-full rounded-[28px] border border-[#E8DECB] bg-[#FFFEFA] p-1 shadow-[0_16px_40px_rgba(87,100,70,.10)] sm:p-2">
              <div className="house-overlay">
                <div
                  className="house-svg"
                  dangerouslySetInnerHTML={{
                    __html: HOUSE_SVG,
                  }}
                />

                {rooms.map((room) => {
                  const roomItems = items.filter(
                    (item) =>
                      item.room === room.id &&
                      placed.includes(item.id)
                  );

                  return (
                    <div
                      key={room.id}
                      className={`drop-zone dz-${room.id} ${
                        dragOver === room.id ? "drag-over" : ""
                      }`}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setDragOver(room.id);
                      }}
                      onDragLeave={() => setDragOver(null)}
                      onDrop={(event) => {
                        event.preventDefault();

                        const itemId =
                          event.dataTransfer.getData("text/plain") ||
                          draggedItem;

                        setDragOver(null);

                        if (itemId) {
                          placeItem(itemId, room.id);
                        }
                      }}
                      onClick={() => {
                        if (selected) {
                          placeItem(selected, room.id);
                        }
                      }}
                    >
                      {roomItems.map((item) =>
                        item.image_url ? (
                          <img
                            key={item.id}
                            src={item.image_url}
                            alt={item.name}
                            className="placed-item"
                          />
                        ) : (
                          <span key={item.id} className="text-3xl">
                            📦
                          </span>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

   

        {isComplete && (
          <div className="mt-7 rounded-[28px] border border-[#E8DECB] bg-[#FFFEFA] p-8 text-center shadow-lg">
            <div className="text-6xl">🎉🏡✨</div>

            <h2 className="mt-3 text-3xl font-black text-[#49664D]">
              Amazing work!
            </h2>

            <p className="mt-2 font-bold text-[#8A8B73]">
              You found the perfect room for every item!
            </p>

            <button
              onClick={resetGame}
              className="mt-5 rounded-2xl bg-[#6F9478] px-7 py-3 font-black text-white shadow-md transition hover:-translate-y-1 hover:bg-[#587D61]"
            >
              Play again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
