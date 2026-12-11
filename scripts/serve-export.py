from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import environ
from pathlib import Path
from urllib.parse import urlsplit


BASE_PATH = environ.get("NEXT_PUBLIC_BASE_PATH", "").rstrip("/")


class ExportServer(ThreadingHTTPServer):
    request_queue_size = 64


class ExportHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = urlsplit(self.path).path
        if BASE_PATH and path != BASE_PATH and not path.startswith(BASE_PATH + "/"):
            self.send_error(404)
            return None
        return super().send_head()

    def translate_path(self, path):
        return super().translate_path(path.removeprefix(BASE_PATH))


if __name__ == "__main__":
    export_directory = Path(__file__).resolve().parent.parent / "out"
    if not (export_directory / "index.html").is_file():
        raise SystemExit("Build the static export first with npm run build.")

    port = int(environ.get("MODELMATH_PORT", "8080"))
    handler = partial(ExportHandler, directory=export_directory)
    with ExportServer(("127.0.0.1", port), handler) as server:
        print(f"Serving ModelMath at http://127.0.0.1:{port}{BASE_PATH}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
