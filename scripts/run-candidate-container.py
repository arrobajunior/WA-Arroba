"""Trusted host-side Docker output/time bounds. Never evaluate candidate output."""
import os
import selectors
import subprocess
import sys
import time


def collect(command, output, *, seconds=600, max_bytes=16 * 1024 * 1024, stop=lambda: None):
    process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    selector = selectors.DefaultSelector()
    selector.register(process.stdout, selectors.EVENT_READ)
    deadline = time.monotonic() + seconds
    size = 0
    failure = False
    try:
        with open(output, 'xb') as log:
            while selector.get_map():
                if time.monotonic() >= deadline:
                    failure = True
                    break
                for key, _ in selector.select(min(0.25, max(0, deadline - time.monotonic()))):
                    chunk = os.read(key.fd, 65536)
                    if not chunk:
                        selector.unregister(key.fileobj)
                        continue
                    if size + len(chunk) > max_bytes:
                        log.write(chunk[:max_bytes-size])
                        failure = True
                        break
                    log.write(chunk)
                    size += len(chunk)
                if failure:
                    break
        if failure:
            stop()
            process.kill()
        code = process.wait(timeout=15)
        return 1 if failure or code != 0 else 0
    finally:
        selector.close()
        if process.poll() is None:
            stop()
            process.kill()
        process.wait(timeout=15)
        process.stdout.close()


if __name__ == '__main__':
    import re
    container, output = sys.argv[1:]
    assert re.fullmatch('[a-f0-9]{64}', container)
    def stop():
        subprocess.run(['docker', 'kill', container], stdout=subprocess.DEVNULL,
                       stderr=subprocess.DEVNULL, timeout=15, check=False)
    sys.exit(collect(['docker', 'start', '-a', container], output, stop=stop))
