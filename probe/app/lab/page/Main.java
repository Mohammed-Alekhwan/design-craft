package lab.page;
import android.app.Activity; import android.graphics.Insets; import android.os.Bundle; import android.view.WindowInsets; import android.webkit.*; import android.widget.FrameLayout;
/** One web view under the system bars, nothing else. The keyboard's height goes on to the web view, as in Chrome. */
public class Main extends Activity {
  WebView web;
  @Override public void onCreate(Bundle b) {
    super.onCreate(b); WebView.setWebContentsDebuggingEnabled(true); getWindow().setDecorFitsSystemWindows(false);
    FrameLayout box = new FrameLayout(this); web = new WebView(this); box.addView(web, new FrameLayout.LayoutParams(-1, -1));
    box.setOnApplyWindowInsetsListener((v, all) -> { Insets s = all.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()); v.setPadding(s.left, s.top, s.right, s.bottom);
      return new WindowInsets.Builder(all).setInsets(WindowInsets.Type.systemBars(), Insets.NONE).setInsets(WindowInsets.Type.displayCutout(), Insets.NONE).build(); });
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true); s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false);
    web.setWebViewClient(new WebViewClient()); web.setWebChromeClient(new WebChromeClient()); setContentView(box); open(getIntent().getDataString());
  }
  @Override public void onNewIntent(android.content.Intent i) { super.onNewIntent(i); open(i.getDataString()); }
  void open(String u) { web.loadUrl(u == null ? "about:blank" : u); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); }
}
