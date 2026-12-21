"""Check the requested gated model before installing its dependencies."""
import os
import sys
from urllib.request import Request, HTTPRedirectHandler, build_opener
from urllib.error import HTTPError, URLError


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def check(engine):
    repo = {'indicf5': 'ai4bharat/IndicF5', 'parler': 'ai4bharat/indic-parler-tts'}.get(engine)
    if not repo:
        return
    page = 'https://huggingface.co/' + repo
    token = os.getenv('HF_TOKEN', '').strip()
    message = f'Accept access at {page} and set HF_TOKEN as a GitHub Actions read secret.'
    if not token:
        raise SystemExit('Missing HF_TOKEN. ' + message)
    req = Request(page+'/resolve/main/config.json', method='GET')
    req.add_unredirected_header('Authorization', 'Bearer ' + token)
    try:
        with build_opener(NoRedirect).open(req, timeout=25) as response:
            response.read(1)
    except HTTPError as exc:
        if exc.code in (301, 302, 303, 307, 308):
            return
        if exc.code in (401, 403):
            raise SystemExit(f'Access denied ({exc.code}). ' + message) from None
        raise SystemExit(f'{page} returned HTTP {exc.code}') from None
    except URLError:
        raise SystemExit('Unable to reach ' + page) from None


if __name__ == '__main__':
    check(sys.argv[1])
