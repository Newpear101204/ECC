"""Run reviewed local pytest files. No dependency installation or persistent cache."""
import json
import sys

import pytest


class Results:
    def __init__(self):
        self.rows = {}
        self.invalid = False

    def pytest_runtest_logreport(self, report):
        if report.when != "call" and not report.skipped:
            if report.failed:
                self.invalid = True
            return
        if report.nodeid in self.rows:
            self.invalid = True
        self.rows[report.nodeid] = {
            "name": report.nodeid,
            "status": report.outcome,
            "diagnostic": report.longreprtext if report.failed else "",
        }


if __name__ == "__main__":
    results = Results()
    code = pytest.main(["-p", "no:cacheprovider", "-q", *sys.argv[1:]], plugins=[results])
    if results.invalid or code not in (0, 1):
        sys.exit(2)
    print("\nECC_PYTEST=" + json.dumps(list(results.rows.values())))
    sys.exit(code)
