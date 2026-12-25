package art.pureeye.hindieasy

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray

/** The daily reminders. They need no internet and no open app, and they are still there after the phone was switched off. */
object Reminders {
  private const val CHANNEL = "daily"
  private const val MOST = 40
  private fun prefs(c: Context) = c.getSharedPreferences("reminders", Context.MODE_PRIVATE)
  private fun notes(c: Context) = try { JSONArray(prefs(c).getString("notes", "[]")) } catch (e: Exception) { JSONArray() }

  /** Two alarms for each reminder: one on time while the phone is in use, one that also works while the phone sleeps. The first one wins. */
  private fun alarm(c: Context, i: Int, kind: Int, flag: Int): PendingIntent? =
    PendingIntent.getBroadcast(c, 100 * kind + i, Intent(c, ReminderReceiver::class.java).setAction("remind").putExtra("n", i), flag or PendingIntent.FLAG_IMMUTABLE)

  fun save(c: Context, json: String) { prefs(c).edit().putString("notes", JSONArray(json).toString()).commit(); set(c) }

  fun set(c: Context) {
    val am = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    for (i in 0 until MOST) for (k in 1..2) alarm(c, i, k, PendingIntent.FLAG_NO_CREATE)?.let { am.cancel(it); it.cancel() }
    val all = notes(c); val now = System.currentTimeMillis()
    for (i in 0 until minOf(all.length(), MOST)) {
      val at = all.getJSONObject(i).getLong("at"); if (at <= now) continue
      am.setWindow(AlarmManager.RTC_WAKEUP, at, 600_000L, alarm(c, i, 1, PendingIntent.FLAG_UPDATE_CURRENT)!!)
      am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(c, i, 2, PendingIntent.FLAG_UPDATE_CURRENT)!!)
    }
  }

  fun show(c: Context, i: Int) {
    val am = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    for (k in 1..2) alarm(c, i, k, PendingIntent.FLAG_NO_CREATE)?.let { am.cancel(it); it.cancel() }
    val n = notes(c).optJSONObject(i) ?: return; val at = n.getLong("at")
    if (prefs(c).getLong("shown", 0) == at || System.currentTimeMillis() - at > 6 * 3600_000L) return // already shown, or much too late
    prefs(c).edit().putLong("shown", at).commit()
    if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
    (c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).createNotificationChannel(NotificationChannel(CHANNEL, c.getString(R.string.reminder_channel), NotificationManager.IMPORTANCE_DEFAULT))
    val open = PendingIntent.getActivity(c, 1, Intent(c, MainActivity::class.java).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    NotificationManagerCompat.from(c).notify(1, NotificationCompat.Builder(c, CHANNEL).setSmallIcon(R.drawable.ic_reminder).setColor(0xFF9A3412.toInt()).setContentTitle(n.optString("title")).setContentText(n.optString("body"))
      .setStyle(NotificationCompat.BigTextStyle().bigText(n.optString("body"))).setContentIntent(open).setAutoCancel(true).setCategory(NotificationCompat.CATEGORY_REMINDER).build())
  }
}

class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(c: Context, i: Intent) {
    when (i.action) {
      "remind" -> Reminders.show(c, i.getIntExtra("n", 0))
      Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED, Intent.ACTION_TIME_CHANGED -> Reminders.set(c)
    }
  }
}
