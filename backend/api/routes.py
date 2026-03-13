from fastapi import APIRouter
from backend.models.schemas import TransformRequest, TransformResponse
from backend.services.coordinate_service import transform_points

router = APIRouter(prefix="/api", tags=["coordinates"])


@router.post("/transform", response_model=TransformResponse)
async def transform_coordinates(request: TransformRequest) -> TransformResponse:
    """
    Transform a list of pixel coordinates to real-world coordinates
    using the provided calibration data.
    """
    transformed = transform_points(request.points, request.calibration)
    return TransformResponse(points=transformed)


@router.get("/health")
async def health_check():
    return {"status": "ok", "service": "PixelMap API"}
