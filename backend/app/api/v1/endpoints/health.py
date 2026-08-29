from fastapi import APIRouter

from app.services.analytics_service import AnalyticsService

router = APIRouter()


@router.get("/health")
def health_check():
    service = AnalyticsService()
    return service.health_check()
