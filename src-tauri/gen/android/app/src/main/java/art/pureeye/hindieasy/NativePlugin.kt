package art.pureeye.hindieasy

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.Permission
import app.tauri.annotation.PermissionCallback
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

@InvokeArg
class ValueArg { var value: String = "" }

/** The log-in, locked with a key that never leaves the phone's Keystore, the question "does this connection cost money?" and the daily reminders */
@TauriPlugin(permissions = [Permission(strings = [Manifest.permission.POST_NOTIFICATIONS], alias = "notes")])
class NativePlugin(private val activity: Activity) : Plugin(activity) {
  private val store get() = activity.getSharedPreferences("session", Context.MODE_PRIVATE)

  private fun key(): SecretKey {
    val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    (ks.getKey("hindi-easy", null) as? SecretKey)?.let { return it }
    return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply {
      init(KeyGenParameterSpec.Builder("hindi-easy", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build())
    }.generateKey()
  }

  @Command
  fun keySet(invoke: Invoke) {
    try {
      val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, key()) }
      val out = c.iv + c.doFinal(invoke.parseArgs(ValueArg::class.java).value.toByteArray())
      store.edit().putString("s", Base64.encodeToString(out, Base64.NO_WRAP)).commit()
      invoke.resolve(JSObject())
    } catch (e: Exception) { invoke.reject(e.message ?: "keystore") }
  }

  @Command
  fun keyGet(invoke: Invoke) {
    val r = JSObject()
    try {
      store.getString("s", null)?.let {
        val b = Base64.decode(it, Base64.NO_WRAP)
        val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, b, 0, 12)) }
        r.put("value", String(c.doFinal(b, 12, b.size - 12)))
      }
    } catch (e: Exception) { store.edit().clear().apply() } // a restored phone has another key: log in again
    invoke.resolve(r)
  }

  @Command
  fun keyDelete(invoke: Invoke) { store.edit().clear().commit(); invoke.resolve(JSObject()) }

  @Command
  fun metered(invoke: Invoke) {
    val cm = activity.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    invoke.resolve(JSObject().apply { put("metered", cm.activeNetwork != null && cm.isActiveNetworkMetered) })
  }

  /** May the app show reminders? With "ask" the phone asks the person first. */
  @Command
  fun notesAllowed(invoke: Invoke) {
    val ask = invoke.parseArgs(ValueArg::class.java).value == "ask"
    if (ask && Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissionForAlias("notes", invoke, "notesAnswer")
    else notesAnswer(invoke)
  }

  @PermissionCallback
  fun notesAnswer(invoke: Invoke) { invoke.resolve(JSObject().apply { put("ok", NotificationManagerCompat.from(activity).areNotificationsEnabled()) }) }

  @Command
  fun notesPlan(invoke: Invoke) {
    try { Reminders.save(activity.applicationContext, invoke.parseArgs(ValueArg::class.java).value); invoke.resolve(JSObject()) } catch (e: Exception) { invoke.reject(e.message ?: "reminders") }
  }
}
