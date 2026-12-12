
"use client";

import GameImage from "@/components/game/GameImage";

import React from "react";
import "./house-scene.css";
export type RoomId = "bedroom" | "bathroom" | "living" | "kitchen";

export interface GameItem {
  id: string;
  name: string;
  image_url: string | null;
  room: RoomId;
  sort_order: number;
}

export interface Room {
  id: RoomId;
  name: string;
  label: string;
  color: string;
}

interface HouseSceneProps {
  items: GameItem[];
  rooms: Room[];
  placed: string[];
  draggedItem: string | null;
  dragOver: RoomId | null;
  onDragOver: (roomId: RoomId) => void;
  onDragLeave: () => void;
  onDrop: (itemId: string, roomId: RoomId) => void;
  onRoomClick: (roomId: RoomId) => void;
  onRoomPronounce: (label: string) => void;
}

// Keep the original SVG artwork here without changing its room structure.
const HOUSE_SVG = String.raw`  
    <svg class="scene-svg" viewBox="0 0 1408 792" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Paper texture -->
          <pattern id="paperGrain" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="18" r="1" fill="#b9a896" opacity="0.22" />
            <circle cx="42" cy="30" r="1.2" fill="#c7b59f" opacity="0.18" />
            <circle cx="24" cy="48" r="0.9" fill="#9d8d7b" opacity="0.18" />
          </pattern>

          <!-- Roof tile gradient -->
          <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f79f83" />
            <stop offset="100%" stop-color="#ec7f63" />
          </linearGradient>

          <!-- Yellow room labels -->
          <linearGradient id="labelYellow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe66d" />
            <stop offset="100%" stop-color="#f6c634" />
          </linearGradient>

          <!-- Bedroom wall gradient -->
          <linearGradient id="bedroomWall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f3a6d8" />
            <stop offset="35%" stop-color="#e3b6f7" />
            <stop offset="100%" stop-color="#d8befa" />
          </linearGradient>

          <!-- Bathroom wall and tiles -->
          <pattern id="bathTilePattern" width="32" height="22" patternUnits="userSpaceOnUse">
            <rect width="32" height="22" fill="#a8ebe6" />
            <path d="M 32 0 L 0 0 0 22" fill="none" stroke="#6ec7c1" stroke-width="1.5" />
          </pattern>

          <!-- Kitchen floor tiles -->
          <pattern id="kitchenFloorPattern" width="48" height="22" patternUnits="userSpaceOnUse">
            <rect width="48" height="22" fill="#bce8de" />
            <path d="M 48 0 L 0 0 0 22" fill="none" stroke="#6fa89c" stroke-width="1.6" />
          </pattern>

          <!-- Striped living room wall -->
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

        <!-- BACKGROUND -->
        <rect width="1408" height="792" fill="#f8f2e7" />
        <rect width="1408" height="792" fill="url(#paperGrain)" />
<g id="scene-content" transform="translate(-140.8 -79.2) scale(1.2)">
      
        <!-- TOP TITLE: HOUSE of PARTS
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



        <!-- BACKGROUND CLOUDS, STARS AND FLOURISHES -->
        <!-- Left cloud -->
        <g transform="translate(240, 74)">
          <path d="M 14 48 C 0 48, 0 30, 16 28 C 20 12, 42 8, 52 18 C 62 0, 92 2, 96 24 C 114 26, 114 48, 96 48 Z" fill="#e6f5fc" class="ink" stroke-width="2.8" />
          <path d="M 10 42 Q 55 46 102 42" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
        </g>

        <!-- Small right cloud
        <g transform="translate(1050, 44)">
          <path d="M 10 26 C 0 26, 0 14, 12 13 C 16 2, 34 2, 40 12 C 52 12, 54 26, 42 26 Z" fill="#e6f5fc" class="ink" stroke-width="2.6" />
        </g>-->

        <!-- Left star and flourish -->
        <polygon points="232,154 237,165 249,166 240,174 243,186 232,179 221,186 224,174 215,166 227,165" fill="#ffe169" class="ink" stroke-width="2.4" />
        <path d="M 188 504 C 172 508, 174 526, 188 524 C 196 522, 192 512, 184 516 C 174 522, 182 542, 204 540" fill="none" stroke="#26201c" stroke-width="2.6" stroke-linecap="round" />

        <!-- Right stars and curved line -->
        <polygon points="1122,140 1127,151 1139,152 1130,160 1133,172 1122,165 1111,172 1114,160 1105,152 1117,151" fill="#ffe169" class="ink" stroke-width="2.4" />
        <path d="M 1148 190 C 1138 196, 1144 214, 1158 210 C 1166 208, 1162 200, 1156 204 C 1148 210, 1154 230, 1168 226 C 1176 224, 1172 216, 1166 220 C 1158 226, 1164 244, 1176 246" fill="none" stroke="#26201c" stroke-width="2.6" stroke-linecap="round" />
        <polygon points="1138,326 1142,334 1151,335 1144,341 1146,350 1138,345 1130,350 1132,341 1125,335 1134,334" fill="#ffe169" class="ink" stroke-width="2.2" />
        <polygon points="1172,350 1176,358 1185,359 1178,365 1180,374 1172,369 1164,374 1166,365 1159,359 1168,358" fill="#ffe169" class="ink" stroke-width="2.2" />
        <polygon points="1150,412 1155,422 1166,423 1158,430 1160,441 1150,435 1140,441 1142,430 1134,423 1145,422" fill="#ffe169" class="ink" stroke-width="2.4" />

        <!-- GROUND AND GRASS LINE -->
        <path d="M 180 738 Q 204 734 210 742 L 240 742 L 244 736 L 248 742 L 1112 742 L 1116 736 L 1120 742 L 1165 742 Q 1185 734 1210 738" fill="none" stroke="#26201c" stroke-width="2.8" stroke-linecap="round" />

        <!-- LOWER LEFT BUSH AND BRICKS -->
        <g id="left-bush">
          <path d="M 182 738 Q 186 716 202 716 Q 206 692 228 692 Q 240 692 242 706 L 242 738 Z" fill="#9cd96c" class="ink" stroke-width="2.8" />
          <circle cx="212" cy="718" r="3" fill="none" stroke="#26201c" stroke-width="1.8" />
          <circle cx="226" cy="712" r="2.5" fill="none" stroke="#26201c" stroke-width="1.8" />
          <!-- Small wall bricks -->
          <rect x="242" y="700" width="14" height="8" rx="1.5" fill="#f7a886" class="ink" stroke-width="2" />
          <rect x="242" y="714" width="18" height="9" rx="1.5" fill="#f7a886" class="ink" stroke-width="2" />
        </g>

       

        <!-- MAIN HOUSE STRUCTURE -->
        <g id="main-house">
          <!-- Left exterior drainpipe -->
          <g id="drain-pipe">
            <path d="M 242 354 L 228 354 Q 218 354 218 366 L 218 510 Q 218 522 228 522 L 242 522" fill="none" stroke="#26201c" stroke-width="11" stroke-linecap="round" />
            <path d="M 242 354 L 228 354 Q 218 354 218 366 L 218 510 Q 218 522 228 522 L 242 522" fill="none" stroke="#cbd6de" stroke-width="5.5" stroke-linecap="round" />
            <!-- Pipe clamps -->
            <rect x="212" y="388" width="12" height="5" rx="1.5" fill="#9fb0bc" class="ink" stroke-width="1.8" />
            <rect x="212" y="482" width="12" height="5" rx="1.5" fill="#9fb0bc" class="ink" stroke-width="1.8" />
          </g>

          <!-- White exterior wall frame -->
          <rect x="242" y="264" width="874" height="474" rx="4" fill="#fffdf9" class="ink" stroke-width="3.6" />

          <!-- ==================== 1. BEDROOM (upper left) ==================== -->
          <g id="room-bedroom">
            <g clip-path="url(#clipBedroom)">
              <!-- Back wall -->
              <rect x="266" y="272" width="424" height="188" fill="url(#bedroomWall)" />
              <!-- Left sloped ceiling wall (perspective) -->
              <polygon points="266,272 412,272 396,312 396,422 266,458" fill="#ea9ed4" class="ink" stroke-width="2.4" />
              <polygon points="266,272 412,272 396,312 266,348" fill="#df88c6" class="ink" stroke-width="2.4" />
              <!-- Left roof window -->
              <polygon points="306,282 366,276 352,306 292,314" fill="#bce6fc" class="ink" stroke-width="2.4" />
              <line x1="336" y1="279" x2="322" y2="310" stroke="#26201c" stroke-width="2" />
              <line x1="299" y1="298" x2="359" y2="291" stroke="#26201c" stroke-width="2" />

              <!-- Curtained window on the back wall -->
              <g transform="translate(428, 286)">
                <rect x="10" y="0" width="96" height="84" rx="3" fill="#fffdf9" class="ink" stroke-width="2.4" />
                <rect x="16" y="6" width="84" height="72" fill="#bce6fc" class="ink" stroke-width="2" />
                <line x1="58" y1="6" x2="58" y2="78" stroke="#26201c" stroke-width="2.2" />
                <line x1="16" y1="48" x2="100" y2="48" stroke="#26201c" stroke-width="2.2" />
                <!-- Curtains -->
                <path d="M 6 -4 L 36 -4 L 30 56 L 36 86 Q 18 92 2 86 L 10 56 Z" fill="#f9b5d8" class="ink" stroke-width="2.4" />
                <path d="M 80 -4 L 110 -4 L 106 56 L 114 86 Q 98 92 80 86 L 86 56 Z" fill="#f9b5d8" class="ink" stroke-width="2.4" />
                <!-- Curtain ties -->
                <rect x="8" y="54" width="22" height="6" rx="2" fill="#f58ec2" class="ink" stroke-width="1.8" />
                <rect x="86" y="54" width="22" height="6" rx="2" fill="#f58ec2" class="ink" stroke-width="1.8" />
              </g>

              <!-- Right door (perspective) -->
              <polygon points="656,272 690,272 690,458 656,422" fill="#e8b896" class="ink" stroke-width="2.4" />
              <polygon points="664,294 684,288 684,442 664,422" fill="#f2c9ab" class="ink" stroke-width="2" />
              <ellipse cx="670" cy="368" rx="2.5" ry="4" fill="#ffe169" stroke="#26201c" stroke-width="1.5" />

              <!-- Wooden floor -->
              <polygon points="396,422 656,422 690,458 266,458" fill="#f6c78e" class="ink" stroke-width="2.4" />
              <line x1="354" y1="434" x2="668" y2="434" stroke="#d99f5b" stroke-width="1.5" />
              <line x1="312" y1="446" x2="680" y2="446" stroke="#d99f5b" stroke-width="1.5" />

              <!-- Purple and pink patterned rug -->
              <g>
                <polygon points="394,428 614,428 644,452 362,452" fill="#c98ef2" class="ink" stroke-width="2.2" />
                <polygon points="410,432 598,432 622,448 384,448" fill="#f5a8d8" stroke="#9b5ec7" stroke-width="1.6" />
                <polygon points="504,434 552,440 504,446 456,440" fill="#c98ef2" stroke="#9b5ec7" stroke-width="1.6" />
              </g>

              <!-- Ceiling star decorations -->
              <g stroke="#26201c" stroke-width="1.6">
                <line x1="484" y1="272" x2="484" y2="286" />
                <polygon points="484,284 487,290 494,291 489,295 490,302 484,298 478,302 479,295 474,291 481,290" fill="#ffe169" />

                <line x1="538" y1="272" x2="538" y2="294" />
                <polygon points="538,292 542,300 551,301 544,307 546,316 538,311 530,316 532,307 525,301 534,300" fill="#ffe169" />

                <line x1="590" y1="272" x2="590" y2="300" />
                <polygon points="590,298 594,306 603,307 596,313 598,322 590,317 582,322 584,313 577,307 586,306" fill="#ffe169" />
              </g>
            </g>
            <!-- Room outer frame -->
            <rect x="266" y="272" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== 2. BATHROOM (upper right) ==================== -->
          <g id="room-bathroom">
            <g clip-path="url(#clipBathroom)">
              <!-- Upper wall -->
              <rect x="716" y="272" width="378" height="188" fill="#bceee9" />
              <!-- Lower tiled wall -->
              <rect x="752" y="346" width="306" height="76" fill="url(#bathTilePattern)" class="ink" stroke-width="2" />
              <!-- Left and right walls (perspective) -->
              <polygon points="716,272 752,272 752,422 716,458" fill="#9ae0d9" class="ink" stroke-width="2.4" />
              <polygon points="1058,272 1094,272 1094,458 1058,422" fill="#9ae0d9" class="ink" stroke-width="2.4" />
              <!-- Bathroom window -->
              <g transform="translate(838, 286)">
                <rect x="0" y="0" width="58" height="48" rx="3" fill="#f7c89c" class="ink" stroke-width="2.4" />
                <rect x="6" y="6" width="46" height="36" fill="#e3f7ff" class="ink" stroke-width="2" />
                <line x1="6" y1="24" x2="52" y2="24" stroke="#26201c" stroke-width="2.2" />
              </g>
              <!-- Soap bubbles -->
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
              <!-- Bathroom floor -->
              <polygon points="752,422 1058,422 1094,458 716,458" fill="#aee8e1" class="ink" stroke-width="2.4" />
            </g>
            <!-- Room outer frame -->
            <rect x="716" y="272" width="378" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== 3. KITCHEN (lower left) ==================== -->
          <g id="room-kitchen">
            <g clip-path="url(#clipKitchen)">
              <!-- Blue back wall -->
              <rect x="336" y="486" width="318" height="188" fill="#a8d8f8" class="ink" stroke-width="2.2" />
              <!-- Left and right walls -->
              <polygon points="266,486 336,486 336,674 266,738" fill="#8ec7f0" class="ink" stroke-width="2.4" />
              <polygon points="654,486 690,486 690,738 654,674" fill="#8ec7f0" class="ink" stroke-width="2.4" />
              <!-- Upper green kitchen cupboards -->
              <g transform="translate(270, 502)">
                <rect x="0" y="0" width="144" height="68" rx="4" fill="#8fd694" class="ink" stroke-width="2.8" />
                <line x1="72" y1="0" x2="72" y2="68" stroke="#26201c" stroke-width="2.6" />
                <rect x="8" y="8" width="56" height="52" rx="2" fill="none" stroke="#26201c" stroke-width="1.8" />
                <rect x="80" y="8" width="56" height="52" rx="2" fill="none" stroke="#26201c" stroke-width="1.8" />
                <ellipse cx="64" cy="36" rx="2.5" ry="4" fill="#ffe169" stroke="#26201c" stroke-width="1.6" />
                <ellipse cx="80" cy="36" rx="2.5" ry="4" fill="#ffe169" stroke="#26201c" stroke-width="1.6" />
              </g>
              <!-- Square-tiled kitchen floor -->
              <polygon points="336,674 654,674 690,738 266,738" fill="url(#kitchenFloorPattern)" class="ink" stroke-width="2.6" />
            </g>
            <!-- Room outer frame -->
            <rect x="266" y="486" width="424" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== 4. LIVING ROOM (lower right) ==================== -->
          <g id="room-living">
            <g clip-path="url(#clipLiving)">
              <!-- Striped orange and yellow back wall -->
              <rect x="716" y="486" width="378" height="196" fill="url(#livingWallStripes)" />
              <!-- Baseboard line -->
              <line x1="716" y1="670" x2="1094" y2="670" stroke="#26201c" stroke-width="2.2" />
              <!-- Right white glazed door -->
              <g transform="translate(976, 514)">
                <rect x="0" y="0" width="96" height="168" rx="3" fill="#f7f2e6" class="ink" stroke-width="2.8" />
                <rect x="14" y="16" width="68" height="86" fill="#bce6fc" class="ink" stroke-width="2.2" />
                <!-- Door glass panes -->
                <line x1="48" y1="16" x2="48" y2="102" stroke="#26201c" stroke-width="2.2" />
                <line x1="14" y1="45" x2="82" y2="45" stroke="#26201c" stroke-width="2.2" />
                <line x1="14" y1="74" x2="82" y2="74" stroke="#26201c" stroke-width="2.2" />
                <!-- Door handle -->
                <circle cx="8" cy="96" r="3.5" fill="#ffe169" stroke="#26201c" stroke-width="1.8" />
              </g>
              <!-- Wooden living room floor -->
              <rect x="716" y="682" width="378" height="56" fill="#f5be82" class="ink" stroke-width="2.4" />
              <line x1="716" y1="704" x2="1094" y2="704" stroke="#d99652" stroke-width="1.6" />
              <line x1="716" y1="722" x2="1094" y2="722" stroke="#d99652" stroke-width="1.6" />

              <!-- Purple and pink living room rug -->
              <g>
                <polygon points="814,692 1018,692 1044,732 788,732" fill="#c98ef2" class="ink" stroke-width="2.2" />
                <polygon points="830,698 1002,698 1022,726 810,726" fill="#f5a8d8" stroke="#9b5ec7" stroke-width="1.6" />
                <polygon points="916,700 968,712 916,724 864,712" fill="#c98ef2" stroke="#9b5ec7" stroke-width="1.6" />
              </g>
            </g>
            <!-- Room outer frame -->
            <rect x="716" y="486" width="378" height="252" fill="none" class="ink" stroke-width="3.2" />
          </g>

          <!-- ==================== ROOF AND TILE DETAILS ==================== -->
          <g id="house-roof">
            <!-- Small upper-left sprout -->
            <path d="M 326 150 Q 320 138 330 142 Q 338 136 336 150 Z" fill="#f7cf63" class="ink" stroke-width="2.2" />

            <!-- Right chimney -->
            <g transform="translate(932, 105)">
              <rect x="4" y="10" width="44" height="36" fill="#f39378" class="ink" stroke-width="2.8" />
              <rect x="0" y="4" width="52" height="10" rx="3" fill="#f8ac94" class="ink" stroke-width="2.8" />
              <!-- Brick lines -->
              <line x1="4" y1="22" x2="48" y2="22" stroke="#26201c" stroke-width="2" />
              <line x1="4" y1="34" x2="48" y2="34" stroke="#26201c" stroke-width="2" />
              <line x1="26" y1="14" x2="26" y2="22" stroke="#26201c" stroke-width="2" />
              <line x1="16" y1="22" x2="16" y2="34" stroke="#26201c" stroke-width="2" />
              <line x1="36" y1="22" x2="36" y2="34" stroke="#26201c" stroke-width="2" />
            </g>

            <!-- Main trapezoidal roof -->
            <polygon points="282,150 1076,150 1148,254 210,254" fill="url(#roofGrad)" class="ink" stroke-width="3.6" />
            <!-- Upper ridge line -->
            <rect x="278" y="146" width="802" height="8" rx="4" fill="#f8b29b" class="ink" stroke-width="2.8" />

            <!-- Wavy tile rows -->
            <g stroke="#26201c" stroke-width="2.4" fill="none">
              <!-- Upper tile row -->
              <path d="M 264 184 Q 290 202 316 184 Q 342 202 368 184 Q 394 202 420 184 Q 446 202 472 184 Q 498 202 524 184 Q 550 202 576 184 Q 602 202 628 184 Q 654 202 680 184 Q 706 202 732 184 Q 758 202 784 184 Q 810 202 836 184 Q 862 202 888 184 Q 914 202 940 184 Q 966 202 992 184 Q 1018 202 1044 184 Q 1070 202 1094 184" />
              <!-- Middle tile row -->
              <path d="M 238 220 Q 266 238 294 220 Q 322 238 350 220 Q 378 238 406 220 Q 434 238 462 220 Q 490 238 518 220 Q 546 238 574 220 Q 602 238 630 220 Q 658 238 686 220 Q 714 238 742 220 Q 770 238 798 220 Q 826 238 854 220 Q 882 238 910 220 Q 938 238 966 220 Q 994 238 1022 220 Q 1050 238 1078 220 Q 1102 236 1122 220" />
            </g>

            <!-- Lower eaves line -->
            <rect x="208" y="250" width="942" height="14" rx="7" fill="#f7a188" class="ink" stroke-width="3.2" />

            <!-- Central dormer and flower pot -->
            <g transform="translate(632, 174)">
              <!-- Triangular roof -->
              <polygon points="0,58 68,4 136,58 124,66 68,20 12,66" fill="#f7a188" class="ink" stroke-width="2.8" />
              <polygon points="18,60 68,20 118,60" fill="#fffdf9" class="ink" stroke-width="2.4" />
              <!-- Small square window -->
              <rect x="52" y="34" width="32" height="26" rx="2" fill="#bce6fc" class="ink" stroke-width="2.2" />
              <line x1="68" y1="34" x2="68" y2="60" stroke="#26201c" stroke-width="1.8" />
              <line x1="52" y1="47" x2="84" y2="47" stroke="#26201c" stroke-width="1.8" />
              <!-- Pot and flowers -->
              <path d="M 38 60 Q 44 48 56 54 Q 68 44 80 54 Q 92 48 98 60 Z" fill="#8fd694" class="ink" stroke-width="2" />
              <circle cx="44" cy="54" r="3.5" fill="#f58ec2" stroke="#26201c" stroke-width="1.4" />
              <circle cx="92" cy="54" r="3.5" fill="#f58ec2" stroke="#26201c" stroke-width="1.4" />
              <polygon points="34,60 102,60 96,74 40,74" fill="#e59a63" class="ink" stroke-width="2.4" />
            </g>

            <!-- Orange cat on the roof -->
            <g transform="translate(804, 142)">
              <!-- Tail -->
              <path d="M 6 34 Q -6 24 2 14 Q 8 10 10 18 Q 6 24 12 32" fill="#f5b378" class="ink" stroke-width="2.4" />
              <!-- Head and ears -->
              <path d="M 12 28 L 12 10 L 22 18 L 34 18 L 44 10 L 44 28 Q 46 42 28 42 Q 10 42 12 28 Z" fill="#f5b378" class="ink" stroke-width="2.6" />
              <polygon points="15,15 15,22 21,19" fill="#f9b5d8" />
              <polygon points="41,15 41,22 35,19" fill="#f9b5d8" />
              <circle cx="21" cy="27" r="2.2" fill="#26201c" />
              <circle cx="35" cy="27" r="2.2" fill="#26201c" />
              <path d="M 25 32 Q 28 35 31 32" fill="none" stroke="#26201c" stroke-width="2" stroke-linecap="round" />
              <!-- Front paws -->
              <ellipse cx="18" cy="42" rx="6" ry="4" fill="#f5b378" class="ink" stroke-width="2.2" />
              <ellipse cx="38" cy="42" rx="6" ry="4" fill="#f5b378" class="ink" stroke-width="2.2" />
            </g>

            <!-- Blue bird on the right roof -->
            <g transform="translate(1018, 150)">
              <path d="M 6 22 Q 4 4 20 6 Q 32 8 34 20 L 44 16 L 38 26 Q 32 34 16 32 Q 6 30 6 22 Z" fill="#8ed0f5" class="ink" stroke-width="2.4" />
              <polygon points="6,14 0,16 6,19" fill="#f7cf63" class="ink" stroke-width="1.8" />
              <circle cx="13" cy="14" r="2" fill="#26201c" />
              <path d="M 18 18 Q 26 16 28 24" fill="none" stroke="#26201c" stroke-width="2" stroke-linecap="round" />
            </g>
          </g>

          <!-- ==================== LIGHT STRINGS UNDER THE EAVES ==================== -->
          <!-- Left eaves lights -->
          <g stroke="#26201c" stroke-width="2.2">
            <path d="M 224 264 Q 266 294 316 264" fill="none" />
            <circle cx="234" cy="273" r="4" fill="#ffe169" />
            <circle cx="268" cy="281" r="4" fill="#f7a188" />
            <circle cx="302" cy="273" r="4" fill="#ffe169" />

            <!-- Centre-left eaves lights -->
            <path d="M 616 264 Q 686 306 764 264" fill="none" />
            <circle cx="634" cy="276" r="4" fill="#f7a188" />
            <circle cx="664" cy="286" r="4" fill="#ffe169" />
            <circle cx="696" cy="288" r="4" fill="#f7a188" />
            <circle cx="728" cy="282" r="4" fill="#ffe169" />
            <circle cx="754" cy="272" r="4" fill="#93e2b2" />

            <!-- Right eaves lights -->
            <path d="M 1024 264 Q 1084 300 1138 264" fill="none" />
            <circle cx="1044" cy="276" r="4" fill="#93e2b2" />
            <circle cx="1074" cy="284" r="4" fill="#ffe169" />
            <circle cx="1104" cy="282" r="4" fill="#f7a188" />
            <circle cx="1128" cy="272" r="4" fill="#ffe169" />
          </g>

          <!-- ==================== ROOM LABELS (YELLOW SIGNS) ==================== -->
          <!-- 1. BEDROOM label -->
          <g transform="translate(332, 230)">
            <rect x="0" y="0" width="286" height="46" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="128" y="31" text-anchor="middle" class="room-label-text">BEDROOM</text>
            <!-- Speaker icon -->
            <g transform="translate(242, 11)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- 2. BATHROOM label -->
          <g transform="translate(784, 230)">
            <rect x="0" y="0" width="282" height="46" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="124" y="31" text-anchor="middle" class="room-label-text">BATHROOM</text>
            <!-- Speaker icon -->
            <g transform="translate(238, 11)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- 3. KITCHEN label -->
          <g transform="translate(336, 464)">
            <rect x="0" y="0" width="280" height="44" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="124" y="30" text-anchor="middle" class="room-label-text">KITCHEN</text>
            <!-- Speaker icon -->
            <g transform="translate(236, 10)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- 4. LIVING ROOM label -->
          <g transform="translate(784, 464)">
            <rect x="0" y="0" width="282" height="44" rx="8" fill="url(#labelYellow)" class="ink" stroke-width="3.2" />
            <text x="124" y="30" text-anchor="middle" class="room-label-text">LIVING ROOM</text>
            <!-- Speaker icon -->
            <g transform="translate(238, 10)">
              <polygon points="0,8 8,8 16,1 16,23 8,16 0,16" fill="#26201c" />
              <path d="M 20 7 Q 25 12 20 17" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
              <path d="M 24 3 Q 31 12 24 21" fill="none" stroke="#26201c" stroke-width="2.4" stroke-linecap="round" />
            </g>
          </g>

          <!-- Small orange bird above the porch -->
          <g transform="translate(1062, 444)">
            <path d="M 4 16 Q 4 4 16 6 Q 24 7 25 15 L 33 12 L 28 20 Q 22 25 11 23 Q 4 21 4 16 Z" fill="#f5b378" class="ink" stroke-width="2.2" />
            <polygon points="4,11 0,13 4,15" fill="#f7cf63" class="ink" stroke-width="1.6" />
            <circle cx="10" cy="11" r="1.6" fill="#26201c" />
          </g>
        </g>
         
         </g>
      </svg>`;


const ADJUSTED_HOUSE_SVG = HOUSE_SVG
  // Extend the upper room clipping areas and frames upward.
  .replaceAll(
    'x="266" y="272" width="424" height="252"',
    'x="266" y="234" width="424" height="252"'
  )
  .replaceAll(
    'x="716" y="272" width="424" height="252"',
    'x="716" y="234" width="424" height="252"'
  )
  .replaceAll(
    'x="716" y="272" width="378" height="252"',
    'x="716" y="234" width="378" height="252"'
  )

  // Stretch the bedroom interior upward while keeping its bottom edge fixed.
  .replace(
    '<g clip-path="url(#clipBedroom)">',
    '<g clip-path="url(#clipBedroom)"><g transform="translate(0 458) scale(1 1.204301) translate(0 -458)">'
  )
  .replace(
    '</g>\n            <!-- Room outer frame -->\n            <rect x="266" y="234" width="424" height="252"',
    '</g></g>\n            <!-- Room outer frame -->\n            <rect x="266" y="234" width="424" height="252"'
  )

  // Stretch the bathroom interior upward while keeping its bottom edge fixed.
  .replace(
    '<g clip-path="url(#clipBathroom)">',
    '<g clip-path="url(#clipBathroom)"><g transform="translate(0 458) scale(1 1.204301) translate(0 -458)">'
  )
  .replace(
    '</g>\n            <!-- Room outer frame -->\n            <rect x="716" y="234" width="378" height="252"',
    '</g></g>\n            <!-- Room outer frame -->\n            <rect x="716" y="234" width="378" height="252"'
  )

  // Extend the main house frame upward without changing its bottom edge.
  .replace(
    '<rect x="242" y="264" width="874" height="474"',
    '<rect x="242" y="226" width="874" height="512"'
  )

  // Move the roof and its details upward.
  .replace(
    '<g id="house-roof">',
    '<g id="house-roof" transform="translate(0 -38)">'
  )

  // Move the eaves lights upward with the roof.
  .replace(
    '<g stroke="#26201c" stroke-width="2.2">',
    '<g transform="translate(0 -38)" stroke="#26201c" stroke-width="2.2">'
  )

  // Move the upper room labels upward.
  .replace(
    'transform="translate(332, 230)"',
    'transform="translate(332, 192)"'
  )
  .replace(
    'transform="translate(784, 230)"',
    'transform="translate(784, 192)"'
  );


const ITEM_POSITIONS: Record<
  string,
  { left: string; top: string; width: string; height: string }
> = {
  // Bedroom
  Bed: {
    left: "6%",
    top: "45%",
    width: "48%",
    height: "53%",
  },
  
    "Desk lamp": {
    left: "-8%",
    top: "52%",
    width: "25%",
    height: "40%",
    },
    Wardrobe: {
    left: "63%",
    top: "12%",
    width: "38%",
    height: "75%",
    },

    Mirror: {
    left: "40%",
    top: "41%",
    width: "30%",
    height: "35%",
    },
    Toilet: {
    left: "5%",
    top: "43%",
    width: "40%",
    height: "50%",
    },
    Shower: {
    left: "68%",
    top: "5%",
    width: "55%",
    height: "85%",
    },

    Sofa: {
    left: "1%",
    top: "38%",
    width: "58%",
    height: "55%",
    },
    Television: {
    left: "45%",
    top: "35%",
    width: "53%",
    height: "48%",
    },
    Plant: {
    left: "102%",
    top: "37%",
    width: "30%",
    height: "50%",
    },
    Sink: {
    left: "0",
    top: "3%",
    width: "42%",
    height: "90%",
    },
    Oven: {
    left: "40%",
    top: "35%",
    width: "33%",
    height: "55%",
    },
    Fridge: {
    left: "65%",
    top: "18%",
    width: "43%",
    height: "60%",
    },
};

function getItemPosition(itemName: string) {
  const position = ITEM_POSITIONS[itemName] ?? {
    left: "35%",
    top: "35%",
    width: "30%",
    height: "40%",
  };

  // Responsive overrides remain in CSS so desktop coordinates stay unchanged.
  return {
    left: `var(--house-item-left, ${position.left})`,
    top: `var(--house-item-top, ${position.top})`,
    width: `var(--house-item-width, ${position.width})`,
    height: `var(--house-item-height, ${position.height})`,
  };
}

// Match the adjusted SVG's original coordinates, not the furniture layout boxes.
// The two upper floors end at y=458; the lower floors end at y=738.
const ROOM_CONTROLS: Record<RoomId, {
  interior: { x: number; y: number; width: number; height: number };
  label: { x: number; y: number; width: number; height: number };
}> = {
  bedroom: {
    interior: { x: 269, y: 241, width: 418, height: 214 },
    label: { x: 332, y: 192, width: 286, height: 46 },
  },
  bathroom: {
    interior: { x: 719, y: 241, width: 372, height: 214 },
    label: { x: 784, y: 192, width: 282, height: 46 },
  },
  kitchen: {
    interior: { x: 269, y: 511, width: 418, height: 224 },
    label: { x: 336, y: 464, width: 280, height: 44 },
  },
  living: {
    interior: { x: 719, y: 511, width: 372, height: 224 },
    label: { x: 784, y: 464, width: 282, height: 44 },
  },
};

export default function HouseScene({
  items,
  rooms,
  placed,
  draggedItem,
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onRoomClick,
  onRoomPronounce,
}: HouseSceneProps) {
  const placedItems = items.filter((item) =>
    placed.includes(item.id)
  );

  const handleDrop = (
    event: React.DragEvent<HTMLButtonElement>,
    roomId: RoomId
  ) => {
    event.preventDefault();
    onDragLeave();

    const itemId =
      event.dataTransfer.getData("text/plain") || draggedItem;

    if (itemId) {
      onDrop(itemId, roomId);
    }
  };

  return (
    <div className="house-scene">
      <div className="house-scene-inner">
        <div
          className="house-artwork"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: ADJUSTED_HOUSE_SVG }}
        />

        {/* Furniture keeps the approved positioning independently of hit targets. */}
        {rooms.map((room) => (
          <div
            key={room.id}
            className={`house-drop-zone zone-${room.id}`}
            aria-hidden="true"
          >
            {placedItems
              .filter((item) => item.room === room.id)
              .map((item) => (
                <div
                  key={item.id}
                  className="house-placed-item"
                  data-item-name={item.name}
                  style={getItemPosition(item.name)}
                >
                  {item.image_url && (
                    <GameImage
                      src={item.image_url}
                      fill
                      sizes="(max-width: 960px) 30vw, 240px"
                      loading="eager"
                      alt={item.name}
                      draggable={false}
                    />
                  )}
                </div>
              ))}
          </div>
        ))}

        {/* The overlay shares the artwork's viewport, crop and inner transform. */}
        <div className="house-artwork house-interaction">
          <svg className="scene-svg" viewBox="0 0 1408 792">
            <g transform="translate(-140.8 -79.2) scale(1.2)">
              {rooms.map((room) => (
                <foreignObject key={room.id} {...ROOM_CONTROLS[room.id].interior}>
                  <button
                    type="button"
                    className={`house-room-control ${dragOver === room.id ? "drag-over" : ""}`}
                    data-room={room.id}
                    aria-label={`Place item in ${room.label}`}
                    onDragOver={(event) => {
                      event.preventDefault();
                      onDragOver(room.id);
                    }}
                    onDragLeave={onDragLeave}
                    onDrop={(event) => handleDrop(event, room.id)}
                    onClick={() => onRoomClick(room.id)}
                  />
                </foreignObject>
              ))}
              {rooms.map((room) => (
                <foreignObject key={room.id} {...ROOM_CONTROLS[room.id].label}>
                  <button
                    type="button"
                    className="house-room-label-control"
                    data-room={room.id}
                    aria-label={`Listen to ${room.label}`}
                    onClick={() => onRoomPronounce(room.label)}
                  />
                </foreignObject>
              ))}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
