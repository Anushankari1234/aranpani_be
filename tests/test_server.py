import unittest

from todo_app.server import is_local_host


class LocalHostValidationTests(unittest.TestCase):
    def test_accepts_localhost_names_on_the_configured_port(self) -> None:
        self.assertTrue(is_local_host("localhost:8000", 8000))
        self.assertTrue(is_local_host("127.0.0.1:8000", 8000))

    def test_accepts_portless_host_only_for_default_http_port(self) -> None:
        self.assertTrue(is_local_host("localhost", 80))
        self.assertFalse(is_local_host("localhost", 8000))

    def test_rejects_remote_or_mismatched_hosts(self) -> None:
        for host in (
            None,
            "attacker.example",
            "attacker.example:8000",
            "localhost:8001",
        ):
            with self.subTest(host=host):
                self.assertFalse(is_local_host(host, 8000))


if __name__ == "__main__":
    unittest.main()
