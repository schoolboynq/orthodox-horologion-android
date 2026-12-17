package io.horologion.offline

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.WindowManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var rendererLost = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Keep screen awake while praying the Hours
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // A fixed HTML toolbar is positioned against the WebView viewport.
        // Inset the parent so the whole viewport stays clear of system UI.
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val readerFrame = FrameLayout(this).apply {
            setBackgroundResource(R.color.seal_ground)
        }
        webView = WebView(this)
        readerFrame.addView(webView)

        val chrome = WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
        ViewCompat.setOnApplyWindowInsetsListener(readerFrame) { frame, insets ->
            val safe = insets.getInsets(chrome)
            frame.setPadding(safe.left, safe.top, safe.right, safe.bottom)

            // Pass through keyboard changes, but don't charge the WebView
            // for the same bar or cutout a second time.
            WindowInsetsCompat.Builder(insets)
                .setInsets(chrome, Insets.NONE)
                .setInsetsIgnoringVisibility(chrome, Insets.NONE)
                .setDisplayCutout(null)
                .build()
        }
        setContentView(readerFrame)
        ViewCompat.requestApplyInsets(readerFrame)

        // Serve bundled assets over https://appassets.androidplatform.net/ (secure, 100% offline, supports localStorage)
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            blockNetworkLoads = true
            cacheMode = WebSettings.LOAD_NO_CACHE
            builtInZoomControls = false
            displayZoomControls = false
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                // Never reuse a dead renderer or retry repeatedly under memory pressure.
                rendererLost = true
                readerFrame.removeView(view)
                view.destroy()
                readerFrame.addView(Button(this@MainActivity).apply {
                    setText(R.string.reopen_book)
                    setOnClickListener { recreate() }
                })
                return true
            }

            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }
        }

        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
            webView.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        }

        // Handle Android Back gesture: close open modals/drawer first
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (rendererLost) {
                    finish()
                    return
                }
                webView.evaluateJavascript(
                    """
                    (function() {
                      var dm = document.getElementById('dateModal');
                      var sm = document.getElementById('settingsModal');
                      if (dm && dm.classList.contains('open')) { dm.classList.remove('open'); return 'handled'; }
                      if (sm && sm.classList.contains('open')) { sm.classList.remove('open'); return 'handled'; }
                      if (document.body.classList.contains('drawer-open')) { document.body.classList.remove('drawer-open'); return 'handled'; }
                      return 'exit';
                    })();
                    """.trimIndent()
                ) { result ->
                    if (result != "\"handled\"") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        })
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        if (!rendererLost) webView.saveState(outState)
    }
}
