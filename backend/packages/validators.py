import os
from django.core.exceptions import ValidationError
from django.conf import settings


def validate_image_file(file):
    ext = os.path.splitext(file.name)[1].lower()
    if ext not in settings.ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(f'Unsupported file type "{ext}". Allowed: {", ".join(settings.ALLOWED_IMAGE_EXTENSIONS)}')
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if file.size > max_bytes:
        raise ValidationError(f'File too large. Maximum size is {settings.MAX_UPLOAD_SIZE_MB}MB.')
