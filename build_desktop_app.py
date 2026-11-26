"""
SBI Kiosk POS - Standalone Desktop Application Wrapper
Converts the web application into a native desktop window using Python WebView.
Run:
    pip install pywebview
    python build_desktop_app.py
"""

import sys
import os
import threading
import time

def start_server():
    import server
    server.main()

def main():
    try:
        import webview
    except ImportError:
        print("pywebview is not installed.")
        print("Please install it using: pip install pywebview")
        input("Press Enter to exit...")
        return

    # Start local backend server in background thread
    t = threading.Thread(target=start_server, daemon=True)
    t.start()
    time.sleep(1)

    # Open standalone desktop app window
    webview.create_window(
        title="Bank CSP & BC Point Counter POS",
        url="http://127.0.0.1:8000",
        width=1280,
        height=900,
        min_size=(960, 640),
        resizable=True
    )
    webview.start()

if __name__ == "__main__":
    main()
