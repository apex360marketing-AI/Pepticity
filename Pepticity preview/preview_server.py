"""Serve this static preview on loopback. Keep enough pending connections for the asset set."""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 128


class AssetHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"


parser = argparse.ArgumentParser()
parser.add_argument("--directory", type=Path, default=Path(__file__).with_name("site"))
parser.add_argument("--port", type=int, default=0)
parser.add_argument("--open", action="store_true")
args = parser.parse_args()
if not (args.directory / "index.html").is_file():
    parser.error("The selected directory must contain the Pepticity preview.")
handler = functools.partial(AssetHandler, directory=str(args.directory))
with PreviewServer(("127.0.0.1", args.port), handler) as server:
    url = f"http://127.0.0.1:{server.server_port}/"
    print(f"Pepticity preview is ready at {url}", flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
