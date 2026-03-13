from backend.models.schemas import CalibrationData, PixelPoint, RealWorldPoint
from typing import List


def pixel_to_real(
    pixel_x: float,
    pixel_y: float,
    calibration: CalibrationData,
) -> tuple[float, float]:
    """
    Convert pixel coordinates to real-world coordinates using linear interpolation.

    X axis:
      real_x = x_val_1 + ((pixel_x - x_pix_1) * (x_val_2 - x_val_1) / (x_pix_2 - x_pix_1))

    Y axis:
      real_y = y_val_1 + ((pixel_y - y_pix_1) * (y_val_2 - y_val_1) / (y_pix_2 - y_pix_1))
    """
    c = calibration

    x_pix_1 = c.x_point_1.pixel_x
    x_pix_2 = c.x_point_2.pixel_x
    x_val_1 = c.x_point_1.real_value
    x_val_2 = c.x_point_2.real_value

    y_pix_1 = c.y_point_1.pixel_y
    y_pix_2 = c.y_point_2.pixel_y
    y_val_1 = c.y_point_1.real_value
    y_val_2 = c.y_point_2.real_value

    if x_pix_2 == x_pix_1:
        real_x = x_val_1
    else:
        real_x = x_val_1 + ((pixel_x - x_pix_1) * (x_val_2 - x_val_1) / (x_pix_2 - x_pix_1))

    if y_pix_2 == y_pix_1:
        real_y = y_val_1
    else:
        real_y = y_val_1 + ((pixel_y - y_pix_1) * (y_val_2 - y_val_1) / (y_pix_2 - y_pix_1))

    return real_x, real_y


def transform_points(
    points: List[PixelPoint],
    calibration: CalibrationData,
) -> List[RealWorldPoint]:
    """
    Transform a list of pixel points to real-world coordinates.
    """
    results = []
    for i, point in enumerate(points, start=1):
        real_x, real_y = pixel_to_real(point.pixel_x, point.pixel_y, calibration)
        results.append(
            RealWorldPoint(
                point_number=i,
                pixel_x=point.pixel_x,
                pixel_y=point.pixel_y,
                real_x=round(real_x, 6),
                real_y=round(real_y, 6),
            )
        )
    return results
