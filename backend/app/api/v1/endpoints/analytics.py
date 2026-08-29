from fastapi import APIRouter

from app.services.analytics_service import AnalyticsService

router = APIRouter()


@router.get("/summary")
def get_dashboard_summary():
    service = AnalyticsService()
    return service.get_dashboard_summary()


@router.get("/data-preview")
def get_data_preview():
    service = AnalyticsService()
    return service.get_data_preview()


@router.get("/prediction")
def get_resignation_prediction():
    service = AnalyticsService()
    return service.get_resignation_prediction()


@router.get("/benchmark")
def get_model_benchmark():
    service = AnalyticsService()
    return service.get_model_benchmark()
