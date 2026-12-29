package id.notacopy.app

import android.os.Bundle
import android.graphics.Color
import android.view.View
import android.content.Context
import android.content.Intent
import android.content.ClipData
import android.util.Base64
import java.io.File
import androidx.core.content.FileProvider
import android.print.PrintAttributes
import android.print.PrintManager
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.activity.SystemBarStyle
import androidx.activity.OnBackPressedCallback
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : TauriActivity() {
  override val handleBackNavigation: Boolean = false
  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      private var checking = false
      override fun handleOnBackPressed() {
        if (checking) return
        checking = true
        webView.evaluateJavascript("Boolean(window.__notacopyDismissTopLayer && window.__notacopyDismissTopLayer())") { handled ->
          checking = false
          if (handled != "true") {
            if (webView.canGoBack()) webView.goBack()
            else {
              isEnabled = false
              onBackPressedDispatcher.onBackPressed()
              isEnabled = true
            }
          }
        }
      }
    })
    webView.addJavascriptInterface(object {
      @JavascriptInterface
      fun sharePdf(encoded: String, requestedName: String) {
        runOnUiThread {
          if (android.net.Uri.parse(webView.url ?: "").host != "tauri.localhost") return@runOnUiThread
          try {
            val bytes = Base64.decode(encoded, Base64.DEFAULT)
            require(bytes.size >= 5 && String(bytes.copyOfRange(0, 5), Charsets.US_ASCII) == "%PDF-")
            val directory = File(cacheDir, "shared-receipts").apply { mkdirs() }
            val safeName = requestedName.replace(Regex("[^A-Za-z0-9._-]"), "_").take(120).ifBlank { "NotaCopy.pdf" }
            val file = File(directory, safeName).apply { writeBytes(bytes) }
            val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.fileprovider", file)
            val send = Intent(Intent.ACTION_SEND).apply {
              type = "application/pdf"
              putExtra(Intent.EXTRA_STREAM, uri)
              clipData = ClipData.newRawUri("NotaCopy PDF", uri)
              addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(send, "Bagikan nota PDF"))
          } catch (_: Exception) {
            Toast.makeText(this@MainActivity, "PDF belum dapat dibagikan. Coba simpan PDF terlebih dahulu.", Toast.LENGTH_LONG).show()
          }
        }
      }

      @JavascriptInterface
      fun requestPrint() {
        runOnUiThread {
          val origin = android.net.Uri.parse(webView.url ?: "")
          if (origin.host != "tauri.localhost") return@runOnUiThread
          try {
            val manager = getSystemService(Context.PRINT_SERVICE) as PrintManager
            manager.print("NotaCopy", webView.createPrintDocumentAdapter("NotaCopy"), PrintAttributes.Builder().build())
          } catch (_: Exception) {
            Toast.makeText(this@MainActivity, "Dialog cetak belum dapat dibuka. Coba simpan PDF.", Toast.LENGTH_LONG).show()
          }
        }
      }
    }, "NotaCopyPrinting")
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.light(Color.WHITE, Color.WHITE),
      navigationBarStyle = SystemBarStyle.light(Color.WHITE, Color.WHITE)
    )
    super.onCreate(savedInstanceState)
    val content = findViewById<View>(android.R.id.content)
    content.setBackgroundColor(Color.WHITE)
    val initialLeft = content.paddingLeft
    val initialTop = content.paddingTop
    val initialRight = content.paddingRight
    val initialBottom = content.paddingBottom
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
      val keyboard = insets.getInsets(WindowInsetsCompat.Type.ime())
      view.setPadding(
        initialLeft + bars.left,
        initialTop + bars.top,
        initialRight + bars.right,
        initialBottom + maxOf(bars.bottom, keyboard.bottom)
      )
      // Root sudah menampung area sistem/keyboard. Jangan menghitungnya lagi
      // di WebView, agar tidak ada padding ganda saat keyboard/rotasi berubah.
      WindowInsetsCompat.Builder(insets)
        .setInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime(), Insets.NONE)
        .build()
    }
    ViewCompat.requestApplyInsets(content)
  }
}
