# Plain Launcher: an ad-free Android home screen

**Problem:** Xiaomi/Redmi (MIUI) phones come with a home screen and system apps that show ads. Plain Launcher replaces the home screen and, together with a reversible PC script, turns off the system apps that serve ads.

| | |
|---|---|
| Type | Solo open-source app, Nov 2026 |
| Stack | Kotlin (Android 8 – 16), Android widgets host, Health Connect, Open-Meteo weather API; a PC-side ADB script ("Ad Shield") |
| Code | github.com/tanim913/plain_launcher |

## What it does
- **A full launcher:** pages, a 5-slot dock, folders, drag-and-drop, Android widgets, and an app drawer with instant search and an A–Z scroller. Icon shapes, icon packs and themed icons, notification dots, hidden apps, double-tap to lock.
- Date, weather (no API key) and the real next alarm on the home screen, opening the phone's own apps.
- **Steps page:** today against a goal, distance, active time, calories, an hourly chart and 7/30-day history. It reads MIUI's own step data, Health Connect, or the step sensor, and it can **write walks to Health Connect** so fitness apps count them.
- **Ad Shield:** a script that switches the ad-serving system apps off and can switch them back on. Tested on MIUI; lists for other brands included.
- No ads, no analytics, no accounts. The only network request is for the weather.

**Skills shown:** native Android development in Kotlin · launcher and widget-host APIs · Health Connect · device-specific compatibility (MIUI) · ADB tooling
