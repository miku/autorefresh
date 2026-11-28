# autorefresh

Keep a chrome tab open and fresh, so the user session is continued.

A minimal Chrome extension (Manifest V3, no dependencies) that reloads chosen
tabs on a timer.

## Install

1. Open `chrome://extensions` and switch on **Developer mode** (top right).
2. Click **Load unpacked** and select this directory.
3. Optionally pin the extension from the puzzle-piece menu.

## Use

On the tab you want to keep alive, click the extension icon, set the interval
in minutes (minimum 0.5), and press **Start**. The icon shows an `ON` badge on
that tab. Click the icon again and press **Stop** to end it.

## Behavior

- Each tab has its own interval. Refreshing stops when the tab is closed.
- A reload is skipped while the tab is in front of you and you have used the
  computer in the last 60 seconds, so it never throws away what you are typing.
  The popup shows whether the last round reloaded the tab or skipped it.
- To check that it works, set 0.5 minutes, switch to another tab, and come back
  after a minute: the page has reloaded (scroll position reset, selection gone).
- Refreshed tabs are exempt from Memory Saver, so Chrome won't unload them in
  the background.
- After a Chrome restart, start the refresh again. Tab ids change on restart,
  so the extension clears old timers.

## Limits

- Nothing runs while the computer is asleep.
- A reload only helps when the session expires from inactivity. If the site
  also caps the total session length (e.g. a forced login every 12 hours),
  reloading can't get around that.
