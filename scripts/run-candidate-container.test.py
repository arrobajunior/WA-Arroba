import importlib.util
import pathlib
import sys
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('runner', pathlib.Path(__file__).with_name('run-candidate-container.py'))
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


class Bounds(unittest.TestCase):
    def run_case(self, script, **options):
        with tempfile.TemporaryDirectory() as directory:
            output = pathlib.Path(directory) / 'output'
            stopped = []
            result = runner.collect([sys.executable, '-c', script], output,
                                    stop=lambda: stopped.append(True), **options)
            return result, output.read_bytes(), stopped

    def test_success_and_failure_are_not_parsed_from_output(self):
        self.assertEqual(self.run_case('print("::set-output name=pass::true")')[0], 0)
        self.assertEqual(self.run_case('print("passed");raise SystemExit(1)')[0], 1)

    def test_output_overflow_stops_and_bounds_the_file(self):
        result, data, stopped = self.run_case('import os;os.write(1,b"x"*100000)', max_bytes=100)
        self.assertEqual((result, len(data), stopped), (1, 100, [True]))

    def test_timeout_stops_silent_workload(self):
        result, _, stopped = self.run_case('import time;time.sleep(10)', seconds=0.05)
        self.assertEqual((result, stopped), (1, [True]))


if __name__ == '__main__':
    unittest.main()
