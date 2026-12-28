import unittest
from forecast import forecast

class ForecastTests(unittest.TestCase):
    def test_linear_trend(self):
        r = forecast([10, 20, 30, 40], 3)
        self.assertEqual(r["predictions"], [50, 60, 70])
        self.assertEqual(r["rmse"], 0)
    def test_constant(self):
        self.assertEqual(forecast([6]*4, 2)["predictions"], [6, 6])
    def test_nonnegative(self):
        self.assertEqual(forecast([12, 8, 4, 0], 2)["predictions"], [0, 0])
    def test_input_validation(self):
        for counts, horizon in [([1, 2], 2), ([1, 2, 3, -1], 2), ([1, 2, 3, 4], 0), ([1, 2, 3, True], 2)]:
            with self.subTest(counts=counts, horizon=horizon):
                with self.assertRaises(ValueError):
                    forecast(counts,horizon)

if __name__ == "__main__":
    unittest.main()
