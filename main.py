import ctypes
import os
import sys
import threading
import time
from ctypes import wintypes
from pathlib import Path
import webview

# Win32 constants
SW_MAXIMIZE = 3
DWMWA_USE_IMMERSIVE_DARK_MODE_OLD = 19
DWMWA_USE_IMMERSIVE_DARK_MODE = 20
DWMWA_WINDOW_CORNER_PREFERENCE = 33
DWMWA_BORDER_COLOR = 34
DWMWA_CAPTION_COLOR = 35
DWMWA_COLOR_NONE = 0xFFFFFFFE
DWMWCP_DONOTROUND = 1
DWMWCP_ROUND = 2

# Win32 COLORREF (0x00BBGGRR) for #1b1410
DARK_FRAME_COLORREF = 0x0010141B

IS_WINDOWS = sys.platform == "win32"

if IS_WINDOWS:
    _user32 = ctypes.windll.user32
    _dwmapi = ctypes.windll.dwmapi
    _user32.IsZoomed.argtypes = [wintypes.HWND]
    _user32.IsZoomed.restype = wintypes.BOOL
    _user32.ShowWindow.argtypes = [wintypes.HWND, ctypes.c_int]
    _user32.ShowWindow.restype = wintypes.BOOL
    _user32.FindWindowW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR]
    _user32.FindWindowW.restype = wintypes.HWND
    _dwmapi.DwmSetWindowAttribute.argtypes = [
        wintypes.HWND,
        wintypes.DWORD,
        ctypes.c_void_p,
        wintypes.DWORD,
    ]
    _dwmapi.DwmSetWindowAttribute.restype = ctypes.c_long


def _set_dwm_int(hwnd: int, attr: int, value: int) -> None:
    if not IS_WINDOWS or not hwnd:
        return
    try:
        val = ctypes.c_uint(value)
        _dwmapi.DwmSetWindowAttribute(
            wintypes.HWND(hwnd),
            wintypes.DWORD(attr),
            ctypes.byref(val),
            ctypes.sizeof(val),
        )
    except Exception:
        pass


def apply_dark_dwm(hwnd: int, *, fullscreen: bool = False, maximized: bool = True) -> None:
    if not IS_WINDOWS or not hwnd:
        return
    # Dark caption bar (Windows 11 / modern Windows 10)
    _set_dwm_int(hwnd, DWMWA_USE_IMMERSIVE_DARK_MODE, 1)
    _set_dwm_int(hwnd, DWMWA_USE_IMMERSIVE_DARK_MODE_OLD, 1)
    # Match caption bar color to #1b1410 desk
    _set_dwm_int(hwnd, DWMWA_CAPTION_COLOR, DARK_FRAME_COLORREF)
    # Border color: hidden in fullscreen, matching dark wood otherwise (never white 0xFFFFFFFF)
    border_val = DWMWA_COLOR_NONE if fullscreen else DARK_FRAME_COLORREF
    _set_dwm_int(hwnd, DWMWA_BORDER_COLOR, border_val)
    # Disable rounded corner halos in fullscreen/maximized states
    corner_pref = DWMWCP_DONOTROUND if (fullscreen or maximized) else DWMWCP_ROUND
    _set_dwm_int(hwnd, DWMWA_WINDOW_CORNER_PREFERENCE, corner_pref)


def get_base_dir() -> str:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


def get_index_url() -> str:
    index_path = Path(get_base_dir(), "index.html").resolve()
    return index_path.as_uri()


def get_icon_path() -> str | None:
    icon_path = Path(get_base_dir(), "assets", "icon.ico").resolve()
    return str(icon_path) if icon_path.is_file() else None


class Api:
    def __init__(self) -> None:
        self._window = None
        self._is_fullscreen = False
        self._was_zoomed = True
        self._lock = threading.Lock()

    def _get_hwnd(self) -> int:
        if not IS_WINDOWS:
            return 0
        try:
            native = getattr(self._window, "native", None)
            if native is not None and hasattr(native, "Handle"):
                return int(native.Handle.ToInt64())
        except Exception:
            pass
        try:
            return int(_user32.FindWindowW(None, "Everyday") or 0)
        except Exception:
            return 0

    def apply_initial_maximize(self) -> None:
        if not IS_WINDOWS:
            return
        hwnd = self._get_hwnd()
        if not hwnd:
            return
        if not bool(_user32.IsZoomed(hwnd)):
            _user32.ShowWindow(hwnd, SW_MAXIMIZE)
        self._was_zoomed = True
        apply_dark_dwm(hwnd, fullscreen=False, maximized=True)

    def toggle_fullscreen(self) -> bool:
        with self._lock:
            if self._window is None:
                return False

            if not IS_WINDOWS:
                self._window.toggle_fullscreen()
                self._is_fullscreen = not self._is_fullscreen
                return self._is_fullscreen

            hwnd = self._get_hwnd()
            if not self._is_fullscreen:
                # Entering fullscreen: remember whether window was maximized (default True)
                self._was_zoomed = bool(_user32.IsZoomed(hwnd)) if hwnd else True
                self._is_fullscreen = True
                self._window.toggle_fullscreen()
                apply_dark_dwm(hwnd, fullscreen=True, maximized=True)
                return True

            # Exiting fullscreen: let pywebview restore normal style, then enforce maximize + dark DWM
            restore_zoomed = self._was_zoomed
            self._is_fullscreen = False
            self._window.toggle_fullscreen()

            def _restore_after_exit() -> None:
                for delay in (0.04, 0.16):
                    time.sleep(delay)
                    h = self._get_hwnd() or hwnd
                    if not h or self._is_fullscreen:
                        return
                    if restore_zoomed and not bool(_user32.IsZoomed(h)):
                        _user32.ShowWindow(h, SW_MAXIMIZE)
                    is_max = bool(_user32.IsZoomed(h))
                    apply_dark_dwm(h, fullscreen=False, maximized=is_max)

            threading.Thread(target=_restore_after_exit, daemon=True).start()
            return False


def _on_started(api: Api) -> None:
    if not IS_WINDOWS:
        return
    for delay in (0.05, 0.25):
        time.sleep(delay)
        api.apply_initial_maximize()


def main() -> None:
    api = Api()
    window = webview.create_window(
        "Everyday",
        get_index_url(),
        js_api=api,
        width=1366,
        height=820,
        min_size=(960, 620),
        maximized=True,
        background_color="#1b1410",
        text_select=True,
    )
    api._window = window
    webview.start(_on_started, api, private_mode=False, icon=get_icon_path())


if __name__ == "__main__":
    main()
