import AVFoundation
import UIKit
import WebKit

// Oyunun tamamı paketteki istila.html dosyasındadır. Bu katman onu tam ekran açar,
// titreşimi üretir ve uygulamadan çıkış / dönüş anlarını oyuna bildirir. İnternet kullanılmaz.
@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Ambient: sessiz anahtarına uyar, kullanıcının çalan müziğini kesmez
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
        return true
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private var web: WKWebView!
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)
    private let ink = UIColor(red: 26 / 255, green: 20 / 255, blue: 35 / 255, alpha: 1)

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = ink
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsInlineMediaPlayback = true
        config.userContentController.add(self, name: "titresim")

        web = WKWebView(frame: view.bounds, configuration: config)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = ink
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        view.addSubview(web)
        load()

        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(leave), name: UIApplication.willResignActiveNotification, object: nil)
        center.addObserver(self, selector: #selector(comeBack), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    private func load() {
        guard let page = Bundle.main.url(forResource: "istila", withExtension: "html") else { return }
        web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    }

    // Denetim merkezi, arama, bildirim: sayfa gizlenmese de oyun durur
    @objc private func leave() { web.evaluateJavaScript("window.dispatchEvent(new Event('blur'))") }
    @objc private func comeBack() { web.evaluateJavaScript("window.dispatchEvent(new Event('focus'))") }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let kind = message.body as? String else { return }
        (kind == "sert" ? heavy : light).impactOccurred()
    }

    // Yalnızca paketteki sayfa açılır; destek e-postası posta uygulamasına gider
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        if url.isFileURL { return decisionHandler(.allow) }
        if url.scheme == "mailto" { UIApplication.shared.open(url) }
        decisionHandler(.cancel)
    }

    // Sistem bellek için sayfayı kapatırsa yeniden açılır; yarım kalan oyun ana menüde durur
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load() }
}