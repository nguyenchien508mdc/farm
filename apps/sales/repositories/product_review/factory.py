from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getProductReviewRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.product_review.mongo import MongoProductReviewRepository
        return MongoProductReviewRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.product_review.sqlite import SqliteProductReviewRepository
        return SqliteProductReviewRepository()
    else:
        from apps.sales.repositories.product_review.postgres import PostgresProductReviewRepository
        return PostgresProductReviewRepository()
