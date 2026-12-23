package fr.chatmineur.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.Collections;

/** Le jeu est servi exclusivement à partir des ressources incluses dans l'APK. */
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String HOME = ORIGIN + "/assets/index.html";
    private WebView web;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(250,245,235));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // Il n'existe pas de permission INTERNET dans le manifeste.
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url=request.getUrl().toString();
                if (url.startsWith(ORIGIN+"/assets/")) {
                    String name=request.getUrl().getLastPathSegment();
                    if(name!=null && (name.equals("index.html") || name.equals("style.css") || name.equals("engine.js") || name.equals("game.js") || name.equals("sound.js") || name.equals("cat-loss.mp3") || name.equals("chill-1.mp3") || name.equals("chill-2.mp3"))) {
                        String mime=name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":name.endsWith(".mp3")?"audio/mpeg":"application/javascript";
                        try {
                            return new WebResourceResponse(mime,name.endsWith(".mp3")?null:"UTF-8",getAssets().open(name));
                        } catch(IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",Collections.emptyMap(),null);
            }
        });
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            web.setOnApplyWindowInsetsListener((view,insets)->{
                android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return insets;
            });
            web.requestApplyInsets();
        }
        web.loadUrl(HOME);
    }
    @Override protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.chatmineurAudioPause && window.chatmineurAudioPause()",null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("window.chatmineurAudioResume && window.chatmineurAudioResume()",null);
        }
    }
    @Override protected void onDestroy() {
        if (web != null) { web.stopLoading(); web.destroy(); web=null; }
        super.onDestroy();
    }
}
