// Rocket AR 展示清單，依序為圖檔、名稱、repo、原作者和模型來源。
const rockets = [
  ['sls', 'SLS', 'ar_t1', 'clarence365', 'space-launch-system-sls-8f4714d8ea4f44f983efa8ae2a53e0de'],
  ['ari', 'Ariane 5', 'ar_ari', 'bobymonsuta', 'ariane-5-model-88a1de562245402da653bc1ae92b1b91'],
  ['ele', 'Electron', 'ar_ele', 'Stanley Creative', 'electron-rocket-lab-0376dfab27574a909cb8714841379894'],
  ['hiia', 'H-IIA', 'ar_hiia', 'MarioK', 'h-iia-rocket-99a86c831c2a4b24bdd42365e382427e'],
  ['lm5', 'Long March 5', 'ar_lm5', 'andertan', 'long-march-5-rocket-4da241732264439c9112e66ebc3e16e8'],
  ['neu', 'Neutron', 'ar_neu', 'clarence365', 'rocketlab-neutron-rocket-ca4bbcb8e0ba4a128c78efa5d67524c3'],
  ['pslv', 'PSLV', 'ar_pslv', 'Neel3Dartist', 'pslv-c40-c7066310704040a9bf0c86d7d21ab94f']
];

const prints = [
  ['狐獴生日獎盃', '3806968-meerkat-birthday-trophy-no-ams-needed#profileId-4390532'],
  ['飛鏢洞洞板套組', '3540076-darts_pegboard_set'],
  ['Chameleon Ultra 保護殼', '3539710-chameleon-ultra-protective-case'],
  ['DJI RC 平板支架', '3539480-dji-rc-tablet-holder'],
  ['手勢臨時停車牌', '2459620-hand-gesture-temporary-parking-signshou-shi-ting-c'],
  ['鴨鴨便盆', '2379545-duck-potty'],
  ['錢幣展示架', '2177064-coin-display-holder'],
  ['手持篩網', '1666250-sifting-screen'],
  ['PEI 列印板清潔薄片', '1571754-single-layer-for-cleaning-pei-plate'],
  ['AMS Lite 支架 · Sunlu S4', '1380784-ams-lite-holder-for-sunlu-s4']
];

const projects = [
  {
    id: 'mini4', title: 'Mini4', subtitle: '雙軸桌邊測試', category: '航太實驗', year: 2026,
    tech: ['ARRC', 'MATLAB / Simulink', 'Simscape', '閉迴路驗證'],
    summary: '我在雙軸台架上量測電動缸的反應延遲，加入分軸前饋後，圓軌跡最後兩圈的向量追蹤誤差降低 69.9%。',
    cover: 'mini4-test.jpg',
    media: [['mini4-test.mp4','桌邊診斷測試 · 無聲版']],
  },
  {
    id: 'nervloop', title: 'NervLoop', subtitle: '肌電仿生手', category: '硬體整合', year: 2026,
    tech: ['sEMG', '手勢辨識', '馬達控制', 'WebGL'],
    summary: '我用六通道肌電區分放鬆與張手，讓使用者握住後能放鬆肌肉，主動張手時再鬆開。',
    media: [['nervloop.mp4','手勢與仿生手實機對照','thumbs/nervloop.webp']],
    links: [['NervLoop 官網與實機紀錄','https://nervloop.com/#demo'],['旋轉 3D 模型與切換手勢','https://nervloop.com/#technology']]
  },
  {
    id: 'ssto', title: 'SSTO', subtitle: '交大太空探空火箭', category: '航太實驗', year: 2024,
    tech: ['陽明交大太空系統工程研究所', '系統整合', '飛行前驗證'],
    summary: '我在 11 人團隊中協調子系統介面與飛行前驗證。SSTO 從屏東旭海升空，飛行 2 分 02 秒後全箭回收。',
    media: [['ssto-lab.png','交大太空團隊與完成組裝的 SSTO'],['ssto-render.png','SSTO 箭體外觀模型'],['ssto-launch.png','2024 年 8 月 5 日 · 屏東旭海發射場'],['ssto-field.png','回收後的箭體與降落傘'],['ssto-team.jpg','團隊完成回收後的合照']],
    links: [['陽明交大報導','https://nctu-alumni-voice.sec.nycu.edu.tw/?p=5069'],['中央社報導','https://www.cna.com.tw/news/ait/202408050203.aspx']]
  },
  {
    id: 'priora', title: 'Priora', subtitle: '群體回答分布預測', category: 'AI 研究', year: 2026,
    tech: ['AI-Stand → Gnosis', 'Python', 'scikit-learn', 'GSS'],
    summary: '從 AI-Stand 到 Gnosis，我用歷年問卷預測群體回答比例。同題同年分組測試，最高票選項命中率達 77.41%。',
    links: [['Gnosis 原始碼','https://github.com/Hysus12/Gnosis-public'],['驗證數據','https://github.com/Hysus12/Gnosis-public/blob/main/docs/gss-results.json'],['AI-Stand 實驗','https://github.com/Hysus12/AI-Stand/blob/b585371b242e77d70f39b85fa2d92314052486d7/reports/benchmarks/gss_prompt_benchmark_summary_formal50.md']]
  },
  {
    id: 'magnus', title: '馬格火箭', subtitle: 'LIBRA 與 SCORPIO', year: '2021–2025', category: '航太實驗',
    tech: ['Magnus Rocket', '系統整合', '展場與飛行紀錄'],
    summary: '參與 LIBRA 與 SCORPIO 系列的子系統整合，開發發射場操作 App 和生產測試工具。',
    media: [['magnus-booth.png','馬格火箭展場 · 左為 LIBRA，右為 SCORPIO III'],['libra.png','LIBRA 獨照 · 箭身下方可見收折的腳架']],
    film: ['NxViplyqR7w','SCORPIO II 發射與回收'],
    related: ['wheel','landing','tvc']
  },
  {
    id: 'wheel', title: '反應輪', subtitle: '馬格火箭動量輪模組', year: 2023, category: '航太實驗',
    tech: ['Reaction Wheel', '機電整合', '馬格火箭'],
    summary: '我在馬格火箭製作的第一版反應輪，將輪體、馬達與支座整合為一個模組。',
    media: [['magnus-wheel.png','2023 年 5 月 · 馬格火箭第一版反應輪原型']],
    related: ['magnus','tvc']
  },
  {
    id: 'landing', title: '著陸腳架', subtitle: '模型火箭收折機構', year: 2022, category: '航太實驗',
    tech: ['Landing Leg', '機構原型', '展開測試'],
    summary: '我把四支腳架做成收折式，收起時貼近箭身，展開後能增加支撐範圍。',
    cover: 'landing-legs.png',
    media: [['landing.mp4','單支腳架展開 · 約 2 秒，循環播放','landing.jpg'],['landing-legs.png','四支腳架完全展開後的桌面支撐狀態']],
    related: ['magnus','tvc']
  },
  {
    id: 'tvc', title: 'TVC', subtitle: '模型火箭推力向量機構', year: 2023, category: '航太實驗',
    tech: ['Thrust Vector Control', '機構整合', '動作測試'],
    summary: '我為模型火箭製作推力向量控制原型，在箭尾測試機構的偏轉動作。',
    cover: 'tvc.jpg',
    media: [['tvc.mp4','模型火箭 TVC 原型 · 23 秒無聲實拍']],
    related: ['magnus','mini4']
  },
  {
    id: 'virgo', title: 'Virgo-Pilot', subtitle: '六層飛控主板', category: '硬體整合', year: 2026,
    repo: 'VirgoPilot', tech: ['KiCad', 'STM32H573', 'ESP32-S3'],
    summary: '我把飛控韌體測試需要的感測、控制與記錄整合在一塊六層板上，提供 8 路 PWM、2 組編碼器回授及 2 路 CAN。',
    media: [
      ['virgo-iso.png','六層飛控主板的 KiCad 等角渲染圖'],
      ['virgo-top.png','正面元件配置'],['virgo-bottom.png','背面元件配置'],
      ['pcb-front-copper.png','頂層銅箔與佈線'],['pcb-back-copper.png','底層銅箔與佈線'],
      ['schematic-sensors-compact.png','BMI088 慣性感測器和 BMP390 氣壓計的原理圖試作'],
      ['schematic-wifi-compact.png','ESP32-S3 供電、啟動與維護電路試作']
    ],
    links: [['接頭腳位表','https://github.com/Hysus12/VirgoPilot/blob/main/Fab_Release/doc/CONNECTOR-PINOUT.md'],['檢查紀錄','https://github.com/Hysus12/VirgoPilot/blob/main/Finish_10/CHANGES.md']]
  },
  {
    id: 'arrc', title: 'ARRC', subtitle: '臺灣盃發射場控制', category: '航太實驗', year: 2025,
    tech: ['前瞻火箭研究中心', 'TASA 計畫', 'FMEA', '系統驗證'],
    summary: '為臺灣盃火箭競賽開發多通道點火控制系統，從失效分析、介面測試到賽場使用。',
    media: [['arrc-test.jpg','臺灣盃計畫的控制盒原型與測試現場']],
  },
  {
    id: 'heph', title: 'HephCAD', subtitle: '觸控建模工具', category: '軟體工具', year: 2026,
    repo: 'HephCAD', tech: ['TypeScript', 'OpenCascade', 'WebAssembly'],
    summary: '在 iPad 上用筆畫出輪廓，向上拉成實體，向下推就能切出孔洞。',
    media: [['cut-plate.webp','在板件上向下推切出圓孔'],['extrude-region.webp','選取封閉草圖，準備拖曳拉伸'],['modify-tools.png','在觸控介面編修立體零件']],
    links: [['開啟 HephCAD','https://hysus12.github.io/HephCAD/']]
  },
  {
    id: 'thor', title: 'THOR', subtitle: '重槌日安', category: '硬體整合', year: 2026,
    repo: 'THOR', tech: ['ESP8266', 'SolidWorks', '3D 列印'],
    summary: '用一罐硬幣拉開窗簾，讓每天早上的第一道光準時進房間。',
    cover: 'installed.jpg',
    media: [
      ['right_curtain.gif','手機發出釋放指令，右側窗簾隨即拉開'],
      ['alarm_7am.gif','早上七點，排程自動開啟窗簾'],
      ['drop_slowmo.gif','慢動作觀察鎖扣鬆開與配重落下'],
      ['ui_release.gif','手機控制頁的兩段式釋放操作'],
      ['installed.jpg','安裝在窗框上的控制盒和配重'],
      ['cad.png','SG90 伺服、連桿與硬幣筒'],
      ['solidworks-exploded-perspective.png','SolidWorks 右窗框版機構爆炸圖']
    ],
    links: [['製作說明','https://github.com/Hysus12/THOR/blob/9ad858529481ba2e10b9a0c32ea820c2b81c4bf9/README.zh-TW.md']]
  },
  {
    id: 'mission', title: '探空任務', subtitle: '互動繪本與 Rocket AR', category: '3D / AR', year: 2025,
    tech: ['內容統籌', '3D／AR 技術', '校稿', 'model-viewer', 'GLB', 'USDZ'],
    summary: '我為馬格火箭的科普繪本統籌內容、校稿，並開發手機 AR 體驗，讓讀者把圖鑑中的火箭放到桌上觀察。',
    media: [
      ['mission-desk.png','望遠鏡旁的書桌與頁面下方的找物清單'],
      ['mission-maze.png','飛機與散落在雲層間的字母'],
      ['mission-guide.png','農神五號與 APPL-9β 火箭圖鑑跨頁'],
      ['rocket-ar.png','手機畫面中的立體火箭與攤開的繪本']
    ],
    film: ['hKhgXZ7e3AA','馬格火箭｜繪本介紹影片','mission-film.png'],
    links: [['挖貝｜繪本介紹與內頁試讀','https://wabay.tw/projects/spacemission?locale=zh-TW']]
  },
  {
    id: 'outersky', title: 'OuterSky.co', subtitle: '3D 列印作品集', category: '3D / AR', year: '2025–2026',
    tech: ['3D 建模', '分色列印', 'MakerWorld'],
    summary: '為了用單色印表機製作四色生日獎盃，我把狐獴按顏色拆件，再分別列印、組裝。',
    cover: 'maker-3806968.webp',
    media: [['meerkat.mp4','狐獴生日獎盃的環繞展示 · 17 秒'],['meerkat-parts.webp','四種顏色的零件與組裝位置'],['maker-3806968.webp','正面與「2 YEARS」底座'],['meerkat-side.webp','組裝完成的狐獴與尾巴']],
    links: [['MakerWorld 個人頁','https://makerworld.com/en/@OuterSky'],['獎盃列印檔','https://makerworld.com/en/models/'+prints[0][1]]]
  },
  {
    id: 'nose', title: 'Nosecone Unfolder', subtitle: '鼻錐展開工具', category: '軟體工具', year: 2026,
    repo: 'nosecone-unfolder', tech: ['TypeScript', 'OpenRocket', 'SVG'],
    summary: '把 OpenRocket 裡的立體鼻錐，轉成教室裡可以列印、剪裁和組裝的紙模型。',
    media: [['01-real-build-segmented.jpg','分段外殼組裝後與螢幕上的輪廓比對'],['02-real-build-ribs-discs.jpg','以肋片與圓盤組成內部支架'],['03-real-print-templates.jpg','實際印出的分段紙樣']],
  },
  {
    id: 'power', title: 'Remote Power', subtitle: '遠端電腦開機器', category: '硬體整合', year: 2026,
    repo: 'esp8266-remote-power-button', tech: ['C++', 'ESP8266', 'Apps Script'],
    summary: '在外面改動試算表裡的一格，就能讓家裡的電腦收到一次實體按鍵訊號。',
    media: [['inside.jpg','機殼內的開機控制模組'],['esp.jpg','ESP8266 控制板與外殼配置'],['relay.jpg','繼電器模組配置']],
    videos: [['_lbdoF4VKnA','IoT 伺服器開機示範'],['qs9141ITmmg','Google 試算表開機示範']],
  }
];

const benchmark = {
  "question_year": {
    "train": 2125,
    "validation": 565,
    "test": 549,
    "metrics": {
      "heuristic": {
        "probability_mae": 0.1505850462152164,
        "top_option_accuracy": 0.43897996357012753,
        "js_divergence": 0.0714545985697113
      },
      "ridge": {
        "probability_mae": 0.06462695487132017,
        "top_option_accuracy": 0.7741347905282332,
        "js_divergence": 0.01711064363978288
      }
    }
  },
  "group_aware": {
    "train": 2159,
    "validation": 539,
    "test": 541,
    "metrics": {
      "heuristic": {
        "probability_mae": 0.15099364176311655,
        "top_option_accuracy": 0.45286506469500926,
        "js_divergence": 0.0649723359200992
      },
      "ridge": {
        "probability_mae": 0.06594323808843269,
        "top_option_accuracy": 0.7634011090573013,
        "js_divergence": 0.017198525358267127
      }
    }
  },
  "temporal": {
    "train": 2057,
    "validation": 494,
    "test": 688,
    "metrics": {
      "heuristic": {
        "probability_mae": 0.14814288169183867,
        "top_option_accuracy": 0.5072674418604651,
        "js_divergence": 0.0629765005571071
      },
      "ridge": {
        "probability_mae": 0.07055658187018315,
        "top_option_accuracy": 0.6875,
        "js_divergence": 0.021694818425668217
      }
    }
  }
};
