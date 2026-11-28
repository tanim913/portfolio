# LaptopKeyboardAutoToggle: mute a faulty laptop keyboard when an external one connects

**Problem:** my laptop's built-in keyboard was typing ghost keys. This tool turns it off the moment the wireless keyboard's USB dongle is plugged in, and back on when it's removed, on Windows and Linux.

| | |
|---|---|
| Type | Solo open-source utility, Oct 2026, v1.2.0 released for Windows and Ubuntu/Debian, with a website |
| Stack | **Windows:** C# 12 / .NET 8, Win32 `WM_DEVICECHANGE`, the Interception keyboard filter driver, Task Scheduler elevation. **Linux:** Python 3, pyudev, unbinding the kernel `serio` bus, GTK3 AppIndicator. Packaging: a single-file Windows bundle and a `.deb` |
| Code | github.com/tanim913/LaptopKeyboardAutoToggle |

## What it does
- Responds to the hardware plug/unplug event itself, with **no polling loop and no steady CPU use**.
- A system-tray indicator and a manual dashboard to switch the internal keyboard on or off at any time.
- On Linux it detaches the internal keyboard at the kernel bus level. On Windows it filters it through a driver-level hook. Elevated tasks start at login without a prompt every time.

**Skills shown:** OS-level device events on Windows and Linux · C#/.NET and Python system programming · driver-level input filtering · cross-platform packaging
