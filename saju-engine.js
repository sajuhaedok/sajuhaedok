/*!
 * saju-engine.js — 사주 공수서 로컬 만세력 엔진 (v2)
 * ------------------------------------------------------------------
 * · 음력→양력: korean-lunar-calendar 0.4.0 (한국천문연구원 음양력 자료, MIT) 알고리즘 포팅
 * · 24절기 절입 시각: lunar-javascript 1.7.9 (MIT) 천문 계산값(중국 표준시) → 한국 표준시(KST, UTC+9)로 +1시간 보정
 * · 년주: 입춘 시각 기준 / 월주: 24절기 節(절입) 시각 기준 / 일주: 자정(00:00) 기준(조자시) / 시주: 2시간 단위 12지시
 * · 진태양시(출생지 경도) 보정은 하지 않음. 1940~2015 입력 범위, 한국 표준시 고정(역사적 서머타임 미반영).
 * · 신살: 12신살(연지·일지 기준), 양인살(음간 포함 확장 조견표), 현침살(전통 6글자 2자 이상),
 *        원진·귀문·충·형(지지 쌍), 귀인(일간 기준: 천을·태극·문창·학당)
 * · 외부 서버/API 없음. 이 파일과 lunar.js 만으로 오프라인 동작.
 * ------------------------------------------------------------------
 * 아래 KLC_DATA 는 korean-lunar-calendar(MIT) 의 KOREAN_LUNAR_DATA 를 그대로 옮긴 것.
 */
(function (root) {
  'use strict';

  const KLC_DATA = [
  0x82c60a57,0x82fec52b,0x82c40d2a,0x82c60d55,0xc30095ad,0x82c4056a,0x82c6096d,0x830054dd,0xc2c404ad,0x82c40a4d,
  0x83002e4d,0x82c40b26,0xc300ab56,0x82c60ad5,0x82c4035a,0x8300697a,0xc2c6095b,0x82c4049b,0x83004a9b,0x82c40a4b,
  0xc301caa5,0x82c406aa,0x82c60ad5,0x830092dd,0xc2c402b5,0x82c60957,0x82fe54ae,0x82c60c97,0xc2c4064b,0x82ff254a,
  0x82c60da9,0x8300a6b6,0xc2c6066d,0x82c4026e,0x8301692e,0x82c4092e,0xc2c40c96,0x83004d95,0x82c40d4a,0x8300cd69,
  0xc2c40b58,0x82c80d6b,0x8301926b,0x82c4025d,0xc2c4092b,0x83005aab,0x82c40a95,0x82c40b4a,0xc3021eab,0x82c402d5,
  0x8301b55a,0x82c604bb,0xc2c4025b,0x83007537,0x82c4052b,0x82c40695,0xc3003755,0x82c406aa,0x8303cab5,0x82c40275,
  0xc2c404b6,0x83008a5e,0x82c40a56,0x82c40d26,0xc3005ea6,0x82c60d55,0x82c405aa,0x83001d6a,0xc2c6096d,0x8300b4af,
  0x82c4049d,0x82c40a4d,0xc3007d2d,0x82c40aa6,0x82c60b55,0x830045d5,0xc2c4035a,0x82c6095d,0x83011173,0x82c4045b,
  0xc3009a4f,0x82c4064b,0x82c40aa5,0x83006b69,0xc2c606b5,0x82c402da,0x83002ab6,0x82c60937,0xc2fec497,0x82c60c97,
  0x82c4064b,0x82fe86aa,0xc2c60da5,0x82c405b4,0x83034a6d,0x82c402ae,0xc2c40e61,0x83002d2e,0x82c40c96,0x83009d4d,
  0x82c40d4a,0x82c60d65,0x83016595,0x82c6055d,0xc2c4026d,0x83002a5d,0x82c4092b,0x8300aa97,0xc2c40a95,0x82c40b4a,
  0x83008b5a,0x82c60ad5,0xc2c6055b,0x830042b7,0x82c40457,0x82c4052b,0xc3001d2b,0x82c40695,0x8300972d,0x82c405aa,
  0xc2c60ab5,0x830054ed,0x82c404b6,0x82c60a57,0xc2ff344e,0x82c40d26,0x8301be92,0x82c60d55,0xc2c405aa,0x830089ba,
  0x82c6096d,0x82c404ae,0xc3004a9d,0x82c40a4d,0x82c40d25,0x83002f25,0xc2c40b54,0x8303ad69,0x82c402da,0x82c6095d,
  0xc301649b,0x82c4049b,0x82c40a4b,0x83004b4b,0xc2c406a5,0x8300bb53,0x82c406b4,0x82c60ab6,0xc3018956,0x82c60997,
  0x82c40497,0x83004697,0xc2c4054b,0x82fec6a5,0x82c60da5,0x82c405ac,0xc303aab5,0x82c4026e,0x82c4092e,0x83006cae,
  0xc2c40c96,0x82c40d4a,0x83002f4a,0x82c60d55,0xc300b56b,0x82c6055b,0x82c4025d,0x8300793d,0xc2c40927,0x82c40a95,
  0x83015d15,0x82c40b4a,0xc2c60b55,0x830112d5,0x82c604db,0x82fe925e,0xc2c60a57,0x82c4052b,0x83006aab,0x82c40695,
  0xc2c406aa,0x83003baa,0x82c60ab5,0x8300b4b7,0xc2c404ae,0x82c60a57,0x82fe752e,0x82c40d26,0xc2c60e93,0x830056d5,
  0x82c405aa,0x82c609b5,0xc300256d,0x82c404ae,0x8301aa4d,0x82c40a4d,0xc2c40d26,0x83006d65,0x82c40b52,0x82c60d6a,
  0xc30026da,0x82c6095d,0x8301c49d,0x82c4049b,0xc2c40a4b,0x83008aab,0x82c406a5,0x82c40b54,0xc3004bb4,0x82c60ab6,
  0x82c6095b,0x83002537,0xc2c40497,0x8300964f,0x82c4054b,0x82c406a5,0xc30176c5,0x82c405ac,0x82c60ab6,0x8301386e,
  0xc2c4092e,0x8300cc97,0x82c40c96,0x82c40d4a,0xc3008daa,0x82c60b55,0x82c4056a,0x83025adb,0xc2c4025d,0x82c4092e,
  0x83002d2b,0x82c40a95,0xc3009d4d,0x82c40b2a,0x82c60b55,0x83007575,0xc2c404da,0x82c60a5b,0x83004557,0x82c4052b,
  0xc301ca93,0x82c40693,0x82c406aa,0x83008ada,0xc2c60ae5,0x82c404b6,0x83004aae,0x82c60a57,0xc2c40527,0x82ff2526,
  0x82c60e53,0x8300a6cb,0xc2c405aa,0x82c605ad,0x830164ad,0x82c404ae,0xc2c40a4e,0x83004d4d,0x82c40d26,0x8300bd53,
  0xc2c40b52,0x82c60b6a,0x8301956a,0x82c60557,0xc2c4049d,0x83015a1b,0x82c40a4b,0x82c40aa5,0xc3001ea5,0x82c40b52,
  0x8300bb5a,0x82c60ab6,0xc2c6095b,0x830064b7,0x82c40497,0x82c4064b,0xc300374b,0x82c406a5,0x8300b6b3,0x82c405ac,
  0xc2c60ab6,0x830182ad,0x82c4049e,0x82c40a4d,0xc3005d4b,0x82c40b25,0x82c40b52,0x83012e52,0xc2c60b5a,0x8300a95e,
  0x82c6095b,0x82c4049b,0xc3006a57,0x82c40a4b,0x82c40aa5,0x83004ba5,0xc2c406d4,0x8300cad6,0x82c60ab6,0x82c60937,
  0x8300849f,0x82c40497,0x82c4064b,0x82fe56ca,0xc2c60da5,0x82c405aa,0x83001d6c,0x82c60a6e,0xc300b92f,0x82c4092e,
  0x82c40c96,0x83007d55,0xc2c40d4a,0x82c60d55,0x83013555,0x82c4056a,0xc2c60a6d,0x83001a5d,0x82c4092b,0x83008a5b,
  0xc2c40a95,0x82c40b2a,0x83015b2a,0x82c60ad5,0xc2c404da,0x83001cba,0x82c60a57,0x8300952f,0xc2c40527,0x82c40693,
  0x830076b3,0x82c406aa,0xc2c60ab5,0x83003575,0x82c404b6,0x8300ca67,0xc2c40a2e,0x82c40d16,0x83008e96,0x82c40d4a,
  0xc2c60daa,0x830055ea,0x82c6056d,0x82c404ae,0xc301285d,0x82c40a2d,0x8300ad17,0x82c40aa5,0xc2c40b52,0x83007d74,
  0x82c60ada,0x82c6055d,0xc300353b,0x82c4045b,0x82c40a2b,0x83011a2b,0xc2c40aa5,0x83009b55,0x82c406b2,0x82c60ad6,
  0xc3015536,0x82c60937,0x82c40457,0x83003a57,0xc2c4052b,0x82feaaa6,0x82c60d95,0x82c405aa,0xc3017aac,0x82c60a6e,
  0x82c4052e,0x83003cae,0xc2c40a56,0x8300bd2b,0x82c40d2a,0x82c60d55,0xc30095ad,0x82c4056a,0x82c60a6d,0x8300555d,
  0xc2c4052b,0x82c40a8d,0x83002e55,0x82c40b2a,0xc300ab56,0x82c60ad5,0x82c404da,0x83006a7a,0xc2c60a57,0x82c4051b,
  0x83014a17,0x82c40653,0xc301c6a9,0x82c405aa,0x82c60ab5,0x830092bd,0xc2c402b6,0x82c60a37,0x82fe552e,0x82c40d16,
  0x82c60e4b,0x82fe3752,0x82c60daa,0x8301b5b4,0xc2c6056d,0x82c402ae,0x83007a3d,0x82c40a2d,0xc2c40d15,0x83004d95,
  0x82c40b52,0x8300cb69,0xc2c60ada,0x82c6055d,0x8301925b,0x82c4045b,0xc2c40a2b,0x83005aab,0x82c40a95,0x82c40b52,
  0xc3001eaa,0x82c60ab6,0x8300c55b,0x82c604b7,0xc2c40457,0x83007537,0x82c4052b,0x82c40695,0xc3014695,0x82c405aa,
  0x8300cab5,0x82c60a6e,0xc2c404ae,0x83008a5e,0x82c40a56,0x82c40d2a,0xc3006eaa,0x82c60d55,0x82c4056a,0x8301295a,
  0xc2c6095d,0x8300b4af,0x82c4049b,0x82c40a4d,0xc3007d2d,0x82c40b2a,0x82c60b55,0x830045d5,0xc2c402da,0x82c6095b,
  0x83011157,0x82c4049b,0xc3009a4f,0x82c4064b,0x82c406a9,0x83006aea,0xc2c606b5,0x82c402b6,0x83002aae,0x82c60937,
  0xc2ffb496,0x82c40c96,0x82c60e4b,0x82fe76b2,0xc2c60daa,0x82c605ad,0x8300336d,0x82c4026e,0xc2c4092e,0x83002d2d,
  0x82c40c95,0x83009d4d,0xc2c40b4a,0x82c60b69,0x8301655a,0x82c6055b,0xc2c4025d,0x83002a5b,0x82c4092b,0x8300aa97,
  0xc2c40695,0x82c4074a,0x83008b5a,0x82c60ab6,0xc2c6053b,0x830042b7,0x82c40257,0x82c4052b,0xc3001d2b,0x82c40695,
  0x830096ad,0x82c405aa,0xc2c60ab5,0x830054ed,0x82c404ae,0x82c60a57,0xc2ff344e,0x82c40d2a,0x8301bd94,0x82c60b55,
  0x82c4056a,0x8300797a,0x82c6095d,0x82c404ae,0xc3004a9b,0x82c40a4d,0x82c40d25,0x83011aaa,0xc2c60b55,0x8300956d,
  0x82c402da,0x82c6095b,0xc30054b7,0x82c40497,0x82c40a4b,0x83004b4b,0xc2c406a9,0x8300cad5,0x82c605b5,0x82c402b6,
  0xc300895e,0x82c6092f,0x82c40497,0x82fe4696,0xc2c40d4a,0x8300cea5,0x82c60d69,0x82c6056d,0xc301a2b5,0x82c4026e,
  0x82c4092e,0x83006cad,0xc2c40c95,0x82c40d4a,0x83002f4a,0x82c60b59,0xc300c56d,0x82c6055b,0x82c4025d,0x8300793b,
  0xc2c4092b,0x82c40a95,0x83015b15,0x82c406ca,0xc2c60ad5,0x830112b6,0x82c604bb,0x8300925f,0xc2c40257,0x82c4052b,
  0x82fe6aaa,0x82c60e95,0xc2c406aa,0x83003baa,0x82c60ab5,0x8300b4b7,0xc2c404ae,0x82c60a57,0x82fe752d,0x82c40d26,
  0xc2c60d95,0x830055d5,0x82c4056a,0x82c6096d,0xc300255d,0x82c404ae,0x8300aa4f,0x82c40a4d,0xc2c40d25,0x83006d69,
  0x82c60b55,0x82c4035a,0xc3002aba,0x82c6095b,0x8301c49b,0x82c40497,0xc2c40a4b,0x83008b2b,0x82c406a5,0x82c406d4,
  0xc3034ab5,0x82c402b6,0x82c60937,0x8300252f,0xc2c40497,0x82fe964e,0x82c40d4a,0x82c60ea5,0xc30166a9,0x82c6056d,
  0x82c402b6,0x8301385e,0xc2c4092e,0x8300bc97,0x82c40a95,0x82c40d4a,0xc3008daa,0x82c60b4d,0x82c6056b,0x830042db,
  0xc2c4025d,0x82c4092d,0x83002d2b,0x82c40a95,0xc3009b4d,0x82c406aa,0x82c60ad5,0x83006575,0xc2c604bb,0x82c4025b,
  0x83013457,0x82c4052b,0xc2ffba94,0x82c60e95,0x82c406aa,0x83008ada,0xc2c609b5,0x82c404b6,0x83004aae,0x82c60a4f,
  0xc2c20526,0x83012d26,0x82c60d55,0x8301a5a9,0xc2c4056a,0x82c6096d,0x8301649d,0x82c4049e,0xc2c40a4d,0x83004d4d,
  0x82c40d25,0x8300bd53,0xc2c40b54,0x82c60b5a,0x8301895a,0x82c6095b,0xc2c4049b,0x83004a97,0x82c40a4b,0x82c40aa5,
  0xc3001ea5,0x82c406d4,0x8302badb,0x82c402b6,0xc2c60937,0x830064af,0x82c40497,0x82c4064b,0xc2fe374a,0x82c60da5,
  0x8300b6b5,0x82c6056d,0xc2c402ae,0x8300793e,0x82c4092e,0x82c40c96,0xc3015d15,0x82c40d4a,0x82c60da5,0x83013555,
  0xc2c4056a,0x83007a7a,0x82c60a5d,0x82c4092d,0xc3006aab,0x82c40a95,0x82c40b4a,0x83004baa,0xc2c60ad5,0x82c4055a,
  0x830128ba,0x82c60a5b,0xc3007537,0x82c4052b,0x82c40693,0x83015715,0xc2c406aa,0x82c60ad5,0x830035b5,0x82c404b6,
  0xc3008a5e,0x82c40a4e,0x82c40d26,0x83006ea6,0xc2c40d52,0x82c60daa,0x8301466a,0x82c6056d,0xc2c404ae,0x83003a9d,
  0x82c40a4d,0x83007d2b,0xc2c40b25,0x82c40d52,0x83015d54,0x82c60b5a,0xc2c6055d,0x8300355b,0x82c4049b,0x83007657,
  0x82c40a4b,0x82c40aa5,0x83006b65,0x82c406d2,0xc2c60ada,0x830045b6,0x82c60937,0x82c40497,0xc3003697,0x82c4064d,
  0x82fe76aa,0x82c60da5,0xc2c405aa,0x83005aec,0x82c60aae,0x82c4092e,0xc3003d2e,0x82c40c96,0x83018d45,0x82c40d4a,
  0xc2c60d55,0x83016595,0x82c4056a,0x82c60a6d,0xc300455d,0x82c4052d,0x82c40a95,0x83013c95,0xc2c40b4a,0x83017b4a,
  0x82c60ad5,0x82c4055a,0xc3015a3a,0x82c60a5b,0x82c4052b,0x83014a17,0xc2c40693,0x830096ab,0x82c406aa,0x82c60ab5,
  0xc30064f5,0x82c404b6,0x82c60a57,0x82fe452e,0xc2c40d16,0x82c60e93,0x82fe3752,0x82c60daa,0xc30175aa,0x82c6056d,
  0x82c404ae,0x83015a1d,0xc2c40a2d,0x82c40d15,0x83004da5,0x82c40b52,0xc3009d6a,0x82c60ada,0x82c6055d,0x8301629b,
  0xc2c4045b,0x82c40a2b,0x83005b2b,0x82c40a95,0xc2c40b52,0x83012ab2,0x82c60ad6,0x83017556,0xc2c60537,0x82c40457,
  0x83005657,0x82c4052b,0xc2c40695,0x83003795,0x82c405aa,0x8300aab6,0xc2c60a6d,0x82c404ae,0x83006a6e,0x82c40a56,
  0xc2c40d2a,0x83005eaa,0x82c60d55,0x82c405aa,0xc3003b6a,0x82c60a6d,0x830074bd,0x82c404ab,0xc2c40a8d,0x83005d55,
  0x82c40b2a,0x82c60b55,0xc30045d5,0x82c404da,0x82c6095d,0x83002557,0xc2c4049b,0x83006a97,0x82c4064b,0x82c406a9,
  0x83004baa,0x82c606b5,0x82c402ba,0x83002ab6,0xc2c60937,0x82fe652e,0x82c40d16,0x82c60e4b,0xc2fe56d2,0x82c60da9,
  0x82c605b5,0x8300336d,0xc2c402ae,0x82c40a2e,0x83002e2d,0x82c40c95,0xc3006d55,0x82c40b52,0x82c60b69,0x830045da,
  0xc2c6055d,0x82c4025d,0x83003a5b,0x82c40a2b,0xc3017a8b,0x82c40a95,0x82c40b4a,0x83015b2a,0xc2c60ad5,0x82c6055b,
  0x830042b7,0x82c40257,0xc300952f,0x82c4052b,0x82c40695,0x830066d5,0xc2c405aa,0x82c60ab5,0x8300456d,0x82c404ae,
  0xc2c60a57,0x82ff3456,0x82c40d2a,0x83017e8a,0xc2c60d55,0x82c405aa,0x83005ada,0x82c6095d,0xc2c404ae,0x83004aab,
  0x82c40a4d,0x83008d2b,0xc2c40b29,0x82c60b55,0x83007575,0x82c402da,0xc2c6095d,0x830054d7,0x82c4049b,0x82c40a4b,
  0xc3013a4b,0x82c406a9,0x83008ad9,0x82c606b5,0xc2c402b6,0x83015936,0x82c60937,0x82c40497,0xc2fe4696,0x82c40e4a,
  0x8300aea6,0x82c60da9,0xc2c605ad,0x830162ad,0x82c402ae,0x82c4092e,0xc3005cad,0x82c40c95,0x82c40d4a,0x83013d4a,
  0xc2c60b69,0x8300757a,0x82c6055b,0x82c4025d,0xc300595b,0x82c4092b,0x82c40a95,0x83004d95,0xc2c40b4a,0x82c60b55,
  0x830026d5,0x82c6055b,0xc3006277,0x82c40257,0x82c4052b,0x82fe5aaa,0xc2c60e95,0x82c406aa,0x83003baa,0x82c60ab5,
  0x830084bd,0x82c404ae,0x82c60a57,0x82fe554d,0xc2c40d26,0x82c60d95,0x83014655,0x82c4056a,0xc2c609ad,0x8300255d,
  0x82c404ae,0x83006a5b,0xc2c40a4d,0x82c40d25,0x83005da9,0x82c60b55,0xc2c4056a,0x83002ada,0x82c6095d,0x830074bb,
  0xc2c4049b,0x82c40a4b,0x83005b4b,0x82c406a9,0xc2c40ad4,0x83024bb5,0x82c402b6,0x82c6095b,0xc3002537,0x82c40497,
  0x82fe6656,0x82c40e4a,0xc2c60ea5,0x830156a9,0x82c605b5,0x82c402b6,0xc30138ae,0x82c4092e,0x83017c8d,0x82c40c95,
  0xc2c40d4a,0x83016d8a,0x82c60b69,0x82c6056d,0xc301425b,0x82c4025d,0x82c4092d,0x83002d2b,0xc2c40a95,0x83007d55,
  0x82c40b4a,0x82c60b55,0xc3015555,0x82c604db,0x82c4025b,0x83013857,0xc2c4052b,0x83008a9b,0x82c40695,0x82c406aa,
  0xc3006aea,0x82c60ab5,0x82c404b6,0x83004aae,0xc2c60a57,0x82c40527,0x82fe3726,0x82c60d95,0xc30076b5,0x82c4056a,
  0x82c609ad,0x830054dd,0xc2c404ae,0x82c40a4e,0x83004d4d,0x82c40d25,0xc3008d59,0x82c40b54,0x82c60d6a,0x8301695a,
  0xc2c6095b,0x82c4049b,0x83004a9b,0x82c40a4b,0xc300ab27,0x82c406a5,0x82c406d4,0x83026b75,0xc2c402b6,0x82c6095b,
  0x830054b7,0x82c40497,0xc2c4064b,0x82fe374a,0x82c60ea5,0x830086d9,0xc2c605ad,0x82c402b6,0x8300596e,0x82c4092e,
  0xc2c40c96,0x83004e95,0x82c40d4a,0x82c60da5,0xc3002755,0x82c4056c,0x83027abb,0x82c4025d,0xc2c4092d,0x83005cab,
  0x82c40a95,0x82c40b4a,0xc3013b4a,0x82c60b55,0x8300955d,0x82c404ba,0xc2c60a5b,0x83005557,0x82c4052b,0x82c40a95,
  0xc3004b95,0x82c406aa,0x82c60ad5,0x830026b5,0xc2c404b6,0x83006a6e,0x82c60a57,0x82c40527,0xc2fe56a6,0x82c60d93,
  0x82c405aa,0x83003b6a,0xc2c6096d,0x8300b4af,0x82c404ae,0x82c40a4d,0xc3016d0d,0x82c40d25,0x82c40d52,0x83005dd4,
  0xc2c60b6a,0x82c6096d,0x8300255b,0x82c4049b,0xc3007a57,0x82c40a4b,0x82c40b25,0x83015b25,0xc2c406d4,0x82c60ada,
  0x830138b6
];

  /* ============================================================
     1. 한국 음력 → 양력 (korean-lunar-calendar 포팅)
     ============================================================ */
  var KLC_BASE = 1000;
  var KLC_PRE = (function () {
    var pre = [0], y;
    for (y = KLC_BASE; y < 2050; y++) pre.push(pre[pre.length - 1] + ((KLC_DATA[y - KLC_BASE] >> 17) & 0x1FF));
    return pre;
  })();
  var KLC_SOLAR_PRE = (function () {
    var pre = [0], y;
    function sleap(yy) { return ((KLC_DATA[yy - KLC_BASE] >> 30) & 1) > 0; }
    for (y = KLC_BASE; y < 2050; y++) pre.push(pre[pre.length - 1] + (sleap(y) ? 366 : 365));
    return pre;
  })();
  function klcData(y) { return KLC_DATA[y - KLC_BASE]; }
  function lunarLeapMonth(y) { return (klcData(y) >> 12) & 0xF; }
  function lunarMonthDays(y, m, isLeap) {
    var d = klcData(y);
    if (isLeap && lunarLeapMonth(y) === m) return ((d >> 16) & 1) ? 30 : 29;
    return ((d >> (12 - m)) & 1) ? 30 : 29;
  }
  function klcSolarLeap(y) { return ((klcData(y) >> 30) & 1) > 0; }
  function klcSolarMonthDays(y, m) {
    var base = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return (m === 2 && klcSolarLeap(y)) ? 29 : base[m - 1];
  }
  function lunarAbsDays(y, m, d, isLeap) {
    var days = KLC_PRE[y - KLC_BASE], bm, lm = lunarLeapMonth(y);
    for (bm = 1; bm < m; bm++) days += lunarMonthDays(y, bm, false);
    if (lm > 0 && lm < m) days += lunarMonthDays(y, lm, true);
    days += d;
    if (isLeap && lm === m) days += lunarMonthDays(y, m, false);
    return days;
  }
  function solarAbsDays(y, m, d) {
    var days = KLC_SOLAR_PRE[y - KLC_BASE], bm;
    for (bm = 1; bm < m; bm++) days += klcSolarMonthDays(y, bm);
    return days + d - 43;
  }
  function lunarToSolar(ly, lm, ld, isLeap) {
    if (ly < KLC_BASE || ly > 2050) return null;
    if (lm < 1 || lm > 12) return null;
    if (isLeap && lunarLeapMonth(ly) !== lm) return null;
    if (ld < 1 || ld > lunarMonthDays(ly, lm, isLeap)) return null;
    var a = lunarAbsDays(ly, lm, ld, isLeap);
    var sy = (a < solarAbsDays(ly + 1, 1, 1)) ? ly : ly + 1;
    for (var mo = 12; mo >= 1; mo--) {
      var ab = solarAbsDays(sy, mo, 1);
      if (a >= ab) {
        var sd = a - ab + 1;
        if (sd <= klcSolarMonthDays(sy, mo)) return { y: sy, m: mo, d: sd };
      }
    }
    return null;
  }

  /* ============================================================
     2. 기본 상수
     ============================================================ */
  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var STEM_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCH_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var STEM_EL = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var BRANCH_EL = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  var BR_MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 지지 본기 천간 인덱스
  var ELEMS = ['목', '화', '토', '금', '수'];
  var ELEM_HAN = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var ELEM_KO = { '목': '나무', '화': '불', '토': '흙', '금': '금', '수': '물' };
  var ELEM_CLS = { '목': 'wood', '화': 'fire', '토': 'earth', '금': 'metal', '수': 'water' };
  var ELEM_RX = {
    '목': '산책과 초록 식물, 아침 계획 세우기',
    '화': '오전 햇볕 5분과 따뜻한 전구색 불빛 한 등',
    '토': '규칙적인 식사와 작은 저축, 집 안 정리',
    '금': '미뤄 둔 서류·옷장 정리와 손끝 쓰는 일',
    '수': '주 1회 현관 바닥 물걸레와 환기, 물 자주 마시기'
  };
  var ELEM_RX_SHORT = { '목': '산책과 계획', '화': '햇볕과 불빛', '토': '규칙과 저축', '금': '정리와 결단', '수': '물길과 환기' };
  var ELEM_EXCESS = {
    '목': '생각과 추진력이 앞서니 하나를 고를 기준이 필요하다.',
    '화': '열정과 말이 앞서니 결정은 한 박자 늦추게.',
    '토': '고집과 걱정이 쌓이기 쉬우니 몸을 움직여 비워 내게.',
    '금': '결단과 기준이 날카로우니 말끝을 부드럽게 다듬게.',
    '수': '생각과 감정이 깊어지니 글로 꺼내 흘려보내게.'
  };
  var NUM_WORD = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
  var POS_ORDER = ['year', 'month', 'day', 'hour'];
  var POS_KO = { year: '년', month: '월', day: '일', hour: '시' };
  var POS_JO = { year: '년주', month: '월주', day: '일주', hour: '시주' };
  var CONTROLS = { '목': '토', '화': '금', '토': '수', '금': '목', '수': '화' };
  var GENERATES = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };

  var DAY_PROFILES = [
    { title: '큰 나무(甲木)', desc: '곧게 뻗어 올라가는 큰 나무의 기상이네. 앞장서서 길을 열고, 한번 정한 방향은 잘 꺾이지 않는다.', work: '기획·창업·교육처럼 처음 판을 세우는 자리', profit: '기획과 앞장섬으로 벌고', shadow: '고집이 세어 꺾일 줄 모르니 중간 점검을 습관으로 두게.' },
    { title: '덩굴과 화초(乙木)', desc: '부드럽게 감아 올라가는 덩굴의 기질이네. 유연하게 상황을 타고, 사람들 사이를 이어 붙이는 재주가 있다.', work: '글·디자인·영업·중개처럼 부드러운 연결이 돈이 되는 자리', profit: '글과 연결로 벌고', shadow: '눈치를 보다 속을 태우니 거절할 것은 짧게 말로 그어 두게.' },
    { title: '해(丙火)', desc: '환하게 비추는 해의 기질이네. 감추지 못하고 앞에 나서야 직성이 풀리며, 분위기를 데우는 힘이 있다.', work: '무대·강의·홍보·방송처럼 사람 앞에 서는 자리', profit: '드러내 알리는 힘으로 벌고', shadow: '열이 오르면 말이 먼저 나가니 결정은 한 박자 늦추게.' },
    { title: '촛불·등불(丁火)', desc: '어둠 속에서 한곳을 밝히는 불이네. 겉은 조용하나 속에는 꺼지지 않는 열과 집중력이 있다.', work: '연구·상담·기획·디자인처럼 한 주제를 깊이 파는 자리', profit: '섬세한 집중으로 벌고', shadow: '생각이 안으로만 타오르니 밤늦은 곱씹기를 줄이게.' },
    { title: '큰 산(戊土)', desc: '듬직하게 자리를 지키는 산의 기질이네. 사람을 받아들이는 그릇은 크나, 움직이기까지 시간이 걸린다.', work: '관리·총무·부동산·조직처럼 중심을 잡는 자리', profit: '중심을 잡는 믿음으로 벌고', shadow: '괜찮은 척 짐을 다 떠안지 말고 도움을 먼저 청하게.' },
    { title: '밭흙(己土)', desc: '겉은 부드럽지만 속은 알뜰하게 챙기는 기질이네. 사람을 키우고 마무리하는 데 재주가 있다.', work: '글·말·미감·기획·브랜드처럼 사람의 눈과 마음을 붙잡는 일', profit: '감각과 손끝으로 벌고', shadow: '속으로 삭히지 말고 서운한 것은 그날 짧게 말로 꺼내게.' },
    { title: '쇠와 칼(庚金)', desc: '단단하게 벼려진 쇠의 기질이네. 결단이 빠르고 옳고 그름이 분명하며, 밀어붙이는 힘이 있다.', work: '법·회계·기술·영업처럼 정리하고 끊어 내는 자리', profit: '결단과 정리로 벌고', shadow: '날이 서면 말이 베이니 칼끝을 일로만 쓰게.' },
    { title: '보석·바늘(辛金)', desc: '정밀하게 다듬어진 보석이자 바늘의 기질이네. 미감과 손끝이 예민하고, 남들이 놓치는 결을 짚어 낸다.', work: '디자인·편집·뷰티·의료·정밀 기술처럼 감각이 돈이 되는 자리', profit: '정밀한 미감으로 벌고', shadow: '흠을 먼저 보는 눈이 자신에게 돌지 않게 완료 기준을 낮추게.' },
    { title: '바다·큰물(壬水)', desc: '넓게 흘러 나가는 큰물의 기질이네. 배우는 속도가 빠르고, 판을 크게 보는 눈이 있다.', work: '유통·무역·콘텐츠·기획처럼 흐름을 타는 자리', profit: '큰 흐름을 읽는 눈으로 벌고', shadow: '흐름을 좇다 시작만 늘리지 말고 하나를 끝까지 흘려보내게.' },
    { title: '이슬·빗물(癸水)', desc: '조용히 스며드는 이슬비의 기질이네. 섬세한 감수성과 기억력이 좋고, 사람의 마음을 읽어 낸다.', work: '상담·교육·기획·연구처럼 섬세한 관찰이 무기가 되는 자리', profit: '섬세한 관찰로 벌고', shadow: '남의 기분을 다 담지 말고 물길을 나에게 먼저 대게.' }
  ];

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mod(n, m) { return ((n % m) + m) % m; }
  function hasBatchim(s) {
    if (!s) return false;
    var c = s.charCodeAt(s.length - 1);
    return (c >= 0xAC00 && c <= 0xD7A3) ? ((c - 0xAC00) % 28 !== 0) : false;
  }
  function eLabel(e) { return ELEM_KO[e] + '(' + ELEM_HAN[e] + ')'; }
  function eP(e, p1, p2) { return eLabel(e) + (hasBatchim(ELEM_KO[e]) ? p1 : p2); }
  function eul(e) { return ELEM_KO[e] + (hasBatchim(ELEM_KO[e]) ? '을' : '를'); }
  function gzKor(stemIdx, branchIdx) { return STEM_KO[stemIdx] + BRANCH_KO[branchIdx]; }
  function euro(list) { var last = ELEM_KO[list[list.length - 1]]; return hasBatchim(last) ? '으로' : '로'; }
  function gzHan(stemIdx, branchIdx) { return STEMS[stemIdx] + BRANCHES[branchIdx]; }
  function gzIdxOf(stemIdx, branchIdx) {
    for (var i = 0; i < 60; i++) if (i % 10 === stemIdx && i % 12 === branchIdx) return i;
    return 0;
  }

  /* ============================================================
     3. 절기(節) 시각 — lunar-javascript 천문 계산(UTC+8)을 KST로 변환
     ============================================================ */
  var JIE_ORDER = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
  var JIE_KO = { '立春': '입춘', '惊蛰': '경칩', '清明': '청명', '立夏': '입하', '芒种': '망종', '小暑': '소서', '立秋': '입추', '白露': '백로', '寒露': '한로', '立冬': '입동', '大雪': '대설', '小寒': '소한' };
  var KST_MS = 9 * 3600 * 1000;
  var CST_MS = 8 * 3600 * 1000;

  function getJieMoments(year) {
    if (typeof Solar === 'undefined') throw new Error('lunar.js가 로드되지 않았습니다.');
    var seen = {}, list = [];
    [year - 1, year, year + 1].forEach(function (y) {
      var tbl;
      try { tbl = Solar.fromYmd(y, 6, 1).getLunar().getJieQiTable(); } catch (e) { return; }
      JIE_ORDER.forEach(function (name) {
        var s = tbl[name];
        if (!s) return;
        var utc = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - CST_MS;
        var key = name + '@' + utc;
        if (seen[key]) return;
        seen[key] = 1;
        list.push({ name: name, ko: JIE_KO[name], order: JIE_ORDER.indexOf(name), utc: utc });
      });
    });
    list.sort(function (a, b) { return a.utc - b.utc; });
    return list;
  }
  function fmtKST(utc, withSec) {
    var d = new Date(utc + KST_MS);
    var s = d.getUTCFullYear() + '.' + pad2(d.getUTCMonth() + 1) + '.' + pad2(d.getUTCDate()) + ' ' + pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
    if (withSec) s += ':' + pad2(d.getUTCSeconds());
    return s;
  }
  function kstYearOf(utc) { return new Date(utc + KST_MS).getUTCFullYear(); }

  /* ============================================================
     4. 십신 · 지지 관계
     ============================================================ */
  function tenGod(dayStemIdx, otherStemIdx) {
    var dEl = STEM_EL[dayStemIdx], oEl = STEM_EL[otherStemIdx];
    var same = (dayStemIdx % 2) === (otherStemIdx % 2);
    var name;
    if (dEl === oEl) name = same ? '비견' : '겁재';
    else if (GENERATES[dEl] === oEl) name = same ? '식신' : '상관';
    else if (CONTROLS[dEl] === oEl) name = same ? '편재' : '정재';
    else if (CONTROLS[oEl] === dEl) name = same ? '편관' : '정관';
    else name = same ? '편인' : '정인';
    var group = ({ '비견': '비겁', '겁재': '비겁', '식신': '식상', '상관': '식상', '편재': '재성', '정재': '재성', '편관': '관성', '정관': '관성', '편인': '인성', '정인': '인성' })[name];
    return { name: name, group: group };
  }

  var CHONG_PAIRS = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var LIUHE_PAIRS = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var WONJIN_PAIRS = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
  var GWIMUN_PAIRS = [[0, 9], [1, 6], [2, 7], [3, 8], [4, 11], [5, 10]];
  var SANHE_GROUPS = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]];
  var HYEONG_PAIRS = [[2, 5], [5, 8], [1, 10], [10, 7], [0, 3]]; // 寅巳·巳申, 丑戌·戌未, 子卯 (寅申·丑未는 沖이라 형에서 제외)
  var SELF_HYEONG = [4, 6, 9, 11]; // 辰辰 午午 酉酉 亥亥
  function pairMatch(a, b, pairs) {
    for (var i = 0; i < pairs.length; i++) {
      if ((a === pairs[i][0] && b === pairs[i][1]) || (a === pairs[i][1] && b === pairs[i][0])) return true;
    }
    return false;
  }
  function branchRelations(branches) {
    var out = { chong: [], liuhe: [], wonjin: [], gwimun: [], hyeong: [], sanhe: [] }, i, j;
    for (i = 0; i < branches.length; i++) {
      for (j = i + 1; j < branches.length; j++) {
        var a = branches[i], b = branches[j];
        if (pairMatch(a.branch, b.branch, CHONG_PAIRS)) out.chong.push([a, b]);
        if (pairMatch(a.branch, b.branch, LIUHE_PAIRS)) out.liuhe.push([a, b]);
        if (pairMatch(a.branch, b.branch, WONJIN_PAIRS)) out.wonjin.push([a, b]);
        if (pairMatch(a.branch, b.branch, GWIMUN_PAIRS)) out.gwimun.push([a, b]);
      }
    }
    // 형
    for (i = 0; i < branches.length; i++) {
      for (j = i + 1; j < branches.length; j++) {
        if (pairMatch(branches[i].branch, branches[j].branch, HYEONG_PAIRS)) out.hyeong.push([branches[i], branches[j]]);
      }
    }
    SELF_HYEONG.forEach(function (sb) {
      var hit = branches.filter(function (b) { return b.branch === sb; });
      if (hit.length >= 2) out.hyeong.push(hit);
    });
    SANHE_GROUPS.forEach(function (grp) {
      var hit = branches.filter(function (b) { return grp.indexOf(b.branch) !== -1; });
      if (hit.length >= 3) out.sanhe.push(hit);
    });
    return out;
  }
  function relationWithNatal(branches, branchIdx) {
    var out = { clash: [], combine: [], wonjin: [], gwimun: [], duplicate: [] };
    branches.forEach(function (b) {
      if (pairMatch(b.branch, branchIdx, CHONG_PAIRS)) out.clash.push(b);
      if (pairMatch(b.branch, branchIdx, LIUHE_PAIRS)) out.combine.push(b);
      if (pairMatch(b.branch, branchIdx, WONJIN_PAIRS)) out.wonjin.push(b);
      if (pairMatch(b.branch, branchIdx, GWIMUN_PAIRS)) out.gwimun.push(b);
      if (b.branch === branchIdx) out.duplicate.push(b);
    });
    return out;
  }

  /* ============================================================
     5. 신살 카탈로그 (해석·1:1 생활 액땜 처방)
     ============================================================ */
  var SAL_CATALOG = {
    '망신살': {
      kind: 'sal', priority: 1, nature: '드러남과 구설의 살',
      desc: '숨기고 있던 것이 먼저 드러나는 살이네. 가만히 있으면 남의 입에 오르고, 먼저 나서면 주목이 된다.',
      rx: '대중목욕탕·사우나에서 땀을 쭉 빼고 나오게. 창피당하기 전에 내가 먼저 몸의 묵은 기운을 내보내는 액땜이야. 글과 기록으로 나를 먼저 드러내면 망신살은 그대로 주목운이 된다.'
    },
    '양인살': {
      kind: 'sal', priority: 2, nature: '칼날의 살',
      desc: '칼날을 품은 기세일세. 밀어붙이는 힘은 크나 과하면 말과 손끝이 먼저 나가니, 안전한 곳에 그 날을 쓸 줄 알아야 하네.',
      rx: '헌혈·스케일링·물리치료처럼 안전하게 몸을 손보게. 부엌 칼과 가위를 갈아 두고, 이 빠진 그릇은 버린다. 날을 말로 세우지 말고 손끝의 일로 돌리면 돈이 된다.'
    },
    '겁살': {
      kind: 'sal', priority: 3, nature: '새어 나가는 살',
      desc: '들어온 것이 한 번쯤 빠져나가게 만드는 살이네. 그러나 판단이 빠르고 위기에 강한 기질이니, 새는 자리를 미리 막아 두면 오히려 수가 된다.',
      rx: '뺏기기 전에 내가 먼저 계획해서 쓰게. 적금 선이체, 미뤄 둔 치과·건강검진, 가족 밥 한 끼, 소액 기부. 새는 돈을 ‘쓸 곳’으로 바꿔 두는 것이야.'
    },
    '원진': {
      kind: 'sal', priority: 4, nature: '애증과 앙금의 살',
      desc: '가까울수록 서운함이 오래 남는 살이네. 사람을 밀어내려 하지 말고, 감정의 찌꺼기를 밖으로 흘려보내는 습관이 약이 된다.',
      rx: '귀가하자마자 손발을 씻고 샤워부터 하게. 남의 감정은 물로 씻어 내린다. 잠들기 전 머릿속 생각은 노트에 글로 적어 밖으로 꺼내야 밤새 곱씹지 않는다.'
    },
    '귀문': {
      kind: 'sal', priority: 5, nature: '예민함과 몰입의 살',
      desc: '남이 지나치는 낌새를 먼저 읽는 살이네. 감각이 날카로운 대신 생각이 안으로만 돌기 쉬우니, 느낌을 밖으로 꺼내는 통로를 정해 두게.',
      rx: '귀가 즉시 샤워하고, 잠들기 전 오늘 걸린 일 세 가지만 노트에 적어 두게. 창작·기획처럼 한 주제에 깊이 파고드는 일에 이 예민함을 쓰면 그대로 재능이 된다.'
    },
    '충': {
      kind: 'sal', priority: 6, nature: '부딪힘과 뒤집힘의 살',
      desc: '지지가 정면으로 부딪히는 자리일세. 변동이 잦다기보다, 묶여 있던 것이 한 번에 뒤집히기 쉬운 구조라 미리 흘려보내는 습관이 지갑이 되네.',
      rx: '유통기한 지난 화장품·안 먹는 약·깨진 물건을 싹 비우게. 답답하면 낯선 동네나 바다로 하루 이동한다. 충돌을 움직임으로 털어 내는 것이야.'
    },
    '현침살': {
      kind: 'sal', priority: 7, nature: '바늘처럼 날카로운 살',
      desc: '손끝과 말끝이 정밀한 살이네. 한 번에 핵심을 찌르는 재주가 있으나, 말이 날카로워지면 사람이 멀어지니 쓸 곳을 가리게.',
      rx: '바늘을 쓰는 일(글쓰기·편집·정밀 작업·피부·의료 케어)로 날을 돌리게. 말하기 전에 한 문장을 더 다듬고, 눈이 지치지 않게 화면 밝기를 낮춘다.'
    },
    '화개살': {
      kind: 'sal', priority: 8, nature: '혼자 깊어지는 살',
      desc: '홀로 깊어지는 살이네. 무리 속에서도 어디선가 한 발 떨어져 보는 눈이 있고, 그 고독이 곧 재주가 된다.',
      rx: '하루 한 시간은 아무도 없는 시간·공간을 확보해 혼자만의 창작에 쓰게. 도장·찻집·산책처럼 혼자만의 자리를 정해 두면 화개가 예술로 굳는다.'
    },
    '도화살': {
      kind: 'sal', priority: 9, name: '도화살(년살)', nature: '사람을 끄는 살',
      desc: '사람의 눈을 끄는 살이네. 쓰임을 알면 인기와 영업의 재주가 되고, 흐름에 맡기면 인연의 구설이 된다.',
      rx: '건강한 자기표현(콘텐츠·사진·무대·강의)으로 시선을 쓰게. 눈에 띄는 차림을 집 밖 일에 입고, 사적인 자리에서는 선을 분명히 그어 둔다.'
    },
    '역마살': {
      kind: 'sal', priority: 10, nature: '이동과 분주의 살',
      desc: '한 자리에 묶이면 답답해지는 살이네. 움직임이 많아지니, 움직임에 명분을 붙이면 수가 된다.',
      rx: '주 3회 30분 이상 걷기, 한 달에 한 번 근교 이동. 여행·출장은 목적을 적어 떠나고, 집에 오면 가방부터 비우게.'
    },
    '재살': {
      kind: 'sal', priority: 11, nature: '막힘과 구속의 살',
      desc: '잠깐 멈추게 하는 살이네. 막히는 때를 예상하고 미리 문을 열어 두면, 위기를 먼저 아는 눈이 된다.',
      rx: '매달 첫 주에 미뤄 둔 서류·신청 하나를 끝내게. 문이 막혔을 때는 전화 한 통으로 직접 물어보는 것이 가장 빠른 액땜이다.'
    },
    '월살': {
      kind: 'sal', priority: 12, nature: '메마름과 정체의 살',
      desc: '힘이 빠지고 막히는 듯한 때를 만드는 살이네. 조급해할수록 더 막히니, 한 칸 비우고 천천히 가게.',
      rx: '한 달에 한 번 책상·캐비닛 한 칸을 다 비우게. 미뤄 둔 검진·치과를 한 해 안에 다녀오면 월살의 막힘이 풀린다.'
    },
    '장성살': {
      kind: 'sal', priority: 13, nature: '장수의 별',
      desc: '사람을 이끄는 기세가 앉은 살이네. 자리에 오르는 힘은 있으나 독단으로 돌면 주변이 떠나니, 먼저 들어 주는 쪽으로 쓰게.',
      rx: '한 사람의 말을 끝까지 듣고 결정하게. 모임·팀에서 먼저 아래 사람을 세워 주면 장성의 기운이 오래간다.'
    },
    '형살': {
      kind: 'sal', priority: 14, nature: '틀어지는 살',
      desc: '관계나 절차가 어긋나며 틀어지기 쉬운 살이네. 규칙을 문서로 남겨 두면 형살은 오히려 기준이 된다.',
      rx: '약속과 계약은 글로 남기게. 서류의 날짜·이름·금액을 두 번 확인하고, 미뤄 둔 서류 정리를 끝낸다.'
    },
    '천을귀인': {
      kind: 'guiin', priority: 20, nature: '어려울 때 손이 닿는 귀인',
      desc: '어려울 때 한 번은 손이 뻗어 오는 줄이 섰네. 귀인은 기다리는 것이 아니라, 내가 먼저 말을 걸 때 더 빨리 열린다.',
      rx: '도움을 받을 사람에게 이번 달 안에 먼저 연락하게. 감사 인사를 글로 남기면 귀인의 줄이 이어진다.'
    },
    '태극귀인': {
      kind: 'guiin', priority: 21, nature: '끝내 뒤집히는 줄',
      desc: '중간이 험해도 끝내 한 번은 뒤집히는 줄이 서 있네. 큰일 앞에서 서둘러 손을 떼지만 말게.',
      rx: '큰일이 닥치면 하루만 묵혀 두고 다시 보게. 미뤄 둔 신청 하나를 끝까지 마무리하면 태극의 줄이 굳는다.'
    },
    '문창귀인': {
      kind: 'guiin', priority: 22, nature: '문서와 총명의 귀인',
      desc: '글로 정리하고 쌓는 재주가 앉은 귀인이네. 배운 것을 문서로 남기는 만큼 복이 커진다.',
      rx: '배운 것을 노트 한 장으로 정리해 남기게. 시험이나 글쓰기는 오전에 먼저 손을 대는 쪽이 길하다.'
    },
    '학당귀인': {
      kind: 'guiin', priority: 23, nature: '배움의 자리',
      desc: '배움과 가르침의 자리가 붙은 귀인이네. 혼자 익힌 것을 남에게 설명하는 자리에 서면 운이 따라온다.',
      rx: '이번 달에 하나를 배워 누군가에게 설명해 주게. 강의·스터디·블로그 연재처럼 남을 가르치는 자리가 학당을 살린다.'
    }
  };
  var SAL12_NAMES = ['겁살', '재살', '천살', '지살', '도화살', '월살', '망신살', '장성살', '반안살', '역마살', '육해살', '화개살'];
  var SAL12_CORE = { '겁살': 1, '망신살': 1, '화개살': 1, '역마살': 1, '도화살': 1, '재살': 1, '월살': 1, '장성살': 1 };
  // 12신살 조견표: 기준 지지의 삼합 → [겁살, 재살, 천살, 지살, 년살(도화), 월살, 망신살, 장성살, 반안살, 역마살, 육해살, 화개살]
  var SAL12_ROWS = [
    { base: [2, 6, 10], target: [11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, // 寅午戌
    { base: [8, 0, 4], target: [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4] },    // 申子辰
    { base: [5, 9, 1], target: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1] },    // 巳酉丑
    { base: [11, 3, 7], target: [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7] }    // 亥卯未
  ];
  // 양인살: 음간 포함 확장 조견표(祿前一辰): 甲卯 乙辰 丙午 丁未 戊午 己未 庚酉 辛戌 壬子 癸丑
  // (통설은 양간 5간만 보나, 이 엔진은 음간까지 보는 확장표를 채택함을 화면 각주에 명시)
  var YANGIN_BY_STEM = [3, 4, 6, 7, 6, 7, 9, 10, 0, 1];
  // 천을귀인(일간 기준): 甲戊庚 丑未, 乙己 子申, 丙丁 亥酉, 辛 寅午, 壬癸 卯巳
  var CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  // 태극귀인: 甲乙 子午, 丙丁 卯酉, 戊己 辰戌丑未, 庚辛 寅亥, 壬癸 巳申
  var TAEGEUK = [[0, 6], [0, 6], [3, 9], [3, 9], [4, 10, 1, 7], [4, 10, 1, 7], [2, 11], [2, 11], [5, 8], [5, 8]];
  // 문창귀인: 甲巳 乙午 丙戊申 丁己酉 庚亥 辛子 壬寅 癸卯
  var MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  // 학당귀인(일간 장생지): 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯
  var HAKDANG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function detectSinsal(calc) {
    var found = {};
    function addPos(id, posKey) {
      if (!found[id]) found[id] = { id: id, positions: [], extras: [], pairs: [] };
      if (found[id].positions.indexOf(posKey) === -1) found[id].positions.push(posKey);
    }
    function addExtra(id, txt) {
      if (!found[id]) found[id] = { id: id, positions: [], extras: [], pairs: [] };
      if (found[id].extras.indexOf(txt) === -1) found[id].extras.push(txt);
    }
    var pillars = calc.pillars;
    var brs = [];
    pillars.forEach(function (p) { if (!p.unknown) brs.push({ branch: p.branchIdx, pos: p.key, posName: POS_KO[p.key], label: POS_JO[p.key] }); });
    var stems = [];
    pillars.forEach(function (p) { if (!p.unknown) stems.push({ stem: p.stemIdx, pos: p.key, posName: POS_KO[p.key] }); });

    // ---- 12신살: 연지 기준 + 일지 기준 (기준 자신도 포함) ----
    var sal12Full = [];
    [brs[0], brs[2]].forEach(function (base) { // 년지, 일지
      if (!base) return;
      var row = null;
      SAL12_ROWS.forEach(function (r) { if (r.base.indexOf(base.branch) !== -1) row = r; });
      if (!row) return;
      brs.forEach(function (b) {
        var idx = row.target.indexOf(b.branch);
        if (idx === -1) return;
        var salName = SAL12_NAMES[idx];
        sal12Full.push({ sal: salName, basePos: base.pos, pos: b.pos });
        if (SAL12_CORE[salName]) {
          var id = salName === '도화살' ? '도화살' : salName;
          addPos(id, b.pos);
          addExtra(id, base.label + ' 기준');
        }
      });
    });

    // ---- 양인살 ----
    var dayStemIdx = calc.day.stemIdx;
    var yanginBranch = YANGIN_BY_STEM[dayStemIdx];
    brs.forEach(function (b) { if (b.branch === yanginBranch) addPos('양인살', b.pos); });

    // ---- 현침살: 천간 甲·辛, 지지 卯·午·未·申 (전통 6글자) 중 2자 이상 ----
    var hyeonPos = [], hyeonCount = 0;
    stems.forEach(function (s) { if (s.stem === 0 || s.stem === 7) { hyeonCount++; if (hyeonPos.indexOf(s.pos) === -1) hyeonPos.push(s.pos); } });
    brs.forEach(function (b) { if ([3, 6, 7, 8].indexOf(b.branch) !== -1) { hyeonCount++; if (hyeonPos.indexOf(b.pos) === -1) hyeonPos.push(b.pos); } });
    if (hyeonCount >= 2) hyeonPos.forEach(function (p) { addPos('현침살', p); });
    addExtra('__hyeonCount', String(hyeonCount));

    // ---- 지지 관계: 원진 · 귀문 · 충 · 형 ----
    SAL_CATALOG['원진']._unused = 1;
    brs.forEach(function (a, i) {
      brs.forEach(function (b, j) {
        if (j <= i) return;
        var pairTxt = a.posName + '지 ' + BRANCHES[a.branch] + '·' + b.posName + '지 ' + BRANCHES[b.branch];
        if (pairMatch(a.branch, b.branch, WONJIN_PAIRS)) {
          addPos('원진', a.pos); addPos('원진', b.pos); found['원진'].pairs.push(pairTxt);
        }
        if (pairMatch(a.branch, b.branch, GWIMUN_PAIRS)) {
          addPos('귀문', a.pos); addPos('귀문', b.pos); found['귀문'].pairs.push(pairTxt);
        }
        if (pairMatch(a.branch, b.branch, CHONG_PAIRS)) {
          var lo = Math.min(a.branch, b.branch), hi = Math.max(a.branch, b.branch);
          var cname = BRANCH_KO[lo] + BRANCH_KO[hi] + '충';
          if (!found[cname]) found[cname] = { id: cname, catalogId: '충', positions: [], extras: [], pairs: [] };
          if (found[cname].positions.indexOf(a.pos) === -1) found[cname].positions.push(a.pos);
          if (found[cname].positions.indexOf(b.pos) === -1) found[cname].positions.push(b.pos);
          found[cname].pairs.push(pairTxt);
          found[cname].nameOverride = BRANCH_KO[lo] + BRANCH_KO[hi] + '충';
          found[cname].hanjaOverride = BRANCHES[lo] + BRANCHES[hi] + '沖';
        }
      });
    });
    // 형: 寅巳·巳申, 丑戌·戌未, 子卯 + 자형(辰辰·午午·酉酉·亥亥)
    var hyeongPairs = [];
    brs.forEach(function (a, i) {
      brs.forEach(function (b, j) {
        if (j <= i) return;
        if (pairMatch(a.branch, b.branch, HYEONG_PAIRS)) {
          addPos('형살', a.pos); addPos('형살', b.pos);
          hyeongPairs.push(a.posName + '지 ' + BRANCHES[a.branch] + '·' + b.posName + '지 ' + BRANCHES[b.branch]);
        }
      });
    });
    SELF_HYEONG.forEach(function (sb) {
      var hit = brs.filter(function (b) { return b.branch === sb; });
      if (hit.length >= 2) {
        for (var x = 0; x < hit.length; x++) for (var y = x + 1; y < hit.length; y++) {
          addPos('형살', hit[x].pos); addPos('형살', hit[y].pos);
          hyeongPairs.push(hit[x].posName + '지 ' + BRANCHES[sb] + '·' + hit[y].posName + '지 ' + BRANCHES[sb]);
        }
      }
    });
    if (found['형살']) found['형살'].pairs = hyeongPairs.filter(function (v, i, a) { return a.indexOf(v) === i; });

    // ---- 귀인: 일간 기준 ----
    function addGuiin(id, targets) {
      brs.forEach(function (b) { if (targets.indexOf(b.branch) !== -1) addPos(id, b.pos); });
    }
    addGuiin('천을귀인', CHEONEUL[dayStemIdx]);
    addGuiin('태극귀인', TAEGEUK[dayStemIdx]);
    addGuiin('문창귀인', [MUNCHANG[dayStemIdx]]);
    addGuiin('학당귀인', [HAKDANG[dayStemIdx]]);

    // ---- 결과 조립 ----
    var list = [];
    Object.keys(found).forEach(function (id) {
      if (id === '__hyeonCount') return;
      var f = found[id];
      var cat = SAL_CATALOG[f.catalogId || id];
      if (!cat) return;
      if (f.catalogId === '충') cat = SAL_CATALOG['충'];
      if (!cat) return;
      var positions = f.positions.slice().sort(function (a, b) { return POS_ORDER.indexOf(a) - POS_ORDER.indexOf(b); });
      var name = f.nameOverride || cat.name || id;
      if (id === '도화살') name = '도화살(년살)';
      var where;
      if (cat.kind === 'sal' && ['원진', '귀문', '충', '형살'].indexOf(f.catalogId || id) !== -1) {
        where = positions.map(function (p) { return POS_KO[p] + '지'; }).join('·');
      } else if (positions.length === 4) {
        where = '원국';
      } else {
        where = positions.map(function (p) { return POS_JO[p]; }).join('·');
      }
      var item = {
        id: id,
        catalogId: f.catalogId || id,
        name: name,
        hanja: (found[id] && found[id].hanjaOverride) ? found[id].hanjaOverride : (id === '원진' ? '怨嗔' : id === '귀문' ? '鬼門' : id === '태극귀인' ? '太極貴人' : id === '천을귀인' ? '天乙貴人' : id === '문창귀인' ? '文昌貴人' : id === '학당귀인' ? '學堂貴人' : id === '망신살' ? '亡身殺' : id === '겁살' ? '劫殺' : id === '양인살' ? '羊刃殺' : id === '현침살' ? '懸針殺' : id === '화개살' ? '華蓋殺' : id === '도화살' ? '桃花殺' : id === '역마살' ? '驛馬殺' : id === '재살' ? '災殺' : id === '월살' ? '月殺' : id === '장성살' ? '將星殺' : id === '형살' ? '刑' : '沖'),
        kind: cat.kind,
        priority: cat.priority + (f.catalogId === '충' ? (positions.length * 0.01) : 0),
        nature: cat.nature,
        desc: cat.desc,
        rx: cat.rx,
        positions: positions,
        where: where,
        extras: f.extras || [],
        pairs: f.pairs || []
      };
      list.push(item);
    });
    list.sort(function (a, b) { return a.priority - b.priority; });
    // 충은 같은 kind 우선순위지만 카탈로그 id '충'
    return { list: list, sal12Full: sal12Full, relations: branchRelations(brs) };
  }

  /* ============================================================
     6. 대운 계산
     ============================================================ */
  function daeunSummary(calc, stemIdx, branchIdx) {
    var tg = tenGod(calc.day.stemIdx, stemIdx);
    var brEl = BRANCH_EL[branchIdx];
    var zeroFill = calc.zeroEls.indexOf(brEl) !== -1;
    var zf = {
      '비견': '기세를 세우는 10년.', '겁재': '겨루며 커지는 10년.',
      '식신': '표현이 이름을 얻는 10년.', '상관': '재주가 돈이 되는 10년.',
      '편재': '큰 재물이 흐르는 10년.', '정재': '재물의 문이 열리는 10년.',
      '편관': '압박이 자리로 바뀌는 10년.', '정관': '자리가 잡히는 10년.',
      '편인': '남다른 배움이 문을 여는 10년.', '정인': '문서가 문을 여는 10년.'
    };
    if (zeroFill) return '비어 있던 ' + eP(brEl, '이', '가') + ' 들어와 ' + zf[tg.name];
    return {
      '비견': '힘을 세우는 10년. 같은 편이 늘어난다.',
      '겁재': '겨루는 10년. 나눔과 씀씀이를 가린다.',
      '식신': '표현의 10년. 결과물이 밥이 된다.',
      '상관': '재주가 터지는 10년. 말끝을 다듬으면 돈이 된다.',
      '편재': '재물의 10년. 큰 돈이 흐르니 그릇을 묶는다.',
      '정재': '재물의 10년. 꾸준한 수입이 자리를 잡는다.',
      '편관': '시험의 10년. 압박을 기회로 바꾸면 자리가 오른다.',
      '정관': '자리의 10년. 책임과 이름이 함께 얹힌다.',
      '편인': '배움의 10년. 남다른 공부가 문을 연다.',
      '정인': '배움의 10년. 문서와 자격이 길을 연다.'
    }[tg.name];
  }

  function computeDaeun(calc, opts) {
    var birth = calc.solar, hour = calc.timeUnknown ? 12 : calc.input.h;
    var birthUtc = Date.UTC(birth.y, birth.m - 1, birth.d, calc.input.h, calc.input.mi || 0, 0) - KST_MS;
    var yStem = calc.year.stemIdx;
    var yang = (yStem % 2) === 0;
    var male = calc.input.gender === '남';
    var forward = (yang && male) || (!yang && !male); // 陽男陰女 순행, 陰男陽女 역행
    var diffMs, jie;
    if (forward) {
      diffMs = calc._nextJie.utc - birthUtc; jie = calc._nextJie;
    } else {
      diffMs = birthUtc - calc._prevJie.utc; jie = calc._prevJie;
    }
    var diffDays = diffMs / 86400000;
    var totalYears = diffDays / 3;
    var years = Math.floor(totalYears);
    var months = Math.round((totalYears - years) * 12);
    if (months >= 12) { years += 1; months -= 12; }
    var startYear = birth.y + years + (birth.m + months > 12 ? 1 : 0);
    var startAge = Math.max(1, startYear - birth.y + 1);

    var monthIdx = gzIdxOf(calc.month.stemIdx, calc.month.branchIdx);
    var list = [];
    var nowYear = opts && opts.nowYear ? opts.nowYear : (new Date().getFullYear());
    var currentIdx = Math.max(0, Math.floor((nowYear - startYear) / 10));
    var count = 4;
    var winStart = Math.max(0, currentIdx - 1);
    for (var i = winStart; i < winStart + count; i++) {
      var idx = mod(monthIdx + (forward ? (i + 1) : -(i + 1)), 60);
      var s = idx % 10, b = idx % 12;
      list.push({
        index: i, stemIdx: s, branchIdx: b,
        ganZhi: gzHan(s, b), ganZhiKor: gzKor(s, b),
        age: startAge + i * 10,
        startYear: startYear + i * 10,
        summary: daeunSummary(calc, s, b),
        isCurrent: i === currentIdx
      });
    }
    return {
      forward: forward, direction: forward ? '순행' : '역행',
      startAge: startAge, startYear: startYear, years: years, months: months,
      diffDays: diffDays, jieName: jie.ko, jieKst: fmtKST(jie.utc, true),
      currentIdx: currentIdx, list: list
    };
  }

  /* ============================================================
     7. 2027 정미년 월별 공수표
     ============================================================ */
  var THEME_BY_GROUP = {
    '인성': { key: '문서의 달', line: '묶지 못한 서류와 신청 하나를 끝낸다. 미루면 한 해가 밀린다.' },
    '식상': { key: '표현의 달', line: '안에 묵힌 생각을 밖으로 꺼내 보인다. 글·말·기록이 밥이 된다.' },
    '재성': { key: '재물의 달', line: '들어오는 돈의 그릇을 먼저 묶는다. 계획 없는 씀씀이만 끊으면 된다.' },
    '관성': { key: '자리의 달', line: '맡은 자리의 책임이 또렷해진다. 이름을 걸 일은 이때 매듭짓는다.' },
    '비겁': { key: '경쟁의 달', line: '비슷한 자리에서 사람과 부딪힌다. 같이 갈 사람과 끊을 일을 가린다.' }
  };
  function monthPillarAt(y, m, d, h, mi) {
    var moments = getJieMoments(y);
    var utc = Date.UTC(y, m - 1, d, h, mi || 0, 0) - KST_MS;
    var lichun = null, prev = null, i;
    for (i = 0; i < moments.length; i++) {
      if (moments[i].name === '立春' && kstYearOf(moments[i].utc) === y) lichun = moments[i];
      if (moments[i].utc <= utc) prev = moments[i];
    }
    var sajuYear = (lichun && utc < lichun.utc) ? y - 1 : y;
    var yearStem = mod(sajuYear - 4, 10);
    var order = prev ? prev.order : 0;
    var mStem = mod((yearStem % 5) * 2 + 2 + order, 10);
    var mBranch = mod(2 + order, 12);
    return { stemIdx: mStem, branchIdx: mBranch, order: order, sajuYear: sajuYear };
  }
  function compute2027Months(calc) {
    var out = [], m;
    for (m = 1; m <= 12; m++) {
      var mp = monthPillarAt(2027, m, 15, 12, 0);
      var tg = tenGod(calc.day.stemIdx, mp.stemIdx);
      var base = THEME_BY_GROUP[tg.group];
      var brEl = BRANCH_EL[mp.branchIdx];
      var theme = base.key, line = base.line;
      var rel = relationWithNatal(calc.branches, mp.branchIdx);
      var fillsZero = calc.zeroEls.indexOf(brEl) !== -1;
      var clash = rel.clash.length > 0, combine = rel.combine.length > 0;
      var prefix = '';
      if (clash) {
        prefix += '원국의 ' + rel.clash.map(function (c) { return c.posName + '지 ' + BRANCH_KO[c.branch] + (hasBatchim(BRANCH_KO[c.branch]) ? '과' : '와'); }).join(', ') + ' 부딪히는 달. 말을 반 박자 늦추게. ';
      }
      if (combine) {
        prefix += '원국의 ' + rel.combine.map(function (c) { return c.posName + '지 ' + BRANCH_KO[c.branch] + (hasBatchim(BRANCH_KO[c.branch]) ? '과' : '와'); }).join(', ') + ' 묶이는 달. ';
      }
      if (fillsZero) {
        theme = eul(brEl) + ' 채우는 달';
        line = prefix + '비어 있던 ' + eP(brEl, '이', '가') + ' 들어오는 달. ' + ELEM_RX[brEl] + '로 그 기운을 채우면 일이 풀린다.';
      } else {
        line = prefix ? (prefix + base.line) : base.line;
      }
      out.push({
        month: m, ganZhi: gzHan(mp.stemIdx, mp.branchIdx), ganZhiKor: gzKor(mp.stemIdx, mp.branchIdx),
        stemIdx: mp.stemIdx, branchIdx: mp.branchIdx, stemEl: STEM_EL[mp.stemIdx], branchEl: brEl,
        tenGod: tg.name, tenGodGroup: tg.group,
        theme: theme, line: line, clash: clash, combine: combine, fillsZero: fillsZero, locked: m > 3
      });
    }
    return out;
  }

  /* ============================================================
     8. 동적 해석 문구
     ============================================================ */
  function buildTexts(calc) {
    var counts = calc.counts, zeros = calc.zeroEls, excess = calc.excessEls;
    var day = calc.dayMaster, profile = DAY_PROFILES[day.stemIdx];
    var found = calc.sinsal;
    function byId(id) { return found.filter(function (s) { return s.id === id || s.catalogId === id; }); }
    function names(list) { return list.map(function (s) { return s.name; }).join('·'); }
    function positions(list) { return list.map(function (s) { return s.name + '(' + s.where + ')'; }).join('·'); }

    // ---------- 무료 3문단 ----------
    var gui = found.filter(function (s) { return s.id === '태극귀인' || s.id === '천을귀인'; });
    var hwa = found.filter(function (s) { return s.id === '화개살'; })[0];
    var hyeon = found.filter(function (s) { return s.id === '현침살'; })[0];
    var mun = found.filter(function (s) { return s.id === '문창귀인' || s.id === '학당귀인'; });
    var p1 = '이리 앉게. 자네 원국을 양끝으로 펼쳐 보니, ' + calc.ganZhi.yearKor + '년·' + calc.ganZhi.monthKor + '월에 ';
    if (gui.length) {
      p1 += positions(gui) + '이 서 있어. 큰일이 닥쳐도 끝내 한 번은 숨통이 트이는 건 그 줄이 뒤에 서 있기 때문일세. ';
    } else {
      p1 += '귀인 줄은 한 자리 비어 있으나, 뿌리와 말년을 받치는 줄은 조용히 살아 있네. 큰일이 닥치면 주변을 먼저 둘러보게. ';
    }
    if (hwa) p1 += '그 옆을 화개살이 지키고 있어 남들이 놓치는 낌새를 먼저 읽어내는 촉도 거기서 내려온 것이고. ';
    if (hyeon) p1 += '현침살이 손끝과 말끝을 날카롭게 세워 두었네. ';
    if (mun.length) p1 += names(mun) + '이 글과 문서로 정리하는 재주를 보태 주지.';
    if (!hwa && !hyeon && !mun.length) p1 += '원국에 날선 살은 적으니, 한 곳에 오래 앉아 손끝으로 결을 다듬는 쪽이 맞네.';

    var exTxt = excess.map(function (e) { return eLabel(e) + ' ' + NUM_WORD[counts[e]] + ' 개'; }).join('·');
    var exNote = excess.map(function (e) { return ELEM_EXCESS[e]; }).join(' ');
    var p2 = profile.title + ' 일간일세. ' + profile.desc + ' ';
    if (excess.length) {
      p2 += '원국을 열어 보면 ' + exTxt + '가 무겁게 앉아 있네. ' + exNote + ' ';
    } else {
      p2 += '오행이 고루 퍼져 있어 어느 한쪽으로 치우치지 않았네. ';
    }
    p2 += profile.work + '에서 복이 제대로 트이는 팔자일세. ' + profile.shadow;

    var p3 = '';
    if (zeros.length) {
      var zLast = ELEM_KO[zeros[zeros.length - 1]];
      p3 += '다만 원국에 ' + zeros.map(eLabel).join('·') + (hasBatchim(zLast) ? '이' : '가') + ' 비어 있네. ';
      p3 += zeros.map(function (e) { return eLabel(e) + ' 보완에는 ' + ELEM_RX[e]; }).join('. ') + '. ';
      p3 += '밖에서 계속 채워 줘야 하지. ';
    } else {
      p3 += '원국에 빈 오행은 없네. 다만 ' + (excess.length ? exTxt : '고른 기운') + '가 세니, 넘치는 쪽을 덜어 내는 쪽으로 살펴야 하지. ';
    }
    p3 += build2027Sentence(calc);
    var freeParas = [p1, p2, p3];

    // ---------- 오행 차트 한 줄 ----------
    function subjP(list) { var last = ELEM_KO[list[list.length - 1]]; return hasBatchim(last) ? '이' : '가'; }
    var chartNote = '';
    if (excess.length || zeros.length) {
      if (excess.length) chartNote += excess.map(function (e) { return ELEM_KO[e]; }).join('·') + subjP(excess) + ' 단단하고 ';
      if (zeros.length) chartNote += zeros.map(function (e) { return ELEM_KO[e]; }).join('·') + subjP(zeros) + ' 비어 있다. ';
      var zrx = zeros.map(function (e) { return ELEM_RX_SHORT[e]; }).join('·');
      chartNote += profile.profit + ' ' + (zeros.length ? zrx + (hasBatchim(zrx) ? '으로' : '로') + ' 채운다.' : '넘치는 기운을 덜어 내며 간다.');
    } else {
      chartNote = '다섯 오행이 고루 돌아 기복이 적다. ' + profile.profit + ' 한 우물을 깊게 파면 그대로 그릇이 된다.';
    }

    // ---------- 표준 잠금 미리보기 6장 ----------
    var ghost = [];
    var rootNames = [];
    if (gui.length) rootNames.push(names(gui));
    if (hwa) rootNames.push('화개살');
    ghost.push({
      h: '제2장 · 조상 줄과 내 뿌리',
      p: (rootNames.length ? calc.ganZhi.yearKor + '년·' + calc.ganZhi.monthKor + '월에 ' + rootNames.join('과 ') + '이 걸려 있다. ' : '연주의 뿌리 줄은 옅으나 ') +
         '윗대에서 내려오는 보이지 않는 울타리가 두텁다는 뜻으로, 큰일이 닥쳐도 끝내 한 번은 숨통이 트이는 사람이다. 뿌리와 말년을 양끝에서 받치고 있으니, 서두르지 말고 오래 가는 쪽이 이긴다.'
    });
    var wealthEl = CONTROLS[day.el];
    var wealthCnt = counts[wealthEl];
    ghost.push({
      h: '제3장 · 재물과 일의 흐름',
      p: (wealthCnt === 0
        ? '원국에 재성인 ' + eP(wealthEl, '이', '가') + ' 비어 있어 들어온 돈이 머무르기 쉬운 결은 아니다. '
        : '원국에 재성인 ' + eP(wealthEl, '이', '가') + ' ' + wealthCnt + '개 있어 돈이 들어올 길은 열려 있으나 씀씀이도 함께 커진다. ') +
        '자동저축과 분리계좌로 그릇을 먼저 묶어 두면 새나가는 돈이 줄어든다. 한 방에 크게 당기는 도박형이 아니라, 실력과 문서를 쌓아 단가를 높이는 팔자다.'
    });
    var relList = found.filter(function (s) { return s.id === '원진' || s.id === '귀문' || s.catalogId === '충' || s.id === '형살'; });
    ghost.push({
      h: '제4장 · 인연의 흐름',
      p: (relList.length
        ? '원국에 ' + names(relList) + '이 섞여 있어 겉은 시원해도 속으로는 상대의 말 한마디를 오래 씹는 성질이다. '
        : '원국에 원진·귀문이 없어 관계의 매듭은 단순한 편이다. ') +
        '2027년에는 내 공을 알아보는 사람이 곁에 남고, 소모하는 인연은 스스로 정리된다. 마음이 급해 먼저 패를 보이지 말고 세 달은 지켜보게.'
    });
    var h1 = [], h2 = [], clashMonths = [], zeroMonths = [];
    calc.months.forEach(function (m) {
      if (m.month <= 6) h1.push(m.theme); else h2.push(m.theme);
      if (m.clash) clashMonths.push(m.month + '월');
      if (m.fillsZero) zeroMonths.push(m.month + '월');
    });
    function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
    ghost.push({
      h: '제5장 · 2027 정미년 상·하반기',
      p: '상반기에는 ' + uniq(h1).slice(0, 3).join('·') + '이 이어지고, ' +
         (zeroMonths.length ? zeroMonths.join('·') + '에 비어 있던 기운이 들어온다. ' : '') +
         '하반기에는 ' + uniq(h2).slice(0, 3).join('·') + '이 지나간다. ' +
         (clashMonths.length ? '특히 ' + clashMonths.join('·') + '에는 원국과 지지가 부딪히니 구두 약속만 피하면 된다.' : '부딪히는 달이 적어 흐름을 타기 좋다.')
    });
    var topSal = calc.topSal;
    ghost.push({
      h: '제6장 · 일상 액땜 처방',
      p: (zeros.length ? zeros.map(function (e) { return eLabel(e) + ' 보완에는 ' + ELEM_RX[e]; }).join('. ') + '. ' : '') +
         (topSal ? '가장 먼저 걸리는 ' + topSal.name + '에는 ' + topSal.rx.split('. ')[0] + '. ' : '') +
         '미뤄 둔 치과와 건강검진을 끝내는 것이 가장 값싼 액땜이다.'
    });

    // ---------- 요즘 고민 맞춤 답변 ----------
    var concernReply = tailoredReply(calc.input.concern, calc, profile);

    // ---------- 4주 무비용 루틴 ----------
    var routine = [];
    routine.push({
      w: '1주', t: '비우기',
      p: '현관·지갑·책상 서랍의 영수증과 못 쓰는 물건을 버린다.' + (calc.relations.chong.length ? ' 충이 있는 원국일수록 미련 없이 비우는 것이 약이 된다.' : '')
    });
    if (zeros.indexOf('화') !== -1) {
      routine.push({ w: '2주', t: '불 밝히기', p: '아침 햇볕 5분. 책상에 따뜻한 전구색 한 등.' });
    } else if (counts['화'] >= 3) {
      routine.push({ w: '2주', t: '열 내리기', p: '늦은 밤 카페인과 화면을 줄이고 미지근한 물로 씻는다.' });
    } else {
      routine.push({ w: '2주', t: '햇볕 맞기', p: '아침 햇볕 10분으로 하루 리듬을 맞춘다.' });
    }
    if (zeros.indexOf('수') !== -1) {
      routine.push({ w: '3주', t: '물 들이기', p: '주 1회 현관 바닥 물걸레. 창문은 하루 두 번 활짝.' });
    } else {
      routine.push({ w: '3주', t: '흐름 정리', p: '미뤄 둔 연락 하나에 답하고, 물을 자주 마신다.' });
    }
    routine.push({
      w: '4주', t: '베풀기',
      p: '가까운 사람에게 밥 한 끼 먼저. 미뤄 둔 검진을 예약한다.' + (topSal ? ' ' + topSal.name + ' 처방: ' + topSal.rx.split('. ')[0] + '.' : '')
    });

    // ---------- 계산 근거 주석 ----------
    var notes = [];
    notes.push('한국 표준시(KST, UTC+9) 기준(역사적 서머타임 미반영) · 년주는 입춘, 월주는 24절기 절입 시각 기준');
    notes.push('일주는 자정(00:00) 기준(조자시) · 진태양시 보정은 하지 않음');
    notes.push('적용 절입: ' + calc._prevJie.ko + ' ' + fmtKST(calc._prevJie.utc) + ' KST');
    if (calc.input.cal !== '양력') {
      notes.push(calc.input.cal + ' ' + calc.input.y + '.' + pad2(calc.input.m) + '.' + pad2(calc.input.d) + ' → 양력 ' + calc.solar.y + '.' + pad2(calc.solar.m) + '.' + pad2(calc.solar.d) + ' 변환');
    }
    if (calc.timeUnknown) notes.push('태어난 시를 모르므로 시주는 미상 처리, 3기둥 6글자로 오행을 셈');
    if (!calc.timeUnknown && calc.input.h === 23) notes.push('23:00~23:59 출생은 자정 기준(조자시)으로 일주를 당일로 두고 시주를 계산했음. 야자시 기준이면 일주가 다음 날로 바뀜');
    var calcNote = '※ ' + notes.join(' · ');

    return { freeParas: freeParas, chartNote: chartNote, ghost: ghost, concernReply: concernReply, routine: routine, calcNote: calcNote };
  }

  function build2027Sentence(calc) {
    var y = calc.year2027, z = calc.zeroEls;
    var s = '';
    if (y.fillsZero.length) {
      var fe = y.fillsZero[0];
      var phrase;
      if (fe === '화') phrase = '그 불(火)이 하늘에서 똑 떨어져 들어오니';
      else if (fe === '수') phrase = '그 물(水)이 길을 열어 들어오니';
      else if (fe === '목') phrase = '그 나무(木) 기운이 뻗어 올라오니';
      else if (fe === '금') phrase = '그 금(金) 기운이 결을 세워 들어오니';
      else phrase = '그 흙(土) 기운이 자리를 잡아 들어오니';
      s += '2027 정미년(丁未)에 ' + phrase + ', 묵혀 둔 것이 드디어 이름과 결과로 굳는 해가 될 것이야. ';
    } else {
      s += '2027 정미년은 丁(火)·未(土)의 기운이 들어오는 해라, 비어 있던 오행을 채우기보다 이미 단단한 기운을 다스리는 해가 될 것이야. ';
    }
    var cl = y.clashes;
    if (cl.length) {
      var cm = calc.months.filter(function (m) { return m.clash; }).map(function (m) { return m.month + '월'; });
      s += '다만 정미년의 未가 ' + cl.map(function (c) { return c.posName + '지 ' + c.branchKo + (hasBatchim(c.branchKo) ? '과' : '와'); }).join(', ') + ' 부딪히니, ' +
           (cm.length ? cm.join('·') + '에는 ' : '') + '말을 반 박자 늦추고 크게 부딪힐 일은 하루 묵혀 결정하게. ';
    }
    s += '겁낼 건 하나도 없네.';
    return s;
  }

  function tailoredReply(concern, calc, profile) {
    var t = (concern || '').replace(/\s+/g, ' ').trim();
    var has = function () { return Array.prototype.some.call(arguments, function (k) { return t.indexOf(k) !== -1; }); };
    var counts = calc.counts, zeros = calc.zeroEls, excess = calc.excessEls;
    var exTxt = excess.length ? excess.map(function (e) { return eLabel(e) + ' ' + counts[e] + '개'; }).join('·') : '고른 오행';
    var zLast = zeros.length ? ELEM_KO[zeros[zeros.length - 1]] : '';
    var zTxt = zeros.length ? zeros.map(eLabel).join('·') + (hasBatchim(zLast) ? '이' : '가') + ' 비어 있으니' : '빈 오행 없이 고르니';
    var flavor = '자네는 ' + profile.title + ' 일간에 ' + exTxt + '가 세고 ' + zTxt + ', ' + profile.profit + ' ' + (zeros.length ? (function(){ var s0 = zeros.map(function (e) { return ELEM_RX_SHORT[e]; }).join('·'); return s0 + (hasBatchim(s0) ? '을' : '를'); })() + ' 곁에 두게.' : '넘치는 기운을 덜어 내며 가게.');
    if (!t) {
      return '고민을 적지 않았다면, 우선은 자리와 돈의 그릇부터 짚게. 정미년은 판을 옮기기보다 옮길 자리를 굳히는 해일세. ' + flavor;
    }
    var base;
    if (has('이직', '옮길', '퇴사', '회사', '직장', '커리어', '일을', '일이')) {
      if (has('돈', '월급', '급여', '재물', '수입')) {
        base = '옮기는 해가 아니라, 옮길 자리를 굳히는 해일세. 정미년엔 이름이 박히는 자리와 급여가 함께 움직이니, 새 자리보다 ‘내 이름이 남는 자리’를 기준으로 보게.';
      } else {
        base = '지금 자리가 견딜 만한지는 급여가 아니라 ‘내 이름이 박히는가’로 가리게. 정미년은 판을 옮기는 해가 아니라, 옮길 자리를 굳히는 해일세.';
      }
    } else if (has('돈', '재물', '월급', '급여', '투자', '적금', '수입', '수익', '지출')) {
      base = '들어온 돈이 머물지 않는 결이면, 크게 불리기보다 그릇을 먼저 묶게 — 자동이체와 분리계좌, 그리고 무리한 투기만 피하면 굶을 일은 없네.';
    } else if (has('연애', '결혼', '인연', '남자', '사랑', '만남', '애정', '썸')) {
      base = '정미년엔 내 공을 알아보는 사람이 곁에 남고, 소모하는 인연은 스스로 정리되는 해일세. 마음이 급해 먼저 패를 보이지 말고, 세 달은 지켜보게.';
    } else if (has('시험', '공부', '자격', '책', '출간', '유튜브', '브랜드', '창업', '사업', '글')) {
      base = '묵혀 둔 글과 기획이 2027 정미년에 이름을 얻는 해일세. 지금은 넓히기보다 하나를 끝내게 — 끝낸 문서가 곧 운을 여는 열쇠야.';
    } else if (has('건강', '병원', '몸', '수술', '다이어트', '잠')) {
      base = '몸의 열기와 순환을 먼저 챙기게. 밤늦은 생각을 줄이고 오전 햇볕과 물을 가까이 두면 정미년의 기운이 한결 곱게 붙네.';
    } else {
      base = '자네가 적어 보낸 그 한 줄이 이 사주의 급한 자리일세. 정미년은 흩어져 있던 것을 하나로 묶는 해이니, 올해 안에 끝낼 일 하나만 정해 손에 쥐게.';
    }
    return base + ' ' + flavor;
  }

  /* ============================================================
     9. 메인 calculate()
     ============================================================ */
  function calculate(input, opts) {
    input = input || {};
    opts = opts || {};
    var gender = input.gender === '남' ? '남' : '여';
    var cal = input.cal || '양력';
    var y = parseInt(input.y, 10), m = parseInt(input.m, 10), d = parseInt(input.d, 10);
    var timeUnknown = !!input.timeUnknown;
    var h = timeUnknown ? 0 : (parseInt(input.h, 10) || 0);
    var mi = timeUnknown ? 0 : (parseInt(input.mi, 10) || 0);
    if (!y || !m || !d) throw new Error('생년월일을 먼저 선택하게.');
    if (m < 1 || m > 12 || d < 1 || d > 31) throw new Error('생년월일이 달력에 없네. 다시 확인하게.');
    if (!timeUnknown && (h < 0 || h > 23 || mi < 0 || mi > 59)) throw new Error('태어난 시각을 다시 확인하게.');

    var solar;
    if (cal === '양력') {
      var dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
      if (d > dim) throw new Error(y + '년 ' + m + '월에는 ' + d + '일이 없네. 생년월일을 다시 확인하게.');
      solar = { y: y, m: m, d: d };
    } else {
      var isLeap = cal === '음력 윤달';
      if (isLeap && lunarLeapMonth(y) !== m) throw new Error('음력 ' + y + '년에는 윤' + m + '월이 없네. 윤달을 확인하게.');
      var conv = lunarToSolar(y, m, d, isLeap);
      if (!conv) throw new Error('음력 ' + y + '년 ' + m + '월 ' + d + '일이 달력에 없네. 생년월일을 다시 확인하게.');
      solar = conv;
    }

    var moments = getJieMoments(solar.y);
    var birthUtc = Date.UTC(solar.y, solar.m - 1, solar.d, h, mi, 0) - KST_MS;
    var lichun = null;
    moments.forEach(function (jt) { if (jt.name === '立春' && kstYearOf(jt.utc) === solar.y) lichun = jt; });
    if (!lichun) throw new Error('입춘 시각을 계산하지 못했습니다.');
    var sajuYear = birthUtc < lichun.utc ? solar.y - 1 : solar.y;

    var prevJie = null, nextJie = null;
    for (var i = 0; i < moments.length; i++) {
      if (moments[i].utc <= birthUtc) prevJie = moments[i];
      else if (!nextJie) nextJie = moments[i];
    }
    if (!prevJie || !nextJie) throw new Error('절입 시각을 찾지 못했습니다.');

    var yStem = mod(sajuYear - 4, 10), yBranch = mod(sajuYear - 4, 12);
    var order = prevJie.order;
    var mStem = mod((yStem % 5) * 2 + 2 + order, 10), mBranch = mod(2 + order, 12);

    // 일주: 1991-02-08 = 己酉(60갑자 인덱스 45) 앵커 + 그레고리력 JDN 차이 (자정 기준)
    function jdn(yy, mm, dd) {
      var a = Math.floor((14 - mm) / 12), y2 = yy + 4800 - a, m2 = mm + 12 * a - 3;
      return dd + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
    }
    var JDN_REF = jdn(1991, 2, 8);
    var dayIdx = mod(45 + (jdn(solar.y, solar.m, solar.d) - JDN_REF), 60);
    var dStem = dayIdx % 10, dBranch = dayIdx % 12;

    var hourStem = null, hourBranch = null;
    if (!timeUnknown) {
      hourBranch = Math.floor(((h + 1) % 24) / 2);
      hourStem = ((dStem % 5) * 2 + hourBranch) % 10;
    }

    var pillars = [
      { key: 'year', label: '년주', stemIdx: yStem, branchIdx: yBranch, stem: STEMS[yStem], branch: BRANCHES[yBranch], stemEl: STEM_EL[yStem], branchEl: BRANCH_EL[yBranch], unknown: false },
      { key: 'month', label: '월주', stemIdx: mStem, branchIdx: mBranch, stem: STEMS[mStem], branch: BRANCHES[mBranch], stemEl: STEM_EL[mStem], branchEl: BRANCH_EL[mBranch], unknown: false },
      { key: 'day', label: '일주', stemIdx: dStem, branchIdx: dBranch, stem: STEMS[dStem], branch: BRANCHES[dBranch], stemEl: STEM_EL[dStem], branchEl: BRANCH_EL[dBranch], unknown: false },
      timeUnknown
        ? { key: 'hour', label: '시주', unknown: true }
        : { key: 'hour', label: '시주', stemIdx: hourStem, branchIdx: hourBranch, stem: STEMS[hourStem], branch: BRANCHES[hourBranch], stemEl: STEM_EL[hourStem], branchEl: BRANCH_EL[hourBranch], unknown: false }
    ];
    pillars.forEach(function (p) { if (!p.unknown) p.ganZhi = p.stem + p.branch; });

    var counts = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
    pillars.forEach(function (p) {
      if (p.unknown) return;
      counts[p.stemEl]++; counts[p.branchEl]++;
    });
    var zeroEls = ELEMS.filter(function (e) { return counts[e] === 0; });
    var excessEls = ELEMS.filter(function (e) { return counts[e] >= 3; });
    var totalChars = timeUnknown ? 6 : 8;

    var ganZhi = {
      year: gzHan(yStem, yBranch), yearKor: gzKor(yStem, yBranch),
      month: gzHan(mStem, mBranch), monthKor: gzKor(mStem, mBranch),
      day: gzHan(dStem, dBranch), dayKor: gzKor(dStem, dBranch),
      hour: timeUnknown ? null : gzHan(hourStem, hourBranch), hourKor: timeUnknown ? null : gzKor(hourStem, hourBranch)
    };
    var pillarsLine = ganZhi.yearKor + '년 · ' + ganZhi.monthKor + '월 · ' + ganZhi.dayKor + '일 · ' + (timeUnknown ? '시 미상' : ganZhi.hourKor + '시');

    var calc = {
      version: '2.0',
      input: { name: input.name || '', gender: gender, cal: cal, y: y, m: m, d: d, h: timeUnknown ? null : h, mi: timeUnknown ? null : mi, timeUnknown: timeUnknown, concern: input.concern || '' },
      solar: solar,
      timeUnknown: timeUnknown,
      totalChars: totalChars,
      pillars: pillars,
      branches: pillars.filter(function (p) { return !p.unknown; }).map(function (p) { return { pos: p.key, posName: POS_KO[p.key], branch: p.branchIdx, stem: p.stemIdx }; }),
      year: { stemIdx: yStem, branchIdx: yBranch },
      month: { stemIdx: mStem, branchIdx: mBranch },
      day: { stemIdx: dStem, branchIdx: dBranch, stem: STEMS[dStem], branch: BRANCHES[dBranch], el: STEM_EL[dStem], yinYang: dStem % 2 === 0 ? '양' : '음' },
      hour: timeUnknown ? null : { stemIdx: hourStem, branchIdx: hourBranch },
      ganZhi: ganZhi,
      pillarsLine: pillarsLine,
      counts: counts,
      zeroEls: zeroEls,
      excessEls: excessEls,
      dayMaster: { stemIdx: dStem, stem: STEMS[dStem], el: STEM_EL[dStem], title: DAY_PROFILES[dStem].title },
      _prevJie: prevJie,
      _nextJie: nextJie,
      jieqi: {
        prev: { name: prevJie.ko, han: prevJie.name, kst: fmtKST(prevJie.utc, true) },
        next: { name: nextJie.ko, han: nextJie.name, kst: fmtKST(nextJie.utc, true) },
        lichun: { kst: fmtKST(lichun.utc, true) }
      },
      hourNote: (!timeUnknown && h === 23) ? '23시대(子時) 안내' : null
    };

    var detected = detectSinsal(calc);
    calc.sinsal = detected.list;
    calc.sal12Full = detected.sal12Full;
    calc.relations = detected.relations;
    calc.sinsalNames = detected.list.map(function (s) { return s.name; });
    calc.topSal = detected.list.filter(function (s) { return s.kind === 'sal'; })[0] || null;

    calc.year2027 = (function () {
      var y27Stem = 3, y27Branch = 7; // 丁未
      var branchEl = BRANCH_EL[y27Branch];
      var fills = [];
      if (zeroEls.indexOf(STEM_EL[y27Stem]) !== -1) fills.push(STEM_EL[y27Stem]);
      if (zeroEls.indexOf(branchEl) !== -1 && fills.indexOf(branchEl) === -1) fills.push(branchEl);
      var clashes = calc.branches.filter(function (b) { return pairMatch(b.branch, y27Branch, CHONG_PAIRS); })
        .map(function (b) { return { posName: b.posName, branch: b.branch, branchKo: BRANCH_KO[b.branch] }; });
      return {
        ganZhi: '丁未', ganZhiKor: '정미', stemEl: '화', branchEl: branchEl,
        tenGodGroup: tenGod(dStem, y27Stem).group, fillsZero: fills, clashes: clashes
      };
    })();

    calc.months = compute2027Months(calc);
    calc.daeun = computeDaeun(calc, opts);
    calc.texts = buildTexts(calc);
    return calc;
  }

  root.SajuEngine = {
    version: '2.0',
    calculate: calculate,
    lunarToSolar: lunarToSolar,
    lunarLeapMonth: lunarLeapMonth,
    lunarMonthDays: lunarMonthDays,
    getJieMoments: getJieMoments,
    tenGod: tenGod,
    _catalog: SAL_CATALOG
  };
})(typeof window !== 'undefined' ? window : this);
