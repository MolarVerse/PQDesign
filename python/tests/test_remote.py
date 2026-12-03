"""Remote startup identifies only a matching private HTTPS root."""
import json
from pathlib import Path
import sys
from types import SimpleNamespace

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import pq_remote


def test_private_route(monkeypatch):
    address = "work.example.ts.net:8443"
    config = {"TCP": {"8443": {"HTTPS": True}}, "Web": {
        address: {"Handlers": {"/": {"Proxy": "http://127.0.0.1:8888"}}}}}
    monkeypatch.setattr(pq_remote.subprocess, "run",
                        lambda *a, **kw: SimpleNamespace(stdout=json.dumps(config)))
    assert pq_remote.private_route(8888) == "https://" + address
    assert pq_remote.private_route(9999) is None
    config["AllowFunnel"] = {address: True}
    with pytest.raises(ValueError, match="Funnel"):
        pq_remote.private_route(8888)


def test_no_tailscale(monkeypatch, capsys):
    def missing(*args, **kwargs):
        raise FileNotFoundError
    monkeypatch.setattr(pq_remote.subprocess, "run", missing)
    pq_remote.show_remote(8765, pq_remote.private_route(8765))
    assert "-L 127.0.0.1:8765:127.0.0.1:8765" in capsys.readouterr().out
