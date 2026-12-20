package com.kartikmodi.halo.home;

import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Hogwarts TV: what the TV is used for most, so Cedric can suggest things that fit ("you've been on
 * Netflix a lot this week"). Only app names and hours from Android's own usage log, for the last 7 days:
 * never accounts, logins or what was watched inside an app. Needs the usage-access permission, which
 * install.sh grants over ADB; without it the summary is empty and Cedric simply doesn't know.
 * It goes to Groq with each question, as part of Cedric's context.
 */
final class AppUsage {

    private static final long WEEK = 7L * 24 * 60 * 60 * 1000;
    private static final long MIN_TIME = 5L * 60 * 1000;   // under 5 minutes in a week doesn't count
    private static final int TOP = 6;
    private static final long CACHE = 10L * 60 * 1000;

    private static String cached = "";
    private static long cachedAt = 0;

    private AppUsage() {
    }

    /** Like "YouTube 9h 20m, Netflix 3h 5m, Prime Video 1h"; empty without permission or data. */
    static synchronized String summary(Context c) {
        long now = System.currentTimeMillis();
        if (now - cachedAt < CACHE) return cached;
        cachedAt = now;
        cached = build(c, now);
        return cached;
    }

    private static String build(Context c, long now) {
        try {
            UsageStatsManager usm = (UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
            if (usm == null) return "";
            Map<String, UsageStats> all = usm.queryAndAggregateUsageStats(now - WEEK, now);
            if (all == null || all.isEmpty()) return "";
            PackageManager pm = c.getPackageManager();
            List<UsageStats> apps = new ArrayList<>();
            for (UsageStats u : all.values()) {
                String pkg = u.getPackageName();
                if (pkg.equals(c.getPackageName()) || u.getTotalTimeInForeground() < MIN_TIME) continue;
                // Only apps a person opens (they have a TV or phone launcher entry), not system parts.
                Intent tv = pm.getLeanbackLaunchIntentForPackage(pkg);
                if (tv == null && pm.getLaunchIntentForPackage(pkg) == null) continue;
                apps.add(u);
            }
            Collections.sort(apps, (a, b) -> Long.compare(b.getTotalTimeInForeground(), a.getTotalTimeInForeground()));
            StringBuilder out = new StringBuilder();
            for (int i = 0; i < apps.size() && i < TOP; i++) {
                UsageStats u = apps.get(i);
                String name;
                try {
                    name = pm.getApplicationLabel(pm.getApplicationInfo(u.getPackageName(), 0)).toString();
                } catch (PackageManager.NameNotFoundException e) {
                    continue;
                }
                long m = u.getTotalTimeInForeground() / 60000;
                if (out.length() > 0) out.append(", ");
                out.append(name).append(' ').append(m >= 60 ? (m / 60) + "h " + (m % 60) + "m" : m + "m");
            }
            return out.toString();
        } catch (Exception e) {   // no usage access yet
            return "";
        }
    }
}
