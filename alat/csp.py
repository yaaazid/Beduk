import http.server
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/home/user/beduk-pratinjau',**k)
    def end_headers(s):
        s.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; worker-src 'self' blob:; sandbox allow-scripts allow-same-origin allow-forms")
        super().end_headers()
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('',8251),H).serve_forever()
