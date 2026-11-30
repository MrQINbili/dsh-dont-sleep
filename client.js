/*
 * Browser half of 免眠 / Don't Sleep.
 *
 * The control sits at the far right of the composer statistics bar:
 * a status dot, the 防休眠 label (click to open settings), and a switch.
 * The settings popover is portaled to document.body so the docked composer
 * cannot clip it.
 */
window.__ModuleLoader__.load({
  id: 'dsh-dont-sleep',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement

    const PACKAGE_ID = 'dsh-dont-sleep'
    const NS = 'dont-sleep'
    const ENDPOINT = '/api/dont-sleep'
    const PANEL_WIDTH = 320

    const ZH = {
      button: '防休眠',
      'state.loading': '读取中',
      'state.off': '关闭',
      'state.idle': '待命',
      'state.keeping': '保持中',
      'state.testing': '测试中',
      'state.error': '异常',
      'state.unsupported': '不可用',
      'tip.loading': '正在读取防休眠状态…',
      'tip.off': '已关闭。点击开关开启：有会话运行时阻止显示器和电脑休眠。',
      'tip.idle': '已开启。当前没有运行中的会话；会话开始后会自动阻止显示器和电脑休眠。',
      'tip.keeping': '正在阻止显示器和电脑休眠：{count} 个会话在运行。',
      'tip.testing': '功能测试中：已运行 {elapsed}，正在阻止显示器和电脑休眠。',
      'tip.error': '防休眠异常：{error}',
      'tip.requestFailed': '无法连接 DSH 宿主：{error}',
      'tip.warning': '设置保存失败：{error}',
      'tip.unsupported': '当前系统不支持自动防休眠。',
      aria: '防休眠开关，当前{state}',
      'settings.openLabel': '打开免眠设置',
      'settings.title': '免眠设置',
      'settings.close': '关闭',
      'settings.scope': '只在开关开启且至少一个会话正在运行时生效。',
      'settings.displayLabel': '屏幕可以休眠',
      'settings.displayHint': '开启后只阻止电脑休眠，屏幕可以按系统设置关闭；关闭后屏幕也保持常亮。',
      'settings.displayAria': '屏幕可以休眠开关，当前{state}',
      'settings.status': '当前：{state}',
      'settings.on': '已开启',
      'settings.off': '已关闭',
      'settings.loading': '读取中',
      'settings.saveFailed': '设置保存失败：{error}',
      'settings.test': '功能测试',
      'settings.testHint': '会一直保持到你点击停止；5 分钟后提醒，最长 12 分钟后自动关闭。',
      'settings.startTest': '开始测试',
      'settings.stopTest': '停止测试',
      'settings.testing': '测试中 · 已运行 {elapsed}',
      'settings.testFailed': '测试启动失败：{error}',
      'settings.testUnsupported': '当前平台不支持功能测试。',
      'reminder.title': '测试模式已运行 5 分钟',
      'reminder.secondTitle': '测试模式仍在运行',
      'reminder.body': '长时间亮屏可能造成烧屏，建议现在结束测试。点「稍后提醒」会在 2 分钟后再次提醒。',
      'reminder.secondBody': '已运行较长时间。若继续，最长 12 分钟后会自动关闭测试模式以防烧屏。',
      'reminder.stop': '结束测试',
      'reminder.later': '稍后提醒',
      'reminder.close': '稍后提醒',
      'auto.title': '测试模式已自动关闭',
      'auto.body': '为避免长时间亮屏导致烧屏，测试模式已自动关闭。',
      'auto.ok': '知道了',
      'settings.diagnostics': '功能检测',
      'settings.runCheck': '运行检测',
      'settings.checking': '检测中…',
      'settings.checkFailed': '检测失败：{error}',
      'settings.check.platform': '系统平台',
      'settings.check.backend': '电源接口',
      'settings.check.assertion': '唤醒断言',
      'settings.check.state': '状态文件',
      'settings.check.route': '浏览器路由',
      'settings.check.client': '客户端连接',
      'settings.check.clientDetail': '设置面板已挂载',
      'settings.diagHint': '检查系统平台、电源接口、唤醒断言、状态文件和浏览器路由；点击展开。',
      'settings.noChecks': '还没有检测结果。',
      'settings.logs': '错误日志',
      'settings.exportLogs': '导出日志',
      'settings.exporting': '导出中…',
      'settings.exported': '日志已导出',
      'settings.exportFailed': '导出失败：{error}',
      'settings.logHint': '只包含插件自己的电源和设置错误，不包含会话内容。',
    }

    const EN = {
      button: 'Auto-awake',
      'state.loading': 'Loading',
      'state.off': 'Off',
      'state.idle': 'Standby',
      'state.keeping': 'Keeping awake',
      'state.testing': 'Testing',
      'state.error': 'Error',
      'state.unsupported': 'Unsupported',
      'tip.loading': 'Reading the auto-awake state…',
      'tip.off': 'Off. Turn on to keep the display and computer awake while a session is running.',
      'tip.idle': 'On. No session is running; the display and computer may sleep until one starts.',
      'tip.keeping': 'Keeping the display and computer awake while {count} session(s) run.',
      'tip.testing': 'Testing: {elapsed} elapsed; keeping the display and computer awake.',
      'tip.error': 'Auto-awake error: {error}',
      'tip.requestFailed': 'Cannot reach the DSH host: {error}',
      'tip.warning': 'The settings could not be saved: {error}',
      'tip.unsupported': 'Automatic sleep prevention is not supported on this system.',
      aria: 'Auto-awake switch, currently {state}',
      'settings.openLabel': "Open Don't Sleep settings",
      'settings.title': "Don't Sleep settings",
      'settings.close': 'Close',
      'settings.scope': 'Applies only while the switch is on and at least one session is running.',
      'settings.displayLabel': 'Allow display sleep',
      'settings.displayHint': 'On: the display may sleep while the computer stays awake. Off: the display stays awake too.',
      'settings.displayAria': 'Allow display sleep switch, currently {state}',
      'settings.status': 'Current: {state}',
      'settings.on': 'On',
      'settings.off': 'Off',
      'settings.loading': 'Loading',
      'settings.saveFailed': 'Could not save: {error}',
      'settings.test': 'Feature test',
      'settings.testHint': 'Holds until you stop it; a reminder appears after 5 minutes, and it auto-stops after at most 12 minutes.',
      'settings.startTest': 'Start test',
      'settings.stopTest': 'Stop test',
      'settings.testing': 'Testing · {elapsed} elapsed',
      'settings.testFailed': 'Could not start the test: {error}',
      'settings.testUnsupported': 'Feature testing is not supported on this platform.',
      'reminder.title': 'Test mode has been on for 5 minutes',
      'reminder.secondTitle': 'Test mode is still on',
      'reminder.body': 'Long screen-on time can cause burn-in. We recommend stopping now. "Remind me later" will remind you again in 2 minutes.',
      'reminder.secondBody': 'It has been running for a while. If you continue, test mode will auto-stop after at most 12 minutes to prevent burn-in.',
      'reminder.stop': 'Stop test',
      'reminder.later': 'Remind me later',
      'reminder.close': 'Remind me later',
      'auto.title': 'Test mode was stopped automatically',
      'auto.body': 'To prevent burn-in from prolonged screen-on time, test mode was stopped automatically.',
      'auto.ok': 'OK',
      'settings.diagnostics': 'Diagnostics',
      'settings.runCheck': 'Run check',
      'settings.checking': 'Checking…',
      'settings.checkFailed': 'Check failed: {error}',
      'settings.check.platform': 'Platform',
      'settings.check.backend': 'Power backend',
      'settings.check.assertion': 'Wake assertion',
      'settings.check.state': 'State file',
      'settings.check.route': 'Browser route',
      'settings.check.client': 'Client connection',
      'settings.check.clientDetail': 'Settings panel is mounted',
      'settings.diagHint': 'Checks the platform, power backend, wake assertion, state file and browser route; click to expand.',
      'settings.noChecks': 'No check has run yet.',
      'settings.logs': 'Error log',
      'settings.exportLogs': 'Export log',
      'settings.exporting': 'Exporting…',
      'settings.exported': 'Log exported',
      'settings.exportFailed': 'Export failed: {error}',
      'settings.logHint': 'Contains plugin power/settings errors only, never session content.',
    }

    // Other UI locales. copyWith() keeps an English fallback for any key a
    // translator deliberately leaves out, so the panel never shows a raw key.
    const copyWith = (overrides) => ({ ...EN, ...overrides })
    const ZH_TW = copyWith({
          "button": "防休眠",
          "state.loading": "讀取中",
          "state.off": "關閉",
          "state.idle": "待命",
          "state.keeping": "保持中",
          "state.testing": "測試中",
          "state.error": "異常",
          "state.unsupported": "不可用",
          "tip.loading": "正在讀取防休眠狀態…",
          "tip.off": "已關閉。點擊開關開啟：有會話執行時阻止螢幕和電腦休眠。",
          "tip.idle": "已開啟。目前沒有執行中的會話；會話開始後會自動阻止螢幕和電腦休眠。",
          "tip.keeping": "正在阻止螢幕和電腦休眠：{count} 個會話正在執行。",
          "tip.testing": "功能測試中：已執行 {elapsed}，正在阻止螢幕和電腦休眠。",
          "tip.error": "防休眠異常：{error}",
          "tip.requestFailed": "無法連線 DSH 主機：{error}",
          "tip.warning": "設定儲存失敗：{error}",
          "tip.unsupported": "目前系統不支援自動防休眠。",
          "aria": "防休眠開關，目前{state}",
          "settings.openLabel": "開啟免眠設定",
          "settings.title": "免眠設定",
          "settings.close": "關閉",
          "settings.scope": "只在開關開啟且至少一個會話正在執行時生效。",
          "settings.displayLabel": "螢幕可以休眠",
          "settings.displayHint": "開啟後只阻止電腦休眠，螢幕可以依系統設定關閉；關閉後螢幕也保持常亮。",
          "settings.displayAria": "螢幕可以休眠開關，目前{state}",
          "settings.status": "目前：{state}",
          "settings.on": "已開啟",
          "settings.off": "已關閉",
          "settings.loading": "讀取中",
          "settings.saveFailed": "設定儲存失敗：{error}",
          "settings.test": "功能測試",
          "settings.testHint": "會一直保持到你點擊停止；5 分鐘後提醒，最長 12 分鐘後自動關閉。",
          "settings.startTest": "開始測試",
          "settings.stopTest": "停止測試",
          "settings.testing": "測試中 · 已執行 {elapsed}",
          "settings.testFailed": "測試啟動失敗：{error}",
          "settings.testUnsupported": "目前平台不支援功能測試。",
          "reminder.title": "測試模式已執行 5 分鐘",
          "reminder.secondTitle": "測試模式仍在執行",
          "reminder.body": "長時間亮屏可能造成螢幕烙印，建議現在結束測試。點「稍後提醒」會在 2 分鐘後再提醒。",
          "reminder.secondBody": "已執行較長時間。若繼續，最長 12 分鐘後會自動關閉測試模式以防烙印。",
          "reminder.stop": "結束測試",
          "reminder.later": "稍後提醒",
          "reminder.close": "稍後提醒",
          "auto.title": "測試模式已自動關閉",
          "auto.body": "為避免長時間亮屏造成螢幕烙印，測試模式已自動關閉。",
          "auto.ok": "知道了",
          "settings.diagnostics": "功能檢測",
          "settings.runCheck": "執行檢測",
          "settings.checking": "檢測中…",
          "settings.checkFailed": "檢測失敗：{error}",
          "settings.check.platform": "系統平台",
          "settings.check.backend": "電源介面",
          "settings.check.assertion": "喚醒斷言",
          "settings.check.state": "狀態檔案",
          "settings.check.route": "瀏覽器路由",
          "settings.check.client": "用戶端連線",
          "settings.check.clientDetail": "設定面板已掛載",
          "settings.diagHint": "檢查系統平台、電源介面、喚醒斷言、狀態檔案和瀏覽器路由；點擊展開。",
          "settings.noChecks": "還沒有檢測結果。",
          "settings.logs": "錯誤日誌",
          "settings.exportLogs": "匯出日誌",
          "settings.exporting": "匯出中…",
          "settings.exported": "日誌已匯出",
          "settings.exportFailed": "匯出失敗：{error}",
          "settings.logHint": "只包含外掛自己的電源和設定錯誤，不包含會話內容。"
    })
    const JA = copyWith({
          "button": "スリープ防止",
          "state.loading": "読み込み中",
          "state.off": "オフ",
          "state.idle": "待機中",
          "state.keeping": "スリープ防止中",
          "state.testing": "テスト中",
          "state.error": "エラー",
          "state.unsupported": "利用不可",
          "tip.loading": "スリープ防止の状態を読み込み中…",
          "tip.off": "オフです。オンにすると、セッション実行中は画面とコンピューターをスリープさせません。",
          "tip.idle": "オンです。実行中のセッションはありません。セッションが始まると自動でスリープを防ぎます。",
          "tip.keeping": "{count} 個のセッション実行中、画面とコンピューターのスリープを防止しています。",
          "tip.testing": "テスト中：{elapsed} 経過。画面とコンピューターのスリープを防止しています。",
          "tip.error": "スリープ防止のエラー：{error}",
          "tip.requestFailed": "DSH ホストに接続できません：{error}",
          "tip.warning": "設定を保存できませんでした：{error}",
          "tip.unsupported": "このシステムでは自動スリープ防止を利用できません。",
          "aria": "スリープ防止スイッチ、現在{state}",
          "settings.openLabel": "スリープ防止の設定を開く",
          "settings.title": "スリープ防止の設定",
          "settings.close": "閉じる",
          "settings.scope": "スイッチがオンで、少なくとも1つのセッションが実行中のときだけ有効です。",
          "settings.displayLabel": "画面のスリープを許可",
          "settings.displayHint": "オン：コンピューターは起きたまま、画面はシステム設定に従ってオフになります。オフ：画面もオンのままです。",
          "settings.displayAria": "画面のスリープ許可スイッチ、現在{state}",
          "settings.status": "現在：{state}",
          "settings.on": "オン",
          "settings.off": "オフ",
          "settings.loading": "読み込み中",
          "settings.saveFailed": "保存できませんでした：{error}",
          "settings.test": "機能テスト",
          "settings.testHint": "停止するまで継続します。5分後に通知し、最長12分で自動停止します。",
          "settings.startTest": "テスト開始",
          "settings.stopTest": "テスト停止",
          "settings.testing": "テスト中 · {elapsed} 経過",
          "settings.testFailed": "テストを開始できませんでした：{error}",
          "settings.testUnsupported": "このプラットフォームでは機能テストを利用できません。",
          "reminder.title": "テストモードが5分間続いています",
          "reminder.secondTitle": "テストモードがまだ続いています",
          "reminder.body": "画面の点灯が長いと焼き付きの原因になります。今停止することをおすすめします。「後で通知」を選ぶと2分後に再通知します。",
          "reminder.secondBody": "しばらく実行されています。続ける場合、焼き付き防止のため最長12分で自動停止します。",
          "reminder.stop": "テストを停止",
          "reminder.later": "後で通知",
          "reminder.close": "後で通知",
          "auto.title": "テストモードを自動停止しました",
          "auto.body": "長時間の画面点灯による焼き付きを防ぐため、テストモードを自動停止しました。",
          "auto.ok": "OK",
          "settings.diagnostics": "診断",
          "settings.runCheck": "チェック実行",
          "settings.checking": "チェック中…",
          "settings.checkFailed": "チェックに失敗しました：{error}",
          "settings.check.platform": "プラットフォーム",
          "settings.check.backend": "電源バックエンド",
          "settings.check.assertion": "スリープ防止の状態",
          "settings.check.state": "状態ファイル",
          "settings.check.route": "ブラウザ経路",
          "settings.check.client": "クライアント接続",
          "settings.check.clientDetail": "設定パネルは表示されています",
          "settings.diagHint": "プラットフォーム、電源バックエンド、スリープ防止、状態ファイル、ブラウザ経路を確認します。クリックで展開。",
          "settings.noChecks": "まだチェックしていません。",
          "settings.logs": "エラーログ",
          "settings.exportLogs": "ログを書き出す",
          "settings.exporting": "書き出し中…",
          "settings.exported": "ログを書き出しました",
          "settings.exportFailed": "書き出しに失敗しました：{error}",
          "settings.logHint": "プラグイン自身の電源・設定エラーのみ。セッション内容は含みません。"
    })
    const KO = copyWith({
          "button": "절전 방지",
          "state.loading": "불러오는 중",
          "state.off": "꺼짐",
          "state.idle": "대기 중",
          "state.keeping": "절전 방지 중",
          "state.testing": "테스트 중",
          "state.error": "오류",
          "state.unsupported": "지원 안 함",
          "tip.loading": "절전 방지 상태를 불러오는 중…",
          "tip.off": "꺼져 있습니다. 켜면 세션이 실행되는 동안 화면과 컴퓨터가 잠들지 않습니다.",
          "tip.idle": "켜져 있습니다. 실행 중인 세션이 없으며, 세션이 시작되면 자동으로 절전을 방지합니다.",
          "tip.keeping": "세션 {count}개가 실행 중이며 화면과 컴퓨터의 절전을 방지하고 있습니다.",
          "tip.testing": "테스트 중: {elapsed} 경과. 화면과 컴퓨터의 절전을 방지하고 있습니다.",
          "tip.error": "절전 방지 오류: {error}",
          "tip.requestFailed": "DSH 호스트에 연결할 수 없습니다: {error}",
          "tip.warning": "설정을 저장하지 못했습니다: {error}",
          "tip.unsupported": "이 시스템에서는 자동 절전 방지를 지원하지 않습니다.",
          "aria": "절전 방지 스위치, 현재 {state}",
          "settings.openLabel": "절전 방지 설정 열기",
          "settings.title": "절전 방지 설정",
          "settings.close": "닫기",
          "settings.scope": "스위치가 켜져 있고 하나 이상의 세션이 실행 중일 때만 적용됩니다.",
          "settings.displayLabel": "화면 절전 허용",
          "settings.displayHint": "켜면 컴퓨터는 깨어 있지만 화면은 시스템 설정에 따라 꺼집니다. 끄면 화면도 계속 켜져 있습니다.",
          "settings.displayAria": "화면 절전 허용 스위치, 현재 {state}",
          "settings.status": "현재: {state}",
          "settings.on": "켜짐",
          "settings.off": "꺼짐",
          "settings.loading": "불러오는 중",
          "settings.saveFailed": "저장하지 못했습니다: {error}",
          "settings.test": "기능 테스트",
          "settings.testHint": "중지할 때까지 유지됩니다. 5분 후 알림이 뜨고, 최대 12분 후 자동으로 꺼집니다.",
          "settings.startTest": "테스트 시작",
          "settings.stopTest": "테스트 중지",
          "settings.testing": "테스트 중 · {elapsed} 경과",
          "settings.testFailed": "테스트를 시작하지 못했습니다: {error}",
          "settings.testUnsupported": "이 플랫폼에서는 기능 테스트를 지원하지 않습니다.",
          "reminder.title": "테스트 모드가 5분째 실행 중입니다",
          "reminder.secondTitle": "테스트 모드가 아직 실행 중입니다",
          "reminder.body": "화면을 오래 켜 두면 번인(burn-in)이 생길 수 있습니다. 지금 중지하는 것을 권장합니다. \"나중에 알림\"을 선택하면 2분 후 다시 알려 드립니다.",
          "reminder.secondBody": "꽤 오래 실행되었습니다. 계속하면 번인 방지를 위해 최대 12분 후 자동으로 중지됩니다.",
          "reminder.stop": "테스트 중지",
          "reminder.later": "나중에 알림",
          "reminder.close": "나중에 알림",
          "auto.title": "테스트 모드가 자동으로 중지되었습니다",
          "auto.body": "오랜 화면 켜짐으로 인한 번인을 막기 위해 테스트 모드를 자동으로 중지했습니다.",
          "auto.ok": "확인",
          "settings.diagnostics": "진단",
          "settings.runCheck": "검사 실행",
          "settings.checking": "검사 중…",
          "settings.checkFailed": "검사 실패: {error}",
          "settings.check.platform": "플랫폼",
          "settings.check.backend": "전원 백엔드",
          "settings.check.assertion": "절전 방지 상태",
          "settings.check.state": "상태 파일",
          "settings.check.route": "브라우저 경로",
          "settings.check.client": "클라이언트 연결",
          "settings.check.clientDetail": "설정 패널이 표시됨",
          "settings.diagHint": "플랫폼, 전원 백엔드, 절전 방지, 상태 파일, 브라우저 경로를 확인합니다. 클릭하면 펼쳐집니다.",
          "settings.noChecks": "아직 검사 결과가 없습니다.",
          "settings.logs": "오류 로그",
          "settings.exportLogs": "로그 내보내기",
          "settings.exporting": "내보내는 중…",
          "settings.exported": "로그를 내보냈습니다",
          "settings.exportFailed": "내보내기 실패: {error}",
          "settings.logHint": "플러그인 자체의 전원·설정 오류만 포함하며 세션 내용은 포함하지 않습니다."
    })
    const ES = copyWith({
          "button": "Evitar suspensión",
          "state.loading": "Cargando",
          "state.off": "Desactivado",
          "state.idle": "En espera",
          "state.keeping": "Evitando suspensión",
          "state.testing": "En prueba",
          "state.error": "Error",
          "state.unsupported": "No disponible",
          "tip.loading": "Leyendo el estado de prevención de suspensión…",
          "tip.off": "Desactivado. Actívalo para mantener la pantalla y el equipo despiertos mientras se ejecuta una sesión.",
          "tip.idle": "Activado. No hay sesiones en ejecución; la pantalla y el equipo pueden dormir hasta que empiece una.",
          "tip.keeping": "Manteniendo la pantalla y el equipo despiertos mientras {count} sesión(es) se ejecutan.",
          "tip.testing": "En prueba: {elapsed} transcurrido; manteniendo la pantalla y el equipo despiertos.",
          "tip.error": "Error de prevención de suspensión: {error}",
          "tip.requestFailed": "No se puede conectar con el host de DSH: {error}",
          "tip.warning": "No se pudo guardar la configuración: {error}",
          "tip.unsupported": "Este sistema no admite la prevención automática de suspensión.",
          "aria": "Interruptor de prevención de suspensión, actualmente {state}",
          "settings.openLabel": "Abrir ajustes de No dormir",
          "settings.title": "Ajustes de No dormir",
          "settings.close": "Cerrar",
          "settings.scope": "Solo se aplica mientras el interruptor está activado y hay al menos una sesión en ejecución.",
          "settings.displayLabel": "Permitir que la pantalla duerma",
          "settings.displayHint": "Activado: la pantalla puede apagarse según el sistema mientras el equipo sigue despierto. Desactivado: la pantalla también permanece encendida.",
          "settings.displayAria": "Interruptor para permitir que la pantalla duerma, actualmente {state}",
          "settings.status": "Actual: {state}",
          "settings.on": "Activado",
          "settings.off": "Desactivado",
          "settings.loading": "Cargando",
          "settings.saveFailed": "No se pudo guardar: {error}",
          "settings.test": "Prueba de función",
          "settings.testHint": "Se mantiene hasta que la detengas; avisa a los 5 minutos y se detiene automáticamente a los 12 minutos como máximo.",
          "settings.startTest": "Iniciar prueba",
          "settings.stopTest": "Detener prueba",
          "settings.testing": "En prueba · {elapsed} transcurrido",
          "settings.testFailed": "No se pudo iniciar la prueba: {error}",
          "settings.testUnsupported": "Esta plataforma no admite la prueba de función.",
          "reminder.title": "El modo de prueba lleva 5 minutos activo",
          "reminder.secondTitle": "El modo de prueba sigue activo",
          "reminder.body": "Mantener la pantalla encendida mucho tiempo puede causar retención de imagen. Recomendamos detenerlo ahora. «Recordar más tarde» volverá a avisar en 2 minutos.",
          "reminder.secondBody": "Lleva bastante tiempo activo. Si continúas, se detendrá automáticamente a los 12 minutos como máximo para evitar retención de imagen.",
          "reminder.stop": "Detener prueba",
          "reminder.later": "Recordar más tarde",
          "reminder.close": "Recordar más tarde",
          "auto.title": "El modo de prueba se detuvo automáticamente",
          "auto.body": "Para evitar retención de imagen por una pantalla encendida demasiado tiempo, el modo de prueba se detuvo automáticamente.",
          "auto.ok": "Entendido",
          "settings.diagnostics": "Diagnóstico",
          "settings.runCheck": "Ejecutar comprobación",
          "settings.checking": "Comprobando…",
          "settings.checkFailed": "La comprobación falló: {error}",
          "settings.check.platform": "Plataforma",
          "settings.check.backend": "Motor de energía",
          "settings.check.assertion": "Bloqueo de suspensión",
          "settings.check.state": "Archivo de estado",
          "settings.check.route": "Ruta del navegador",
          "settings.check.client": "Conexión del cliente",
          "settings.check.clientDetail": "El panel de ajustes está montado",
          "settings.diagHint": "Comprueba la plataforma, el motor de energía, el bloqueo de suspensión, el archivo de estado y la ruta del navegador; haz clic para expandir.",
          "settings.noChecks": "Todavía no se ha ejecutado ninguna comprobación.",
          "settings.logs": "Registro de errores",
          "settings.exportLogs": "Exportar registro",
          "settings.exporting": "Exportando…",
          "settings.exported": "Registro exportado",
          "settings.exportFailed": "Error al exportar: {error}",
          "settings.logHint": "Solo contiene errores de energía y ajustes del plugin; nunca el contenido de las sesiones."
    })
    const FR = copyWith({
          "button": "Anti-veille",
          "state.loading": "Chargement",
          "state.off": "Désactivé",
          "state.idle": "En attente",
          "state.keeping": "Veille bloquée",
          "state.testing": "Test en cours",
          "state.error": "Erreur",
          "state.unsupported": "Non disponible",
          "tip.loading": "Lecture de l’état anti-veille…",
          "tip.off": "Désactivé. Activez pour empêcher la mise en veille de l’écran et de l’ordinateur pendant une session.",
          "tip.idle": "Activé. Aucune session en cours ; l’écran et l’ordinateur peuvent se mettre en veille jusqu’au début d’une session.",
          "tip.keeping": "Écran et ordinateur maintenus éveillés pendant l’exécution de {count} session(s).",
          "tip.testing": "Test en cours : {elapsed} écoulé ; écran et ordinateur maintenus éveillés.",
          "tip.error": "Erreur anti-veille : {error}",
          "tip.requestFailed": "Impossible de joindre l’hôte DSH : {error}",
          "tip.warning": "Impossible d’enregistrer les réglages : {error}",
          "tip.unsupported": "Ce système ne prend pas en charge l’anti-veille automatique.",
          "aria": "Interrupteur anti-veille, actuellement {state}",
          "settings.openLabel": "Ouvrir les réglages Ne pas dormir",
          "settings.title": "Réglages Ne pas dormir",
          "settings.close": "Fermer",
          "settings.scope": "S’applique uniquement lorsque l’interrupteur est activé et qu’au moins une session est en cours.",
          "settings.displayLabel": "Autoriser la veille de l’écran",
          "settings.displayHint": "Activé : l’écran peut s’éteindre selon le système, l’ordinateur reste éveillé. Désactivé : l’écran reste allumé aussi.",
          "settings.displayAria": "Interrupteur d’autorisation de veille de l’écran, actuellement {state}",
          "settings.status": "Actuel : {state}",
          "settings.on": "Activé",
          "settings.off": "Désactivé",
          "settings.loading": "Chargement",
          "settings.saveFailed": "Impossible d’enregistrer : {error}",
          "settings.test": "Test de fonction",
          "settings.testHint": "Maintient jusqu’à votre arrêt ; rappel après 5 minutes, arrêt automatique après 12 minutes au maximum.",
          "settings.startTest": "Démarrer le test",
          "settings.stopTest": "Arrêter le test",
          "settings.testing": "Test en cours · {elapsed} écoulé",
          "settings.testFailed": "Impossible de démarrer le test : {error}",
          "settings.testUnsupported": "Cette plateforme ne prend pas en charge le test de fonction.",
          "reminder.title": "Le mode test est actif depuis 5 minutes",
          "reminder.secondTitle": "Le mode test est toujours actif",
          "reminder.body": "Un écran allumé longtemps peut provoquer une rémanence. Nous recommandons d’arrêter maintenant. « Me rappeler plus tard » rappellera dans 2 minutes.",
          "reminder.secondBody": "Il tourne depuis un moment. Si vous continuez, il s’arrêtera automatiquement après 12 minutes au maximum pour éviter la rémanence.",
          "reminder.stop": "Arrêter le test",
          "reminder.later": "Me rappeler plus tard",
          "reminder.close": "Me rappeler plus tard",
          "auto.title": "Le mode test a été arrêté automatiquement",
          "auto.body": "Pour éviter une rémanence due à un écran allumé trop longtemps, le mode test a été arrêté automatiquement.",
          "auto.ok": "Compris",
          "settings.diagnostics": "Diagnostic",
          "settings.runCheck": "Lancer le diagnostic",
          "settings.checking": "Diagnostic en cours…",
          "settings.checkFailed": "Échec du diagnostic : {error}",
          "settings.check.platform": "Plateforme",
          "settings.check.backend": "Moteur d’alimentation",
          "settings.check.assertion": "Blocage de veille",
          "settings.check.state": "Fichier d’état",
          "settings.check.route": "Route du navigateur",
          "settings.check.client": "Connexion client",
          "settings.check.clientDetail": "Le panneau de réglages est monté",
          "settings.diagHint": "Vérifie la plateforme, le moteur d’alimentation, le blocage de veille, le fichier d’état et la route du navigateur ; cliquez pour développer.",
          "settings.noChecks": "Aucun diagnostic n’a encore été exécuté.",
          "settings.logs": "Journal d’erreurs",
          "settings.exportLogs": "Exporter le journal",
          "settings.exporting": "Exportation…",
          "settings.exported": "Journal exporté",
          "settings.exportFailed": "Échec de l’exportation : {error}",
          "settings.logHint": "Contient uniquement les erreurs d’alimentation et de réglages du plugin, jamais le contenu des sessions."
    })
    const DE = copyWith({
          "button": "Wach halten",
          "state.loading": "Wird geladen",
          "state.off": "Aus",
          "state.idle": "Bereit",
          "state.keeping": "Bleibt wach",
          "state.testing": "Test läuft",
          "state.error": "Fehler",
          "state.unsupported": "Nicht verfügbar",
          "tip.loading": "Status der Schlafverhinderung wird gelesen…",
          "tip.off": "Aus. Einschalten, um Bildschirm und Computer während einer laufenden Sitzung wach zu halten.",
          "tip.idle": "Ein. Keine Sitzung läuft; Bildschirm und Computer dürfen schlafen, bis eine Sitzung startet.",
          "tip.keeping": "Bildschirm und Computer bleiben wach, während {count} Sitzung(en) laufen.",
          "tip.testing": "Test läuft: {elapsed} vergangen; Bildschirm und Computer bleiben wach.",
          "tip.error": "Fehler bei der Schlafverhinderung: {error}",
          "tip.requestFailed": "DSH-Host nicht erreichbar: {error}",
          "tip.warning": "Einstellungen konnten nicht gespeichert werden: {error}",
          "tip.unsupported": "Dieses System unterstützt keine automatische Schlafverhinderung.",
          "aria": "Schalter für Schlafverhinderung, aktuell {state}",
          "settings.openLabel": "Einstellungen für Nicht schlafen öffnen",
          "settings.title": "Einstellungen für Nicht schlafen",
          "settings.close": "Schließen",
          "settings.scope": "Gilt nur, wenn der Schalter ein ist und mindestens eine Sitzung läuft.",
          "settings.displayLabel": "Bildschirm darf schlafen",
          "settings.displayHint": "Ein: Der Bildschirm darf sich nach Systemeinstellung ausschalten, der Computer bleibt wach. Aus: Der Bildschirm bleibt ebenfalls an.",
          "settings.displayAria": "Schalter für Bildschirm-Schlafen, aktuell {state}",
          "settings.status": "Aktuell: {state}",
          "settings.on": "Ein",
          "settings.off": "Aus",
          "settings.loading": "Wird geladen",
          "settings.saveFailed": "Speichern fehlgeschlagen: {error}",
          "settings.test": "Funktionstest",
          "settings.testHint": "Bleibt aktiv, bis du ihn stoppst; Erinnerung nach 5 Minuten, automatischer Stopp nach höchstens 12 Minuten.",
          "settings.startTest": "Test starten",
          "settings.stopTest": "Test stoppen",
          "settings.testing": "Test läuft · {elapsed} vergangen",
          "settings.testFailed": "Test konnte nicht gestartet werden: {error}",
          "settings.testUnsupported": "Diese Plattform unterstützt den Funktionstest nicht.",
          "reminder.title": "Der Testmodus läuft seit 5 Minuten",
          "reminder.secondTitle": "Der Testmodus läuft noch",
          "reminder.body": "Lange eingeschaltete Bildschirme können ein Einbrennen verursachen. Wir empfehlen, jetzt zu stoppen. „Später erinnern“ erinnert in 2 Minuten erneut.",
          "reminder.secondBody": "Er läuft schon eine Weile. Wenn du fortfährst, stoppt er zum Schutz vor Einbrennen nach höchstens 12 Minuten automatisch.",
          "reminder.stop": "Test stoppen",
          "reminder.later": "Später erinnern",
          "reminder.close": "Später erinnern",
          "auto.title": "Der Testmodus wurde automatisch gestoppt",
          "auto.body": "Um Einbrennen durch lange Bildschirmnutzung zu vermeiden, wurde der Testmodus automatisch gestoppt.",
          "auto.ok": "Verstanden",
          "settings.diagnostics": "Diagnose",
          "settings.runCheck": "Prüfung starten",
          "settings.checking": "Prüfung läuft…",
          "settings.checkFailed": "Prüfung fehlgeschlagen: {error}",
          "settings.check.platform": "Plattform",
          "settings.check.backend": "Energie-Backend",
          "settings.check.assertion": "Wachhaltung",
          "settings.check.state": "Statusdatei",
          "settings.check.route": "Browser-Route",
          "settings.check.client": "Client-Verbindung",
          "settings.check.clientDetail": "Einstellungsfenster ist eingebunden",
          "settings.diagHint": "Prüft Plattform, Energie-Backend, Wachhaltung, Statusdatei und Browser-Route; zum Ausklappen klicken.",
          "settings.noChecks": "Es wurde noch keine Prüfung ausgeführt.",
          "settings.logs": "Fehlerprotokoll",
          "settings.exportLogs": "Protokoll exportieren",
          "settings.exporting": "Wird exportiert…",
          "settings.exported": "Protokoll exportiert",
          "settings.exportFailed": "Export fehlgeschlagen: {error}",
          "settings.logHint": "Enthält nur Energie- und Einstellungsfehler des Plugins, niemals Sitzungsinhalte."
    })
    const PT = copyWith({
          "button": "Evitar suspensão",
          "state.loading": "Carregando",
          "state.off": "Desativado",
          "state.idle": "Em espera",
          "state.keeping": "Evitando suspensão",
          "state.testing": "Em teste",
          "state.error": "Erro",
          "state.unsupported": "Indisponível",
          "tip.loading": "Lendo o estado de prevenção de suspensão…",
          "tip.off": "Desativado. Ative para manter a tela e o computador acordados enquanto uma sessão estiver em execução.",
          "tip.idle": "Ativado. Nenhuma sessão em execução; a tela e o computador podem dormir até uma sessão começar.",
          "tip.keeping": "Mantendo a tela e o computador acordados enquanto {count} sessão(ões) é(são) executada(s).",
          "tip.testing": "Em teste: {elapsed} decorrido; mantendo a tela e o computador acordados.",
          "tip.error": "Erro na prevenção de suspensão: {error}",
          "tip.requestFailed": "Não foi possível conectar ao host do DSH: {error}",
          "tip.warning": "Não foi possível salvar as configurações: {error}",
          "tip.unsupported": "Este sistema não oferece prevenção automática de suspensão.",
          "aria": "Interruptor de prevenção de suspensão, atualmente {state}",
          "settings.openLabel": "Abrir configurações do Não dormir",
          "settings.title": "Configurações do Não dormir",
          "settings.close": "Fechar",
          "settings.scope": "Aplica-se apenas quando o interruptor está ativado e há pelo menos uma sessão em execução.",
          "settings.displayLabel": "Permitir que a tela durma",
          "settings.displayHint": "Ativado: a tela pode desligar conforme o sistema enquanto o computador permanece acordado. Desativado: a tela também fica acesa.",
          "settings.displayAria": "Interruptor para permitir que a tela durma, atualmente {state}",
          "settings.status": "Atual: {state}",
          "settings.on": "Ativado",
          "settings.off": "Desativado",
          "settings.loading": "Carregando",
          "settings.saveFailed": "Não foi possível salvar: {error}",
          "settings.test": "Teste de função",
          "settings.testHint": "Permanece até você parar; lembrete após 5 minutos e parada automática após no máximo 12 minutos.",
          "settings.startTest": "Iniciar teste",
          "settings.stopTest": "Parar teste",
          "settings.testing": "Em teste · {elapsed} decorrido",
          "settings.testFailed": "Não foi possível iniciar o teste: {error}",
          "settings.testUnsupported": "Esta plataforma não oferece o teste de função.",
          "reminder.title": "O modo de teste está ativo há 5 minutos",
          "reminder.secondTitle": "O modo de teste continua ativo",
          "reminder.body": "Manter a tela ligada por muito tempo pode causar retenção de imagem. Recomendamos parar agora. «Lembrar depois» avisará novamente em 2 minutos.",
          "reminder.secondBody": "Já está ativo há um tempo. Se continuar, será parado automaticamente após no máximo 12 minutos para evitar retenção de imagem.",
          "reminder.stop": "Parar teste",
          "reminder.later": "Lembrar depois",
          "reminder.close": "Lembrar depois",
          "auto.title": "O modo de teste foi parado automaticamente",
          "auto.body": "Para evitar retenção de imagem por tela ligada por muito tempo, o modo de teste foi parado automaticamente.",
          "auto.ok": "Entendi",
          "settings.diagnostics": "Diagnóstico",
          "settings.runCheck": "Executar verificação",
          "settings.checking": "Verificando…",
          "settings.checkFailed": "Falha na verificação: {error}",
          "settings.check.platform": "Plataforma",
          "settings.check.backend": "Backend de energia",
          "settings.check.assertion": "Bloqueio de suspensão",
          "settings.check.state": "Arquivo de estado",
          "settings.check.route": "Rota do navegador",
          "settings.check.client": "Conexão do cliente",
          "settings.check.clientDetail": "O painel de configurações está montado",
          "settings.diagHint": "Verifica a plataforma, o backend de energia, o bloqueio de suspensão, o arquivo de estado e a rota do navegador; clique para expandir.",
          "settings.noChecks": "Nenhuma verificação foi executada ainda.",
          "settings.logs": "Registro de erros",
          "settings.exportLogs": "Exportar registro",
          "settings.exporting": "Exportando…",
          "settings.exported": "Registro exportado",
          "settings.exportFailed": "Falha ao exportar: {error}",
          "settings.logHint": "Contém apenas erros de energia e configurações do plugin; nunca o conteúdo das sessões."
    })
    const RU = copyWith({
          "button": "Не спать",
          "state.loading": "Загрузка",
          "state.off": "Выключено",
          "state.idle": "Ожидание",
          "state.keeping": "Не даёт уснуть",
          "state.testing": "Тест",
          "state.error": "Ошибка",
          "state.unsupported": "Недоступно",
          "tip.loading": "Чтение состояния защиты от сна…",
          "tip.off": "Выключено. Включите, чтобы не давать экрану и компьютеру уснуть во время сеанса.",
          "tip.idle": "Включено. Активных сеансов нет; экран и компьютер могут спать, пока сеанс не начнётся.",
          "tip.keeping": "Экран и компьютер не спят, пока выполняется сеансов: {count}.",
          "tip.testing": "Тест: прошло {elapsed}; экран и компьютер не спят.",
          "tip.error": "Ошибка защиты от сна: {error}",
          "tip.requestFailed": "Нет связи с хостом DSH: {error}",
          "tip.warning": "Не удалось сохранить настройки: {error}",
          "tip.unsupported": "Эта система не поддерживает автоматическую защиту от сна.",
          "aria": "Переключатель защиты от сна, сейчас {state}",
          "settings.openLabel": "Открыть настройки «Не спать»",
          "settings.title": "Настройки «Не спать»",
          "settings.close": "Закрыть",
          "settings.scope": "Действует только при включённом переключателе и хотя бы одном активном сеансе.",
          "settings.displayLabel": "Разрешить экрану спать",
          "settings.displayHint": "Вкл.: экран может гаснуть по настройкам системы, компьютер остаётся активным. Выкл.: экран тоже остаётся включённым.",
          "settings.displayAria": "Переключатель разрешения сна экрана, сейчас {state}",
          "settings.status": "Сейчас: {state}",
          "settings.on": "Включено",
          "settings.off": "Выключено",
          "settings.loading": "Загрузка",
          "settings.saveFailed": "Не удалось сохранить: {error}",
          "settings.test": "Проверка функции",
          "settings.testHint": "Работает до остановки; напоминание через 5 минут и автоостановка не позднее чем через 12 минут.",
          "settings.startTest": "Начать тест",
          "settings.stopTest": "Остановить тест",
          "settings.testing": "Тест · прошло {elapsed}",
          "settings.testFailed": "Не удалось запустить тест: {error}",
          "settings.testUnsupported": "Эта платформа не поддерживает проверку функции.",
          "reminder.title": "Тестовый режим работает уже 5 минут",
          "reminder.secondTitle": "Тестовый режим всё ещё работает",
          "reminder.body": "Долго включённый экран может вызвать выгорание. Рекомендуем остановить сейчас. «Напомнить позже» напомнит через 2 минуты.",
          "reminder.secondBody": "Он работает уже давно. Если продолжить, он автоматически остановится не позднее чем через 12 минут, чтобы избежать выгорания экрана.",
          "reminder.stop": "Остановить тест",
          "reminder.later": "Напомнить позже",
          "reminder.close": "Напомнить позже",
          "auto.title": "Тестовый режим остановлен автоматически",
          "auto.body": "Чтобы избежать выгорания экрана из-за длительной работы, тестовый режим был остановлен автоматически.",
          "auto.ok": "Понятно",
          "settings.diagnostics": "Диагностика",
          "settings.runCheck": "Запустить проверку",
          "settings.checking": "Проверка…",
          "settings.checkFailed": "Проверка не удалась: {error}",
          "settings.check.platform": "Платформа",
          "settings.check.backend": "Источник питания",
          "settings.check.assertion": "Блокировка сна",
          "settings.check.state": "Файл состояния",
          "settings.check.route": "Маршрут браузера",
          "settings.check.client": "Подключение клиента",
          "settings.check.clientDetail": "Панель настроек подключена",
          "settings.diagHint": "Проверяет платформу, источник питания, блокировку сна, файл состояния и маршрут браузера; нажмите, чтобы развернуть.",
          "settings.noChecks": "Проверка ещё не запускалась.",
          "settings.logs": "Журнал ошибок",
          "settings.exportLogs": "Экспортировать журнал",
          "settings.exporting": "Экспорт…",
          "settings.exported": "Журнал экспортирован",
          "settings.exportFailed": "Ошибка экспорта: {error}",
          "settings.logHint": "Содержит только ошибки питания и настроек плагина, без содержимого сеансов."
    })
    const COPIES = {
      zh: ZH,
      en: EN,
      'zh-TW': ZH_TW,
      'ja': JA,
      'ko': KO,
      'es': ES,
      'fr': FR,
      'de': DE,
      'pt': PT,
      'ru': RU,
    }

    const CSS = `
.wpa-control {
  --wpa-accent: #4d8dff;
  --wpa-green: #34c77b;
  --wpa-gray: #8a9099;
  order: 1000;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  height: 22px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.wpa-label {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 500;
  line-height: 1;
  padding: 2px 1px;
  margin: 0;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: color 0.18s ease, transform 0.12s ease;
}
.wpa-label:hover {
  color: var(--dsw-alias-label-primary, #1b1c20);
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}
.wpa-label:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-bed-icon {
  flex: none;
  color: var(--wpa-gray);
  filter: drop-shadow(0 0 2px color-mix(in srgb, var(--wpa-gray) 22%, transparent));
  transition: color 0.28s ease, filter 0.28s ease;
}
.wpa-label {
  color: var(--dsw-alias-label-secondary, #5f6470);
}
.wpa-control[data-enabled='1'] .wpa-label,
.wpa-control[data-testing='1'] .wpa-label {
  color: var(--dsw-alias-label-primary, #1b1c20);
  opacity: 1;
}
.wpa-control[data-enabled='0']:not([data-testing='1']) .wpa-label {
  color: var(--dsw-alias-label-secondary, #5f6470);
  opacity: 0.7;
}
.wpa-bed-slash {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
  transition: stroke-dashoffset 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease;
}
.wpa-control[data-enabled='1'] .wpa-bed-icon {
  color: var(--wpa-accent);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--wpa-accent) 58%, transparent))
    drop-shadow(0 0 7px color-mix(in srgb, var(--wpa-accent) 22%, transparent));
}
.wpa-control[data-keeping='1'] .wpa-bed-icon,
.wpa-control[data-testing='1'] .wpa-bed-icon {
  color: var(--wpa-green);
}
.wpa-control[data-visual='error'] .wpa-bed-icon {
  color: var(--dsw-alias-state-error-primary, #d64545);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary, #d64545) 55%, transparent));
}
.wpa-control[data-keeping='1'] .wpa-bed-icon,
.wpa-control[data-testing='1'] .wpa-bed-icon {
  animation: wpa-bed-glow 2.4s ease-in-out infinite;
}
.wpa-control[data-enabled='1'] .wpa-bed-slash,
.wpa-control[data-testing='1'] .wpa-bed-slash {
  stroke-dashoffset: 0;
  opacity: 1;
}
.wpa-toggle {
  appearance: none;
  display: inline-flex;
  flex: none;
  align-items: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  padding: 0;
  margin: 0;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition: transform 0.12s ease;
}
.wpa-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-toggle[aria-disabled='true'] {
  cursor: default;
  opacity: 0.62;
}
.wpa-track {
  --wpa-track-color: color-mix(in srgb, var(--wpa-gray) 34%, transparent);
  transition: transform 0.12s ease;
  position: relative;
  flex: none;
  width: 30px;
  height: 16px;
  border-radius: 999px !important;
  background: transparent;
}
.wpa-track::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--wpa-track-color);
  clip-path: inset(0 round 999px);
  transition: background-color 0.28s ease;
}
.wpa-track::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.55) 48%, transparent 76%);
  background-size: 200% 100%;
  clip-path: inset(0 round 999px);
  opacity: 0;
  pointer-events: none;
  z-index: 0;
}
.wpa-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50% !important;
  clip-path: circle(50%);
  background: #fff;
  box-shadow: none;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
  z-index: 1;
  transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.28s ease;
}
.wpa-control[data-enabled='1'] .wpa-track {
  --wpa-track-color: var(--wpa-accent);
}
.wpa-control[data-enabled='1'] .wpa-knob {
  transform: translateX(14px);
}
.wpa-control[data-keeping='1'] .wpa-track {
  --wpa-track-color: var(--wpa-green);
}
.wpa-control[data-keeping='1'] .wpa-track::before {
  animation: wpa-track-breathe 2.4s ease-in-out infinite;
}
.wpa-control[data-visual='error'] .wpa-track {
  --wpa-track-color: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-control[data-visual='error'] .wpa-track::before {
  animation: none;
}
.wpa-control[data-visual='error'] .wpa-label {
  color: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-control[data-warning='1'] .wpa-track::before {
  box-shadow: inset 0 0 0 1.5px var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-control[data-enabled='1'] .wpa-knob {
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3)) drop-shadow(0 0 5px color-mix(in srgb, var(--wpa-accent) 55%, transparent));
}
.wpa-control[data-enabled='1'] .wpa-track::after {
  opacity: 0.28;
  animation: wpa-sweep 0.55s ease-out;
}
.wpa-control[data-keeping='1'] .wpa-knob {
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3)) drop-shadow(0 0 6px color-mix(in srgb, var(--wpa-green) 70%, transparent));
}
.wpa-control[data-keeping='1'] .wpa-track::after {
  opacity: 0.55;
  animation: wpa-shimmer 2.4s linear infinite;
}
.wpa-control[data-testing='1'] .wpa-knob {
  transform: translateX(14px);
}
.wpa-control[data-testing='1'] .wpa-track {
  --wpa-track-color: var(--wpa-green);
}
@keyframes wpa-track-breathe {
  0%, 100% { opacity: 0.72; }
  50% { opacity: 1; }
}
@keyframes wpa-bed-glow {
  0%, 100% {
    filter: drop-shadow(0 0 2px color-mix(in srgb, var(--wpa-green) 40%, transparent))
      drop-shadow(0 0 5px color-mix(in srgb, var(--wpa-green) 14%, transparent));
    opacity: 0.9;
  }
  50% {
    filter: drop-shadow(0 0 4px color-mix(in srgb, var(--wpa-green) 78%, transparent))
      drop-shadow(0 0 9px color-mix(in srgb, var(--wpa-green) 32%, transparent));
    opacity: 1;
  }
}
.wpa-panel {
  animation: wpa-panel-in 0.15s ease-out;
  transition: opacity 0.15s ease, transform 0.15s ease;
  --wpa-accent: #4d8dff;
  --wpa-gray: #8a9099;
  --wpa-green: #34c77b;
  position: fixed;
  z-index: 2147483000;
  box-sizing: border-box;
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 24px);
  overflow: auto;
  padding: 13px 14px 11px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base, #fff));
  color: var(--dsw-alias-label-primary, #1b1c20);
  box-shadow: 0 14px 38px rgba(15, 17, 21, 0.24);
  font-family: inherit;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.5;
}
.wpa-panel--closing {
  opacity: 0;
  transform: translateY(4px);
}
.wpa-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wpa-panel-title {
  font-size: 13px;
  font-weight: 600;
}
.wpa-panel-close {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font: inherit;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, transform 0.12s ease;
}
.wpa-panel-close:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-panel-close:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 1px;
}
.wpa-panel-scope {
  margin: 5px 0 9px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11.5px;
}
.wpa-panel-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.2));
}
.wpa-panel-copy {
  flex: 1;
  min-width: 0;
}
.wpa-panel-label {
  display: block;
  font-weight: 500;
}
.wpa-panel-hint {
  display: block;
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11.5px;
}
.wpa-setting-toggle {
  appearance: none;
  flex: none;
  display: inline-flex;
  border: 0;
  border-radius: 999px;
  background: transparent;
  padding: 0;
  margin: 2px 0 0;
  cursor: pointer;
}
.wpa-setting-toggle[aria-disabled='true'] {
  cursor: default;
  opacity: 0.6;
}
.wpa-setting-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-setting-track {
  --wpa-setting-color: color-mix(in srgb, var(--wpa-gray) 34%, transparent);
  position: relative;
  transition: transform 0.12s ease;
  display: block;
  width: 30px;
  height: 16px;
  border-radius: 999px !important;
  background: transparent;
}
.wpa-setting-track::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--wpa-setting-color);
  clip-path: inset(0 round 999px);
  transition: background-color 0.28s ease;
}
.wpa-setting-toggle[aria-checked='true'] .wpa-setting-track {
  --wpa-setting-color: var(--wpa-accent);
}
.wpa-setting-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50% !important;
  clip-path: circle(50%);
  background: #fff;
  box-shadow: none;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
  z-index: 1;
  transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.28s ease;
}
.wpa-setting-toggle[aria-checked='true'] .wpa-setting-knob {
  transform: translateX(14px);
}
.wpa-panel-section {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.2));
}
.wpa-panel-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wpa-panel-section-title {
  font-size: 12px;
  font-weight: 600;
}
.wpa-mini-button {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  border: 1px solid color-mix(in srgb, var(--wpa-accent) 28%, transparent);
  border-radius: 6px;
  background: color-mix(in srgb, var(--wpa-accent) 9%, transparent);
  color: var(--dsw-alias-label-primary, #1b1c20);
  font: inherit;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  padding: 4px 8px;
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.18s ease, border-color 0.18s ease,
    color 0.18s ease, filter 0.18s ease;
}
.wpa-mini-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--wpa-accent) 18%, transparent);
  border-color: color-mix(in srgb, var(--wpa-accent) 46%, transparent);
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-mini-button:disabled {
  cursor: default;
  opacity: 0.6;
}
.wpa-mini-button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 1px;
}
.wpa-mini-button:active:not(:disabled) {
  transform: scale(0.96);
}
.wpa-test-button {
  border-color: transparent;
  background: var(--wpa-accent, #4d8dff);
  color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
}
.wpa-test-button:hover:not(:disabled) {
  background: color-mix(in srgb, var(--wpa-accent) 84%, #fff);
  border-color: transparent;
  color: #fff;
}
.wpa-test-button:active:not(:disabled) {
  background: color-mix(in srgb, var(--wpa-accent) 78%, #000);
  transform: scale(0.95);
}
.wpa-test-button--stop {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-test-button--stop:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d64545) 84%, #fff);
}
.wpa-test-button--stop:active:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d64545) 78%, #000);
}
.wpa-test-button:disabled {
  background: color-mix(in srgb, var(--wpa-gray) 20%, transparent);
  border-color: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
  box-shadow: none;
}
.wpa-label:active {
  transform: scale(0.95);
}
.wpa-toggle:active .wpa-track {
  transform: scale(0.94);
}
.wpa-panel-close:active,
.wpa-section-toggle:active,
.wpa-hint-toggle:active {
  transform: scale(0.94);
}
.wpa-setting-toggle:active .wpa-setting-track {
  transform: scale(0.94);
}
.wpa-checks {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 7px;
}
.wpa-check-row {
  display: flex;
  align-items: flex-start;
  gap: 7px;
}
.wpa-check-dot {
  flex: none;
  width: 6px;
  height: 6px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--wpa-gray);
  transition: background-color 0.22s ease;
}
.wpa-check-row[data-status='ok'] .wpa-check-dot {
  background: var(--wpa-green);
}
.wpa-check-row[data-status='warn'] .wpa-check-dot {
  background: var(--dsw-alias-state-warn-primary, #d99a2b);
}
.wpa-check-row[data-status='fail'] .wpa-check-dot {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-check-copy {
  min-width: 0;
}
.wpa-check-label {
  display: block;
  font-weight: 500;
}
.wpa-check-detail {
  display: block;
  margin-top: 1px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11px;
  overflow-wrap: anywhere;
}
.wpa-section-toggle {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 0;
  cursor: pointer;
  text-align: left;
  transition: color 0.18s ease, transform 0.12s ease;
}
.wpa-section-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-status-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--wpa-gray);
  transition: background-color 0.22s ease;
}
.wpa-status-dot[data-status='ok'] {
  background: var(--wpa-green);
}
.wpa-status-dot[data-status='warn'] {
  background: var(--dsw-alias-state-warn-primary, #d99a2b);
}
.wpa-status-dot[data-status='fail'] {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-chevron-icon {
  flex: none;
  color: var(--dsw-alias-label-secondary, #5f6470);
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.wpa-section-toggle[aria-expanded='true'] .wpa-chevron-icon {
  transform: rotate(180deg);
}
.wpa-hint-toggle {
  appearance: none;
  display: block;
  width: 100%;
  margin: 5px 0 9px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font: inherit;
  font-size: 11.5px;
  line-height: 1.5;
  padding: 0;
  text-align: left;
  cursor: pointer;
  transition: color 0.18s ease, transform 0.12s ease;
}
.wpa-hint-toggle:hover {
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-hint-toggle:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-test-status {
  margin: 6px 0 0;
  color: var(--wpa-green);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}
.wpa-panel-meta {
  margin: 7px 0 0;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 10.5px;
  overflow-wrap: anywhere;
}
.wpa-log-ok {
  margin: 6px 0 0;
  color: var(--wpa-green);
  font-size: 11.5px;
}
.wpa-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483600;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(8, 10, 14, 0.48);
  animation: wpa-backdrop-in 0.18s ease-out;
  transition: opacity 0.16s ease;
}
.wpa-modal-backdrop--closing {
  opacity: 0;
}
.wpa-modal {
  box-sizing: border-box;
  animation: wpa-modal-in 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
  transition: opacity 0.16s ease, transform 0.16s ease;
  width: min(380px, 100%);
  max-height: calc(100vh - 40px);
  overflow: auto;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base, #fff));
  color: var(--dsw-alias-label-primary, #1b1c20);
  box-shadow: 0 20px 54px rgba(5, 7, 10, 0.34);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.55;
}
.wpa-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.wpa-modal-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}
.wpa-modal-body {
  margin: 8px 0 0;
  color: var(--dsw-alias-label-secondary, #5f6470);
}
.wpa-modal-backdrop--closing .wpa-modal {
  opacity: 0;
  transform: translateY(4px) scale(0.97);
}
.wpa-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}
.wpa-modal-primary,
.wpa-modal-secondary {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 7px;
  font: inherit;
  font-size: 12px;
  line-height: 1;
  padding: 7px 11px;
  cursor: pointer;
}
.wpa-modal-primary {
  border: 1px solid transparent;
  background: var(--wpa-accent, #4d8dff);
  color: #fff;
  transition: transform 0.12s ease, background-color 0.18s ease, filter 0.18s ease;
}
.wpa-modal-primary:active:not(:disabled) {
  transform: scale(0.96);
}
.wpa-modal-danger {
  background: var(--dsw-alias-state-error-primary, #d64545);
}
.wpa-modal-danger:hover {
  filter: brightness(1.06);
}
.wpa-modal-primary:hover {
  filter: brightness(1.06);
}
.wpa-modal-secondary {
  border: 1px solid var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.24));
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5f6470);
}
.wpa-modal-secondary:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-primary, #1b1c20);
}
.wpa-modal-primary:focus-visible,
.wpa-modal-secondary:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--wpa-accent));
  outline-offset: 2px;
}
.wpa-collapse {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease;
}
.wpa-collapse[data-open='true'] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.wpa-collapse-inner {
  min-height: 0;
  overflow: hidden;
}
.wpa-check-row {
  opacity: 0;
  transform: translateY(-2px);
  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
  transition-delay: calc(var(--i, 0) * 28ms);
}
.wpa-collapse[data-open='true'] .wpa-check-row {
  opacity: 1;
  transform: translateY(0);
}
.wpa-panel-error {
  margin: 8px 0 0;
  color: var(--dsw-alias-state-error-primary, #d64545);
  font-size: 11.5px;
}
.wpa-panel-foot {
  margin-top: 7px;
  color: var(--dsw-alias-label-secondary, #5f6470);
  font-size: 11px;
}
@keyframes wpa-panel-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes wpa-backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes wpa-modal-in {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes wpa-sweep {
  from { background-position: 160% 0; }
  to { background-position: -60% 0; }
}
@keyframes wpa-shimmer {
  from { background-position: 160% 0; }
  to { background-position: -60% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .wpa-track::before,
  .wpa-knob,
  .wpa-setting-track::before,
  .wpa-setting-knob,
  .wpa-panel,
  .wpa-modal,
  .wpa-modal-backdrop {
    animation: none;
    transition: none;
  }
  .wpa-label:active,
  .wpa-toggle:active .wpa-track,
  .wpa-mini-button:active:not(:disabled),
  .wpa-test-button:active:not(:disabled),
  .wpa-modal-primary:active:not(:disabled) {
    transform: none;
  }
  .wpa-collapse,
  .wpa-check-row,
  .wpa-chevron-icon,
  .wpa-bed-icon,
  .wpa-bed-slash {
    transition: none;
  }
  .wpa-control[data-keeping='1'] .wpa-track::before,
  .wpa-control[data-keeping='1'] .wpa-track::after,
  .wpa-control[data-keeping='1'] .wpa-bed-icon {
    animation: none;
  }
  .wpa-control[data-keeping='1'] .wpa-bed-icon,
  .wpa-control[data-testing='1'] .wpa-bed-icon {
    filter: drop-shadow(0 0 4px color-mix(in srgb, var(--wpa-green) 48%, transparent));
  }
}
`

    function format(template, values) {
      return String(template).replace(/\{(\w+)\}/g, (match, key) =>
        Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match,
      )
    }

    const ICON_PATHS = {
      close: 'M4 4l8 8M12 4l-8 8',
      chevron: 'M4 6l4 4 4-4',
      play: 'M6 4.5l6 3.5-6 3.5z',
      stop: 'M5.5 5.5h5v5h-5z',
      pulse: 'M2 8h3l1.5-4 3 8L11 8h3',
      download: 'M8 2.5v7M5 7l3 3 3-3M3 12.5h10',
      check: 'M3.5 8.5l3 3 6-7',
      bed: 'M2.5 11.5V5.5M2.5 9h11M13.5 11.5V9M4.5 9V7.5h3.2V9M8.2 9V7.5h3.3V9',
    }

    function icon(name, props = {}) {
      const attributes = {
        viewBox: '0 0 16 16',
        width: props.size ?? 14,
        height: props.size ?? 14,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': props.strokeWidth ?? 1.5,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        className: props.className,
      }
      if (name === 'bed') {
        return h(
          'svg',
          attributes,
          h('path', { d: ICON_PATHS.bed }),
          h('path', {
            className: 'wpa-bed-slash',
            d: 'M10.4 3.35L5.6 13.65',
            pathLength: 1,
          }),
        )
      }
      return h('svg', attributes, h('path', { d: ICON_PATHS[name] }))
    }

    function iconLabel(name, label, size = 12) {
      return h(React.Fragment, null, icon(name, { size }), h('span', null, label))
    }

    function formatElapsed(ms) {
      const total = Math.max(0, Math.floor(Number(ms) / 1000))
      const minutes = Math.floor(total / 60)
      const seconds = total % 60
      return `${minutes}:${String(seconds).padStart(2, '0')}`
    }

    function messageOf(error) {
      if (error instanceof Error) return error.message || error.name
      return String(error)
    }

    function installStyles() {
      if (typeof document === 'undefined' || !document.head) return null
      const previous = document.querySelector(`style[data-plugin-css="${PACKAGE_ID}"]`)
      if (previous) previous.remove()
      const style = document.createElement('style')
      style.setAttribute('data-plugin-css', PACKAGE_ID)
      style.textContent = CSS
      document.head.appendChild(style)
      return style
    }

    return {
      inject: ['slots', 'locale'],

      apply(ctx) {
        ctx.effect(() => {
          const style = installStyles()
          return () => {
            if (style) style.remove()
          }
        }, `${PACKAGE_ID}: styles`)

        const t = ctx.locale.bind(NS)

        function registerCopy(locale, dictionary) {
          try {
            return ctx.locale.register(NS, locale, dictionary)
          } catch (error) {
            try {
              console.warn(`[${PACKAGE_ID}] ${locale} copy was already registered`, error)
            } catch {}
            return () => {}
          }
        }

        for (const [locale, dictionary] of Object.entries(COPIES)) {
          ctx.effect(
            () => registerCopy(locale, dictionary),
            `${PACKAGE_ID}: ${locale} copy`,
          )
        }

        function Control() {
          const [status, setStatus] = React.useState(null)
          const [pending, setPending] = React.useState(false)
          const [requestError, setRequestError] = React.useState(null)
          const [panelOpen, setPanelOpen] = React.useState(false)
          const [panelPos, setPanelPos] = React.useState(null)
          const [savingDisplay, setSavingDisplay] = React.useState(false)
          const [panelError, setPanelError] = React.useState(null)
          const [diagnostics, setDiagnostics] = React.useState(null)
          const [checking, setChecking] = React.useState(false)
          const [diagError, setDiagError] = React.useState(null)
          const [logState, setLogState] = React.useState('idle')
          const [logError, setLogError] = React.useState(null)
          const [testBusy, setTestBusy] = React.useState(false)
          const [testError, setTestError] = React.useState(null)
          const [diagOpen, setDiagOpen] = React.useState(false)
          const [reminderOpen, setReminderOpen] = React.useState(false)
          const [reminderStep, setReminderStep] = React.useState(0)
          const [autoStoppedOpen, setAutoStoppedOpen] = React.useState(false)
          const [clock, setClock] = React.useState(Date.now())
          const [modalClosing, setModalClosing] = React.useState(false)
          const [panelClosing, setPanelClosing] = React.useState(false)
          const [, setLocaleRevision] = React.useState(0)
          const labelRef = React.useRef(null)
          const panelRef = React.useRef(null)
          const reminderRef = React.useRef(null)
          const wasTestingRef = React.useRef(false)
          const modalClosingRef = React.useRef(false)
          const closeTimerRef = React.useRef(null)
          const panelClosingRef = React.useRef(false)
          const panelCloseTimerRef = React.useRef(null)

          React.useEffect(() => ctx.locale.subscribe(() => setLocaleRevision((value) => value + 1)), [])

          React.useEffect(
            () => () => {
              if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
              if (panelCloseTimerRef.current) clearTimeout(panelCloseTimerRef.current)
            },
            [],
          )

          React.useEffect(() => {
            let disposed = false
            let timer = null
            let abort = null

            const load = async () => {
              abort?.abort()
              const controller = new AbortController()
              abort = controller
              try {
                const response = await fetch(ENDPOINT, {
                  cache: 'no-store',
                  credentials: 'same-origin',
                  signal: controller.signal,
                })
                if (!response.ok) throw new Error(`HTTP ${response.status}`)
                const next = await response.json()
                if (!disposed) {
                  setStatus(next)
                  setRequestError(null)
                }
              } catch (error) {
                if (!disposed && error?.name !== 'AbortError') setRequestError(error)
              } finally {
                if (!disposed) {
                  const hidden = typeof document !== 'undefined' && document.hidden
                  timer = setTimeout(load, hidden ? 10000 : 2500)
                }
              }
            }

            load()
            return () => {
              disposed = true
              abort?.abort()
              if (timer) clearTimeout(timer)
            }
          }, [])

          React.useEffect(() => {
            if (!panelOpen) return
            if (typeof window === 'undefined') return

            const place = () => {
              const rect = labelRef.current?.getBoundingClientRect()
              if (!rect) return
              const width = Math.min(PANEL_WIDTH, window.innerWidth - 24)
              const left = Math.min(
                Math.max(12, rect.left),
                Math.max(12, window.innerWidth - width - 12),
              )
              if (rect.top > 430) {
                setPanelPos({ left, width, bottom: window.innerHeight - rect.top + 8 })
              } else {
                setPanelPos({ left, width, top: rect.bottom + 8 })
              }
            }

            const onPointer = (event) => {
              const panel = panelRef.current
              const label = labelRef.current
              if (panel?.contains(event.target) || label?.contains(event.target)) return
              closePanel()
            }
            const onKey = (event) => {
              if (event.key !== 'Escape') return
              closePanel()
            }

            place()
            window.addEventListener('resize', place)
            window.addEventListener('scroll', place, true)
            document.addEventListener('mousedown', onPointer, true)
            document.addEventListener('keydown', onKey)
            const frame = requestAnimationFrame(() => panelRef.current?.focus())
            return () => {
              cancelAnimationFrame(frame)
              window.removeEventListener('resize', place)
              window.removeEventListener('scroll', place, true)
              document.removeEventListener('mousedown', onPointer, true)
              document.removeEventListener('keydown', onKey)
            }
          }, [panelOpen])

          const closePanel = () => {
            if (panelClosingRef.current) return
            panelClosingRef.current = true
            setPanelClosing(true)
            if (panelCloseTimerRef.current) clearTimeout(panelCloseTimerRef.current)
            panelCloseTimerRef.current = setTimeout(() => {
              panelCloseTimerRef.current = null
              panelClosingRef.current = false
              setPanelClosing(false)
              setPanelOpen(false)
              setPanelPos(null)
              labelRef.current?.focus()
            }, 150)
          }

          const post = async (body) => {
            const response = await fetch(ENDPOINT, {
              method: 'POST',
              cache: 'no-store',
              credentials: 'same-origin',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(body),
            })
            const next = await response.json().catch(() => null)
            if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
            return next
          }

          const toggleEnabled = async () => {
            if (!status || pending || status.supported === false || status.testing) return
            setPending(true)
            try {
              const next = await post({ enabled: !status.enabled })
              setStatus(next)
              setRequestError(null)
            } catch (error) {
              setRequestError(error)
            } finally {
              setPending(false)
            }
          }

          const toggleDisplay = async () => {
            if (!status || savingDisplay) return
            setSavingDisplay(true)
            setPanelError(null)
            try {
              const next = await post({ allowDisplaySleep: !status.allowDisplaySleep })
              setStatus(next)
            } catch (error) {
              setPanelError(format(t('settings.saveFailed'), { error: messageOf(error) }))
            } finally {
              setSavingDisplay(false)
            }
          }

          const runDiagnostics = async () => {
            setChecking(true)
            setDiagError(null)
            try {
              const response = await fetch(`${ENDPOINT}/diagnostics`, {
                cache: 'no-store',
                credentials: 'same-origin',
              })
              const next = await response.json().catch(() => null)
              if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
              setDiagnostics(next)
            } catch (error) {
              setDiagError(format(t('settings.checkFailed'), { error: messageOf(error) }))
            } finally {
              setChecking(false)
            }
          }

          const exportLogs = async () => {
            setLogState('exporting')
            setLogError(null)
            try {
              const response = await fetch(`${ENDPOINT}/logs`, {
                cache: 'no-store',
                credentials: 'same-origin',
              })
              if (!response.ok) throw new Error(`HTTP ${response.status}`)
              const blob = await response.blob()
              const stamp = new Date().toISOString().replace(/[:.]/g, '-')
              const filename = `dont-sleep-logs-${stamp}.log`
              if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
                const url = URL.createObjectURL(blob)
                const anchor = document.createElement('a')
                anchor.href = url
                anchor.download = filename
                document.body.appendChild(anchor)
                anchor.click()
                anchor.remove()
                setTimeout(() => URL.revokeObjectURL(url), 1500)
              } else {
                window.open(`${ENDPOINT}/logs`, '_blank', 'noopener')
              }
              setLogState('exported')
            } catch (error) {
              setLogState('error')
              setLogError(format(t('settings.exportFailed'), { error: messageOf(error) }))
            }
          }

          const startTest = async () => {
            if (!status || !status.supported || testBusy) return
            setTestBusy(true)
            setTestError(null)
            setReminderOpen(false)
            setReminderStep(0)
            setAutoStoppedOpen(false)
            if (closeTimerRef.current) {
              clearTimeout(closeTimerRef.current)
              closeTimerRef.current = null
            }
            modalClosingRef.current = false
            setModalClosing(false)
            try {
              const response = await fetch(`${ENDPOINT}/test`, {
                method: 'POST',
                cache: 'no-store',
                credentials: 'same-origin',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ action: 'start' }),
              })
              const next = await response.json().catch(() => null)
              if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
              setStatus(next)
            } catch (error) {
              setTestError(format(t('settings.testFailed'), { error: messageOf(error) }))
            } finally {
              setTestBusy(false)
            }
          }

          const stopTest = async () => {
            if (testBusy) return
            setTestBusy(true)
            setTestError(null)
            setReminderOpen(false)
            setReminderStep(0)
            setAutoStoppedOpen(false)
            modalClosingRef.current = false
            setModalClosing(false)
            try {
              const response = await fetch(`${ENDPOINT}/test`, {
                method: 'POST',
                cache: 'no-store',
                credentials: 'same-origin',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ action: 'stop' }),
              })
              const next = await response.json().catch(() => null)
              if (!response.ok || !next) throw new Error(`HTTP ${response.status}`)
              setStatus(next)
            } catch (error) {
              setTestError(format(t('settings.testFailed'), { error: messageOf(error) }))
            } finally {
              setTestBusy(false)
            }
          }

          const beginClose = (after) => {
            if (modalClosingRef.current) return
            modalClosingRef.current = true
            setModalClosing(true)
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
            closeTimerRef.current = setTimeout(() => {
              closeTimerRef.current = null
              modalClosingRef.current = false
              setModalClosing(false)
              after()
            }, 160)
          }

          const dismissReminder = () => {
            beginClose(() => {
              setReminderOpen(false)
              setReminderStep((step) => (step === 0 ? 1 : 2))
            })
          }

          const stopTestAndClose = async () => {
            beginClose(() => {
              setReminderOpen(false)
              setReminderStep(0)
              setAutoStoppedOpen(false)
              void stopTest()
            })
          }

          const closeAutoStopped = () => {
            beginClose(() => setAutoStoppedOpen(false))
          }

          const checks = diagnostics
            ? [
                ...(diagnostics.checks || []),
                { id: 'client', status: 'ok', detail: t('settings.check.clientDetail') },
              ]
            : []

          const diagStatus = !diagnostics
            ? 'idle'
            : checks.some((check) => check.status === 'fail')
              ? 'fail'
              : checks.some((check) => check.status === 'warn')
                ? 'warn'
                : 'ok'

          React.useEffect(() => {
            if (panelOpen) runDiagnostics()
          }, [panelOpen])

          const enabled = status?.enabled === true
          const testing = status?.testing === true
          const allowDisplaySleep = status?.allowDisplaySleep === true

          React.useEffect(() => {
            if (!testing) return
            setClock(Date.now())
            const timer = setInterval(() => setClock(Date.now()), 1000)
            return () => clearInterval(timer)
          }, [testing])

          const testElapsed =
            testing && typeof status?.testStartedAt === 'number'
              ? Math.max(0, clock - status.testStartedAt)
              : 0

          React.useEffect(() => {
            const was = wasTestingRef.current
            wasTestingRef.current = testing
            if (testing) {
              if (!was) {
                setReminderOpen(false)
                setReminderStep(0)
                setAutoStoppedOpen(false)
              }
              return
            }
            if (was) {
              setReminderOpen(false)
              setReminderStep(0)
              modalClosingRef.current = false
              setModalClosing(false)
              setAutoStoppedOpen(status?.testAutoStopped === true)
            }
          }, [testing, status?.testAutoStopped])

          React.useEffect(() => {
            if (!testing || reminderOpen || autoStoppedOpen) return
            if (!status?.testStartedAt) return
            if (reminderStep >= 2) return
            const delay =
              reminderStep === 0
                ? Math.max(0, 5 * 60 * 1000 - (Date.now() - status.testStartedAt))
                : 2 * 60 * 1000
            const timer = setTimeout(() => {
              modalClosingRef.current = false
              setModalClosing(false)
              setReminderOpen(true)
            }, delay)
            return () => clearTimeout(timer)
          }, [testing, reminderOpen, reminderStep, status?.testStartedAt, autoStoppedOpen])

          React.useEffect(() => {
            if (!reminderOpen && !autoStoppedOpen) return
            if (typeof document === 'undefined') return
            const frame = requestAnimationFrame(() => reminderRef.current?.focus())
            const onKey = (event) => {
              if (event.key !== 'Escape') return
              if (autoStoppedOpen) closeAutoStopped()
              else dismissReminder()
            }
            document.addEventListener('keydown', onKey)
            return () => {
              cancelAnimationFrame(frame)
              document.removeEventListener('keydown', onKey)
            }
          }, [reminderOpen, autoStoppedOpen, reminderStep])

          let visual = 'loading'
          if (status) {
            if (!status.supported) visual = 'unsupported'
            else if (testing && !status.keepingAwake) visual = 'error'
            else if (testing) visual = 'testing'
            else if (!enabled) visual = 'off'
            else if (status.keepingAwake) visual = 'keeping'
            else if (status.reason === 'error') visual = 'error'
            else visual = 'idle'
          }
          if (requestError) visual = 'error'

          const warning =
            Boolean(status?.lastError) && !requestError && status?.reason !== 'error'
          const stateLabel = t(`state.${visual}`)
          const problem = requestError ? messageOf(requestError) : status?.lastError || null

          let title
          if (!status) {
            title = requestError ? format(t('tip.requestFailed'), { error: problem }) : t('tip.loading')
          } else if (visual === 'unsupported') {
            title = t('tip.unsupported')
          } else if (testing) {
            title = format(t('tip.testing'), {
              elapsed: formatElapsed(testElapsed),
            })
          } else if (requestError) {
            title = format(t('tip.requestFailed'), { error: problem })
          } else if (status.reason === 'error' && problem) {
            title = format(t('tip.error'), { error: problem })
          } else if (visual === 'off') {
            title = t('tip.off')
          } else if (visual === 'idle') {
            title = t('tip.idle')
          } else if (visual === 'keeping') {
            title = format(t('tip.keeping'), { count: status.runningSessions })
          } else {
            title = t('tip.loading')
          }
          if (warning) {
            title = `${title} · ${format(t('tip.warning'), { error: status.lastError })}`
          }

          const disabled = pending || !status || visual === 'unsupported' || testing
          const panelStyle = panelPos
            ? {
                left: panelPos.left,
                width: panelPos.width,
                ...(panelPos.top !== undefined
                  ? { top: panelPos.top }
                  : { bottom: panelPos.bottom }),
              }
            : { left: 0, top: 0, visibility: 'hidden' }

          const control = h(
            'span',
            {
              className: 'wpa-control',
              'data-enabled': enabled ? '1' : '0',
              'data-keeping': status?.keepingAwake ? '1' : '0',
              'data-testing': testing ? '1' : '0',
              'data-visual': visual,
              'data-warning': warning ? '1' : '0',
            },
            h(
              'button',
              {
                ref: labelRef,
                type: 'button',
                className: 'wpa-label',
                'aria-haspopup': 'dialog',
                'aria-expanded': panelOpen,
                'aria-label': t('settings.openLabel'),
                title: t('settings.openLabel'),
                onClick: () => {
                  if (panelOpen) {
                    closePanel()
                    return
                  }
                  if (panelCloseTimerRef.current) {
                    clearTimeout(panelCloseTimerRef.current)
                    panelCloseTimerRef.current = null
                  }
                  panelClosingRef.current = false
                  setPanelClosing(false)
                  setPanelPos(null)
                  setPanelError(null)
                  setLogState('idle')
                  setLogError(null)
                  setPanelOpen(true)
                },
              },
              icon('bed', { className: 'wpa-bed-icon', size: 14 }),
              h('span', { className: 'wpa-label-text' }, t('button')),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wpa-toggle',
                role: 'switch',
                'aria-checked': enabled || testing,
                'aria-disabled': disabled,
                'aria-label': format(t('aria'), { state: stateLabel }),
                'aria-busy': pending || !status ? 'true' : undefined,
                title,
                onClick: toggleEnabled,
              },
              h(
                'span',
                { className: 'wpa-track', 'aria-hidden': 'true' },
                h('span', { className: 'wpa-knob' }),
              ),
            ),
          )

          const panel = panelOpen
            ? ReactDOM.createPortal(
                h(
                  'div',
                  {
                    ref: panelRef,
                    className: `wpa-panel${panelClosing ? ' wpa-panel--closing' : ''}`,
                    role: 'dialog',
                    'aria-modal': 'false',
                    'aria-label': t('settings.title'),
                    tabIndex: -1,
                    style: panelStyle,
                  },
                  h(
                    'div',
                    { className: 'wpa-panel-head' },
                    h('span', { className: 'wpa-panel-title' }, t('settings.title')),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'wpa-panel-close',
                        'aria-label': t('settings.close'),
                        title: t('settings.close'),
                        onClick: closePanel,
                      },
                      icon('close', { size: 14 }),
                    ),
                  ),
                  h('p', { className: 'wpa-panel-scope' }, t('settings.scope')),
                  h(
                    'div',
                    { className: 'wpa-panel-row' },
                    h(
                      'div',
                      { className: 'wpa-panel-copy' },
                      h('span', { className: 'wpa-panel-label' }, t('settings.displayLabel')),
                      h('span', { className: 'wpa-panel-hint' }, t('settings.displayHint')),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'wpa-setting-toggle',
                        role: 'switch',
                        'aria-checked': allowDisplaySleep,
                        'aria-disabled': !status || savingDisplay,
                        'aria-label': format(t('settings.displayAria'), {
                          state: allowDisplaySleep ? t('settings.on') : t('settings.off'),
                        }),
                        title: t('settings.displayLabel'),
                        onClick: toggleDisplay,
                      },
                      h(
                        'span',
                        { className: 'wpa-setting-track', 'aria-hidden': 'true' },
                        h('span', { className: 'wpa-setting-knob' }),
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h('span', { className: 'wpa-panel-section-title' }, t('settings.test')),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: `wpa-mini-button wpa-test-button${
                            testing ? ' wpa-test-button--stop' : ''
                          }`,
                          disabled:
                            testBusy || (!testing && (!status || !status.supported)),
                          onClick: testing ? stopTest : startTest,
                        },
                        iconLabel(
                          testing ? 'stop' : 'play',
                          testing ? t('settings.stopTest') : t('settings.startTest'),
                        ),
                      ),
                    ),
                    h('p', { className: 'wpa-panel-hint' }, t('settings.testHint')),
                    testing
                      ? h(
                          'p',
                          { className: 'wpa-test-status' },
                          format(t('settings.testing'), {
                            elapsed: formatElapsed(testElapsed),
                          }),
                        )
                      : null,
                    status && !status.supported
                      ? h('p', { className: 'wpa-panel-hint' }, t('settings.testUnsupported'))
                      : null,
                    testError ? h('p', { className: 'wpa-panel-error' }, testError) : null,
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-section-toggle',
                          'aria-expanded': diagOpen,
                          onClick: () => setDiagOpen((open) => !open),
                        },
                        h('span', {
                          className: 'wpa-status-dot',
                          'data-status': diagStatus,
                          'aria-hidden': 'true',
                        }),
                        h(
                          'span',
                          { className: 'wpa-panel-section-title' },
                          t('settings.diagnostics'),
                        ),
                        icon('chevron', { className: 'wpa-chevron-icon' }),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-mini-button',
                          disabled: checking,
                          onClick: () => {
                            setDiagOpen(true)
                            runDiagnostics()
                          },
                        },
                        iconLabel(
                          'pulse',
                          checking ? t('settings.checking') : t('settings.runCheck'),
                        ),
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'wpa-hint-toggle',
                        'aria-expanded': diagOpen,
                        onClick: () => setDiagOpen((open) => !open),
                      },
                      t('settings.diagHint'),
                    ),
                    diagError ? h('p', { className: 'wpa-panel-error' }, diagError) : null,
                    h(
                      'div',
                      { className: 'wpa-collapse', 'data-open': diagOpen },
                      h(
                        'div',
                        { className: 'wpa-collapse-inner' },
                        checks.length > 0
                          ? h(
                              'div',
                              { className: 'wpa-checks' },
                              checks.map((check, index) =>
                                h(
                                  'div',
                                  {
                                    key: check.id,
                                    className: 'wpa-check-row',
                                    'data-status': check.status || 'idle',
                                    style: { '--i': index },
                                  },
                                  h('span', {
                                    className: 'wpa-check-dot',
                                    'aria-hidden': 'true',
                                  }),
                                  h(
                                    'div',
                                    { className: 'wpa-check-copy' },
                                    h(
                                      'span',
                                      { className: 'wpa-check-label' },
                                      t(`settings.check.${check.id}`),
                                    ),
                                    check.detail
                                      ? h(
                                          'span',
                                          { className: 'wpa-check-detail' },
                                          String(check.detail),
                                        )
                                      : null,
                                  ),
                                ),
                              ),
                            )
                          : !checking
                            ? h(
                                'p',
                                { className: 'wpa-panel-hint' },
                                t('settings.noChecks'),
                              )
                            : null,
                        diagnostics
                          ? h(
                              'p',
                              { className: 'wpa-panel-meta' },
                              `v${diagnostics.version} · ${diagnostics.platform} · ${diagnostics.backend}`,
                            )
                          : null,
                      ),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'wpa-panel-section' },
                    h(
                      'div',
                      { className: 'wpa-panel-section-head' },
                      h('span', { className: 'wpa-panel-section-title' }, t('settings.logs')),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-mini-button',
                          disabled: logState === 'exporting',
                          onClick: exportLogs,
                        },
                        iconLabel(
                          'download',
                          logState === 'exporting'
                            ? t('settings.exporting')
                            : t('settings.exportLogs'),
                        ),
                      ),
                    ),
                    h('p', { className: 'wpa-panel-hint' }, t('settings.logHint')),
                    logState === 'exported'
                      ? h('p', { className: 'wpa-log-ok' }, t('settings.exported'))
                      : null,
                    logState === 'error' && logError
                      ? h('p', { className: 'wpa-panel-error' }, logError)
                      : null,
                  ),
                  panelError ? h('p', { className: 'wpa-panel-error' }, panelError) : null,
                  h(
                    'div',
                    { className: 'wpa-panel-foot' },
                    h(
                      'span',
                      { className: 'wpa-panel-status' },
                      format(t('settings.status'), {
                        state: status
                          ? status.testing
                            ? t('state.testing')
                            : enabled
                              ? t('settings.on')
                              : t('settings.off')
                          : t('settings.loading'),
                      }),
                    ),
                  ),
                ),
                document.body,
              )
            : null

          const reminderModal = reminderOpen
            ? ReactDOM.createPortal(
                h(
                  'div',
                  {
                    className: `wpa-modal-backdrop${
                      modalClosing ? ' wpa-modal-backdrop--closing' : ''
                    }`,
                    onMouseDown: (event) => {
                      if (event.target === event.currentTarget) dismissReminder()
                    },
                  },
                  h(
                    'div',
                    {
                      ref: reminderRef,
                      className: 'wpa-modal',
                      role: 'dialog',
                      'aria-modal': 'true',
                      'aria-labelledby': 'wpa-reminder-title',
                      tabIndex: -1,
                    },
                    h(
                      'div',
                      { className: 'wpa-modal-head' },
                      h(
                        'h2',
                        { id: 'wpa-reminder-title', className: 'wpa-modal-title' },
                        t(reminderStep === 0 ? 'reminder.title' : 'reminder.secondTitle'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-panel-close',
                          'aria-label': t('reminder.close'),
                          title: t('reminder.close'),
                          onClick: dismissReminder,
                        },
                        icon('close', { size: 14 }),
                      ),
                    ),
                    h(
                      'p',
                      { className: 'wpa-modal-body' },
                      t(reminderStep === 0 ? 'reminder.body' : 'reminder.secondBody'),
                    ),
                    h(
                      'div',
                      { className: 'wpa-modal-actions' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-modal-secondary',
                          disabled: testBusy,
                          onClick: dismissReminder,
                        },
                        t('reminder.later'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'wpa-modal-primary wpa-modal-danger',
                          disabled: testBusy || modalClosing,
                          onClick: stopTestAndClose,
                        },
                        iconLabel('stop', t('reminder.stop'), 13),
                      ),
                    ),
                  ),
                ),
                document.body,
              )
            : autoStoppedOpen
              ? ReactDOM.createPortal(
                  h(
                    'div',
                    {
                      className: `wpa-modal-backdrop${
                        modalClosing ? ' wpa-modal-backdrop--closing' : ''
                      }`,
                      onMouseDown: (event) => {
                        if (event.target === event.currentTarget) closeAutoStopped()
                      },
                    },
                    h(
                      'div',
                      {
                        ref: reminderRef,
                        className: 'wpa-modal',
                        role: 'dialog',
                        'aria-modal': 'true',
                        'aria-labelledby': 'wpa-auto-title',
                        tabIndex: -1,
                      },
                      h(
                        'div',
                        { className: 'wpa-modal-head' },
                        h(
                          'h2',
                          { id: 'wpa-auto-title', className: 'wpa-modal-title' },
                          t('auto.title'),
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'wpa-panel-close',
                            'aria-label': t('settings.close'),
                            title: t('settings.close'),
                            onClick: closeAutoStopped,
                          },
                          icon('close', { size: 14 }),
                        ),
                      ),
                      h('p', { className: 'wpa-modal-body' }, t('auto.body')),
                      h(
                        'div',
                        { className: 'wpa-modal-actions' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'wpa-modal-primary',
                            onClick: closeAutoStopped,
                          },
                          iconLabel('check', t('auto.ok'), 13),
                        ),
                      ),
                    ),
                  ),
                  document.body,
                )
              : null

          return h(React.Fragment, null, control, panel, reminderModal)
        }

        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'dont-sleep', order: 99 },
            Control,
          ),
        )
      },
    }
  },
})
