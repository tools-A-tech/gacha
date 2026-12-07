"""Loopback-only HTTP server with MP3 byte-range support."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os,re,webbrowser,threading
os.chdir(Path(__file__).resolve().parent)
class Local(SimpleHTTPRequestHandler):
 def send_head(self):
  self.left=None
  path=Path(self.translate_path(self.path));m=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
  if path.suffix.lower()!='.mp3' or not m or not path.is_file():return super().send_head()
  size=path.stat().st_size;first=int(m[1]);last=min(size-1,int(m[2] or size-1))
  if first>last:self.send_error(416);return
  f=path.open('rb');f.seek(first);self.left=last-first+1
  self.send_response(206);self.send_header('Content-Type','audio/mpeg');self.send_header('Accept-Ranges','bytes');self.send_header('Content-Range',f'bytes {first}-{last}/{size}');self.send_header('Content-Length',str(self.left));self.end_headers();return f
 def copyfile(self,src,out):
  try:
   if self.left is None:return super().copyfile(src,out)
   while self.left:
    b=src.read(min(65536,self.left))
    if not b:break
    out.write(b);self.left-=len(b)
  except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):pass
if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',8123),Local) as server:
  url='http://127.0.0.1:8123/';print(url);threading.Timer(.3,webbrowser.open,args=[url]).start()
  try:server.serve_forever()
  except KeyboardInterrupt:pass
