package art.pureeye.hindieasy

import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.system.Os
import android.view.View
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    // before the program starts: where the lessons lie inside the installed app (see content.rs)
    if (Os.getenv("HE_PACK") == null) try {
      val a = assets.openFd("lessons.pack")
      Os.setenv("HE_PACK", "${a.parcelFileDescriptor.detachFd()}:${a.startOffset}", true)
      val from = if (Build.VERSION.SDK_INT >= 30) packageManager.getInstallSourceInfo(packageName).installingPackageName else @Suppress("DEPRECATION") packageManager.getInstallerPackageName(packageName)
      if (from == "com.android.vending") Os.setenv("HE_STORE", "1", true)
    } catch (e: Exception) { android.util.Log.e("HindiEasy", "lessons.pack", e) }
    // the page is always light, so the clock and the battery sign are always dark
    enableEdgeToEdge(SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT), SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT))
    super.onCreate(savedInstanceState)
    // keep the page clear of the clock, the camera hole, the gesture bar and the keyboard
    val content = findViewById<View>(android.R.id.content)
    content.setBackgroundColor(Color.rgb(247, 241, 229))
    ViewCompat.setOnApplyWindowInsetsListener(content) { v, all ->
      val i = all.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
      v.setPadding(i.left, i.top, i.right, i.bottom)
      WindowInsetsCompat.CONSUMED
    }
  }
}
