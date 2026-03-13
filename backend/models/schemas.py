from pydantic import BaseModel
from typing import List


class CalibrationPoint(BaseModel):
    pixel_x: float
    pixel_y: float
    real_value: float


class CalibrationData(BaseModel):
    x_point_1: CalibrationPoint
    x_point_2: CalibrationPoint
    y_point_1: CalibrationPoint
    y_point_2: CalibrationPoint


class PixelPoint(BaseModel):
    pixel_x: float
    pixel_y: float


class TransformRequest(BaseModel):
    calibration: CalibrationData
    points: List[PixelPoint]


class RealWorldPoint(BaseModel):
    point_number: int
    pixel_x: float
    pixel_y: float
    real_x: float
    real_y: float


class TransformResponse(BaseModel):
    points: List[RealWorldPoint]
