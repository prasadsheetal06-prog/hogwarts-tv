package com.kartikmodi.halo.home;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.provider.Settings;

/**
 * Hogwarts TV: keeps HomeKeyService switched on. Google TV keeps its own home as the default, so this
 * launcher only takes over the screen while that service runs; once it was found switched off, and the
 * TV went back to Google's home. With WRITE_SECURE_SETTINGS (granted by install.sh over adb; an
 * ordinary install can't get it) the launcher puts the service back at start-up and whenever it opens.
 * Without the permission this does nothing.
 */
public final class ServiceKeeper extends BroadcastReceiver {

    /** After start-up (BOOT_COMPLETED). */
    @Override
    public void onReceive(Context context, Intent intent) {
        ensureEnabled(context);
    }

    static void ensureEnabled(Context c) {
        if (c.checkSelfPermission(Manifest.permission.WRITE_SECURE_SETTINGS) != PackageManager.PERMISSION_GRANTED) return;
        try {
            String me = c.getPackageName() + "/" + HomeKeyService.class.getName();
            String shortMe = c.getPackageName() + "/." + HomeKeyService.class.getSimpleName();
            String list = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            boolean on = list != null && (list.contains(me) || list.contains(shortMe));
            if (!on) {
                String next = list == null || list.isEmpty() || "null".equals(list) ? shortMe : list + ":" + shortMe;
                Settings.Secure.putString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES, next);
            }
            if (Settings.Secure.getInt(c.getContentResolver(), Settings.Secure.ACCESSIBILITY_ENABLED, 0) != 1) {
                Settings.Secure.putInt(c.getContentResolver(), Settings.Secure.ACCESSIBILITY_ENABLED, 1);
            }
        } catch (RuntimeException e) {
            android.util.Log.w("HogwartsTV", "Could not switch the Home service back on", e);
        }
    }
}
